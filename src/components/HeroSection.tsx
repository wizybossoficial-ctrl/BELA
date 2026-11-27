"use client";

import Image from "next/image";
import {
  ArrowRight,
  Brush,
  Eye,
  Hand,
  MapPin,
  MessageCircle,
  Scissors,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { RefObject } from "react";
import type { DiscoveryCategory } from "@/types/beauty";
import { useLanguage } from "@/components/LanguageProvider";
import { formatPrice } from "@/lib/bookingUtils";
import { translateCategory } from "@/lib/i18n";

interface HeroSectionProps {
  activeCategory: DiscoveryCategory;
  categories: DiscoveryCategory[];
  onCategoryChange: (category: DiscoveryCategory) => void;
  onSearchChange: (query: string) => void;
  query: string;
  searchRef: RefObject<HTMLInputElement | null>;
}

const categoryIcons: Record<DiscoveryCategory, LucideIcon> = {
  All: Sparkles,
  "Hair & Braids": Scissors,
  Nails: Hand,
  "Lashes & Brows": Eye,
  "Makeup & Skin": Brush,
};

const featuredImage =
  "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1400&q=90";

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
    <section
      id="discover"
      className="relative isolate overflow-hidden px-5 pb-10 pt-10 sm:px-8 sm:pb-14 sm:pt-14 lg:px-12 lg:pt-16"
    >
      <div className="pointer-events-none absolute -left-48 top-0 -z-10 h-[34rem] w-[34rem] rounded-full bg-[radial-gradient(circle,rgba(255,46,110,0.12),transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute -right-36 top-20 -z-10 h-[38rem] w-[38rem] rounded-full bg-[radial-gradient(circle,rgba(162,32,85,0.16),transparent_68%)] blur-2xl" />

      <div className="mx-auto max-w-7xl">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-surface/80 px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-accent shadow-neon-glow sm:text-[11px]">
              <span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15">
                <Zap size={12} className="animate-glow-pulse fill-accent" />
              </span>
              {t("heroStatus")}
            </div>

            <h1 className="mt-6 max-w-3xl font-serif text-[clamp(2.7rem,7vw,5.75rem)] font-semibold uppercase leading-[0.98] tracking-[-0.055em] text-ink">
              {t("heroHeadlineStart")}{" "}
              <span className="text-accent drop-shadow-[0_0_24px_rgba(255,46,110,0.32)]">
                {t("heroHeadlineAccent")}
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-6 text-muted sm:text-base sm:leading-7">
              {t("heroDescription")}
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="#studios"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-sm font-semibold text-white shadow-[0_0_25px_rgba(255,46,110,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[0_0_34px_rgba(255,46,110,0.58)] focus-visible:outline-offset-4"
              >
                {t("heroPrimaryCta")} <ArrowRight size={16} />
              </a>
              <a
                href="#lookbook"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-blush bg-surface/70 px-6 text-sm font-semibold text-ink transition-all duration-300 hover:-translate-y-0.5 hover:border-accent/60 hover:bg-surface-elevated"
              >
                {t("heroSecondaryCta")} <ArrowRight size={15} />
              </a>
            </div>

            <div className="mt-8 grid grid-cols-2 gap-3 border-t border-blush/80 pt-5 sm:grid-cols-4">
              <div className="flex items-center gap-2.5">
                <Star size={16} className="shrink-0 fill-accent text-accent" />
                <div>
                  <p className="text-sm font-semibold text-ink">4.9</p>
                  <p className="text-[10px] text-muted">{t("heroRating")}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <MapPin size={16} className="shrink-0 text-accent" />
                <p className="text-xs font-medium text-ink">{t("heroBissau")}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageCircle size={16} className="shrink-0 text-accent" />
                <p className="text-xs font-medium text-ink">{t("heroWhatsAppDirect")}</p>
              </div>
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={16} className="shrink-0 text-accent" />
                <p className="text-xs font-medium text-ink">{t("heroVerified")}</p>
              </div>
            </div>

            <div className="mt-7 flex max-w-[620px] items-center gap-3 rounded-2xl border border-blush/90 bg-surface/80 p-2 pl-4 shadow-[0_12px_42px_rgba(0,0,0,0.28)] transition-all duration-300 focus-within:border-accent/60 focus-within:shadow-[0_0_26px_rgba(255,46,110,0.12)]">
              <Search className="shrink-0 text-muted" size={19} strokeWidth={1.7} />
              <input
                ref={searchRef}
                aria-label={t("searchLabel")}
                className="h-10 min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-muted/70"
                placeholder={t("searchPlaceholder")}
                value={query}
                onChange={(event) => onSearchChange(event.target.value)}
              />
              <span className="hidden rounded-xl border border-blush/80 bg-canvas px-3 py-2 text-xs text-muted md:block">
                {t("neighborhood")}
              </span>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[560px] lg:ml-auto">
            <div className="pointer-events-none absolute -inset-8 rounded-[3rem] bg-[radial-gradient(ellipse_at_center,rgba(255,46,110,0.28),rgba(121,23,61,0.12)_42%,transparent_72%)] blur-2xl" />
            <div className="relative rounded-[2rem] border border-accent/25 bg-surface/70 p-2.5 shadow-[0_30px_90px_rgba(0,0,0,0.55),0_0_45px_-15px_rgba(255,46,110,0.42)] backdrop-blur-xl sm:rounded-[2.5rem] sm:p-3">
              <div className="relative aspect-[4/4.5] overflow-hidden rounded-[1.5rem] bg-surface-elevated sm:rounded-[2rem]">
                <Image
                  src={featuredImage}
                  alt={t("heroImageAlt")}
                  fill
                  sizes="(max-width: 1024px) 90vw, 42vw"
                  className="object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09070A]/90 via-[#09070A]/10 to-transparent" />
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_55%_20%,rgba(255,46,110,0.18),transparent_52%)]" />
                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-[#100B12]/70 px-3 py-2 text-[10px] font-medium text-white backdrop-blur-xl sm:left-6 sm:top-6">
                  <span className="h-2 w-2 rounded-full bg-accent animate-glow-pulse" />
                  {t("heroWhatsAppBadge")}
                </div>
                <div className="absolute inset-x-5 bottom-5 flex items-end justify-between gap-3 sm:inset-x-7 sm:bottom-7">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/70">
                      {t("heroBissau")}
                    </p>
                    <p className="mt-1 font-serif text-2xl font-medium text-white sm:text-3xl">
                      Atelier Djumbai
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/15 bg-[#100B12]/70 px-3.5 py-2.5 text-right shadow-[0_0_25px_rgba(255,46,110,0.22)] backdrop-blur-xl sm:px-4">
                    <p className="text-[9px] font-medium uppercase tracking-[0.12em] text-white/65">
                      {t("from")}
                    </p>
                    <p className="mt-0.5 whitespace-nowrap text-sm font-semibold text-white sm:text-base">
                      {formatPrice(3500)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-3 hidden items-center gap-2.5 rounded-2xl border border-blush/80 bg-surface/90 px-4 py-3 shadow-[0_18px_48px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:flex lg:-left-10">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-accent/15 text-accent">
                <Sparkles size={17} />
              </span>
              <div>
                <p className="text-xs font-semibold text-ink">{t("heroVerified")}</p>
                <p className="text-[10px] text-muted">{t("heroWhatsAppBadge")}</p>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-blush/70 pt-6 sm:mt-16">
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
              {t("category")}
            </p>
            <span className="text-[10px] text-muted">{t("heroBissau")}</span>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
            {categories.map((category) => {
              const active = activeCategory === category;
              const Icon = categoryIcons[category];
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onCategoryChange(category)}
                  aria-pressed={active}
                  className={`group flex min-h-14 items-center gap-3 rounded-2xl border px-3.5 py-3 text-left text-xs font-medium transition-all duration-300 hover:-translate-y-0.5 sm:px-4 sm:text-sm ${
                    active
                      ? "border-accent/80 bg-accent/15 text-ink shadow-[0_0_20px_rgba(255,46,110,0.25)]"
                      : "border-blush/90 bg-surface/80 text-muted hover:border-accent/50 hover:bg-surface-elevated hover:text-ink"
                  }`}
                >
                  <span
                    className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl transition-colors ${
                      active
                        ? "bg-accent text-white"
                        : "bg-canvas text-accent group-hover:bg-accent/15"
                    }`}
                  >
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                  <span className="leading-tight">{translateCategory(locale, category)}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
