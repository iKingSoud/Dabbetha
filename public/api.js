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
  const o={id:rnd(16),code:String(10000+Math.floor(Math.random()*90000)),type:b.type,title:b.title,details:b.details||{},estimate:b.estimate??null,contact:{name:c.name.trim(),phone:ph,area:c.area,address:c.address||''},towAck:!!b.towAck,step:0,cancelled:false,adminNote:'',adminPrice:null,approvedAt:null,history:[{step:0,at:now}],createdAt:now,updatedAt:now,_t:token,tk:rnd(24),uk:rnd(24),media:[]};
  const a=this.all();a.unshift(o);this.save(a);
  return {order:strip(o),token};
 },
 mine(items){const a=this.all();return {orders:items.map(it=>a.find(o=>o.id===it.id&&o._t===it.token)).filter(Boolean).map(strip)}},
 approve(id,token){const a=this.all(),o=a.find(x=>x.id===id&&x._t===token);if(!o){const e=new Error('not_found');e.status=404;throw e}
  if(o.type!=='repair'||o.step!==4||o.cancelled){const e=new Error('not_waiting');e.status=409;throw e}
  const now=new Date().toISOString();o.step=5;o.approvedAt=now;o.updatedAt=now;o.history.push({step:5,at:now,by:'customer'});this.save(a);return {order:strip(o)}},
 list(){const a=this.all();let ch=0;a.forEach(o=>{if(!o.tk){o.tk=rnd(24);ch=1}if(!o.uk){o.uk=rnd(24);ch=1}if(!o.media){o.media=[];ch=1}});if(ch)this.save(a);return {orders:a.map(({_t,...o})=>({...o,media:(o.media||[]).map(m=>this.urls[m.k]?{...m,url:this.urls[m.k]}:m)}))}},
 track(id,k){const o=this.all().find(x=>x.id===id&&x.tk===k);if(!o){const e=new Error('not_found');e.status=404;throw e}const d=o.details||{};return {order:{id:o.id,code:o.code,type:o.type,title:o.title,step:o.step,cancelled:o.cancelled,adminNote:o.adminNote,adminPrice:o.type==='repair'&&o.step===4?o.adminPrice:null,createdAt:o.createdAt,updatedAt:o.updatedAt,details:{car:d.car,service:d.service,shop:d.shop,when:d.when},media:(o.media||[]).map(m=>({k:m.k,s:m.s,t:m.t,at:m.at,url:this.urls[m.k]}))}}},
 up(id,u){const o=this.all().find(x=>x.id===id&&x.uk===u);if(!o){const e=new Error('not_found');e.status=404;throw e}const last=(STEPCOUNT[o.type]||5)-1;return {order:{code:o.code,type:o.type,title:o.title,step:o.step,closed:!!o.cancelled||o.step>=last,car:(o.details||{}).car,mine:(o.media||[]).filter(m=>m.by==='shop').map(m=>({k:m.k,t:m.t,at:m.at,url:this.urls[m.k]}))},biz:LS.get('dab_biz_preview','')}},
 update(id,p){const a=this.all(),o=a.find(x=>x.id===id);if(!o){const e=new Error('not_found');e.status=404;throw e}const now=new Date().toISOString();
  if(Number.isInteger(p.step)){const s=Math.max(0,Math.min(p.step,(STEPCOUNT[o.type]||5)-1));if(s!==o.step){o.step=s;o.history.push({step:s,at:now,by:'admin'})}}
  if(typeof p.cancelled==='boolean')o.cancelled=p.cancelled;
  if(typeof p.adminNote==='string')o.adminNote=p.adminNote.slice(0,400);
  if('adminPrice' in p){const n=Number(p.adminPrice);o.adminPrice=p.adminPrice===null||p.adminPrice===''||!isFinite(n)?null:Math.round(n)}
  o.updatedAt=now;this.save(a);const {_t,...s}=o;return {order:s}},
 del(id){this.save(this.all().filter(o=>o.id!==id));return {ok:true}},
 delMedia(id,k){const a=this.all(),o=a.find(x=>x.id===id);if(o)o.media=(o.media||[]).filter(m=>m.k!==k);this.save(a);return {ok:true}}
};
function strip(o){const {_t,uk,contact,...r}=o;return {...r,contact:{name:contact.name}}}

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
const mediaUrl=(id,m,k)=>m.url||`${BASE}/api/track/${encodeURIComponent(id)}/m/${encodeURIComponent(m.k)}?k=${encodeURIComponent(k||'')}`;
const mockMedia=(id,step,by)=>(blob,type)=>{const a=mock.all(),o=a.find(x=>x.id===id);if(!o){const e=new Error('not_found');e.status=404;throw e}
 o.media=o.media||[];const m={k:rnd(12),s:Number.isInteger(step)?step:o.step,t:type.startsWith('video')?'video':'image',ct:type,sz:blob.size,at:new Date().toISOString(),by};o.media.push(m);mock.save(a);mock.urls[m.k]=URL.createObjectURL(blob);return {media:m}};

