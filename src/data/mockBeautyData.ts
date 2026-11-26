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
    name: "Crown & Coil Studio",
    specialty: "Braids, curls & natural hair",
    neighborhood: "Brooklyn Heights",
    city: "Brooklyn, NY",
    rating: 4.9,
    reviewCount: 218,
    badge: "In-Salon",
    coverImageUrl: image("photo-1522337360788-8b13dee7a37e"),
    description:
      "A thoughtful home for protective styles and natural-hair rituals.",
    serviceIds: ["knotless-braids", "silk-press"],
  },
  {
    id: "maison-mauve",
    name: "Maison Mauve",
    specialty: "Modern nail atelier",
    neighborhood: "West Village",
    city: "New York, NY",
    rating: 4.8,
    reviewCount: 164,
    badge: "In-Salon",
    coverImageUrl: image("photo-1604654894610-df63bc536371"),
    description:
      "Considered color, clean details and a little room to unwind.",
    serviceIds: ["signature-manicure", "soft-gel-set"],
  },
  {
    id: "soft-focus-beauty",
    name: "Soft Focus Beauty",
    specialty: "Lash & brow artistry",
    neighborhood: "Fort Greene",
    city: "Brooklyn, NY",
    rating: 5.0,
    reviewCount: 96,
    badge: "At-Home Available",
    coverImageUrl: image("photo-1487412720507-e7ab37603c6f"),
    description:
      "Effortless definition, tailored to your features and your everyday.",
    serviceIds: ["lash-lift", "brow-shape"],
  },
  {
    id: "golden-hour-glam",
    name: "Golden Hour Glam",
    specialty: "Bridal & occasion makeup",
    neighborhood: "Prospect Heights",
    city: "Brooklyn, NY",
    rating: 4.9,
    reviewCount: 143,
    badge: "At-Home Available",
    coverImageUrl: image("photo-1488426862026-3ee34a7d66df"),
    description:
      "Soft, luminous makeup for the days you want to remember.",
    serviceIds: ["soft-glam", "bridal-trial"],
  },
];

