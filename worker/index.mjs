// Cloudflare Worker for ضبّطها: serves public/ as static assets and runs the
// same API as the Netlify functions, with orders kept in D1 (binding DB) and
// the admin password in the ADMIN_PASSWORD secret.
import {
  json, useEnv, readBody, createOrder, readMine, approve, reject, rate, adminConfigured,
  checkAdmin, adminList, adminUpdate, adminDelete, getShops, setShops,
  getProvidersAdmin, setProviders, getProvidersPublic, getSite, setCatalog, setAreas, getWorkshopsAdmin, setWorkshops, getTows, setTows,
  createJoin, adminJoins, adminDeleteJoin,
} from "../netlify/lib/core.mjs";
import { d1Store } from "./d1-store.mjs";
import { notifyNewOrder, notifyNewQuote, notifyReport, telegramTest } from "./notify.mjs";
import { track, serveMedia, adminUpload, adminDeleteMedia, deleteAllMedia, upInfo, upPost, upAct, getBiz, setBiz, customerUpload } from "./media.mjs";
import { ping, liveCount } from "./presence.mjs";
import { createQuote, quoteUpload, quoteSend, quoteGet, quoteMedia, adminQuotes, adminReplyQuote, adminDeleteQuote, quoteLink } from "./quotes.mjs";

const admin = (fn) => async (req, env, m) => {
  const auth = checkAdmin(req);
  if (auth === "not_configured") return json({ error: "not_configured" }, 503);
  if (auth !== "ok") return json({ error: "denied" }, 401);
  return fn(req, env, m);
};
const body = async (req, max) => {
  try { return await readBody(req, max); } catch { return null; }
};
const bad = () => json({ error: "bad_request" }, 400);
const store = (env) => d1Store(env.DB);
const q = (req, k) => new URL(req.url).searchParams.get(k);

