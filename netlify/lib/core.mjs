// Shared order logic for the Dabbetha trial app.
// Pure functions that take a key/value `store` with get/setJSON/list/delete,
// so the same code runs on Netlify Blobs and in the local test server.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

export const TYPES = ["repair", "part", "service", "sub"];
// Step counts per order type (index of the last step = done).
export const STEPS = { repair: 8, part: 5, service: 5, sub: 3 };
const MAX_LIST = 500;

// On Cloudflare the worker hands its env (vars and secrets) in with useEnv().
let envSource = null;
export const useEnv = (e) => { envSource = e || null; };
const env = (k) => {
  if (envSource && envSource[k] != null) return envSource[k];
  try { const v = globalThis.Netlify?.env?.get(k); if (v != null) return v; } catch {}
  return process.env[k];
};

export const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

const toLatinDigits = (s) =>
  String(s).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g, (d) => "۰۱۲۳۴۵۶۷۸۹".indexOf(d));

export function normPhone(p) {
  let s = toLatinDigits(p || "").replace(/[\s\-()+]/g, "");
  if (s.startsWith("00966")) s = "0" + s.slice(5);
  else if (s.startsWith("966")) s = "0" + s.slice(3);
  else if (/^5\d{8}$/.test(s)) s = "0" + s;
  return /^05\d{8}$/.test(s) ? s : null;
}

export const clean = (v, max) => {
  if (typeof v !== "string") return "";
  return v.replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
};
export const pair = (v, max = 120) =>
  Array.isArray(v) ? [clean(v[0], max), clean(v[1] ?? v[0], max)] : [clean(v, max), clean(v, max)];

