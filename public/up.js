/* Partner link: dabbetha.com/up.html#<order id>.<key>
   The workshop's key opens the workshop page, the tow driver's key opens the tow page.
   Both can add photos and videos and press the buttons that move the order's step
   («أنا في الطريق»، «استلمت السيارة»، «خلص الفحص» with the inspection report، «خلص الإصلاح»).
   The report lists the problem the customer asked about, then other problems found, each
   with a price and the workshop's advice. It reaches Dabbetha first, never the customer.
   Shows no customer details, and stops working once the order is done or cancelled. */
(function(){
const D=window.DAB,API=window.DabAPI,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const A=v=>Array.isArray(v)?v[0]:(v||'');
const [id,u]=(location.hash.slice(1)||'').split('.');
let info=null,busy=false,draft={touched:false,items:[]};
const ACT={onway:['🚚 أنا في الطريق','العميل يشوف إن السطحة في الطريق'],picked:['✅ استلمت السيارة','العميل يشوف إن سيارته انستلمت'],fixed:['🔧 خلص الإصلاح','العميل يشوف إن سيارته راجعة له']};
const top=r=>`<div class="top"><img src="wordmark.svg" alt="ضبّطها"><span class="mute sm">${r==='tow'?'رابط السطحة':r==='shop'?'رابط الورشة':'رفع صور وفيديو'}</span></div>`;
const tile=m=>{const s=API.mediaUrl(id,m,u);return `<div class="mt">${m.t==='video'?`<video src="${esc(s)}#t=0.1" controls playsinline preload="metadata"></video>`:`<a href="${esc(s)}" target="_blank" rel="noopener"><img src="${esc(s)}" loading="lazy" alt=""></a>`}</div>`};
const ADV=D.ADV;
const blank=()=>({d:'',p:'',adv:'soon'});
function itemsOf(o){if(draft.touched)return draft.items;const r=o.report;return r&&r.items?r.items.map(x=>({d:x.d,p:String(x.p),adv:x.adv})):[blank()]}
function reportBox(o){const r=o.report,can=o.acts.includes('report');
 if(r&&r.sent){const ok=r.approved;return `<div class="card" style="margin-top:12px"><b class="sm">تقرير الفحص</b>${r.items.map((x,i)=>`<div class="row sm"><span>${ok?(ok.includes(i)?'✅ ':(r.later||[]).includes(i)?'⏰ ':'⬜ '):''}${esc(x.d)}${i?` · <span class="mute">${esc(ADV[x.adv][0])}</span>`:''}</span><b>${esc(x.p)} ر.س</b></div>`).join('')}
  <p class="mute xs">${ok?`✅ يعني العميل وافق عليها، اشتغلوا عليها بس.${(r.later||[]).length?' ⏰ يعني يبغاها بعدين، مو الحين.':''}`:'وصل السعر للعميل، وننتظر موافقته.'}</p></div>`}
 if(!can)return '';
 const items=itemsOf(o),media=o.mine.filter(m=>m.hold&&!m.sheet).length,sheet=o.mine.filter(m=>m.sheet).length;
 return `<div class="card" style="margin-top:12px" id="rep"><b>تقرير الفحص</b>
 ${r?`<p class="sm" style="color:var(--ok);margin:6px 0 0">وصل تقريرك لضبّطها. نراجعه ونرسل السعر للعميل، وتقدر تعدّله لين ذاك الوقت.</p>`:`<p class="mute sm" style="margin:6px 0 0">اكتب المشكلة اللي طلبها العميل وسعرها، وأي مشاكل ثانية لقيتوها في الفحص. التقرير يوصل لضبّطها أول قبل العميل.</p>`}
 ${items.map((x,i)=>`<div class="it" data-i="${i}">
  <div class="row sm" style="margin:0"><b>${i?`مشكلة ثانية لقيتوها (${i})`:'المشكلة اللي طلبها العميل'}</b>${i?`<button class="lnk" data-del="${i}">احذف</button>`:''}</div>
  <textarea class="fld" data-f="d" maxlength="300" rows="2" placeholder="${i?'مثلاً: كفرات خلفية قربت تخلص':'مثلاً: فحمات قدام خلصانة والهوبات تحتاج خرط'}">${esc(x.d)}</textarea>
  <input class="fld" data-f="p" type="text" inputmode="numeric" dir="ltr" value="${esc(x.p)}" placeholder="السعر بالريال، شامل القطع والشغل">
  ${i?`<select class="fld" data-f="adv">${Object.entries(ADV).map(([k,v])=>`<option value="${k}"${x.adv===k?' selected':''}>${esc(v[0])}</option>`).join('')}</select>`:''}
 </div>`).join('')}
 ${items.length<10?`<button class="btn gh" data-add="1">+ أضف مشكلة ثانية لقيتوها</button>`:''}
 <label class="btn gh" id="rpick"><input type="file" id="rf" accept="image/*,video/*" multiple hidden ${busy?'disabled':''}>${busy?'جاري الرفع…':`🎥 صوّر العطل فيديو أو صور${media?` (${media})`:''}`}</label>
 <label class="btn gh"><input type="file" id="sf" accept="image/*" multiple hidden ${busy?'disabled':''}>${`📄 صوّر ورقة الفحص (اختياري)${sheet?` (${sheet})`:''}`}</label>
 <p class="mute xs">ورقة الفحص تشوفها ضبّطها بس.</p>
 <div id="rprog"></div>
 <p class="xs" id="rmsg"></p>
 <button class="btn" data-act="report" ${busy?'disabled':''}>${r?'حدّث التقرير':'خلص الفحص، أرسل التقرير'}</button></div>`}
function render(msg){const o=info.order,st=D.stepsOf({type:o.type,details:{mode:o.mode}}),r=o.role;
 const wa=info.biz?`https://wa.me/${info.biz}?text=${encodeURIComponent(`هلا 👋 هذي صور وفيديو طلب ضبّطها رقم #${o.code}`)}`:'';
 const btns=o.acts.filter(a=>ACT[a]),held=o.mine.filter(m=>m.hold),general=o.mine.filter(m=>!m.hold);
 $('#root').innerHTML=top(r)+`<div class="card"><h1>طلب #${esc(o.code)}</h1><div class="mute sm">${esc(A(o.car))}</div><div class="mute sm">${esc(A(o.title))}</div>
 ${o.closed?'':`<div class="row sm"><span class="mute">الخطوة الحالية</span><b>${esc((st[o.step]||st[0]).t[0])}</b></div>`}</div>
 ${o.cust&&o.cust.length?`<div class="card" style="margin-top:12px"><b class="sm">صور وفيديو العميل للمشكلة (${o.cust.length})</b><div class="mg">${o.cust.map(tile).join('')}</div></div>`:''}
 ${o.closed?`<div class="card empty" style="margin-top:12px"><b>انقفل الرابط</b><p class="mute sm">الطلب خلص أو انلغى، فما يحتاج ترفع شيء.</p></div>`:`
 ${btns.map(a=>`<button class="btn" data-act="${a}" ${busy?'disabled':''}>${ACT[a][0]}</button><p class="mute xs" style="margin:6px 0 0">${ACT[a][1]} على طول.</p>`).join('')}
 ${r==='shop'?reportBox(o):''}
 <p class="sm" style="margin-top:18px"><b>${r==='tow'?'صوّر السيارة من كل الجهات قبل التحميل':'صور وفيديو للطلب'}</b></p>
 <label class="btn${btns.length||(r==='shop'&&o.acts.includes('report'))?' gh':''}" id="pick"><input type="file" id="f" accept="image/*,video/*" multiple hidden ${busy?'disabled':''}>${busy?'جاري الرفع…':'📸 صوّر أو اختر صور وفيديو'}</label>
 <p class="mute xs">${r==='tow'&&o.acts.includes('picked')?'لما ترفع صور السيارة، يشوف العميل إن سيارته انستلمت. ':''}الفيديو لحد ${Math.round(API.MAXB/1e6)} ميقا تقريباً (يعني 20 إلى 30 ثانية). الصور تصغر لحالها.</p>
 <div id="prog"></div>
 ${msg?`<p class="sm" id="msg" style="color:var(--ok)">${esc(msg)}</p>`:''}
 ${general.length?`<p class="sm"><b>اللي رفعته (${general.length})</b></p><div class="mg">${general.map(tile).join('')}</div>`:''}
 ${held.length?`<p class="sm"><b>صور وفيديو التقرير (${held.length})</b></p><div class="mg">${held.map(tile).join('')}</div>`:''}
 ${wa?`<a class="btn wa" href="${esc(wa)}" target="_blank" rel="noopener">أو أرسلها لواتساب ضبّطها</a><p class="mute xs">يفتح الواتساب برقم الطلب، وترفق الصور والفيديو بنفسك.</p>`:''}`}`}
async function load(){info=await API.up(id,u);render()}
const keep=()=>{const els=[...document.querySelectorAll('#rep .it')];if(!els.length)return;draft={touched:true,items:els.map(el=>({d:el.querySelector('[data-f=d]').value,p:el.querySelector('[data-f=p]').value,adv:(el.querySelector('[data-f=adv]')||{}).value||'now'}))}};
const errOf=x=>x.status===413?'فيه ملف أكبر من الحد، صوّر فيديو أقصر':x.status===415?'فيه ملف نوعه ما ينفع، ارفع صور أو فيديو بس':x.status===410?'انقفل الرابط لأن الطلب خلص':x.status===409?'وصل الطلب للحد الأعلى من الملفات':'ما انرفع ملف، تأكد من النت وجرّب مرة ثانية';
document.addEventListener('input',e=>{if(e.target.closest('#rep .it'))keep()});
document.addEventListener('click',e=>{const ad=e.target.closest('[data-add]'),dl=e.target.closest('[data-del]');if(!ad&&!dl)return;keep();const items=itemsOf(info.order).slice();if(ad)items.push(blank());else items.splice(+dl.dataset.del,1);draft={touched:true,items};render()});
document.addEventListener('change',async e=>{if(e.target.closest('#rep .it'))return keep();const rep=e.target.id==='rf'?1:e.target.id==='sf'?2:0;if((e.target.id!=='f'&&!rep)||busy)return;const files=[...e.target.files];if(!files.length)return;keep();busy=true;render();
 let okN=0,err='';for(const [n,f] of files.entries()){$(rep?'#rprog':'#prog').innerHTML=`<div class="row xs mute"><span>${esc(f.name||'ملف')}</span><span>${n+1} من ${files.length}</span></div><div class="bar"><i id="pb"></i></div>`;
  try{await API.upFile(id,u,f,p=>{const b=$('#pb');if(b)b.style.width=Math.round(p*100)+'%'},rep);okN++}
  catch(x){err=errOf(x);if(x.status===410)break}}
 busy=false;try{await load()}catch{}const m=err?(okN?`انرفع ${okN}. `:'')+err:`انرفع ${okN} ${okN===1?'ملف':'ملفات'}، يعطيك العافية`;
 if(rep){render();const el=$('#rmsg');if(el){el.textContent=m;el.style.color=err?'var(--warn)':'var(--ok)'}}else{render(m);if(err){const p=$('#msg');if(p)p.style.color='var(--warn)'}}});
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;const a=b.dataset.act;
 // a tap by mistake would change the customer's page, so the first tap asks to confirm
 if(!b.dataset.armed){b.dataset.armed='1';const t=b.textContent;b.textContent='اضغط مرة ثانية للتأكيد';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent=t}},3500);return}
 const body={a};if(a==='report'){keep();body.items=itemsOf(info.order)}
 busy=true;b.disabled=true;
 try{info=await API.upAct(id,u,body);busy=false;draft={touched:false,items:[]};render(a==='report'?'وصل التقرير لضبّطها، يعطيك العافية':'تمام، تحدّثت الخطوة عند العميل')}
 catch(x){busy=false;render();const fl=x.fields||[],msg=x.status===400?(fl.some(f=>f[0]==='d')?'اكتب وصف كل مشكلة':fl.some(f=>f[0]==='p')?'اكتب سعر كل مشكلة بالأرقام':'اختر النصيحة لكل مشكلة'):x.status===409?'هالخطوة ما تنفع الحين، حدّث الصفحة':x.status===410?'انقفل الرابط لأن الطلب خلص':'ما انحفظ، تأكد من النت وجرّب مرة ثانية';
  const el=a==='report'?$('#rmsg'):null;if(el){el.textContent=msg;el.style.color='var(--warn)'}else{render(msg);const p=$('#msg');if(p)p.style.color='var(--warn)'}}});
(async()=>{if(!id||!u){$('#root').innerHTML=top()+`<div class="card empty"><b>الرابط ناقص</b><p class="mute sm">افتح الرابط كامل مثل ما وصلك.</p></div>`;return}
 await API.init();try{await load()}catch{$('#root').innerHTML=top()+`<div class="card empty"><b>ما لقينا الطلب</b><p class="mute sm">تأكد إنك فتحت الرابط كامل مثل ما وصلك في الواتساب.</p></div>`}})();
})();
