package auth

import (
	"crypto/hmac"
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
	"strconv"
	"strings"
	"time"
)

const OAuthStateTTL = 10 * time.Minute

// NewOAuthState returns a signed, expiring state for the Gmail redirect.
// role must be "customer" or "cafe".
func NewOAuthState(secret, role string) (string, error) {
	if role != "customer" && role != "cafe" {
		role = "customer"
	}
	buf := make([]byte, 16)
	if _, err := rand.Read(buf); err != nil {
		return "", err
	}
	payload := role + "." + hex.EncodeToString(buf) + "." + strconv.FormatInt(time.Now().Add(OAuthStateTTL).Unix(), 10)
	return payload + "." + sign(secret, payload), nil
}

// ParseOAuthState validates state and returns the embedded role.
func ParseOAuthState(state, secret string) (role string, ok bool) {
	payload, sig, splitOK := splitSigned(state)
	if !splitOK || !hmac.Equal([]byte(sig), []byte(sign(secret, payload))) {
		return "", false
	}
	parts := strings.Split(payload, ".")
	if len(parts) != 3 {
		return "", false
	}
	role = parts[0]
	if role != "customer" && role != "cafe" {
		return "", false
	}
	exp, err := strconv.ParseInt(parts[2], 10, 64)
	if err != nil || time.Now().Unix() > exp {
		return "", false
	}
	return role, true
}

// ValidOAuthState reports whether state was issued by us and has not expired.
func ValidOAuthState(state, secret string) bool {
	_, ok := ParseOAuthState(state, secret)
	return ok
}

func sign(secret, payload string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(payload))
	return hex.EncodeToString(mac.Sum(nil))
}

func splitSigned(value string) (payload, sig string, ok bool) {
	dot := strings.LastIndex(value, ".")
	if dot <= 0 || dot == len(value)-1 {
		return "", "", false
	}
	return value[:dot], value[dot+1:], true
}
