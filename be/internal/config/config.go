package config

import (
	"os"
	"strings"
)

type Config struct {
	DatabaseURL        string
	SessionSecret      string
	CORSOrigin         string
	Port               string
	PublicURL          string
	CookieSecure       bool
	GoogleClientID     string
	GoogleClientSecret string
	GoogleRedirectURL  string
	SMTPHost           string
	SMTPPort           string
	SMTPUser           string
	SMTPPass           string
	SMTPFrom           string
}

func Load() Config {
	cors := env("CORS_ORIGIN", "http://localhost:5173")
	smtpUser := env("SMTP_USER", "")
	return Config{
		DatabaseURL:        env("DATABASE_URL", "postgres://cups:cups@localhost:5432/cups?sslmode=disable"),
		SessionSecret:      env("SESSION_SECRET", "dev-cafe-pass-secret"),
		CORSOrigin:         cors,
		Port:               env("PORT", "8080"),
		PublicURL:          strings.TrimRight(env("APP_PUBLIC_URL", cors), "/"),
		CookieSecure:       env("COOKIE_SECURE", "") == "true" || env("COOKIE_SECURE", "") == "1",
		GoogleClientID:     env("GOOGLE_CLIENT_ID", ""),
		GoogleClientSecret: env("GOOGLE_CLIENT_SECRET", ""),
		GoogleRedirectURL:  env("GOOGLE_REDIRECT_URL", "http://localhost:8080/api/auth/google/callback"),
		SMTPHost:           env("SMTP_HOST", ""),
		SMTPPort:           env("SMTP_PORT", "587"),
		SMTPUser:           smtpUser,
		SMTPPass:           env("SMTP_PASSWORD", ""),
		SMTPFrom:           env("SMTP_FROM", smtpUser),
	}
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
