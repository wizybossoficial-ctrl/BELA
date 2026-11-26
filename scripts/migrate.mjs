import { readdir, readFile } from "node:fs/promises";
import nextEnv from "@next/env";
import { neon } from "@neondatabase/serverless";

nextEnv.loadEnvConfig(process.cwd());

const connectionString = process.env.DATABASE_URL_UNPOOLED;
if (!connectionString) {
  throw new Error("DATABASE_URL_UNPOOLED is required to run database migrations.");
}

const sql = neon(connectionString);

await sql.query(`
  CREATE TABLE IF NOT EXISTS bela_schema_migrations (
    version text PRIMARY KEY,
    applied_at timestamptz NOT NULL DEFAULT now()
  )
`);

const migrationFiles = (await readdir(new URL("../src/db/migrations/", import.meta.url)))
  .filter((file) => /^\d+_[\w-]+\.sql$/.test(file))
  .sort();

for (const file of migrationFiles) {
  const migrationName = file.replace(/\.sql$/, "");
  const applied = await sql.query(
    "SELECT version FROM bela_schema_migrations WHERE version = $1",
    [migrationName],
  );

  if (applied.length > 0) {
    console.log(`Migration ${migrationName} is already applied.`);
    continue;
  }

  const migration = await readFile(new URL(`../src/db/migrations/${file}`, import.meta.url), "utf8");
  const statements = migration
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    await sql.query(statement);
  }

  await sql.query("INSERT INTO bela_schema_migrations (version) VALUES ($1)", [migrationName]);
  console.log(`Applied migration ${migrationName} (${statements.length} statements).`);
}
