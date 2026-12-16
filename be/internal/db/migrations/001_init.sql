CREATE TABLE IF NOT EXISTS cafes (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_address TEXT NOT NULL,
  city TEXT NOT NULL,
  address TEXT NOT NULL,
  description TEXT NOT NULL,
  opening_hours TEXT NOT NULL,
  cover_image TEXT NOT NULL,
  payout_paise INTEGER NOT NULL,
  cup_tenths INTEGER NOT NULL DEFAULT 10
);

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('customer', 'cafe')),
  cafe_id TEXT REFERENCES cafes(id)
);

CREATE TABLE IF NOT EXISTS subscriptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  price_paise INTEGER NOT NULL,
  starts_at BIGINT NOT NULL,
  ends_at BIGINT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active', 'expired'))
);

CREATE INDEX IF NOT EXISTS subscriptions_user_id_idx ON subscriptions(user_id);

CREATE TABLE IF NOT EXISTS redemption_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  subscription_id TEXT NOT NULL REFERENCES subscriptions(id),
  code TEXT NOT NULL,
  expires_at BIGINT NOT NULL,
  consumed_at BIGINT,
  cancelled_at BIGINT,
  created_at BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS redemption_codes_code_idx ON redemption_codes(code);
CREATE INDEX IF NOT EXISTS redemption_codes_user_open_idx ON redemption_codes(user_id);

CREATE TABLE IF NOT EXISTS redemptions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id),
  cafe_id TEXT NOT NULL REFERENCES cafes(id),
  subscription_id TEXT NOT NULL REFERENCES subscriptions(id),
  code_id TEXT NOT NULL REFERENCES redemption_codes(id),
  ist_date TEXT NOT NULL,
  payout_paise INTEGER NOT NULL,
  cup_tenths INTEGER NOT NULL DEFAULT 10,
  created_at BIGINT NOT NULL,
  UNIQUE (user_id, ist_date)
);

CREATE INDEX IF NOT EXISTS redemptions_subscription_id_idx ON redemptions(subscription_id);
CREATE INDEX IF NOT EXISTS redemptions_cafe_id_idx ON redemptions(cafe_id);
