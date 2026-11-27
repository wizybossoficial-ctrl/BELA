import { ArrowUpRight, Clock3 } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";
import { formatDuration, formatPrice } from "@/lib/bookingUtils";
import type { PortfolioLook, Service, Studio } from "@/types/beauty";

interface LookbookGridProps {
  looks: PortfolioLook[];
  servicesById: Map<string, Service>;
  studiosById: Map<string, Studio>;
  onSelectService: (studio: Studio, service: Service, look: PortfolioLook) => void;
}

export default function LookbookGrid({
  looks,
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
                <article key={look.id} className="group min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectService(studio, service, look)}
                    className="relative block aspect-[4/5] w-full overflow-hidden rounded-2xl bg-blush text-left"
                    aria-label={`${t("bookThisLook")}: ${look.name}`}
                  >
                    <span
                      role="img"
                      aria-label={look.name}
                      className="absolute inset-0 bg-cover bg-center transition duration-500 group-hover:scale-105"
                      style={{ backgroundImage: `url(${JSON.stringify(look.imageUrl)})` }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent opacity-90" />
                    <span className="absolute right-2.5 top-2.5 flex items-center gap-1 rounded-full bg-surface/90 px-2 py-1 text-[10px] font-medium text-ink backdrop-blur">
                      <Clock3 size={11} /> {formatDuration(service.baseDurationMinutes, locale)}
                    </span>
                    <div className="absolute inset-x-0 bottom-0 p-3 text-white sm:p-4">
                      <p className="line-clamp-2 font-serif text-lg leading-tight sm:text-xl">{look.name}</p>
                      <p className="mt-1 truncate text-[10px] text-white/75 sm:text-xs">{studio.name}</p>
                    </div>
                  </button>
                  <div className="flex items-center justify-between gap-1 px-0.5 pt-2.5">
                    <span className="text-xs font-semibold text-accent">{t("from")} {formatPrice(service.basePrice)}</span>
                    <button
                      type="button"
                      onClick={() => onSelectService(studio, service, look)}
                      className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-ink hover:text-accent sm:text-xs"
                    >
                      {t("bookLook")} <ArrowUpRight size={13} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-blush px-5 py-9 text-center text-sm text-muted">{t("lookbookEmpty")}</p>
        )}
      </div>
    </section>
  );
}
