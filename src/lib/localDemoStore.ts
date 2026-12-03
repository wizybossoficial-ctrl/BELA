import { calculateEndTime } from "@/lib/bookingUtils";
import { isConfirmedBooking, isValidPrice } from "@/lib/beautyValidation";
import type {
  BookingDraft,
  ConfirmedBooking,
  PortfolioLook,
  Service,
  Studio,
} from "@/types/beauty";

export const LOCAL_BOOKINGS_KEY = "bela-confirmed-bookings";
export const LOCAL_CATALOG_KEY = "bela-static-demo-catalog";

const retiredPresentationStudioIds = new Set([
  "crown-and-coil",
  "maison-mauve",
  "soft-focus-beauty",
  "golden-hour-glam",
]);

export interface LocalDemoUpload {
  id: string;
  name: string;
  contentType: string;
  sizeBytes: number;
  createdAt: string;
  url: string;
}

export interface LocalDemoCatalog {
  studios: Studio[];
  services: Service[];
  portfolioLooks: PortfolioLook[];
  uploads: LocalDemoUpload[];
}

export interface LocalDemoCatalogSnapshot {
  catalog: LocalDemoCatalog;
  error: string;
}

const catalogChangeEvent = "bela:static-demo-catalog-change";
let cachedRawCatalog: string | null | undefined;
let cachedInitialCatalog: LocalDemoCatalog | null = null;
let cachedInvalidMessage = "";
let cachedCatalogSnapshot: LocalDemoCatalogSnapshot | null = null;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isStoredStudio(value: unknown): value is Studio {
  return (
    isRecord(value) &&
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
    value.serviceIds.every((id) => typeof id === "string")
  );
}

function isStoredService(value: unknown): value is Service {
  if (!isRecord(value) || !Array.isArray(value.addons)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.studioId === "string" &&
    typeof value.name === "string" &&
    (value.category === "Hair & Braids" ||
      value.category === "Nails" ||
      value.category === "Lashes & Brows" ||
      value.category === "Makeup & Skin") &&
    isValidPrice(value.basePrice) &&
    typeof value.baseDurationMinutes === "number" &&
    typeof value.prepNote === "string" &&
    typeof value.imageUrl === "string" &&
    value.addons.every(
      (addon) =>
        isRecord(addon) &&
        typeof addon.id === "string" &&
        typeof addon.name === "string" &&
        isValidPrice(addon.additionalPrice) &&
        typeof addon.additionalDurationMinutes === "number",
    )
  );
}

function isStoredLook(value: unknown): value is PortfolioLook {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.studioId === "string" &&
    typeof value.serviceId === "string" &&
    typeof value.name === "string" &&
    typeof value.imageUrl === "string"
  );
}

function isCatalog(value: unknown): value is LocalDemoCatalog {
  return (
    isRecord(value) &&
    Array.isArray(value.studios) &&
    value.studios.every(isStoredStudio) &&
    Array.isArray(value.services) &&
    value.services.every(isStoredService) &&
    Array.isArray(value.portfolioLooks) &&
    value.portfolioLooks.every(isStoredLook) &&
    Array.isArray(value.uploads)
  );
}

function removeRetiredPresentationData(catalog: LocalDemoCatalog): LocalDemoCatalog {
  return {
    ...catalog,
    studios: catalog.studios.filter(
      (studio) => !retiredPresentationStudioIds.has(studio.id),
    ),
    services: catalog.services.filter(
      (service) => !retiredPresentationStudioIds.has(service.studioId),
    ),
    portfolioLooks: catalog.portfolioLooks.filter(
      (look) => !retiredPresentationStudioIds.has(look.studioId),
    ),
  };
}

function isUpload(value: unknown): value is LocalDemoUpload {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.contentType === "string" &&
    typeof value.sizeBytes === "number" &&
    typeof value.createdAt === "string" &&
    typeof value.url === "string"
  );
}

export function readLocalDemoCatalog(
  invalidMessage = "Saved demo catalog data is invalid.",
): LocalDemoCatalog {
  const raw = window.localStorage.getItem(LOCAL_CATALOG_KEY);
  if (!raw) {
    return { studios: [], services: [], portfolioLooks: [], uploads: [] };
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error(invalidMessage);
  }

  if (!isCatalog(value) || !value.uploads.every(isUpload)) {
    throw new Error(invalidMessage);
  }
  return removeRetiredPresentationData(value);
}

export function saveLocalDemoCatalog(catalog: LocalDemoCatalog) {
  window.localStorage.setItem(LOCAL_CATALOG_KEY, JSON.stringify(catalog));
  window.dispatchEvent(new Event(catalogChangeEvent));
}

export function subscribeToLocalDemoCatalog(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(catalogChangeEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(catalogChangeEvent, onChange);
  };
}

