package store

type Cafe struct {
	ID           string `json:"id"`
	Name         string `json:"name"`
	ShortAddress string `json:"shortAddress"`
	City         string `json:"city"`
	Address      string `json:"address"`
	Description  string `json:"description"`
	OpeningHours string `json:"openingHours"`
	CoverImage   string `json:"coverImage"`
	PayoutPaise  int    `json:"payoutPaise"`
	CupTenths    int    `json:"cupTenths"`
}

type User struct {
	ID           string  `json:"id"`
	Email        string  `json:"email"`
	PasswordHash string  `json:"-"`
	Name         string  `json:"name"`
	Phone        *string `json:"phone"`
	Role         string  `json:"role"`
	CafeID       *string `json:"cafeId"`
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
	ID        string `json:"id"`
	IstDate   string `json:"istDate"`
	CreatedAt int64  `json:"createdAt"`
	CupTenths int    `json:"cupTenths"`
	CafeName  string `json:"cafeName"`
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
