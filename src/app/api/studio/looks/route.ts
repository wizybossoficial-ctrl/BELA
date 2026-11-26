import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/requireUser";
import { sql } from "@/lib/db";
import type { ServiceCategory } from "@/types/beauty";

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function POST(request: Request) {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError || error instanceof TypeError) {
      return Response.json({ error: "The lookbook post is invalid." }, { status: 400 });
    }
    throw error;
  }

  if (
    !isRecord(body) ||
    typeof body.title !== "string" ||
    body.title.trim().length < 2 ||
    body.title.trim().length > 120 ||
    typeof body.serviceId !== "string" ||
    typeof body.uploadId !== "string"
  ) {
    return Response.json({ error: "Add a title, service, and image to publish a look." }, { status: 400 });
  }

  try {
    const [service] = await sql`
      SELECT service.id, service.category
      FROM bela_services AS service
      JOIN bela_studios AS studio ON studio.id = service.studio_id
      WHERE service.id = ${body.serviceId} AND studio.owner_user_id = ${identity.userId}
    `;
    if (!service || typeof service.category !== "string") {
      return Response.json({ error: "Choose a service from your studio." }, { status: 400 });
    }

    const [upload] = await sql`
      SELECT id FROM bela_studio_uploads
      WHERE id = ${body.uploadId} AND user_id = ${identity.userId}
    `;
    if (!upload) {
      return Response.json({ error: "Choose an image from your private library." }, { status: 400 });
    }

    const id = randomUUID();
    const [look] = await sql.query(
      `INSERT INTO bela_portfolio_looks (id, studio_id, service_id, title, category, image_url, upload_id)
       SELECT $1, service.studio_id, service.id, $2, service.category, '', $3
       FROM bela_services AS service
       JOIN bela_studios AS studio ON studio.id = service.studio_id
       WHERE service.id = $4 AND studio.owner_user_id = $5
       RETURNING id, studio_id, service_id, title, category, upload_id, created_at`,
      [id, body.title.trim(), body.uploadId, body.serviceId, identity.userId],
    );
    if (!look) throw new Error("The new BELA look could not be read after publishing.");

    return Response.json({
      look: {
        id: look.id,
        studioId: look.studio_id,
        serviceId: look.service_id,
        title: look.title,
        category: look.category as ServiceCategory,
        uploadId: look.upload_id,
        createdAt: look.created_at instanceof Date ? look.created_at.toISOString() : look.created_at,
      },
    }, { status: 201 });
  } catch (error) {
    console.error("Unable to publish a BELA portfolio look.", error);
    return Response.json({ error: "We couldn't publish your lookbook post." }, { status: 500 });
  }
}
