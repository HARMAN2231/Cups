package domain

import "time"

const (
	PassPricePaise     = 399_900 // monthly · 30 cups
	YearlyPassPaise    = 5_999_900
	YearlyCups         = 360
	DailyHabitRupees   = 280
	PassDurationMs     = 30 * 24 * 60 * 60 * 1000
	YearlyDurationMs   = 365 * 24 * 60 * 60 * 1000
	MaxCupsPerPass     = 30
	CodeTTLMs          = 5 * 60 * 1000
	DefaultPayoutPaise = 9_000
)

type RedeemBlock string

const (
	BlockInactive RedeemBlock = "inactive"
	BlockDailyCap RedeemBlock = "daily_cap"
	BlockPassCap  RedeemBlock = "pass_cap"
)

type CodeFailure string

const (
	FailNotFound  CodeFailure = "not_found"
	FailCancelled CodeFailure = "cancelled"
	FailConsumed  CodeFailure = "consumed"
	FailExpired   CodeFailure = "expired"
	FailWrongCafe CodeFailure = "wrong_cafe"
	FailInactive  CodeFailure = "inactive"
	FailDailyCap  CodeFailure = "daily_cap"
	FailPassCap   CodeFailure = "pass_cap"
)

var ist = mustLoadLocation("Asia/Kolkata")

func mustLoadLocation(name string) *time.Location {
	loc, err := time.LoadLocation(name)
	if err != nil {
		return time.FixedZone("IST", 5*60*60+30*60)
	}
	return loc
}

func ISTDateString(t time.Time) string {
	return t.In(ist).Format("2006-01-02")
}

func IsPassActive(endsAtMs int64, now time.Time, status string) bool {
	return status == "active" && now.UnixMilli() < endsAtMs
}

func DaysLeft(endsAtMs int64, now time.Time) int {
	remaining := endsAtMs - now.UnixMilli()
	if remaining <= 0 {
		return 0
	}
	return int((remaining + 24*60*60*1000 - 1) / (24 * 60 * 60 * 1000))
}

func RedeemBlockFor(active bool, cupsUsed float64, redeemedToday bool, visitCups float64) *RedeemBlock {
	if visitCups == 0 {
		visitCups = 1
	}
	if !active {
		b := BlockInactive
		return &b
	}
	if redeemedToday {
		b := BlockDailyCap
		return &b
	}
	if cupsUsed+visitCups > MaxCupsPerPass {
		b := BlockPassCap
		return &b
	}
	return nil
}

func CupsRemainingToday(active bool, cupsUsed float64, redeemedToday bool) int {
	if RedeemBlockFor(active, cupsUsed, redeemedToday, 1) == nil {
		return 1
	}
	return 0
}

type CodeRecord struct {
	ExpiresAt   int64
	ConsumedAt  *int64
	CancelledAt *int64
	CafeID      string
}

func CodeFailureFor(code *CodeRecord, nowMs int64, staffCafeID string, passActive bool, cupsUsed float64, redeemedToday bool, visitCups float64) *CodeFailure {
	if visitCups == 0 {
		visitCups = 1
	}
	if code == nil {
		f := FailNotFound
		return &f
	}
	if code.CancelledAt != nil {
		f := FailCancelled
		return &f
	}
	if code.ConsumedAt != nil {
		f := FailConsumed
		return &f
	}
	if nowMs >= code.ExpiresAt {
		f := FailExpired
		return &f
	}
	if code.CafeID != staffCafeID {
		f := FailWrongCafe
		return &f
	}
	if !passActive {
		f := FailInactive
		return &f
	}
	if redeemedToday {
		f := FailDailyCap
		return &f
	}
	if cupsUsed+visitCups > MaxCupsPerPass {
		f := FailPassCap
		return &f
	}
	return nil
}

func SumPayoutPaise(payouts []int) int {
	total := 0
	for _, p := range payouts {
		total += p
	}
	return total
}
