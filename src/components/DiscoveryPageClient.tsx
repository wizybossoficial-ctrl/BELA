"use client";

import Link from "next/link";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import BookingDrawer from "@/components/BookingDrawer";
import BookingsDrawer from "@/components/BookingsDrawer";
import BelaLogo from "@/components/BelaLogo";
import HeroSection from "@/components/HeroSection";
import LookbookGrid from "@/components/LookbookGrid";
import MobileNav from "@/components/MobileNav";
import Navbar from "@/components/Navbar";
import StudioCard from "@/components/StudioCard";
import { useLanguage } from "@/components/LanguageProvider";
import {
  CircleDollarSign,
  MapPin,
  MessageCircle,
  Zap,
} from "lucide-react";
import {
  isConfirmedBooking,
  isPortfolioLook,
  isService,
  isStudio,
} from "@/lib/beautyValidation";
import {
  createLocalBooking,
  getLocalDemoCatalogSnapshot,
  readLocalBookings,
  saveLocalBooking,
  subscribeToLocalDemoCatalog,
} from "@/lib/localDemoStore";
import type { CatalogData } from "@/lib/catalog";
import type {
  BookingDraft,
  ConfirmedBooking,
  DiscoveryCategory,
  PortfolioLook,
  Service,
  Studio,
} from "@/types/beauty";
import type { LocalDemoCatalog } from "@/lib/localDemoStore";