// [path, methods, rate limiter binding, handler]
const ROUTES = [
  [/^\/api\/health$/, ["GET"], null,
    async () => json({ ok: true, app: "dabbetha", admin: adminConfigured() })],
  [/^\/api\/orders$/, ["POST"], "RL_ORDERS", async (req, env, m, ctx) => {
    const b = await body(req); if (!b) return bad();
    const origin = new URL(req.url).origin;
    // An order made from an answered price request («كمّل الطلب») carries its link.
    const link = b.quote ? await quoteLink(store(env), b.quote) : null;
    const res = await createOrder(store(env), b, req.headers.get("cf-connecting-ip") || "",
      (rec) => ctx?.waitUntil(notifyNewOrder(env, rec, origin)), link && link.prep);
    if (link && res.status === 201) { try { await link.done((await res.clone().json()).order); } catch (e) { console.error("quote link", e); } }
    return res;
  }],
  // Customer photos or videos of the problem on their own order.
  [/^\/api\/orders\/([\w-]+)\/media$/, ["POST"], "RL_UPLOAD", async (req, env, m) => customerUpload(store(env), env.MEDIA, req, m[1])],
  [/^\/api\/orders\/([\w-]+)\/reject$/, ["POST"], "RL_APPROVE", async (req, env, m) => {
    const b = await body(req, 2000); if (!b) return bad();
    return reject(store(env), m[1], b.token, b.k);
  }],
  [/^\/api\/orders\/([\w-]+)\/rate$/, ["POST"], "RL_APPROVE", async (req, env, m) => {
    const b = await body(req, 2000); if (!b) return bad();
    return rate(store(env), m[1], b.token, b.k, b.s);
  }],
  // «اطلب تسعيرة»
  [/^\/api\/quotes$/, ["POST"], "RL_ORDERS", async (req, env) => {
    const b = await body(req, 4000); if (!b) return bad();
    return createQuote(store(env), b, req.headers.get("cf-connecting-ip") || "");
  }],
  [/^\/api\/quotes\/([\w-]+)$/, ["GET"], "RL_ORDERS", async (req, env, m) => quoteGet(store(env), m[1], q(req, "k"))],
  [/^\/api\/quotes\/([\w-]+)\/media$/, ["POST"], "RL_UPLOAD", async (req, env, m) => quoteUpload(store(env), env.MEDIA, req, m[1], q(req, "k"))],
  [/^\/api\/quotes\/([\w-]+)\/send$/, ["POST"], "RL_ORDERS", async (req, env, m, ctx) => {
    const origin = new URL(req.url).origin;
    return quoteSend(store(env), m[1], q(req, "k"), (qt) => ctx?.waitUntil(notifyNewQuote(env, qt, origin)));
  }],
  [/^\/api\/quotes\/([\w-]+)\/m\/([\w-]+)$/, ["GET", "HEAD"], "RL_MEDIA", async (req, env, m) =>
    quoteMedia(store(env), env.MEDIA, req, m[1], m[2], q(req, "k"))],
  [/^\/api\/admin\/quotes$/, ["GET"], "RL_ADMIN", admin(async (req, env) => adminQuotes(store(env)))],
  [/^\/api\/admin\/quotes\/([\w-]+)$/, ["PATCH", "DELETE"], "RL_ADMIN", admin(async (req, env, m) => {
    if (req.method === "DELETE") return adminDeleteQuote(store(env), env.MEDIA, m[1]);
    const b = await body(req, 3000); if (!b) return bad();
    return adminReplyQuote(store(env), m[1], b);
  })],
  [/^\/api\/orders\/mine$/, ["POST"], "RL_ORDERS", async (req, env) => {
    const b = await body(req); if (!b) return bad();
    return readMine(store(env), b.items);
  }],
  [/^\/api\/orders\/([\w-]+)\/approve$/, ["POST"], "RL_APPROVE", async (req, env, m) => {
    const b = await body(req, 2000); if (!b) return bad();
    return approve(store(env), m[1], b.token, b.k, b.pick, b.later);
  }],
  [/^\/api\/admin\/orders$/, ["GET"], "RL_ADMIN", admin(async (req, env) => adminList(store(env)))],
  [/^\/api\/admin\/orders\/([\w-]+)$/, ["PATCH", "DELETE"], "RL_ADMIN", admin(async (req, env, m) => {
    if (req.method === "DELETE") { await deleteAllMedia(store(env), env.MEDIA, m[1]); return adminDelete(store(env), m[1]); }
    const b = await body(req, 4000); if (!b) return bad();
    return adminUpdate(store(env), m[1], b);
  })],
  // Tracking page (customer link) and its photos and videos.
  [/^\/api\/track\/([\w-]+)$/, ["GET"], "RL_ORDERS", async (req, env, m) => track(store(env), m[1], q(req, "k"))],
  [/^\/api\/track\/([\w-]+)\/m\/([\w-]+)$/, ["GET", "HEAD"], "RL_MEDIA", async (req, env, m) =>
    serveMedia(store(env), env.MEDIA, req, m[1], m[2], q(req, "k"))],
  [/^\/api\/admin\/orders\/([\w-]+)\/media$/, ["POST"], "RL_ADMIN", admin(async (req, env, m) =>
    adminUpload(store(env), env.MEDIA, req, m[1], q(req, "s")))],
  [/^\/api\/admin\/orders\/([\w-]+)\/media\/([\w-]+)$/, ["DELETE"], "RL_ADMIN", admin(async (req, env, m) =>
    adminDeleteMedia(store(env), env.MEDIA, m[1], m[2]))],
  // Workshop / tow upload link.
  [/^\/api\/up\/([\w-]+)$/, ["GET", "POST"], "RL_UPLOAD", async (req, env, m) => {
    if (req.method === "GET") return upInfo(store(env), m[1], q(req, "u"));
    return upPost(store(env), env.MEDIA, req, m[1], q(req, "u"), q(req, "r"));
  }],
  [/^\/api\/up\/([\w-]+)\/act$/, ["POST"], "RL_APPROVE", async (req, env, m, ctx) => {
    const b = await body(req, 8000); if (!b) return bad();
    const origin = new URL(req.url).origin;
    return upAct(store(env), m[1], q(req, "u"), b, (o, again) => ctx?.waitUntil(notifyReport(env, o, origin, again)));
  }],
  // Live visitor count: anonymous pings from the public pages.
  [/^\/api\/ping$/, ["POST"], "RL_PING", async (req, env) => {
    const b = await body(req, 200); if (!b) return bad();
    return ping(env.DB, b.s);
  }],
  [/^\/api\/admin\/live$/, ["GET"], "RL_ADMIN", admin(async (req, env) => liveCount(env.DB))],
  [/^\/api\/admin\/telegram-test$/, ["POST"], "RL_ADMIN", admin(async (req, env) => json(await telegramTest(env)))],
  [/^\/api\/admin\/biz$/, ["GET", "PUT"], "RL_ADMIN", admin(async (req, env) => {
    if (req.method === "GET") return getBiz(store(env));
    const b = await body(req, 2000); if (!b) return bad();
    return setBiz(store(env), b);
  })],
  // «انضم إلينا» partner signup (same per-visitor limit as orders).
  [/^\/api\/join$/, ["POST"], "RL_ORDERS", async (req, env) => {
    const b = await body(req, 3000); if (!b) return bad();
    return createJoin(store(env), b, req.headers.get("cf-connecting-ip") || "");
  }],
  [/^\/api\/admin\/joins$/, ["GET"], "RL_ADMIN", admin(async (req, env) => adminJoins(store(env)))],
  [/^\/api\/admin\/joins\/([\w-]+)$/, ["DELETE"], "RL_ADMIN", admin(async (req, env, m) => adminDeleteJoin(store(env), m[1]))],
  [/^\/api\/providers$/, ["GET"], "RL_ORDERS", async (req, env) => getProvidersPublic(store(env))],
  [/^\/api\/admin\/providers$/, ["GET", "PUT"], "RL_ADMIN", admin(async (req, env) => {
    if (req.method === "GET") return getProvidersAdmin(store(env));
    const b = await body(req, 40000); if (!b) return bad();
    return setProviders(store(env), b);
  })],
  [/^\/api\/site$/, ["GET"], "RL_ORDERS", async (req, env) => getSite(store(env))],
  [/^\/api\/admin\/catalog$/, ["PUT"], "RL_ADMIN", admin(async (req, env) => {
    const b = await body(req, 120000); if (!b) return bad();
    return setCatalog(store(env), b);
  })],
  [/^\/api\/admin\/areas$/, ["PUT"], "RL_ADMIN", admin(async (req, env) => {
    const b = await body(req, 40000); if (!b) return bad();
    return setAreas(store(env), b);
  })],
  [/^\/api\/admin\/workshops$/, ["GET", "PUT"], "RL_ADMIN", admin(async (req, env) => {
    if (req.method === "GET") return getWorkshopsAdmin(store(env));
    const b = await body(req, 40000); if (!b) return bad();
    return setWorkshops(store(env), b);
  })],
  [/^\/api\/admin\/tows$/, ["GET", "PUT"], "RL_ADMIN", admin(async (req, env) => {
    if (req.method === "GET") return getTows(store(env));
    const b = await body(req, 60000); if (!b) return bad();
    return setTows(store(env), b);
  })],
  [/^\/api\/admin\/shops$/, ["GET", "PUT"], "RL_ADMIN", admin(async (req, env) => {
    if (req.method === "GET") return getShops(store(env));
    const b = await body(req, 6000); if (!b) return bad();
    return setShops(store(env), b);
  })],
];

