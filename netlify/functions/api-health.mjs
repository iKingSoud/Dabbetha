import { json, adminConfigured } from "../lib/core.mjs";

export default async () => json({ ok: true, app: "dabbetha", admin: adminConfigured() });

export const config = { path: "/api/health", method: ["GET"] };
