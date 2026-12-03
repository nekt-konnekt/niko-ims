import "server-only";
import { neon } from "@neondatabase/serverless";

export function getDb() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured. Add your Neon development connection string to .env.local.");
  }

  return neon(connectionString);
}
