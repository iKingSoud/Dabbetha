// Admin API, protected by the ADMIN_PASSWORD environment variable
// (set by the site owner in Netlify; never stored in code).
// GET    /api/admin/orders        list all orders
// PATCH  /api/admin/orders/:id    change step, cancel, note, price
// DELETE /api/admin/orders/:id    delete a test order
import { json, checkAdmin, adminList, adminUpdate, adminDelete, readBody } from "../lib/core.mjs";
import { ordersStore } from "../lib/store.mjs";

export default async (req, context) => {
  const auth = checkAdmin(req);
  if (auth === "not_configured") return json({ error: "not_configured" }, 503);
  if (auth !== "ok") return json({ error: "denied" }, 401);
  const store = await ordersStore();
  const id = context.params?.id;
  if (!id) return req.method === "GET" ? adminList(store) : json({ error: "method" }, 405);
  if (req.method === "DELETE") return adminDelete(store, id);
  if (req.method === "PATCH") {
    let body;
    try { body = await readBody(req, 4000); } catch { return json({ error: "bad_request" }, 400); }
    return adminUpdate(store, id, body);
  }
  return json({ error: "method" }, 405);
};

export const config = {
  path: ["/api/admin/orders", "/api/admin/orders/:id"],
  method: ["GET", "PATCH", "DELETE"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
