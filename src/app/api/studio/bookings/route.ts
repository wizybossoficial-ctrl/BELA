import { requireUser } from "@/lib/auth/requireUser";
import { sql } from "@/lib/db";
import { isConfirmedBooking } from "@/lib/beautyValidation";
import type { ConfirmedBooking } from "@/types/beauty";

export async function GET() {
  const identity = await requireUser();
  if ("response" in identity) return identity.response;

  try {
    const rows = await sql.query(
      `SELECT booking
       FROM bela_bookings
       WHERE booking->'studio'->>'id' IN (
         SELECT id FROM bela_studios WHERE owner_user_id = $1
       )
       ORDER BY booking->>'date', booking->>'timeSlot'
       LIMIT 100`,
      [identity.userId],
    );
    const bookings = rows.map((row) => row.booking);
    if (!bookings.every(isConfirmedBooking)) {
      console.error("A stylist booking row contains invalid stored data.");
      return Response.json({ error: "We couldn't load incoming bookings." }, { status: 500 });
    }

    return Response.json({ bookings: bookings as ConfirmedBooking[] });
  } catch (error) {
    console.error("Unable to load incoming BELA studio bookings.", error);
    return Response.json({ error: "We couldn't load incoming bookings." }, { status: 500 });
  }
}
