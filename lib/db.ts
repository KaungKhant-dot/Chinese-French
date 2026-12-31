import "server-only";
import postgres, { type Sql } from "postgres";
import type { User } from "@/lib/types";

// Single hardcoded learner UUID for Slice 1 (matches db/seed.sql)
export const TEST_USER_ID = "00000000-0000-4000-8000-000000000001";

const globalForDb = globalThis as unknown as {
  sql: Sql | undefined;
};

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}

export function getDb(): Sql {
  if (globalForDb.sql) {
    return globalForDb.sql;
  }

  const databaseUrl = process.env.DATABASE_URL?.trim();

  if (!databaseUrl) {
    throw new Error(
      "Missing DATABASE_URL environment variable. Add your pooled Neon PostgreSQL URI to .env.local."
    );
  }

  const isLocalDatabase =
    databaseUrl.includes("localhost") || databaseUrl.includes("127.0.0.1");

  const client = postgres(databaseUrl, {
    ssl: isLocalDatabase ? false : "require",
    // Required for transaction-mode connection poolers (Neon PgBouncer / Supabase Supavisor)
    prepare: false,
    // Minimal footprint for 5-user scale & Vercel serverless functions
    max: 5,
    idle_timeout: 20,
    connect_timeout: 10,
  });

  if (process.env.NODE_ENV !== "production") {
    globalForDb.sql = client;
  }

  return client;
}

/**
 * Resolves the single Slice 1 test learner:
 * 1. Uses TEST_USER_ID if present in `users`.
 * 2. Falls back to the first seeded learner row in `users` (if seeded with gen_random_uuid()).
 * 3. Auto-creates the TEST_USER_ID row if `users` is empty.
 */
export async function getTestUser(): Promise<User> {
  const sql = getDb();

  const byTestId = await sql<User[]>`
    SELECT
      id,
      name,
      email,
      target_language,
      COALESCE(current_streak, 0) AS current_streak,
      COALESCE(total_xp, 0) AS total_xp,
      last_active_date::text AS last_active_date
    FROM users
    WHERE id = ${TEST_USER_ID}
    LIMIT 1
  `;

  if (byTestId[0]) {
    return byTestId[0];
  }

  const existing = await sql<User[]>`
    SELECT
      id,
      name,
      email,
      target_language,
      COALESCE(current_streak, 0) AS current_streak,
      COALESCE(total_xp, 0) AS total_xp,
      last_active_date::text AS last_active_date
    FROM users
    ORDER BY created_at ASC
    LIMIT 1
  `;

  if (existing[0]) {
    return existing[0];
  }

  const inserted = await sql<User[]>`
    INSERT INTO users (id, name, email, target_language, current_streak, total_xp)
    VALUES (${TEST_USER_ID}, 'Test Learner', 'learner@example.com', 'chinese', 0, 0)
    ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
    RETURNING
      id,
      name,
      email,
      target_language,
      COALESCE(current_streak, 0) AS current_streak,
      COALESCE(total_xp, 0) AS total_xp,
      last_active_date::text AS last_active_date
  `;

  return inserted[0];
}
