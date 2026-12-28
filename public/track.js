/* Order tracking page: dabbetha.com/track.html#<order id>.<tracking key>
   The key sits after # so it never reaches server logs. Shows each step with
   the photos and videos Dabbetha or the workshop added under it. */
(function(){
const D=window.DAB,API=window.DabAPI,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=v=>Array.isArray(v)?v[0]:(v||'');
const [id,k]=(location.hash.slice(1)||'').split('.');
let last='',cur=null,ask=false,busy=false;
const PAYN=(o,w)=>w==='fix'?'الإصلاح':o.details&&o.details.service?'الدفعة الأولى':o.type==='repair'&&A((o.details||{}).mode)==='mobile'?'الفحص المتنقل':'السطحة والفحص';
const payHTML=o=>{const p=o.pay;if(!p||o.cancelled)return '';const rows=['first','fix'].filter(w=>p[w]&&p[w].a!=null);if(!rows.length)return '';
 return `<div class="card" style="margin-top:12px"><b class="sm">الدفع</b>${rows.map(w=>`<div class="row sm"><span>${PAYN(o,w)} · ${esc(p[w].a)} ر.س</span><span style="color:${p[w].paid?'var(--ok)':'var(--mute)'}">${p[w].paid?'مدفوع':'بانتظار الدفع'}</span></div>`).join('')}</div>`};
function view(o){
 const st=D.stepsOf(o),done=o.step>=st.length-1,d=o.details||{},mob=o.type==='repair'&&A(d.mode)==='mobile',nm=mob?'ما تدفع شي زيادة على الفحص':'ما تدفع شي زيادة على السطحة والفحص';
 const lines=[A(d.car),A(d.service)||A(o.title),A(d.shop),A(d.when)].filter(Boolean);
 const mg=i=>{const l=(o.media||[]).filter(m=>m.s===i);if(!l.length)return '';
  return `<div class="mg">${l.map(m=>{const u=API.mediaUrl(o.id,m,k);return m.t==='video'?`<video src="${esc(u)}#t=0.1" controls playsinline preload="metadata"></video>`:`<button data-img="${esc(u)}" aria-label="كبّر الصورة"><img src="${esc(u)}" loading="lazy" alt=""></button>`}).join('')}</div>`};
 return `<div class="top"><img src="wordmark.svg" alt="ضبّطها"><span class="mute sm">طلب #${esc(o.code)}</span></div>
 <div class="card"><h1>${esc(A(o.title))}</h1>${lines.map(l=>`<div class="mute sm">${esc(l)}</div>`).join('')}</div>
 ${o.cancelled?`<div class="note cx">انلغى هذا الطلب.${o.adminNote?' '+esc(o.adminNote):''}</div>`:o.adminNote?`<div class="note"><span><b>رسالة من ضبّطها</b><br>${esc(o.adminNote)}</span></div>`:''}
 ${o.rejected&&!o.cancelled?`<div class="note"><span>${mob?`ما وافقت على سعر الإصلاح، و${nm}.`:`ما وافقت على سعر الإصلاح، فبنرجّع لك سيارتك، و${nm}.`}</span></div>`:''}
 ${o.adminPrice!=null&&!o.cancelled?`<div class="note pr"><span><b>السعر النهائي للإصلاح: ${esc(o.adminPrice)} ر.س</b>${o.quote&&o.quote.max?`<br>التسعيرة التقريبية كانت من ${esc(o.quote.min)} إلى ${esc(o.quote.max)} ر.س.`:''}<br>هذا السعر النهائي، ما يزيد. ${mob?`لو ما تبغى الإصلاح، ${nm}.`:`لو ما تبغى الإصلاح، نرجّع لك سيارتك و${nm}.`}</span></div>
 ${ask?`<div class="card" style="margin-top:12px"><b>متأكد ما تبغى الإصلاح؟</b><p class="mute sm" style="margin:6px 0 0">${mob?`ما نصلّح شي، و${nm}.`:`نرجّع لك سيارتك، و${nm}.`}</p><button class="btn" data-act="reject">${mob?'إيه، ما أبغى الإصلاح':'إيه، رجّعوا سيارتي'}</button><button class="btn gh" data-act="back">رجوع</button></div>`
  :`<button class="btn" data-act="approve">وافق وادفع · ${esc(o.adminPrice)} ر.س</button><button class="btn gh" data-act="ask">ما أبغى</button>`}`:''}
 ${payHTML(o)}
 <ol class="tl">${st.map((s,i)=>{const cls=i<o.step||(i===o.step&&done)?'done':i===o.step&&!o.cancelled?'cur':'todo';return `<li class="st ${cls}"><span class="d">${cls==='done'?'✓':''}</span><b>${esc(s.t[0])}</b><p class="mute sm">${esc(s.d[0])}</p>${mg(i)}</li>`}).join('')}</ol>
 <p class="mute xs">آخر تحديث: ${new Date(o.updatedAt).toLocaleString('ar-SA',{hour:'numeric',minute:'2-digit',day:'numeric',month:'short'})}</p>`}
async function load(first){
 try{const r=await API.track(id,k);const sig=JSON.stringify([r.order.updatedAt,(r.order.media||[]).length]);
  cur=r.order;if(sig!==last){last=sig;$('#root').innerHTML=view(r.order)}}
 catch(e){if(first||e.status===404)$('#root').innerHTML=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"></div><div class="card empty"><b>ما لقينا الطلب</b><p class="mute sm">تأكد إنك فتحت الرابط كامل مثل ما وصلك في الواتساب.</p></div>`}}
const redraw=()=>{if(cur)$('#root').innerHTML=view(cur)};
document.addEventListener('click',async e=>{const a=e.target.closest('[data-act]');if(a&&cur&&!busy){const t=a.dataset.act;
 if(t==='ask'){ask=true;redraw();return}if(t==='back'){ask=false;redraw();return}
 busy=true;a.disabled=true;try{const r=await (t==='approve'?API.approve(cur.id,null,k):API.reject(cur.id,null,k));ask=false;last='';await load(false);
  const n=document.createElement('div');n.className='note';n.innerHTML=`<span>${t==='approve'?'وافقت على السعر، ونتواصل معك للدفع.':'تمام، بنرجّع لك سيارتك.'}</span>`;$('#root').prepend(n)}
 catch{a.disabled=false;alert('ما قدرنا نرسل ردك، حدّث الصفحة وجرّب')}busy=false;return}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-img]');if(b){const d=document.createElement('div');d.className='mview';d.innerHTML=`<img src="${esc(b.dataset.img)}" alt=""><button aria-label="إغلاق">×</button>`;d.addEventListener('click',()=>d.remove());document.body.appendChild(d)}});
(async()=>{if(!id||!k){$('#root').innerHTML=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"></div><div class="card empty"><b>الرابط ناقص</b><p class="mute sm">افتح الرابط اللي وصلك في الواتساب.</p></div>`;return}
 await API.init();await load(true);
 setInterval(()=>{if(!document.hidden&&![...document.querySelectorAll('video')].some(v=>!v.paused))load(false)},30000)})();
})();
