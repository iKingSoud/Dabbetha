/* Price request page: dabbetha.com/quote.html#<request id>.<key>
   The customer sees the photos and videos they sent and, once Dabbetha
   answers, the fixed tow + inspection price, the rough repair range and
   «كمّل الطلب», which opens a normal tow order filled from the answer. */
(function(){
const API=window.DabAPI,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=v=>Array.isArray(v)?v[0]:(v||'');
const P=n=>`${Number(n).toLocaleString('ar-SA')} ر.س`;
const [id,k]=(location.hash.slice(1)||'').split('.');
const top=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"><span class="mute sm">طلب التسعيرة</span></div>`;
let last='';
function view(q){
 const mg=q.media&&q.media.length?`<div class="mg">${q.media.map(m=>{const u=API.quoteMediaUrl(q.id,m,k);return m.t==='video'?`<video src="${esc(u)}#t=0.1" controls playsinline preload="metadata"></video>`:`<button data-img="${esc(u)}" aria-label="كبّر الصورة"><img src="${esc(u)}" loading="lazy" alt=""></button>`}).join('')}</div>`:'';
 const r=q.reply;
 const ans=q.ordered?`<div class="note"><span><b>كمّلت الطلب</b><br>تتابع طلبك من «طلباتي» في ضبّطها.</span></div><a class="btn" href="/">افتح ضبّطها</a>`
  :r?`<div class="card" style="margin-top:12px"><b>تسعيرتك</b>
   <div class="row sm"><span>السطحة والفحص (ثابت)</span><b>${P(r.tow)}</b></div>
   ${r.mob!=null?`<div class="row sm"><span>أو فني يجيك يفحص (ثابت)</span><b>${P(r.mob)}</b></div>`:''}
   <div class="row sm"><span>الإصلاح تقريباً</span><b>من ${P(r.min)} إلى ${P(r.max)}</b></div>
   ${r.note?`<p class="sm" style="margin:10px 0 0">${esc(r.note)}</p>`:''}
   <p class="mute sm" style="margin:10px 0 0">السعر النهائي يتحدد بعد الفحص، وما نبدأ إلا بموافقتك.</p></div>
   <a class="btn" href="/#q=${encodeURIComponent(q.id)}.${encodeURIComponent(k)}">كمّل الطلب</a>
   <p class="mute xs">${r.mob!=null?'يفتح لك طلب صيانة، وتختار فيه السطحة أو الفني اللي يجيك، والموعد.':'يفتح لك طلب صيانة بالسطحة، وتختار فيه الموعد والورشة.'}</p>`
  :`<div class="note"><span><b>بنرد عليك قريب</b><br>نشوف الصور والفيديو، ونرسل لك التسعيرة على الواتساب.</span></div>`;
 return top+`<div class="card"><h1>طلب #${esc(q.code)}</h1><div class="mute sm">${esc(A(q.car))}</div>${q.desc?`<p class="sm" style="margin:8px 0 0">${esc(q.desc)}</p>`:''}${mg}</div>${ans}`}
async function load(first){
 try{const r=await API.quote(id,k);const sig=JSON.stringify([r.quote.updatedAt,r.quote.ordered]);if(sig!==last){last=sig;$('#root').innerHTML=view(r.quote)}}
 catch(e){if(first||e.status===404)$('#root').innerHTML=top+`<div class="card empty"><b>ما لقينا الطلب</b><p class="mute sm">تأكد إنك فتحت الرابط كامل مثل ما وصلك في الواتساب.</p></div>`}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-img]');if(b){const d=document.createElement('div');d.className='mview';d.innerHTML=`<img src="${esc(b.dataset.img)}" alt=""><button aria-label="إغلاق">×</button>`;d.addEventListener('click',()=>d.remove());document.body.appendChild(d)}});
(async()=>{if(!id||!k){$('#root').innerHTML=top+`<div class="card empty"><b>الرابط ناقص</b><p class="mute sm">افتح الرابط اللي وصلك في الواتساب.</p></div>`;return}
 await API.init();await load(true);
 setInterval(()=>{if(!document.hidden&&![...document.querySelectorAll('video')].some(v=>!v.paused))load(false)},30000)})();
})();