// The phone app (Capacitor) loads its screens locally and calls this API.
const APP_ORIGINS = ["capacitor://localhost", "https://localhost", "http://localhost"];
const withCors = (req, res) => {
  const o = req.headers.get("origin");
  if (!o || !APP_ORIGINS.includes(o)) return res;
  const r = new Response(res.body, res);
  r.headers.set("access-control-allow-origin", o);
  r.headers.set("vary", "origin");
  return r;
};

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    // dabbetha.com/join opens the site straight on «انضم إلينا».
    if (url.pathname === "/join/") return Response.redirect(url.origin + "/join" + url.search, 301);
    if (url.pathname === "/join") return env.ASSETS.fetch(new Request(new URL("/" + url.search, url), req));
    if (!url.pathname.startsWith("/api/")) return env.ASSETS.fetch(req);
    const o = req.headers.get("origin");
    if (req.method === "OPTIONS") {
      if (!o || !APP_ORIGINS.includes(o)) return new Response(null, { status: 403 });
      return new Response(null, { status: 204, headers: {
        "access-control-allow-origin": o, "access-control-allow-methods": "GET, POST, PUT, PATCH, DELETE",
        "access-control-allow-headers": "content-type, x-admin-key, x-order-token, range", "access-control-max-age": "86400", vary: "origin" } });
    }
    return withCors(req, await route(req, env, url, ctx));
  },
};

async function route(req, env, url, ctx) {
  {
    useEnv(env);
    for (const [re, methods, limiter, handler] of ROUTES) {
      const m = url.pathname.match(re);
      if (!m) continue;
      if (!methods.includes(req.method)) return json({ error: "method" }, 405);
      if (limiter && env[limiter]) {
        const ip = req.headers.get("cf-connecting-ip") || "unknown";
        const { success } = await env[limiter].limit({ key: ip });
        if (!success) return json({ error: "rate_limited" }, 429);
      }
      try {
        return await handler(req, env, m, ctx);
      } catch (e) {
        console.error("api error", url.pathname, e);
        return json({ error: "server" }, 500);
      }
    }
    return json({ error: "not_found" }, 404);
  }
}
