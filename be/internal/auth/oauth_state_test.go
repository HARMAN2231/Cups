package auth

import "testing"

func TestOAuthStateRoundTrip(t *testing.T) {
	state, err := NewOAuthState("secret", "cafe")
	if err != nil {
		t.Fatal(err)
	}
	role, ok := ParseOAuthState(state, "secret")
	if !ok || role != "cafe" {
		t.Fatalf("role=%q ok=%v", role, ok)
	}
	if ValidOAuthState(state, "other") {
		t.Fatal("expected a different secret to fail")
	}
	if ValidOAuthState(state+"x", "secret") {
		t.Fatal("expected a tampered state to fail")
	}
}

func TestSessionVersion(t *testing.T) {
	token := Seal("user-1", "secret", 3)
	opened := Open(token, "secret")
	if opened == nil || opened.UserID != "user-1" || opened.Version != 3 {
		t.Fatalf("opened = %#v", opened)
	}
	if Open(token, "nope") != nil {
		t.Fatal("expected a bad secret to fail")
	}
}
