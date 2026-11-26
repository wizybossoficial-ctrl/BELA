# BELA

BELA is a beauty discovery and booking app built with Next.js, TypeScript, Tailwind CSS, and Neon.

## Local setup

1. Install dependencies with `npm install`.
2. Link this checkout to the Neon project and pull its variables with `neon env pull`. The app uses `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `NEON_AUTH_BASE_URL`, and the `AWS_*` storage variables.
3. Add a private `NEON_AUTH_COOKIE_SECRET` with at least 32 characters to `.env.local`. Neon does not generate this app secret; keep it out of source control.
4. Apply the tracked SQL migrations and seed the starter studio catalog with `npm run db:migrate`.
5. Start the app with `npm run dev`.

The Neon services and private `uploads` bucket are declared in `neon.ts`; use `neon deploy` after changing that infrastructure config.

## App features

- Sign up and sign in with Neon Auth at `/auth`.
- The client and stylist UI supports Portuguese (default), English, and French. Language selection is saved in `localStorage` and the `bela-locale` cookie.
- Confirmed bookings are saved per signed-in user in Neon Postgres.
- Studios, services, add-ons, and lookbook posts are read from Neon Postgres. The initial catalog is seeded by migration `0002_dynamic_catalog.sql`.
- Stylists can manage a public studio profile, service menu, published lookbook, and incoming bookings at `/studio`.
- Stylists can upload private JPEG, PNG, and WebP inspiration images. Preview URLs are signed and expire after 15 minutes.

Run `npm run lint` and `npm run build` to validate changes.
