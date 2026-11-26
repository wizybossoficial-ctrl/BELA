import { randomUUID } from "node:crypto";
import { requireUser } from "@/lib/auth/requireUser";
import { sql } from "@/lib/db";
import { files } from "@/lib/storage";

export const runtime = "nodejs";

const maxFileSize = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

interface UploadRow {
  id: string;
  object_key: string;
  original_name: string;
  content_type: string;
  size_bytes: number;
  created_at: string | Date;
}

function isUploadRow(value: unknown): value is UploadRow {
  if (typeof value !== "object" || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === "string" &&
    typeof row.object_key === "string" &&
    typeof row.original_name === "string" &&
    typeof row.content_type === "string" &&
    typeof row.size_bytes === "number" &&
    ((typeof row.created_at === "string" && !Number.isNaN(Date.parse(row.created_at))) ||
      (row.created_at instanceof Date && !Number.isNaN(row.created_at.getTime())))
  );
}

function hasExpectedImageSignature(bytes: Uint8Array, contentType: string) {
  if (contentType === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return (
      bytes.length >= 8 &&
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a
    );
  }
  return (
    contentType === "image/webp" &&
    bytes.length >= 12 &&
    String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
    String.fromCharCode(...bytes.slice(8, 12)) === "WEBP"
  );
}

async function getUploadUrl(key: string) {
  return files.url(key, { expiresIn: 900 });
}

export async function GET() {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  try {
    const rows = await sql`
      SELECT id, object_key, original_name, content_type, size_bytes, created_at
      FROM bela_studio_uploads
      WHERE user_id = ${identity.userId}
      ORDER BY created_at DESC
      LIMIT 50
    `;

    if (!rows.every(isUploadRow)) {
      console.error("A BELA upload row contains invalid stored data.");
      return Response.json({ error: "We couldn't load your studio uploads." }, { status: 500 });
    }

    const uploads = await Promise.all(
      rows.map(async (row) => ({
        id: row.id,
        name: row.original_name,
        contentType: row.content_type,
        sizeBytes: row.size_bytes,
        createdAt:
          row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
        url: await getUploadUrl(row.object_key),
      })),
    );

    return Response.json({ uploads });
  } catch (error) {
    console.error("Unable to load private BELA studio uploads.", error);
    return Response.json({ error: "We couldn't load your studio uploads." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxFileSize + 64 * 1024) {
    return Response.json({ error: "Choose an image smaller than 5 MB." }, { status: 413 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch (error) {
    if (error instanceof TypeError || error instanceof SyntaxError) {
      return Response.json({ error: "Choose an image to upload." }, { status: 400 });
    }
    throw error;
  }

  const candidate = formData.get("file");
  if (!(candidate instanceof File) || candidate.size === 0) {
    return Response.json({ error: "Choose an image to upload." }, { status: 400 });
  }

  const extension = allowedTypes.get(candidate.type);
  if (!extension || candidate.size > maxFileSize) {
    return Response.json({ error: "Upload a JPEG, PNG, or WebP image smaller than 5 MB." }, { status: 400 });
  }

  const bytes = new Uint8Array(await candidate.arrayBuffer());
  if (!hasExpectedImageSignature(bytes, candidate.type)) {
    return Response.json({ error: "The selected file doesn't match its image format." }, { status: 400 });
  }

  const id = randomUUID();
  const key = `portfolio/${encodeURIComponent(identity.userId)}/${id}.${extension}`;

  try {
    await files.upload(key, bytes, { contentType: candidate.type });
  } catch (error) {
    console.error("Unable to upload a BELA studio image to Neon Object Storage.", error);
    return Response.json({ error: "We couldn't upload your image. Please try again." }, { status: 502 });
  }

  const name = candidate.name.slice(0, 255);
  const createdAt = new Date().toISOString();
  try {
    await sql`
      INSERT INTO bela_studio_uploads
        (id, user_id, object_key, original_name, content_type, size_bytes)
      VALUES
        (${id}, ${identity.userId}, ${key}, ${name}, ${candidate.type}, ${candidate.size})
    `;
  } catch (error) {
    console.error("Unable to save BELA upload metadata to Neon.", error);
    try {
      await files.delete(key);
    } catch (cleanupError) {
      console.error("Unable to remove the unindexed BELA studio image.", cleanupError);
    }
    return Response.json({ error: "We couldn't save your upload. Please try again." }, { status: 500 });
  }

  try {
    const url = await getUploadUrl(key);
    return Response.json(
      {
        upload: {
          id,
          name,
          contentType: candidate.type,
          sizeBytes: candidate.size,
          createdAt,
          url,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Unable to create a private BELA upload URL.", error);
    return Response.json({ error: "Your image was saved, but we couldn't create its preview link." }, { status: 502 });
  }
}
