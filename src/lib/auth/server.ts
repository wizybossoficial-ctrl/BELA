import { createNeonAuth } from "@neon/auth/next/server";
import { neonEnv } from "@/lib/neonEnv";

const cookieSecret = process.env.NEON_AUTH_COOKIE_SECRET;

if (!cookieSecret || cookieSecret.length < 32) {
  throw new Error("NEON_AUTH_COOKIE_SECRET must be set to at least 32 characters.");
}

export const auth = createNeonAuth({
  baseUrl: neonEnv.auth.baseUrl,
  cookies: { secret: cookieSecret },
});
