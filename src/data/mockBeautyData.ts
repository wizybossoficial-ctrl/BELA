import type {
  DiscoveryCategory,
  PortfolioLook,
  Service,
  Studio,
} from "@/types/beauty";

const image = (id: string, width = 900) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;

export const categories: DiscoveryCategory[] = [
  "All",
  "Hair & Braids",
  "Nails",
  "Lashes & Brows",
  "Makeup & Skin",
];

export const studios: Studio[] = [
  {
    id: "crown-and-coil",
    name: "Atelier Djumbai & Tranças",
    specialty: "Tranças africanas, knotless & cabelo natural",
    neighborhood: "Bairro Ajuda",
    city: "Bissau, Guiné-Bissau",
    whatsappNumber: "955102030",
    rating: 4.9,
    reviewCount: 218,
    badge: "In-Salon",
    coverImageUrl: image("photo-1522337360788-8b13dee7a37e"),
    description:
      "Tranças cuidadas e tratamentos para celebrar a beleza do cabelo natural.",
    serviceIds: ["knotless-braids", "silk-press"],
  },
  {
    id: "maison-mauve",
    name: "Maison Bijagós Nails",
    specialty: "Estúdio moderno de unhas & gel",
    neighborhood: "Santa Luzia",
    city: "Bissau, Guiné-Bissau",
    whatsappNumber: "966203040",
    rating: 4.8,
    reviewCount: 164,
    badge: "In-Salon",
    coverImageUrl: image("photo-1604654894610-df63bc536371"),
    description:
      "Manicure, cor e detalhes cuidados num espaço acolhedor.",
    serviceIds: ["signature-manicure", "soft-gel-set"],
  },
  {
    id: "soft-focus-beauty",
    name: "Brilho de Bissau Beauty",
    specialty: "Design de sobrancelhas & extensão de cílios",
    neighborhood: "Chão de Papel",
    city: "Bissau, Guiné-Bissau",
    whatsappNumber: "955304050",
    rating: 5.0,
    reviewCount: 96,
    badge: "At-Home Available",
    coverImageUrl: image("photo-1487412720507-e7ab37603c6f"),
    description:
      "Realce natural do olhar, com serviços adaptados ao seu estilo.",
    serviceIds: ["lash-lift", "brow-shape"],
  },
  {
    id: "golden-hour-glam",
    name: "Noiva & Glam Guiné",
    specialty: "Maquilhagem social, festas & noivas",
    neighborhood: "Alto Bandim",
    city: "Bissau, Guiné-Bissau",
    whatsappNumber: "966405060",
    rating: 4.9,
    reviewCount: 143,
    badge: "At-Home Available",
    coverImageUrl: image("photo-1488426862026-3ee34a7d66df"),
    description:
      "Maquilhagem elegante para festas, cerimónias e dias especiais.",
    serviceIds: ["soft-glam", "bridal-trial"],
  },
];

