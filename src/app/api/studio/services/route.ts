import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/requireUser";
import { sql } from "@/lib/db";
import { addonFromRow, serviceFromRow, type AddonRow, type ServiceRow } from "@/lib/catalog";
import type { ServiceCategory } from "@/types/beauty";

const serviceCategories: ServiceCategory[] = [
  "Hair & Braids",
  "Nails",
  "Lashes & Brows",
  "Makeup & Skin",
];

interface AddonInput {
  name: string;
  price: number;
  durationMinutes: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isAddonInput(value: unknown): value is AddonInput {
  if (!isRecord(value)) return false;
  return (
    typeof value.name === "string" &&
    value.name.trim().length >= 2 &&
    value.name.trim().length <= 80 &&
    typeof value.price === "number" &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    value.price <= 10000 &&
    typeof value.durationMinutes === "number" &&
    Number.isInteger(value.durationMinutes) &&
    value.durationMinutes >= 0 &&
    value.durationMinutes <= 1440
  );
}

async function getOwnerStudioId(userId: string) {
  const [studio] = await sql`
    SELECT id FROM bela_studios WHERE owner_user_id = ${userId} LIMIT 1
  `;
  return typeof studio?.id === "string" ? studio.id : null;
}

async function getServices(studioId: string) {
  const serviceRows = (await sql.query(
    `SELECT id, studio_id, category, name, description, base_price,
            base_duration_minutes, prep_note, image_url
     FROM bela_services WHERE studio_id = $1 ORDER BY created_at DESC`,
    [studioId],
  )) as ServiceRow[];
  if (!serviceRows.length) return [];

  const addons = (await sql.query(
    `SELECT addon.id, addon.service_id, addon.name, addon.price, addon.duration_minutes
     FROM bela_service_addons AS addon
     JOIN bela_services AS service ON service.id = addon.service_id
     WHERE service.studio_id = $1 ORDER BY addon.name`,
    [studioId],
  )) as AddonRow[];

  const addonsByService = new Map<string, ReturnType<typeof addonFromRow>[]>();
  for (const row of addons) {
    const serviceAddons = addonsByService.get(row.service_id) ?? [];
    serviceAddons.push(addonFromRow(row));
    addonsByService.set(row.service_id, serviceAddons);
  }
  return serviceRows.map((row) => serviceFromRow(row, addonsByService.get(row.id) ?? []));
}

export async function GET() {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  try {
    const studioId = await getOwnerStudioId(identity.userId);
    if (!studioId) return Response.json({ services: [] });
    return Response.json({ services: await getServices(studioId) });
  } catch (error) {
    console.error("Unable to load the stylist's BELA services.", error);
    return Response.json({ error: "We couldn't load your services." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return Response.json({ error: "The service request is invalid." }, { status: 400 });
    }
    throw error;
  }

  if (
    !isRecord(body) ||
    typeof body.name !== "string" ||
    body.name.trim().length < 2 ||
    body.name.trim().length > 100 ||
    typeof body.category !== "string" ||
    !serviceCategories.includes(body.category as ServiceCategory) ||
    typeof body.price !== "number" ||
    !Number.isFinite(body.price) ||
    body.price < 0 ||
    body.price > 10000 ||
    typeof body.durationMinutes !== "number" ||
    !Number.isInteger(body.durationMinutes) ||
    body.durationMinutes < 1 ||
    body.durationMinutes > 1440 ||
    typeof body.prepNote !== "string" ||
    body.prepNote.length > 500 ||
    !Array.isArray(body.addons) ||
    body.addons.length > 5 ||
    !body.addons.every(isAddonInput)
  ) {
    return Response.json({ error: "Check the service details and up to five valid add-ons." }, { status: 400 });
  }

  try {
    const studioId = await getOwnerStudioId(identity.userId);
    if (!studioId) {
      return Response.json({ error: "Create your studio profile before adding services." }, { status: 409 });
    }

    const serviceId = randomUUID();
    const addonRows = body.addons.map((addon) => ({
      id: randomUUID(),
      name: addon.name.trim(),
      price: addon.price,
      duration_minutes: addon.durationMinutes,
    }));

    const inserted = (await sql.query(
      `WITH new_service AS (
         INSERT INTO bela_services
           (id, studio_id, category, name, description, base_price, base_duration_minutes,
            prep_note, image_url)
         VALUES ($1, $2, $3, $4, '', $5, $6, $7, '')
         RETURNING id, studio_id, category, name, description, base_price,
                   base_duration_minutes, prep_note, image_url
       ),
       new_addons AS (
         INSERT INTO bela_service_addons (id, service_id, name, price, duration_minutes)
         SELECT addon.id, new_service.id, addon.name, addon.price, addon.duration_minutes
         FROM new_service
         CROSS JOIN jsonb_to_recordset($8::jsonb)
           AS addon(id text, name text, price numeric, duration_minutes integer)
         RETURNING id
       )
       SELECT new_service.* FROM new_service`,
      [
        serviceId,
        studioId,
        body.category,
        body.name.trim(),
        body.price,
        body.durationMinutes,
        body.prepNote.trim(),
        JSON.stringify(addonRows),
      ],
    )) as ServiceRow[];

    const [serviceRow] = inserted;
    if (!serviceRow) throw new Error("The new BELA service could not be read after insert.");
    const service = serviceFromRow(
      serviceRow,
      addonRows.map((addon) => ({
        id: addon.id,
        name: addon.name,
        additionalPrice: addon.price,
        additionalDurationMinutes: addon.duration_minutes,
      })),
    );
    return Response.json({ service }, { status: 201 });
  } catch (error) {
    console.error("Unable to save a BELA stylist service.", error);
    return Response.json({ error: "We couldn't save your service." }, { status: 500 });
  }
}
