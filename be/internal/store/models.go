package store

type Cafe struct {
	ID           string     `json:"id"`
	Name         string     `json:"name"`
	ShortAddress string     `json:"shortAddress"`
	City         string     `json:"city"`
	Address      string     `json:"address"`
	Description  string     `json:"description"`
	OpeningHours string     `json:"openingHours"`
	CoverImage   string     `json:"coverImage"`
	PayoutPaise  int        `json:"payoutPaise"`
	CupTenths    int        `json:"cupTenths"`
	Lat          *float64   `json:"lat,omitempty"`
	Lng          *float64   `json:"lng,omitempty"`
	IsNew        bool       `json:"isNew"`
	Menu         []MenuItem `json:"menu,omitempty"`
}

type MenuItem struct {
	ID        string `json:"id"`
	CafeID    string `json:"cafeId"`
	Name      string `json:"name"`
	Tag       string `json:"tag"`
	Image     string `json:"image"`
	SortOrder int    `json:"sortOrder"`
}

type User struct {
	ID             string  `json:"id"`
	Email          string  `json:"email"`
	PasswordHash   string  `json:"-"`
	Name           string  `json:"name"`
	Phone          *string `json:"phone"`
	Role           string  `json:"role"`
	CafeID         *string `json:"cafeId"`
	GoogleSub      *string `json:"-"`
	PasswordSet    bool    `json:"-"`
	EmailVerified  bool    `json:"-"`
	SessionVersion int     `json:"-"`
}

type Subscription struct {
	ID         string `json:"id"`
	UserID     string `json:"userId"`
	PricePaise int    `json:"pricePaise"`
	StartsAt   int64  `json:"startsAt"`
	EndsAt     int64  `json:"endsAt"`
	Status     string `json:"status"`
}

type RedemptionCode struct {
	ID             string `json:"id"`
	UserID         string `json:"userId"`
	CafeID         string `json:"cafeId"`
	SubscriptionID string `json:"subscriptionId"`
	Code           string `json:"code"`
	ExpiresAt      int64  `json:"expiresAt"`
	ConsumedAt     *int64 `json:"consumedAt"`
	CancelledAt    *int64 `json:"cancelledAt"`
	CreatedAt      int64  `json:"createdAt"`
}

type Redemption struct {
	ID             string `json:"id"`
	UserID         string `json:"userId"`
	CafeID         string `json:"cafeId"`
	SubscriptionID string `json:"subscriptionId"`
	CodeID         string `json:"codeId"`
	IstDate        string `json:"istDate"`
	PayoutPaise    int    `json:"payoutPaise"`
	CupTenths      int    `json:"cupTenths"`
	CreatedAt      int64  `json:"createdAt"`
}

type ActivityItem struct {
	ID         string `json:"id"`
	IstDate    string `json:"istDate"`
	CreatedAt  int64  `json:"createdAt"`
	CupTenths  int    `json:"cupTenths"`
	CafeID     string `json:"cafeId"`
	CafeName   string `json:"cafeName"`
	CoverImage string `json:"coverImage"`
}

type ActivityQuery struct {
	Date string // exact IST date YYYY-MM-DD
	From string // inclusive IST date
	To   string // inclusive IST date
}

type PassSummary struct {
	Subscription       *Subscription `json:"subscription"`
	Active             bool          `json:"active"`
	DaysLeft           int           `json:"daysLeft"`
	CupsUsed           float64       `json:"cupsUsed"`
	RedeemedToday      bool          `json:"redeemedToday"`
	CupsRemainingToday int           `json:"cupsRemainingToday"`
}

type CafeMetrics struct {
	TodayCups       int `json:"todayCups"`
	MonthToDateCups int `json:"monthToDateCups"`
	AmountOwedPaise int `json:"amountOwedPaise"`
}
