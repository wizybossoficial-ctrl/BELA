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
    <article className="overflow-hidden rounded-[22px] border border-blush/75 bg-surface shadow-[0_6px_24px_rgba(54,37,29,0.035)] transition hover:shadow-[0_12px_34px_rgba(54,37,29,0.08)]">
      <div className="grid sm:grid-cols-[230px_1fr] lg:grid-cols-[255px_1fr]">
        <div
          role="img"
          aria-label={`${studio.name} studio`}
          className="min-h-[205px] overflow-hidden bg-blush bg-cover bg-center transition duration-500 hover:scale-[1.03] sm:min-h-[248px]"
          style={{ backgroundImage: `url(${JSON.stringify(studio.coverImageUrl)})` }}
        >
          <div className="relative min-h-[205px] sm:min-h-[248px]">
            <span className="absolute left-3 top-3 rounded-full border border-white/60 bg-surface/90 px-3 py-1.5 text-[10px] font-medium text-ink backdrop-blur">
              {translateServiceMode(locale, studio.badge)}
            </span>
          </div>
        </div>
        <div className="flex min-w-0 flex-col p-4 sm:p-5 lg:p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-serif text-[25px] leading-tight tracking-[-0.025em] text-ink sm:text-[28px]">{studio.name}</h3>
              <p className="mt-1 text-xs text-muted sm:text-sm">{studio.specialty}</p>
            </div>
            <div className="flex shrink-0 items-center gap-1 rounded-full bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink">
              <Star size={13} className="fill-accent text-accent" /> {studio.rating.toFixed(1)}
              <span className="hidden text-muted sm:inline">({studio.reviewCount})</span>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted">
            <MapPin size={14} className="shrink-0 text-accent" />
            {studio.neighborhood}, {studio.city}
          </p>
          <div className="my-4 h-px bg-blush/70" />
          <div className="flex flex-1 flex-col justify-between gap-4">
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {services.slice(0, 3).map((service) => (
                <div key={service.id} className="min-w-0 rounded-xl bg-canvas/75 px-3 py-2.5">
                  <p className="truncate text-xs font-medium text-ink">{service.name}</p>
                  <p className="mt-1 flex items-center gap-1.5 text-[10px] text-muted">
                    <Clock3 size={11} /> {formatDuration(service.baseDurationMinutes, locale)}
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-accent">{formatPrice(service.basePrice)}</span>
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <p className="hidden text-xs leading-5 text-muted md:block">{studio.description}</p>
              <button
                type="button"
                onClick={() => onSelectStudio(studio)}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-semibold text-white transition hover:bg-accent"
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
