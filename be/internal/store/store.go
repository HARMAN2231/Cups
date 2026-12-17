package store

import (
	"context"
	"errors"
	"fmt"
	"sort"
	"time"

	"github.com/HARMAN2231/Cups/be/internal/domain"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"github.com/jackc/pgx/v5/pgxpool"
)

var ErrNotFound = errors.New("not found")
var ErrConflict = errors.New("conflict")
var ErrNotCustomer = errors.New("not customer")
var ErrNotCafe = errors.New("not cafe")

const userCols = `id, email, password_hash, name, phone, role, cafe_id, google_sub, password_set, email_verified, session_version`

type Store struct {
	pool *pgxpool.Pool
}

func New(pool *pgxpool.Pool) *Store {
	return &Store{pool: pool}
}

func (s *Store) GetUserByID(ctx context.Context, id string) (*User, error) {
	row := s.pool.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE id=$1`, id)
	return scanUser(row)
}

func (s *Store) GetUserByEmail(ctx context.Context, email string) (*User, error) {
	row := s.pool.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE email=$1`, email)
	return scanUser(row)
}

func scanUser(row pgx.Row) (*User, error) {
	var u User
	err := row.Scan(
		&u.ID, &u.Email, &u.PasswordHash, &u.Name, &u.Phone, &u.Role, &u.CafeID,
		&u.GoogleSub, &u.PasswordSet, &u.EmailVerified, &u.SessionVersion,
	)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &u, nil
}

func (s *Store) CreateCustomer(ctx context.Context, email, passwordHash, name, phone string) (*User, error) {
	id := uuid.NewString()
	_, err := s.pool.Exec(ctx, `
		INSERT INTO users (id, email, password_hash, name, phone, role, cafe_id)
		VALUES ($1,$2,$3,$4,$5,'customer',NULL)`, id, email, passwordHash, name, phone)
	if err != nil {
		if isUnique(err) {
			return nil, ErrConflict
		}
		return nil, err
	}
	phonePtr := phone
	return &User{
		ID: id, Email: email, PasswordHash: passwordHash, Name: name, Phone: &phonePtr,
		Role: "customer", PasswordSet: true,
	}, nil
}