export const services: Service[] = [
  {
    id: "knotless-braids",
    studioId: "crown-and-coil",
    name: "Tranças Knotless Clássicas",
    category: "Hair & Braids",
    basePrice: 15000,
    baseDurationMinutes: 240,
    prepNote: "Chegue com o cabelo lavado e desembaraçado.",
    imageUrl: image("photo-1595476108010-b4d1f102b1b1"),
    addons: [
      { id: "waist-length", name: "Comprimento Cintura", additionalPrice: 3500, additionalDurationMinutes: 60 },
      { id: "boho-curls", name: "Cachos Boho", additionalPrice: 2500, additionalDurationMinutes: 45 },
    ],
  },
  {
    id: "silk-press",
    studioId: "crown-and-coil",
    name: "Silk Press & Hidratação",
    category: "Hair & Braids",
    basePrice: 8500,
    baseDurationMinutes: 105,
    prepNote: "Venha com o cabelo lavado e sem produtos de finalização.",
    imageUrl: image("photo-1535632066927-ab7c9ab60908"),
    addons: [
      { id: "deep-condition", name: "Hidratação Profunda", additionalPrice: 2000, additionalDurationMinutes: 20 },
      { id: "curl-finish", name: "Finalização com Caracóis", additionalPrice: 1500, additionalDurationMinutes: 20 },
    ],
  },
  {
    id: "signature-manicure",
    studioId: "maison-mauve",
    name: "Manicure Signature",
    category: "Nails",
    basePrice: 4000,
    baseDurationMinutes: 50,
    prepNote: "Venha, se possível, sem verniz para um melhor resultado.",
    imageUrl: image("photo-1610992015732-2449b76344bc"),
    addons: [
      { id: "chrome-finish", name: "Efeito Cromado", additionalPrice: 1000, additionalDurationMinutes: 15 },
      { id: "nail-art", name: "Nail Art Minimalista", additionalPrice: 1500, additionalDurationMinutes: 20 },
    ],
  },
  {
    id: "soft-gel-set",
    studioId: "maison-mauve",
    name: "Extensão em Gel Soft",
    category: "Nails",
    basePrice: 9500,
    baseDurationMinutes: 100,
    prepNote: "Chegue com as unhas limpas e sem verniz, se possível.",
    imageUrl: image("photo-1604654894610-df63bc536371"),
    addons: [
      { id: "french-tips", name: "Francesinha", additionalPrice: 1500, additionalDurationMinutes: 20 },
      { id: "chrome", name: "Efeito Cromado", additionalPrice: 2000, additionalDurationMinutes: 15 },
    ],
  },
  {
    id: "lash-lift",
    studioId: "soft-focus-beauty",
    name: "Lifting & Coloração de Cílios",
    category: "Lashes & Brows",
    basePrice: 7500,
    baseDurationMinutes: 60,
    prepNote: "Venha com os cílios limpos e sem maquilhagem nos olhos.",
    imageUrl: image("photo-1512496015851-a90fb38ba796"),
    addons: [
      { id: "lash-mask", name: "Máscara Hidratante para Cílios", additionalPrice: 1500, additionalDurationMinutes: 10 },
      { id: "brow-tint", name: "Coloração de Sobrancelhas", additionalPrice: 2000, additionalDurationMinutes: 15 },
    ],
  },
  {
    id: "brow-shape",
    studioId: "soft-focus-beauty",
    name: "Design & Henna de Sobrancelhas",
    category: "Lashes & Brows",
    basePrice: 3500,
    baseDurationMinutes: 35,
    prepNote: "Evite depilar as sobrancelhas nas semanas anteriores.",
    imageUrl: image("photo-1515886657613-9f3515b0c78f"),
    addons: [
      { id: "brow-lamination", name: "Laminação de Sobrancelhas", additionalPrice: 3000, additionalDurationMinutes: 25 },
      { id: "under-eye", name: "Máscara para o Contorno dos Olhos", additionalPrice: 1000, additionalDurationMinutes: 10 },
    ],
  },
  {
    id: "soft-glam",
    studioId: "golden-hour-glam",
    name: "Maquilhagem Soft Glam",
    category: "Makeup & Skin",
    basePrice: 12000,
    baseDurationMinutes: 75,
    prepNote: "Venha com a pele limpa e hidratada.",
    imageUrl: image("photo-1524504388940-b1c1722653e1"),
    addons: [
      { id: "lashes", name: "Cílios Postiços Premium", additionalPrice: 1500, additionalDurationMinutes: 5 },
      { id: "body-glow", name: "Iluminador para Ombros e Corpo", additionalPrice: 2500, additionalDurationMinutes: 10 },
    ],
  },
  {
    id: "bridal-trial",
    studioId: "golden-hour-glam",
    name: "Pack Noiva Completo",
    category: "Makeup & Skin",
    basePrice: 35000,
    baseDurationMinutes: 120,
    prepNote: "Traga referências e os acessórios que pretende usar no dia.",
    imageUrl: image("photo-1524250502761-1ac6f2e30d43"),
    addons: [
      { id: "second-look", name: "Segundo Look", additionalPrice: 10000, additionalDurationMinutes: 45 },
      { id: "touch-up-kit", name: "Kit de Retoque Pessoal", additionalPrice: 5000, additionalDurationMinutes: 0 },
    ],
  },
];

export const portfolioLooks: PortfolioLook[] = [
  { id: "look-braids-01", studioId: "crown-and-coil", serviceId: "knotless-braids", name: "Tranças knotless até à cintura", imageUrl: image("photo-1595476108010-b4d1f102b1b1", 900) },
  { id: "look-braids-02", studioId: "crown-and-coil", serviceId: "silk-press", name: "Silk press de domingo", imageUrl: image("photo-1535632066927-ab7c9ab60908", 900) },
  { id: "look-nails-01", studioId: "maison-mauve", serviceId: "signature-manicure", name: "Cromado rosa suave", imageUrl: image("photo-1610992015732-2449b76344bc", 900) },
  { id: "look-nails-02", studioId: "maison-mauve", serviceId: "soft-gel-set", name: "Francesinha moderna", imageUrl: image("photo-1604654894610-df63bc536371", 900) },
  { id: "look-lashes-01", studioId: "soft-focus-beauty", serviceId: "lash-lift", name: "Cílios levantados e definidos", imageUrl: image("photo-1512496015851-a90fb38ba796", 900) },
  { id: "look-glam-01", studioId: "golden-hour-glam", serviceId: "soft-glam", name: "Brilho para uma ocasião especial", imageUrl: image("photo-1524504388940-b1c1722653e1", 900) },
];
