// Telegram message to the owner for every new order.
// Needs the Worker secrets TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID; without
// them it does nothing. Only the order type, service, district and order
// number are sent, never the customer's name, phone or address.
const TYPE = { repair: "صيانة بالورشة", part: "قطعة غيار", service: "خدمة عند العميل", sub: "اشتراك غسيل" };

export async function notifyNewOrder(env, rec, origin) {
  const token = env.TELEGRAM_BOT_TOKEN, chat = env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  const title = Array.isArray(rec.title) ? rec.title[0] : String(rec.title || "");
  const info = [
    "🔔 طلب جديد في ضبّطها",
    `رقم الطلب: #${rec.code}`,
    `النوع: ${TYPE[rec.type] || rec.type}`,
    title && `الخدمة: ${title}`,
    rec.contact?.area && `الحي: ${rec.contact.area}`,
  ].filter(Boolean);
  const text = info.join("\n") + `\n\nافتح الأدمن: ${origin}/admin`;
  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text, disable_web_page_preview: true }),
    });
    if (!r.ok) console.error("telegram", r.status, (await r.text()).slice(0, 200));
  } catch (e) {
    console.error("telegram", e);
  }
}