export const services: Service[] = [
  {
    id: "knotless-braids",
    studioId: "crown-and-coil",
    name: "Knotless Braids",
    category: "Hair & Braids",
    basePrice: 220,
    baseDurationMinutes: 240,
    prepNote: "Arrive with hair washed and detangled.",
    imageUrl: image("photo-1595476108010-b4d1f102b1b1"),
    addons: [
      { id: "waist-length", name: "Waist Length", additionalPrice: 25, additionalDurationMinutes: 60 },
      { id: "boho-curls", name: "Boho Curls", additionalPrice: 20, additionalDurationMinutes: 45 },
    ],
  },
  {
    id: "silk-press",
    studioId: "crown-and-coil",
    name: "Silk Press & Trim",
    category: "Hair & Braids",
    basePrice: 115,
    baseDurationMinutes: 105,
    prepNote: "Come with freshly washed, product-free hair.",
    imageUrl: image("photo-1535632066927-ab7c9ab60908"),
    addons: [
      { id: "deep-condition", name: "Deep Conditioning", additionalPrice: 18, additionalDurationMinutes: 20 },
      { id: "curl-finish", name: "Soft Curl Finish", additionalPrice: 15, additionalDurationMinutes: 20 },
    ],
  },
  {
    id: "signature-manicure",
    studioId: "maison-mauve",
    name: "Signature Manicure",
    category: "Nails",
    basePrice: 58,
    baseDurationMinutes: 50,
    prepNote: "Please arrive with bare nails for the best finish.",
    imageUrl: image("photo-1610992015732-2449b76344bc"),
    addons: [
      { id: "chrome-finish", name: "Chrome Finish", additionalPrice: 10, additionalDurationMinutes: 15 },
      { id: "nail-art", name: "Minimal Nail Art", additionalPrice: 15, additionalDurationMinutes: 20 },
    ],
  },
  {
    id: "soft-gel-set",
    studioId: "maison-mauve",
    name: "Soft Gel Extension Set",
    category: "Nails",
    basePrice: 105,
    baseDurationMinutes: 100,
    prepNote: "Arrive with clean, bare nails if possible.",
    imageUrl: image("photo-1604654894610-df63bc536371"),
    addons: [
      { id: "french-tips", name: "French Tips", additionalPrice: 18, additionalDurationMinutes: 20 },
      { id: "chrome", name: "Chrome Finish", additionalPrice: 12, additionalDurationMinutes: 15 },
    ],
  },
  {
    id: "lash-lift",
    studioId: "soft-focus-beauty",
    name: "Lash Lift & Tint",
    category: "Lashes & Brows",
    basePrice: 92,
    baseDurationMinutes: 60,
    prepNote: "Arrive with clean lashes and no eye makeup.",
    imageUrl: image("photo-1512496015851-a90fb38ba796"),
    addons: [
      { id: "lash-mask", name: "Hydrating Lash Mask", additionalPrice: 12, additionalDurationMinutes: 10 },
      { id: "brow-tint", name: "Brow Tint", additionalPrice: 18, additionalDurationMinutes: 15 },
    ],
  },
  {
    id: "brow-shape",
    studioId: "soft-focus-beauty",
    name: "Brow Shape & Tint",
    category: "Lashes & Brows",
    basePrice: 48,
    baseDurationMinutes: 35,
    prepNote: "Let brows grow for at least three weeks if you can.",
    imageUrl: image("photo-1515886657613-9f3515b0c78f"),
    addons: [
      { id: "brow-lamination", name: "Brow Lamination", additionalPrice: 38, additionalDurationMinutes: 25 },
      { id: "under-eye", name: "Under-Eye Mask", additionalPrice: 10, additionalDurationMinutes: 10 },
    ],
  },
  {
    id: "soft-glam",
    studioId: "golden-hour-glam",
    name: "Soft Glam Makeup",
    category: "Makeup & Skin",
    basePrice: 145,
    baseDurationMinutes: 75,
    prepNote: "Come with clean, moisturized skin.",
    imageUrl: image("photo-1524504388940-b1c1722653e1"),
    addons: [
      { id: "lashes", name: "Luxe Strip Lashes", additionalPrice: 15, additionalDurationMinutes: 5 },
      { id: "body-glow", name: "Shoulder & Body Glow", additionalPrice: 20, additionalDurationMinutes: 10 },
    ],
  },
  {
    id: "bridal-trial",
    studioId: "golden-hour-glam",
    name: "Bridal Makeup Trial",
    category: "Makeup & Skin",
    basePrice: 185,
    baseDurationMinutes: 120,
    prepNote: "Bring inspiration photos and your event-day accessories.",
    imageUrl: image("photo-1524250502761-1ac6f2e30d43"),
    addons: [
      { id: "second-look", name: "Second Look", additionalPrice: 65, additionalDurationMinutes: 45 },
      { id: "touch-up-kit", name: "Personal Touch-Up Kit", additionalPrice: 28, additionalDurationMinutes: 0 },
    ],
  },
];

export const portfolioLooks: PortfolioLook[] = [
  { id: "look-braids-01", studioId: "crown-and-coil", serviceId: "knotless-braids", name: "Soft knotless, waist length", imageUrl: image("photo-1595476108010-b4d1f102b1b1", 900) },
  { id: "look-braids-02", studioId: "crown-and-coil", serviceId: "silk-press", name: "Sunday silk press", imageUrl: image("photo-1535632066927-ab7c9ab60908", 900) },
  { id: "look-nails-01", studioId: "maison-mauve", serviceId: "signature-manicure", name: "Milky rose chrome", imageUrl: image("photo-1610992015732-2449b76344bc", 900) },
  { id: "look-nails-02", studioId: "maison-mauve", serviceId: "soft-gel-set", name: "The modern French", imageUrl: image("photo-1604654894610-df63bc536371", 900) },
  { id: "look-lashes-01", studioId: "soft-focus-beauty", serviceId: "lash-lift", name: "Your lashes, lifted", imageUrl: image("photo-1512496015851-a90fb38ba796", 900) },
  { id: "look-glam-01", studioId: "golden-hour-glam", serviceId: "soft-glam", name: "Golden hour glow", imageUrl: image("photo-1524504388940-b1c1722653e1", 900) },
];
