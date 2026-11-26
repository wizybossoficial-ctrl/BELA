"use client";

import { Search, Sparkles } from "lucide-react";
import type { RefObject } from "react";
import type { DiscoveryCategory } from "@/types/beauty";
import { useLanguage } from "@/components/LanguageProvider";
import { translateCategory } from "@/lib/i18n";

interface HeroSectionProps {
  activeCategory: DiscoveryCategory;
  categories: DiscoveryCategory[];
  onCategoryChange: (category: DiscoveryCategory) => void;
  onSearchChange: (query: string) => void;
  query: string;
  searchRef: RefObject<HTMLInputElement | null>;
}

export default function HeroSection({
  activeCategory,
  categories,
  onCategoryChange,
  onSearchChange,
  query,
  searchRef,
}: HeroSectionProps) {
  const { locale, t } = useLanguage();

  return (
    <section id="discover" className="relative overflow-hidden px-5 pb-9 pt-12 sm:px-8 sm:pb-12 sm:pt-16 lg:px-12 lg:pt-[72px]">
      <div className="pointer-events-none absolute -right-12 top-2 hidden h-64 w-64 rounded-full bg-blush/30 blur-3xl sm:block" />
      <div className="relative mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blush bg-surface/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.17em] text-accent sm:text-[11px]">
            <Sparkles size={13} strokeWidth={1.7} />
            {t("heroEyebrow")}
          </div>
          <h1 className="max-w-2xl font-serif text-[42px] font-medium leading-[1.05] tracking-[-0.045em] text-ink sm:text-[58px] lg:text-[68px]">
            {t("heroTitle")}
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted sm:mt-5 sm:text-base">
            {t("heroDescription")}
          </p>
        </div>

        <div className="mt-7 flex max-w-[620px] items-center gap-3 rounded-2xl border border-blush/90 bg-surface p-2 pl-4 shadow-[0_8px_24px_rgba(54,37,29,0.05)] focus-within:border-accent/50 sm:mt-8">
          <Search className="shrink-0 text-muted" size={19} strokeWidth={1.7} />
          <input
            ref={searchRef}
            aria-label={t("searchLabel")}
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
            placeholder={t("searchPlaceholder")}
            value={query}
            onChange={(event) => onSearchChange(event.target.value)}
          />
          <span className="hidden rounded-xl bg-canvas px-3 py-2 text-xs text-muted md:block">{t("neighborhood")}</span>
        </div>

        <div className="mt-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mt-8">
          {categories.map((category) => {
            const active = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => onCategoryChange(category)}
                aria-pressed={active}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-medium transition sm:px-5 sm:text-sm ${
                  active
                    ? "border-accent bg-accent text-white shadow-sm"
                    : "border-blush/90 bg-surface/70 text-muted hover:border-accent/50 hover:text-ink"
                }`}
              >
                {translateCategory(locale, category)}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
