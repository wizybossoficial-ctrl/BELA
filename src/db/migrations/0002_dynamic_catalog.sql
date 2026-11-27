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

INSERT INTO bela_studios
  (id, name, tagline, neighborhood, service_mode, rating, cover_image_url, whatsapp_number, city, review_count, description)
VALUES
  ('crown-and-coil', 'Atelier Djumbai & Tranças', 'Tranças africanas, knotless & cabelo natural', 'Bairro Ajuda', 'In-Salon', 4.9, 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85', '955102030', 'Bissau, Guiné-Bissau', 218, 'Tranças cuidadas e tratamentos para celebrar a beleza do cabelo natural.'),
  ('maison-mauve', 'Maison Bijagós Nails', 'Estúdio moderno de unhas & gel', 'Santa Luzia', 'In-Salon', 4.8, 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85', '966203040', 'Bissau, Guiné-Bissau', 164, 'Manicure, cor e detalhes cuidados num espaço acolhedor.'),
  ('soft-focus-beauty', 'Brilho de Bissau Beauty', 'Design de sobrancelhas & extensão de cílios', 'Chão de Papel', 'At-Home Available', 5.0, 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=900&q=85', '955304050', 'Bissau, Guiné-Bissau', 96, 'Realce natural do olhar, com serviços adaptados ao seu estilo.'),
  ('golden-hour-glam', 'Noiva & Glam Guiné', 'Maquilhagem social, festas & noivas', 'Alto Bandim', 'At-Home Available', 4.9, 'https://images.unsplash.com/photo-1488426862026-3ee34a7d66df?auto=format&fit=crop&w=900&q=85', '966405060', 'Bissau, Guiné-Bissau', 143, 'Maquilhagem elegante para festas, cerimónias e dias especiais.')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_services
  (id, studio_id, category, name, description, base_price, base_duration_minutes, prep_note, image_url)
VALUES
  ('knotless-braids', 'crown-and-coil', 'Hair & Braids', 'Tranças Knotless Clássicas', 'Tranças leves e confortáveis para um visual duradouro.', 15000, 240, 'Chegue com o cabelo lavado e desembaraçado.', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85'),
  ('silk-press', 'crown-and-coil', 'Hair & Braids', 'Silk Press & Hidratação', 'Alisamento temporário com hidratação e acabamento cuidado.', 8500, 105, 'Venha com o cabelo lavado e sem produtos de finalização.', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'),
  ('signature-manicure', 'maison-mauve', 'Nails', 'Manicure Signature', 'Manicure clássica com acabamento elegante.', 4000, 50, 'Venha, se possível, sem verniz para um melhor resultado.', 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85'),
  ('soft-gel-set', 'maison-mauve', 'Nails', 'Extensão em Gel Soft', 'Extensão em gel com formato e comprimento personalizados.', 9500, 100, 'Chegue com as unhas limpas e sem verniz, se possível.', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85'),
  ('lash-lift', 'soft-focus-beauty', 'Lashes & Brows', 'Lifting & Coloração de Cílios', 'Lifting e coloração para realçar os cílios naturais.', 7500, 60, 'Venha com os cílios limpos e sem maquilhagem nos olhos.', 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85'),
  ('brow-shape', 'soft-focus-beauty', 'Lashes & Brows', 'Design & Henna de Sobrancelhas', 'Design personalizado com coloração de henna.', 3500, 35, 'Evite depilar as sobrancelhas nas semanas anteriores.', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=900&q=85'),
  ('soft-glam', 'golden-hour-glam', 'Makeup & Skin', 'Maquilhagem Soft Glam', 'Maquilhagem suave para festas e ocasiões especiais.', 12000, 75, 'Venha com a pele limpa e hidratada.', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85'),
  ('bridal-trial', 'golden-hour-glam', 'Makeup & Skin', 'Pack Noiva Completo', 'Maquilhagem de noiva personalizada para o dia da cerimónia.', 35000, 120, 'Traga referências e os acessórios que pretende usar no dia.', 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=85')
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_service_addons (id, service_id, name, price, duration_minutes)
VALUES
  ('waist-length', 'knotless-braids', 'Comprimento Cintura', 3500, 60),
  ('boho-curls', 'knotless-braids', 'Cachos Boho', 2500, 45),
  ('deep-condition', 'silk-press', 'Hidratação Profunda', 2000, 20),
  ('curl-finish', 'silk-press', 'Finalização com Caracóis', 1500, 20),
  ('chrome-finish', 'signature-manicure', 'Efeito Cromado', 1000, 15),
  ('nail-art', 'signature-manicure', 'Nail Art Minimalista', 1500, 20),
  ('french-tips', 'soft-gel-set', 'Francesinha', 1500, 20),
  ('chrome', 'soft-gel-set', 'Efeito Cromado', 2000, 15),
  ('lash-mask', 'lash-lift', 'Máscara Hidratante para Cílios', 1500, 10),
  ('brow-tint', 'lash-lift', 'Coloração de Sobrancelhas', 2000, 15),
  ('brow-lamination', 'brow-shape', 'Laminação de Sobrancelhas', 3000, 25),
  ('under-eye', 'brow-shape', 'Máscara para o Contorno dos Olhos', 1000, 10),
  ('lashes', 'soft-glam', 'Cílios Postiços Premium', 1500, 5),
  ('body-glow', 'soft-glam', 'Iluminador para Ombros e Corpo', 2500, 10),
  ('second-look', 'bridal-trial', 'Segundo Look', 10000, 45),
  ('touch-up-kit', 'bridal-trial', 'Kit de Retoque Pessoal', 5000, 0)
ON CONFLICT (id) DO NOTHING;

INSERT INTO bela_portfolio_looks
  (id, studio_id, service_id, title, category, image_url)
VALUES
  ('look-braids-01', 'crown-and-coil', 'knotless-braids', 'Tranças knotless até à cintura', 'Hair & Braids', 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=900&q=85'),
  ('look-braids-02', 'crown-and-coil', 'silk-press', 'Silk press de domingo', 'Hair & Braids', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'),
  ('look-nails-01', 'maison-mauve', 'signature-manicure', 'Cromado rosa suave', 'Nails', 'https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=900&q=85'),
  ('look-nails-02', 'maison-mauve', 'soft-gel-set', 'Francesinha moderna', 'Nails', 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=900&q=85'),
  ('look-lashes-01', 'soft-focus-beauty', 'lash-lift', 'Cílios levantados e definidos', 'Lashes & Brows', 'https://images.unsplash.com/photo-1512496015851-a90fb38ba796?auto=format&fit=crop&w=900&q=85'),
  ('look-glam-01', 'golden-hour-glam', 'soft-glam', 'Brilho para uma ocasião especial', 'Makeup & Skin', 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=85')
ON CONFLICT (id) DO NOTHING;
