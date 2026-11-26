import { parseEnv } from "@neon/env";
import neonConfig from "../../neon";

export const neonEnv = parseEnv(neonConfig, [
  "DATABASE_URL",
  "NEON_AUTH_BASE_URL",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_ENDPOINT_URL_S3",
  "AWS_REGION",
] as const);
