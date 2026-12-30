// Dam's Guide — ekspò kote yo nan fichye JSON (data/places-XX.json). Woule chak jou pa GitHub Actions.
// Premye fwa: li tout (FULL). Apre sa: li sèlman sa ki chanje (updatedAt) + efasman yo (settings/dels).
import fs from "fs";
import path from "path";

export const ccOf = (dep) => {
  const d = String(dep || ""), k = d.indexOf("-"), p = k > 0 ? d.slice(0, k) : "";
  return p.length === 2 && p !== "ht" ? p : "ht";
};
const MAXSTR = 30000;
export function clean(v) {
  if (v && typeof v === "object") {
    if (typeof v.toMillis === "function") return v.toMillis();
    if (v._latitude !== undefined && v._longitude !== undefined) return { lat: v._latitude, lng: v._longitude };
    if (Array.isArray(v)) return v.map(clean);
    const o = {};
    for (const k of Object.keys(v)) o[k] = clean(v[k]);
    return o;
  }
  if (typeof v === "string" && v.length > MAXSTR) return "";
  return v;
}
export function toPlace(id, data) {
  const o = clean(data);
  o.id = id;
  return o;
}
const ms = (x) => (typeof x === "number" ? x : 0);
export const maxT = (p) => Math.max(0, ms(p.updatedAt), ms(p.createdAt));

const MAX_BYTES = Number(process.env.MAX_FILE_BYTES || 20e6); // Cloudflare Pages: 25 MB max pa fichye
export async function run(db, dir, opts = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const stF = path.join(dir, "_state.json");
  let st = {};
  try { st = JSON.parse(fs.readFileSync(stF, "utf8")); } catch {}
  let full = !!opts.full || !st.t;
  const dels = await db.collection("settings").doc("dels").get();
  const dd = dels.exists ? dels.data() : { n: 0, l: [] };
  const dn = dd.n || 0, dl = dd.l || [];
  if (!full && st.dn != null && dn - st.dn > dl.length) full = true;

  const big = new Set(full ? [] : st.big || []);
  const all = new Map();
  if (!full) {
    for (const f of fs.readdirSync(dir)) {
      if (!/^places-[a-z]{2}\.json$/.test(f)) continue;
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
      for (const p of j.p) all.set(p.id, p);
    }
    const since = new Date(Math.max(0, st.t - 120000));
    const snap = await db.collection("places").where("updatedAt", ">", since).get();
    snap.forEach((d) => all.set(d.id, toPlace(d.id, d.data())));
    for (const id of dl) all.delete(id);
  } else {
    const snap = await db.collection("places").get();
    snap.forEach((d) => all.set(d.id, toPlace(d.id, d.data())));
  }

  const by = {};
  for (const p of all.values()) { const c = ccOf(p.dep); if (big.has(c)) continue; (by[c] = by[c] || []).push(p); }
  let changed = 0, tAll = st.t || 0;
  const present = new Set();
  for (const cc of Object.keys(by)) {
    const arr = by[cc].sort((a, b) => (a.id < b.id ? -1 : 1));
    const t = arr.reduce((m, p) => Math.max(m, maxT(p)), 0);
    tAll = Math.max(tAll, t);
    const file = path.join(dir, "places-" + cc + ".json");
    present.add(path.basename(file));
    const body = JSON.stringify({ v: 1, cc, t, dn, p: arr });
    if (body.length > MAX_BYTES) { big.add(cc); continue; }
    let old = "";
    try { old = fs.readFileSync(file, "utf8"); } catch {}
    if (old !== body) { fs.writeFileSync(file, body); changed++; }
  }
  for (const f of fs.readdirSync(dir)) {
    if (/^places-[a-z]{2}\.json$/.test(f) && !present.has(f)) { fs.unlinkSync(path.join(dir, f)); changed++; }
  }
  for (const c of big) { try { fs.unlinkSync(path.join(dir, "places-" + c + ".json")); changed++; } catch {} }
  fs.writeFileSync(stF, JSON.stringify({ t: tAll, dn, big: [...big].sort(), at: Date.now() }));
  return { full, total: all.size, countries: Object.keys(by).length, big: [...big].sort(), changed };
}

if (process.argv[1] && process.argv[1].endsWith("export-places.mjs") && process.env.FIREBASE_SERVICE_ACCOUNT) {
  const admin = (await import("firebase-admin")).default;
  admin.initializeApp({ credential: admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)) });
  const r = await run(admin.firestore(), "data", { full: process.env.FULL === "1" });
  console.log(JSON.stringify(r));
  process.exit(0);
}