// UpsertGoogleCustomer links a verified Google account to a customer, or creates one
// with no password yet. Cafe desk emails are rejected.
func (s *Store) UpsertGoogleCustomer(ctx context.Context, sub, email, name string) (*User, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	bySub, err := scanUser(tx.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE google_sub=$1`, sub))
	if err != nil {
		return nil, err
	}
	if bySub != nil {
		if bySub.Role != "customer" {
			return nil, ErrNotCustomer
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return bySub, nil
	}

	byEmail, err := scanUser(tx.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE email=$1`, email))
	if err != nil {
		return nil, err
	}
	if byEmail != nil {
		if byEmail.Role != "customer" {
			return nil, ErrNotCustomer
		}
		if byEmail.GoogleSub != nil && *byEmail.GoogleSub != "" && *byEmail.GoogleSub != sub {
			return nil, ErrConflict
		}
		if byEmail.GoogleSub == nil || *byEmail.GoogleSub == "" {
			if _, err := tx.Exec(ctx, `
				UPDATE users SET google_sub=$1, email_verified=true WHERE id=$2`, sub, byEmail.ID); err != nil {
				return nil, err
			}
			byEmail.GoogleSub = &sub
			byEmail.EmailVerified = true
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return byEmail, nil
	}

	id := uuid.NewString()
	if _, err := tx.Exec(ctx, `
		INSERT INTO users (id, email, password_hash, name, phone, role, cafe_id, google_sub, password_set, email_verified)
		VALUES ($1,$2,'',$3,NULL,'customer',NULL,$4,false,true)`, id, email, name, sub); err != nil {
		if isUnique(err) {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	subCopy := sub
	return &User{
		ID: id, Email: email, Name: name, Role: "customer",
		GoogleSub: &subCopy, PasswordSet: false, EmailVerified: true,
	}, nil
}

// UpsertGoogleCafe links a verified Google account to a cafe desk user, or creates
// one without a cafe/password yet. Customer emails are rejected.
func (s *Store) UpsertGoogleCafe(ctx context.Context, sub, email, name string) (*User, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	bySub, err := scanUser(tx.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE google_sub=$1`, sub))
	if err != nil {
		return nil, err
	}
	if bySub != nil {
		if bySub.Role != "cafe" {
			return nil, ErrNotCafe
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return bySub, nil
	}

	byEmail, err := scanUser(tx.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE email=$1`, email))
	if err != nil {
		return nil, err
	}
	if byEmail != nil {
		if byEmail.Role != "cafe" {
			return nil, ErrNotCafe
		}
		if byEmail.GoogleSub != nil && *byEmail.GoogleSub != "" && *byEmail.GoogleSub != sub {
			return nil, ErrConflict
		}
		if byEmail.GoogleSub == nil || *byEmail.GoogleSub == "" {
			if _, err := tx.Exec(ctx, `
				UPDATE users SET google_sub=$1, email_verified=true WHERE id=$2`, sub, byEmail.ID); err != nil {
				return nil, err
			}
			byEmail.GoogleSub = &sub
			byEmail.EmailVerified = true
		}
		if err := tx.Commit(ctx); err != nil {
			return nil, err
		}
		return byEmail, nil
	}

	id := uuid.NewString()
	if _, err := tx.Exec(ctx, `
		INSERT INTO users (id, email, password_hash, name, phone, role, cafe_id, google_sub, password_set, email_verified)
		VALUES ($1,$2,'',$3,NULL,'cafe',NULL,$4,false,true)`, id, email, name, sub); err != nil {
		if isUnique(err) {
			return nil, ErrConflict
		}
		return nil, err
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	subCopy := sub
	return &User{
		ID: id, Email: email, Name: name, Role: "cafe",
		GoogleSub: &subCopy, PasswordSet: false, EmailVerified: true,
	}, nil
}

// CompleteCafeSetup creates the cafe row and finishes desk onboarding after Gmail.
func (s *Store) CompleteCafeSetup(ctx context.Context, userID, passwordHash string, cafe Cafe, deskName string) (*User, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	user, err := scanUser(tx.QueryRow(ctx, `SELECT `+userCols+` FROM users WHERE id=$1 FOR UPDATE`, userID))
	if err != nil {
		return nil, err
	}
	if user == nil || user.Role != "cafe" {
		return nil, ErrNotFound
	}
	if user.CafeID != nil && *user.CafeID != "" && user.PasswordSet {
		return nil, ErrConflict
	}

	if cafe.ID == "" {
		cafe.ID = uuid.NewString()
	}
	if _, err := tx.Exec(ctx, `
		INSERT INTO cafes (id, name, short_address, city, address, description, opening_hours, cover_image, payout_paise, cup_tenths, lat, lng, is_new)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
		ON CONFLICT (id) DO UPDATE SET
			name=EXCLUDED.name,
			short_address=EXCLUDED.short_address,
			city=EXCLUDED.city,
			address=EXCLUDED.address,
			description=EXCLUDED.description,
			opening_hours=EXCLUDED.opening_hours,
			cover_image=EXCLUDED.cover_image,
			payout_paise=EXCLUDED.payout_paise,
			cup_tenths=EXCLUDED.cup_tenths,
			lat=COALESCE(EXCLUDED.lat, cafes.lat),
			lng=COALESCE(EXCLUDED.lng, cafes.lng),
			is_new=EXCLUDED.is_new`,
		cafe.ID, cafe.Name, cafe.ShortAddress, cafe.City, cafe.Address, cafe.Description, cafe.OpeningHours, cafe.CoverImage, cafe.PayoutPaise, cafe.CupTenths, cafe.Lat, cafe.Lng, cafe.IsNew); err != nil {
		return nil, err
	}

	updated, err := scanUser(tx.QueryRow(ctx, `
		UPDATE users
		SET name=$1, password_hash=$2, password_set=true, cafe_id=$3, role='cafe', session_version=session_version+1
		WHERE id=$4 AND role='cafe'
		RETURNING `+userCols, deskName, passwordHash, cafe.ID, userID))
	if err != nil {
		return nil, err
	}
	if updated == nil {
		return nil, ErrNotFound
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return updated, nil
}

// CompleteCustomerProfile sets name, phone, and password after Gmail signup.
// The session version increments so older cookies stop working.
func (s *Store) CompleteCustomerProfile(ctx context.Context, userID, name, phone, passwordHash string) (*User, error) {
	row := s.pool.QueryRow(ctx, `
		UPDATE users
		SET name=$1, phone=$2, password_hash=$3, password_set=true, session_version=session_version+1
		WHERE id=$4 AND role='customer'
		RETURNING `+userCols, name, phone, passwordHash, userID)
	user, err := scanUser(row)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, ErrNotFound
	}
	return user, nil
}

// IssuePasswordReset stores a hashed reset token. sent is false when a token was
// created in the last minute, so the caller should not send another email.
func (s *Store) IssuePasswordReset(ctx context.Context, userID, tokenHash string, now time.Time) (sent bool, err error) {
	var recent bool
	if err := s.pool.QueryRow(ctx, `
		SELECT EXISTS(
			SELECT 1 FROM password_resets
			WHERE user_id=$1 AND used_at IS NULL AND created_at > $2
		)`, userID, now.Add(-time.Minute).UnixMilli()).Scan(&recent); err != nil {
		return false, err
	}
	if recent {
		return false, nil
	}

	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return false, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	if _, err := tx.Exec(ctx, `DELETE FROM password_resets WHERE user_id=$1 AND used_at IS NULL`, userID); err != nil {
		return false, err
	}
	nowMs := now.UnixMilli()
	if _, err := tx.Exec(ctx, `
		INSERT INTO password_resets (id, user_id, token_hash, expires_at, created_at)
		VALUES ($1,$2,$3,$4,$5)`,
		uuid.NewString(), userID, tokenHash, now.Add(30*time.Minute).UnixMilli(), nowMs); err != nil {
		return false, err
	}
	if err := tx.Commit(ctx); err != nil {
		return false, err
	}
	return true, nil
}

// ResetCustomerPassword consumes a reset token and sets a new password.
func (s *Store) ResetCustomerPassword(ctx context.Context, tokenHash, passwordHash string, now time.Time) (*User, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return nil, err
	}
	defer func() { _ = tx.Rollback(ctx) }()

	var userID string
	err = tx.QueryRow(ctx, `
		UPDATE password_resets SET used_at=$1
		WHERE token_hash=$2 AND used_at IS NULL AND expires_at > $1
		RETURNING user_id`, now.UnixMilli(), tokenHash).Scan(&userID)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, ErrNotFound
	}
	if err != nil {
		return nil, err
	}

	user, err := scanUser(tx.QueryRow(ctx, `
		UPDATE users
		SET password_hash=$1, password_set=true, session_version=session_version+1
		WHERE id=$2 AND role='customer'
		RETURNING `+userCols, passwordHash, userID))
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, ErrNotFound
	}
	if err := tx.Commit(ctx); err != nil {
		return nil, err
	}
	return user, nil
}

