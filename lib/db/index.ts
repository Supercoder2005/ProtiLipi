import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Validate at startup (only warn during build if missing)
if (!process.env.DATABASE_URL) {
  console.warn("DATABASE_URL is not set. Using dummy connection for build/pre-render.");
}

const sql = neon(process.env.DATABASE_URL || "postgres://localhost:5432/placeholder");

export const db = drizzle(sql, { schema });

export type DB = typeof db;
