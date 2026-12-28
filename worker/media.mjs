// Order tracking page, photos and videos per step, and the workshop upload link.
// Order records live in D1 (via the kv store); the files live in Workers KV
// (binding MEDIA), one value per file, up to MAX_BYTES each.
import { randomBytes } from "node:crypto";
import { json, STEPS, waNumber, hash, sameHash } from "../netlify/lib/core.mjs";

export const MAX_BYTES = 25_000_000; // KV allows 25 MiB per value
const MAX_FILES = 40;
const TYPES = {
  "image/jpeg": "image", "image/png": "image", "image/webp": "image", "image/heic": "image", "image/heif": "image",
  "video/mp4": "video", "video/quicktime": "video", "video/webm": "video", "video/3gpp": "video",
};
const ID = /^[\w-]{10,40}$/, KEY = /^[\w-]{16,40}$/, MK = /^[\w-]{8,24}$/;
export const MAX_CUSTOMER_FILES = 5;
const rnd = (n) => randomBytes(n).toString("base64url");
const eq = (a, b) => typeof a === "string" && typeof b === "string" && a.length === b.length &&
  [...a].reduce((x, c, i) => x | (c.charCodeAt(0) ^ b.charCodeAt(i)), 0) === 0;
const lastStep = (o) => (STEPS[o.type] || 5) - 1;
export const isClosed = (o) => !!o.cancelled || o.step >= lastStep(o);

// Give an order its tracking key (customer link) and upload key (workshop link).
export function ensureKeys(o) {
  let changed = false;
  if (!o.tk) { o.tk = rnd(18); changed = true; }
  if (!o.uk) { o.uk = rnd(18); changed = true; }
  if (!Array.isArray(o.media)) { o.media = []; changed = true; }
  return changed;
}

async function load(store, id) {
  if (typeof id !== "string" || !ID.test(id)) return null;
  return store.get(`o/${id}`, { type: "json" });
}

const pick = (v) => (Array.isArray(v) ? v : v ? [v, v] : null);
// What the tracking page shows: no phone, no name, no address, no keys.
function trackView(o) {
  const d = o.details || {};
  return {
    id: o.id, code: o.code, type: o.type, title: o.title, step: o.step, cancelled: !!o.cancelled,
    adminNote: o.adminNote || "", adminPrice: o.type === "repair" && o.step === 4 ? o.adminPrice : null,
    rejected: !!o.rejected, pay: o.pay || null, quote: o.quote ? { code: o.quote.code, min: o.quote.min, max: o.quote.max } : null,
    rating: o.rating || null,
    createdAt: o.createdAt, updatedAt: o.updatedAt,
    details: { car: pick(d.car), service: pick(d.service), shop: pick(d.shop), when: pick(d.when), mode: pick(d.mode), provider: pick(d.provider) },
    media: (o.media || []).map(({ k, s, t, at }) => ({ k, s, t, at })),
  };
}

// GET /api/track/<id>?k=<tk>
export async function track(store, id, k) {
  const o = await load(store, id);
  if (!o || !o.tk || !eq(o.tk, k || "")) return json({ error: "not_found" }, 404);
  return json({ order: trackView(o) });
}

// Sends a stored file, with Range support so videos play on phones.
export async function sendFile(kv, req, kvKey, ct) {
  const buf = kv && (await kv.get(kvKey, { type: "arrayBuffer" }));
  if (!buf) return new Response("gone", { status: 410 });
  const size = buf.byteLength;
  const h = { "content-type": ct, "accept-ranges": "bytes", "cache-control": "private, max-age=3600", "x-content-type-options": "nosniff" };
  const r = req.headers.get("range");
  const m = r && /^bytes=(\d*)-(\d*)$/.exec(r.trim());
  if (m && (m[1] || m[2])) {
    let start, end;
    if (!m[1]) { start = Math.max(0, size - Number(m[2])); end = size - 1; }
    else { start = Number(m[1]); end = m[2] ? Math.min(Number(m[2]), size - 1) : size - 1; }
    if (start >= size || start > end) return new Response(null, { status: 416, headers: { ...h, "content-range": `bytes */${size}` } });
    const part = buf.slice(start, end + 1);
    return new Response(req.method === "HEAD" ? null : part, { status: 206, headers: { ...h, "content-range": `bytes ${start}-${end}/${size}`, "content-length": String(part.byteLength) } });
  }
  return new Response(req.method === "HEAD" ? null : buf, { status: 200, headers: { ...h, "content-length": String(size) } });
}
// Where a file lives in KV. Files the customer sent with a price request keep
// the request's key (src) when the request turns into an order.
const kvKeyOf = (orderId, m) => `m/${m.src || orderId}/${m.k}`;

// GET /api/track/<id>/m/<mk>?k=<tk>  (tk, or uk for the workshop page). Supports Range for video.
export async function serveMedia(store, kv, req, id, mk, k) {
  const o = await load(store, id);
  if (!o || !MK.test(mk) || !((o.tk && eq(o.tk, k || "")) || (o.uk && eq(o.uk, k || ""))))
    return new Response("not found", { status: 404 });
  const meta = (o.media || []).find((m) => m.k === mk);
  if (!meta) return new Response("not found", { status: 404 });
  return sendFile(kv, req, kvKeyOf(id, meta), meta.ct);
}

