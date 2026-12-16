package httpapi

import "regexp"

var nonDigit = regexp.MustCompile(`\D`)

func normalizeIndianMobile(raw string) string {
	digits := nonDigit.ReplaceAllString(raw, "")
	if len(digits) == 12 && digits[:2] == "91" {
		digits = digits[2:]
	}
	if len(digits) == 11 && digits[0] == '0' {
		digits = digits[1:]
	}
	if len(digits) != 10 {
		return ""
	}
	if digits[0] < '6' || digits[0] > '9' {
		return ""
	}
	return digits
}
