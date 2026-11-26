import Link from "next/link";
import { Bookmark, CalendarDays, Compass, UserRound } from "lucide-react";
import { useLanguage } from "@/components/LanguageProvider";

interface MobileNavProps {
  bookingCount: number;
  onOpenBookings: () => void;
}

export default function MobileNav({ bookingCount, onOpenBookings }: MobileNavProps) {
  const { t } = useLanguage();
  const items = [
    { label: t("explore"), icon: Compass, href: "#discover", active: true },
    { label: t("lookbook"), icon: Bookmark, href: "#lookbook", active: false },
    { label: t("bookings"), icon: CalendarDays, href: null, active: false },
    { label: t("profile"), icon: UserRound, href: "/auth", active: false },
  ];

  return (
    <nav aria-label={t("mobileNavigation")} className="fixed inset-x-0 bottom-0 z-30 border-t border-blush/70 bg-surface/95 px-3 pb-[env(safe-area-inset-bottom)] pt-2 backdrop-blur-lg md:hidden">
      <div className="mx-auto flex max-w-lg items-center justify-around">
        {items.map(({ label, icon: Icon, href, active }) => {
          const content = (
            <>
              <span className="relative">
                <Icon size={20} strokeWidth={active ? 2 : 1.7} />
                {label === t("bookings") && bookingCount > 0 && (
                  <span className="absolute -right-2 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 text-[9px] font-semibold text-white">
                    {bookingCount}
                  </span>
                )}
              </span>
              {label}
            </>
          );
          const className = `flex min-w-16 flex-col items-center gap-1 py-1 text-[10px] font-medium ${active ? "text-accent" : "text-muted"}`;
          return href?.startsWith("/") ? (
            <Link key={label} href={href} className={className}>{content}</Link>
          ) : href ? (
            <a key={label} href={href} className={className}>{content}</a>
          ) : (
            <button key={label} type="button" onClick={onOpenBookings} className={className}>{content}</button>
          );
        })}
      </div>
    </nav>
  );
}
