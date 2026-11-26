import { neon } from "@neondatabase/serverless";
import { neonEnv } from "@/lib/neonEnv";

export const sql = neon(neonEnv.postgres.databaseUrl);