// Reads an uploaded file from the request body: {buf, ct, t} or {error: Response}.
export async function readUpload(req) {
  const ct = (req.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  const t = TYPES[ct];
  if (!t) return { error: json({ error: "bad_type" }, 415) };
  const len = Number(req.headers.get("content-length") || 0);
  if (len > MAX_BYTES) return { error: json({ error: "too_large", max: MAX_BYTES }, 413) };
  const buf = await req.arrayBuffer();
  if (!buf.byteLength) return { error: json({ error: "empty" }, 400) };
  if (buf.byteLength > MAX_BYTES) return { error: json({ error: "too_large", max: MAX_BYTES }, 413) };
  return { buf, ct, t };
}
export const newMediaKey = () => rnd(9);

async function putFile(store, kv, o, req, step, by) {
  if (!kv) return json({ error: "no_storage" }, 503);
  if ((o.media || []).length >= MAX_FILES) return json({ error: "too_many", max: MAX_FILES }, 409);
  const up = await readUpload(req);
  if (up.error) return up.error;
  const { buf, ct, t } = up;
  const mk = rnd(9);
  await kv.put(`m/${o.id}/${mk}`, buf);
  // re-read the order so a save made meanwhile is not lost
  const cur = (await load(store, o.id)) || o;
  ensureKeys(cur);
  const s = Math.max(0, Math.min(Number.isInteger(step) ? step : cur.step, lastStep(cur)));
  const item = { k: mk, s, t, ct, sz: buf.byteLength, at: new Date().toISOString(), by };
  cur.media.push(item);
  cur.updatedAt = item.at;
  await store.setJSON(`o/${cur.id}`, cur);
  return json({ media: item }, 201);
}

// POST /api/admin/orders/<id>/media?s=<step>   raw file body
export async function adminUpload(store, kv, req, id, s) {
  const o = await load(store, id);
  if (!o) return json({ error: "not_found" }, 404);
  return putFile(store, kv, o, req, s === null || s === "" ? null : Number(s), "admin");
}

// DELETE /api/admin/orders/<id>/media/<mk>
export async function adminDeleteMedia(store, kv, id, mk) {
  const o = await load(store, id);
  if (!o || !MK.test(mk)) return json({ error: "not_found" }, 404);
  const meta = (o.media || []).find((m) => m.k === mk);
  o.media = (o.media || []).filter((m) => m.k !== mk);
  // a file from a price request stays with the request
  if (kv && meta && !meta.src) await kv.delete(`m/${id}/${mk}`);
  await store.setJSON(`o/${id}`, o);
  return json({ ok: true });
}

// When an order is deleted, its files go too.
export async function deleteAllMedia(store, kv, id) {
  const o = await load(store, id);
  if (!o || !kv) return;
  await Promise.all((o.media || []).filter((m) => !m.src).map((m) => kv.delete(`m/${id}/${m.k}`)));
}

// Workshop / tow upload link: GET shows the order without customer details,
// POST adds a file to the current step. Stops working once the order is done or cancelled.
const BIZ_KEY = "settings/biz";
export async function upInfo(store, id, u) {
  const o = await load(store, id);
  if (!o || !o.uk || !eq(o.uk, u || "")) return json({ error: "not_found" }, 404);
  const d = o.details || {};
  const biz = (await store.get(BIZ_KEY, { type: "json" })) || {};
  return json({
    order: {
      code: o.code, type: o.type, title: o.title, step: o.step, closed: isClosed(o), mode: pick(d.mode),
      car: pick(d.car), mine: (o.media || []).filter((m) => m.by === "shop").map(({ k, t, at }) => ({ k, t, at })),
      cust: (o.media || []).filter((m) => m.by === "customer").map(({ k, t, at }) => ({ k, t, at })),
    },
    biz: biz.wa || "",
  });
}
export async function upPost(store, kv, req, id, u) {
  const o = await load(store, id);
  if (!o || !o.uk || !eq(o.uk, u || "")) return json({ error: "not_found" }, 404);
  if (isClosed(o)) return json({ error: "closed" }, 410);
  return putFile(store, kv, o, req, null, "shop");
}

// POST /api/orders/<id>/media  (header x-order-token: the customer's order token)
// The customer adds photos or videos of the problem, until the price is set.
export async function customerUpload(store, kv, req, id) {
  const o = await load(store, id);
  const token = req.headers.get("x-order-token") || "";
  if (!o || !token || !sameHash(o.tokenHash, hash(token))) return json({ error: "not_found" }, 404);
  if (o.cancelled || o.step > 3) return json({ error: "closed" }, 410);
  if ((o.media || []).filter((m) => m.by === "customer").length >= MAX_CUSTOMER_FILES) return json({ error: "too_many", max: MAX_CUSTOMER_FILES }, 409);
  return putFile(store, kv, o, req, 0, "customer");
}

// His business WhatsApp number, shown as a button on the upload page.
export async function getBiz(store) {
  const b = (await store.get(BIZ_KEY, { type: "json" })) || {};
  return json({ wa: b.wa || "" });
}
export async function setBiz(store, body) {
  const n = waNumber(body && body.wa);
  if (n === null) return json({ error: "bad_phone" }, 400);
  await store.setJSON(BIZ_KEY, { wa: n, updatedAt: new Date().toISOString() });
  return json({ wa: n });
}
