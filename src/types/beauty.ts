export type ServiceCategory =
  | "Hair & Braids"
  | "Nails"
  | "Lashes & Brows"
  | "Makeup & Skin";

export type DiscoveryCategory = "All" | ServiceCategory;
export type StudioServiceMode = "In-Salon" | "At-Home Available" | "Both";

export interface ServiceAddon {
  id: string;
  name: string;
  additionalPrice: number;
  additionalDurationMinutes: number;
}

export interface Service {
  id: string;
  studioId: string;
  name: string;
  category: ServiceCategory;
  basePrice: number;
  baseDurationMinutes: number;
  prepNote: string;
  imageUrl: string;
  description?: string;
  addons: ServiceAddon[];
}

export interface Studio {
  id: string;
  name: string;
  specialty: string;
  neighborhood: string;
  city: string;
  rating: number;
  reviewCount: number;
  badge: StudioServiceMode;
  serviceMode?: StudioServiceMode;
  coverImageUrl: string;
  description: string;
  serviceIds: string[];
  whatsappNumber?: string;
  ownerUserId?: string;
}

export interface PortfolioLook {
  id: string;
  studioId: string;
  serviceId: string;
  name: string;
  imageUrl: string;
  category?: ServiceCategory;
  uploadId?: string;
}

export interface BookingSelection {
  studioId: string;
  serviceIds: string[];
}

export interface SelectedServiceItem {
  service: Service;
  selectedAddons: ServiceAddon[];
}

export interface ConfirmedBooking {
  id: string;
  referenceCode: string;
  studio: Studio;
  lookTitle?: string;
  items: SelectedServiceItem[];
  date: string;
  timeSlot: string;
  endTime: string;
  clientName: string;
  clientPhone: string;
  notes: string;
  totalPrice: number;
  totalDurationMinutes: number;
  createdAt: string;
}

export type BookingDraft = Pick<
  ConfirmedBooking,
  | "studio"
  | "lookTitle"
  | "items"
  | "date"
  | "timeSlot"
  | "clientName"
  | "clientPhone"
  | "notes"
>;