export const hash = (t) => createHash("sha256").update(String(t)).digest("hex");
export const sameHash = (a, b) => {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

function newCode() {
  const n = randomBytes(3).readUIntBE(0, 3) % 90000 + 10000;
  return String(n);
}

// Strip private fields before sending to a customer.
function forCustomer(o) {
  // report: the workshop's own price stays with the owner; held files wait for him.
  const { tokenHash, contact, ip, uk, dk, report, ...rest } = o;
  return { ...rest, contact: { name: contact?.name }, media: (o.media || []).filter((m) => !m.hold) };
}

export function validateNew(body) {
  const errors = [];
  if (!body || typeof body !== "object") return { errors: ["body"] };
  const type = TYPES.includes(body.type) ? body.type : null;
  if (!type) errors.push("type");
  const c = body.contact || {};
  const name = clean(c.name, 60);
  if (name.length < 2) errors.push("name");
  const phone = normPhone(c.phone);
  if (!phone) errors.push("phone");
  const area = clean(c.area, 60);
  if (area.length < 2) errors.push("area");
  const address = clean(c.address, 200);
  if (body.terms !== true) errors.push("terms");
  const title = pair(body.title, 80);
  if (!title[0]) errors.push("title");
  const d = body.details && typeof body.details === "object" ? body.details : {};
  const details = {};
  for (const [k, v] of Object.entries(d).slice(0, 20)) {
    const key = clean(k, 30).replace(/[^a-zA-Z0-9_]/g, "");
    if (!key) continue;
    if (typeof v === "number" && Number.isFinite(v)) details[key] = Math.max(0, Math.min(v, 1e6));
    else if (typeof v === "boolean") details[key] = v;
    else details[key] = pair(v, 300);
  }
  const estimate = Number.isFinite(body.estimate) ? Math.max(0, Math.min(Math.round(body.estimate), 1e6)) : null;
  return {
    errors,
    order: { type, title, details, estimate, contact: { name, phone, area, address }, towAck: body.towAck === true },
  };
}

// `after(rec)` runs once the order is saved (e.g. owner notification); its
// errors never affect the order. `prep(rec)` may change the record before it
// is saved (e.g. link it to a price request).
export async function createOrder(store, body, ip = "", after = null, prep = null) {
  const { errors, order } = validateNew(body);
  if (errors.length) return json({ error: "invalid", fields: errors }, 400);
  const id = randomBytes(12).toString("base64url");
  const token = randomBytes(24).toString("base64url");
  const now = new Date().toISOString();
  const rec = {
    ...order,
    id,
    code: newCode(),
    step: 0,
    cancelled: false,
    adminNote: "",
    adminPrice: null,
    approvedAt: null,
    history: [{ step: 0, at: now }],
    createdAt: now,
    updatedAt: now,
    tokenHash: hash(token),
    tk: randomBytes(18).toString("base64url"), // tracking page link
    uk: randomBytes(18).toString("base64url"), // workshop upload link
    dk: randomBytes(18).toString("base64url"), // tow driver link
    media: [],
    ip: ip ? hash(ip).slice(0, 16) : "",
  };
  if (prep) await prep(rec);
  // Payment steps (no payment gateway yet: the owner marks them paid in admin).
  // first: paid before the tow truck moves; fix: the repair, after the customer approves.
  if (rec.type === "repair") rec.pay = { first: { a: rec.estimate, paid: false } };
  await store.setJSON(`o/${id}`, rec);
  if (after) { try { after(rec); } catch {} }
  return json({ order: forCustomer(rec), token }, 201);
}

// Customer reads their own orders: list of {id, token}.
export async function readMine(store, items) {
  if (!Array.isArray(items)) return json({ error: "invalid" }, 400);
  const out = [];
  for (const it of items.slice(0, 50)) {
    if (!it || typeof it.id !== "string" || typeof it.token !== "string") continue;
    if (!/^[\w-]{10,40}$/.test(it.id)) continue;
    const o = await store.get(`o/${it.id}`, { type: "json" });
    if (o && sameHash(o.tokenHash, hash(it.token))) out.push(forCustomer(o));
  }
  return json({ orders: out });
}

// The customer's own order: by the token kept in their app, or by the
// tracking key from the link we sent them (track.html).
async function ownOrder(store, id, token, k) {
  if (typeof id !== "string" || !/^[\w-]{10,40}$/.test(id)) return null;
  const o = await store.get(`o/${id}`, { type: "json" });
  if (!o) return null;
  if (typeof token === "string" && token && sameHash(o.tokenHash, hash(token))) return o;
  if (typeof k === "string" && k && o.tk && sameHash(o.tk, k)) return o;
  return null;
}
const modeOf = (o) => { const m = o.details && o.details.mode; return Array.isArray(m) ? m[0] : m; };
export const isMobile = (o) => o.type === "repair" && modeOf(o) === "mobile";
const waitingPrice = (o) => o.type === "repair" && o.step === 4 && !o.cancelled && o.adminPrice != null;

// Customer approves the final price on a repair order that waits for it (step 4).
// With an inspection report, the customer approves the problem they asked about and may
// tick other problems the workshop found (pick: their indexes); the total follows.
export async function approve(store, id, token, k, pick, later) {
  const o = await ownOrder(store, id, token, k);
  if (!o) return json({ error: "not_found" }, 404);
  if (!waitingPrice(o)) return json({ error: "not_waiting" }, 409);
  const now = new Date().toISOString();
  let total = o.adminPrice;
  if (o.offer && Array.isArray(o.offer.items) && o.offer.items.length) {
    const n = o.offer.items.length;
    const picks = [...new Set(Array.isArray(pick) ? pick : [])].filter((i) => Number.isInteger(i) && i > 0 && i < n).sort((a, b) => a - b);
    o.picked = picks;
    // «ضبّطها قريب»: less urgent problems the customer wants fixed later (nothing to pay now)
    o.later = [...new Set(Array.isArray(later) ? later : [])].filter((i) => Number.isInteger(i) && i > 0 && i < n && !picks.includes(i) && o.offer.items[i].adv !== "now").sort((a, b) => a - b);
    total = o.offer.items[0].p + picks.reduce((t, i) => t + o.offer.items[i].p, 0);
    o.approvedTotal = total;
  }
  o.step = 5;
  o.approvedAt = now;
  o.updatedAt = now;
  o.pay = { ...(o.pay || {}), fix: { a: total, paid: false } };
  o.history.push({ step: 5, at: now, by: "customer" });
  await store.setJSON(`o/${id}`, o);
  return json({ order: forCustomer(o) });
}

// Customer says no to the final price: the car goes back (step 6), nothing more to pay.
// With a mobile inspector there is no car to bring back, so the order ends.
export async function reject(store, id, token, k) {
  const o = await ownOrder(store, id, token, k);
  if (!o) return json({ error: "not_found" }, 404);
  if (!waitingPrice(o)) return json({ error: "not_waiting" }, 409);
  const now = new Date().toISOString();
  const to = isMobile(o) ? (STEPS.repair - 1) : 6;
  o.step = to;
  o.rejected = true;
  o.rejectedAt = now;
  o.updatedAt = now;
  o.history.push({ step: to, at: now, by: "customer", rejected: true });
  await store.setJSON(`o/${id}`, o);
  return json({ order: forCustomer(o) });
}

// Customer rates a finished order (1 to 5 stars), once. Ratings of service
// partners (e.g. mobile inspectors) add up in settings/ratings, by partner id.
const RATE_KEY = "settings/ratings";
export async function rate(store, id, token, k, stars) {
  const o = await ownOrder(store, id, token, k);
  if (!o) return json({ error: "not_found" }, 404);
  const s = Number(stars);
  if (!Number.isInteger(s) || s < 1 || s > 5) return json({ error: "invalid" }, 400);
  if (o.cancelled || o.step < (STEPS[o.type] || 5) - 1) return json({ error: "not_done" }, 409);
  if (o.rating) return json({ error: "already" }, 409);
  const now = new Date().toISOString();
  o.rating = { s, at: now };
  o.updatedAt = now;
  await store.setJSON(`o/${id}`, o);
  // who gets the stars: the partner (pid), or the workshop of a tow repair (by its Arabic name)
  const first = (v) => (Array.isArray(v) ? v[0] : v);
  const pid = o.details && first(o.details.pid);
  const shop = o.type === "repair" && !isMobile(o) && o.details && first(o.details.shop);
  const who = pid || (shop ? `w:${shop}` : "");
  if (who) {
    const r = (await store.get(RATE_KEY, { type: "json" })) || {};
    const c = r[who] || { sum: 0, n: 0 };
    r[who] = { sum: c.sum + s, n: c.n + 1 };
    await store.setJSON(RATE_KEY, r);
  }
  return json({ order: forCustomer(o) });
}
const ratingsOf = async (store) => (await store.get(RATE_KEY, { type: "json" })) || {};
const avg = (c) => (c && c.n ? { a: Math.round((c.sum / c.n) * 10) / 10, n: c.n } : null);

export function adminConfigured() {
  const p = env("ADMIN_PASSWORD");
  return typeof p === "string" && p.length >= 8;
}

export function checkAdmin(req) {
  const p = env("ADMIN_PASSWORD");
  if (typeof p !== "string" || p.length < 8) return "not_configured";
  const given = req.headers.get("x-admin-key") || "";
  return sameHash(hash(given), hash(p)) ? "ok" : "denied";
}

export async function adminList(store) {
  const { blobs } = await store.list({ prefix: "o/" });
  const keys = blobs.map((b) => b.key).slice(0, MAX_LIST);
  const orders = (await Promise.all(keys.map((k) => store.get(k, { type: "json" })))).filter(Boolean);
  // Orders made before the tracking page get their link keys here.
  await Promise.all(orders.filter((o) => !o.tk || !o.uk || !o.dk || !Array.isArray(o.media)).map((o) => {
    o.tk ||= randomBytes(18).toString("base64url");
    o.uk ||= randomBytes(18).toString("base64url");
    o.dk ||= randomBytes(18).toString("base64url");
    if (!Array.isArray(o.media)) o.media = [];
    return store.setJSON(`o/${o.id}`, o);
  }));
  orders.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return json({ orders: orders.map(({ tokenHash, ip, ...o }) => o) });
}

export async function adminUpdate(store, id, body) {
  if (typeof id !== "string" || !/^[\w-]{10,40}$/.test(id)) return json({ error: "not_found" }, 404);
  const o = await store.get(`o/${id}`, { type: "json" });
  if (!o) return json({ error: "not_found" }, 404);
  const now = new Date().toISOString();
  if (body && Number.isInteger(body.step)) {
    const max = (STEPS[o.type] || 5) - 1;
    const s = Math.max(0, Math.min(body.step, max));
    if (s !== o.step) { o.step = s; o.history.push({ step: s, at: now, by: "admin" }); }
  }
  if (body && typeof body.cancelled === "boolean" && body.cancelled !== o.cancelled) {
    o.cancelled = body.cancelled;
    o.history.push({ step: o.step, at: now, by: "admin", cancelled: o.cancelled });
  }
  if (body && typeof body.adminNote === "string") o.adminNote = clean(body.adminNote, 400);
  if (body && body.paid && typeof body.paid === "object") {
    for (const w of ["first", "fix"]) {
      if (typeof body.paid[w] !== "boolean" || !o.pay || !o.pay[w]) continue;
      o.pay[w].paid = body.paid[w];
      o.pay[w].at = body.paid[w] ? now : null;
      // tow and inspection paid: the tow truck sets off
      if (w === "first" && body.paid[w] && o.type === "repair" && o.step === 0 && !o.cancelled && !Number.isInteger(body.step)) {
        o.step = 1; o.history.push({ step: 1, at: now, by: "auto" });
      }
    }
  }
  if (body && "adminPrice" in body) {
    const p = Number(body.adminPrice), before = o.adminPrice;
    o.adminPrice = body.adminPrice === null || body.adminPrice === "" || !Number.isFinite(p) ? null : Math.max(0, Math.min(Math.round(p), 1e6));
    // a final price saved on a repair order: it now waits for the customer's OK (step 4)
    if (before == null && o.adminPrice != null && o.type === "repair" && o.step < 4 && !o.cancelled) {
      o.step = 4; o.history.push({ step: 4, at: now, by: "auto" });
    }
  }
  // the owner sends the inspection report with his prices: items[0] is the problem the
  // customer asked about, its price is the repair price; the others are extras to tick.
  if (body && body.offer && typeof body.offer === "object") {
    const list = Array.isArray(body.offer.items) ? body.offer.items.slice(0, 10) : [];
    const items = list.map((x, i) => ({
      d: clean(x && x.d, 300),
      p: Math.max(0, Math.min(Math.round(Number(toLatinDigits(String((x && x.p) ?? "")))) || 0, 1e6)),
      adv: i === 0 ? "now" : ["now", "soon", "later"].includes(x && x.adv) ? x.adv : "soon",
    })).filter((x) => x.d);
    if (items.length) { o.offer = { items }; o.adminPrice = items[0].p; delete o.picked; delete o.later; delete o.approvedTotal; }
  }
  // the owner approved the workshop's inspection report: its files show to the customer,
  // and the photo of the workshop's own sheet only if he chose to share it
  if (body && body.release === true) {
    (o.media || []).forEach((m) => { if (m.hold && (!m.sheet || body.shareSheet === true)) delete m.hold; });
    if (o.report) o.report.sent = now;
  }
  o.history = o.history.slice(-40);
  o.updatedAt = now;
  await store.setJSON(`o/${id}`, o);
  const { tokenHash, ip, ...safe } = o;
  return json({ order: safe });
}

export async function adminDelete(store, id) {
  if (typeof id !== "string" || !/^[\w-]{10,40}$/.test(id)) return json({ error: "not_found" }, 404);
  await store.delete(`o/${id}`);
  return json({ ok: true });
}

export async function readBody(req, max = 20000) {
  const t = await req.text();
  if (t.length > max) throw new Error("too_large");
  return JSON.parse(t || "{}");
}

// Workshop WhatsApp numbers, kept with the orders data (admin only).
const SHOPS_KEY = "settings/shops";
export function waNumber(p) {
  let d = toLatinDigits(p || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2);
  if (/^05\d{8}$/.test(d)) d = "966" + d.slice(1);
  else if (/^5\d{8}$/.test(d)) d = "966" + d;
  return /^\d{8,15}$/.test(d) ? d : null;
}
export async function getShops(store) {
  const s = (await store.get(SHOPS_KEY, { type: "json" })) || {};
  return json({ phones: s.phones || {} });
}
export async function setShops(store, body) {
  const src = body && typeof body.phones === "object" && body.phones ? body.phones : null;
  if (!src) return json({ error: "bad_request" }, 400);
  const phones = {};
  for (const [k, v] of Object.entries(src).slice(0, 50)) {
    const name = clean(k, 60);
    if (!name) continue;
    const n = waNumber(v);
    if (n === null) return json({ error: "bad_phone", shop: name }, 400);
    if (n) phones[name] = n;
  }
  await store.setJSON(SHOPS_KEY, { phones, updatedAt: new Date().toISOString() });
  return json({ phones });
}

// Service companies the customer can pick from (e.g. several wash companies),
// each with its own prices per service. Phones stay admin only.
const PROV_KEY = "settings/providers";
function cleanProviders(src) {
  if (!Array.isArray(src)) return null;
  const list = [];
  for (const p of src.slice(0, 60)) {
    if (!p || typeof p !== "object") continue;
    const name = clean(p.name, 60);
    const cat = clean(p.cat, 20).replace(/[^a-zA-Z0-9_]/g, "");
    if (!name || !cat) continue;
    const phone = p.phone ? waNumber(p.phone) : "";
    if (phone === null) return { error: "bad_phone", name };
    const prices = {};
    if (p.prices && typeof p.prices === "object") {
      for (const [k, v] of Object.entries(p.prices).slice(0, 60)) {
        const key = clean(k, 20).replace(/[^a-zA-Z0-9_]/g, "");
        const n = Number(v);
        if (key && v !== "" && v !== null && Number.isFinite(n) && n >= 0) prices[key] = Math.min(Math.round(n), 1e5);
      }
    }
    const id = typeof p.id === "string" && /^[\w-]{4,20}$/.test(p.id) ? p.id : randomBytes(6).toString("base64url");
    // a rating from elsewhere that the owner typed in, with its source (e.g. Google reviews)
    const gr = p.gr === "" || p.gr == null ? NaN : Number(p.gr), gn = p.gn === "" || p.gn == null ? NaN : Number(p.gn);
    const ext = Number.isFinite(gr) && gr >= 1 && gr <= 5
      ? { gr: Math.round(gr * 10) / 10, gn: Number.isFinite(gn) && gn >= 0 ? Math.min(Math.round(gn), 1e6) : null, gs: clean(p.gs, 30) }
      : {};
    list.push({ id, name, cat, phone, cp: clean(p.cp, 60), active: p.active !== false, prices, ...ext });
  }
  return { list };
}
export async function getProvidersAdmin(store) {
  const s = (await store.get(PROV_KEY, { type: "json" })) || {};
  const r = await ratingsOf(store);
  return json({ providers: (s.list || []).map((p) => ({ ...p, cr: avg(r[p.id]) })) });
}
export async function setProviders(store, body) {
  const r = cleanProviders(body && body.providers);
  if (!r) return json({ error: "bad_request" }, 400);
  if (r.error) return json({ error: r.error, name: r.name }, 400);
  await store.setJSON(PROV_KEY, { list: r.list, updatedAt: new Date().toISOString() });
  const rt = await ratingsOf(store);
  return json({ providers: r.list.map((p) => ({ ...p, cr: avg(rt[p.id]) })) });
}
export async function getProvidersPublic(store) {
  const s = (await store.get(PROV_KEY, { type: "json" })) || {};
  const r = await ratingsOf(store);
  // cr: average of our customers' ratings; gr/gn/gs: a rating from elsewhere with its source
  return json({ providers: (s.list || []).filter((p) => p.active).map(({ phone, cp, ...p }) => ({ ...p, cr: avg(r[p.id]) })) });
}

// Site content the owner edits in admin: service names, descriptions, prices,
// visibility (catalog), and the districts list (areas). Stored as overrides on
// top of the built-in data in public/data.js.
const CAT_KEY = "settings/catalog", AREAS_KEY = "settings/areas";
const num = (v, max = 1e5) => {
  if (v === null || v === "" || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), max) : null;
};
function cleanCatalog(src) {
  if (!src || typeof src !== "object" || Array.isArray(src)) return null;
  const items = {};
  for (const [k, v] of Object.entries(src).slice(0, 400)) {
    const key = clean(k, 12).replace(/[^a-zA-Z0-9_]/g, "");
    if (!key || !v || typeof v !== "object") continue;
    const o = {};
    if (v.n) o.n = pair(v.n, 80);
    if (v.d) o.d = pair(v.d, 300);
    if ("p" in v) o.p = num(v.p);
    if (v.off === true) o.off = true;
    if (v.del === true) o.del = true;
    if (v.cat) { o.cat = clean(v.cat, 20).replace(/[^a-zA-Z0-9_]/g, ""); o.mode = v.mode === "tow" ? "tow" : "home"; }
    if (Array.isArray(v.pp)) o.pp = [0, 1, 2].map((i) => num(v.pp[i]) ?? 0);
    if ("inst" in v) o.inst = num(v.inst);
    if (v.c) o.c = pair(v.c, 200);
    if (v.v) o.v = pair(v.v, 120);
    if (Array.isArray(v.r)) o.r = [num(v.r[0]) ?? 0, num(v.r[1]) ?? 0];
    if ("warn" in v) o.warn = v.warn === true;
    // emergency section (c_emg): hours [from, to] and arrival minutes per service
    if (Array.isArray(v.h)) o.h = [0, 1].map((i) => Math.min(23, Math.max(0, Math.round(num(v.h[i]) ?? 0))));
    if (v.t && typeof v.t === "object" && !Array.isArray(v.t)) {
      const t = {};
      for (const [tk, tv] of Object.entries(v.t).slice(0, 40)) {
        const kk = clean(tk, 12).replace(/[^a-zA-Z0-9_]/g, ""), m = num(tv);
        if (kk && m != null) t[kk] = Math.min(600, Math.max(0, Math.round(m)));
      }
      o.t = t;
    }
    if (o.c && !o.c[0]) delete o.c;
    if (o.v && !o.v[0]) delete o.v;
    if (o.n && !o.n[0]) delete o.n;
    if (o.d && !o.d[0]) delete o.d;
    items[key] = o;
  }
  return items;
}
function cleanAreas(src) {
  if (!Array.isArray(src)) return null;
  const out = [];
  for (const a of src.slice(0, 300)) {
    if (!Array.isArray(a)) continue;
    const ar = clean(a[0], 40), en = clean(a[1] || a[0], 40) || ar;
    if (ar.length < 2) continue;
    const lat = Number(a[2]), lng = Number(a[3]);
    const geo = Number.isFinite(lat) && Number.isFinite(lng) && lat > 20.5 && lat < 22.8 && lng > 38.6 && lng < 39.8;
    out.push(geo ? [ar, en, Math.round(lat * 1e4) / 1e4, Math.round(lng * 1e4) / 1e4] : [ar, en]);
  }
  return out;
}
async function readSetting(store, key) { return (await store.get(key, { type: "json" })) || null; }
export async function getSite(store) {
  const [c, a, w, z] = await Promise.all([readSetting(store, CAT_KEY), readSetting(store, AREAS_KEY), publicWorkshops(store), readSetting(store, "settings/biz")]);
  // biz: the owner's business WhatsApp, shown under «انضم إلينا» when set.
  return json({ catalog: (c && c.items) || {}, areas: (a && a.list) || null, workshops: w && w.length ? w : null, biz: (z && z.wa) || "" });
}
export async function setCatalog(store, body) {
  const items = cleanCatalog(body && body.catalog);
  if (!items) return json({ error: "bad_request" }, 400);
  await store.setJSON(CAT_KEY, { items, updatedAt: new Date().toISOString() });
  return json({ catalog: items });
}
export async function setAreas(store, body) {
  if (body && body.areas === null) { await store.delete(AREAS_KEY); return json({ areas: null }); }
  const list = cleanAreas(body && body.areas);
  if (!list || !list.length) return json({ error: "bad_request" }, 400);
  await store.setJSON(AREAS_KEY, { list, updatedAt: new Date().toISOString() });
  return json({ areas: list });
}

