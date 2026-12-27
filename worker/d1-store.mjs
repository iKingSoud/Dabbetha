// Orders store on Cloudflare D1, with the same get/setJSON/list/delete shape
// as Netlify Blobs, so netlify/lib/core.mjs runs unchanged. The table is made
// on first use, so a new database needs no setup.
const INIT =
  "CREATE TABLE IF NOT EXISTS kv (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)";
let ready = null;

export function d1Store(db) {
  if (!db) throw new Error("no_db");
  const init = () =>
    (ready ||= db.prepare(INIT).run().catch((e) => { ready = null; throw e; }));
  return {
    async get(k) {
      await init();
      const r = await db.prepare("SELECT value FROM kv WHERE key = ?1").bind(k).first();
      return r ? JSON.parse(r.value) : null;
    },
    async setJSON(k, v) {
      await init();
      await db
        .prepare(
          "INSERT INTO kv (key, value, updated_at) VALUES (?1, ?2, ?3) " +
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at"
        )
        .bind(k, JSON.stringify(v), new Date().toISOString())
        .run();
    },
    async delete(k) {
      await init();
      await db.prepare("DELETE FROM kv WHERE key = ?1").bind(k).run();
    },
    async list({ prefix = "" } = {}) {
      await init();
      const { results } = await db
        .prepare("SELECT key FROM kv WHERE substr(key, 1, length(?1)) = ?1 ORDER BY key")
        .bind(prefix)
        .all();
      return { blobs: results.map((r) => ({ key: r.key })) };
    },
  };
}
