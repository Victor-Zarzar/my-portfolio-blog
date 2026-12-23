import { defineConfig } from "drizzle-kit";
import { env } from "@/env/server";

export default defineConfig({
  schema: "./src/lib/db/schemas",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    url: env.POSTGRES_URL,
  },
  verbose: true,
  strict: true,
});