// Workshops for tow repair, managed by the owner in admin. Phones stay admin only.
const WS_KEY = "settings/workshops";
function cleanWorkshops(src) {
  if (!Array.isArray(src)) return null;
  const list = [];
  for (const w of src.slice(0, 100)) {
    if (!w || typeof w !== "object") continue;
    const n = pair(w.n, 60);
    if (!n[0]) continue;
    const a = pair(w.a, 40);
    const phone = w.phone ? waNumber(w.phone) : "";
    if (phone === null) return { error: "bad_phone", name: n[0] };
    const cp = clean(w.cp, 60);
    const r = w.r === "" || w.r == null ? NaN : Number(w.r);
    const id = typeof w.id === "string" && /^[\w-]{4,20}$/.test(w.id) ? w.id : randomBytes(6).toString("base64url");
    // r: a rating from elsewhere that the owner typed in, gn: how many reviews, gs: where (e.g. Google)
    const gn = w.gn === "" || w.gn == null ? NaN : Number(w.gn);
    list.push({ id, n, a, r: Number.isFinite(r) && r >= 0 && r <= 5 ? String(Math.round(r * 10) / 10) : "", gn: Number.isFinite(gn) && gn >= 0 ? Math.min(Math.round(gn), 1e6) : null, gs: clean(w.gs, 30), spec: w.spec === true || w.spec === 1, phone, cp, active: w.active !== false });
  }
  return { list };
}
export async function getWorkshopsAdmin(store) {
  const s = (await store.get(WS_KEY, { type: "json" })) || null;
  const rt = await ratingsOf(store);
  return json({ workshops: s ? s.list.map((w) => ({ ...w, cr: avg(rt[`w:${w.n[0]}`]) })) : null });
}
export async function setWorkshops(store, body) {
  const r = cleanWorkshops(body && body.workshops);
  if (!r || !r.list.length) return json({ error: "bad_request" }, 400);
  if (r.error) return json({ error: r.error, name: r.name }, 400);
  await store.setJSON(WS_KEY, { list: r.list, updatedAt: new Date().toISOString() });
  return json({ workshops: r.list });
}
export async function publicWorkshops(store) {
  const s = await store.get(WS_KEY, { type: "json" });
  if (!s) return null;
  const rt = await ratingsOf(store);
  // cr: average of our customers' ratings for this workshop
  return s.list.filter((w) => w.active).map(({ phone, cp, active, ...w }) => ({ ...w, cr: avg(rt[`w:${w.n[0]}`]) }));
}

