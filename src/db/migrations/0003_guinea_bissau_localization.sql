ALTER TABLE bela_studios
  ALTER COLUMN city SET DEFAULT 'Bissau, Guiné-Bissau';

UPDATE bela_studios
SET name = 'Atelier Djumbai & Tranças',
    tagline = 'Tranças africanas, knotless & cabelo natural',
    neighborhood = 'Bairro Ajuda',
    city = 'Bissau, Guiné-Bissau',
    whatsapp_number = '955102030',
    description = 'Tranças cuidadas e tratamentos para celebrar a beleza do cabelo natural.'
WHERE id = 'crown-and-coil';

UPDATE bela_studios
SET name = 'Maison Bijagós Nails',
    tagline = 'Estúdio moderno de unhas & gel',
    neighborhood = 'Santa Luzia',
    city = 'Bissau, Guiné-Bissau',
    whatsapp_number = '966203040',
    description = 'Manicure, cor e detalhes cuidados num espaço acolhedor.'
WHERE id = 'maison-mauve';

UPDATE bela_studios
SET name = 'Brilho de Bissau Beauty',
    tagline = 'Design de sobrancelhas & extensão de cílios',
    neighborhood = 'Chão de Papel',
    city = 'Bissau, Guiné-Bissau',
    whatsapp_number = '955304050',
    description = 'Realce natural do olhar, com serviços adaptados ao seu estilo.'
WHERE id = 'soft-focus-beauty';

UPDATE bela_studios
SET name = 'Noiva & Glam Guiné',
    tagline = 'Maquilhagem social, festas & noivas',
    neighborhood = 'Alto Bandim',
    city = 'Bissau, Guiné-Bissau',
    whatsapp_number = '966405060',
    description = 'Maquilhagem elegante para festas, cerimónias e dias especiais.'
WHERE id = 'golden-hour-glam';

UPDATE bela_services
SET name = 'Tranças Knotless Clássicas',
    description = 'Tranças leves e confortáveis para um visual duradouro.',
    base_price = 15000,
    prep_note = 'Chegue com o cabelo lavado e desembaraçado.'
WHERE id = 'knotless-braids' AND studio_id = 'crown-and-coil';

UPDATE bela_services
SET name = 'Silk Press & Hidratação',
    description = 'Alisamento temporário com hidratação e acabamento cuidado.',
    base_price = 8500,
    prep_note = 'Venha com o cabelo lavado e sem produtos de finalização.'
WHERE id = 'silk-press' AND studio_id = 'crown-and-coil';

UPDATE bela_services
SET name = 'Manicure Signature',
    description = 'Manicure clássica com acabamento elegante.',
    base_price = 4000,
    prep_note = 'Venha, se possível, sem verniz para um melhor resultado.'
WHERE id = 'signature-manicure' AND studio_id = 'maison-mauve';

UPDATE bela_services
SET name = 'Extensão em Gel Soft',
    description = 'Extensão em gel com formato e comprimento personalizados.',
    base_price = 9500,
    prep_note = 'Chegue com as unhas limpas e sem verniz, se possível.'
WHERE id = 'soft-gel-set' AND studio_id = 'maison-mauve';

UPDATE bela_services
SET name = 'Lifting & Coloração de Cílios',
    description = 'Lifting e coloração para realçar os cílios naturais.',
    base_price = 7500,
    prep_note = 'Venha com os cílios limpos e sem maquilhagem nos olhos.'
WHERE id = 'lash-lift' AND studio_id = 'soft-focus-beauty';

UPDATE bela_services
SET name = 'Design & Henna de Sobrancelhas',
    description = 'Design personalizado com coloração de henna.',
    base_price = 3500,
    prep_note = 'Evite depilar as sobrancelhas nas semanas anteriores.'
WHERE id = 'brow-shape' AND studio_id = 'soft-focus-beauty';

UPDATE bela_services
SET name = 'Maquilhagem Soft Glam',
    description = 'Maquilhagem suave para festas e ocasiões especiais.',
    base_price = 12000,
    prep_note = 'Venha com a pele limpa e hidratada.'
