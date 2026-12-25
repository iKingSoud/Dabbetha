// End-to-end API test against the local server.
const B = process.env.BASE || "http://localhost:8888", PW = process.env.ADMIN_PASSWORD;
let fails = 0; const ok = (c, m) => { console.log((c ? "PASS " : "FAIL ") + m); if (!c) fails++; };
const j = async (method, path, body, h = {}) => { const r = await fetch(B + path, { method, headers: { "content-type": "application/json", ...h }, body: body ? JSON.stringify(body) : undefined }); return [r.status, await r.json().catch(() => ({}))]; };
let [s, h] = await j("GET", "/api/health"); ok(s === 200 && h.app === "dabbetha" && h.admin === !!PW, "health");
const good = { type: "repair", title: ["صيانة بالسطحة", "Repair"], details: { car: ["دودج تشالنجر 2014", "Dodge Challenger 2014"], tow: ["سطحة هيدروليك", "Hydraulic"] }, estimate: 220, terms: true, contact: { name: "سعود", phone: "٠٥٠١٢٣٤٥٦٧", area: "الروضة" } };
[s, h] = await j("POST", "/api/orders", { ...good, terms: false, contact: { name: "a", phone: "123", area: "" } });
ok(s === 400 && ["name", "phone", "area", "terms"].every((f) => h.fields.includes(f)), "rejects bad input: " + JSON.stringify(h.fields));
[s, h] = await j("POST", "/api/orders", { ...good, title: ["<script>x</script>", "x"] });
ok(s === 201 && !h.order.title[0].includes("<"), "strips tags from text");
[s, h] = await j("POST", "/api/orders", good); ok(s === 201 && h.token && h.order.code && !h.order.contact.phone, "create order, no phone echoed");
const { order, token } = h;
[s, h] = await j("POST", "/api/orders/mine", { items: [{ id: order.id, token }] }); ok(s === 200 && h.orders.length === 1 && h.orders[0].step === 0, "read own order");
[s, h] = await j("POST", "/api/orders/mine", { items: [{ id: order.id, token: "wrong-token-xxxxxxxx" }] }); ok(s === 200 && h.orders.length === 0, "wrong token sees nothing");
[s, h] = await j("POST", `/api/orders/${order.id}/approve`, { token }); ok(s === 409, "approve refused before price step");
[s] = await j("GET", "/api/admin/orders"); ok(s === 401 || s === 503, "admin without password refused (" + s + ")");
[s] = await j("GET", "/api/admin/orders", null, { "x-admin-key": "wrong" }); ok(s === 401 || s === 503, "admin wrong password refused");
if (PW) {
  const H = { "x-admin-key": PW };
  [s, h] = await j("GET", "/api/admin/orders", null, H); ok(s === 200 && h.orders.some((o) => o.id === order.id && o.contact.phone === "0501234567"), "admin list shows phone normalised");
  [s, h] = await j("PATCH", `/api/admin/orders/${order.id}`, { step: 4, adminPrice: 640, adminNote: "فحمات وخرط" }, H); ok(s === 200 && h.order.step === 4 && h.order.adminPrice === 640, "admin sets step and price");
  [s, h] = await j("PATCH", `/api/admin/orders/${order.id}`, { step: 99 }, H); ok(h.order.step === 7, "step clamped to last");
  await j("PATCH", `/api/admin/orders/${order.id}`, { step: 4 }, H);
  [s, h] = await j("POST", `/api/orders/${order.id}/approve`, { token: "bad" }); ok(s === 404, "approve with bad token refused");
  [s, h] = await j("POST", `/api/orders/${order.id}/approve`, { token }); ok(s === 200 && h.order.step === 5 && h.order.approvedAt, "customer approves price");
  [s, h] = await j("POST", "/api/orders/mine", { items: [{ id: order.id, token }] }); ok(h.orders[0].adminNote === "فحمات وخرط" && h.orders[0].adminPrice === 640, "customer sees note and price");
  [s, h] = await j("PATCH", `/api/admin/orders/${order.id}`, { cancelled: true }, H); ok(h.order.cancelled === true, "cancel");
  [s, h] = await j("DELETE", `/api/admin/orders/${order.id}`, null, H); ok(s === 200, "delete");
  [s, h] = await j("POST", "/api/orders/mine", { items: [{ id: order.id, token }] }); ok(h.orders.length === 0, "deleted order gone");
}
console.log(fails ? `${fails} failed` : "all passed"); process.exit(fails ? 1 : 0);
