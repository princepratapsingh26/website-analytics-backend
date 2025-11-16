-- Enable UUID generation
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS apps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  owner_email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(), -- key id (public prefix)
  app_id UUID REFERENCES apps(id) ON DELETE CASCADE,
  api_key_hash TEXT NOT NULL, -- HMAC/PBKDF2 hash of secret
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ,
  revoked BOOLEAN DEFAULT false
);

CREATE TABLE IF NOT EXISTS events (
  id BIGSERIAL PRIMARY KEY,
  app_id UUID REFERENCES apps(id),
  event TEXT NOT NULL,
  url TEXT,
  referrer TEXT,
  device TEXT,
  ip_address TEXT,
  user_id TEXT,
  timestamp TIMESTAMPTZ NOT NULL,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_events_app_event_ts ON events (app_id, event, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_events_userid ON events (user_id);
CREATE INDEX IF NOT EXISTS idx_events_timestamp ON events (timestamp);
