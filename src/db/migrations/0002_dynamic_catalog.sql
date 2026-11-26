CREATE TABLE IF NOT EXISTS bela_studios (
  id text PRIMARY KEY,
  owner_user_id text,
  name text NOT NULL,
  tagline text NOT NULL,
  neighborhood text NOT NULL,
  service_mode text NOT NULL CHECK (service_mode IN ('In-Salon', 'At-Home Available', 'Both')),
  rating numeric(2, 1) NOT NULL DEFAULT 5.0,
  cover_image_url text NOT NULL,
  whatsapp_number text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  city text NOT NULL DEFAULT 'New York, NY',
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

INSERT INTO bela_studios
  (id, name, tagline, neighborhood, service_mode, rating, cover_image_url, whatsapp_number, city, review_count, description)
VALUES
  ('crown-and-coil', 'Crown & Coil Studio', 'Braids, curls & natural hair', 'Brooklyn Heights', 'In-Salon', 4.9, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85', '', 'Brooklyn, NY', 218, 'A thoughtful home for protective styles and natural-hair rituals.'),
  ('maison-mauve', 'Maison Mauve', 'Modern nail atelier', 'West Village', 'In-Salon', 4.8, 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85', '', 'New York, NY', 164, 'Considered color, clean details and a little room to unwind.'),
  ('soft-focus-beauty', 'Soft Focus Beauty', 'Lash & brow artistry', 'Fort Greene', 'At-Home Available', 5.0, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=85', '', 'Brooklyn, NY', 96, 'Effortless definition, tailored to your features and your everyday.'),
  ('golden-hour-glam', 'Golden Hour Glam', 'Bridal & occasion makeup', 'Prospect Heights', 'At-Home Available', 4.9, 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=900&q=85', '', 'Brooklyn, NY', 143, 'Soft, luminous makeup for the days you want to remember.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_services
  (id, studio_id, category, name, description, base_price, base_duration_minutes, prep_note, image_url)
VALUES
  ('knotless-braids', 'crown-and-coil', 'Hair & Braids', 'Knotless Braids', '', 220, 240, 'Arrive with hair washed and detangled.', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85'),
  ('silk-press', 'crown-and-coil', 'Hair & Braids', 'Silk Press & Trim', '', 115, 105, 'Come with freshly washed, product-free hair.', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'),
  ('signature-manicure', 'maison-mauve', 'Nails', 'Signature Manicure', '', 58, 50, 'Please arrive with bare nails for the best finish.', 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85'),
  ('soft-gel-set', 'maison-mauve', 'Nails', 'Soft Gel Extension Set', '', 105, 100, 'Arrive with clean, bare nails if possible.', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85'),
  ('lash-lift', 'soft-focus-beauty', 'Lashes & Brows', 'Lash Lift & Tint', '', 92, 60, 'Arrive with clean lashes and no eye makeup.', 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85'),
  ('brow-shape', 'soft-focus-beauty', 'Lashes & Brows', 'Brow Shape & Tint', '', 48, 35, 'Let brows grow for at least three weeks if you can.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85'),
  ('soft-glam', 'golden-hour-glam', 'Makeup & Skin', 'Soft Glam Makeup', '', 145, 75, 'Come with clean, moisturized skin.', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85'),
  ('bridal-trial', 'golden-hour-glam', 'Makeup & Skin', 'Bridal Makeup Trial', '', 185, 120, 'Bring inspiration photos and your event-day accessories.', 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=85')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_service_addons (id, service_id, name, price, duration_minutes)
VALUES
  ('waist-length', 'knotless-braids', 'Waist Length', 25, 60),
  ('boho-curls', 'knotless-braids', 'Boho Curls', 20, 45),
  ('deep-condition', 'silk-press', 'Deep Conditioning', 18, 20),
  ('curl-finish', 'silk-press', 'Soft Curl Finish', 15, 20),
  ('chrome-finish', 'signature-manicure', 'Chrome Finish', 10, 15),
  ('nail-art', 'signature-manicure', 'Minimal Nail Art', 15, 20),
  ('french-tips', 'soft-gel-set', 'French Tips', 18, 20),
  ('chrome', 'soft-gel-set', 'Chrome Finish', 12, 15),
  ('lash-mask', 'lash-lift', 'Hydrating Lash Mask', 12, 10),
  ('brow-tint', 'lash-lift', 'Brow Tint', 18, 15),
  ('brow-lamination', 'brow-shape', 'Brow Lamination', 38, 25),
  ('under-eye', 'brow-shape', 'Under-Eye Mask', 10, 10),
  ('lashes', 'soft-glam', 'Luxe Strip Lashes', 15, 5),
  ('body-glow', 'soft-glam', 'Shoulder & Body Glow', 20, 10),
  ('second-look', 'bridal-trial', 'Second Look', 65, 45),
  ('touch-up-kit', 'bridal-trial', 'Personal Touch-Up Kit', 28, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_portfolio_looks
  (id, studio_id, service_id, title, category, image_url)
VALUES
  ('look-braids-01', 'crown-and-coil', 'knotless-braids', 'Soft knotless, waist length', 'Hair & Braids', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85'),
  ('look-braids-02', 'crown-and-coil', 'silk-press', 'Sunday silk press', 'Hair & Braids', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'),
  ('look-nails-01', 'maison-mauve', 'signature-manicure', 'Milky rose chrome', 'Nails', 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85'),
  ('look-nails-02', 'maison-mauve', 'soft-gel-set', 'The modern French', 'Nails', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85'),
  ('look-lashes-01', 'soft-focus-beauty', 'lash-lift', 'Your lashes, lifted', 'Lashes & Brows', 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85'),
  ('look-glam-01', 'golden-hour-glam', 'soft-glam', 'Golden hour glow', 'Makeup & Skin', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85')
ON CONFLICT (id) DO NOTHING;
