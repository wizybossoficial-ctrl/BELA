import { randomInt, randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/requireUser";
import { isConfirmedBooking } from "@/lib/beautyValidation";
import {
  addonFromRow,
  serviceFromRow,
  studioFromRow,
  type AddonRow,
  type ServiceRow,
  type StudioRow,
} from "@/lib/catalog";
import { sql } from "@/lib/db";
import {
  calculateEndTime,
  isValidGuineaBissauPhone,
  normalizeGuineaBissauPhone,
} from "@/lib/bookingUtils";
import type {
  BookingDraft,
  ConfirmedBooking,
  SelectedServiceItem,
} from "@/types/beauty";

export const runtime = "nodejs";

const timeSlots = ["09:00", "10:30", "12:00", "13:30", "15:00", "16:30", "18:00"];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readBookingDraft(value: unknown): Promise<{ draft: BookingDraft } | { error: string }> {
  if (!isRecord(value)) return { error: "Choose a valid studio." };
  const rawStudio = value.studio;
  if (!isRecord(rawStudio) || typeof rawStudio.id !== "string") {
    return { error: "Choose a valid studio." };
  }

  const [studioRow] = (await sql.query(
    `SELECT id, owner_user_id, name, tagline, neighborhood, service_mode, rating,
            cover_image_url, whatsapp_number, city, review_count, description
     FROM bela_studios WHERE id = $1`,
    [rawStudio.id],
  )) as StudioRow[];
  if (!studioRow) return { error: "Choose a valid studio." };

  if (!Array.isArray(value.items) || value.items.length === 0 || value.items.length > 10) {
    return { error: "Choose between 1 and 10 services." };
  }

  const requestedServices: Array<{ id: string; addonIds: string[] }> = [];
  const selectedServiceIds = new Set<string>();
  for (const rawItem of value.items) {
    if (
      !isRecord(rawItem) ||
      !isRecord(rawItem.service) ||
      typeof rawItem.service.id !== "string" ||
      !Array.isArray(rawItem.selectedAddons)
    ) {
      return { error: "One of the selected services is invalid." };
    }

    const serviceId = rawItem.service.id;
    const addonIds: string[] = [];
    for (const rawAddon of rawItem.selectedAddons) {
      if (!isRecord(rawAddon) || typeof rawAddon.id !== "string") {
        return { error: "One of the selected add-ons is invalid." };
      }
      addonIds.push(rawAddon.id);
    }

    if (new Set(addonIds).size !== addonIds.length) {
      return { error: "A service cannot include the same add-on more than once." };
    }
    if (selectedServiceIds.has(serviceId)) {
      return { error: "One of the selected services is invalid." };
    }
    selectedServiceIds.add(serviceId);
    requestedServices.push({ id: serviceId, addonIds });
  }

  const serviceIds = [...selectedServiceIds];
  const serviceRows = (await sql.query(
    `SELECT id, studio_id, category, name, description, base_price,
            base_duration_minutes, prep_note, image_url
     FROM bela_services WHERE studio_id = $1 AND id = ANY($2::text[])`,
    [studioRow.id, serviceIds],
  )) as ServiceRow[];
  if (serviceRows.length !== serviceIds.length) {
    return { error: "One of the selected services is invalid." };
  }

  const requestedAddonIds = requestedServices.flatMap((item) => item.addonIds);
  const addonRows = requestedAddonIds.length
    ? ((await sql.query(
        `SELECT addon.id, addon.service_id, addon.name, addon.price, addon.duration_minutes
         FROM bela_service_addons AS addon
         JOIN bela_services AS service ON service.id = addon.service_id
         WHERE service.studio_id = $1 AND addon.id = ANY($2::text[])`,
        [studioRow.id, requestedAddonIds],
      )) as AddonRow[])
    : [];
  if (addonRows.length !== requestedAddonIds.length) {
    return { error: "One of the selected add-ons is invalid." };
  }

  const addonsById = new Map(addonRows.map((row) => [row.id, addonFromRow(row)]));
  const servicesById = new Map(serviceRows.map((row) => [row.id, row]));
  const items: SelectedServiceItem[] = requestedServices.map((requested) => {
    const service = servicesById.get(requested.id);
    if (!service) throw new Error("A validated booking service could not be resolved.");
    return {
      service: serviceFromRow(service),
      selectedAddons: requested.addonIds.map((id) => {
        const addon = addonsById.get(id);
        if (!addon) throw new Error("A validated booking add-on could not be resolved.");
        return addon;
      }),
    };
  });
  const studio = studioFromRow(studioRow, serviceRows.map((row) => row.id));

  if (
    typeof value.date !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value.date) ||
    Number.isNaN(Date.parse(`${value.date}T00:00:00Z`)) ||
    new Date(`${value.date}T00:00:00Z`).toISOString().slice(0, 10) !== value.date
  ) {
    return { error: "Choose a valid appointment date." };
  }

  if (typeof value.timeSlot !== "string" || !timeSlots.includes(value.timeSlot)) {
    return { error: "Choose a valid appointment time." };
  }

  if (
    typeof value.clientName !== "string" ||
    value.clientName.trim().length < 2 ||
    value.clientName.trim().length > 100
  ) {
    return { error: "Enter a name between 2 and 100 characters." };
  }

  if (
    typeof value.clientPhone !== "string" ||
    !isValidGuineaBissauPhone(value.clientPhone)
  ) {
    return { error: "Enter a valid 9-digit Guinea-Bissau phone number." };
  }

  if (typeof value.notes !== "string" || value.notes.length > 1000) {
    return { error: "Styling notes must be 1,000 characters or fewer." };
  }

  let lookTitle: string | undefined;
  if (value.lookTitle !== undefined) {
    if (typeof value.lookTitle !== "string") return { error: "The selected look is invalid." };
    const [matchingLook] = await sql.query(
      `SELECT id FROM bela_portfolio_looks
       WHERE title = $1 AND studio_id = $2 AND service_id = ANY($3::text[])
       LIMIT 1`,
      [value.lookTitle, studio.id, serviceIds],
    );
    if (!matchingLook) return { error: "The selected look is invalid." };
    lookTitle = matchingLook.name;
  }

  return {
    draft: {
      studio,
      ...(lookTitle ? { lookTitle } : {}),
      items,
      date: value.date,
      timeSlot: value.timeSlot,
      clientName: value.clientName.trim(),
      clientPhone: normalizeGuineaBissauPhone(value.clientPhone),
      notes: value.notes.trim(),
    },
  };
}