export function getLocalDemoCatalogSnapshot(
  initialCatalog: LocalDemoCatalog,
  invalidMessage: string,
): LocalDemoCatalogSnapshot {
  let raw: string | null;
  try {
    raw = window.localStorage.getItem(LOCAL_CATALOG_KEY);
  } catch (error) {
    if (
      cachedRawCatalog === undefined &&
      initialCatalog === cachedInitialCatalog &&
      invalidMessage === cachedInvalidMessage &&
      cachedCatalogSnapshot
    ) {
      return cachedCatalogSnapshot;
    }
    cachedCatalogSnapshot = {
      catalog: initialCatalog,
      error: error instanceof Error ? error.message : invalidMessage,
    };
    cachedRawCatalog = undefined;
    cachedInitialCatalog = initialCatalog;
    cachedInvalidMessage = invalidMessage;
    return cachedCatalogSnapshot;
  }
  if (!raw) {
    if (
      raw === cachedRawCatalog &&
      initialCatalog === cachedInitialCatalog &&
      invalidMessage === cachedInvalidMessage &&
      cachedCatalogSnapshot
    ) {
      return cachedCatalogSnapshot;
    }
    cachedCatalogSnapshot = { catalog: initialCatalog, error: "" };
    cachedRawCatalog = raw;
    cachedInitialCatalog = initialCatalog;
    cachedInvalidMessage = invalidMessage;
    return cachedCatalogSnapshot;
  }
  if (
    raw === cachedRawCatalog &&
    initialCatalog === cachedInitialCatalog &&
    invalidMessage === cachedInvalidMessage &&
    cachedCatalogSnapshot
  ) {
    return cachedCatalogSnapshot;
  }

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    value = null;
  }

  if (!isCatalog(value) || !value.uploads.every(isUpload)) {
    cachedCatalogSnapshot = { catalog: initialCatalog, error: invalidMessage };
  } else {
    const localCatalog = removeRetiredPresentationData(value);
    const mergeById = <T extends { id: string }>(starter: T[], local: T[]) => {
      const localIds = new Set(local.map((item) => item.id));
      return [...starter.filter((item) => !localIds.has(item.id)), ...local];
    };
    cachedCatalogSnapshot = {
      catalog: {
        ...initialCatalog,
        studios: mergeById(initialCatalog.studios, localCatalog.studios),
        services: mergeById(initialCatalog.services, localCatalog.services),
        portfolioLooks: mergeById(
          initialCatalog.portfolioLooks,
          localCatalog.portfolioLooks,
        ),
        uploads: localCatalog.uploads,
      },
      error: "",
    };
  }
  cachedRawCatalog = raw;
  cachedInitialCatalog = initialCatalog;
  cachedInvalidMessage = invalidMessage;
  return cachedCatalogSnapshot;
}

export function readLocalBookings(
  invalidMessage = "Saved booking data is invalid.",
): ConfirmedBooking[] {
  const raw = window.localStorage.getItem(LOCAL_BOOKINGS_KEY);
  if (!raw) return [];

  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error(invalidMessage);
  }
  if (!Array.isArray(value) || !value.every(isConfirmedBooking)) {
    throw new Error(invalidMessage);
  }
  return value.filter(
    (booking) => !retiredPresentationStudioIds.has(booking.studio.id),
  );
}

export function saveLocalBooking(
  booking: ConfirmedBooking,
  invalidMessage?: string,
) {
  const bookings = readLocalBookings(invalidMessage);
  const updatedBookings = [
    booking,
    ...bookings.filter((saved) => saved.id !== booking.id),
  ];
  window.localStorage.setItem(
    LOCAL_BOOKINGS_KEY,
    JSON.stringify(updatedBookings),
  );
  return updatedBookings;
}

export function createLocalBooking(draft: BookingDraft): ConfirmedBooking {
  const totalPrice = draft.items.reduce(
    (total, item) =>
      total +
      item.service.basePrice +
      item.selectedAddons.reduce(
        (addonTotal, addon) => addonTotal + addon.additionalPrice,
        0,
      ),
    0,
  );
  const totalDurationMinutes = draft.items.reduce(
    (total, item) =>
      total +
      item.service.baseDurationMinutes +
      item.selectedAddons.reduce(
        (addonTotal, addon) => addonTotal + addon.additionalDurationMinutes,
        0,
      ),
    0,
  );
  const referenceNumber = Math.floor(1000 + Math.random() * 9000);

  return {
    ...draft,
    id: crypto.randomUUID(),
    referenceCode: `BELA-${referenceNumber}`,
    endTime: calculateEndTime(draft.timeSlot, totalDurationMinutes),
    totalPrice: Math.round(totalPrice * 100) / 100,
    totalDurationMinutes,
    createdAt: new Date().toISOString(),
  };
}
