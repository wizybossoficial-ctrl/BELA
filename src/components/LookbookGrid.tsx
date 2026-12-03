import { ArrowUpRight, Clock3 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDuration, formatPrice } from "@/lib/bookingUtils";
import { translateCategory } from "@/lib/i18n";
import type { PortfolioLook, Service, Studio } from "@/types/beauty";

interface LookbookGridProps {
  looks: PortfolioLook[];
  hasStudios: boolean;
  servicesById: Map<string, Service>;
  studiosById: Map<string, Studio>;
  onSelectService: (studio: Studio, service: Service, look: PortfolioLook) => void;
}

export default function LookbookGrid({
  looks,
  hasStudios,
  servicesById,
  studiosById,
  onSelectService,
}: LookbookGridProps) {
  const { locale, t } = useLanguage();

  return (
    <section id="lookbook" className="px-5 pb-14 sm:px-8 sm:pb-16 lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-5 flex items-end justify-between sm:mb-7">
          <div>
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{t("inspiration")}</p>
            <h2 className="font-serif text-[30px] font-medium tracking-[-0.035em] text-ink sm:text-4xl">{t("lookbookTitle")}</h2>
          </div>
          <span className="hidden pb-1 text-sm text-muted sm:block">{t("lookbookTagline")}</span>
        </div>
        {looks.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
            {looks.map((look) => {
              const service = servicesById.get(look.serviceId);
              const studio = studiosById.get(look.studioId);
              if (!service || !studio) return null;
              return (
                <article
                  key={look.id}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-blush bg-surface transition-all duration-300 hover:-translate-y-1 hover:border-accent/60 hover:shadow-[0_16px_38px_-16px_rgba(255,46,110,0.28)]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectService(studio, service, look)}
                    className="relative block aspect-[4/5] w-full overflow-hidden bg-surface-elevated text-left"
                    aria-label={`${t("bookThisLook")}: ${look.name}`}
                  >
                    <span
                      role="img"
                      aria-label={look.name}
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${JSON.stringify(look.imageUrl)})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#09070A]/90 via-[#09070A]/10 to-transparent opacity-95" />
                    <span className="absolute left-2.5 top-2.5 rounded-full border border-white/15 bg-[#100B12]/75 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.1em] text-white backdrop-blur">
                      {translateCategory(locale, service.category)}
                    </span>
                    <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full border border-white/10 bg-[#100B12]/75 px-2 py-1 text-[10px] font-medium text-white backdrop-blur">
                      <Clock3 size={11} /> {formatDuration(service.baseDurationMinutes, locale)}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                      <p className="line-clamp-2 font-serif text-lg leading-tight sm:text-xl">{look.name}</p>
                      <p className="mt-1 truncate text-[10px] text-white/75 sm:text-xs">{studio.name}</p>
                    </div>
                  </button>
                  <div className="flex flex-col items-start justify-between gap-2.5 p-3 sm:flex-row sm:items-center sm:px-3.5">
                    <span className="text-xs font-semibold text-accent">{t("from")} {formatPrice(service.basePrice)}</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(studio, service, look)}
                      className="inline-flex min-h-8 items-center justify-center gap-1 rounded-full border border-accent/40 bg-accent/15 px-3 text-[9px] font-bold tracking-[0.06em] text-accent transition-all duration-300 hover:border-accent hover:bg-accent hover:text-white sm:text-[10px]"
                    >
                      {t("bookLookAction")} <ArrowUpRight size={12} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-blush px-5 py-9 text-center text-sm text-muted">
            {t(hasStudios ? "lookbookEmpty" : "lookbookAwaiting")}
          </p>
        )}
      </div>
    </section>
  );
}
