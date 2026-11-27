"use client";

import { CalendarDays, Clock3, MapPin, X } from "lucide-react";
import {
  buildWhatsAppBookingUrl,
  formatBookingDate,
  formatDuration,
  formatPrice,
} from "@/lib/bookingUtils";
import { useLanguage } from "@/components/LanguageProvider";
import type { ConfirmedBooking } from "@/types/beauty";

interface BookingsDrawerProps {
  bookings: ConfirmedBooking[];
  onClose: () => void;
}

export default function BookingsDrawer({ bookings, onClose }: BookingsDrawerProps) {
  const { locale, t } = useLanguage();

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-[3px]"
        aria-label={`${t("close")} ${t("myBookings")}`}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="bookings-title"
        className="absolute inset-x-0 bottom-0 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border border-blush bg-surface shadow-2xl [animation:booking-sheet-in_260ms_ease-out] sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-full sm:max-w-lg sm:rounded-none sm:rounded-l-3xl sm:[animation:booking-drawer-in_260ms_ease-out]"
      >
        <header className="flex shrink-0 items-center justify-between border-b border-blush/70 px-5 py-5 sm:px-7">
          <div>
            <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("yourBeautyCalendar")}</p>
            <h2 id="bookings-title" className="font-serif text-3xl tracking-tight text-ink">{t("myBookings")}</h2>
          </div>
          <button type="button" aria-label={t("close")} onClick={onClose} className="rounded-full bg-canvas p-2 text-muted transition hover:text-ink"><X size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7">
          {bookings.length ? (
            <div className="space-y-4">
              {[...bookings].reverse().map((booking) => {
                const prepNotes = Array.from(new Set(booking.items.map((item) => item.service.prepNote)));
                return (
                  <article key={booking.id} className="rounded-3xl border border-blush/80 bg-surface p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">{booking.referenceCode}</p>
                        <h3 className="mt-1 font-serif text-2xl text-ink">{booking.studio.name}</h3>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><MapPin size={13} className="text-accent" />{booking.studio.neighborhood}, {booking.studio.city}</p>
                      </div>
                      <span className="rounded-full bg-canvas px-2.5 py-1 text-[10px] font-semibold text-ink">{formatPrice(booking.totalPrice)}</span>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 border-y border-blush/70 py-3 text-xs text-muted">
                      <span className="flex items-center gap-1.5"><CalendarDays size={13} className="text-accent" />{formatBookingDate(booking.date, locale)}</span>
                      <span className="flex items-center gap-1.5"><Clock3 size={13} className="text-accent" />{booking.timeSlot} – {booking.endTime} · {formatDuration(booking.totalDurationMinutes, locale)}</span>
                    </div>
                    <div className="mt-3 space-y-2.5">
                      {booking.items.map((item) => (
                        <div key={item.service.id} className="text-sm">
                          <p className="font-medium text-ink">{item.service.name}</p>
                          {item.selectedAddons.length > 0 && <p className="mt-0.5 text-xs text-muted">{t("addOns")}: {item.selectedAddons.map((addon) => addon.name).join(", ")}</p>}
                        </div>
                      ))}
                    </div>
                    {prepNotes.length > 0 && (
                      <div className="mt-4 rounded-2xl bg-blush/40 px-3.5 py-3">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-ink">{t("beforeYouGo")}</p>
                        <ul className="mt-1.5 space-y-1">
                          {prepNotes.map((note) => <li key={note} className="text-xs leading-5 text-muted">· {note}</li>)}
                        </ul>
                      </div>
                    )}
                    <a href={buildWhatsAppBookingUrl(booking, locale)} target="_blank" rel="noreferrer" className="mt-4 flex h-10 items-center justify-center rounded-full border border-blush text-xs font-semibold text-ink transition hover:border-accent hover:text-accent">{t("resendWhatsApp")}</a>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
              <div className="mb-4 grid h-14 w-14 place-items-center rounded-full bg-blush/50 text-accent"><CalendarDays size={23} /></div>
              <h3 className="font-serif text-2xl text-ink">{t("selfCareTime")}</h3>
              <p className="mt-2 max-w-xs text-sm leading-6 text-muted">{t("bookingsEmpty")}</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
