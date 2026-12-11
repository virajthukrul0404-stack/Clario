/* Purpose: Shared database runtime configuration checks. */

export function resolveDatabaseUrl() {
  return (
    process.env.STORAGE_POSTGRES_PRISMA_URL?.trim() ||
    process.env.STORAGE_DATABASE_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim() ||
    process.env.DATABASE_URL?.trim() ||
    ""
  );
}

export function resolveDirectDatabaseUrl() {
  return (
    process.env.STORAGE_POSTGRES_URL_NON_POOLING?.trim() ||
    process.env.STORAGE_DATABASE_URL_UNPOOLED?.trim() ||
    process.env.POSTGRES_URL_NON_POOLING?.trim() ||
    process.env.DIRECT_URL?.trim() ||
    resolveDatabaseUrl()
  );
}

export function isDatabaseConfigured() {
  return Boolean(resolveDatabaseUrl());
}

export const databaseConfigError =
  "This setup step is temporarily unavailable. Please try again shortly.";

export const databaseConfigLogMessage =
  "Database is not configured. Set DATABASE_URL in the local or deployment environment.";
