package main

import (
	"context"
	"fmt"
	"log"
	"os"

	"github.com/HARMAN2231/Cups/be/internal/auth"
	"github.com/HARMAN2231/Cups/be/internal/config"
	"github.com/HARMAN2231/Cups/be/internal/db"
	"github.com/HARMAN2231/Cups/be/internal/domain"
	"github.com/HARMAN2231/Cups/be/internal/store"
)

// Plaintext passwords exist only in this seed binary for hashing — never written to the DB.
const (
	customerEmail    = "customer@cafepass.example"
	customerPassword = "demo-pass"
	customerName     = "Demo Customer"
	customerPhone    = "9876543210"
	cafePassword     = "counter-demo"
)

type partner struct {
	ID           string
	Name         string
	ShortAddress string
	City         string
	Address      string
	Description  string
	OpeningHours string
	CoverImage   string
	CupTenths    int
	Email        string
}

func main() {
	cfg := config.Load()
	ctx := context.Background()

	pool, err := db.Connect(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("db connect: %v", err)
	}
	defer pool.Close()

	if err := db.Migrate(ctx, pool); err != nil {
		log.Fatalf("migrate: %v", err)
	}

	st := store.New(pool)

	customerHash, err := auth.HashPassword(customerPassword)
	if err != nil {
		log.Fatalf("hash customer password: %v", err)
	}
	if err := st.UpsertCustomer(ctx, customerEmail, customerHash, customerName, customerPhone); err != nil {
		log.Fatalf("seed customer: %v", err)
	}

	cafeHash, err := auth.HashPassword(cafePassword)
	if err != nil {
		log.Fatalf("hash cafe password: %v", err)
	}

	partners := []partner{
		{
			ID: "south-yard", Name: "South Yard", ShortAddress: "12th Main, Indiranagar", City: "Bengaluru",
			Address: "12th Main, Indiranagar, Bengaluru",
			Description: "Filter coffee and espresso in a shaded courtyard off 12th Main. Morning light sits on the stone tables.",
			OpeningHours: "8:00 AM - 9:00 PM", CoverImage: "/images/south-yard.jpg", CupTenths: 10, Email: "desk@southyard.example",
		},
		{
			ID: "milk-and-rye", Name: "Milk and Rye", ShortAddress: "80 Feet Road, Koramangala", City: "Bengaluru",
			Address: "80 Feet Road, Koramangala, Bengaluru",
			Description: "A Koramangala counter for cappuccinos and thick toast. The room is small and opens early.",
			OpeningHours: "7:30 AM - 10:00 PM", CoverImage: "/images/milk-and-rye.jpg", CupTenths: 15, Email: "desk@milkandrye.example",
		},
		{
			ID: "third-pour", Name: "Third Pour", ShortAddress: "Lavelle Road", City: "Bengaluru",
			Address: "Lavelle Road, Bengaluru",
			Description: "Espresso and a short pastry list, with one quiet table at the back for a single cup.",
			OpeningHours: "8:30 AM - 8:00 PM", CoverImage: "/images/third-pour.jpg", CupTenths: 20, Email: "desk@thirdpour.example",
		},
		{
			ID: "station-counter", Name: "Station Counter", ShortAddress: "Hill Road, Bandra", City: "Mumbai",
			Address: "Hill Road, Bandra West, Mumbai",
			Description: "A morning stop on Hill Road. The milk comes out hot, and the window faces the street.",
			OpeningHours: "7:00 AM - 9:00 PM", CoverImage: "/images/station-counter.jpg", CupTenths: 10, Email: "desk@stationcounter.example",
		},
		{
			ID: "salt-window", Name: "Salt Window", ShortAddress: "Wodehouse Road, Colaba", City: "Mumbai",
			Address: "Wodehouse Road, Colaba, Mumbai",
			Description: "A Colaba room with a long window and a short espresso menu.",
			OpeningHours: "8:00 AM - 11:00 PM", CoverImage: "/images/salt-window.jpg", CupTenths: 15, Email: "desk@saltwindow.example",
		},
		{
			ID: "morning-kiln", Name: "Morning Kiln", ShortAddress: "Senapati Bapat Marg, Lower Parel", City: "Mumbai",
			Address: "Senapati Bapat Marg, Lower Parel, Mumbai",
			Description: "An early shift cafe in Lower Parel. Concrete, warm wood, and a steady cappuccino.",
			OpeningHours: "7:00 AM - 8:00 PM", CoverImage: "/images/morning-kiln.jpg", CupTenths: 10, Email: "desk@morningkiln.example",
		},
	}

	for _, p := range partners {
		cafe := store.Cafe{
			ID: p.ID, Name: p.Name, ShortAddress: p.ShortAddress, City: p.City, Address: p.Address,
			Description: p.Description, OpeningHours: p.OpeningHours, CoverImage: p.CoverImage,
			PayoutPaise: domain.DefaultPayoutPaise, CupTenths: p.CupTenths,
		}
		if err := st.UpsertCafeAndDesk(ctx, cafe, p.Email, cafeHash, p.Name+" Desk"); err != nil {
			log.Fatalf("seed %s: %v", p.ID, err)
		}
	}

	fmt.Println("Seeded accounts (passwords bcrypt-hashed in DB):")
	fmt.Println()
	fmt.Println("Customer (shared demo):")
	fmt.Printf("  %s\n", customerEmail)
	fmt.Printf("  Password: %s\n", customerPassword)
	fmt.Println()
	fmt.Println("Cafe desk accounts:")
	for _, p := range partners {
		fmt.Printf("  %s\n", p.Email)
	}
	fmt.Printf("  Password: %s\n", cafePassword)
	os.Exit(0)
}
