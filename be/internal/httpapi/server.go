package httpapi

import (
	"crypto/rand"
	"encoding/json"
	"fmt"
	"math/big"
	"net/http"
	"strings"
	"time"

	"github.com/HARMAN2231/Cups/be/internal/auth"
	"github.com/HARMAN2231/Cups/be/internal/config"
	"github.com/HARMAN2231/Cups/be/internal/domain"
	"github.com/HARMAN2231/Cups/be/internal/store"
	"github.com/go-chi/chi/v5"
	chimw "github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/cors"
)

type Server struct {
	cfg   config.Config
	store *store.Store
}

func New(cfg config.Config, st *store.Store) http.Handler {
	s := &Server{cfg: cfg, store: st}
	r := chi.NewRouter()
	r.Use(chimw.RequestID)
	r.Use(chimw.RealIP)
	r.Use(chimw.Logger)
	r.Use(chimw.Recoverer)
	r.Use(cors.Handler(cors.Options{
		AllowedOrigins:   []string{cfg.CORSOrigin},
		AllowedMethods:   []string{"GET", "POST", "OPTIONS"},
		AllowedHeaders:   []string{"Accept", "Content-Type"},
		AllowCredentials: true,
		MaxAge:           300,
	}))

	r.Get("/api/health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})

	r.Route("/api", func(api chi.Router) {
		api.Post("/auth/signup", s.signup)
		api.Post("/auth/login", s.login)
		api.Post("/auth/logout", s.logout)
		api.Get("/auth/google/start", s.googleStart)
		api.Get("/auth/google/callback", s.googleCallback)
		api.Post("/auth/password/setup", s.setupPassword)
		api.Post("/auth/cafe/setup", s.setupCafe)
		api.Post("/auth/forgot", s.forgotPassword)
		api.Post("/auth/reset", s.resetPassword)
		api.Get("/me", s.me)

		api.Get("/cafes", s.listCafes)
		api.Get("/cafes/cities", s.listCities)
		api.Get("/cafes/{id}", s.getCafe)

		api.Get("/pass", s.pass)
		api.Post("/pass/checkout", s.checkout)
		api.Get("/activity", s.activity)

		api.Post("/codes", s.createCode)
		api.Get("/codes/{id}", s.getCode)

		api.Post("/desk/redeem", s.redeem)
		api.Get("/cafe/metrics", s.cafeMetrics)
	})

	return r
}

func (s *Server) currentUser(r *http.Request) (*store.User, error) {
	id, version, ok := auth.ReadSession(r, s.cfg.SessionSecret)
	if !ok {
		return nil, nil
	}
	user, err := s.store.GetUserByID(r.Context(), id)
	if err != nil || user == nil {
		return user, err
	}
	if user.SessionVersion != version {
		return nil, nil
	}
	return user, nil
}

func (s *Server) requireRole(w http.ResponseWriter, r *http.Request, role string) *store.User {
	user, err := s.currentUser(r)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return nil
	}
	if user == nil {
		writeError(w, http.StatusUnauthorized, "unauthorized")
		return nil
	}
	if user.Role != role {
		writeError(w, http.StatusForbidden, "forbidden")
		return nil
	}
	if role == "cafe" && (user.CafeID == nil || *user.CafeID == "") {
		writeError(w, http.StatusForbidden, "forbidden")
		return nil
	}
	return user
}

type formState struct {
	FormError   string            `json:"formError,omitempty"`
	FieldErrors map[string]string `json:"fieldErrors,omitempty"`
}

