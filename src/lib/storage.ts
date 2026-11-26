import { Files } from "files-sdk";
import { neon } from "files-sdk/neon";
import { neonEnv } from "@/lib/neonEnv";

export const files = new Files({
  adapter: neon({
    bucket: "uploads",
    accessKeyId: neonEnv.storage.accessKeyId,
    secretAccessKey: neonEnv.storage.secretAccessKey,
    endpoint: neonEnv.storage.endpoint,
    region: neonEnv.storage.region,
  }),
});
