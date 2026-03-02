import { defineConfig } from "drizzle-kit";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const url = process.env.TURSO_DATABASE_URL!;
const isLocal = url.startsWith("file:");

export default defineConfig({
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  ...(isLocal
    ? { dialect: "sqlite" as const, dbCredentials: { url } }
    : {
        dialect: "turso" as const,
        dbCredentials: { url, authToken: process.env.TURSO_AUTH_TOKEN! },
      }),
});
