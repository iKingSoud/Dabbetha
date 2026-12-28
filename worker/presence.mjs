// «فاتحين الموقع الحين»: each open page of the public site sends a ping every
// 2 minutes with a random id kept in that browser. Only the id and the time
// are stored (no IP, name or phone). The admin count is ids seen in the last
// 5 minutes; rows older than an hour are cleared when the admin reads it.
import { json } from "../netlify/lib/core.mjs";

const WINDOW = 5 * 60 * 1000;
const KEEP = 60 * 60 * 1000;
const INIT = "CREATE TABLE IF NOT EXISTS presence (sid TEXT PRIMARY KEY, seen INTEGER NOT NULL)";
let ready = null;
const init = (db) => (ready ||= db.prepare(INIT).run().catch((e) => { ready = null; throw e; }));

export async function ping(db, sid) {
  if (typeof sid !== "string" || !/^[A-Za-z0-9]{16,32}$/.test(sid)) return json({ error: "bad_request" }, 400);
  await init(db);
  await db.prepare("INSERT INTO presence (sid, seen) VALUES (?1, ?2) ON CONFLICT(sid) DO UPDATE SET seen = excluded.seen")
    .bind(sid, Date.now()).run();
  return json({ ok: true });
}

export async function liveCount(db) {
  await init(db);
  const now = Date.now();
  await db.prepare("DELETE FROM presence WHERE seen < ?1").bind(now - KEEP).run();
  const r = await db.prepare("SELECT COUNT(*) AS n FROM presence WHERE seen >= ?1").bind(now - WINDOW).first();
  return json({ now: r ? r.n : 0, minutes: WINDOW / 60000 });
}
