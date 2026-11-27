import Link from "next/link";
import { ArrowUpRight, CalendarDays, Search, Sparkles } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface NavbarProps {
  bookingCount: number;
  onOpenBookings: () => void;
}

export default function Navbar({ bookingCount, onOpenBookings }: NavbarProps) {
  const { locale, setLocale, t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-blush/70 bg-canvas/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-12">
        <a href="#" aria-label={`BELA — ${t("tagline")}`} className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl border border-accent/35 bg-accent/10 text-accent shadow-neon-glow">
            <Sparkles size={18} strokeWidth={1.7} />
          </span>
          <span className="font-serif text-[25px] font-semibold leading-none tracking-[0.12em] text-ink">
            BELA
          </span>
        </a>
        <div className="flex items-center gap-2 sm:gap-4">
          <div
            aria-label={t("language")}
            className="flex items-center rounded-full border border-blush bg-surface p-0.5"
          >
            {(["pt", "en", "fr"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={locale === option}
                aria-label={option.toUpperCase()}
                onClick={() => setLocale(option)}
                className={`rounded-full px-2 py-1.5 text-[10px] font-semibold transition sm:px-2.5 ${
                  locale === option ? "bg-accent text-white" : "text-muted hover:text-ink"
                }`}
              >
                {option.toUpperCase()}
              </button>
            ))}
          </div>
          <a
            href="#discover"
            className="flex h-10 items-center gap-2 rounded-full border border-blush/80 bg-surface/80 px-4 text-sm font-medium text-ink transition-all duration-300 hover:border-accent/50 hover:bg-surface-elevated hover:text-accent"
          >
            <Search size={15} strokeWidth={1.8} />
            <span className="hidden sm:inline">{t("searchTrigger")}</span>
            <span className="sm:hidden">{t("searchShort")}</span>
          </a>
          <button
            type="button"
            onClick={onOpenBookings}
            className="relative flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-muted transition-all duration-300 hover:bg-surface hover:text-ink sm:px-3"
          >
            <CalendarDays size={16} strokeWidth={1.8} />
            <span className="hidden sm:inline">{t("bookings")}</span>
            {bookingCount > 0 && (
              <span className="grid min-h-5 min-w-5 animate-glow-pulse place-items-center rounded-full bg-accent px-1 text-[10px] font-semibold text-white shadow-[0_0_14px_rgba(255,46,110,0.6)]">
                {bookingCount}
              </span>
            )}
          </button>
          <Link href="/auth" className="hidden rounded-full px-2 py-2 text-sm font-medium text-muted transition hover:text-ink sm:block">{t("signIn")}</Link>
          <Link href="/studio" className="hidden items-center gap-1.5 px-2 py-2 text-sm font-medium text-muted transition hover:text-ink sm:flex">
            {t("forStylists")} <ArrowUpRight size={14} />
          </Link>
        </div>
      </nav>
    </header>
  );
}