func (s *Server) signup(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Name     string `json:"name"`
		Email    string `json:"email"`
		Phone    string `json:"phone"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	fs := formState{FieldErrors: map[string]string{}}
	name := strings.TrimSpace(body.Name)
	email, emailOK := normalizeEmail(body.Email)
	if len(name) < 2 || len(name) > 80 {
		fs.FieldErrors["name"] = "Enter your full name."
	}
	if !emailOK {
		fs.FieldErrors["email"] = "Enter a valid email address."
	}
	phone := normalizeIndianMobile(body.Phone)
	if strings.TrimSpace(body.Phone) == "" {
		fs.FieldErrors["phone"] = "Enter your mobile number."
	} else if phone == "" {
		fs.FieldErrors["phone"] = "Enter a valid 10-digit mobile number."
	}
	if msg := passwordFieldError(body.Password); msg != "" {
		fs.FieldErrors["password"] = msg
	}
	if len(fs.FieldErrors) > 0 {
		writeJSON(w, http.StatusBadRequest, fs)
		return
	}
	existing, err := s.store.GetUserByEmail(r.Context(), email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if existing != nil {
		writeJSON(w, http.StatusConflict, formState{FormError: "An account with this email already exists."})
		return
	}
	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	user, err := s.store.CreateCustomer(r.Context(), email, hash, name, phone)
	if err == store.ErrConflict {
		writeJSON(w, http.StatusConflict, formState{FormError: "An account with this email already exists."})
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	auth.SetCookie(w, user.ID, s.cfg.SessionSecret, user.SessionVersion, s.cfg.CookieSecure)
	writeJSON(w, http.StatusCreated, map[string]any{"user": publicUser(user), "redirect": "/home"})
}

func (s *Server) login(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email    string `json:"email"`
		Password string `json:"password"`
		Role     string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	fs := formState{FieldErrors: map[string]string{}}
	email, emailOK := normalizeEmail(body.Email)
	if !emailOK {
		fs.FieldErrors["email"] = "Enter a valid email address."
	}
	if strings.TrimSpace(body.Password) == "" {
		fs.FieldErrors["password"] = "Enter your password."
	}
	role := body.Role
	if role != "customer" && role != "cafe" {
		writeError(w, http.StatusBadRequest, "invalid role")
		return
	}
	if len(fs.FieldErrors) > 0 {
		writeJSON(w, http.StatusBadRequest, fs)
		return
	}
	user, err := s.store.GetUserByEmail(r.Context(), email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	matchesRole := user != nil && user.Role == role
	if matchesRole && role == "cafe" && (user.CafeID == nil || *user.CafeID == "") {
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Continue with Gmail to finish setting up your cafe."})
		return
	}
	if matchesRole && !user.PasswordSet {
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Sign in with Gmail first, then finish setup."})
		return
	}
	if !matchesRole || !auth.VerifyPassword(body.Password, user.PasswordHash) {
		msg := "Those details do not match a customer account."
		if role == "cafe" {
			msg = "Those details do not match a cafe desk account."
		}
		writeJSON(w, http.StatusUnauthorized, formState{FormError: msg})
		return
	}
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	auth.SetCookie(w, user.ID, s.cfg.SessionSecret, user.SessionVersion, s.cfg.CookieSecure)
	redirect := "/home"
	if role == "cafe" {
		redirect = "/cafe"
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": publicUser(user), "redirect": redirect})
}

func (s *Server) logout(w http.ResponseWriter, r *http.Request) {
	auth.ClearCookie(w, s.cfg.CookieSecure)
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	writeJSON(w, http.StatusOK, map[string]string{"redirect": "/"})
}

func (s *Server) me(w http.ResponseWriter, r *http.Request) {
	user, err := s.currentUser(r)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if user == nil {
		writeJSON(w, http.StatusOK, map[string]any{"user": nil})
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"user": publicUser(user)})
}

func publicUser(u *store.User) map[string]any {
	return map[string]any{
		"id":     u.ID,
		"email":  u.Email,
		"name":   u.Name,
		"phone":  u.Phone,
		"role":   u.Role,
		"cafeId": u.CafeID,
	}
}

func (s *Server) listCafes(w http.ResponseWriter, r *http.Request) {
	city := r.URL.Query().Get("city")
	cafes, err := s.store.ListCafes(r.Context(), city)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if cafes == nil {
		cafes = []store.Cafe{}
	}
	writeJSON(w, http.StatusOK, map[string]any{"cafes": cafes})
}

func (s *Server) listCities(w http.ResponseWriter, r *http.Request) {
	cities, err := s.store.ListCities(r.Context())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if cities == nil {
		cities = []string{}
	}
	writeJSON(w, http.StatusOK, map[string]any{"cities": cities})
}

func (s *Server) getCafe(w http.ResponseWriter, r *http.Request) {
	cafe, err := s.store.GetCafe(r.Context(), chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if cafe == nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"cafe": cafe})
}

func (s *Server) pass(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "customer")
	if user == nil {
		return
	}
	summary, err := s.store.GetPassSummary(r.Context(), user.ID, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"pass": summary,
		"pricing": map[string]any{
			"passPricePaise":   domain.PassPricePaise,
			"yearlyPassPaise":  domain.YearlyPassPaise,
			"yearlyCups":       domain.YearlyCups,
			"dailyHabitRupees": domain.DailyHabitRupees,
			"maxCupsPerPass":   domain.MaxCupsPerPass,
			"payAtCafeTotal":   domain.DailyHabitRupees * domain.MaxCupsPerPass,
		},
	})
}

func (s *Server) checkout(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "customer")
	if user == nil {
		return
	}
	summary, err := s.store.GetPassSummary(r.Context(), user.ID, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if summary.Active {
		writeJSON(w, http.StatusOK, map[string]string{"redirect": "/pass"})
		return
	}
	if err := s.store.CreateSubscription(r.Context(), user.ID, time.Now()); err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"redirect": "/plans?subscribed=1"})
}

func (s *Server) activity(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "customer")
	if user == nil {
		return
	}
	q := store.ActivityQuery{
		Date: strings.TrimSpace(r.URL.Query().Get("date")),
		From: strings.TrimSpace(r.URL.Query().Get("from")),
		To:   strings.TrimSpace(r.URL.Query().Get("to")),
	}
	if q.Date != "" && !isIstDate(q.Date) {
		writeError(w, http.StatusBadRequest, "invalid date")
		return
	}
	if q.From != "" && !isIstDate(q.From) {
		writeError(w, http.StatusBadRequest, "invalid from")
		return
	}
	if q.To != "" && !isIstDate(q.To) {
		writeError(w, http.StatusBadRequest, "invalid to")
		return
	}
	items, err := s.store.ListActivity(r.Context(), user.ID, q)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if items == nil {
		items = []store.ActivityItem{}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"activity": items,
		"query": map[string]any{
			"date": q.Date,
			"from": q.From,
			"to":   q.To,
		},
	})
}

func (s *Server) createCode(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "customer")
	if user == nil {
		return
	}
	var body struct {
		CafeID   string `json:"cafeId"`
		ReturnTo string `json:"returnTo"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	returnTo := safeInternalPath(body.ReturnTo, "/pass")
	cafe, err := s.store.GetCafe(r.Context(), body.CafeID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if cafe == nil {
		writeJSON(w, http.StatusOK, map[string]string{"redirect": "/cafes"})
		return
	}
	pass, err := s.store.GetPassSummary(r.Context(), user.ID, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	visitCups := float64(cafe.CupTenths) / 10
	if block := domain.RedeemBlockFor(pass.Active, pass.CupsUsed, pass.RedeemedToday, visitCups); block != nil || pass.Subscription == nil {
		notice := "inactive"
		if block != nil {
			notice = string(*block)
		}
		joiner := "?"
		if strings.Contains(returnTo, "?") {
			joiner = "&"
		}
		writeJSON(w, http.StatusOK, map[string]string{"redirect": returnTo + joiner + "notice=" + notice})
		return
	}
	code, err := randomCode()
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	id, err := s.store.CreateRedemptionCode(r.Context(), user.ID, cafe.ID, pass.Subscription.ID, code, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"redirect": "/code/" + id})
}

func (s *Server) getCode(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "customer")
	if user == nil {
		return
	}
	code, err := s.store.GetCodeForUser(r.Context(), chi.URLParam(r, "id"), user.ID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if code == nil {
		writeError(w, http.StatusNotFound, "not found")
		return
	}
	cafe, err := s.store.GetCafe(r.Context(), code.CafeID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	now := time.Now().UnixMilli()
	usable := code.ConsumedAt == nil && code.CancelledAt == nil && code.ExpiresAt > now
	remaining := code.ExpiresAt - now
	if remaining < 0 {
		remaining = 0
	}
	pass, err := s.store.GetPassSummary(r.Context(), user.ID, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"code":        code,
		"cafe":        cafe,
		"usable":      usable,
		"remainingMs": remaining,
		"pass":        pass,
	})
}

func (s *Server) redeem(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "cafe")
	if user == nil {
		return
	}
	var body struct {
		Code string `json:"code"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	digits := nonDigit.ReplaceAllString(body.Code, "")
	if len(digits) != 6 {
		writeJSON(w, http.StatusOK, deskResult("not_found"))
		return
	}
	fail := s.store.ConfirmRedemption(r.Context(), *user.CafeID, digits, time.Now())
	if fail == "" {
		writeJSON(w, http.StatusOK, deskResult("success"))
		return
	}
	writeJSON(w, http.StatusOK, deskResult(string(fail)))
}

func (s *Server) cafeMetrics(w http.ResponseWriter, r *http.Request) {
	user := s.requireRole(w, r, "cafe")
	if user == nil {
		return
	}
	cafe, err := s.store.GetCafe(r.Context(), *user.CafeID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	metrics, err := s.store.GetCafeMetrics(r.Context(), *user.CafeID, time.Now())
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"cafe": cafe, "metrics": metrics, "user": publicUser(user)})
}

func randomCode() (string, error) {
	n, err := rand.Int(rand.Reader, big.NewInt(1_000_000))
	if err != nil {
		return "", err
	}
	return fmt.Sprintf("%06d", n.Int64()), nil
}

func safeInternalPath(value, fallback string) string {
	if value == "" || !strings.HasPrefix(value, "/") || strings.HasPrefix(value, "//") || strings.Contains(value, "\\") {
		return fallback
	}
	return value
}

// isIstDate checks YYYY-MM-DD calendar dates used for redemption days.
func isIstDate(value string) bool {
	if len(value) != 10 || value[4] != '-' || value[7] != '-' {
		return false
	}
	_, err := time.Parse("2006-01-02", value)
	return err == nil
}

func deskResult(key string) map[string]any {
	results := map[string]map[string]string{
		"success":    {"tone": "success", "title": "Redemption Confirmed", "body": "This cup has been added to today's total."},
		"not_found":  {"tone": "danger", "title": "Code Not Valid", "body": "Check the code and try again."},
		"cancelled":  {"tone": "warning", "title": "Code Replaced", "body": "Ask the customer for the latest code on their phone."},
		"consumed":   {"tone": "warning", "title": "Code Already Used", "body": "This code has already been redeemed."},
		"expired":    {"tone": "warning", "title": "Code Expired", "body": "Ask the customer to generate a new code."},
		"wrong_cafe": {"tone": "danger", "title": "Code for Another Cafe", "body": "This code was generated for a different cafe."},
		"inactive":   {"tone": "danger", "title": "Pass Not Active", "body": "This pass is not active."},
		"daily_cap":  {"tone": "warning", "title": "Already Redeemed Today", "body": "This pass can be used once per day."},
		"pass_cap":   {"tone": "warning", "title": "Cup Limit Reached", "body": "This pass has already been used for 30 cups."},
	}
	if v, ok := results[key]; ok {
		return map[string]any{"key": key, "tone": v["tone"], "title": v["title"], "body": v["body"]}
	}
	return map[string]any{"key": key, "tone": "danger", "title": "Unable to redeem", "body": "Try again."}
}