WHERE id = 'soft-glam' AND studio_id = 'golden-hour-glam';

UPDATE bela_services
SET name = 'Pack Noiva Completo',
    description = 'Maquilhagem de noiva personalizada para o dia da cerimónia.',
    base_price = 35000,
    prep_note = 'Traga referências e os acessórios que pretende usar no dia.'
WHERE id = 'bridal-trial' AND studio_id = 'golden-hour-glam';

UPDATE bela_service_addons
SET name = 'Comprimento Cintura', price = 3500
WHERE id = 'waist-length' AND service_id = 'knotless-braids';
UPDATE bela_service_addons
SET name = 'Cachos Boho', price = 2500
WHERE id = 'boho-curls' AND service_id = 'knotless-braids';
UPDATE bela_service_addons
SET name = 'Hidratação Profunda', price = 2000
WHERE id = 'deep-condition' AND service_id = 'silk-press';
UPDATE bela_service_addons
SET name = 'Finalização com Caracóis', price = 1500
WHERE id = 'curl-finish' AND service_id = 'silk-press';
UPDATE bela_service_addons
SET name = 'Efeito Cromado', price = 1000
WHERE id = 'chrome-finish' AND service_id = 'signature-manicure';
UPDATE bela_service_addons
SET name = 'Nail Art Minimalista', price = 1500
WHERE id = 'nail-art' AND service_id = 'signature-manicure';
UPDATE bela_service_addons
SET name = 'Francesinha', price = 1500
WHERE id = 'french-tips' AND service_id = 'soft-gel-set';
UPDATE bela_service_addons
SET name = 'Efeito Cromado', price = 2000
WHERE id = 'chrome' AND service_id = 'soft-gel-set';
UPDATE bela_service_addons
SET name = 'Máscara Hidratante para Cílios', price = 1500
WHERE id = 'lash-mask' AND service_id = 'lash-lift';
UPDATE bela_service_addons
SET name = 'Coloração de Sobrancelhas', price = 2000
WHERE id = 'brow-tint' AND service_id = 'lash-lift';
UPDATE bela_service_addons
SET name = 'Laminação de Sobrancelhas', price = 3000
WHERE id = 'brow-lamination' AND service_id = 'brow-shape';
UPDATE bela_service_addons
SET name = 'Máscara para o Contorno dos Olhos', price = 1000
WHERE id = 'under-eye' AND service_id = 'brow-shape';
UPDATE bela_service_addons
SET name = 'Cílios Postiços Premium', price = 1500
WHERE id = 'lashes' AND service_id = 'soft-glam';
UPDATE bela_service_addons
SET name = 'Iluminador para Ombros e Corpo', price = 2500
WHERE id = 'body-glow' AND service_id = 'soft-glam';
UPDATE bela_service_addons
SET name = 'Segundo Look', price = 10000
WHERE id = 'second-look' AND service_id = 'bridal-trial';
UPDATE bela_service_addons
SET name = 'Kit de Retoque Pessoal', price = 5000
WHERE id = 'touch-up-kit' AND service_id = 'bridal-trial';

UPDATE bela_portfolio_looks
SET title = 'Tranças knotless até à cintura'
WHERE id = 'look-braids-01' AND studio_id = 'crown-and-coil';
UPDATE bela_portfolio_looks
SET title = 'Silk press de domingo'
WHERE id = 'look-braids-02' AND studio_id = 'crown-and-coil';
UPDATE bela_portfolio_looks
SET title = 'Cromado rosa suave'
WHERE id = 'look-nails-01' AND studio_id = 'maison-mauve';
UPDATE bela_portfolio_looks
SET title = 'Francesinha moderna'
WHERE id = 'look-nails-02' AND studio_id = 'maison-mauve';
UPDATE bela_portfolio_looks
SET title = 'Cílios levantados e definidos'
WHERE id = 'look-lashes-01' AND studio_id = 'soft-focus-beauty';
UPDATE bela_portfolio_looks
SET title = 'Brilho para uma ocasião especial'
WHERE id = 'look-glam-01' AND studio_id = 'golden-hour-glam';
