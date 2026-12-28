// Local test server: serves public/ and runs the Netlify functions with a
// file-based store. Usage: DAB_LOCAL_STORE=/tmp/dab ADMIN_PASSWORD=... node dev/server.mjs
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { join, extname, normalize } from "node:path";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("..", import.meta.url));
process.env.DAB_LOCAL_STORE ||= "/tmp/dab-store";
const fn = async (n) => (await import(join(root, "netlify/functions", n + ".mjs"))).default;
const routes = [
  [/^\/api\/health$/, "api-health", () => ({})],
  [/^\/api\/orders(\/mine)?$/, "api-orders", () => ({})],
  [/^\/api\/orders\/([\w-]+)\/approve$/, "api-approve", (m) => ({ id: m[1] })],
  [/^\/api\/admin\/orders(?:\/([\w-]+))?$/, "api-admin", (m) => (m[1] ? { id: m[1] } : {})],
  [/^\/api\/admin\/shops$/, "api-admin-shops", () => ({})],
];
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml" };
createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  for (const [re, name, params] of routes) {
    const m = url.pathname.match(re);
    if (!m) continue;
    const chunks = []; for await (const c of req) chunks.push(c);
    const body = ["GET", "HEAD"].includes(req.method) ? undefined : Buffer.concat(chunks);
    const r = await (await fn(name))(new Request(url, { method: req.method, headers: req.headers, body }), { params: params(m), ip: "127.0.0.1" });
    res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer())); return;
  }
  let p = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, "");
  if (/^[/\\]join[/\\]?$/.test(p)) p = "/index.html";
  if (p.endsWith("/")) p += "index.html";
  try { const f = await readFile(join(root, "public", p)); res.writeHead(200, { "content-type": types[extname(p)] || "application/octet-stream" }); res.end(f); }
  catch { res.writeHead(404); res.end("not found"); }
}).listen(process.env.PORT || 8888, () => console.log("dev server on", process.env.PORT || 8888));
