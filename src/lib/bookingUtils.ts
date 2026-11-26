import type { ConfirmedBooking } from "@/types/beauty";
import { DEFAULT_LOCALE, translate, type Locale } from "@/lib/i18n";

const dateLocales: Record<Locale, string> = {
  pt: "pt-BR",
  en: "en-US",
  fr: "fr-FR",
};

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
  return new Date(`${date}T12:00:00`).toLocaleDateString(dateLocales[locale], {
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
  const total = `${translate(locale, "totalMessage")}: $${booking.totalPrice} · ${formatDuration(booking.totalDurationMinutes, locale)}`;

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
  const total = `${translate(locale, "totalMessage")}: $${booking.totalPrice} · ${formatDuration(booking.totalDurationMinutes, locale)}.`;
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

export function getWhatsAppUrl(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  return `https://wa.me/?text=${encodeURIComponent(getBookingSummary(booking, locale))}`;
}

export function getStylistWhatsAppUrl(
  booking: ConfirmedBooking,
  locale: Locale = DEFAULT_LOCALE,
) {
  const phone = booking.clientPhone.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(getStylistBookingSummary(booking, locale))}`;
}

export function toLocalDateValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
