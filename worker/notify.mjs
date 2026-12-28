// Telegram message to the owner for every new order.
// Needs TELEGRAM_BOT_TOKEN (Worker secret) and TELEGRAM_CHAT_ID (var in
// wrangler.jsonc); without them it does nothing. Only the order type,
// service, district and order number are sent, never the customer's name,
// phone or address.
const TYPE = { repair: "صيانة بالورشة", part: "قطعة غيار", service: "خدمة عند العميل", sub: "اشتراك غسيل" };

// Returns {ok:true} or {ok:false, why, status?, desc?}. Never returns the token.
export async function sendTelegram(env, text) {
  const token = String(env.TELEGRAM_BOT_TOKEN || "").trim(), chat = String(env.TELEGRAM_CHAT_ID || "").trim();
  if (!token) return { ok: false, why: "no_token" };
  if (!chat) return { ok: false, why: "no_chat" };
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
    });
    if (r.ok) return { ok: true };
    let desc = "";
    try { desc = String((await r.json()).description || "").slice(0, 200); } catch {}
    console.error("telegram", r.status, desc);
    return { ok: false, why: "telegram", status: r.status, desc };
  } catch (e) {
    console.error("telegram", e);
    return { ok: false, why: "network" };
  }
}

export async function notifyNewOrder(env, rec, origin) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const title = Array.isArray(rec.title) ? rec.title[0] : String(rec.title || "");
  const info = [
    "🔔 طلب جديد في ضبّطها",
    `رقم الطلب: #${rec.code}`,
    `النوع: ${TYPE[rec.type] || rec.type}`,
    title && `الخدمة: ${title}`,
    rec.contact?.area && `الحي: ${rec.contact.area}`,
    rec.quote && `من طلب التسعيرة #${rec.quote.code}`,
  ].filter(Boolean);
  await sendTelegram(env, info.join("\n") + `\n\nافتح الأدمن: ${origin}/admin`);
}

// «تقرير الفحص»: a workshop or mobile inspector sent its report; it waits for the owner. No name or phone.
export async function notifyReport(env, o, origin, again) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const d = o.details || {}, pick = (v) => (Array.isArray(v) ? v[0] : v || "");
  const mob = pick(d.mode) === "mobile", n = (o.report && o.report.items || []).length;
  const info = [
    `🔧 ${again ? "تعدّل" : "وصل"} تقرير الفحص ${mob ? "من الفني المتنقل" : "من الورشة"}`,
    `رقم الطلب: #${o.code}`,
    pick(d.car) && `السيارة: ${pick(d.car)}`,
    `المشاكل: ${n}`,
  ].filter(Boolean);
  await sendTelegram(env, info.join("\n") + `\n\nاعتمده وأرسله للعميل من الأدمن: ${origin}/admin`);
}

// Admin «جرّب الإشعار» button.
export const telegramTest = (env) =>
  sendTelegram(env, "✅ تجربة من ضبّطها: الإشعارات شغّالة، وكل طلب جديد بيوصلك هنا.");

// «اطلب تسعيرة»: a customer sent photos or videos for a price. No name or phone.
export async function notifyNewQuote(env, q, origin) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const car = Array.isArray(q.car) ? q.car[0] : String(q.car || "");
  const n = (q.media || []).length;
  const info = [
    "🎥 طلب تسعيرة جديد في ضبّطها",
    `رقم الطلب: #${q.code}`,
    car && `السيارة: ${car}`,
    `الصور والفيديو: ${n}`,
  ].filter(Boolean);
  await sendTelegram(env, info.join("\n") + `\n\nرد عليه من «طلبات التسعيرة»: ${origin}/admin`);
}
