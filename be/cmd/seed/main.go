package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"strings"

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

	applied, err := db.Migrate(ctx, pool)
	if err != nil {
		log.Fatalf("migrate: %v", err)
	}
	if len(applied) == 0 {
		fmt.Println("migrations: up to date")
	} else {
		fmt.Println("migrations applied:", strings.Join(applied, ", "))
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

	covers := []string{
		"/images/south-yard.jpg",
		"/images/milk-and-rye.jpg",
		"/images/third-pour.jpg",
		"/images/station-counter.jpg",
		"/images/salt-window.jpg",
		"/images/morning-kiln.jpg",
	}

	partners := []partner{
		{
			ID: "south-yard", Name: "South Yard", ShortAddress: "12th Main, Indiranagar", City: "Bengaluru",
			Address:      "12th Main, Indiranagar, Bengaluru",
			Description:  "Filter coffee and espresso in a shaded courtyard off 12th Main. Morning light sits on the stone tables.",
			OpeningHours: "8:00 AM - 9:00 PM", CoverImage: covers[0], CupTenths: 10, Email: "desk@southyard.example",
		},
		{
			ID: "milk-and-rye", Name: "Milk and Rye", ShortAddress: "80 Feet Road, Koramangala", City: "Bengaluru",
			Address:      "80 Feet Road, Koramangala, Bengaluru",
			Description:  "A Koramangala counter for cappuccinos and thick toast. The room is small and opens early.",
			OpeningHours: "7:30 AM - 10:00 PM", CoverImage: covers[1], CupTenths: 15, Email: "desk@milkandrye.example",
		},
		{
			ID: "third-pour", Name: "Third Pour", ShortAddress: "Lavelle Road", City: "Bengaluru",
			Address:      "Lavelle Road, Bengaluru",
			Description:  "Espresso and a short pastry list, with one quiet table at the back for a single cup.",
			OpeningHours: "8:30 AM - 8:00 PM", CoverImage: covers[2], CupTenths: 20, Email: "desk@thirdpour.example",
		},
		{
			ID: "station-counter", Name: "Station Counter", ShortAddress: "Hill Road, Bandra", City: "Mumbai",
			Address:      "Hill Road, Bandra West, Mumbai",
			Description:  "A morning stop on Hill Road. The milk comes out hot, and the window faces the street.",
			OpeningHours: "7:00 AM - 9:00 PM", CoverImage: covers[3], CupTenths: 10, Email: "desk@stationcounter.example",
		},
		{
			ID: "salt-window", Name: "Salt Window", ShortAddress: "Wodehouse Road, Colaba", City: "Mumbai",
			Address:      "Wodehouse Road, Colaba, Mumbai",
			Description:  "A Colaba room with a long window and a short espresso menu.",
			OpeningHours: "8:00 AM - 11:00 PM", CoverImage: covers[4], CupTenths: 15, Email: "desk@saltwindow.example",
		},
		{
			ID: "morning-kiln", Name: "Morning Kiln", ShortAddress: "Senapati Bapat Marg, Lower Parel", City: "Mumbai",
			Address:      "Senapati Bapat Marg, Lower Parel, Mumbai",
			Description:  "An early shift cafe in Lower Parel. Concrete, warm wood, and a steady cappuccino.",
			OpeningHours: "7:00 AM - 8:00 PM", CoverImage: covers[5], CupTenths: 10, Email: "desk@morningkiln.example",
		},
		// Jalandhar + major cities (one partner cafe each).
		cityCafe(0, covers, "model-town-brew", "Model Town Brew", "GT Road, Model Town", "Jalandhar",
			"A bright Model Town counter for filter coffee and evening espresso."),
		cityCafe(1, covers, "khan-market-cup", "Khan Market Cup", "Khan Market", "Delhi",
			"A packed Khan Market room with a short espresso list and street noise outside."),
		cityCafe(2, covers, "jubilee-pour", "Jubilee Pour", "Road No. 36, Jubilee Hills", "Hyderabad",
			"Jubilee Hills espresso and a quiet corner table for one cup."),
		cityCafe(3, covers, "besant-nook", "Besant Nook", "Besant Nagar Beach Road", "Chennai",
			"A Besant Nagar stop with sea air and a steady cappuccino."),
		cityCafe(4, covers, "park-street-roast", "Park Street Roast", "Park Street", "Kolkata",
			"Park Street coffee with warm pastry and late evening light."),
		cityCafe(5, covers, "koregaon-kiln", "Koregaon Kiln", "North Main Road, Koregaon Park", "Pune",
			"A Koregaon Park morning cafe with thick toast and hot milk."),
		cityCafe(0, covers, "sg-highway-sip", "SG Highway Sip", "SG Highway", "Ahmedabad",
			"An SG Highway counter for quick espresso between meetings."),
		cityCafe(1, covers, "c-scheme-cup", "C-Scheme Cup", "C-Scheme", "Jaipur",
			"C-Scheme espresso in a pink-stone room that opens early."),
		cityCafe(2, covers, "sector-17-brew", "Sector 17 Brew", "Sector 17 Plaza", "Chandigarh",
			"A Sector 17 plaza cafe with filter coffee and clean morning light."),
		cityCafe(3, covers, "hazratganj-hot", "Hazratganj Hot", "Hazratganj", "Lucknow",
			"Hazratganj coffee with a short menu and a long window."),
		cityCafe(4, covers, "fort-kochi-cup", "Fort Kochi Cup", "Princess Street, Fort Kochi", "Kochi",
			"Fort Kochi espresso a short walk from the water."),
		cityCafe(5, covers, "vijay-nagar-pour", "Vijay Nagar Pour", "AB Road, Vijay Nagar", "Indore",
			"Vijay Nagar coffee for the first meeting of the day."),
		cityCafe(0, covers, "cyber-hub-shot", "Cyber Hub Shot", "Cyber Hub, DLF Phase 2", "Gurugram",
			"A Cyber Hub espresso bar between offices and evening plans."),
		cityCafe(1, covers, "vesu-window", "Vesu Window", "Vesu Main Road", "Surat",
			"Vesu coffee with a street window and a quiet second table."),
		cityCafe(2, covers, "panjim-harbour", "Panjim Harbour", "18th June Road", "Goa",
			"A Panjim room for espresso before the afternoon heat."),
		cityCafe(3, covers, "civil-lines-drip", "Civil Lines Drip", "Civil Lines", "Nagpur",
			"Civil Lines filter coffee and a steady weekday crowd."),
	}

	offsets := [][2]float64{
		{0.012, 0.008}, {-0.01, 0.014}, {0.006, -0.012}, {-0.008, -0.006},
		{0.015, -0.004}, {-0.014, 0.01}, {0.004, 0.016}, {-0.006, -0.015},
	}
	for i, p := range partners {
		off := offsets[i%len(offsets)]
		lat, lng := cafePoint(p.City, off[0], off[1])
		cafe := store.Cafe{
			ID: p.ID, Name: p.Name, ShortAddress: p.ShortAddress, City: p.City, Address: p.Address,
			Description: p.Description, OpeningHours: p.OpeningHours, CoverImage: p.CoverImage,
			PayoutPaise: domain.DefaultPayoutPaise, CupTenths: p.CupTenths,
			Lat: lat, Lng: lng, IsNew: i >= len(partners)-3, Menu: defaultMenu(covers),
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
		fmt.Printf("  %s  (%s)\n", p.Email, p.City)
	}
	fmt.Printf("  Password: %s\n", cafePassword)
	os.Exit(0)
}

func cityCafe(coverIdx int, covers []string, id, name, short, city, description string) partner {
	emailLocal := strings.ReplaceAll(id, "-", "")
	return partner{
		ID:           id,
		Name:         name,
		ShortAddress: short,
		City:         city,
		Address:      short + ", " + city,
		Description:  description,
		OpeningHours: "8:00 AM - 9:00 PM",
		CoverImage:   covers[coverIdx%len(covers)],
		CupTenths:    10,
		Email:        "desk@" + emailLocal + ".example",
	}
}
