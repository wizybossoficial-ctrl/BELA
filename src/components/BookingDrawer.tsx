"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Clock3,
  MapPin,
  Sparkles,
  X,
} from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import {
  buildWhatsAppBookingUrl,
  calculateEndTime,
  formatBookingDate,
  formatDuration,
  formatPrice,
  getDateLocale,
  isValidGuineaBissauPhone,
  normalizeGuineaBissauPhone,
  toLocalDateValue,
} from "@/lib/bookingUtils";
import type {
  BookingDraft,
  ConfirmedBooking,
  PortfolioLook,
  SelectedServiceItem,
  Service,
  ServiceAddon,
  Studio,
} from "@/types/beauty";

interface BookingDrawerProps {
  studio: Studio;
  services: Service[];
  initialService?: Service;
  look?: PortfolioLook;
  onClose: () => void;
  onConfirm: (booking: BookingDraft) => Promise<ConfirmedBooking>;
}

const timeSlots = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00"];

function getWeekDates() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(today);
    date.setDate(today.getDate() + index);
    return date;
  });
}

function getClockLabel(value: string) {
  const [hours, minutes] = value.split(":").map(Number);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

export default function BookingDrawer({
  studio,
  services,
  initialService,
  look,
  onClose,
  onConfirm,
}: BookingDrawerProps) {
  const { locale, t } = useLanguage();
  const [items, setItems] = useState<SelectedServiceItem[]>(() =>
    initialService ? [{ service: initialService, selectedAddons: [] }] : [],
  );
  const [dates] = useState(getWeekDates);
  const [selectedDate, setSelectedDate] = useState(() => toLocalDateValue(dates[0]));
  const [selectedTime, setSelectedTime] = useState(timeSlots[0]);
  const [clientName, setClientName] = useState("");
  const [clientPhone, setClientPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState<ConfirmedBooking | null>(null);
  const [saveError, setSaveError] = useState("");
  const [signInRequired, setSignInRequired] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalPrice = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          item.service.basePrice +
          item.selectedAddons.reduce((addonTotal, addon) => addonTotal + addon.additionalPrice, 0),
        0,
      ),
    [items],
  );
  const totalDuration = useMemo(
    () =>
      items.reduce(
        (total, item) =>
          total +
          item.service.baseDurationMinutes +
          item.selectedAddons.reduce(
            (addonTotal, addon) => addonTotal + addon.additionalDurationMinutes,
            0,
          ),
        0,
      ),
    [items],
  );
  const endTime = calculateEndTime(selectedTime, totalDuration);

  function toggleService(service: Service) {
    setItems((current) =>
      current.some((item) => item.service.id === service.id)
        ? current.filter((item) => item.service.id !== service.id)
        : [...current, { service, selectedAddons: [] }],
    );
    setSaveError("");
  }

  function toggleAddon(serviceId: string, addon: ServiceAddon) {
    setItems((current) =>
      current.map((item) => {
        if (item.service.id !== serviceId) return item;
        const selected = item.selectedAddons.some((selectedAddon) => selectedAddon.id === addon.id);
        return {
          ...item,
          selectedAddons: selected
            ? item.selectedAddons.filter((selectedAddon) => selectedAddon.id !== addon.id)
            : [...item.selectedAddons, addon],
        };
      }),
    );
    setSaveError("");
  }

  async function handleConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (items.length === 0) {
      setSaveError(t("chooseOneService"));
      return;
    }
    if (!isValidGuineaBissauPhone(clientPhone)) {
      setSaveError(t("invalidGuineaBissauPhone"));
      return;
    }

    const booking: BookingDraft = {
      studio,
      ...(look ? { lookTitle: look.name } : {}),
      items,
      date: selectedDate,
      timeSlot: selectedTime,
      clientName: clientName.trim(),
      clientPhone: normalizeGuineaBissauPhone(clientPhone),
      notes: notes.trim(),
    };

    setIsSubmitting(true);
    setSignInRequired(false);
    try {
      const savedBooking = await onConfirm(booking);
      setConfirmedBooking(savedBooking);
      setSaveError("");
    } catch (error) {
      if (error instanceof Error && error.message === "AUTH_REQUIRED") {
        setSignInRequired(true);
        setSaveError(t("signInToBook"));
      } else {
        setSaveError(error instanceof Error ? error.message : t("bookingSaveError"));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-[3px]"
        aria-label={t("closeBooking")}
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-title"
        className="absolute inset-x-0 bottom-0 flex max-h-[94dvh] flex-col overflow-hidden rounded-t-3xl border border-blush bg-surface shadow-2xl [animation:booking-sheet-in_260ms_ease-out] sm:inset-y-0 sm:right-0 sm:left-auto sm:max-h-none sm:w-full sm:max-w-lg sm:rounded-none sm:rounded-l-3xl sm:[animation:booking-drawer-in_260ms_ease-out]"
      >
        {confirmedBooking ? (
          <div className="overflow-y-auto px-6 pb-8 pt-5 sm:px-8 sm:pt-8">
            <div className="mb-7 flex items-center justify-between">
              <span className="rounded-full bg-blush/50 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("confirmed")}</span>
              <button type="button" aria-label={t("close")} onClick={onClose} className="rounded-full bg-canvas p-2 text-muted transition hover:text-ink"><X size={18} /></button>
            </div>
            <div className="mb-6 grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent"><Check size={26} /></div>
            <p className="text-xs font-semibold uppercase tracking-[0.17em] text-accent">{process.env.NEXT_PUBLIC_STATIC_EXPORT === "true" ? t("localBookingSavedLabel") : t("calendarSaved")}</p>
            <h2 id="booking-title" className="mt-2 font-serif text-4xl leading-tight tracking-tight text-ink">{t("youreBooked")}</h2>
            <p className="mt-2 text-sm text-muted">{process.env.NEXT_PUBLIC_STATIC_EXPORT === "true" ? t("localBookingSaved") : t("confirmationSaved")}</p>
            <div className="mt-7 rounded-3xl border border-blush bg-canvas/60 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted">{t("bookingReference")}</p>
                  <p className="mt-1 font-serif text-2xl font-semibold text-accent">{confirmedBooking.referenceCode}</p>
                </div>
                <div className="rounded-full bg-surface p-2 text-accent"><Sparkles size={17} /></div>
              </div>
              <div className="my-4 h-px bg-blush" />
              <p className="font-serif text-xl text-ink">{confirmedBooking.studio.name}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><MapPin size={13} className="text-accent" />{confirmedBooking.studio.neighborhood}, {confirmedBooking.studio.city}</p>
              <div className="mt-4 flex items-start gap-2 text-sm text-ink">
                <CalendarDays size={15} className="mt-0.5 shrink-0 text-accent" />
                <span>{formatBookingDate(confirmedBooking.date, locale)}<br /><span className="text-muted">{confirmedBooking.timeSlot} – {confirmedBooking.endTime}</span></span>
              </div>
              <div className="mt-4 space-y-3">
                {confirmedBooking.items.map((item) => (
                  <div key={item.service.id} className="text-sm">
                    <p className="font-medium text-ink">{item.service.name}</p>
                    {item.selectedAddons.length > 0 && <p className="mt-0.5 text-xs text-muted">+ {item.selectedAddons.map((addon) => addon.name).join(", ")}</p>}
                    <p className="mt-1 text-xs text-muted">{item.service.prepNote}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-blush pt-4 text-sm">
                <span className="text-muted">{formatDuration(confirmedBooking.totalDurationMinutes, locale)}</span>
                <span className="font-semibold text-ink">{formatPrice(confirmedBooking.totalPrice)}</span>
              </div>
            </div>
            <a href={buildWhatsAppBookingUrl(confirmedBooking, locale)} target="_blank" rel="noreferrer" className="mt-5 flex h-12 items-center justify-center rounded-full bg-[#286B4B] text-sm font-semibold text-white transition hover:bg-[#20583D]">
              {t("sendWhatsApp")}
            </a>
            <button type="button" onClick={onClose} className="mt-3 h-11 w-full rounded-full text-sm font-medium text-muted transition hover:bg-canvas hover:text-ink">{t("done")}</button>
          </div>
        ) : (
          <>
            <header className="flex shrink-0 items-start justify-between gap-4 border-b border-blush/70 px-5 py-4 sm:px-7 sm:py-5">
              <div className="min-w-0">
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{look ? t("makeLookYours") : t("buildAppointment")}</p>
                <h2 id="booking-title" className="font-serif text-2xl tracking-tight text-ink sm:text-[28px]">{studio.name}</h2>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted"><MapPin size={13} className="text-accent" />{studio.neighborhood}, {studio.city}</p>
              </div>
              <button type="button" aria-label={t("close")} onClick={onClose} className="shrink-0 rounded-full bg-canvas p-2 text-muted transition hover:text-ink"><X size={18} /></button>
            </header>

            <form onSubmit={handleConfirm} className="flex min-h-0 flex-1 flex-col">
              <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5 sm:px-7">
                {look && (
                  <div className="mt-4 flex items-center gap-3 rounded-2xl border border-blush/80 bg-canvas/60 p-2.5">
                    <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-blush">
                      <Image src={look.imageUrl} alt={look.name} fill sizes="56px" className="object-cover" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent">{t("yourInspiration")}</p>
                      <p className="mt-0.5 truncate font-serif text-lg text-ink">{look.name}</p>
                      <p className="text-xs text-muted">{t("signatureService")}</p>
                    </div>
                  </div>
                )}

                <section className="pt-5">
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{t("chooseServices")}</h3>
                      <p className="mt-0.5 text-xs text-muted">{t("addServicesPrompt")}</p>
                    </div>
                    {items.length > 0 && (
                      <span className="rounded-full bg-blush/50 px-2.5 py-1 text-[10px] font-medium text-accent">
                        {items.length} {t(items.length === 1 ? "oneSelected" : "manySelected")}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {services.map((service) => {
                      const selectedItem = items.find((item) => item.service.id === service.id);
                      return (
                        <div key={service.id} className={`overflow-hidden rounded-2xl border transition ${selectedItem ? "border-accent/60 bg-accent/[0.025]" : "border-blush/75 bg-surface"}`}>
                          <label className="flex cursor-pointer items-center justify-between gap-3 p-3.5">
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-medium text-ink">{service.name}</span>
                              <span className="mt-1 flex items-center gap-1.5 text-xs text-muted"><Clock3 size={12} />{formatDuration(service.baseDurationMinutes, locale)}<span>·</span><span className="font-semibold text-accent">{formatPrice(service.basePrice)}</span></span>
                            </span>
                            <input
                              type="checkbox"
                              checked={Boolean(selectedItem)}
                              onChange={() => toggleService(service)}
                              aria-label={`${t("selectServices")}: ${service.name}`}
                              className="h-4 w-4 shrink-0 accent-accent"
                            />
                          </label>
                          {selectedItem && (
                            <div className="border-t border-blush/60 px-3.5 pb-3.5 pt-3">
                              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t("finishingTouches")}</p>
                              <div className="space-y-2">
                                {service.addons.map((addon) => {
                                  const checked = selectedItem.selectedAddons.some((item) => item.id === addon.id);
                                  return (
                                    <label key={addon.id} className="flex cursor-pointer items-center justify-between gap-3 text-xs">
                                      <span className="text-ink">{addon.name}<span className="ml-1 text-muted">(+{formatDuration(addon.additionalDurationMinutes, locale)}, +{formatPrice(addon.additionalPrice)})</span></span>
                                      <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleAddon(service.id, addon)}
                                        aria-label={`${t("addOns")}: ${addon.name}`}
                                        className="h-3.5 w-3.5 shrink-0 accent-accent"
                                      />
                                    </label>
                                  );
                                })}
                              </div>
                              <p className="mt-3 rounded-xl bg-blush/50 px-3 py-2 text-[11px] leading-5 text-muted"><span className="font-semibold text-ink">{t("prepNote")}</span> {service.prepNote}</p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>

                <section className="pt-6">
                  <div className="mb-3">
                    <h3 className="text-sm font-semibold text-ink">{t("pickDay")}</h3>
                    <p className="mt-0.5 text-xs text-muted">{t("nextSevenDays")}</p>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    {dates.map((date) => {
                      const dateValue = toLocalDateValue(date);
                      const active = selectedDate === dateValue;
                      return (
                        <button key={dateValue} type="button" onClick={() => setSelectedDate(dateValue)} aria-pressed={active} className={`flex min-w-[60px] flex-col items-center rounded-2xl border px-3 py-2.5 transition ${active ? "border-accent bg-accent text-white" : "border-blush/80 text-muted hover:border-accent/50"}`}>
                          <span className={`text-[10px] ${active ? "text-white/75" : "text-muted"}`}>{date.toLocaleDateString(getDateLocale(locale), { weekday: "short" })}</span>
                          <span className="mt-0.5 text-base font-semibold">{date.getDate()}</span>
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section className="pt-6">
                  <div className="mb-3 flex items-end justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-ink">{t("chooseTime")}</h3>
                      <p className="mt-0.5 text-xs text-muted">{t("localTimes")}</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {timeSlots.map((slot) => {
                      const active = selectedTime === slot;
                      return (
                        <button key={slot} type="button" onClick={() => setSelectedTime(slot)} aria-pressed={active} className={`rounded-xl border px-2 py-2.5 text-xs font-medium transition ${active ? "border-accent bg-accent text-white" : "border-blush/80 text-ink hover:border-accent/50"}`}>{getClockLabel(slot)}</button>
                      );
                    })}
                  </div>
                  {items.length > 0 && (
                    <p className="mt-3 flex items-center gap-2 rounded-xl bg-canvas px-3 py-2.5 text-xs text-muted">
                      <Clock3 size={14} className="shrink-0 text-accent" />
                      <span><span className="font-semibold text-ink">{selectedTime} – {endTime}</span> <span>({formatDuration(totalDuration, locale)})</span></span>
                    </p>
                  )}
                </section>

                <section className="grid gap-3 pt-6 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <h3 className="text-sm font-semibold text-ink">{t("aFewDetails")}</h3>
                    <p className="mt-0.5 text-xs text-muted">{t("artistExpects")}</p>
                  </div>
                  <label className="block text-xs font-medium text-muted">
                    {t("yourName")}
                    <input required autoComplete="name" value={clientName} onChange={(event) => setClientName(event.target.value)} placeholder={t("name")} className="mt-1.5 h-11 w-full rounded-xl border border-blush bg-surface px-3 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-accent" />
                  </label>
                  <label className="block text-xs font-medium text-muted">
                    {t("whatsappPhone")}
                    <div className="mt-1.5 flex h-11 overflow-hidden rounded-xl border border-blush bg-surface focus-within:border-accent">
                      <span className="flex items-center border-r border-blush px-3 text-sm font-medium text-muted">+245</span>
                      <input required type="tel" inputMode="tel" autoComplete="tel-national" value={clientPhone} onChange={(event) => setClientPhone(event.target.value)} onBlur={() => {
                        if (isValidGuineaBissauPhone(clientPhone)) {
                          setClientPhone(normalizeGuineaBissauPhone(clientPhone));
                        }
                      }} placeholder="955000000" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted/60" />
                    </div>
                    <span className="mt-1 block text-[10px] font-normal text-muted">{t("phoneCountryCodeHint")}</span>
                  </label>
                  <label className="block text-xs font-medium text-muted sm:col-span-2">
                    {t("stylingNotes")} <span className="font-normal">({t("optional")})</span>
                    <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={2} placeholder={t("notesPlaceholder")} className="mt-1.5 w-full resize-none rounded-xl border border-blush bg-surface px-3 py-2.5 text-sm text-ink outline-none transition placeholder:text-muted/60 focus:border-accent" />
                  </label>
                </section>
                {saveError && (
                  <p role="alert" className="mt-4 rounded-xl border border-rose-400/25 bg-rose-950/60 px-3 py-2.5 text-xs text-rose-200">
                    {saveError}
                    {signInRequired && (
                      <> <Link href="/auth?redirectTo=/" target="_blank" rel="noreferrer" className="font-semibold underline">{t("signInThenReturn")}</Link></>
                    )}
                  </p>
                )}
              </div>

              <div className="shrink-0 border-t border-blush bg-surface px-5 pb-[calc(env(safe-area-inset-bottom)+1rem)] pt-3.5 sm:px-7 sm:pb-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">{t("total")}</p>
                    <p className="mt-0.5 text-lg font-semibold text-ink">{formatPrice(totalPrice)}</p>
                  </div>
                  <div className="text-right">
                    <p className="flex items-center justify-end gap-1 text-sm font-semibold text-ink"><Clock3 size={14} className="text-accent" />{formatDuration(totalDuration, locale)}</p>
                    <p className="mt-0.5 text-[10px] text-muted">{items.length ? `${selectedTime} – ${endTime}` : t("chooseServicesForTiming")}</p>
                  </div>
                </div>
                <button type="submit" disabled={!items.length || isSubmitting} className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-accent text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)] disabled:cursor-not-allowed disabled:opacity-45">
                  {isSubmitting ? t("savingBooking") : t("confirmBooking")} {!isSubmitting && <ArrowRight size={16} />}
                </button>
              </div>
            </form>
          </>
        )}
      </aside>
    </div>
  );
}
