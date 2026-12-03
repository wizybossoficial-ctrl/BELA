import { ArrowRight, Clock3, MapPin, Star } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDuration, formatPrice } from "@/lib/bookingUtils";
import { translateServiceMode } from "@/lib/i18n";
import type { Service, Studio } from "@/types/beauty";

interface StudioCardProps {
  studio: Studio;
  services: Service[];
  onSelectStudio: (studio: Studio) => void;
}

export default function StudioCard({ studio, services, onSelectStudio }: StudioCardProps) {
  const { locale, t } = useLanguage();

  return (
    <article className="group overflow-hidden rounded-[22px] border border-blush/75 bg-surface shadow-[0_10px_34px_rgba(0,0,0,0.22)] transition-all duration-300 hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_12px_32px_-12px_rgba(255,46,110,0.3)]">
      <div className="grid sm:grid-cols-[230px_1fr] lg:grid-cols-[255px_1fr]">
        <div
          role={studio.coverImageUrl ? "img" : undefined}
          aria-label={studio.coverImageUrl ? `${studio.name} studio cover` : undefined}
          className="min-h-[205px] overflow-hidden bg-surface-elevated bg-cover bg-center transition-transform duration-500 group-hover:scale-[1.03] sm:min-h-[248px]"
          style={
            studio.coverImageUrl
              ? { backgroundImage: `url(${JSON.stringify(studio.coverImageUrl)})` }
              : undefined
          }
        >
          <div className="relative min-h-[205px] sm:min-h-[248px]">
            <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-[#100B12]/80 px-3 py-1.5 text-[10px] font-medium text-white backdrop-blur">
              {translateServiceMode(locale, studio.badge)}
            </span>
            <span className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#100B12]/80 px-3 py-1.5 text-[10px] font-medium text-white backdrop-blur">
              <MapPin size={11} className="text-accent" />
              {studio.neighborhood}
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col p-4 sm:p-5 lg:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-serif text-[25px] leading-tight tracking-[-0.025em] text-ink sm:text-[28px]">{studio.name}</h3>
              <p className="mt-1 text-xs text-muted sm:text-sm">{studio.specialty}</p>
            </div>
            {studio.reviewCount > 0 && (
              <div className="flex shrink-0 items-center gap-1 rounded-full border border-blush bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink">
                <Star size={13} className="fill-accent text-accent" />{" "}
                {studio.rating.toFixed(1)}
                <span className="hidden text-muted sm:inline">({studio.reviewCount})</span>
              </div>
            )}
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <MapPin size={14} className="shrink-0 text-accent" />
            {studio.neighborhood}, {studio.city}
          </p>
          <div className="my-4 h-px bg-blush/70" />
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 3).map((service) => (
                <div key={service.id} className="min-w-0 rounded-xl border border-blush/80 bg-canvas/60 px-3 py-2.5">
                  <p className="truncate text-xs font-medium text-ink">{service.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                    <Clock3 size={11} /> {formatDuration(service.baseDurationMinutes, locale)}
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-accent">{formatPrice(service.basePrice)}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <p className="hidden text-xs leading-5 text-muted md:block">{studio.description}</p>
              <button
                type="button"
                onClick={() => onSelectStudio(studio)}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.46)]"
              >
                {t("selectServices")} <ArrowRight size={14} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
