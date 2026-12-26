// Workshop WhatsApp numbers for the admin page, protected by ADMIN_PASSWORD.
// GET /api/admin/shops   read saved numbers
// PUT /api/admin/shops   save numbers { phones: { "workshop name": "05xxxxxxxx" } }
import { json, checkAdmin, getShops, setShops, readBody } from "../lib/core.mjs";
import { ordersStore } from "../lib/store.mjs";

export default async (req) => {
  const auth = checkAdmin(req);
  if (auth === "not_configured") return json({ error: "not_configured" }, 503);
  if (auth !== "ok") return json({ error: "denied" }, 401);
  const store = await ordersStore();
  if (req.method === "GET") return getShops(store);
  if (req.method === "PUT") {
    let body;
    try { body = await readBody(req, 6000); } catch { return json({ error: "bad_request" }, 400); }
    return setShops(store, body);
  }
  return json({ error: "method" }, 405);
};

export const config = {
  path: "/api/admin/shops",
  method: ["GET", "PUT"],
  rateLimit: { windowLimit: 30, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
