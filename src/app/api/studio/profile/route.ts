import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/requireUser";
import {
  isValidGuineaBissauPhone,
  normalizeGuineaBissauPhone,
} from "@/lib/bookingUtils";
import { sql } from "@/lib/db";
import { files } from "@/lib/storage";
import { studioFromRow, type StudioRow } from "@/lib/catalog";
import type { StudioServiceMode } from "@/types/beauty";

const serviceModes: StudioServiceMode[] = ["In-Salon", "At-Home Available", "Both"];
const defaultCover = "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=900&q=85";

interface ProfileRow extends StudioRow {
  cover_upload_id: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProfileRow(value: unknown): value is ProfileRow {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.owner_user_id === "string" &&
    typeof value.name === "string" &&
    typeof value.tagline === "string" &&
    typeof value.neighborhood === "string" &&
    typeof value.service_mode === "string" &&
    serviceModes.includes(value.service_mode as StudioServiceMode) &&
    (typeof value.rating === "number" || typeof value.rating === "string") &&
    typeof value.cover_image_url === "string" &&
    typeof value.whatsapp_number === "string" &&
    typeof value.city === "string" &&
    typeof value.review_count === "number" &&
    typeof value.description === "string" &&
    (value.cover_upload_id === null || typeof value.cover_upload_id === "string")
  );
}

export async function GET() {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  try {
    const [row] = await sql`
      SELECT id, owner_user_id, name, tagline, neighborhood, service_mode, rating,
             cover_image_url, whatsapp_number, city, review_count, description, cover_upload_id
      FROM bela_studios
      WHERE owner_user_id = ${identity.userId}
      LIMIT 1
    `;

    if (!row) return Response.json({ profile: null });
    if (!isProfileRow(row)) {
      console.error("The BELA studio profile contains invalid stored data.");
      return Response.json({ error: "We couldn't load your studio profile." }, { status: 500 });
    }

    let coverImageUrl = row.cover_image_url;
    if (row.cover_upload_id) {
      const [upload] = await sql`
        SELECT object_key FROM bela_studio_uploads
        WHERE id = ${row.cover_upload_id} AND user_id = ${identity.userId}
      `;
      if (!upload || typeof upload.object_key !== "string") {
        return Response.json({ error: "Your studio cover image could not be found." }, { status: 500 });
      }
      coverImageUrl = await files.url(upload.object_key, { expiresIn: 3600 });
    }

    return Response.json({
      profile: {
        ...studioFromRow(row),
        coverImageUrl,
        coverImageUploadId: row.cover_upload_id,
      },
    });
  } catch (error) {
    console.error("Unable to load the BELA studio profile.", error);
    return Response.json({ error: "We couldn't load your studio profile." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return Response.json({ error: "The studio profile request is invalid." }, { status: 400 });
    }
    throw error;
  }

  if (
    !isRecord(body) ||
    typeof body.name !== "string" ||
    body.name.trim().length < 2 ||
    body.name.trim().length > 100 ||
    typeof body.tagline !== "string" ||
    body.tagline.trim().length > 160 ||
    typeof body.neighborhood !== "string" ||
    body.neighborhood.trim().length < 2 ||
    body.neighborhood.trim().length > 100 ||
    typeof body.serviceMode !== "string" ||
    !serviceModes.includes(body.serviceMode as StudioServiceMode) ||
    typeof body.whatsappNumber !== "string" ||
    body.whatsappNumber.trim().length > 32 ||
    (body.whatsappNumber.trim() !== "" &&
      !isValidGuineaBissauPhone(body.whatsappNumber)) ||
    typeof body.coverImageUploadId !== "string"
  ) {
    return Response.json({ error: "Check the studio name, neighborhood, service mode, and WhatsApp number." }, { status: 400 });
  }

  try {
    let coverUploadId = body.coverImageUploadId.trim() || null;
    if (coverUploadId) {
      const [upload] = await sql`
        SELECT id FROM bela_studio_uploads
        WHERE id = ${coverUploadId} AND user_id = ${identity.userId}
      `;
      if (!upload) {
        return Response.json({ error: "Choose an image from your own private library." }, { status: 400 });
      }
    } else {
      const [current] = await sql`
        SELECT cover_upload_id FROM bela_studios
        WHERE owner_user_id = ${identity.userId}
        LIMIT 1
      `;
      coverUploadId =
        typeof current?.cover_upload_id === "string" ? current.cover_upload_id : null;
    }

    let coverImageUrl = defaultCover;
    if (coverUploadId) {
      const [upload] = await sql`
        SELECT object_key FROM bela_studio_uploads
        WHERE id = ${coverUploadId} AND user_id = ${identity.userId}
      `;
      if (!upload || typeof upload.object_key !== "string") {
        return Response.json({ error: "Your studio cover image could not be found." }, { status: 400 });
      }
      coverImageUrl = `private-upload:${upload.object_key}`;
    } else {
      const [current] = await sql`
        SELECT cover_image_url FROM bela_studios
        WHERE owner_user_id = ${identity.userId}
        LIMIT 1
      `;
      if (typeof current?.cover_image_url === "string") coverImageUrl = current.cover_image_url;
    }

    const studioId = randomUUID();
    const [savedRow] = await sql.query(
      `INSERT INTO bela_studios
        (id, owner_user_id, name, tagline, neighborhood, service_mode, cover_image_url,
         whatsapp_number, city, review_count, description, cover_upload_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'Bissau, Guiné-Bissau', 0, $9, $10)
       ON CONFLICT (owner_user_id) WHERE owner_user_id IS NOT NULL
       DO UPDATE SET
         name = EXCLUDED.name,
         tagline = EXCLUDED.tagline,
         neighborhood = EXCLUDED.neighborhood,
         service_mode = EXCLUDED.service_mode,
         cover_image_url = EXCLUDED.cover_image_url,
         whatsapp_number = EXCLUDED.whatsapp_number,
         cover_upload_id = EXCLUDED.cover_upload_id
       RETURNING id, owner_user_id, name, tagline, neighborhood, service_mode, rating,
                 cover_image_url, whatsapp_number, city, review_count, description, cover_upload_id`,
      [
        studioId,
        identity.userId,
        body.name.trim(),
        body.tagline.trim(),
        body.neighborhood.trim(),
        body.serviceMode,
        coverImageUrl,
        body.whatsappNumber.trim()
          ? normalizeGuineaBissauPhone(body.whatsappNumber)
          : "",
        `${body.name.trim()} — ${body.tagline.trim()}`,
        coverUploadId,
      ],
    );

    if (!isProfileRow(savedRow)) {
      throw new Error("The saved BELA studio profile could not be validated.");
    }

    if (savedRow.cover_upload_id) {
      const [upload] = await sql`
        SELECT object_key FROM bela_studio_uploads
        WHERE id = ${savedRow.cover_upload_id} AND user_id = ${identity.userId}
      `;
      if (!upload || typeof upload.object_key !== "string") {
        throw new Error("The saved studio cover image could not be resolved.");
      }
      savedRow.cover_image_url = await files.url(upload.object_key, { expiresIn: 3600 });
    }

    return Response.json({
      profile: {
        ...studioFromRow(savedRow),
        coverImageUrl: savedRow.cover_image_url,
        coverImageUploadId: savedRow.cover_upload_id,
      },
    });
  } catch (error) {
    console.error("Unable to save the BELA studio profile.", error);
    return Response.json({ error: "We couldn't save your studio profile." }, { status: 500 });
  }
}