// Tow trucks (companies or drivers), admin only.
const TOW_KEY = "settings/tows";
const TOW_TYPES = ["flat", "hyd", "box"];
function cleanTows(src) {
  if (!Array.isArray(src)) return null;
  const list = [];
  for (const t of src.slice(0, 100)) {
    if (!t || typeof t !== "object") continue;
    const name = clean(t.name, 60);
    if (!name) continue;
    const phone = t.phone ? waNumber(t.phone) : "";
    if (phone === null) return { error: "bad_phone", name };
    const types = Array.isArray(t.types) ? t.types.filter((x) => TOW_TYPES.includes(x)) : [];
    const areas = Array.isArray(t.areas) ? [...new Set(t.areas.map((a) => clean(a, 40)).filter(Boolean))].slice(0, 100) : [];
    const id = typeof t.id === "string" && /^[\w-]{4,20}$/.test(t.id) ? t.id : randomBytes(6).toString("base64url");
    list.push({ id, name, cp: clean(t.cp, 60), phone, types, areas, active: t.active !== false });
  }
  return { list };
}
export async function getTows(store) {
  const s = (await store.get(TOW_KEY, { type: "json" })) || {};
  return json({ tows: s.list || [] });
}
export async function setTows(store, body) {
  const r = cleanTows(body && body.tows);
  if (!r) return json({ error: "bad_request" }, 400);
  if (r.error) return json({ error: r.error, name: r.name }, 400);
  await store.setJSON(TOW_KEY, { list: r.list, updatedAt: new Date().toISOString() });
  return json({ tows: r.list });
}

