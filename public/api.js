/* ضبّطها: talks to the server (/api/...). When there is no server, as in a
   private preview, it keeps orders in this browser so every screen still works. */
(function(){
const mem={};
const LS={
 get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch{return k in mem?mem[k]:d}},
 set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{mem[k]=v}}
};
const STEPCOUNT={repair:8,part:5,service:5,sub:3};
const rnd=n=>{const a=new Uint8Array(n);crypto.getRandomValues(a);return Array.from(a,b=>'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b%62]).join('')};

/* inside the phone app (Capacitor) the screens are local, so the API is on the website */
const BASE=(window.Capacitor&&window.Capacitor.isNativePlatform&&window.Capacitor.isNativePlatform())?'https://dabbetha.com':'';
async function call(method,url,body,headers={}){
 const r=await fetch(BASE+url,{method,headers:{'content-type':'application/json',...headers},body:body?JSON.stringify(body):undefined,cache:'no-store'});
 let j={};try{j=await r.json()}catch{}
 if(!r.ok){const e=new Error(j.error||('http_'+r.status));e.status=r.status;e.fields=j.fields||[];throw e}
 return j;
}

/* preview backend: same answers as the server, kept in this browser */
const MK='dab_preview_orders';
const mock={
 urls:{},
 all(){return LS.get(MK,[])}, save(a){LS.set(MK,a)},
 create(b){
  const f=[];const c=b.contact||{};
  const ph=String(c.phone||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-()+]/g,'').replace(/^00966|^966/,'0').replace(/^5(\d{8})$/,'05$1');
  if(!c.name||c.name.trim().length<2)f.push('name');if(!/^05\d{8}$/.test(ph))f.push('phone');if(!c.area||c.area.trim().length<2)f.push('area');if(b.terms!==true)f.push('terms');
  if(f.length){const e=new Error('invalid');e.status=400;e.fields=f;throw e}
  const now=new Date().toISOString(),token=rnd(24);
  const qt=b.quote&&mockQ.all().find(x=>x.id===b.quote.id&&x.qk===b.quote.k&&x.reply&&!x.orderId);
  const o={id:rnd(16),code:String(10000+Math.floor(Math.random()*90000)),type:b.type,title:b.title,details:b.details||{},estimate:b.estimate??null,contact:{name:c.name.trim(),phone:ph,area:c.area,address:c.address||''},towAck:!!b.towAck,step:0,cancelled:false,adminNote:'',adminPrice:null,approvedAt:null,history:[{step:0,at:now}],createdAt:now,updatedAt:now,_t:token,tk:rnd(24),uk:rnd(24),dk:rnd(24),media:[]};
  if(qt&&o.type==='repair'){const om=(o.details||{}).mode,omb=o.type==='repair'&&(Array.isArray(om)?om[0]:om)==='mobile'&&qt.reply.mob!=null;o.quote={id:qt.id,code:qt.code,tow:qt.reply.tow,mob:qt.reply.mob??null,min:qt.reply.min,max:qt.reply.max};o.estimate=omb?qt.reply.mob:qt.reply.tow;o.media=qt.media.map(m=>({...m,s:0,by:'customer',src:'q-'+qt.id}));const qa=mockQ.all();qa.find(x=>x.id===qt.id).orderId=o.id;mockQ.save(qa)}
  if(o.type==='repair')o.pay={first:{a:o.estimate,paid:false}};
  const a=this.all();a.unshift(o);this.save(a);
  return {order:strip(o),token};
 },
 mine(items){const a=this.all();return {orders:items.map(it=>a.find(o=>o.id===it.id&&o._t===it.token)).filter(Boolean).map(strip)}},
 own(id,token,k){const a=this.all(),o=a.find(x=>x.id===id&&((token&&x._t===token)||(k&&x.tk===k)));if(!o){const e=new Error('not_found');e.status=404;throw e}
  if(o.type!=='repair'||o.step!==4||o.cancelled||o.adminPrice==null){const e=new Error('not_waiting');e.status=409;throw e}return [a,o]},
 approve(id,token,k,pick,later){const [a,o]=this.own(id,token,k);
  const now=new Date().toISOString();let tot=o.adminPrice;if(o.offer&&o.offer.items&&o.offer.items.length){const n=o.offer.items.length;o.picked=[...new Set(pick||[])].filter(i=>Number.isInteger(i)&&i>0&&i<n).sort((x,y)=>x-y);o.later=[...new Set(later||[])].filter(i=>Number.isInteger(i)&&i>0&&i<n&&!o.picked.includes(i)&&o.offer.items[i].adv!=='now').sort((x,y)=>x-y);tot=o.offer.items[0].p+o.picked.reduce((t,i)=>t+o.offer.items[i].p,0);o.approvedTotal=tot}
  o.step=5;o.approvedAt=now;o.updatedAt=now;o.pay={...(o.pay||{}),fix:{a:tot,paid:false}};o.history.push({step:5,at:now,by:'customer'});this.save(a);return {order:strip(o)}},
 reject(id,token,k){const [a,o]=this.own(id,token,k);const m=(o.details||{}).mode,mob=(Array.isArray(m)?m[0]:m)==='mobile';
  const now=new Date().toISOString();o.step=mob?7:6;o.rejected=true;o.rejectedAt=now;o.updatedAt=now;o.history.push({step:6,at:now,by:'customer',rejected:true});this.save(a);return {order:strip(o)}},
 rate(id,token,s){const a=this.all(),o=a.find(x=>x.id===id&&x._t===token);if(!o){const e=new Error('not_found');e.status=404;throw e}
  if(o.rating||o.cancelled||o.step<(STEPCOUNT[o.type]||5)-1){const e=new Error('not_done');e.status=409;throw e}
  o.rating={s,at:new Date().toISOString()};this.save(a);const pid=o.details&&o.details.pid&&(Array.isArray(o.details.pid)?o.details.pid[0]:o.details.pid);
  if(pid){const r=LS.get('dab_ratings_preview',{}),c=r[pid]||{sum:0,n:0};r[pid]={sum:c.sum+s,n:c.n+1};LS.set('dab_ratings_preview',r)}return {order:strip(o)}},
 list(){const a=this.all();let ch=0;a.forEach(o=>{if(!o.tk){o.tk=rnd(24);ch=1}if(!o.uk){o.uk=rnd(24);ch=1}if(!o.dk){o.dk=rnd(24);ch=1}if(!o.media){o.media=[];ch=1}});if(ch)this.save(a);return {orders:a.map(({_t,...o})=>({...o,media:(o.media||[]).map(m=>this.urls[m.k]?{...m,url:this.urls[m.k]}:m)}))}},
 track(id,k){const o=this.all().find(x=>x.id===id&&x.tk===k);if(!o){const e=new Error('not_found');e.status=404;throw e}const d=o.details||{};return {order:{id:o.id,code:o.code,type:o.type,title:o.title,step:o.step,cancelled:o.cancelled,adminNote:o.adminNote,adminPrice:o.type==='repair'&&o.step===4?o.adminPrice:null,rejected:!!o.rejected,pay:o.pay||null,offer:o.offer&&o.step>=4?o.offer:null,picked:o.picked||null,later:o.later||null,approvedTotal:o.approvedTotal??null,quote:o.quote?{code:o.quote.code,min:o.quote.min,max:o.quote.max}:null,createdAt:o.createdAt,updatedAt:o.updatedAt,details:{car:d.car,service:d.service,shop:d.shop,when:d.when},media:(o.media||[]).filter(m=>!m.hold).map(m=>({k:m.k,s:m.s,t:m.t,at:m.at,url:this.urls[m.k]}))}}},
 role(o,u){return o&&u?(o.uk===u?'shop':o.dk===u?'tow':''):''},
 acts(o,r){const last=(STEPCOUNT[o.type]||5)-1;if(o.type!=='repair'||o.cancelled||o.step>=last)return [];if(r==='tow')return [o.step<1&&'onway',o.step<2&&'picked'].filter(Boolean);if(r==='shop')return [o.step<=3&&!(o.report&&o.report.sent)&&'report',o.step===5&&'fixed'].filter(Boolean);return []},
 up(id,u){const o=this.all().find(x=>x.id===id&&this.role(x,u));if(!o){const e=new Error('not_found');e.status=404;throw e}const r=this.role(o,u),last=(STEPCOUNT[o.type]||5)-1;return {order:{code:o.code,type:o.type,title:o.title,step:o.step,closed:!!o.cancelled||o.step>=last,role:r,mode:(o.details||{}).mode,car:(o.details||{}).car,mine:(o.media||[]).filter(m=>m.by===r).map(m=>({k:m.k,t:m.t,at:m.at,hold:!!m.hold,sheet:!!m.sheet,url:this.urls[m.k]})),cust:r==='shop'?(o.media||[]).filter(m=>m.by==='customer').map(m=>({k:m.k,t:m.t,at:m.at,url:this.urls[m.k]})):[],acts:this.acts(o,r),report:r==='shop'&&o.report?{items:o.report.items,at:o.report.at,sent:!!o.report.sent,approved:o.approvedAt?[0,...(o.picked||[])]:null,later:o.approvedAt?o.later||[]:null}:null},biz:LS.get('dab_biz_preview','')}},
 act(id,u,b){const a=this.all(),o=a.find(x=>x.id===id&&this.role(x,u));if(!o){const e=new Error('not_found');e.status=404;throw e}const r=this.role(o,u);if(!this.acts(o,r).includes(b.a)){const e=new Error('not_now');e.status=409;throw e}
  const at=new Date().toISOString(),st=(s,by)=>{o.step=s;o.history.push({step:s,at,by})};
  if(b.a==='onway')st(1,'tow');else if(b.a==='picked')st(2,'tow');else if(b.a==='fixed')st(6,'shop');
  else{const l=Array.isArray(b.items)?b.items.slice(0,10):[],f=[],items=l.map((x,i)=>{const d=String(x.d||'').trim().slice(0,300),raw=String(x.p??'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).trim(),p=Number(raw),adv=i===0?'now':x.adv;if(d.length<3)f.push('d'+i);if(raw===''||!isFinite(p)||p<0)f.push('p'+i);if(!['now','soon','later'].includes(adv))f.push('a'+i);return {d,p:Math.round(p),adv}});if(!l.length)f.push('items');if(f.length){const e=new Error('invalid');e.status=400;e.fields=f;throw e}o.report={items,at,sent:false};if(o.step<3)st(3,'shop');}
  o.updatedAt=at;this.save(a);return this.up(id,u)},
 update(id,p){const a=this.all(),o=a.find(x=>x.id===id);if(!o){const e=new Error('not_found');e.status=404;throw e}const now=new Date().toISOString();
  if(Number.isInteger(p.step)){const s=Math.max(0,Math.min(p.step,(STEPCOUNT[o.type]||5)-1));if(s!==o.step){o.step=s;o.history.push({step:s,at:now,by:'admin'})}}
  if(typeof p.cancelled==='boolean')o.cancelled=p.cancelled;
  if(typeof p.adminNote==='string')o.adminNote=p.adminNote.slice(0,400);
  if('adminPrice' in p){const n=Number(p.adminPrice),b=o.adminPrice;o.adminPrice=p.adminPrice===null||p.adminPrice===''||!isFinite(n)?null:Math.round(n);if(b==null&&o.adminPrice!=null&&o.type==='repair'&&o.step<4&&!o.cancelled){o.step=4;o.history.push({step:4,at:now,by:'auto'})}}
  if(p.paid&&o.pay)['first','fix'].forEach(w=>{if(typeof p.paid[w]==='boolean'&&o.pay[w]){o.pay[w].paid=p.paid[w];o.pay[w].at=p.paid[w]?now:null;if(w==='first'&&p.paid[w]&&o.type==='repair'&&o.step===0&&!o.cancelled&&!Number.isInteger(p.step)){o.step=1;o.history.push({step:1,at:now,by:'auto'})}}});
  if(p.offer&&Array.isArray(p.offer.items)){const it=p.offer.items.slice(0,10).map((x,i)=>({d:String(x.d||'').trim().slice(0,300),p:Math.max(0,Math.round(+x.p||0)),adv:i===0?'now':['now','soon','later'].includes(x.adv)?x.adv:'soon'})).filter(x=>x.d);if(it.length){o.offer={items:it};o.adminPrice=it[0].p;delete o.picked;delete o.later;delete o.approvedTotal}}
  if(p.release===true){(o.media||[]).forEach(m=>{if(m.hold&&(!m.sheet||p.shareSheet===true))delete m.hold});if(o.report)o.report.sent=now}
  o.updatedAt=now;this.save(a);const {_t,...s}=o;return {order:s}},
 del(id){this.save(this.all().filter(o=>o.id!==id));return {ok:true}},
 delMedia(id,k){const a=this.all(),o=a.find(x=>x.id===id);if(o)o.media=(o.media||[]).filter(m=>m.k!==k);this.save(a);return {ok:true}}
};
/* preview backend for «اطلب تسعيرة» */
const mockQ={
 all(){return LS.get('dab_quotes_preview',[])}, save(a){LS.set('dab_quotes_preview',a)},
 err(s,m){const e=new Error(m);e.status=s;return e},
 find(id,k){const q=this.all().find(x=>x.id===id&&x.qk===k);if(!q)throw this.err(404,'not_found');return q},
 view(q){return {id:q.id,code:q.code,car:q.car,desc:q.desc,note:q.note||'',done:!!q.done,media:q.media.map(m=>({k:m.k,t:m.t,at:m.at,url:mock.urls[m.k]})),reply:q.reply||null,ordered:!!q.orderId,createdAt:q.createdAt,updatedAt:q.updatedAt}},
 create(b){const ph=String(b.phone||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-()+]/g,'').replace(/^00966|^966/,'0').replace(/^5(\d{8})$/,'05$1');const f=[];const car=Array.isArray(b.car)?b.car:[b.car,b.car];if(!car[0]||String(car[0]).trim().length<2)f.push('car');if(!/^05\d{8}$/.test(ph))f.push('phone');if(f.length){const e=this.err(400,'invalid');e.fields=f;throw e}
  const now=new Date().toISOString(),q={id:rnd(16),code:String(10000+Math.floor(Math.random()*90000)),qk:rnd(24),car,desc:String(b.desc||'').slice(0,600),note:String(b.note||'').slice(0,300),phone:ph,media:[],done:false,reply:null,orderId:null,createdAt:now,updatedAt:now};
  const a=this.all();a.unshift(q);this.save(a);return {id:q.id,qk:q.qk,code:q.code}},
 add(id,k){return (blob,type)=>{const a=this.all(),q=a.find(x=>x.id===id&&x.qk===k);if(!q)throw this.err(404,'not_found');if(q.done)throw this.err(410,'closed');if(q.media.length>=5)throw this.err(409,'too_many');
  const m={k:rnd(12),s:0,t:type.startsWith('video')?'video':'image',ct:type,sz:blob.size,at:new Date().toISOString(),by:'customer'};q.media.push(m);this.save(a);mock.urls[m.k]=URL.createObjectURL(blob);return {media:m}}},
 send(id,k){const a=this.all(),q=a.find(x=>x.id===id&&x.qk===k);if(!q)throw this.err(404,'not_found');if(!q.desc&&!q.media.length)throw this.err(400,'empty');q.done=true;q.updatedAt=new Date().toISOString();this.save(a);return {quote:this.view(q)}},
 get(id,k){return {quote:this.view(this.find(id,k))}},
 list(){return {quotes:this.all().map(q=>({...q,media:q.media.map(m=>mock.urls[m.k]?{...m,url:mock.urls[m.k]}:m)}))}},
 reply(id,r){const a=this.all(),q=a.find(x=>x.id===id);if(!q)throw this.err(404,'not_found');if(r===null)q.reply=null;else{const n=v=>v===''||v==null||!isFinite(+v)||+v<0?null:Math.round(+v);const tow=n(r.tow),min=n(r.min),max=n(r.max);if(tow===null){const e=this.err(400,'invalid');e.fields=['tow'];throw e}if(min===null||max===null||min>max){const e=this.err(400,'invalid');e.fields=['range'];throw e}q.reply={tow,min,max,mob:n(r.mob),note:String(r.note||'').slice(0,400),at:new Date().toISOString()}}q.updatedAt=new Date().toISOString();this.save(a);return {quote:q}},
 del(id){this.save(this.all().filter(q=>q.id!==id));return {ok:true}}
};
function strip(o){const {_t,uk,dk,report,contact,...r}=o;return {...r,contact:{name:contact.name},media:(o.media||[]).filter(m=>!m.hold)}}

/* photos and videos: shrink photos before upload, send the file as the body */
const EXT={mov:'video/quicktime',mp4:'video/mp4',m4v:'video/mp4',webm:'video/webm','3gp':'video/3gpp',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp',heic:'image/heic',heif:'image/heif'};
const MAXB=25000000;
const ftype=f=>{const t=(f.type||'').toLowerCase();if(EXT[(f.name||'').split('.').pop().toLowerCase()]&&(!t||t==='application/octet-stream'))return EXT[f.name.split('.').pop().toLowerCase()];return t};
async function prepFile(f){const t=ftype(f);
 if(!/^image\/(jpeg|png|webp)$/.test(t))return {blob:f,type:t};
 try{const url=URL.createObjectURL(f);const img=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;setTimeout(no,4000);i.src=url});
  const sc=Math.min(1,1600/Math.max(img.naturalWidth,img.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(img.naturalWidth*sc);c.height=Math.round(img.naturalHeight*sc);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
  const b=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.82));return b&&b.size<f.size?{blob:b,type:'image/jpeg'}:{blob:f,type:t}}catch{return {blob:f,type:t}}}
function sendFile(url,headers,blob,type,onp){return new Promise((ok,no)=>{const x=new XMLHttpRequest();x.open('POST',BASE+url);Object.entries(headers).forEach(([k,v])=>x.setRequestHeader(k,v));x.setRequestHeader('content-type',type);
 x.upload.onprogress=e=>{if(onp&&e.lengthComputable)onp(e.loaded/e.total)};
 x.onload=()=>{let j={};try{j=JSON.parse(x.responseText)}catch{}if(x.status>=200&&x.status<300)ok(j);else{const e=new Error(j.error||'http_'+x.status);e.status=x.status;no(e)}};
 x.onerror=()=>{const e=new Error('network');e.status=0;no(e)};x.send(blob)})}
async function upload(url,headers,file,onp,mockAdd){const {blob,type}=await prepFile(file);
 if(!/^(image|video)\//.test(type)){const e=new Error('bad_type');e.status=415;throw e}
 if(blob.size>MAXB){const e=new Error('too_large');e.status=413;throw e}
 if(mockAdd)return mockAdd(blob,type);return sendFile(url,headers,blob,type,onp)}
const quoteMediaUrl=(id,m,k)=>m.url||mock.urls[m.k]||`${BASE}/api/quotes/${encodeURIComponent(id)}/m/${encodeURIComponent(m.k)}?k=${encodeURIComponent(k||'')}`;
const mediaUrl=(id,m,k)=>m.url||`${BASE}/api/track/${encodeURIComponent(id)}/m/${encodeURIComponent(m.k)}?k=${encodeURIComponent(k||'')}`;
const mockMedia=(id,step,by,hold,sheet)=>(blob,type)=>{const a=mock.all(),o=a.find(x=>x.id===id);if(!o){const e=new Error('not_found');e.status=404;throw e}
 o.media=o.media||[];const m={k:rnd(12),s:Number.isInteger(step)?step:o.step,t:type.startsWith('video')?'video':'image',ct:type,sz:blob.size,at:new Date().toISOString(),by};if(hold)m.hold=true;if(sheet)m.sheet=true;o.media.push(m);if(by==='tow'&&o.type==='repair'&&o.step<2&&!o.cancelled){o.step=2;o.history.push({step:2,at:m.at,by:'auto'})}mock.save(a);mock.urls[m.k]=URL.createObjectURL(blob);return {media:m}};

const API={
 mode:'preview', adminReady:false, base:BASE, mediaUrl, quoteMediaUrl, MAXB,
 async init(){
  try{
   const ctl=new AbortController();const t=setTimeout(()=>ctl.abort(),3000);
   const r=await fetch(BASE+'/api/health',{cache:'no-store',signal:ctl.signal});clearTimeout(t);
   const j=await r.json();if(r.ok&&j.app==='dabbetha'){this.mode='live';this.adminReady=!!j.admin}
  }catch{}
  return this.mode;
 },
 live(){return this.mode==='live'},
 async create(b){return this.live()?call('POST','/api/orders',b):mock.create(b)},
 async mine(items){if(!items.length)return {orders:[]};return this.live()?call('POST','/api/orders/mine',{items}):mock.mine(items)},
 async approve(id,token,k,pick,later){return this.live()?call('POST',`/api/orders/${encodeURIComponent(id)}/approve`,{...(token?{token}:{k}),pick:pick||[],later:later||[]}):mock.approve(id,token,k,pick,later)},
 async rate(id,token,s){return this.live()?call('POST',`/api/orders/${encodeURIComponent(id)}/rate`,{token,s}):mock.rate(id,token,s)},
 async reject(id,token,k){return this.live()?call('POST',`/api/orders/${encodeURIComponent(id)}/reject`,token?{token}:{k}):mock.reject(id,token,k)},
 /* the customer's photos or videos on their own order (until the price is set) */
 async orderFile(id,token,file,onp){return upload(`/api/orders/${encodeURIComponent(id)}/media`,{'x-order-token':token},file,onp,this.live()?null:mockMedia(id,0,'customer'))},
 /* «اطلب تسعيرة» */
 async quoteCreate(b){return this.live()?call('POST','/api/quotes',b):mockQ.create(b)},
 async quoteFile(id,k,file,onp){return upload(`/api/quotes/${encodeURIComponent(id)}/media?k=${encodeURIComponent(k)}`,{},file,onp,this.live()?null:mockQ.add(id,k))},
 async quoteSend(id,k){return this.live()?call('POST',`/api/quotes/${encodeURIComponent(id)}/send?k=${encodeURIComponent(k)}`,{}):mockQ.send(id,k)},
 async quote(id,k){return this.live()?call('GET',`/api/quotes/${encodeURIComponent(id)}?k=${encodeURIComponent(k)}`):mockQ.get(id,k)},
 async providers(){if(this.live())return call('GET','/api/providers');const rt=LS.get('dab_ratings_preview',{});return {providers:LS.get('dab_providers',[]).filter(p=>p.active).map(({phone,cp,...p})=>({...p,cr:rt[p.id]&&rt[p.id].n?{a:Math.round(rt[p.id].sum/rt[p.id].n*10)/10,n:rt[p.id].n}:null}))}},
 async track(id,k){return this.live()?call('GET',`/api/track/${encodeURIComponent(id)}?k=${encodeURIComponent(k)}`):mock.track(id,k)},
 async up(id,u){return this.live()?call('GET',`/api/up/${encodeURIComponent(id)}?u=${encodeURIComponent(u)}`):mock.up(id,u)},
 /* rep: a file for the workshop's inspection report (held for the owner first) */
 async upFile(id,u,file,onp,rep){let mm=null;if(!this.live()){const i=mock.up(id,u);if(i.order.closed){const e=new Error('closed');e.status=410;throw e}const r=i.order.role,h=!!(rep&&r==='shop'&&i.order.acts.includes('report'));mm=mockMedia(id,h?3:null,r,h,h&&rep===2)}return upload(`/api/up/${encodeURIComponent(id)}?u=${encodeURIComponent(u)}${rep?'&r='+(rep===2?2:1):''}`,{},file,onp,mm)},
 async upAct(id,u,b){return this.live()?call('POST',`/api/up/${encodeURIComponent(id)}/act?u=${encodeURIComponent(u)}`,b):mock.act(id,u,b)},
 async join(b){if(this.live())return call('POST','/api/join',b);const ph=String(b.phone||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-()+]/g,'').replace(/^00966|^966/,'0').replace(/^5(\d{8})$/,'05$1');const f=[];if(!b.type)f.push('type');if(!b.biz||b.biz.trim().length<2)f.push('biz');if(!b.name||b.name.trim().length<2)f.push('name');if(!/^05\d{8}$/.test(ph))f.push('phone');if(!b.area)f.push('area');if(f.length){const e=new Error('invalid');e.status=400;e.fields=f;throw e}const a=LS.get('dab_joins_preview',[]);a.unshift({id:rnd(12),type:b.type,biz:b.biz.trim(),name:b.name.trim(),phone:ph,area:b.area,createdAt:new Date().toISOString()});LS.set('dab_joins_preview',a);return {ok:true}},
 async site(){if(this.live())return call('GET','/api/site');return {...LS.get('dab_site_preview',{catalog:{},areas:null}),biz:LS.get('dab_biz_preview','')}},
 admin:{
  async list(key){return API.live()?call('GET','/api/admin/orders',null,{'x-admin-key':key}):mock.list()},
  async update(key,id,p){return API.live()?call('PATCH',`/api/admin/orders/${encodeURIComponent(id)}`,p,{'x-admin-key':key}):mock.update(id,p)},
  async del(key,id){return API.live()?call('DELETE',`/api/admin/orders/${encodeURIComponent(id)}`,null,{'x-admin-key':key}):mock.del(id)},
  async shops(key){return API.live()?call('GET','/api/admin/shops',null,{'x-admin-key':key}):{phones:LS.get('dab_shop_phones',{})}},
  async providers(key){return API.live()?call('GET','/api/admin/providers',null,{'x-admin-key':key}):{providers:LS.get('dab_providers',[])}},
  async saveProviders(key,providers){if(API.live())return call('PUT','/api/admin/providers',{providers},{'x-admin-key':key});const l=providers.filter(p=>p.name&&p.cat).map(p=>({...p,id:p.id||rnd(8)}));LS.set('dab_providers',l);return {providers:l}},
  async saveCatalog(key,catalog){if(API.live())return call('PUT','/api/admin/catalog',{catalog},{'x-admin-key':key});const s=LS.get('dab_site_preview',{catalog:{},areas:null});s.catalog=catalog;LS.set('dab_site_preview',s);return {catalog}},
  async saveAreas(key,areas){if(API.live())return call('PUT','/api/admin/areas',{areas},{'x-admin-key':key});const s=LS.get('dab_site_preview',{catalog:{},areas:null});s.areas=areas;LS.set('dab_site_preview',s);return {areas}},
  async workshops(key){return API.live()?call('GET','/api/admin/workshops',null,{'x-admin-key':key}):{workshops:LS.get('dab_ws_preview',null)}},
  async saveWorkshops(key,workshops){if(API.live())return call('PUT','/api/admin/workshops',{workshops},{'x-admin-key':key});const l=workshops.filter(w=>w.n&&w.n[0]).map(w=>({...w,id:w.id||rnd(8)}));LS.set('dab_ws_preview',l);const st=LS.get('dab_site_preview',{catalog:{},areas:null});st.workshops=l.filter(w=>w.active!==false).map(({phone,cp,active,...w})=>w);LS.set('dab_site_preview',st);return {workshops:l}},
  async tows(key){return API.live()?call('GET','/api/admin/tows',null,{'x-admin-key':key}):{tows:LS.get('dab_tows_preview',[])}},
  async saveTows(key,tows){if(API.live())return call('PUT','/api/admin/tows',{tows},{'x-admin-key':key});const l=tows.filter(t=>t.name).map(t=>({...t,id:t.id||rnd(8)}));LS.set('dab_tows_preview',l);return {tows:l}},
  async upload(key,id,step,file,onp){return upload(`/api/admin/orders/${encodeURIComponent(id)}/media?s=${step}`,{'x-admin-key':key},file,onp,API.live()?null:mockMedia(id,step,'admin'))},
  async delMedia(key,id,k){return API.live()?call('DELETE',`/api/admin/orders/${encodeURIComponent(id)}/media/${encodeURIComponent(k)}`,null,{'x-admin-key':key}):mock.delMedia(id,k)},
  async quotes(key){return API.live()?call('GET','/api/admin/quotes',null,{'x-admin-key':key}):mockQ.list()},
  async replyQuote(key,id,reply){return API.live()?call('PATCH',`/api/admin/quotes/${encodeURIComponent(id)}`,{reply},{'x-admin-key':key}):mockQ.reply(id,reply)},
  async delQuote(key,id){return API.live()?call('DELETE',`/api/admin/quotes/${encodeURIComponent(id)}`,null,{'x-admin-key':key}):mockQ.del(id)},
  async joins(key){return API.live()?call('GET','/api/admin/joins',null,{'x-admin-key':key}):{joins:LS.get('dab_joins_preview',[])}},
  async delJoin(key,id){if(API.live())return call('DELETE',`/api/admin/joins/${encodeURIComponent(id)}`,null,{'x-admin-key':key});LS.set('dab_joins_preview',LS.get('dab_joins_preview',[]).filter(j=>j.id!==id));return {ok:true}},
  async biz(key){return API.live()?call('GET','/api/admin/biz',null,{'x-admin-key':key}):{wa:LS.get('dab_biz_preview','')}},
  async live(key){return API.live()?call('GET','/api/admin/live',null,{'x-admin-key':key}):{now:null,minutes:5}},
  async telegramTest(key){if(API.live())return call('POST','/api/admin/telegram-test',{},{'x-admin-key':key});return {ok:false,why:'preview'}},
  async saveBiz(key,wa){if(API.live())return call('PUT','/api/admin/biz',{wa},{'x-admin-key':key});let d=String(wa||'').replace(/\D/g,'');if(/^05\d{8}$/.test(d))d='966'+d.slice(1);if(d&&!/^\d{8,15}$/.test(d)){const e=new Error('bad_phone');e.status=400;throw e}LS.set('dab_biz_preview',d);return {wa:d}},
  async saveShops(key,phones){if(API.live())return call('PUT','/api/admin/shops',{phones},{'x-admin-key':key});const o={};for(const [k,v] of Object.entries(phones)){let d=String(v||'').replace(/\D/g,'');if(/^05\d{8}$/.test(d))d='966'+d.slice(1);if(d)o[k]=d}LS.set('dab_shop_phones',o);return {phones:o}}
 },
 LS
};
window.DabAPI=API;

/* «فاتحين الموقع الحين»: an open page of the public site says it is open every
   2 minutes, with a random id for this browser only (no name, phone or IP).
   Admin and the workshop upload page don't count. */
if(!/\/(admin|up)(\.html)?$/.test(location.pathname)){
 let sid=LS.get('dab_sid','');if(!/^[A-Za-z0-9]{16,32}$/.test(sid)){sid=rnd(20);LS.set('dab_sid',sid)}
 let last=0;
 const ping=()=>{if(document.hidden||Date.now()-last<60000)return;last=Date.now();
  fetch(BASE+'/api/ping',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({s:sid}),keepalive:true,cache:'no-store'}).catch(()=>{})};
 ping();setInterval(ping,120000);document.addEventListener('visibilitychange',ping);
}
})();
