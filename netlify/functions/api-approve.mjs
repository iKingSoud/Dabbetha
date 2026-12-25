// POST /api/orders/:id/approve   customer approves the price (repair, step 4)
import { json, approve, readBody } from "../lib/core.mjs";
import { ordersStore } from "../lib/store.mjs";

export default async (req, context) => {
  let body;
  try { body = await readBody(req, 2000); } catch { return json({ error: "bad_request" }, 400); }
  return approve(await ordersStore(), context.params.id, body.token);
};

export const config = {
  path: "/api/orders/:id/approve",
  method: ["POST"],
  rateLimit: { windowLimit: 20, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
