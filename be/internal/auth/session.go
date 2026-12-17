package auth

import (
	"crypto/hmac"
	"crypto/sha256"
	"encoding/base64"
	"encoding/json"
	"net/http"
	"strings"
	"time"
)

const (
	CookieName         = "cafe_pass_session"
	SetupCookieName    = "cafe_pass_pwsetup"
	OAuthStateCookie   = "cafe_pass_oauth_state"
	MaxAgeSeconds      = 60 * 60 * 24 * 30
	SetupMaxAgeSeconds = 60 * 15
)

type Session struct {
	UserID  string `json:"userId"`
	Exp     int64  `json:"exp"`
	Version int    `json:"ver"`
}

func Seal(userID, secret string, version int) string {
	return seal(userID, secret, version, MaxAgeSeconds)
}

func SealSetup(userID, secret string) string {
	return seal(userID, secret, 0, SetupMaxAgeSeconds)
}

func seal(userID, secret string, version, ttlSeconds int) string {
	payload := Session{
		UserID:  userID,
		Exp:     time.Now().UnixMilli() + int64(ttlSeconds)*1000,
		Version: version,
	}
	raw, _ := json.Marshal(payload)
	body := base64.RawURLEncoding.EncodeToString(raw)
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(body))
	sig := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	return body + "." + sig
}

func Open(token, secret string) *Session {
	parts := strings.Split(token, ".")
	if len(parts) != 2 {
		return nil
	}
	body, sig := parts[0], parts[1]
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(body))
	expected := base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
	if !hmac.Equal([]byte(sig), []byte(expected)) {
		return nil
	}
	raw, err := base64.RawURLEncoding.DecodeString(body)
	if err != nil {
		return nil
	}
	var s Session
	if err := json.Unmarshal(raw, &s); err != nil {
		return nil
	}
	if s.UserID == "" || s.Exp < time.Now().UnixMilli() {
		return nil
	}
	return &s
}

func SetCookie(w http.ResponseWriter, userID, secret string, version int, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     CookieName,
		Value:    Seal(userID, secret, version),
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   MaxAgeSeconds,
	})
}

func SetSetupCookie(w http.ResponseWriter, userID, secret string, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     SetupCookieName,
		Value:    SealSetup(userID, secret),
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   SetupMaxAgeSeconds,
	})
}

func ClearSetupCookie(w http.ResponseWriter, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     SetupCookieName,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   -1,
	})
}

func SetOAuthStateCookie(w http.ResponseWriter, state string, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     OAuthStateCookie,
		Value:    state,
		Path:     "/api/auth/google/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   int(OAuthStateTTL.Seconds()),
	})
}

func ClearOAuthStateCookie(w http.ResponseWriter, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     OAuthStateCookie,
		Value:    "",
		Path:     "/api/auth/google/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   -1,
	})
}

func ClearCookie(w http.ResponseWriter, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     CookieName,
		Value:    "",
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   -1,
	})
}

func ReadSession(r *http.Request, secret string) (userID string, version int, ok bool) {
	c, err := r.Cookie(CookieName)
	if err != nil || c.Value == "" {
		return "", 0, false
	}
	s := Open(c.Value, secret)
	if s == nil {
		return "", 0, false
	}
	return s.UserID, s.Version, true
}

func ReadSetupUserID(r *http.Request, secret string) string {
	c, err := r.Cookie(SetupCookieName)
	if err != nil || c.Value == "" {
		return ""
	}
	s := Open(c.Value, secret)
	if s == nil {
		return ""
	}
	return s.UserID
}
