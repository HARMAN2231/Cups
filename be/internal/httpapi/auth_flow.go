package httpapi

import (
	"context"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/HARMAN2231/Cups/be/internal/auth"
	"github.com/HARMAN2231/Cups/be/internal/domain"
	"github.com/HARMAN2231/Cups/be/internal/mail"
	"github.com/HARMAN2231/Cups/be/internal/store"
)

const resetTTL = 30 * time.Minute

func passwordFieldError(password string) string {
	if len(password) < 8 {
		return "Use at least 8 characters."
	}
	if len(password) > 72 {
		return "Use at most 72 characters."
	}
	return ""
}

func normalizeEmail(raw string) (string, bool) {
	email := strings.ToLower(strings.TrimSpace(raw))
	if len(email) < 3 || len(email) > 120 || strings.Count(email, "@") != 1 || strings.ContainsAny(email, " \t") {
		return "", false
	}
	local, domain, _ := strings.Cut(email, "@")
	if local == "" || !strings.Contains(domain, ".") {
		return "", false
	}
	return email, true
}

func (s *Server) googleConfigured() bool {
	return s.cfg.GoogleClientID != "" && s.cfg.GoogleClientSecret != ""
}

func (s *Server) front(path string) string {
	return s.cfg.PublicURL + path
}

func (s *Server) redirectAuthError(w http.ResponseWriter, r *http.Request, role string) {
	path := "/login/customer?error=gmail"
	if role == "cafe" {
		path = "/login/cafe?error=gmail"
	}
	http.Redirect(w, r, s.front(path), http.StatusFound)
}

func (s *Server) googleStart(w http.ResponseWriter, r *http.Request) {
	if !s.googleConfigured() {
		writeError(w, http.StatusServiceUnavailable, "gmail login is not configured")
		return
	}
	role := r.URL.Query().Get("role")
	if role != "cafe" {
		role = "customer"
	}
	state, err := auth.NewOAuthState(s.cfg.SessionSecret, role)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	auth.SetOAuthStateCookie(w, state, s.cfg.CookieSecure)
	q := url.Values{}
	q.Set("client_id", s.cfg.GoogleClientID)
	q.Set("redirect_uri", s.cfg.GoogleRedirectURL)
	q.Set("response_type", "code")
	q.Set("scope", "openid email profile")
	q.Set("state", state)
	q.Set("prompt", "select_account")
	http.Redirect(w, r, "https://accounts.google.com/o/oauth2/v2/auth?"+q.Encode(), http.StatusFound)
}

