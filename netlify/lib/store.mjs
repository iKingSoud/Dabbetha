// Returns the orders store: Netlify Blobs in production, a folder of JSON
// files when DAB_LOCAL_STORE is set (local testing only).
import { mkdir, readFile, writeFile, readdir, unlink } from "node:fs/promises";
import { join } from "node:path";

function fileStore(dir) {
  const f = (k) => join(dir, encodeURIComponent(k) + ".json");
  return {
    async get(k) { try { return JSON.parse(await readFile(f(k), "utf8")); } catch { return null; } },
    async setJSON(k, v) { await mkdir(dir, { recursive: true }); await writeFile(f(k), JSON.stringify(v)); },
    async delete(k) { try { await unlink(f(k)); } catch {} },
    async list({ prefix = "" } = {}) {
      await mkdir(dir, { recursive: true });
      const keys = (await readdir(dir)).filter((n) => n.endsWith(".json")).map((n) => decodeURIComponent(n.slice(0, -5)));
      return { blobs: keys.filter((k) => k.startsWith(prefix)).map((key) => ({ key })) };
    },
  };
}

export async function ordersStore() {
  const local = process.env.DAB_LOCAL_STORE;
  if (local) return fileStore(local);
  const { getStore } = await import("@netlify/blobs");
  return getStore({ name: "dabbetha-orders", consistency: "strong" });
}
