import type {
  ConfirmedBooking,
  PortfolioLook,
  SelectedServiceItem,
  Service,
  ServiceAddon,
  Studio,
} from "@/types/beauty";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function isValidPrice(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isInteger(value) &&
    value >= 0 &&
    value <= 1_000_000
  );
}

export function isServiceAddon(value: unknown): value is ServiceAddon {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    isValidPrice(value.additionalPrice) &&
    typeof value.additionalDurationMinutes === "number"
  );
}

export function isService(value: unknown): value is Service {
  if (!isRecord(value)) return false;
  const categories = ["Hair & Braids", "Nails", "Lashes & Brows", "Makeup & Skin"];
  return (
    typeof value.id === "string" &&
    typeof value.studioId === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    categories.includes(value.category) &&
    isValidPrice(value.basePrice) &&
    typeof value.baseDurationMinutes === "number" &&
    typeof value.prepNote === "string" &&
    typeof value.imageUrl === "string" &&
    Array.isArray(value.addons) &&
    value.addons.every(isServiceAddon)
  );
}

export function isStudio(value: unknown): value is Studio {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.specialty === "string" &&
    typeof value.neighborhood === "string" &&
    typeof value.city === "string" &&
    typeof value.rating === "number" &&
    typeof value.reviewCount === "number" &&
    (value.badge === "In-Salon" ||
      value.badge === "At-Home Available" ||
      value.badge === "Both") &&
    typeof value.coverImageUrl === "string" &&
    typeof value.description === "string" &&
    Array.isArray(value.serviceIds) &&
    value.serviceIds.every((serviceId) => typeof serviceId === "string")
  );
}

export function isPortfolioLook(value: unknown): value is PortfolioLook {
  if (!isRecord(value)) return false;
  const categories = ["Hair & Braids", "Nails", "Lashes & Brows", "Makeup & Skin"];
  return (
    typeof value.id === "string" &&
    typeof value.studioId === "string" &&
    typeof value.serviceId === "string" &&
    typeof value.name === "string" &&
    typeof value.imageUrl === "string" &&
    (value.category === undefined ||
      (typeof value.category === "string" &&
        categories.includes(value.category))) &&
    (value.uploadId === undefined || typeof value.uploadId === "string")
  );
}

function isSelectedServiceItem(value: unknown): value is SelectedServiceItem {
  if (!isRecord(value)) return false;
  return (
    isService(value.service) &&
    Array.isArray(value.selectedAddons) &&
    value.selectedAddons.every(isServiceAddon)
  );
}

export function isConfirmedBooking(value: unknown): value is ConfirmedBooking {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.referenceCode === "string" &&
    isStudio(value.studio) &&
    (value.lookTitle === undefined || typeof value.lookTitle === "string") &&
    Array.isArray(value.items) &&
    value.items.length > 0 &&
    value.items.every(isSelectedServiceItem) &&
    typeof value.date === "string" &&
    typeof value.timeSlot === "string" &&
    typeof value.endTime === "string" &&
    typeof value.clientName === "string" &&
    typeof value.clientPhone === "string" &&
    typeof value.notes === "string" &&
    typeof value.totalPrice === "number" &&
    typeof value.totalDurationMinutes === "number" &&
    typeof value.createdAt === "string"
  );
}