function createConfirmedBooking(draft: BookingDraft): ConfirmedBooking {
  const totalPrice = draft.items.reduce(
    (total, item) =>
      total +
      item.service.basePrice +
      item.selectedAddons.reduce((addonsTotal, addon) => addonsTotal + addon.additionalPrice, 0),
    0,
  );
  const totalDurationMinutes = draft.items.reduce(
    (total, item) =>
      total +
      item.service.baseDurationMinutes +
      item.selectedAddons.reduce(
        (addonsTotal, addon) => addonsTotal + addon.additionalDurationMinutes,
        0,
      ),
    0,
  );

  return {
    ...draft,
    id: randomUUID(),
    referenceCode: `BELA-${randomInt(1000, 10_000)}`,
    endTime: calculateEndTime(draft.timeSlot, totalDurationMinutes),
    totalPrice,
    totalDurationMinutes,
    createdAt: new Date().toISOString(),
  };
}

export async function GET() {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  try {
    const rows = await sql`
      SELECT booking
      FROM bela_bookings
      WHERE user_id = ${identity.userId}
      ORDER BY created_at DESC
      LIMIT 100
    `;
    const bookings = rows.map((row) => row.booking);

    if (!bookings.every(isConfirmedBooking)) {
      console.error("A BELA booking row contains invalid stored data.");
      return Response.json({ error: "We couldn't load your bookings." }, { status: 500 });
    }

    return Response.json({ bookings });
  } catch (error) {
    console.error("Unable to load BELA bookings from Neon.", error);
    return Response.json({ error: "We couldn't load your bookings." }, { status: 500 });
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
      return Response.json({ error: "The booking request is invalid." }, { status: 400 });
    }
    throw error;
  }

  let parsed: Awaited<ReturnType<typeof readBookingDraft>>;
  try {
    parsed = await readBookingDraft(body);
  } catch (error) {
    console.error("Unable to validate a BELA booking against the Neon catalog.", error);
    return Response.json({ error: "We couldn't validate your selected services." }, { status: 500 });
  }
  if ("error" in parsed) {
    return Response.json({ error: parsed.error }, { status: 400 });
  }

  const booking = createConfirmedBooking(parsed.draft);

  try {
    await sql`
      INSERT INTO bela_bookings (id, user_id, booking)
      VALUES (${booking.id}, ${identity.userId}, ${JSON.stringify(booking)}::jsonb)
    `;
  } catch (error) {
    console.error("Unable to save a BELA booking to Neon.", error);
    return Response.json({ error: "We couldn't save your booking. Please try again." }, { status: 500 });
  }

  return Response.json({ booking }, { status: 201 });
}
