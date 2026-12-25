// POST /api/orders          create a trial order (returns a private token)
// POST /api/orders/mine     read the caller's own orders by id + token
import { json, createOrder, readMine, readBody } from "../lib/core.mjs";
import { ordersStore } from "../lib/store.mjs";

export default async (req, context) => {
  let body;
  try { body = await readBody(req); } catch { return json({ error: "bad_request" }, 400); }
  const store = await ordersStore();
  if (new URL(req.url).pathname.endsWith("/mine")) return readMine(store, body.items);
  return createOrder(store, body, context?.ip || "");
};

export const config = {
  path: ["/api/orders", "/api/orders/mine"],
  method: ["POST"],
  rateLimit: { windowLimit: 40, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
