package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/HARMAN2231/Cups/be/internal/config"
	"github.com/HARMAN2231/Cups/be/internal/db"
)

func main() {
	cfg := config.Load()
	ctx := context.Background()

	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer pool.Close()

	applied, err := db.Migrate(ctx, pool)
	if err != nil {
		log.Fatalf("migrate: %v", err)
	}
	if len(applied) == 0 {
		fmt.Println("migrations: up to date")
		os.Exit(0)
	}
	fmt.Println("migrations applied:")
	for _, name := range applied {
		fmt.Println(" -", name)
	}
}