const API={
 mode:'preview', adminReady:false, base:BASE, mediaUrl, MAXB,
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
 async approve(id,token){return this.live()?call('POST',`/api/orders/${encodeURIComponent(id)}/approve`,{token}):mock.approve(id,token)},
 async providers(){if(this.live())return call('GET','/api/providers');return {providers:LS.get('dab_providers',[]).filter(p=>p.active).map(({phone,cp,...p})=>p)}},
 async track(id,k){return this.live()?call('GET',`/api/track/${encodeURIComponent(id)}?k=${encodeURIComponent(k)}`):mock.track(id,k)},
 async up(id,u){return this.live()?call('GET',`/api/up/${encodeURIComponent(id)}?u=${encodeURIComponent(u)}`):mock.up(id,u)},
 async upFile(id,u,file,onp){if(!this.live()){const i=mock.up(id,u);if(i.order.closed){const e=new Error('closed');e.status=410;throw e}}return upload(`/api/up/${encodeURIComponent(id)}?u=${encodeURIComponent(u)}`,{},file,onp,this.live()?null:mockMedia(id,null,'shop'))},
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
  async joins(key){return API.live()?call('GET','/api/admin/joins',null,{'x-admin-key':key}):{joins:LS.get('dab_joins_preview',[])}},
  async delJoin(key,id){if(API.live())return call('DELETE',`/api/admin/joins/${encodeURIComponent(id)}`,null,{'x-admin-key':key});LS.set('dab_joins_preview',LS.get('dab_joins_preview',[]).filter(j=>j.id!==id));return {ok:true}},
  async biz(key){return API.live()?call('GET','/api/admin/biz',null,{'x-admin-key':key}):{wa:LS.get('dab_biz_preview','')}},
  async telegramTest(key){if(API.live())return call('POST','/api/admin/telegram-test',{},{'x-admin-key':key});return {ok:false,why:'preview'}},
  async saveBiz(key,wa){if(API.live())return call('PUT','/api/admin/biz',{wa},{'x-admin-key':key});let d=String(wa||'').replace(/\D/g,'');if(/^05\d{8}$/.test(d))d='966'+d.slice(1);if(d&&!/^\d{8,15}$/.test(d)){const e=new Error('bad_phone');e.status=400;throw e}LS.set('dab_biz_preview',d);return {wa:d}},
  async saveShops(key,phones){if(API.live())return call('PUT','/api/admin/shops',{phones},{'x-admin-key':key});const o={};for(const [k,v] of Object.entries(phones)){let d=String(v||'').replace(/\D/g,'');if(/^05\d{8}$/.test(d))d='966'+d.slice(1);if(d)o[k]=d}LS.set('dab_shop_phones',o);return {phones:o}}
 },
 LS
};
window.DabAPI=API;
})();
