import { execSync } from "node:child_process";

const databaseUrl =
  process.env.STORAGE_POSTGRES_PRISMA_URL?.trim() ||
  process.env.STORAGE_DATABASE_URL?.trim() ||
  process.env.POSTGRES_PRISMA_URL?.trim() ||
  process.env.DATABASE_URL?.trim();

const directUrl =
  process.env.STORAGE_POSTGRES_URL_NON_POOLING?.trim() ||
  process.env.STORAGE_DATABASE_URL_UNPOOLED?.trim() ||
  process.env.POSTGRES_URL_NON_POOLING?.trim() ||
  process.env.DIRECT_URL?.trim() ||
  databaseUrl;

const env = {
  ...process.env,
  ...(databaseUrl ? { DATABASE_URL: databaseUrl } : {}),
  ...(directUrl ? { DIRECT_URL: directUrl } : {}),
};

const run = (cmd) => {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
};

run("npx prisma generate");
if (databaseUrl) {
  run("npx prisma db push");
}
run("npx next build");
