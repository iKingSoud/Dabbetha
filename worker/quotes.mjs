// «اطلب تسعيرة»: a customer who can't find their problem sends photos or
// videos and a description, for free (no tow, no payment). The owner answers
// in admin with a fixed tow + inspection price and a rough repair range; the
// customer sees it on quote.html and can turn it into a normal tow order.
// Records live in D1 (q/<id>), files in Workers KV under m/q-<id>/<key>.
import { randomBytes } from "node:crypto";
import { json, clean, pair, normPhone, hash, sameHash, isMobile } from "../netlify/lib/core.mjs";
import { readUpload, sendFile, newMediaKey, MAX_CUSTOMER_FILES } from "./media.mjs";

const ID = /^[\w-]{10,40}$/, MK = /^[\w-]{8,24}$/;
const MAX_QUOTES = 500;
const rnd = (n) => randomBytes(n).toString("base64url");
const keyOk = (q, k) => !!q && typeof k === "string" && !!k && sameHash(q.qk, k);
const num = (v) => {
  if (v === null || v === "" || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? Math.min(Math.round(n), 1e6) : null;
};

async function loadQ(store, id) {
  if (typeof id !== "string" || !ID.test(id)) return null;
  return store.get(`q/${id}`, { type: "json" });
}
const fileKey = (id, mk) => `m/q-${id}/${mk}`;

// What the customer sees (no phone).
function forCustomer(q) {
  return {
    id: q.id, code: q.code, car: q.car, desc: q.desc, note: q.note || "", done: !!q.done,
    media: (q.media || []).map(({ k, t, at }) => ({ k, t, at })),
    reply: q.reply || null, ordered: !!q.orderId, createdAt: q.createdAt, updatedAt: q.updatedAt,
  };
}

// POST /api/quotes  {car, desc, phone, note?}
export async function createQuote(store, body, ip = "") {
  const b = body && typeof body === "object" ? body : {};
  const errors = [];
  const car = pair(b.car, 80);
  if (car[0].length < 2) errors.push("car");
  const phone = normPhone(b.phone);
  if (!phone) errors.push("phone");
  const desc = clean(b.desc, 600);
  const note = clean(b.note, 300);
  if (errors.length) return json({ error: "invalid", fields: errors }, 400);
  const { blobs } = await store.list({ prefix: "q/" });
  if (blobs.length >= MAX_QUOTES) return json({ error: "full" }, 503);
  const id = rnd(12), qk = rnd(18), now = new Date().toISOString();
  const code = String(randomBytes(3).readUIntBE(0, 3) % 90000 + 10000);
  const q = { id, code, qk, car, desc, note, phone, media: [], done: false, reply: null, orderId: null,
    createdAt: now, updatedAt: now, ip: ip ? hash(ip).slice(0, 16) : "" };
  await store.setJSON(`q/${id}`, q);
  return json({ id, qk, code }, 201);
}

// POST /api/quotes/<id>/media?k=<qk>   raw file body, before the request is sent
export async function quoteUpload(store, kv, req, id, k) {
  const q = await loadQ(store, id);
  if (!keyOk(q, k)) return json({ error: "not_found" }, 404);
  if (!kv) return json({ error: "no_storage" }, 503);
  if (q.done) return json({ error: "closed" }, 410);
  if ((q.media || []).length >= MAX_CUSTOMER_FILES) return json({ error: "too_many", max: MAX_CUSTOMER_FILES }, 409);
  const up = await readUpload(req);
  if (up.error) return up.error;
  const mk = newMediaKey();
  await kv.put(fileKey(id, mk), up.buf);
  const cur = (await loadQ(store, id)) || q;
  const item = { k: mk, s: 0, t: up.t, ct: up.ct, sz: up.buf.byteLength, at: new Date().toISOString(), by: "customer" };
  cur.media = [...(cur.media || []), item];
  cur.updatedAt = item.at;
  await store.setJSON(`q/${id}`, cur);
  return json({ media: { k: item.k, t: item.t, at: item.at } }, 201);
}

// POST /api/quotes/<id>/send?k=<qk>   the customer finished: notify the owner
export async function quoteSend(store, id, k, after) {
  const q = await loadQ(store, id);
  if (!keyOk(q, k)) return json({ error: "not_found" }, 404);
  if (!q.done) {
    if (!q.desc && !(q.media || []).length) return json({ error: "empty" }, 400);
    q.done = true;
    q.updatedAt = new Date().toISOString();
    await store.setJSON(`q/${id}`, q);
    if (after) { try { after(q); } catch {} }
  }
  return json({ quote: forCustomer(q) });
}

// GET /api/quotes/<id>?k=<qk>
export async function quoteGet(store, id, k) {
  const q = await loadQ(store, id);
  if (!keyOk(q, k)) return json({ error: "not_found" }, 404);
  return json({ quote: forCustomer(q) });
}

// GET /api/quotes/<id>/m/<mk>?k=<qk>
export async function quoteMedia(store, kv, req, id, mk, k) {
  const q = await loadQ(store, id);
  if (!keyOk(q, k) || !MK.test(mk)) return new Response("not found", { status: 404 });
  const meta = (q.media || []).find((m) => m.k === mk);
  if (!meta) return new Response("not found", { status: 404 });
  return sendFile(kv, req, fileKey(id, mk), meta.ct);
}

// Admin list (with phone and the link key).
export async function adminQuotes(store) {
  const { blobs } = await store.list({ prefix: "q/" });
  const list = (await Promise.all(blobs.slice(0, MAX_QUOTES).map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
  list.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
  return json({ quotes: list.map(({ ip, ...q }) => q) });
}

// PATCH /api/admin/quotes/<id>  {reply: {tow, min, max, note}} or {reply: null}
export async function adminReplyQuote(store, id, body) {
  const q = await loadQ(store, id);
  if (!q) return json({ error: "not_found" }, 404);
  const r = body && body.reply;
  if (r === null) q.reply = null;
  else {
    if (!r || typeof r !== "object") return json({ error: "bad_request" }, 400);
    const tow = num(r.tow), min = num(r.min), max = num(r.max);
    if (tow === null) return json({ error: "invalid", fields: ["tow"] }, 400);
    if (min === null || max === null || min > max) return json({ error: "invalid", fields: ["range"] }, 400);
    const mob = num(r.mob); // optional: price of a mobile inspector who comes to the customer
    q.reply = { tow, min, max, mob, note: clean(r.note, 400), at: new Date().toISOString() };
  }
  q.updatedAt = new Date().toISOString();
  await store.setJSON(`q/${id}`, q);
  const { ip, ...safe } = q;
  return json({ quote: safe });
}

// DELETE /api/admin/quotes/<id>. Files stay if an order uses them.
export async function adminDeleteQuote(store, kv, id) {
  const q = await loadQ(store, id);
  if (!q) return json({ error: "not_found" }, 404);
  let used = false;
  if (q.orderId) used = !!(await store.get(`o/${q.orderId}`, { type: "json" }));
  if (kv && !used) await Promise.all((q.media || []).map((m) => kv.delete(fileKey(id, m.k))));
  await store.delete(`q/${id}`);
  return json({ ok: true });
}

// Used when a customer turns an answered request into a tow order:
// returns a prep(rec) for createOrder, or null if the link is not valid.
export async function quoteLink(store, ref) {
  if (!ref || typeof ref !== "object") return null;
  const q = await loadQ(store, ref.id);
  if (!keyOk(q, ref.k) || !q.reply || q.orderId) return null;
  return {
    q,
    prep: (rec) => {
      if (rec.type !== "repair") return;
      const mobile = isMobile(rec) && q.reply.mob != null;
      rec.quote = { id: q.id, code: q.code, tow: q.reply.tow, mob: q.reply.mob ?? null, min: q.reply.min, max: q.reply.max };
      rec.estimate = mobile ? q.reply.mob : q.reply.tow; // fixed price from the answer
      rec.media = (q.media || []).map((m) => ({ ...m, s: 0, by: "customer", src: `q-${q.id}` }));
    },
    done: async (rec) => {
      if (rec.type !== "repair") return;
      const cur = (await loadQ(store, q.id)) || q;
      cur.orderId = rec.id;
      cur.updatedAt = new Date().toISOString();
      await store.setJSON(`q/${q.id}`, cur);
    },
  };
}
