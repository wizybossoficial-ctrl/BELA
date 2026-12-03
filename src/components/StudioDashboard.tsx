"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Check,
  ImagePlus,
  LogOut,
  Plus,
  Scissors,
  Upload,
} from "lucide-react";
import {
  formatBookingDate,
  formatDuration,
  formatPrice,
  getStylistWhatsAppUrl,
  isValidGuineaBissauPhone,
  normalizeGuineaBissauPhone,
} from "@/lib/bookingUtils";
import { isConfirmedBooking, isValidPrice } from "@/lib/beautyValidation";
import {
  readLocalBookings,
  readLocalDemoCatalog,
  saveLocalDemoCatalog,
  type LocalDemoUpload,
} from "@/lib/localDemoStore";
import { useLanguage } from "@/components/LanguageProvider";
import { interpolate, translateCategory, translateServiceMode } from "@/lib/i18n";
import { categories } from "@/data/categories";
import type {
  ConfirmedBooking,
  PortfolioLook,
  Service,
  ServiceCategory,
  Studio,
  StudioServiceMode,
} from "@/types/beauty";

type StudioUpload = LocalDemoUpload;

interface StudioProfile extends Studio {
  coverImageUploadId: string | null;
}

interface StudioDashboardProps {
  userName: string;
  staticMode?: boolean;
}

interface AddonDraft {
  name: string;
  price: string;
  durationMinutes: string;
}

const serviceCategories = categories.filter(
  (category): category is ServiceCategory => category !== "All",
);
const serviceModes: StudioServiceMode[] = ["In-Salon", "At-Home Available", "Both"];
const dashboardTabs = [
  { id: "profile", label: "tabProfile" },
  { id: "services", label: "tabServices" },
  { id: "lookbook", label: "tabLookbook" },
  { id: "bookings", label: "tabBookings" },
] as const;

type DashboardTab = (typeof dashboardTabs)[number]["id"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getResponseError(value: unknown, fallback: string) {
  if (isRecord(value) && typeof value.error === "string") return value.error;
  return fallback;
}

function isStudioUpload(value: unknown): value is StudioUpload {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.contentType === "string" &&
    typeof value.sizeBytes === "number" &&
    typeof value.createdAt === "string" &&
    typeof value.url === "string"
  );
}

function isService(value: unknown): value is Service {
  if (!isRecord(value) || !Array.isArray(value.addons)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.studioId === "string" &&
    typeof value.name === "string" &&
    typeof value.category === "string" &&
    serviceCategories.includes(value.category as ServiceCategory) &&
    isValidPrice(value.basePrice) &&
    typeof value.baseDurationMinutes === "number" &&
    typeof value.prepNote === "string" &&
    typeof value.imageUrl === "string" &&
    value.addons.every(
      (addon) =>
        isRecord(addon) &&
        typeof addon.id === "string" &&
        typeof addon.name === "string" &&
        isValidPrice(addon.additionalPrice) &&
        typeof addon.additionalDurationMinutes === "number",
    )
  );
}

function isStudioProfile(value: unknown): value is StudioProfile {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.specialty === "string" &&
    typeof value.neighborhood === "string" &&
    typeof value.city === "string" &&
    typeof value.rating === "number" &&
    typeof value.reviewCount === "number" &&
    (value.badge === "In-Salon" ||
      value.badge === "At-Home Available" ||
      value.badge === "Both") &&
    typeof value.coverImageUrl === "string" &&
    typeof value.description === "string" &&
    Array.isArray(value.serviceIds) &&
    typeof value.coverImageUploadId !== "undefined" &&
    (value.coverImageUploadId === null || typeof value.coverImageUploadId === "string")
  );
}

async function readJson(response: Response, fallback: string) {
  let value: unknown;
  try {
    value = await response.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error(fallback);
    }
    throw error;
  }
  if (!response.ok) {
    throw new Error(getResponseError(value, fallback));
  }
  if (!isRecord(value)) throw new Error(fallback);
  return value;
}

function createEmptyProfile() {
  return {
    name: "",
    tagline: "",
    neighborhood: "",
    serviceMode: "In-Salon" as StudioServiceMode,
    whatsappNumber: "",
    coverImageUploadId: "",
  };
}

function createEmptyService() {
  return {
    name: "",
    category: serviceCategories[0],
    price: "",
    durationMinutes: "",
    prepNote: "",
  };
}

function createEmptyAddons(): AddonDraft[] {
  return [
    { name: "", price: "", durationMinutes: "" },
    { name: "", price: "", durationMinutes: "" },
  ];
}

function readFileAsDataUrl(file: File, errorMessage: string) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(errorMessage));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(errorMessage));
        return;
      }
      resolve(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function createLocalId(prefix: string) {
  return `${prefix}-${crypto.randomUUID()}`;
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block text-xs font-medium text-muted">
      {label}
      {children}
    </label>
  );
}