func (s *Server) googleCallback(w http.ResponseWriter, r *http.Request) {
	auth.ClearOAuthStateCookie(w, s.cfg.CookieSecure)
	state := r.URL.Query().Get("state")
	role, stateOK := auth.ParseOAuthState(state, s.cfg.SessionSecret)
	if !stateOK {
		role = "customer"
	}
	if !s.googleConfigured() || r.URL.Query().Get("error") != "" {
		s.redirectAuthError(w, r, role)
		return
	}
	cookie, err := r.Cookie(auth.OAuthStateCookie)
	if err != nil || cookie.Value == "" ||
		subtle.ConstantTimeCompare([]byte(cookie.Value), []byte(state)) != 1 || !stateOK {
		s.redirectAuthError(w, r, role)
		return
	}
	code := r.URL.Query().Get("code")
	if code == "" {
		s.redirectAuthError(w, r, role)
		return
	}
	profile, err := exchangeGoogleCode(r.Context(), s.cfg.GoogleClientID, s.cfg.GoogleClientSecret, s.cfg.GoogleRedirectURL, code)
	if err != nil || profile == nil || profile.Sub == "" || !profile.EmailVerified {
		if err != nil {
			log.Printf("gmail login: %v", err)
		}
		s.redirectAuthError(w, r, role)
		return
	}
	email, ok := normalizeEmail(profile.Email)
	if !ok {
		s.redirectAuthError(w, r, role)
		return
	}
	name := googleDisplayName(profile.Name, email)
	var user *store.User
	if role == "cafe" {
		user, err = s.store.UpsertGoogleCafe(r.Context(), profile.Sub, email, name)
		if errors.Is(err, store.ErrNotCafe) || errors.Is(err, store.ErrConflict) {
			s.redirectAuthError(w, r, role)
			return
		}
	} else {
		user, err = s.store.UpsertGoogleCustomer(r.Context(), profile.Sub, email, name)
		if errors.Is(err, store.ErrNotCustomer) || errors.Is(err, store.ErrConflict) {
			s.redirectAuthError(w, r, role)
			return
		}
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	s.finishGoogleLogin(w, r, user)
}

func (s *Server) finishGoogleLogin(w http.ResponseWriter, r *http.Request, user *store.User) {
	needsSetup := !user.PasswordSet || (user.Role == "cafe" && (user.CafeID == nil || *user.CafeID == ""))
	if needsSetup {
		auth.SetSetupCookie(w, user.ID, s.cfg.SessionSecret, s.cfg.CookieSecure)
		path := "/setup-profile"
		if user.Role == "cafe" {
			path = "/setup-cafe"
		}
		http.Redirect(w, r, s.front(path), http.StatusFound)
		return
	}
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	auth.SetCookie(w, user.ID, s.cfg.SessionSecret, user.SessionVersion, s.cfg.CookieSecure)
	redirect := "/home"
	if user.Role == "cafe" {
		redirect = "/cafe"
	}
	http.Redirect(w, r, s.front(redirect), http.StatusFound)
}

func (s *Server) setupPassword(w http.ResponseWriter, r *http.Request) {
	userID := auth.ReadSetupUserID(r, s.cfg.SessionSecret)
	if userID == "" {
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Continue with Gmail again to finish your profile."})
		return
	}
	var body struct {
		Name     string `json:"name"`
		Phone    string `json:"phone"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	user, err := s.store.GetUserByID(r.Context(), userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if user == nil || user.Role != "customer" {
		auth.ClearSetupCookie(w, s.cfg.CookieSecure)
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Continue with Gmail again to finish your profile."})
		return
	}
	if user.PasswordSet {
		auth.ClearSetupCookie(w, s.cfg.CookieSecure)
		writeJSON(w, http.StatusConflict, formState{FormError: "Your profile is already set up. Sign in instead."})
		return
	}
	fs := formState{FieldErrors: map[string]string{}}
	name := strings.TrimSpace(body.Name)
	if len(name) < 2 || len(name) > 80 {
		fs.FieldErrors["name"] = "Enter your full name."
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
	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	updated, err := s.store.CompleteCustomerProfile(r.Context(), user.ID, name, phone, hash)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	auth.SetCookie(w, updated.ID, s.cfg.SessionSecret, updated.SessionVersion, s.cfg.CookieSecure)
	writeJSON(w, http.StatusOK, map[string]any{"user": publicUser(updated), "redirect": "/home"})
}

func (s *Server) setupCafe(w http.ResponseWriter, r *http.Request) {
	userID := auth.ReadSetupUserID(r, s.cfg.SessionSecret)
	if userID == "" {
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Continue with Gmail again to finish cafe setup."})
		return
	}
	var body struct {
		Name         string `json:"name"`
		ShortAddress string `json:"shortAddress"`
		City         string `json:"city"`
		Address      string `json:"address"`
		Description  string `json:"description"`
		OpeningHours string `json:"openingHours"`
		CoverImage   string `json:"coverImage"`
		CupTenths    int    `json:"cupTenths"`
		Password     string `json:"password"`
		DeskName     string `json:"deskName"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	user, err := s.store.GetUserByID(r.Context(), userID)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if user == nil || user.Role != "cafe" {
		auth.ClearSetupCookie(w, s.cfg.CookieSecure)
		writeJSON(w, http.StatusUnauthorized, formState{FormError: "Continue with Gmail again to finish cafe setup."})
		return
	}
	if user.CafeID != nil && *user.CafeID != "" && user.PasswordSet {
		auth.ClearSetupCookie(w, s.cfg.CookieSecure)
		writeJSON(w, http.StatusConflict, formState{FormError: "This cafe desk is already set up. Sign in instead."})
		return
	}

	fs := formState{FieldErrors: map[string]string{}}
	name := strings.TrimSpace(body.Name)
	short := strings.TrimSpace(body.ShortAddress)
	city := strings.TrimSpace(body.City)
	address := strings.TrimSpace(body.Address)
	description := strings.TrimSpace(body.Description)
	hours := strings.TrimSpace(body.OpeningHours)
	deskName := strings.TrimSpace(body.DeskName)
	if deskName == "" {
		deskName = name + " Desk"
	}
	if len(name) < 2 || len(name) > 80 {
		fs.FieldErrors["name"] = "Enter your cafe name."
	}
	if len(short) < 2 || len(short) > 120 {
		fs.FieldErrors["shortAddress"] = "Enter a short street or area."
	}
	if len(city) < 2 || len(city) > 80 {
		fs.FieldErrors["city"] = "Enter a city."
	}
	if len(address) < 4 || len(address) > 200 {
		fs.FieldErrors["address"] = "Enter the full address."
	}
	if len(description) < 8 || len(description) > 400 {
		fs.FieldErrors["description"] = "Add a short description (at least 8 characters)."
	}
	if hours == "" {
		hours = "8:00 AM - 9:00 PM"
	}
	if len(hours) > 80 {
		fs.FieldErrors["openingHours"] = "Keep opening hours under 80 characters."
	}
	if len(deskName) < 2 || len(deskName) > 80 {
		fs.FieldErrors["deskName"] = "Enter a desk contact name."
	}
	if msg := passwordFieldError(body.Password); msg != "" {
		fs.FieldErrors["password"] = msg
	}
	cupTenths := body.CupTenths
	if cupTenths == 0 {
		cupTenths = 10
	}
	if cupTenths != 10 && cupTenths != 15 && cupTenths != 20 {
		fs.FieldErrors["cupTenths"] = "Choose 1, 1.5, or 2 cups per visit."
	}
	cover := strings.TrimSpace(body.CoverImage)
	if cover == "" {
		cover = "/images/south-yard.jpg"
	}
	if !strings.HasPrefix(cover, "/images/") || strings.Contains(cover, "..") {
		fs.FieldErrors["coverImage"] = "Choose a valid cover image."
	}
	if len(fs.FieldErrors) > 0 {
		writeJSON(w, http.StatusBadRequest, fs)
		return
	}
	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	cafe := store.Cafe{
		Name: name, ShortAddress: short, City: city, Address: address,
		Description: description, OpeningHours: hours, CoverImage: cover,
		PayoutPaise: domain.DefaultPayoutPaise, CupTenths: cupTenths,
	}
	updated, err := s.store.CompleteCafeSetup(r.Context(), user.ID, hash, cafe, deskName)
	if errors.Is(err, store.ErrConflict) {
		writeJSON(w, http.StatusConflict, formState{FormError: "This cafe desk is already set up. Sign in instead."})
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	auth.SetCookie(w, updated.ID, s.cfg.SessionSecret, updated.SessionVersion, s.cfg.CookieSecure)
	writeJSON(w, http.StatusOK, map[string]any{"user": publicUser(updated), "redirect": "/cafe"})
}

func (s *Server) forgotPassword(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Email string `json:"email"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	email, ok := normalizeEmail(body.Email)
	if !ok {
		writeJSON(w, http.StatusBadRequest, formState{FieldErrors: map[string]string{"email": "Enter a valid email address."}})
		return
	}
	user, err := s.store.GetUserByEmail(r.Context(), email)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	if user != nil && user.Role == "customer" {
		token, tokenHash, err := auth.NewSecretToken()
		if err != nil {
			writeError(w, http.StatusInternalServerError, "server error")
			return
		}
		send, err := s.store.IssuePasswordReset(r.Context(), user.ID, tokenHash, time.Now())
		if err != nil {
			writeError(w, http.StatusInternalServerError, "server error")
			return
		}
		if send {
			s.deliverReset(user.Email, s.front("/reset-password?token="+url.QueryEscape(token)))
		}
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"ok":      true,
		"message": "If an account exists for that email, we sent a reset link.",
	})
}

func (s *Server) resetPassword(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Token    string `json:"token"`
		Password string `json:"password"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	token := strings.TrimSpace(body.Token)
	fs := formState{FieldErrors: map[string]string{}}
	if token == "" {
		fs.FormError = "This reset link is invalid or has expired."
	}
	if msg := passwordFieldError(body.Password); msg != "" {
		fs.FieldErrors["password"] = msg
	}
	if fs.FormError != "" || len(fs.FieldErrors) > 0 {
		writeJSON(w, http.StatusBadRequest, fs)
		return
	}
	hash, err := auth.HashPassword(body.Password)
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	user, err := s.store.ResetCustomerPassword(r.Context(), auth.HashToken(token), hash, time.Now())
	if errors.Is(err, store.ErrNotFound) {
		writeJSON(w, http.StatusBadRequest, formState{FormError: "This reset link is invalid or has expired."})
		return
	}
	if err != nil {
		writeError(w, http.StatusInternalServerError, "server error")
		return
	}
	auth.ClearSetupCookie(w, s.cfg.CookieSecure)
	auth.SetCookie(w, user.ID, s.cfg.SessionSecret, user.SessionVersion, s.cfg.CookieSecure)
	writeJSON(w, http.StatusOK, map[string]any{"user": publicUser(user), "redirect": "/home"})
}

func (s *Server) deliverReset(to, link string) {
	body := "Use this link to set a new password. It expires in " + fmt.Sprintf("%d", int(resetTTL.Minutes())) + " minutes.\n\n" +
		link + "\n\nIf you did not ask for this, you can ignore this email.\n"
	sender := mail.SMTP{
		Host: s.cfg.SMTPHost,
		Port: s.cfg.SMTPPort,
		User: s.cfg.SMTPUser,
		Pass: s.cfg.SMTPPass,
		From: s.cfg.SMTPFrom,
	}
	if !sender.Enabled() {
		log.Printf("smtp not configured; password reset link: %s", link)
		return
	}
	if err := sender.Send(to, "Reset your Cups password", body); err != nil {
		log.Printf("password reset email failed: %v", err)
	}
}

type googleProfile struct {
	Sub           string `json:"sub"`
	Email         string `json:"email"`
	EmailVerified bool   `json:"email_verified"`
	Name          string `json:"name"`
}

func exchangeGoogleCode(ctx context.Context, clientID, clientSecret, redirectURL, code string) (*googleProfile, error) {
	ctx, cancel := context.WithTimeout(ctx, 10*time.Second)
	defer cancel()

	form := url.Values{}
	form.Set("code", code)
	form.Set("client_id", clientID)
	form.Set("client_secret", clientSecret)
	form.Set("redirect_uri", redirectURL)
	form.Set("grant_type", "authorization_code")
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://oauth2.googleapis.com/token", strings.NewReader(form.Encode()))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Content-Type", "application/x-www-form-urlencoded")
	res, err := http.DefaultClient.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	raw, err := io.ReadAll(io.LimitReader(res.Body, 1<<20))
	if err != nil {
		return nil, err
	}
	var tok struct {
		AccessToken string `json:"access_token"`
		Error       string `json:"error"`
	}
	if err := json.Unmarshal(raw, &tok); err != nil {
		return nil, err
	}
	if res.StatusCode != http.StatusOK || tok.AccessToken == "" {
		if tok.Error == "" {
			tok.Error = res.Status
		}
		return nil, fmt.Errorf("google token: %s", tok.Error)
	}

	ureq, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://www.googleapis.com/oauth2/v3/userinfo", nil)
	if err != nil {
		return nil, err
	}
	ureq.Header.Set("Authorization", "Bearer "+tok.AccessToken)
	ures, err := http.DefaultClient.Do(ureq)
	if err != nil {
		return nil, err
	}
	defer ures.Body.Close()
	raw, err = io.ReadAll(io.LimitReader(ures.Body, 1<<20))
	if err != nil {
		return nil, err
	}
	if ures.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("google userinfo: %s", ures.Status)
	}
	var profile googleProfile
	if err := json.Unmarshal(raw, &profile); err != nil {
		return nil, err
	}
	return &profile, nil
}

func googleDisplayName(name, email string) string {
	name = strings.TrimSpace(name)
	if name == "" {
		if at := strings.Index(email, "@"); at > 0 {
			name = email[:at]
		}
	}
	if utf8.RuneCountInString(name) > 80 {
		runes := []rune(name)
		name = string(runes[:80])
	}
	if utf8.RuneCountInString(name) < 2 {
		return "Cups member"
	}
	return name
}
