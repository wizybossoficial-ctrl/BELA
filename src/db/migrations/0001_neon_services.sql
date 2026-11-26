CREATE TABLE IF NOT EXISTS bela_bookings (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  booking jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bela_bookings_user_created_idx
  ON bela_bookings (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS bela_studio_uploads (
  id text PRIMARY KEY,
  user_id text NOT NULL,
  object_key text NOT NULL UNIQUE,
  original_name text NOT NULL,
  content_type text NOT NULL,
  size_bytes integer NOT NULL CHECK (size_bytes > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bela_studio_uploads_user_created_idx
  ON bela_studio_uploads (user_id, created_at DESC);