interface BookingEntry {
  studio: Studio;
  services: Service[];
  initialService?: Service;
  look?: PortfolioLook;
  key: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isCatalogData(value: unknown): value is CatalogData {
  if (!isRecord(value)) return false;
  const data = value;
  const categoryKeys = [
    "All",
    "Hair & Braids",
    "Nails",
    "Lashes & Brows",
    "Makeup & Skin",
  ];
  return (
    Array.isArray(data.categories) &&
    data.categories.every(
      (category) =>
        typeof category === "string" && categoryKeys.includes(category),
    ) &&
    Array.isArray(data.studios) &&
    data.studios.every(isStudio) &&
    Array.isArray(data.services) &&
    data.services.every(isService) &&
    Array.isArray(data.portfolioLooks) &&
    data.portfolioLooks.every(isPortfolioLook) &&
    typeof data.fallbackMessage === "string"
  );
}

export default function DiscoveryPageClient({
  categories,
  portfolioLooks: initialLooks,
  services: initialServices,
  studios: initialStudios,
  fallbackMessage,
}: CatalogData) {
  const { t } = useLanguage();
  const isStaticExport = process.env.NEXT_PUBLIC_STATIC_EXPORT === "true";
  const [isCatalogLoading, setIsCatalogLoading] = useState(!isStaticExport);
  const initialCatalog = useMemo<LocalDemoCatalog>(
    () => ({
      studios: initialStudios,
      services: initialServices,
      portfolioLooks: initialLooks,
      uploads: [],
    }),
    [initialLooks, initialServices, initialStudios],
  );
  const serverCatalogSnapshot = useMemo(
    () => ({ catalog: initialCatalog, error: "" }),
    [initialCatalog],
  );
  const catalogSnapshot = useSyncExternalStore(
    subscribeToLocalDemoCatalog,
    () => getLocalDemoCatalogSnapshot(initialCatalog, t("localCatalogInvalid")),
    () => serverCatalogSnapshot,
  );
  const [remoteCatalog, setRemoteCatalog] = useState<CatalogData | null>(null);
  const [catalogLoadError, setCatalogLoadError] = useState("");
  const catalog = isStaticExport
    ? catalogSnapshot.catalog
    : remoteCatalog ?? initialCatalog;
  const portfolioLooks = catalog.portfolioLooks;
  const services = catalog.services;
  const studios = catalog.studios;
  const catalogError = isStaticExport
    ? catalogSnapshot.error
    : catalogLoadError;
  const activeFallbackMessage = isStaticExport
    ? fallbackMessage
    : remoteCatalog?.fallbackMessage ?? "";
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<DiscoveryCategory>("All");
  const [bookingEntry, setBookingEntry] = useState<BookingEntry | null>(null);
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const [bookings, setBookings] = useState<ConfirmedBooking[]>([]);
  const [bookingsError, setBookingsError] = useState("");
  const searchRef = useRef<HTMLInputElement>(null);

  const servicesById = useMemo(() => new Map(services.map((service) => [service.id, service])), [services]);
  const studiosById = useMemo(() => new Map(studios.map((studio) => [studio.id, studio])), [studios]);

  useEffect(() => {
    if (isStaticExport) return;
    let active = true;

    async function loadCatalog() {
      try {
        const response = await fetch("/api/catalog", { cache: "no-store" });
        const body: unknown = await response.json();
        if (!response.ok || !isCatalogData(body)) {
          throw new Error(t("invalidResponse"));
        }
        if (active) {
          setRemoteCatalog(body);
          setCatalogLoadError("");
          setIsCatalogLoading(false);
        }
      } catch (error) {
        console.error("Unable to refresh the BELA catalog.", error);
        if (active) {
          setCatalogLoadError(t("catalogFallback"));
          setIsCatalogLoading(false);
        }
      }
    }

    void loadCatalog();
    return () => {
      active = false;
    };
  }, [isStaticExport, t]);

  useEffect(() => {
    let active = true;

    async function loadBookings() {
      try {
        if (isStaticExport) {
          const localBookings = readLocalBookings(t("localBookingsInvalid"));
          if (active) setBookings(localBookings);
          return;
        }

        const response = await fetch("/api/bookings", { cache: "no-store" });
        if (response.status === 401) return;

        const body: unknown = await response.json();
        if (!response.ok) {
          const message =
            typeof body === "object" &&
            body !== null &&
            "error" in body &&
            typeof body.error === "string"
              ? body.error
              : "We couldn't load your bookings.";
          throw new Error(message);
        }
        if (
          typeof body !== "object" ||
          body === null ||
          !("bookings" in body) ||
          !Array.isArray(body.bookings) ||
          !body.bookings.every(isConfirmedBooking)
        ) {
          throw new Error(t("invalidBookingsResponse"));
        }
        if (active) setBookings(body.bookings);
      } catch (error) {
        if (active) {
          setBookingsError(error instanceof Error ? error.message : t("bookingsLoadError"));
        }
      }
    }

    void loadBookings();
    return () => {
      active = false;
    };
  }, [isStaticExport, t]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredLooks = portfolioLooks.filter((look) => {
    const service = servicesById.get(look.serviceId);
    const studio = studiosById.get(look.studioId);
    if (!service || !studio) return false;
    const categoryMatches = activeCategory === "All" || service.category === activeCategory;
    const searchMatches =
      !normalizedQuery ||
      [look.name, service.name, service.category, studio.name, studio.neighborhood, studio.city]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    return categoryMatches && searchMatches;
  });

  const filteredStudios = studios.filter((studio) => {
    const studioServices = studio.serviceIds
      .map((serviceId) => servicesById.get(serviceId))
      .filter((service): service is Service => Boolean(service));
    const categoryMatches =
      activeCategory === "All" ||
      studioServices.some((service) => service.category === activeCategory);
    const searchMatches =
      !normalizedQuery ||
      [
        studio.name,
        studio.specialty,
        studio.neighborhood,
        studio.city,
        ...studioServices.flatMap((service) => [service.name, service.category]),
      ]
        .join(" ")
        .toLocaleLowerCase()
        .includes(normalizedQuery);
    return categoryMatches && searchMatches;
  });

  function getStudioServices(studio: Studio) {
    return studio.serviceIds
      .map((serviceId) => servicesById.get(serviceId))
      .filter((service): service is Service => Boolean(service));
  }

  function onSelectService(studio: Studio, service: Service, look: PortfolioLook) {
    setBookingEntry({
      studio,
      services: getStudioServices(studio),
      initialService: service,
      look,
      key: `${studio.id}:${look.id}`,
    });
  }

  function onSelectStudio(studio: Studio) {
    setBookingEntry({
      studio,
      services: getStudioServices(studio),
      key: `${studio.id}:studio`,
    });
  }

  async function onConfirmBooking(draft: BookingDraft) {
    if (isStaticExport) {
      const savedBooking = createLocalBooking(draft);
      setBookings(saveLocalBooking(savedBooking, t("localBookingsInvalid")));
      setBookingsError("");
      return savedBooking;
    }

    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(draft),
    });
    const body: unknown = await response.json();

    if (!response.ok) {
      if (response.status === 401) throw new Error("AUTH_REQUIRED");
      const message =
        typeof body === "object" &&
        body !== null &&
        "error" in body &&
        typeof body.error === "string"
          ? body.error
          : "We couldn't save your booking. Please try again.";
      throw new Error(message);
    }

    if (
      typeof body !== "object" ||
      body === null ||
      !("booking" in body) ||
      !isConfirmedBooking(body.booking)
    ) {
      throw new Error(t("invalidBookingConfirmation"));
    }

    const savedBooking = body.booking;
    setBookings((current) => [savedBooking, ...current]);
    setBookingsError("");
    return savedBooking;
  }

