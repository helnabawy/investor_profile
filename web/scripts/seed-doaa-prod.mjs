// One-off: copy Doaa Nabil's site from the LOCAL database to a remote Supabase project through its admin API.
// Non-destructive: aborts if the slug already exists on the target.
//   SEED_URL=https://<ref>.supabase.co SEED_SERVICE_KEY=<service key> SEED_PW='<password>' \
//   node scripts/seed-doaa-prod.mjs
// (Point SEED_URL/SEED_SERVICE_KEY at the local stack to rehearse it.)
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const { SEED_URL, SEED_SERVICE_KEY, SEED_PW } = process.env;
if (!SEED_URL || !SEED_SERVICE_KEY || !SEED_PW) throw new Error("Set SEED_URL, SEED_SERVICE_KEY and SEED_PW");
const TENANT = "d0a0a000-0000-4000-8000-000000000001";
const USER = "d0a0a000-0000-4000-8000-0000000000a1";
const EMAIL = "doaa_nabil@gmail.com";
const H = { apikey: SEED_SERVICE_KEY, Authorization: `Bearer ${SEED_SERVICE_KEY}`, "Content-Type": "application/json" };

const local = (table, col) =>
  JSON.parse(execFileSync("docker", ["exec", "supabase_db_estatesite", "psql", "-U", "postgres", "-tAc",
    `select coalesce(json_agg(t), '[]') from public.${table} t where ${col} = '${TENANT}'`]).toString());

async function call(method, path, body, extra = {}) {
  const r = await fetch(`${SEED_URL}${path}`, { method, headers: { ...H, ...extra.headers }, body: body && (extra.raw ?? JSON.stringify(body)) });
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status} ${await r.text()}`);
  return r;
}

if (process.env.SEED_DRY) {
  const t = local("tenants", "id")[0];
  console.log("dry run:", t.slug, Object.keys(t).join(","));
  for (const x of ["pages", "projects", "deals"]) console.log(x, local(x, "tenant_id").length, Object.keys(local(x, "tenant_id")[0]).includes("search") ? "(has search col, stripped)" : "");
  process.exit(0);
}
const exists = await (await call("GET", `/rest/v1/tenants?slug=eq.doaa-nabil&select=id`)).json();
if (exists.length) throw new Error("doaa-nabil already exists on the target; aborting");

const tenant = local("tenants", "id")[0];
tenant.theme.portraitUrl = `${SEED_URL}/storage/v1/object/public/media/${TENANT}/avatar.jpg?v=1`;
const strip = (rows) => rows.map(({ search, ...r }) => r);

await call("POST", "/auth/v1/admin/users", { id: USER, email: EMAIL, password: SEED_PW, email_confirm: true, user_metadata: { name: "Doaa Nabil" } });
await call("POST", `/storage/v1/object/media/${TENANT}/avatar.jpg`, true,
  { raw: readFileSync(new URL("../supabase/seeds/doaa-nabil-avatar.jpg", import.meta.url)), headers: { "Content-Type": "image/jpeg", "x-upsert": "true" } });
await call("POST", "/rest/v1/tenants", tenant);
await call("POST", "/rest/v1/tenant_members", { tenant_id: TENANT, user_id: USER, role: "owner" });
for (const t of ["pages", "projects", "deals"]) {
  const rows = strip(local(t, "tenant_id"));
  if (rows.length) await call("POST", `/rest/v1/${t}`, rows);
  console.log(t, rows.length);
}
console.log("done:", `${SEED_URL.includes("127.0.0.1") ? "http://localhost:3100/s/doaa-nabil" : "check www.onroaduae.com/doaa-nabil"}`);
