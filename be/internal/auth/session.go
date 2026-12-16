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
	CookieName    = "cafe_pass_session"
	MaxAgeSeconds = 60 * 60 * 24 * 30
)

type Session struct {
	UserID string `json:"userId"`
	Exp    int64  `json:"exp"`
}

func Seal(userID, secret string) string {
	payload := Session{
		UserID: userID,
		Exp:    time.Now().UnixMilli() + MaxAgeSeconds*1000,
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

func SetCookie(w http.ResponseWriter, userID, secret string, secure bool) {
	http.SetCookie(w, &http.Cookie{
		Name:     CookieName,
		Value:    Seal(userID, secret),
		Path:     "/",
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
		Secure:   secure,
		MaxAge:   MaxAgeSeconds,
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

func ReadUserID(r *http.Request, secret string) string {
	c, err := r.Cookie(CookieName)
	if err != nil || c.Value == "" {
		return ""
	}
	s := Open(c.Value, secret)
	if s == nil {
		return ""
	}
	return s.UserID
}
