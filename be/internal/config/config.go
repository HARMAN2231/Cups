package config

import "os"

type Config struct {
	DatabaseURL   string
	SessionSecret string
	CORSOrigin    string
	Port          string
}

func Load() Config {
	return Config{
		DatabaseURL:   env("DATABASE_URL", "postgres://cups:cups@localhost:5432/cups?sslmode=disable"),
		SessionSecret: env("SESSION_SECRET", "dev-cafe-pass-secret"),
		CORSOrigin:    env("CORS_ORIGIN", "http://localhost:5173"),
		Port:          env("PORT", "8080"),
	}
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
