/* Upload page for the workshop or tow driver: dabbetha.com/up.html#<order id>.<upload key>
   Adds photos and videos to the order's current step. Shows no customer details,
   and stops working once the order is done or cancelled. */
(function(){
const D=window.DAB,API=window.DabAPI,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=v=>Array.isArray(v)?v[0]:(v||'');
const [id,u]=(location.hash.slice(1)||'').split('.');
let info=null,busy=false;
const top=`<div class="top"><img src="wordmark.svg" alt="ضبّطها"><span class="mute sm">رفع صور وفيديو</span></div>`;
function render(msg){const o=info.order,st=D.stepsOf({type:o.type,details:{mode:o.mode}});
 const wa=info.biz?`https://wa.me/${info.biz}?text=${encodeURIComponent(`هلا 👋 هذي صور وفيديو طلب ضبّطها رقم #${o.code}`)}`:'';
 $('#root').innerHTML=top+`<div class="card"><h1>طلب #${esc(o.code)}</h1><div class="mute sm">${esc(A(o.car))}</div><div class="mute sm">${esc(A(o.title))}</div>
 ${o.closed?'':`<div class="row sm"><span class="mute">الخطوة الحالية</span><b>${esc((st[o.step]||st[0]).t[0])}</b></div>`}</div>
 ${o.cust&&o.cust.length?`<div class="card" style="margin-top:12px"><b class="sm">صور وفيديو العميل للمشكلة (${o.cust.length})</b><div class="mg">${o.cust.map(m=>{const s=API.mediaUrl(id,m,u);return m.t==='video'?`<video src="${esc(s)}#t=0.1" controls playsinline preload="metadata"></video>`:`<a href="${esc(s)}" target="_blank" rel="noopener"><img src="${esc(s)}" loading="lazy" alt=""></a>`}).join('')}</div></div>`:''}
 ${o.closed?`<div class="card empty" style="margin-top:12px"><b>انقفل الرابط</b><p class="mute sm">الطلب خلص أو انلغى، فما يحتاج ترفع شيء.</p></div>`:`
 <label class="btn" id="pick"><input type="file" id="f" accept="image/*,video/*" multiple hidden ${busy?'disabled':''}>${busy?'جاري الرفع…':'📸 صوّر أو اختر صور وفيديو'}</label>
 <p class="mute xs">الفيديو لحد ${Math.round(API.MAXB/1e6)} ميقا تقريباً (يعني 20 إلى 30 ثانية). الصور تصغر لحالها.</p>
 <div id="prog"></div>
 ${msg?`<p class="sm" style="color:var(--ok)">${esc(msg)}</p>`:''}
 ${o.mine.length?`<p class="sm"><b>اللي رفعته (${o.mine.length})</b></p><div class="mg">${o.mine.map(m=>{const s=API.mediaUrl(id,m,u);return m.t==='video'?`<video src="${esc(s)}#t=0.1" controls playsinline preload="metadata"></video>`:`<div><img src="${esc(s)}" loading="lazy" alt=""></div>`}).join('')}</div>`:''}
 ${wa?`<a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener">أو أرسلها لواتساب ضبّطها</a><p class="mute xs">يفتح الواتساب برقم الطلب، وترفق الصور والفيديو بنفسك.</p>`:''}`}`}
async function load(){info=await API.up(id,u);render()}
document.addEventListener('change',async e=>{if(e.target.id!=='f'||busy)return;const files=[...e.target.files];if(!files.length)return;busy=true;render();
 let okN=0,err='';for(const [n,f] of files.entries()){$('#prog').innerHTML=`<div class="row xs mute"><span>${esc(f.name||'ملف')}</span><span>${n+1} من ${files.length}</span></div><div class="bar"><i id="pb"></i></div>`;
  try{await API.upFile(id,u,f,p=>{const b=$('#pb');if(b)b.style.width=Math.round(p*100)+'%'});okN++}
  catch(x){err=x.status===413?'فيه ملف أكبر من الحد، صوّر فيديو أقصر':x.status===415?'فيه ملف نوعه ما ينفع، ارفع صور أو فيديو بس':x.status===410?'انقفل الرابط لأن الطلب خلص':x.status===409?'وصل الطلب للحد الأعلى من الملفات':'ما انرفع ملف، تأكد من النت وجرّب مرة ثانية';if(x.status===410)break}}
 busy=false;try{await load()}catch{}render(err?(okN?`انرفع ${okN}. `:'')+err:`انرفع ${okN} ${okN===1?'ملف':'ملفات'}، يعطيك العافية`);if(err){const p=document.querySelector('#root p.sm[style]');if(p)p.style.color='var(--warn)'}});
(async()=>{if(!id||!u){$('#root').innerHTML=top+`<div class="card empty"><b>الرابط ناقص</b><p class="mute sm">افتح الرابط كامل مثل ما وصلك.</p></div>`;return}
 await API.init();try{await load()}catch{$('#root').innerHTML=top+`<div class="card empty"><b>ما لقينا الطلب</b><p class="mute sm">تأكد إنك فتحت الرابط كامل مثل ما وصلك في الواتساب.</p></div>`}})();
})();
