/* Order tracking page: dabbetha.com/track.html#<order id>.<tracking key>
   The key sits after # so it never reaches server logs. Shows each step with
   the photos and videos Dabbetha or the workshop added under it. */
(function(){
const D=window.DAB,API=window.DabAPI,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=v=>Array.isArray(v)?v[0]:(v||'');
const [id,k]=(location.hash.slice(1)||'').split('.');
let last='';
function view(o){
 const st=D.STEPS[o.type]||D.STEPS.service,done=o.step>=st.length-1,d=o.details||{};
 const lines=[A(d.car),A(d.service)||A(o.title),A(d.shop),A(d.when)].filter(Boolean);
 const mg=i=>{const l=(o.media||[]).filter(m=>m.s===i);if(!l.length)return '';
  return `<div class="mg">${l.map(m=>{const u=API.mediaUrl(o.id,m,k);return m.t==='video'?`<video src="${esc(u)}#t=0.1" controls playsinline preload="metadata"></video>`:`<button data-img="${esc(u)}" aria-label="كبّر الصورة"><img src="${esc(u)}" loading="lazy" alt=""></button>`}).join('')}</div>`};
 return `<div class="top"><img src="wordmark.svg" alt="ضبّطها"><span class="mute sm">طلب #${esc(o.code)}</span></div>
 <div class="card"><h1>${esc(A(o.title))}</h1>${lines.map(l=>`<div class="mute sm">${esc(l)}</div>`).join('')}</div>
 ${o.cancelled?`<div class="note cx">انلغى هذا الطلب.${o.adminNote?' '+esc(o.adminNote):''}</div>`:o.adminNote?`<div class="note"><span><b>رسالة من ضبّطها</b><br>${esc(o.adminNote)}</span></div>`:''}
 ${o.adminPrice!=null&&!o.cancelled?`<div class="note pr"><span><b>السعر: ${esc(o.adminPrice)} ر.س</b><br>تقدر تعتمده من «طلباتي» في ضبّطها.</span></div>`:''}
 <ol class="tl">${st.map((s,i)=>{const cls=i<o.step||(i===o.step&&done)?'done':i===o.step&&!o.cancelled?'cur':'todo';return `<li class="st ${cls}"><span class="d">${cls==='done'?'✓':''}</span><b>${esc(s.t[0])}</b><p class="mute sm">${esc(s.d[0])}</p>${mg(i)}</li>`}).join('')}</ol>
 <p class="mute xs">آخر تحديث: ${new Date(o.updatedAt).toLocaleString('ar-SA',{hour:'numeric',minute:'2-digit',day:'numeric',month:'short'})}</p>`}
async function load(first){
 try{const r=await API.track(id,k);const sig=JSON.stringify([r.order.updatedAt,(r.order.media||[]).length]);
  if(sig!==last){last=sig;$('#root').innerHTML=view(r.order)}}
 catch(e){if(first||e.status===404)$('#root').innerHTML=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"></div><div class="card empty"><b>ما لقينا الطلب</b><p class="mute sm">تأكد إنك فتحت الرابط كامل مثل ما وصلك في الواتساب.</p></div>`}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-img]');if(b){const d=document.createElement('div');d.className='mview';d.innerHTML=`<img src="${esc(b.dataset.img)}" alt=""><button aria-label="إغلاق">×</button>`;d.addEventListener('click',()=>d.remove());document.body.appendChild(d)}});
(async()=>{if(!id||!k){$('#root').innerHTML=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"></div><div class="card empty"><b>الرابط ناقص</b><p class="mute sm">افتح الرابط اللي وصلك في الواتساب.</p></div>`;return}
 await API.init();await load(true);
 setInterval(()=>{if(!document.hidden&&![...document.querySelectorAll('video')].some(v=>!v.paused))load(false)},30000)})();
})();
