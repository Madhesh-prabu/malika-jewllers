/**
 * Production build (used by Vercel and `npm run build`).
 *
 * 1. Generates the Prisma client.
 * 2. If a database address is set, creates/updates the tables (prisma migrate deploy).
 * 3. Builds the Next.js site.
 *
 * Accepts the database address under the names Neon, Supabase and Vercel Postgres use.
 */
import { spawnSync } from "node:child_process";

const env = { ...process.env };
env.DATABASE_URL ||= env.POSTGRES_PRISMA_URL || env.POSTGRES_URL || "";
// Migrations need a direct (non-pooled) connection where one is offered.
env.DIRECT_URL ||= env.DATABASE_URL_UNPOOLED || env.POSTGRES_URL_NON_POOLING || env.DATABASE_URL;

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(" ")}`);
  const r = spawnSync(cmd, args, { stdio: "inherit", env, shell: process.platform === "win32" });
  if (r.status !== 0) process.exit(r.status ?? 1);
}

run("npx", ["prisma", "generate"]);
if (env.DATABASE_URL) run("npx", ["prisma", "migrate", "deploy"]);
else console.log("\nNo database address set — the site will use local files (fine on your own computer).");
run("npx", ["next", "build"]);