const inputClass =
  "mt-1.5 h-11 w-full rounded-xl border border-blush bg-surface-elevated px-3 text-sm text-ink outline-none transition-all duration-300 focus:border-accent focus:shadow-[0_0_16px_rgba(255,46,110,0.12)]";

export default function StudioDashboard({
  userName,
  staticMode = false,
}: StudioDashboardProps) {
  const { locale, t } = useLanguage();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<DashboardTab>("profile");
  const [profile, setProfile] = useState<StudioProfile | null>(null);
  const [profileForm, setProfileForm] = useState(createEmptyProfile);
  const [services, setServices] = useState<Service[]>([]);
  const [uploads, setUploads] = useState<StudioUpload[]>([]);
  const [bookings, setBookings] = useState<ConfirmedBooking[]>([]);
  const [serviceForm, setServiceForm] = useState(createEmptyService);
  const [addonDrafts, setAddonDrafts] = useState(createEmptyAddons);
  const [lookTitle, setLookTitle] = useState("");
  const [lookServiceId, setLookServiceId] = useState("");
  const [lookUploadId, setLookUploadId] = useState("");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      try {
        if (staticMode) {
          const localCatalog = readLocalDemoCatalog(t("localCatalogInvalid"));
          const loadedProfile = localCatalog.studios[0] ?? null;
          const localBookings = readLocalBookings(t("localBookingsInvalid"));
          if (!active) return;

          if (loadedProfile) {
            const coverImageUploadId =
              "coverImageUploadId" in loadedProfile &&
              (typeof loadedProfile.coverImageUploadId === "string" ||
                loadedProfile.coverImageUploadId === null)
                ? loadedProfile.coverImageUploadId
                : null;
            const studioProfile: StudioProfile = {
              ...loadedProfile,
              coverImageUploadId,
            };
            setProfile(studioProfile);
            setProfileForm({
              name: studioProfile.name,
              tagline: studioProfile.specialty,
              neighborhood: studioProfile.neighborhood,
              serviceMode: studioProfile.badge,
              whatsappNumber: studioProfile.whatsappNumber ?? "",
              coverImageUploadId: studioProfile.coverImageUploadId ?? "",
            });
          }
          setServices(
            localCatalog.services.filter(
              (service) => !loadedProfile || service.studioId === loadedProfile.id,
            ),
          );
          setUploads(localCatalog.uploads);
          setBookings(
            loadedProfile
              ? localBookings.filter(
                  (booking) => booking.studio.id === loadedProfile.id,
                )
              : [],
          );
          return;
        }

        const [profileResponse, serviceResponse, uploadResponse, bookingResponse] =
          await Promise.all([
            fetch("/api/studio/profile", { cache: "no-store" }),
            fetch("/api/studio/services", { cache: "no-store" }),
            fetch("/api/uploads", { cache: "no-store" }),
            fetch("/api/studio/bookings", { cache: "no-store" }),
          ]);
        if ([profileResponse, serviceResponse, uploadResponse, bookingResponse].some((response) => response.status === 401)) {
          router.replace("/auth?redirectTo=%2Fstudio");
          return;
        }

        const [profileBody, serviceBody, uploadBody, bookingBody] = await Promise.all([
          readJson(profileResponse, t("genericRequestError")),
          readJson(serviceResponse, t("genericRequestError")),
          readJson(uploadResponse, t("genericRequestError")),
          readJson(bookingResponse, t("genericRequestError")),
        ]);
        const loadedProfile = profileBody.profile;
        if (loadedProfile !== null && !isStudioProfile(loadedProfile)) {
          throw new Error(t("profileReadError"));
        }
        if (
          !Array.isArray(serviceBody.services) ||
          !serviceBody.services.every(isService) ||
          !Array.isArray(uploadBody.uploads) ||
          !uploadBody.uploads.every(isStudioUpload) ||
          !Array.isArray(bookingBody.bookings) ||
          !bookingBody.bookings.every(isConfirmedBooking)
        ) {
          throw new Error(t("dashboardDataInvalid"));
        }

        if (!active) return;
        if (loadedProfile) {
          setProfile(loadedProfile);
          setProfileForm({
            name: loadedProfile.name,
            tagline: loadedProfile.specialty,
            neighborhood: loadedProfile.neighborhood,
            serviceMode: loadedProfile.badge,
            whatsappNumber: loadedProfile.whatsappNumber ?? "",
            coverImageUploadId: loadedProfile.coverImageUploadId ?? "",
          });
        }
        setServices(serviceBody.services);
        setUploads(uploadBody.uploads);
        setBookings(bookingBody.bookings);
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : t("dashboardLoadError"));
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }

    void loadDashboard();
    return () => {
      active = false;
    };
  }, [router, staticMode, t]);

  async function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!selectedFile) {
      setErrorMessage(t("chooseImageBeforeUpload"));
      return;
    }

    setErrorMessage("");
    setSuccessMessage("");
    setIsUploading(true);
    const formData = new FormData();
    formData.set("file", selectedFile);

    try {
      if (staticMode) {
        if (selectedFile.size > 2_000_000) {
          throw new Error(t("demoImageTooLarge"));
        }
        if (
          !["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)
        ) {
          throw new Error(t("invalidUpload"));
        }
        const upload: StudioUpload = {
          id: createLocalId("upload"),
          name: selectedFile.name,
          contentType: selectedFile.type,
          sizeBytes: selectedFile.size,
          createdAt: new Date().toISOString(),
          url: await readFileAsDataUrl(selectedFile, t("demoImageReadError")),
        };
        const catalog = readLocalDemoCatalog(t("localCatalogInvalid"));
        saveLocalDemoCatalog({
          ...catalog,
          uploads: [upload, ...catalog.uploads],
        });
        setUploads((current) => [upload, ...current]);
        setSelectedFile(null);
        form.reset();
        setSuccessMessage(t("saveImageSuccess"));
        return;
      }

      const response = await fetch("/api/uploads", { method: "POST", body: formData });
      const body = await readJson(response, t("genericRequestError"));
      if (!isStudioUpload(body.upload)) throw new Error(t("invalidUpload"));

      const upload = body.upload;
      setUploads((current) => [upload, ...current]);
      setSelectedFile(null);
      form.reset();
      setSuccessMessage(t("saveImageSuccess"));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t("uploadError"));
    } finally {
      setIsUploading(false);
    }
  }

  async function handleProfileSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);
    if (
      profileForm.whatsappNumber.trim() &&
      !isValidGuineaBissauPhone(profileForm.whatsappNumber)
    ) {
      setErrorMessage(t("invalidGuineaBissauPhone"));
      setIsSaving(false);
      return;
    }
    const whatsappNumber = normalizeGuineaBissauPhone(profileForm.whatsappNumber);
    try {
      if (staticMode) {
        const catalog = readLocalDemoCatalog(t("localCatalogInvalid"));
        const studioId = profile?.id ?? createLocalId("studio");
        const selectedUpload = uploads.find(
          (upload) => upload.id === profileForm.coverImageUploadId,
        );
        const studioServices = catalog.services.filter(
          (service) => service.studioId === studioId,
        );
        const savedProfile: StudioProfile = {
          id: studioId,
          ownerUserId: "github-pages-demo",
          name: profileForm.name.trim(),
          specialty: profileForm.tagline.trim() || profileForm.name.trim(),
          neighborhood: profileForm.neighborhood.trim(),
          city: profile?.city ?? "Bissau, Guiné-Bissau",
          rating: profile?.rating ?? 0,
          reviewCount: profile?.reviewCount ?? 0,
          badge: profileForm.serviceMode,
          serviceMode: profileForm.serviceMode,
          coverImageUrl:
            selectedUpload?.url ??
            profile?.coverImageUrl ??
            "",
          description:
            profile?.description ||
            profileForm.tagline.trim() ||
            profileForm.name.trim(),
          serviceIds: studioServices.map((service) => service.id),
          whatsappNumber: whatsappNumber || undefined,
          coverImageUploadId: selectedUpload?.id ?? profile?.coverImageUploadId ?? null,
        };
        saveLocalDemoCatalog({
          ...catalog,
          studios: [savedProfile],
        });
        setProfile(savedProfile);
        setSuccessMessage(t("saveProfileSuccess"));
        return;
      }

      const response = await fetch("/api/studio/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...profileForm, whatsappNumber }),
      });
      const body = await readJson(response, t("genericRequestError"));
      const savedProfile = body.profile;
      if (!isStudioProfile(savedProfile)) throw new Error(t("savedProfileInvalid"));

      setProfile(savedProfile);
      setProfileForm((current) => ({
        ...current,
        coverImageUploadId: savedProfile.coverImageUploadId ?? "",
      }));
      setSuccessMessage(t("saveProfileSuccess"));
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t("profileSaveError"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleServiceSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);
    const addons = addonDrafts
      .filter((addon) => addon.name.trim())
      .map((addon) => ({
        name: addon.name.trim(),
        price: Number(addon.price || "0"),
        durationMinutes: Number(addon.durationMinutes || "0"),
      }));
    const basePrice = Number(serviceForm.price);
    if (!isValidPrice(basePrice) || addons.some((addon) => !isValidPrice(addon.price))) {
      setErrorMessage(t("invalidPrice"));
      setIsSaving(false);
      return;
    }

    try {
      if (staticMode) {
        if (!profile) throw new Error(t("saveProfileFirst"));
        const catalog = readLocalDemoCatalog(t("localCatalogInvalid"));
        const serviceId = createLocalId("service");
        const savedService: Service = {
          id: serviceId,
          studioId: profile.id,
          name: serviceForm.name.trim(),
          category: serviceForm.category,
          basePrice,
          baseDurationMinutes: Number(serviceForm.durationMinutes),
          prepNote: serviceForm.prepNote.trim(),
          imageUrl: profile.coverImageUrl,
          description: "",
          addons: addons.map((addon) => ({
            id: createLocalId("addon"),
            name: addon.name,
            additionalPrice: addon.price,
            additionalDurationMinutes: addon.durationMinutes,
          })),
        };
        const savedProfile = {
          ...profile,
          serviceIds: [serviceId, ...profile.serviceIds],
        };
        const nextServices = [savedService, ...catalog.services];
        saveLocalDemoCatalog({
          ...catalog,
          studios: [savedProfile],
          services: nextServices,
        });
        setProfile(savedProfile);
        setServices((current) => [savedService, ...current]);
        setServiceForm(createEmptyService());
        setAddonDrafts(createEmptyAddons());
        setSuccessMessage(t("saveServiceSuccess"));
        return;
      }

      const response = await fetch("/api/studio/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...serviceForm,
          price: basePrice,
          durationMinutes: Number(serviceForm.durationMinutes),
          addons,
        }),
      });
      const body = await readJson(response, t("genericRequestError"));
      const savedService = body.service;
      if (!isService(savedService)) throw new Error(t("savedServiceInvalid"));

      setServices((current) => [savedService, ...current]);
      setServiceForm(createEmptyService());
      setAddonDrafts(createEmptyAddons());
      setSuccessMessage(t("saveServiceSuccess"));
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t("serviceSaveError"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleLookPublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);
    try {
      if (staticMode) {
        if (!profile) throw new Error(t("saveProfileFirst"));
        const catalog = readLocalDemoCatalog(t("localCatalogInvalid"));
        const service = catalog.services.find(
          (item) => item.id === lookServiceId && item.studioId === profile.id,
        );
        const upload = catalog.uploads.find((item) => item.id === lookUploadId);
        if (!service || !upload) throw new Error(t("dashboardDataInvalid"));
        const look: PortfolioLook = {
          id: createLocalId("look"),
          studioId: profile.id,
          serviceId: service.id,
          name: lookTitle.trim(),
          category: service.category,
          imageUrl: upload.url,
          uploadId: upload.id,
        };
        saveLocalDemoCatalog({
          ...catalog,
          portfolioLooks: [look, ...catalog.portfolioLooks],
        });
        setLookTitle("");
        setLookUploadId("");
        setSuccessMessage(t("publishLookSuccess"));
        return;
      }

      const response = await fetch("/api/studio/looks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: lookTitle,
          serviceId: lookServiceId,
          uploadId: lookUploadId,
        }),
      });
      await readJson(response, t("genericRequestError"));
      setLookTitle("");
      setLookUploadId("");
      setSuccessMessage(t("publishLookSuccess"));
      router.refresh();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : t("publishLookError"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleSignOut() {
    if (staticMode) {
      router.replace("/");
      return;
    }

    const { authClient } = await import("@/lib/auth/client");
    const result = await authClient.signOut();
    if (result.error) {
      setErrorMessage(result.error.message ?? t("signOutError"));
      return;
    }
    router.replace("/auth");
    router.refresh();
  }

  function updateAddon(index: number, field: keyof AddonDraft, value: string) {
    setAddonDrafts((current) =>
      current.map((addon, itemIndex) =>
        itemIndex === index ? { ...addon, [field]: value } : addon,
      ),
    );
  }

  return (
    <main className="min-h-screen bg-canvas px-5 py-7 sm:px-8 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted transition hover:text-ink">
            <ArrowLeft size={15} /> {t("backToBela")}
          </Link>
          <button type="button" onClick={handleSignOut} className="inline-flex items-center gap-2 rounded-full border border-blush bg-surface px-3.5 py-2 text-xs font-medium text-muted transition hover:text-ink">
            <LogOut size={14} /> {t("signOut")}
          </button>
        </header>

        <div className="mt-9">
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-accent">{t("stylistWorkspace")}</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="font-serif text-4xl tracking-tight text-ink sm:text-5xl">
                {staticMode
                  ? t("workspaceWelcome")
                  : interpolate(t("welcomeToDashboard"), { name: userName })}
              </h1>
              <p className="mt-2 text-sm text-muted">
                {staticMode ? `${t("demoMode")} · ` : ""}
                {t("workspaceDescription")}
              </p>
            </div>
            {profile && (
              <span className="rounded-full border border-blush bg-surface px-3 py-1.5 text-xs font-medium text-muted">
                {profile.name}
              </span>
            )}
          </div>
        </div>

        <nav aria-label={t("stylistWorkspace")} className="mt-7 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {dashboardTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveTab(tab.id);
                setErrorMessage("");
                setSuccessMessage("");
              }}
              aria-current={activeTab === tab.id ? "page" : undefined}
              className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "border-accent bg-accent text-white"
                  : "border-blush bg-surface text-muted hover:border-accent/50 hover:text-ink"
              }`}
            >
              {t(tab.label)}
            </button>
          ))}
        </nav>

        {errorMessage && (
          <p role="alert" className="mt-5 rounded-xl border border-rose-400/25 bg-rose-950/60 px-4 py-3 text-xs leading-5 text-rose-200">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p role="status" className="mt-5 flex items-center gap-2 rounded-xl bg-blush/40 px-4 py-3 text-xs leading-5 text-muted">
            <Check size={14} className="shrink-0 text-accent" /> {successMessage}
          </p>
        )}
        {isLoading ? (
          <p className="mt-6 rounded-2xl border border-blush bg-surface px-5 py-12 text-center text-sm text-muted">
            {t("preparingWorkspace")}
          </p>
        ) : (
          <div className="mt-5">
            {activeTab === "profile" && (
              <div className="grid gap-5 lg:grid-cols-[1fr_0.82fr]">
                <section className="rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("publicPresence")}</p>
                  <h2 className="mt-1 font-serif text-3xl text-ink">{t("studioProfile")}</h2>
                  <form onSubmit={handleProfileSave} className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label={t("studioName")}>
                      <input required minLength={2} maxLength={100} value={profileForm.name} onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))} className={inputClass} />
                    </Field>
                    <Field label={t("specialtyTagline")}>
                      <input maxLength={160} value={profileForm.tagline} onChange={(event) => setProfileForm((current) => ({ ...current, tagline: event.target.value }))} placeholder={t("taglinePlaceholder")} className={inputClass} />
                    </Field>
                    <Field label={t("neighborhoodField")}>
                      <input required minLength={2} maxLength={100} value={profileForm.neighborhood} onChange={(event) => setProfileForm((current) => ({ ...current, neighborhood: event.target.value }))} className={inputClass} />
                    </Field>
                    <Field label={t("serviceMode")}>
                      <select value={profileForm.serviceMode} onChange={(event) => setProfileForm((current) => ({ ...current, serviceMode: event.target.value as StudioServiceMode }))} className={inputClass}>
                        {serviceModes.map((mode) => <option key={mode} value={mode}>{translateServiceMode(locale, mode)}</option>)}
                      </select>
                    </Field>
                    <Field label={t("whatsappNumber")}>
                      <div className="flex h-11 overflow-hidden rounded-xl border border-blush focus-within:border-accent">
                        <span className="flex items-center border-r border-blush px-3 text-sm font-medium text-muted">+245</span>
                        <input type="tel" inputMode="tel" autoComplete="tel-national" maxLength={32} value={profileForm.whatsappNumber} onChange={(event) => setProfileForm((current) => ({ ...current, whatsappNumber: event.target.value }))} onBlur={() => {
                          if (isValidGuineaBissauPhone(profileForm.whatsappNumber)) {
                            setProfileForm((current) => ({
                              ...current,
                              whatsappNumber: normalizeGuineaBissauPhone(current.whatsappNumber),
                            }));
                          }
                        }} placeholder="966000000" className="min-w-0 flex-1 bg-transparent px-3 text-sm text-ink outline-none placeholder:text-muted/60" />
                      </div>
                      <span className="mt-1 block text-[10px] font-normal text-muted">{t("phoneCountryCodeHint")}</span>
                    </Field>
                    <Field label={t("coverImage")}>
                      <select value={profileForm.coverImageUploadId} onChange={(event) => setProfileForm((current) => ({ ...current, coverImageUploadId: event.target.value }))} className={inputClass}>
                        <option value="">{t("keepCurrentCover")}</option>
                        {uploads.map((upload) => <option key={upload.id} value={upload.id}>{upload.name}</option>)}
                      </select>
                    </Field>
                    <button type="submit" disabled={isSaving} className="mt-1 h-11 rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)] disabled:opacity-50 sm:col-span-2">
                      {isSaving ? t("savingProfile") : profile ? t("saveStudioProfile") : t("createStudioProfile")}
                    </button>
                  </form>
                </section>

                <section className="rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-7">
                  <div className="flex items-center gap-2 text-accent"><ImagePlus size={17} /><p className="text-[10px] font-semibold uppercase tracking-[0.16em]">{t("privateImageLibrary")}</p></div>
                  <h2 className="mt-1 font-serif text-3xl text-ink">{t("uploadPhoto")}</h2>
                  <p className="mt-2 text-xs leading-5 text-muted">{t("uploadPhotoDescription")}</p>
                  <form onSubmit={handleUpload} className="mt-5 rounded-2xl border border-dashed border-blush bg-canvas/60 p-4">
                    <label className="flex cursor-pointer flex-col items-center gap-2 py-3 text-center">
                      <span className="block text-sm font-semibold text-ink">{selectedFile ? selectedFile.name : t("chooseImage")}</span>
                      <span className="block text-xs text-muted">{staticMode ? t("demoImageFormats") : t("imageFormats")}</span>
                      <input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(event) => {
                        setSelectedFile(event.target.files?.[0] ?? null);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }} />
                    </label>
                    <button type="submit" disabled={!selectedFile || isUploading} className="mx-auto mt-3 flex h-10 items-center gap-2 rounded-full bg-accent px-5 text-xs font-semibold text-white transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_20px_rgba(255,46,110,0.35)] disabled:opacity-45">
                      <Upload size={14} /> {isUploading ? t("uploading") : t("uploadPrivately")}
                    </button>
                  </form>
                  <div className="mt-4 flex items-center justify-between text-xs text-muted">
                    <span>{uploads.length} {t("savedImages")} {uploads.length === 1 ? t("imageSingular") : t("imagePlural")}</span>
                    <span>{t("onlyYouCanAccess")}</span>
                  </div>
                  {uploads.length > 0 && (
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {uploads.slice(0, 3).map((upload) => (
                        <div key={upload.id} title={upload.name} role="img" aria-label={upload.name} className="aspect-square rounded-xl bg-canvas bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(upload.url)})` }} />
                      ))}
                    </div>
                  )}
                  {profile && (
                    <div className="mt-5 overflow-hidden rounded-2xl border border-blush">
                      <div
                        role={profile.coverImageUrl ? "img" : undefined}
                        aria-label={profile.coverImageUrl ? `${profile.name} cover` : undefined}
                        className="aspect-[16/7] bg-canvas bg-cover bg-center"
                        style={profile.coverImageUrl ? { backgroundImage: `url(${JSON.stringify(profile.coverImageUrl)})` } : undefined}
                      />
                      <p className="px-3 py-2 text-xs font-medium text-ink">{profile.name} · {profile.neighborhood}</p>
                    </div>
                  )}
                </section>
              </div>
            )}

            {activeTab === "services" && (
              <div className="grid gap-5 lg:grid-cols-[1fr_0.9fr]">
                <section className="rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-7">
                  <div className="flex items-center gap-2 text-accent"><Scissors size={17} /><p className="text-[10px] font-semibold uppercase tracking-[0.16em]">{t("menu")}</p></div>
                  <h2 className="mt-1 font-serif text-3xl text-ink">{t("servicesAndAddons")}</h2>
                  {services.length ? (
                    <div className="mt-5 space-y-3">
                      {services.map((service) => (
                        <article key={service.id} className="rounded-2xl border border-blush/75 bg-canvas/45 p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-accent">{translateCategory(locale, service.category)}</p>
                              <h3 className="mt-1 font-serif text-xl text-ink">{service.name}</h3>
                            </div>
                            <span className="rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink">{formatPrice(service.basePrice)} · {formatDuration(service.baseDurationMinutes, locale)}</span>
                          </div>
                          <p className="mt-2 text-xs leading-5 text-muted">{service.prepNote}</p>
                          {service.addons.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-2">
                              {service.addons.map((addon) => (
                                <span key={addon.id} className="rounded-full border border-blush bg-surface px-2.5 py-1 text-[10px] text-muted">
                                  {addon.name} · +{formatPrice(addon.additionalPrice)} · +{formatDuration(addon.additionalDurationMinutes, locale)}
                                </span>
                              ))}
                            </div>
                          )}
                        </article>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-5 rounded-2xl border border-dashed border-blush px-4 py-8 text-center text-sm text-muted">{profile ? t("noServicesYet") : t("createProfileBeforeService")}</p>
                  )}
                </section>

                <section className="rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("growMenu")}</p>
                  <h2 className="mt-1 font-serif text-3xl text-ink">{t("addService")}</h2>
                  {!profile ? (
                    <p className="mt-5 rounded-2xl bg-blush/35 px-4 py-4 text-sm leading-6 text-muted">{t("saveProfileFirst")}</p>
                  ) : (
                    <form onSubmit={handleServiceSave} className="mt-5 space-y-4">
                      <Field label={t("serviceName")}>
                        <input required minLength={2} maxLength={100} value={serviceForm.name} onChange={(event) => setServiceForm((current) => ({ ...current, name: event.target.value }))} className={inputClass} />
                      </Field>
                      <div className="grid grid-cols-2 gap-3">
                        <Field label={t("category")}>
                          <select value={serviceForm.category} onChange={(event) => setServiceForm((current) => ({ ...current, category: event.target.value as ServiceCategory }))} className={inputClass}>
                            {serviceCategories.map((category) => <option key={category} value={category}>{translateCategory(locale, category)}</option>)}
                          </select>
                        </Field>
                        <Field label={t("startingPrice")}>
                          <input required type="number" min="0" max="1000000" step="500" value={serviceForm.price} onChange={(event) => setServiceForm((current) => ({ ...current, price: event.target.value }))} className={inputClass} />
                        </Field>
                      </div>
                      <Field label={t("durationMinutes")}>
                        <input required type="number" min="1" max="1440" step="1" value={serviceForm.durationMinutes} onChange={(event) => setServiceForm((current) => ({ ...current, durationMinutes: event.target.value }))} className={inputClass} />
                      </Field>
                      <Field label={t("preparationNote")}>
                        <textarea maxLength={500} rows={2} value={serviceForm.prepNote} onChange={(event) => setServiceForm((current) => ({ ...current, prepNote: event.target.value }))} className={`${inputClass} h-auto py-2.5`} />
                      </Field>

                      <div className="border-t border-blush pt-4">
                        <div className="mb-3 flex items-center justify-between">
                          <p className="text-xs font-semibold text-ink">{t("optionalAddons")}</p>
                          {addonDrafts.length < 5 && (
                            <button type="button" onClick={() => setAddonDrafts((current) => [...current, { name: "", price: "", durationMinutes: "" }])} className="inline-flex items-center gap-1 text-[10px] font-semibold text-accent">
                              <Plus size={13} /> {t("addOption")}
                            </button>
                          )}
                        </div>
                        <div className="space-y-3">
                          {addonDrafts.map((addon, index) => (
                            <div key={index} className="grid grid-cols-[1fr_70px_82px] gap-2">
                              <input aria-label={interpolate(t("addOnOptionName"), { number: index + 1 })} maxLength={80} placeholder={t("name")} value={addon.name} onChange={(event) => updateAddon(index, "name", event.target.value)} className="h-10 min-w-0 rounded-xl border border-blush bg-surface-elevated px-2.5 text-xs text-ink outline-none transition-all duration-300 focus:border-accent" />
                              <input aria-label={interpolate(t("addOnOptionPrice"), { number: index + 1 })} type="number" min="0" max="1000000" step="500" placeholder="FCFA" value={addon.price} onChange={(event) => updateAddon(index, "price", event.target.value)} className="h-10 min-w-0 rounded-xl border border-blush bg-surface-elevated px-2 text-xs text-ink outline-none transition-all duration-300 focus:border-accent" />
                              <input aria-label={interpolate(t("addOnOptionMinutes"), { number: index + 1 })} type="number" min="0" max="1440" placeholder={t("durationMinutes")} value={addon.durationMinutes} onChange={(event) => updateAddon(index, "durationMinutes", event.target.value)} className="h-10 min-w-0 rounded-xl border border-blush bg-surface-elevated px-2 text-xs text-ink outline-none transition-all duration-300 focus:border-accent" />
                            </div>
                          ))}
                        </div>
                      </div>
                      <button type="submit" disabled={isSaving} className="h-11 w-full rounded-full bg-accent text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)] disabled:opacity-50">
                        {isSaving ? t("savingService") : t("saveService")}
                      </button>
                    </form>
                  )}
                </section>
              </div>
            )}

            {activeTab === "lookbook" && (
              <section className="max-w-3xl rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-8">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("lookFeelsLikeYou")}</p>
                <h2 className="mt-1 font-serif text-3xl text-ink">{t("publishLookbookPost")}</h2>
                <p className="mt-2 text-sm leading-6 text-muted">{t("publishLookDescription")}</p>
                {!profile ? (
                  <p className="mt-5 rounded-2xl bg-blush/35 px-4 py-4 text-sm leading-6 text-muted">{t("createProfileBeforeLook")}</p>
                ) : services.length === 0 || uploads.length === 0 ? (
                  <p className="mt-5 rounded-2xl bg-blush/35 px-4 py-4 text-sm leading-6 text-muted">{t("addServiceAndImage")}</p>
                ) : (
                  <form onSubmit={handleLookPublish} className="mt-6 space-y-4">
                    <Field label={t("lookTitle")}>
                      <input required minLength={2} maxLength={120} value={lookTitle} onChange={(event) => setLookTitle(event.target.value)} placeholder={t("lookTitlePlaceholder")} className={inputClass} />
                    </Field>
                    <Field label={t("linkedService")}>
                      <select required value={lookServiceId} onChange={(event) => setLookServiceId(event.target.value)} className={inputClass}>
                        <option value="">{t("chooseService")}</option>
                        {services.map((service) => <option key={service.id} value={service.id}>{service.name} · {translateCategory(locale, service.category)}</option>)}
                      </select>
                    </Field>
                    <Field label={t("finishedLookImage")}>
                      <select required value={lookUploadId} onChange={(event) => setLookUploadId(event.target.value)} className={inputClass}>
                        <option value="">{t("choosePrivateUpload")}</option>
                        {uploads.map((upload) => <option key={upload.id} value={upload.id}>{upload.name}</option>)}
                      </select>
                    </Field>
                    {lookUploadId && uploads.find((upload) => upload.id === lookUploadId) && (
                      <div role="img" aria-label={t("selectedLookPreview")} className="aspect-[16/8] rounded-2xl bg-canvas bg-cover bg-center" style={{ backgroundImage: `url(${JSON.stringify(uploads.find((upload) => upload.id === lookUploadId)?.url)})` }} />
                    )}
                    <button type="submit" disabled={isSaving} className="h-12 w-full rounded-full bg-accent text-sm font-semibold text-white shadow-[0_0_20px_rgba(255,46,110,0.28)] transition-all duration-300 hover:bg-accent-hover hover:shadow-[0_0_28px_rgba(255,46,110,0.45)] disabled:opacity-50">
                      {isSaving ? t("publishing") : t("publishToBela")}
                    </button>
                  </form>
                )}
              </section>
            )}

            {activeTab === "bookings" && (
              <section className="rounded-3xl border border-blush/80 bg-surface p-5 shadow-[0_12px_42px_rgba(30,25,22,0.04)] sm:p-7">
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-accent">{t("appointmentCalendar")}</p>
                    <h2 className="mt-1 font-serif text-3xl text-ink">{t("incomingBookings")}</h2>
                  </div>
                  <span className="rounded-full bg-canvas px-3 py-1.5 text-xs font-semibold text-muted">{bookings.length}</span>
                </div>
                {!profile ? (
                  <p className="mt-5 rounded-2xl bg-blush/35 px-4 py-4 text-sm leading-6 text-muted">{t("createProfileForBookings")}</p>
                ) : bookings.length ? (
                  <div className="mt-5 grid gap-4 lg:grid-cols-2">
                    {bookings.map((booking) => (
                      <article key={booking.id} className="rounded-2xl border border-blush/80 bg-canvas/35 p-4 sm:p-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-accent">{booking.referenceCode}</p>
                            <h3 className="mt-1 font-serif text-2xl text-ink">{booking.clientName}</h3>
                            <p className="mt-1 text-xs text-muted">{booking.clientPhone}</p>
                          </div>
                          <span className="rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-ink">{formatPrice(booking.totalPrice)}</span>
                        </div>
                        <p className="mt-4 flex items-center gap-2 border-y border-blush/70 py-3 text-xs text-muted">
                          <CalendarDays size={14} className="shrink-0 text-accent" />
                          {formatBookingDate(booking.date, locale)} · {booking.timeSlot}–{booking.endTime} · {formatDuration(booking.totalDurationMinutes, locale)}
                        </p>
                        <div className="mt-3 space-y-2">
                          {booking.items.map((item) => (
                            <p key={item.service.id} className="text-xs leading-5 text-ink">
                              <span className="font-semibold">{item.service.name}</span>
                              {item.selectedAddons.length > 0 && <span className="text-muted"> + {item.selectedAddons.map((addon) => addon.name).join(", ")}</span>}
                            </p>
                          ))}
                        </div>
                        {booking.notes && <p className="mt-3 rounded-xl bg-surface px-3 py-2.5 text-xs leading-5 text-muted">{t("clientNotes")}: {booking.notes}</p>}
                        <a href={getStylistWhatsAppUrl(booking, locale)} target="_blank" rel="noreferrer" className="mt-4 flex h-10 items-center justify-center rounded-full bg-[#286B4B] text-xs font-semibold text-white transition hover:bg-[#20583D]">
                          {t("messageClient")}
                        </a>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-5 rounded-2xl border border-dashed border-blush px-5 py-12 text-center">
                    <CalendarDays size={22} className="mx-auto text-accent" />
                    <p className="mt-3 font-serif text-2xl text-ink">{t("nothingBooked")}</p>
                    <p className="mt-2 text-sm text-muted">{interpolate(t("newAppointmentsFor"), { name: profile.name })}</p>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>
    </main>
  );
}

export function StudioAccessError() {
  const { t } = useLanguage();

  return (
    <main className="grid min-h-screen place-items-center bg-canvas px-5">
      <p className="max-w-md text-center text-sm leading-6 text-muted">
        {t("studioAccessError")}
      </p>
    </main>
  );
}
