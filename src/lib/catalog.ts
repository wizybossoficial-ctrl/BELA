import { categories as fallbackCategories, portfolioLooks as fallbackLooks, services as fallbackServices, studios as fallbackStudios } from "@/data/mockBeautyData";
import type {
  DiscoveryCategory,
  PortfolioLook,
  Service,
  ServiceAddon,
  ServiceCategory,
  Studio,
  StudioServiceMode,
} from "@/types/beauty";

export interface StudioRow {
  id: string;
  owner_user_id: string | null;
  name: string;
  tagline: string;
  neighborhood: string;
  service_mode: StudioServiceMode;
  rating: number | string;
  cover_image_url: string;
  whatsapp_number: string;
  city: string;
  review_count: number;
  description: string;
  cover_upload_id?: string | null;
  cover_object_key?: string | null;
}

export interface ServiceRow {
  id: string;
  studio_id: string;
  category: ServiceCategory;
  name: string;
  description: string;
  base_price: number | string;
  base_duration_minutes: number;
  prep_note: string;
  image_url: string;
}

export interface AddonRow {
  id: string;
  service_id: string;
  name: string;
  price: number | string;
  duration_minutes: number;
}

interface LookRow {
  id: string;
  studio_id: string;
  service_id: string;
  title: string;
  category: ServiceCategory;
  image_url: string;
  upload_id: string | null;
  object_key: string | null;
}

export interface CatalogData {
  categories: DiscoveryCategory[];
  studios: Studio[];
  services: Service[];
  portfolioLooks: PortfolioLook[];
  fallbackMessage: string;
}

export function getStarterCatalogData(fallbackMessage = ""): CatalogData {
  return {
    categories: fallbackCategories,
    studios: fallbackStudios,
    services: fallbackServices,
    portfolioLooks: fallbackLooks,
    fallbackMessage,
  };
}

export function studioFromRow(row: StudioRow, serviceIds: string[] = []): Studio {
  return {
    id: row.id,
    name: row.name,
    specialty: row.tagline,
    neighborhood: row.neighborhood,
    city: row.city,
    rating: Number(row.rating),
    reviewCount: Number(row.review_count),
    badge: row.service_mode,
    serviceMode: row.service_mode,
    coverImageUrl: row.cover_image_url,
    description: row.description,
    serviceIds,
    whatsappNumber: row.whatsapp_number,
    ...(row.owner_user_id ? { ownerUserId: row.owner_user_id } : {}),
  };
}

export function serviceFromRow(row: ServiceRow, addons: ServiceAddon[] = []): Service {
  return {
    id: row.id,
    studioId: row.studio_id,
    category: row.category,
    name: row.name,
    description: row.description,
    basePrice: Number(row.base_price),
    baseDurationMinutes: Number(row.base_duration_minutes),
    prepNote: row.prep_note,
    imageUrl: row.image_url,
    addons,
  };
}

export function addonFromRow(row: AddonRow): ServiceAddon {
  return {
    id: row.id,
    name: row.name,
    additionalPrice: Number(row.price),
    additionalDurationMinutes: Number(row.duration_minutes),
  };
}

export async function getCatalogData(): Promise<CatalogData> {
  if (
    process.env.NEXT_PUBLIC_STATIC_EXPORT === "true" ||
    !process.env.DATABASE_URL
  ) {
    return getStarterCatalogData();
  }

  try {
    const [{ sql }, { files }] = await Promise.all([
      import("@/lib/db"),
      import("@/lib/storage"),
    ]);
    const [studioResults, serviceResults, addonResults, lookResults] = await Promise.all([
      sql`
        SELECT studio.id, studio.owner_user_id, studio.name, studio.tagline, studio.neighborhood,
               studio.service_mode, studio.rating, studio.cover_image_url, studio.whatsapp_number,
               studio.city, studio.review_count, studio.description, studio.cover_upload_id,
               upload.object_key AS cover_object_key
        FROM bela_studios AS studio
        LEFT JOIN bela_studio_uploads AS upload ON upload.id = studio.cover_upload_id
        ORDER BY studio.created_at DESC, studio.name
      `,
      sql`
        SELECT id, studio_id, category, name, description, base_price,
               base_duration_minutes, prep_note, image_url
        FROM bela_services
        ORDER BY created_at, name
      `,
      sql`
        SELECT id, service_id, name, price, duration_minutes
        FROM bela_service_addons
        ORDER BY name
      `,
      sql`
        SELECT look.id, look.studio_id, look.service_id, look.title, look.category,
               look.image_url, look.upload_id, upload.object_key
        FROM bela_portfolio_looks AS look
        LEFT JOIN bela_studio_uploads AS upload ON upload.id = look.upload_id
        ORDER BY look.created_at DESC
      `,
    ]);
    const studioRows = studioResults as unknown as StudioRow[];
    const serviceRows = serviceResults as unknown as ServiceRow[];
    const addonRows = addonResults as unknown as AddonRow[];
    const lookRows = lookResults as unknown as LookRow[];

    const addonsByServiceId = new Map<string, ServiceAddon[]>();
    for (const row of addonRows) {
      const addons = addonsByServiceId.get(row.service_id) ?? [];
      addons.push(addonFromRow(row));
      addonsByServiceId.set(row.service_id, addons);
    }

    const catalogServices = serviceRows.map((row) =>
      serviceFromRow(row, addonsByServiceId.get(row.id) ?? []),
    );
    const serviceIdsByStudio = new Map<string, string[]>();
    for (const service of catalogServices) {
      const ids = serviceIdsByStudio.get(service.studioId) ?? [];
      ids.push(service.id);
      serviceIdsByStudio.set(service.studioId, ids);
    }

    const catalogStudios = await Promise.all(
      studioRows.map(async (row: StudioRow) => {
        const studio = studioFromRow(row, serviceIdsByStudio.get(row.id) ?? []);
        if (row.cover_upload_id && row.cover_object_key) {
          try {
            studio.coverImageUrl = await files.url(row.cover_object_key, { expiresIn: 3600 });
          } catch (error) {
            console.error(`Unable to sign the cover image for studio ${row.id}.`, error);
          }
        }
        return studio;
      }),
    );
    const catalogLooks = await Promise.all(
      lookRows.map(async (row): Promise<PortfolioLook> => {
        let imageUrl = row.image_url;
        if (row.upload_id && row.object_key) {
          try {
            imageUrl = await files.url(row.object_key, { expiresIn: 3600 });
          } catch (error) {
            console.error(`Unable to sign the image for look ${row.id}.`, error);
          }
        }
        return {
          id: row.id,
          studioId: row.studio_id,
          serviceId: row.service_id,
          name: row.title,
          imageUrl,
          category: row.category,
          ...(row.upload_id ? { uploadId: row.upload_id } : {}),
        };
      }),
    );

    if (!catalogStudios.length) {
      return getStarterCatalogData();
    }

    return {
      categories: fallbackCategories,
      studios: catalogStudios,
      services: catalogServices,
      portfolioLooks: catalogLooks,
      fallbackMessage: "",
    };
  } catch (error) {
    console.error("Unable to load the BELA catalog from Neon.", error);
    return getStarterCatalogData(
      "We’re showing the starter collection while live listings are unavailable.",
    );
  }
}
