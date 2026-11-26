// Run one SQL migration file in a single transaction:
//   node scripts/migrate.mjs migrations/012_listing_type.sql
// Uses DATABASE_URL from the environment, otherwise from .dev.vars. The password is never printed.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const file = process.argv[2];
if (!file) throw new Error("Usage: node scripts/migrate.mjs <file.sql>");

const url = process.env.DATABASE_URL || readFileSync(".dev.vars", "utf8").match(/^DATABASE_URL=["']?([^"'\r\n]+)/m)?.[1];
if (!url) throw new Error("DATABASE_URL is not set in the environment or in .dev.vars");

// Enough for plain migrations: no semicolons inside strings or function bodies.
const statements = readFileSync(file, "utf8").replace(/^\s*--.*$/gm, "").split(";").map((s) => s.trim()).filter(Boolean);

console.log(`Database host: ${new URL(url).hostname}`);
const sql = neon(url);
await sql.transaction(statements.map((s) => sql.query(s)));
console.log(`Applied ${statements.length} statements from ${file}`);

if (file.endsWith("012_listing_type.sql")) {
  console.table(await sql`SELECT listing_type, status, left(title, 60) AS title FROM properties WHERE address_line = '388 Hùng Vương' ORDER BY created_at`);
}