const cafeCols = `id, name, short_address, city, address, description, opening_hours, cover_image, payout_paise, cup_tenths, lat, lng, is_new`

func (s *Store) ListCafes(ctx context.Context, city string) ([]Cafe, error) {
	rows, err := s.pool.Query(ctx, `SELECT `+cafeCols+` FROM cafes`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Cafe
	for rows.Next() {
		c, err := scanCafe(rows)
		if err != nil {
			return nil, err
		}
		if city == "" || c.City == city {
			out = append(out, *c)
		}
	}
	sort.Slice(out, func(i, j int) bool {
		if out[i].IsNew != out[j].IsNew {
			return out[i].IsNew
		}
		if out[i].City == out[j].City {
			return out[i].Name < out[j].Name
		}
		return out[i].City < out[j].City
	})
	return out, rows.Err()
}

func (s *Store) ListCities(ctx context.Context) ([]string, error) {
	rows, err := s.pool.Query(ctx, `SELECT DISTINCT city FROM cafes ORDER BY city`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var cities []string
	for rows.Next() {
		var c string
		if err := rows.Scan(&c); err != nil {
			return nil, err
		}
		cities = append(cities, c)
	}
	return cities, rows.Err()
}

func (s *Store) GetCafe(ctx context.Context, id string) (*Cafe, error) {
	row := s.pool.QueryRow(ctx, `SELECT `+cafeCols+` FROM cafes WHERE id=$1`, id)
	c, err := scanCafe(row)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil || c == nil {
		return c, err
	}
	menu, err := s.ListMenuItems(ctx, id)
	if err != nil {
		return nil, err
	}
	c.Menu = menu
	return c, nil
}

func (s *Store) ListMenuItems(ctx context.Context, cafeID string) ([]MenuItem, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT id, cafe_id, name, tag, image, sort_order
		FROM cafe_menu_items WHERE cafe_id=$1 ORDER BY sort_order, name`, cafeID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []MenuItem
	for rows.Next() {
		var m MenuItem
		if err := rows.Scan(&m.ID, &m.CafeID, &m.Name, &m.Tag, &m.Image, &m.SortOrder); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	if out == nil {
		out = []MenuItem{}
	}
	return out, rows.Err()
}

func (s *Store) ReplaceMenuItems(ctx context.Context, cafeID string, items []MenuItem) error {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return err
	}
	defer func() { _ = tx.Rollback(ctx) }()
	if _, err := tx.Exec(ctx, `DELETE FROM cafe_menu_items WHERE cafe_id=$1`, cafeID); err != nil {
		return err
	}
	for i, item := range items {
		id := item.ID
		if id == "" {
			id = uuid.NewString()
		}
		if _, err := tx.Exec(ctx, `
			INSERT INTO cafe_menu_items (id, cafe_id, name, tag, image, sort_order)
			VALUES ($1,$2,$3,$4,$5,$6)`, id, cafeID, item.Name, item.Tag, item.Image, i); err != nil {
			return err
		}
	}
	return tx.Commit(ctx)
}

type cafeScanner interface {
	Scan(dest ...any) error
}

func scanCafe(row cafeScanner) (*Cafe, error) {
	var c Cafe
	err := row.Scan(
		&c.ID, &c.Name, &c.ShortAddress, &c.City, &c.Address, &c.Description, &c.OpeningHours, &c.CoverImage,
		&c.PayoutPaise, &c.CupTenths, &c.Lat, &c.Lng, &c.IsNew,
	)
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *Store) GetLatestSubscription(ctx context.Context, userID string) (*Subscription, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT id, user_id, price_paise, starts_at, ends_at, status
		FROM subscriptions WHERE user_id=$1`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var best *Subscription
	for rows.Next() {
		var sub Subscription
		if err := rows.Scan(&sub.ID, &sub.UserID, &sub.PricePaise, &sub.StartsAt, &sub.EndsAt, &sub.Status); err != nil {
			return nil, err
		}
		if best == nil || sub.StartsAt > best.StartsAt {
			copy := sub
			best = &copy
		}
	}
	return best, rows.Err()
}

func (s *Store) GetPassSummary(ctx context.Context, userID string, now time.Time) (*PassSummary, error) {
	sub, err := s.GetLatestSubscription(ctx, userID)
	if err != nil {
		return nil, err
	}
	active := false
	if sub != nil {
		active = domain.IsPassActive(sub.EndsAt, now, sub.Status)
	}
	var cups []Redemption
	if sub != nil {
		cups, err = s.listRedemptionsBySubscription(ctx, sub.ID)
		if err != nil {
			return nil, err
		}
	}
	today := domain.ISTDateString(now)
	redeemedToday := false
	cupsUsed := 0.0
	for _, cup := range cups {
		cupsUsed += float64(cup.CupTenths) / 10
		if cup.IstDate == today {
			redeemedToday = true
		}
	}
	days := 0
	if sub != nil && active {
		days = domain.DaysLeft(sub.EndsAt, now)
	}
	return &PassSummary{
		Subscription:       sub,
		Active:             active,
		DaysLeft:           days,
		CupsUsed:           cupsUsed,
		RedeemedToday:      redeemedToday,
		CupsRemainingToday: domain.CupsRemainingToday(active, cupsUsed, redeemedToday),
	}, nil
}

func (s *Store) listRedemptionsBySubscription(ctx context.Context, subscriptionID string) ([]Redemption, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT id, user_id, cafe_id, subscription_id, code_id, ist_date, payout_paise, cup_tenths, created_at
		FROM redemptions WHERE subscription_id=$1`, subscriptionID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []Redemption
	for rows.Next() {
		var r Redemption
		if err := rows.Scan(&r.ID, &r.UserID, &r.CafeID, &r.SubscriptionID, &r.CodeID, &r.IstDate, &r.PayoutPaise, &r.CupTenths, &r.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

func (s *Store) CreateSubscription(ctx context.Context, userID string, now time.Time) error {
	_, err := s.pool.Exec(ctx, `
		INSERT INTO subscriptions (id, user_id, price_paise, starts_at, ends_at, status)
		VALUES ($1,$2,$3,$4,$5,'active')`,
		uuid.NewString(), userID, domain.PassPricePaise, now.UnixMilli(), now.UnixMilli()+domain.PassDurationMs)
	return err
}

func (s *Store) ListActivity(ctx context.Context, userID string, q ActivityQuery) ([]ActivityItem, error) {
	sql := `
		SELECT r.id, r.ist_date, r.created_at, r.cup_tenths, c.id, c.name, c.cover_image
		FROM redemptions r
		INNER JOIN cafes c ON c.id = r.cafe_id
		WHERE r.user_id=$1`
	args := []any{userID}
	n := 2
	if q.Date != "" {
		sql += fmt.Sprintf(" AND r.ist_date=$%d", n)
		args = append(args, q.Date)
		n++
	} else {
		if q.From != "" {
			sql += fmt.Sprintf(" AND r.ist_date>=$%d", n)
			args = append(args, q.From)
			n++
		}
		if q.To != "" {
			sql += fmt.Sprintf(" AND r.ist_date<=$%d", n)
			args = append(args, q.To)
			n++
		}
	}
	sql += " ORDER BY r.created_at DESC"

	rows, err := s.pool.Query(ctx, sql, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	var out []ActivityItem
	for rows.Next() {
		var a ActivityItem
		if err := rows.Scan(&a.ID, &a.IstDate, &a.CreatedAt, &a.CupTenths, &a.CafeID, &a.CafeName, &a.CoverImage); err != nil {
			return nil, err
		}
		out = append(out, a)
	}
	return out, rows.Err()
}

func (s *Store) GetCodeForUser(ctx context.Context, id, userID string) (*RedemptionCode, error) {
	code, err := s.getCode(ctx, id)
	if err != nil || code == nil {
		return code, err
	}
	if code.UserID != userID {
		return nil, nil
	}
	return code, nil
}

func (s *Store) getCode(ctx context.Context, id string) (*RedemptionCode, error) {
	row := s.pool.QueryRow(ctx, `
		SELECT id, user_id, cafe_id, subscription_id, code, expires_at, consumed_at, cancelled_at, created_at
		FROM redemption_codes WHERE id=$1`, id)
	var c RedemptionCode
	err := row.Scan(&c.ID, &c.UserID, &c.CafeID, &c.SubscriptionID, &c.Code, &c.ExpiresAt, &c.ConsumedAt, &c.CancelledAt, &c.CreatedAt)
	if errors.Is(err, pgx.ErrNoRows) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	return &c, nil
}

func (s *Store) CreateRedemptionCode(ctx context.Context, userID, cafeID, subscriptionID, code string, now time.Time) (string, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)

	nowMs := now.UnixMilli()
	if _, err := tx.Exec(ctx, `
		UPDATE redemption_codes SET cancelled_at=$1
		WHERE user_id=$2 AND consumed_at IS NULL AND cancelled_at IS NULL`, nowMs, userID); err != nil {
		return "", err
	}
	id := uuid.NewString()
	if _, err := tx.Exec(ctx, `
		INSERT INTO redemption_codes (id, user_id, cafe_id, subscription_id, code, expires_at, consumed_at, cancelled_at, created_at)
		VALUES ($1,$2,$3,$4,$5,$6,NULL,NULL,$7)`,
		id, userID, cafeID, subscriptionID, code, nowMs+domain.CodeTTLMs, nowMs); err != nil {
		return "", err
	}
	if err := tx.Commit(ctx); err != nil {
		return "", err
	}
	return id, nil
}

func (s *Store) ConfirmRedemption(ctx context.Context, staffCafeID, digits string, now time.Time) domain.CodeFailure {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return domain.FailNotFound
	}
	defer tx.Rollback(ctx)

	nowMs := now.UnixMilli()
	rows, err := tx.Query(ctx, `
		SELECT id, user_id, cafe_id, subscription_id, code, expires_at, consumed_at, cancelled_at, created_at
		FROM redemption_codes WHERE code=$1 ORDER BY created_at DESC`, digits)
	if err != nil {
		return domain.FailNotFound
	}
	var matches []RedemptionCode
	for rows.Next() {
		var c RedemptionCode
		if err := rows.Scan(&c.ID, &c.UserID, &c.CafeID, &c.SubscriptionID, &c.Code, &c.ExpiresAt, &c.ConsumedAt, &c.CancelledAt, &c.CreatedAt); err != nil {
			rows.Close()
			return domain.FailNotFound
		}
		matches = append(matches, c)
	}
	rows.Close()

	var usable *RedemptionCode
	for i := range matches {
		m := &matches[i]
		if m.ConsumedAt == nil && m.CancelledAt == nil && m.ExpiresAt > nowMs {
			usable = m
			break
		}
	}
	var match *RedemptionCode
	if usable != nil {
		match = usable
	} else if len(matches) > 0 {
		match = &matches[0]
	}

	var sub *Subscription
	var cups []Redemption
	if match != nil {
		row := tx.QueryRow(ctx, `
			SELECT id, user_id, price_paise, starts_at, ends_at, status
			FROM subscriptions WHERE id=$1`, match.SubscriptionID)
		var sSub Subscription
		if err := row.Scan(&sSub.ID, &sSub.UserID, &sSub.PricePaise, &sSub.StartsAt, &sSub.EndsAt, &sSub.Status); err == nil {
			sub = &sSub
			cupRows, err := tx.Query(ctx, `
				SELECT id, user_id, cafe_id, subscription_id, code_id, ist_date, payout_paise, cup_tenths, created_at
				FROM redemptions WHERE subscription_id=$1`, sub.ID)
			if err == nil {
				for cupRows.Next() {
					var r Redemption
					if err := cupRows.Scan(&r.ID, &r.UserID, &r.CafeID, &r.SubscriptionID, &r.CodeID, &r.IstDate, &r.PayoutPaise, &r.CupTenths, &r.CreatedAt); err == nil {
						cups = append(cups, r)
					}
				}
				cupRows.Close()
			}
		}
	}

	cafe, _ := s.getCafeTx(ctx, tx, staffCafeID)
	today := domain.ISTDateString(now)
	cupsUsed := 0.0
	redeemedToday := false
	for _, cup := range cups {
		cupsUsed += float64(cup.CupTenths) / 10
		if cup.IstDate == today {
			redeemedToday = true
		}
	}
	passActive := false
	if sub != nil {
		passActive = domain.IsPassActive(sub.EndsAt, now, sub.Status)
	}
	visitCups := 1.0
	if cafe != nil {
		visitCups = float64(cafe.CupTenths) / 10
	}

	var rec *domain.CodeRecord
	if match != nil {
		rec = &domain.CodeRecord{
			ExpiresAt:   match.ExpiresAt,
			ConsumedAt:  match.ConsumedAt,
			CancelledAt: match.CancelledAt,
			CafeID:      match.CafeID,
		}
	}
	if fail := domain.CodeFailureFor(rec, nowMs, staffCafeID, passActive, cupsUsed, redeemedToday, visitCups); fail != nil {
		return *fail
	}
	if cafe == nil || match == nil {
		return domain.FailNotFound
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO redemptions (id, user_id, cafe_id, subscription_id, code_id, ist_date, payout_paise, cup_tenths, created_at)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)`,
		uuid.NewString(), match.UserID, match.CafeID, match.SubscriptionID, match.ID, today, cafe.PayoutPaise, cafe.CupTenths, nowMs)
	if err != nil {
		if isUnique(err) {
			return domain.FailDailyCap
		}
		return domain.FailNotFound
	}
	if _, err := tx.Exec(ctx, `UPDATE redemption_codes SET consumed_at=$1 WHERE id=$2`, nowMs, match.ID); err != nil {
		return domain.FailNotFound
	}
	if err := tx.Commit(ctx); err != nil {
		return domain.FailNotFound
	}
	return ""
}

func (s *Store) getCafeTx(ctx context.Context, tx pgx.Tx, id string) (*Cafe, error) {
	row := tx.QueryRow(ctx, `SELECT `+cafeCols+` FROM cafes WHERE id=$1`, id)
	return scanCafe(row)
}

func (s *Store) GetCafeMetrics(ctx context.Context, cafeID string, now time.Time) (*CafeMetrics, error) {
	rows, err := s.pool.Query(ctx, `
		SELECT ist_date, payout_paise FROM redemptions WHERE cafe_id=$1`, cafeID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	today := domain.ISTDateString(now)
	month := today[:7]
	todayCups := 0
	monthCups := 0
	var payouts []int
	for rows.Next() {
		var istDate string
		var payout int
		if err := rows.Scan(&istDate, &payout); err != nil {
			return nil, err
		}
		if istDate == today {
			todayCups++
		}
		if len(istDate) >= 7 && istDate[:7] == month {
			monthCups++
			payouts = append(payouts, payout)
		}
	}
	return &CafeMetrics{
		TodayCups:       todayCups,
		MonthToDateCups: monthCups,
		AmountOwedPaise: domain.SumPayoutPaise(payouts),
	}, rows.Err()
}

func (s *Store) UpsertCustomer(ctx context.Context, email, passwordHash, name, phone string) error {
	existing, err := s.GetUserByEmail(ctx, email)
	if err != nil {
		return err
	}
	if existing != nil {
		_, err = s.pool.Exec(ctx, `
			UPDATE users SET password_hash=$1, name=$2, phone=$3, role='customer', cafe_id=NULL, password_set=true
			WHERE id=$4`, passwordHash, name, phone, existing.ID)
		return err
	}
	_, err = s.pool.Exec(ctx, `
		INSERT INTO users (id, email, password_hash, name, phone, role, cafe_id)
		VALUES ($1,$2,$3,$4,$5,'customer',NULL)`, uuid.NewString(), email, passwordHash, name, phone)
	return err
}

func (s *Store) UpsertCafeAndDesk(ctx context.Context, cafe Cafe, email, passwordHash, deskName string) error {
	_, err := s.pool.Exec(ctx, `
		INSERT INTO cafes (id, name, short_address, city, address, description, opening_hours, cover_image, payout_paise, cup_tenths, lat, lng, is_new)
		VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
		ON CONFLICT (id) DO UPDATE SET
			name=EXCLUDED.name,
			short_address=EXCLUDED.short_address,
			city=EXCLUDED.city,
			address=EXCLUDED.address,
			description=EXCLUDED.description,
			opening_hours=EXCLUDED.opening_hours,
			cover_image=EXCLUDED.cover_image,
			payout_paise=EXCLUDED.payout_paise,
			cup_tenths=EXCLUDED.cup_tenths,
			lat=EXCLUDED.lat,
			lng=EXCLUDED.lng,
			is_new=EXCLUDED.is_new`,
		cafe.ID, cafe.Name, cafe.ShortAddress, cafe.City, cafe.Address, cafe.Description, cafe.OpeningHours, cafe.CoverImage, cafe.PayoutPaise, cafe.CupTenths, cafe.Lat, cafe.Lng, cafe.IsNew)
	if err != nil {
		return err
	}
	if cafe.Menu != nil {
		if err := s.ReplaceMenuItems(ctx, cafe.ID, cafe.Menu); err != nil {
			return err
		}
	}
	existing, err := s.GetUserByEmail(ctx, email)
	if err != nil {
		return err
	}
	if existing != nil {
		_, err = s.pool.Exec(ctx, `
			UPDATE users SET password_hash=$1, name=$2, role='cafe', cafe_id=$3, phone=NULL, password_set=true WHERE id=$4`,
			passwordHash, deskName, cafe.ID, existing.ID)
		return err
	}
	_, err = s.pool.Exec(ctx, `
		INSERT INTO users (id, email, password_hash, name, phone, role, cafe_id)
		VALUES ($1,$2,$3,$4,NULL,'cafe',$5)`, uuid.NewString(), email, passwordHash, deskName, cafe.ID)
	return err
}

func isUnique(err error) bool {
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) {
		return pgErr.Code == "23505"
	}
	return false
}
