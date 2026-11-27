import type { ConfirmedBooking } from "@/types/beauty";
import { DEFAULT_LOCALE, translate, type Locale } from "@/lib/i18n";

const dateLocales: Record<Locale, string> = {
  pt: "pt-GW",
  en: "en-US",
  fr: "fr-FR",
};

export function getDateLocale(locale: Locale = DEFAULT_LOCALE) {
  const candidates = locale === "pt" ? [dateLocales.pt, "pt"] : [dateLocales[locale]];
  return Intl.DateTimeFormat.supportedLocalesOf(candidates)[0] ?? "pt";
}

export function formatPrice(amount: number) {
  return `${new Intl.NumberFormat("de-DE", { maximumFractionDigits: 0 }).format(amount)} FCFA`;
}

export function normalizeGuineaBissauPhone(input: string) {
  const digits = input.replace(/\D/g, "");
  return digits.length === 12 && digits.startsWith("245")
    ? digits.slice(3)
    : digits;
}

export function isValidGuineaBissauPhone(input: string) {
  return /^[49]\d{8}$/.test(normalizeGuineaBissauPhone(input));
}

export function toWhatsAppDigits(input: string) {
  const localNumber = normalizeGuineaBissauPhone(input);
  return /^[49]\d{8}$/.test(localNumber) ? `245${localNumber}` : "";
}

export function formatDuration(minutes: number, locale: Locale = DEFAULT_LOCALE) {
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  if (locale === "pt") {
    return hours
      ? `${hours}h ${String(remainingMinutes).padStart(2, "0")}min`
      : `${minutes}min`;
  }
  if (locale === "fr") {
    return hours
      ? `${hours} h ${String(remainingMinutes).padStart(2, "0")} min`
      : `${minutes} min`;
  }
  return hours
    ? `${hours}h ${String(remainingMinutes).padStart(2, "0")}m`
    : `${minutes}m`;
}

export function formatBookingDate(date: string, locale: Locale = DEFAULT_LOCALE) {
  return new Date(`${date}T12:00:00`).toLocaleDateString(getDateLocale(locale), {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

export function calculateEndTime(startTime: string, durationMinutes: number) {
  const [hours, minutes] = startTime.split(":").map(Number);
  const endMinutes = hours * 60 + minutes + durationMinutes;
  const normalizedMinutes = endMinutes % (24 * 60);
  const endTime = `${String(Math.floor(normalizedMinutes / 60)).padStart(2, "0")}:${String(normalizedMinutes % 60).padStart(2, "0")}`;
  return endMinutes < 24 * 60 ? endTime : `${endTime} (+1 day)`;
}

export function getBookingSummary(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  const services = booking.items.map((item) => {
    const addons = item.selectedAddons.map((addon) => ` + ${addon.name}`).join("");
    return `- ${item.service.name}${addons}`;
  });

  const date = formatBookingDate(booking.date, locale);
  const time = `${booking.timeSlot}–${booking.endTime}`;
  const total = `${translate(locale, "totalMessage")}: ${formatPrice(booking.totalPrice)} · ${formatDuration(booking.totalDurationMinutes, locale)}`;

  return [
    `${translate(locale, "clientBookingPrefix")} ${booking.referenceCode}`,
    booking.studio.name,
    `${date} · ${time}`,
    ...services,
    total,
  ].join("\n");
}

export function getStylistBookingSummary(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  const services = booking.items.map((item) => {
    const addons = item.selectedAddons.map((addon) => addon.name).join(", ");
    return `- ${item.service.name}${addons ? ` + ${addons}` : ""}`;
  });
  const dateAndTime = `${formatBookingDate(booking.date, locale)} · ${booking.timeSlot}–${booking.endTime}.`;
  const total = `${translate(locale, "totalMessage")}: ${formatPrice(booking.totalPrice)} · ${formatDuration(booking.totalDurationMinutes, locale)}.`;
  const notes = booking.notes
    ? `${translate(locale, "yourNotes")}: ${booking.notes}`
    : "";

  return [
    `${booking.clientName}, ${translate(locale, "appointmentConfirmedPrefix")} ${booking.referenceCode}.`,
    dateAndTime,
    ...services,
    total,
    notes,
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildWhatsAppBookingUrl(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  const text = encodeURIComponent(getBookingSummary(booking, locale));
  const phone = toWhatsAppDigits(booking.studio.whatsappNumber ?? "");
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function getStylistWhatsAppUrl(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  const phone = toWhatsAppDigits(booking.clientPhone);
  const text = encodeURIComponent(getStylistBookingSummary(booking, locale));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function toLocalDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
