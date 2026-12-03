CREATE TABLE IF NOT EXISTS bela_studios (
  id text PRIMARY KEY,
  owner_user_id text,
  name text NOT NULL,
  tagline text NOT NULL,
  neighborhood text NOT NULL,
  service_mode text NOT NULL CHECK (service_mode IN ('In-Salon', 'At-Home Available', 'Both')),
  rating numeric(2, 1) NOT NULL DEFAULT 0,
  cover_image_url text NOT NULL,
  whatsapp_number text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  city text NOT NULL DEFAULT 'Bissau, Guiné-Bissau',
  review_count integer NOT NULL DEFAULT 0,
  description text NOT NULL DEFAULT '',
  cover_upload_id text REFERENCES bela_studio_uploads (id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS bela_studios_owner_user_idx
  ON bela_studios (owner_user_id)
  WHERE owner_user_id IS NOT NULL;

CREATE TABLE IF NOT EXISTS bela_services (
  id text PRIMARY KEY,
  studio_id text NOT NULL REFERENCES bela_studios (id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('Hair & Braids', 'Nails', 'Lashes & Brows', 'Makeup & Skin')),
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  base_price numeric(10, 2) NOT NULL CHECK (base_price >= 0),
  base_duration_minutes integer NOT NULL CHECK (base_duration_minutes > 0),
  prep_note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  image_url text NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS bela_services_studio_created_idx
  ON bela_services (studio_id, created_at);

CREATE TABLE IF NOT EXISTS bela_service_addons (
  id text PRIMARY KEY,
  service_id text NOT NULL REFERENCES bela_services (id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric(10, 2) NOT NULL CHECK (price >= 0),
  duration_minutes integer NOT NULL CHECK (duration_minutes >= 0)
);

CREATE INDEX IF NOT EXISTS bela_service_addons_service_idx
  ON bela_service_addons (service_id);

CREATE TABLE IF NOT EXISTS bela_portfolio_looks (
  id text PRIMARY KEY,
  studio_id text NOT NULL REFERENCES bela_studios (id) ON DELETE CASCADE,
  service_id text NOT NULL REFERENCES bela_services (id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL CHECK (category IN ('Hair & Braids', 'Nails', 'Lashes & Brows', 'Makeup & Skin')),
  image_url text NOT NULL,
  upload_id text REFERENCES bela_studio_uploads (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS bela_portfolio_looks_created_idx
  ON bela_portfolio_looks (created_at DESC);