// «انضم إلينا»: workshops and service providers apply from the site, and the
// owner accepts or deletes them in admin. Kept admin only (names and numbers).
export const JOIN_TYPES = ["shop", "wash", "road", "acc", "tow", "insp"];
const MAX_JOINS = 300;
export async function createJoin(store, body, ip = "") {
  const b = body && typeof body === "object" ? body : {};
  const errors = [];
  const type = JOIN_TYPES.includes(b.type) ? b.type : null;
  if (!type) errors.push("type");
  const biz = clean(b.biz, 60);
  if (biz.length < 2) errors.push("biz");
  const name = clean(b.name, 60);
  if (name.length < 2) errors.push("name");
  const phone = normPhone(b.phone);
  if (!phone) errors.push("phone");
  const area = clean(b.area, 40);
  if (area.length < 2) errors.push("area");
  if (errors.length) return json({ error: "invalid", fields: errors }, 400);
  const { blobs } = await store.list({ prefix: "j/" });
  if (blobs.length >= MAX_JOINS) return json({ error: "full" }, 503);
  const id = randomBytes(9).toString("base64url");
  const now = new Date().toISOString();
  await store.setJSON(`j/${id}`, { id, type, biz, name, phone, area, createdAt: now, ip: ip ? hash(ip).slice(0, 16) : "" });
  return json({ ok: true }, 201);
}
export async function adminJoins(store) {
  const { blobs } = await store.list({ prefix: "j/" });
  const list = (await Promise.all(blobs.slice(0, MAX_JOINS).map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return json({ joins: list.map(({ ip, ...j }) => j) });
}
export async function adminDeleteJoin(store, id) {
  if (typeof id !== "string" || !/^[\w-]{6,30}$/.test(id)) return json({ error: "not_found" }, 404);
  await store.delete(`j/${id}`);
  return json({ ok: true });
}
