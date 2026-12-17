package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/HARMAN2231/Cups/be/internal/config"
	"github.com/HARMAN2231/Cups/be/internal/db"
	"github.com/HARMAN2231/Cups/be/internal/httpapi"
	"github.com/HARMAN2231/Cups/be/internal/store"
)

func main() {
	cfg := config.Load()
	ctx := context.Background()

	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer pool.Close()

	// Schema changes are applied by `go run ./cmd/migrate` or `go run ./cmd/seed`
	// (seed still migrates before inserting demo data). The API assumes the DB is ready.
	if cfg.GoogleClientID == "" || cfg.GoogleClientSecret == "" {
		log.Printf("gmail login disabled: set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET")
	}

	handler := httpapi.New(cfg, store.New(pool))
	srv := &http.Server{
		Addr:              ":" + cfg.Port,
		Handler:           handler,
		ReadHeaderTimeout: 5 * time.Second,
	}

	go func() {
		log.Printf("api listening on http://localhost:%s", cfg.Port)
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server: %v", err)
		}
	}()

	stop := make(chan os.Signal, 1)
	signal.Notify(stop, syscall.SIGINT, syscall.SIGTERM)
	<-stop

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	_ = srv.Shutdown(shutdownCtx)
}
