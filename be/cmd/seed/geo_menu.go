package main

import "github.com/HARMAN2231/Cups/be/internal/store"

var cityCenter = map[string][2]float64{
	"Bengaluru":  {12.9716, 77.5946},
	"Mumbai":     {19.0760, 72.8777},
	"Jalandhar":  {31.3260, 75.5762},
	"Delhi":      {28.6139, 77.2090},
	"Hyderabad":  {17.3850, 78.4867},
	"Chennai":    {13.0827, 80.2707},
	"Kolkata":    {22.5726, 88.3639},
	"Pune":       {18.5204, 73.8567},
	"Ahmedabad":  {23.0225, 72.5714},
	"Jaipur":     {26.9124, 75.7873},
	"Chandigarh": {30.7333, 76.7794},
	"Lucknow":    {26.8467, 80.9462},
	"Kochi":      {9.9312, 76.2673},
	"Indore":     {22.7196, 75.8577},
	"Gurugram":   {28.4595, 77.0266},
	"Surat":      {21.1702, 72.8311},
	"Goa":        {15.4909, 73.8278},
	"Nagpur":     {21.1458, 79.0882},
}

func cafePoint(city string, dx, dy float64) (lat, lng *float64) {
	c, ok := cityCenter[city]
	if !ok {
		return nil, nil
	}
	la := c[0] + dx
	ln := c[1] + dy
	return &la, &ln
}

func defaultMenu(covers []string) []store.MenuItem {
	drinks := []struct {
		name, tag string
	}{
		{"Iced Latte", "best_seller"},
		{"Cappuccino", "best_seller"},
		{"Cold Brew", "in_plan"},
		{"Caramel Latte", "in_plan"},
		{"Americano", "in_plan"},
		{"Mocha", "in_plan"},
	}
	out := make([]store.MenuItem, 0, len(drinks))
	for i, d := range drinks {
		out = append(out, store.MenuItem{
			Name: d.name, Tag: d.tag, Image: covers[i%len(covers)], SortOrder: i,
		})
	}
	return out
}