  return (
    <main className="min-h-screen bg-canvas pb-24 md:pb-12">
      <Navbar bookingCount={bookings.length} onOpenBookings={() => setBookingsOpen(true)} />
      <HeroSection
        activeCategory={activeCategory}
        categories={categories}
        onCategoryChange={setActiveCategory}
        onSearchChange={setQuery}
        query={query}
        searchRef={searchRef}
      />

      <LookbookGrid
        looks={filteredLooks}
        hasStudios={studios.length > 0}
        servicesById={servicesById}
        studiosById={studiosById}
        onSelectService={onSelectService}
      />

      <section id="studios" className="border-t border-blush/60 bg-canvas px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <div className="mb-6 flex items-end justify-between gap-4 sm:mb-8">
            <div>
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{t("artistsEyebrow")}</p>
              <h2 className="font-serif text-[30px] font-medium tracking-[-0.035em] text-ink sm:text-4xl">{t("artistsTitle")}</h2>
            </div>
            <span className="hidden pb-1 text-sm text-muted sm:block">{t("artistsTagline")}</span>
          </div>
          <div className="space-y-4">
            {isCatalogLoading ? (
              <p role="status" className="rounded-2xl border border-blush bg-surface px-5 py-9 text-center text-sm text-muted">
                {t("loadingListings")}
              </p>
            ) : catalogError || activeFallbackMessage ? (
              <p
                role={catalogError ? "alert" : "status"}
                className="rounded-2xl border border-blush bg-surface px-5 py-9 text-center text-sm text-muted"
              >
                {catalogError || t("catalogFallback")}
              </p>
            ) : studios.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-blush bg-surface/60 px-5 py-12 text-center">
                <p className="font-serif text-2xl text-ink">{t("emptyStudiosTitle")}</p>
                <p className="mx-auto mt-2 max-w-xl text-sm text-muted">{t("emptyStudiosMessage")}</p>
                <Link
                  href="/studio"
                  className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-accent px-5 text-xs font-semibold text-white transition hover:bg-accent-hover"
                >
                  {t("listStudio")}
                </Link>
              </div>
            ) : filteredStudios.length ? (
              filteredStudios.map((studio) => (
                <StudioCard
                  key={studio.id}
                  studio={studio}
                  services={getStudioServices(studio)}
                  onSelectStudio={onSelectStudio}
                />
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-blush bg-surface/60 px-5 py-12 text-center">
                <p className="font-serif text-2xl text-ink">{t("artistsEmptyTitle")}</p>
                <p className="mt-2 text-sm text-muted">{t("artistsEmpty")}</p>
              </div>
            )}
          </div>
        </div>
      </section>
      <section className="border-t border-blush/70 bg-surface/50 px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <div className="mx-auto max-w-7xl">
          <h2 className="mb-6 text-center font-serif text-2xl font-medium tracking-tight text-ink sm:text-3xl">
            {t("whyChooseBela")}
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { label: t("benefitFastBooking"), icon: Zap },
              { label: t("benefitBissauStudios"), icon: MapPin },
              { label: t("benefitFcfa"), icon: CircleDollarSign },
              { label: t("benefitWhatsapp"), icon: MessageCircle },
            ].map(({ label, icon: Icon }) => (
              <div
                key={label}
                className="flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border border-blush/80 bg-surface px-3 py-4 text-center transition-all duration-300 hover:border-accent/50 hover:bg-surface-elevated"
              >
                <Icon size={20} className="text-accent" strokeWidth={1.8} />
                <span className="text-xs font-medium text-ink sm:text-sm">{label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <footer className="px-5 py-7 text-center text-xs text-muted sm:px-8">
        <BelaLogo className="inline-block h-7 w-24 align-middle" sizes="96px" />
        <span className="mx-2 text-blush">·</span>
        {t("footerTagline")}
      </footer>
      <MobileNav bookingCount={bookings.length} onOpenBookings={() => setBookingsOpen(true)} />

      {bookingEntry && (
        <BookingDrawer
          key={bookingEntry.key}
          studio={bookingEntry.studio}
          services={bookingEntry.services}
          initialService={bookingEntry.initialService}
          look={bookingEntry.look}
          onClose={() => setBookingEntry(null)}
          onConfirm={onConfirmBooking}
        />
      )}
      {bookingsOpen && (
        <BookingsDrawer bookings={bookings} onClose={() => setBookingsOpen(false)} />
      )}
      {bookingsError && (
        <p role="status" className="fixed bottom-20 left-1/2 z-40 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-blush bg-surface px-4 py-3 text-center text-xs text-muted shadow-lg md:bottom-5">
          {bookingsError}
        </p>
      )}
    </main>
  );
}
