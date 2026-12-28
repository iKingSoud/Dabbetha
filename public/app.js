/* ضبّطها: app screens and behaviour */
(function(){
const D=window.DAB, API=window.DabAPI, LS=API.LS;
let {EMG,EMGT,EMGH,JOIN,GEO,TOWRATE,BR,YEARS,TOW,PT,FIX,ZONES,INSPECT,SZ,SZF,TN,TD,TB,CATS,ISS,WHEN,GETS,FLOW,SHOPS,STEPS,TIMES,PLANS,AREAS,POPULAR,DSYM,DWHEN,DIAG}=D;
const $=s=>document.querySelector(s), $$=s=>document.querySelectorAll(s);
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- icons: clear, recognisable line icons ---------- */
const I={
home:'<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h5v-5.5h3V20h5V9.5"/>',
list:'<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.8h6V4"/><path d="M8.5 12.5l2.2 2.2 4.5-4.7"/>',
car:'<path d="M3 17v-3.5l1.9-4.6A2 2 0 0 1 6.8 7.6h10.4a2 2 0 0 1 1.9 1.3L21 13.5V17"/><path d="M2.5 17h19v1.5a1 1 0 0 1-1 1H19a1 1 0 0 1-1-1V17M6 17v1.5a1 1 0 0 1-1 1H3.5a1 1 0 0 1-1-1V17"/><path d="M3.3 13.5h17.4"/><circle cx="7" cy="15.3" r=".9" fill="currentColor"/><circle cx="17" cy="15.3" r=".9" fill="currentColor"/>',
user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
tow:'<path d="M2 17.5V12l2-4h5v9.5"/><path d="M4.6 8.2 4 11h5"/><path d="M9 14.5h13v3"/><path d="M11 14.5l1.6-3.4h4.8l2.4 3.4"/><circle cx="5.5" cy="17.8" r="1.9"/><circle cx="17.5" cy="17.8" r="1.9"/><path d="M7.4 17.8h8.2"/>',
disc:'<circle cx="10.5" cy="13.5" r="8"/><circle cx="10.5" cy="13.5" r="2.6"/><circle cx="10.5" cy="8.6" r=".7" fill="currentColor"/><circle cx="15.2" cy="12" r=".7" fill="currentColor"/><circle cx="13.4" cy="17.6" r=".7" fill="currentColor"/><circle cx="7.6" cy="17.6" r=".7" fill="currentColor"/><circle cx="5.8" cy="12" r=".7" fill="currentColor"/><path d="M15.5 3.6a10.5 10.5 0 0 1 5.6 6.6l-3.3 1a7 7 0 0 0-3.6-4.5z" fill="currentColor" fill-opacity=".3"/>',
drop:'<path d="M12 3s6 6.4 6 11a6 6 0 0 1-12 0c0-4.6 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
oil:'<path d="M3 10.5h8.5l2.4 3H19l3-3.2"/><path d="M3 10.5V17a1.5 1.5 0 0 0 1.5 1.5h12.2l2.6-5"/><path d="M6.3 10.5V8h3.2v2.5M5.3 8h5.2"/><path d="M21 16.2c0 .9-.6 1.6-1.2 1.6s-1.2-.7-1.2-1.6.6-1.7 1.2-2.4c.6.7 1.2 1.5 1.2 2.4z" fill="currentColor"/>',
wash:'<path d="M3 20v-3.2l1.7-3.8A2 2 0 0 1 6.5 12h11a2 2 0 0 1 1.8 1l1.7 3.8V20"/><path d="M2.5 20h19"/><circle cx="7" cy="17.2" r=".9" fill="currentColor"/><circle cx="17" cy="17.2" r=".9" fill="currentColor"/><path d="M7.5 3s-1.6 1.9-1.6 3a1.6 1.6 0 0 0 3.2 0c0-1.1-1.6-3-1.6-3zM16.5 3s-1.6 1.9-1.6 3a1.6 1.6 0 0 0 3.2 0c0-1.1-1.6-3-1.6-3zM12 5.5s-1.3 1.5-1.3 2.4a1.3 1.3 0 0 0 2.6 0c0-.9-1.3-2.4-1.3-2.4z"/>',
spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 16l.7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7z"/>',
wrench:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.8-3.8a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="M16 10l5-3v10l-5-3"/>',
tag:'<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
cam:'<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z"/><circle cx="12" cy="13" r="3.5"/>',
door:'<path d="M6 21V4h11v17M3 21h18"/><circle cx="14" cy="12.5" r=".9" fill="currentColor"/>',
back:'<path d="M9 5l7 7-7 7"/>',
chev:'<path d="M15 5l-7 7 7 7"/>',
vol:'<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',
shield:'<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
box:'<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
moon:'<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
star:'<path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
play:'<path d="M8 5.5v13l11-6.5z" fill="currentColor"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/>',
search:'<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
repeat:'<path d="M17 3l3 3-3 3"/><path d="M4 12V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3"/><path d="M20 12v3a3 3 0 0 1-3 3H4"/>',
bat:'<rect x="2.5" y="7" width="19" height="12.5" rx="2"/><path d="M6.5 7V4.8h3V7M14.5 7V4.8h3V7"/><path d="M5.8 13.2h4.2M7.9 11.1v4.2M14 13.2h4.2"/>',
bulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5A6 6 0 1 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6M10 21.5h4"/>',
burger:'<path d="M4 7h16M4 12h16M4 17h16"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
spk:'<rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="14.5" r="4"/><circle cx="12" cy="14.5" r="1.2" fill="currentColor"/><circle cx="12" cy="6.8" r="1.4"/>',
tire:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
ac:'<path d="M12 2v20M2 12h20"/><path d="m20 16-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',
bolt:'<path d="M13 2 4.5 13.5H11L10 22l8.5-11.5H12z"/>',
engine:'<path d="M5.5 9H8V7h6.5v2H17l2 2h2.5v5.5H19l-2 2H9l-3.5-3.5z"/><path d="M2.5 11v5M2.5 13.5h3M11.2 7V4.5M9 4.5h4.5"/>',
cog:'<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/><circle cx="12" cy="12" r="6.8"/>',
paint:'<rect x="4.5" y="10" width="9" height="11.5" rx="2"/><path d="M7 10V7.5h4V10M9 7.5V5h2.5"/><path d="M15.5 5h.01M18 3.5h.01M18 6.5h.01M20.5 5h.01M15.5 8h.01M20.5 8.5h.01" stroke-width="2.4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
film:'<path d="M12 3l8 3v6c0 4.5-3.4 8.2-8 9-4.6-.8-8-4.5-8-9V6z"/><path d="M4.4 10.5 19.6 7.4M5.2 15.4 18.8 12"/>',
screen:'<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M10 8.2v5.6l4.6-2.8z" fill="currentColor"/>',
steps:'<path d="M3 20h5v-4.5h5V11h5V6.5h3"/><path d="M3 20h18"/>',
seat:'<path d="M8.3 3h2.6a1.5 1.5 0 0 1 1.5 1.7L11.2 13H16a3 3 0 0 1 3 3v2H7.5L6.4 4.8A1.5 1.5 0 0 1 8.3 3z"/><path d="M9 18v3M16 18v3"/>',
fuel:'<path d="M3 22h12M4 9h10"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 4 0V9.8a2 2 0 0 0-.6-1.4L18 5"/>',
key:'<circle cx="7.5" cy="15.5" r="5"/><path d="m21 2-9.6 9.6M15.5 7.5l3 3L22 7l-3-3"/>',
road:'<path d="M8 3 4 21M16 3l4 18"/><path d="M12 4v3M12 10.5v3M12 17v3"/>',
temp:'<path d="M14 4v10.5a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0z"/><path d="M12 13v4"/><path d="M17 6h3M17 10h3"/>',
wind:'<path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2"/><path d="M9.6 4.6A2 2 0 1 1 11 8H2"/><path d="M12.6 19.4A2 2 0 1 0 14 16H2"/>',
wiper:'<path d="M2.5 18.5a12 12 0 0 1 19 0"/><path d="M12 18.5 6.2 8"/><circle cx="12" cy="18.5" r="1.2" fill="currentColor"/>',
shock:'<path d="M12 2v3M12 19v3"/><rect x="8" y="5" width="8" height="3" rx="1"/><rect x="8" y="16" width="8" height="3" rx="1"/><path d="M8.5 8.5l7 1.5-7 1.5 7 1.5-7 1.5 7 1"/>',
refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
trash:'<path d="M3.5 6h17M9 6V4h6v2M6 6l1 14h10l1-14"/>',
phone:'<path d="M5 3h3.5l1.5 4.5-2.2 1.4a11 11 0 0 0 5.3 5.3l1.4-2.2L21 13.5V17a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
grid:'<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'
};
const ic=(n,s=22,c='')=>`<svg class="${c}" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]||I.wrench}</svg>`;

/* ---------- state ---------- */
const S={lang:'ar',stack:['home'],cars:[],car:0,
 rep:null,pre:null,cat:'periodic',part:'oil',tier:null,inst:true,plan:'p4',day:0,time:null,vid:false,
 add:{b:null,m:null,y:null,q:'',custom:null,cm:''},contact:{name:'',phone:'',area:'',address:''},
 mine:[],remote:[],loaded:false,view:null,sub:null,sq:'',join:{type:'',biz:'',name:'',phone:'',area:'',done:false},qt:null};
const SAVE=['lang','cars','car','contact','mine','sub','wsz'];
function save(){SAVE.forEach(k=>LS.set('dab_'+k,S[k]))}
function load(){SAVE.forEach(k=>{const v=LS.get('dab_'+k,undefined);if(v!==undefined&&v!==null)S[k]=v});if(!Array.isArray(S.cars))S.cars=[];if(!S.cars[S.car])S.car=0}

const ar=()=>S.lang==='ar';
const L=(a,e)=>ar()?a:e;
const X=a=>Array.isArray(a)?(a[ar()?0:1]||a[0]):a;
const P=n=>ar()?`${n} ر.س`:`SAR ${n}`;
const both=f=>{const l=S.lang;S.lang='ar';const a=f();S.lang='en';const e=f();S.lang=l;return [a,e]};
const car=()=>S.cars[S.car]||S.cars[0]||null;
const hasCar=()=>!!car();
const brand=c=>c.c?{k:'x',n:c.bn,f:1,m:[{n:c.mn}]}:(BR.find(b=>b.k===c.b)||BR[0]);
const model=c=>c.c?{n:c.mn}:(brand(c).m[c.m]||brand(c).m[0]);
const cname=(c=car())=>c?`${X(brand(c).n)} ${X(model(c).n)} ${c.y}`:L('مركبتي','My vehicle');
const cen=(c=car())=>c?`${brand(c).n[1]} ${model(c).n[1]}`:'';
const isLow=(c=car())=>!!c&&!!model(c).low;
const recTow=()=>isLow()?'hyd':'flat';
const recTier=()=>hasCar()&&car().y>=2023?2:1;
const fac=()=>hasCar()?brand(car()).f||1:1;
const r5=n=>Math.round(n/5)*5;
const norm=s=>String(s??'').toLowerCase().replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[^\p{L}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const LOGO='<svg height="30" width="85" viewBox="-470 -830 3240 1150" role="img" aria-label="ضبّطها"><g transform="scale(1,-1)" fill="#F2A33A"><path transform="translate(290,0)" d="M169 -270Q147 -239 130.5 -214.0Q114 -189 102.5 -168.0Q91 -147 85.5 -128.5Q80 -110 80 -90Q80 -48 96.0 -16.0Q112 16 126 33L120 38Q111 29 99.0 22.0Q87 15 69.5 10.0Q52 5 28.0 2.5Q4 0 -30 0V120L0 150H20Q68 150 92.0 161.5Q116 173 130 202L169 283L268 235L228 153Q216 128 208.0 110.5Q200 93 195.5 79.0Q191 65 189.0 52.5Q187 40 187 25Q187 -7 205.0 -45.0Q223 -83 252 -131L339 73Q348 95 357.0 110.0Q366 125 376.0 134.0Q386 143 399.0 146.5Q412 150 429 150H512V30L482 0H415L304 -270Z"/><path transform="translate(802,0)" d="M701 0Q666 0 634.5 8.5Q603 17 575 40Q511 0 393 0H-30V120L0 150H45L70 193V740H190V484L178 367L186 363Q237 416 295.0 439.5Q353 463 423 463Q541 463 600.0 398.5Q659 334 659 219Q659 181 652 153Q677 150 701 150H731V30ZM393 150Q441 150 472.5 153.5Q504 157 523.5 165.5Q543 174 551.0 189.0Q559 204 559 228Q559 271 531.0 292.0Q503 313 438 313H408Q363 313 329.0 309.5Q295 306 269.0 296.0Q243 286 222.0 268.0Q201 250 182 221L139 156L142 150Z"/><path transform="translate(1533,80)" d="M72 355Q43 355 26.5 377.0Q10 399 10 440V517H78V461Q78 441 96 441Q120 441 120 476V547H188V503Q188 479 209 479Q232 479 232 503Q232 517 228.0 535.0Q224 553 216 573L284 592Q292 569 296.0 545.5Q300 522 300 503Q300 451 276.0 422.0Q252 393 209 393Q183 393 166.0 406.5Q149 420 144 444H139Q134 398 118.5 376.5Q103 355 72 355Z"/><path transform="translate(1533,0)" d="M-30 120 0 150H30Q110 150 110 220V363H220V220Q220 150 290 150H330V30L300 0Q220 0 178.5 32.5Q137 65 123 135H117Q103 65 69.0 32.5Q35 0 -30 0Z"/><path transform="translate(1863,0)" d="M220 220Q220 177 244 161L288 237Q323 298 359.5 341.0Q396 384 436.0 411.0Q476 438 520.5 450.5Q565 463 616 463Q734 463 793.0 398.5Q852 334 852 219Q852 106 788.0 53.0Q724 0 586 0H300Q220 0 178.5 32.5Q137 65 123 135H117Q103 65 69.0 32.5Q35 0 -30 0V120L0 150H30Q110 150 110 220V283H220ZM586 150Q634 150 665.5 153.5Q697 157 716.5 165.5Q736 174 744.0 189.0Q752 204 752 228Q752 271 724.0 292.0Q696 313 631 313H601Q556 313 522.0 309.5Q488 306 462.0 296.0Q436 286 415.0 268.0Q394 250 375 221L332 156L335 150ZM576 543Q550 543 533.5 559.0Q517 575 517 610Q517 645 533.5 661.0Q550 677 576 677H596Q622 677 638.5 661.0Q655 645 655 610Q655 575 638.5 559.0Q622 543 596 543Z"/></g><path d="M175 -735 V-110 Q175 -55 120 -55 H-330" fill="none" stroke="#F2A33A" stroke-width="118" stroke-linecap="round" stroke-linejoin="round"/><g stroke="#F2A33A" stroke-width="84" stroke-linecap="round"><path d="M40 -420H-250"/><path d="M40 -240H-400"/></g><circle cx="1683" cy="190" r="80" fill="none" stroke="#F2A33A" stroke-width="46"/><circle cx="1683" cy="190" r="20" fill="#F2A33A"/></svg>';
const TRUCK=`<svg class="truck" viewBox="0 0 320 122" aria-hidden="true"><path d="M0 116h320" stroke="#F2A33A" stroke-opacity=".3" stroke-width="2" stroke-dasharray="10 10"/><rect x="92" y="80" width="214" height="12" rx="4" fill="#3A3F47"/><path d="M122 80v-12c0-4 3-7 7-8l20-5 18-15h52l22 15 18 4c4 1 7 4 7 8v13z" fill="#F2A33A"/><path d="M172 45h22v15h-38z M200 45h17l16 15h-33z" fill="#2A2116"/><circle cx="152" cy="80" r="9" fill="#0F1114"/><circle cx="234" cy="80" r="9" fill="#0F1114"/><path d="M14 102V68c0-7 5-12 12-12h34l22 24v22z" fill="#4A505A"/><path d="M30 62h26l15 17H30z" fill="#86BEEB" fill-opacity=".55"/><rect x="14" y="92" width="292" height="12" rx="4" fill="#4A505A"/><circle cx="52" cy="106" r="11" fill="#0F1114"/><circle cx="52" cy="106" r="4" fill="#9BA1AA"/><circle cx="252" cy="106" r="11" fill="#0F1114"/><circle cx="252" cy="106" r="4" fill="#9BA1AA"/><circle cx="280" cy="106" r="11" fill="#0F1114"/><circle cx="280" cy="106" r="4" fill="#9BA1AA"/></svg>`;
const VIDSVG='<svg class="pic" viewBox="0 0 320 180" aria-hidden="true"><rect width="320" height="180" fill="#1D2523"/><circle cx="140" cy="92" r="72" fill="#3A4744"/><circle cx="140" cy="92" r="72" fill="none" stroke="#5E706B" stroke-width="2"/><path d="M84 70q56-34 112 0M78 96q62-30 124 0M86 122q54-24 108 0" stroke="#7F928C" stroke-width="1.4" fill="none" opacity=".55"/><circle cx="140" cy="92" r="27" fill="#2A3431"/><rect x="190" y="38" width="62" height="110" rx="18" fill="#8C6A3F"/><rect x="200" y="52" width="11" height="82" rx="3" fill="#C9B79A"/><circle cx="206" cy="64" r="15" fill="none" stroke="#F2A33A" stroke-width="2.4"/></svg>';
const BOXSVG='<svg width="56" height="56" viewBox="0 0 64 64" aria-hidden="true"><path d="M8 20l24-10 24 10v26L32 56 8 46z" fill="#2A2116" stroke="#F2A33A" stroke-width="1.6"/><path d="M8 20l24 10 24-10M32 30v26M14 31l12 5M14 37l8 3" stroke="#F2A33A" stroke-width="1.6" fill="none"/></svg>';
const PAD=w=>`<svg viewBox="0 0 120 56" aria-hidden="true"><rect x="10" y="8" width="100" height="14" rx="4" fill="#7E8C88"/><rect x="16" y="22" width="88" height="${w}" rx="4" fill="#8C6A3F"/></svg>`;

/* ---------- catalog helpers ---------- */
const ITEMS={};
CATS.forEach(c=>c.items.forEach(x=>{if(typeof x==='string'){if(!ITEMS[x])ITEMS[x]={part:1,k:x,cat:c.k}}else if(!ITEMS[x.k])ITEMS[x.k]={...x,cat:c.k}}));
Object.entries(FIX).forEach(([k,f])=>{const c=ITEMS[k]&&ITEMS[k].cat;f.parts.forEach(p=>{if(PT[p]&&!ITEMS[p])ITEMS[p]={part:1,k:p,cat:c}})});
/* owner's edits from admin (names, descriptions, prices, hidden services, districts), applied over data.js */
let SITE_T={},BIZ='',EMGOFF=false;const TX=(k,a,e)=>{const o=SITE_T[k];return o&&o[ar()?0:1]?o[ar()?0:1]:L(a,e)};
function applySite(st){if(!st)return;const cat=st.catalog||{};
 Object.entries(cat).forEach(([k,o])=>{if(!o.cat||o.del||ITEMS[k])return;const c=CATS.find(x=>x.k===o.cat);if(!c)return;const it={k,n:o.n||['',''],d:o.d||['',''],p:o.p??null,mode:o.mode||'home',i:c.i};c.items.push(it);ITEMS[k]={...it,cat:c.k}});
 CATS.forEach(c=>{c.items=c.items.filter(x=>{if(typeof x!=='object')return true;const o=cat[x.k];if(!o)return true;if(o.del){delete ITEMS[x.k];return false}
  if(o.n)x.n=o.n;if(o.d)x.d=o.d;if('p' in o)x.p=o.p;if(ITEMS[x.k])Object.assign(ITEMS[x.k],{n:x.n,d:x.d,p:x.p});
  if(o.off){delete ITEMS[x.k];return false}return true})});
 Object.entries(cat).forEach(([k,o])=>{
  if(k.startsWith('p_')&&PT[k.slice(2)]){const t=PT[k.slice(2)];if(o.pp)t.p=o.pp;if('inst' in o)t.inst=o.inst}
  else if(k.startsWith('t_')&&o.d)SITE_T[k.slice(2)]=o.d;
  else if(k==='c_insp'&&o.p!=null)INSPECT=o.p;
  else if(k==='c_markup'&&o.p!=null)MARKUP=1+o.p/100;
  else if(k==='c_minp'&&o.p!=null)MINP=o.p;
  else if(k==='c_emg'){if(Array.isArray(o.h))EMGH=o.h;if(o.t)EMGT={...EMGT,...o.t};EMGOFF=!!o.off}
  else if(k.startsWith('c_tow_')&&TOWRATE[k.slice(6)]&&o.pp){TOWRATE[k.slice(6)].b=o.pp[0];TOWRATE[k.slice(6)].k=o.pp[1]}
  else if(/^g\d+$/.test(k)&&DIAG[+k.slice(1)]){const d=DIAG[+k.slice(1)];if(o.c)d.c=o.c;if(o.v)d.v=o.v;if(o.r)d.r=o.r;if('warn' in o)d.warn=o.warn?1:0;d.off=!!o.off}});
 if(Array.isArray(st.workshops)&&st.workshops.length){SHOPS.length=0;st.workshops.forEach(w=>SHOPS.push({n:w.n,a:w.a,r:w.r,gn:w.gn,gs:w.gs,cr:w.cr,spec:w.spec?1:0}));if(S.rep&&S.rep.shop>=SHOPS.length)S.rep.shop=0}
 BIZ=typeof st.biz==='string'?st.biz:'';
 if(Array.isArray(st.areas)&&st.areas.length){AREAS.length=0;st.areas.forEach(a=>{AREAS.push([a[0],a[1]||a[0]]);if(a.length>=4)GEO[a[0]]=[a[2],a[3]]})}}
async function loadSite(){try{const st=await API.site(),was=JSON.stringify(LS.get('dab_site',null));LS.set('dab_site',st);
 if(JSON.stringify(st)!==was){applySite(st);buildIndex();S.stack.forEach(n=>{try{R[n]&&R[n]()}catch{}})}}catch{}}
const resolve=x=>typeof x==='string'?(PT[x]?{part:1,k:x,cat:ITEMS[x]&&ITEMS[x].cat}:ITEMS[x]):(ITEMS[x.k]||x);
const itemName=it=>it.part?PT[it.k].s:it.n;
const itemDesc=it=>it.part?[`${PT[it.k].n[0]} · 3 درجات`,`${PT[it.k].n[1]} · 3 grades`]:it.d;
const itemIcon=it=>it.part?PT[it.k].i:it.i;
const partPrice=(k,i)=>r5(PT[k].p[i]*fac());
/* wash prices follow the car's size; a known car fixes the size */
const SZN={s:['صغيرة','Small'],m:['متوسطة','Medium'],l:['كبيرة','Large']};
const carSize=c=>c&&!c.c?(SZ[c.b]||{})[model(c).n[1]]||null:null;
const szLocked=()=>hasCar()&&!!carSize(car());
const wsz=()=>(hasCar()&&carSize(car()))||S.wsz||'s';
const washP=p=>r5(p*SZF[wsz()]);
const isWash=it=>!!it&&!it.part&&(it.cat||(ITEMS[it.k]||{}).cat)==='wash';
const itemFrom=it=>it.part?partPrice(it.k,0):isWash(it)&&it.p?washP(it.p):it.p;
const szHTML=()=>{const cur=wsz(),lk=szLocked();return `<div class="szbox t-wash"><div class="szh"><b>${L('حجم سيارتك','Your car size')}</b><button class="lnk" data-a="szlist">${L('وش يدخل في كل حجم؟','Which cars fit each size?')}</button></div>
<div class="zseg sz" role="group">${['s','m','l'].map(k=>`<button class="${cur===k?'sel':''}" data-a="wsz" data-v="${k}" aria-pressed="${cur===k}"${lk&&cur!==k?' disabled':''}>${X(SZN[k])}</button>`).join('')}</div>
<p class="mute xs szn">${lk?`${ic('check',14)} ${L(`حددناه من سيارتك ${cname()}، وما يتغيّر`,`Set from your ${cname()}, it can't be changed`)}`:hasCar()?L('ما عرفنا حجم سيارتك، اختر الأقرب لها','We could not tell your car size, pick the closest'):L('لما تضيف سيارتك نحدد حجمها لحالنا','Add your car and we set the size for you')}</p></div>`};
const szList=()=>`<h2>${L('حجم السيارة في الغسيل','Car sizes for washing')}</h2><p class="mute sm">${L('نحدد الحجم من موديل سيارتك.','We set the size from your model.')}</p>${['s','m','l'].map(k=>`<h3 class="sec">${X(SZN[k])}<span class="mute xs">${k==='s'?L('السعر الأساسي','Base price'):'×'+SZF[k]}</span></h3><div class="szl">${BR.map(b=>{const ms=b.m.filter(x=>(SZ[b.k]||{})[x.n[1]]===k);return ms.length?`<p><b>${X(b.n)}:</b> ${ms.map(x=>X(x.n)).join(L('، ',', '))}</p>`:''}).join('')}</div>`).join('')}`;
const modeTxt=it=>it.part?(PT[it.k].shop?L('توصيل أو تركيب بالورشة','Delivered or fitted at the workshop'):L('توصيل أو تركيب عند البيت','Delivered or fitted at home')):it.mode==='tow'?L('بالورشة، نشيلها بالسطحة','At the workshop, with pickup'):it.mode==='sub'?L('اشتراك شهري','Monthly plan'):L('نجيك لين بيتك','We come to you');
const catOf=k=>CATS.find(c=>c.k===k);
/* three service groups, each with one fixed colour everywhere in the app */
const GROUPS=[
 {k:'fix',i:'wrench',n:['القطع والصيانة','Parts and repair'],d:['ميكانيكا، كفرات، بطارية ومكيف','Mechanical, tyres, battery and AC'],cats:['periodic','mech','tires','battery','ac','inspect','body','road']},
 {k:'wash',i:'wash',n:['الغسيل والتلميع','Wash and polish'],d:['غسيل عند بابك وتلميع واشتراك شهري','Washes at your door, polish and a monthly plan'],cats:['wash']},
 {k:'style',i:'spark',n:['الزينة والتعديل','Styling and mods'],d:['تظليل وحماية وإكسسوارات وتركيب','Tint, protection, accessories and installs'],cats:['protect','acc']}];
const grpOf=ck=>GROUPS.find(g=>g.cats.includes(ck))||GROUPS[0];
const tn=ck=>' tn t-'+grpOf(ck).k;

/* ---------- search index ---------- */
const stripAl=t=>t.length>3&&t.startsWith('ال')?t.slice(2):t;
let IDX=[];
function buildIndex(){IDX=[];
 const add=(e,text)=>{const n=norm(text);e.t=n;e.tok=n.split(' ').flatMap(w=>[w,stripAl(w)]);e.nn=norm(X(e.n));IDX.push(e)};
 CATS.forEach(c=>add({kind:'cat',k:c.k,n:c.n,i:c.i},`${c.n[0]} ${c.n[1]}`));
 add({kind:'repair',n:['الصيانة بالسطحة','Repair with tow pickup'],i:'tow'},'صيانة سطحة سطحه ونش ورشة عطل خربانه اصلاح تصليح repair tow workshop');
 Object.values(ITEMS).forEach(it=>{const p=it.part?PT[it.k]:it;const c=catOf(it.cat);add({kind:'item',k:it.k,n:it.part?p.s:p.n,i:it.part?p.i:p.i,cat:c?c.n:null,it},`${(it.part?p.s:p.n).join(' ')} ${(it.part?p.n:p.d).join(' ')} ${p.al||''}`)});
 BR.forEach(b=>{add({kind:'brand',b:b.k,n:b.n,i:'car'},`${b.n[0]} ${b.n[1]} ${b.al||''}`);
  b.m.forEach((m,mi)=>add({kind:'model',b:b.k,mi,n:[`${b.n[0]} ${m.n[0]}`,`${b.n[1]} ${m.n[1]}`],i:'car'},`${m.n[0]} ${m.n[1]} ${b.n[0]} ${b.n[1]}`))});
}
const KB={repair:14,item:12,cat:10,brand:8,model:4};
function search(q){const qn=norm(q);if(!qn)return [];const qt=qn.split(' ');
 const out=[];
 for(const e of IDX){
  if(e.kind==='model'&&qn.length<2)continue;
  let ok=true,sc=0;
  for(const w of qt){const w2=stripAl(w);
   if(e.tok.some(t=>t.startsWith(w)||t.startsWith(w2)))sc+=20;else if(e.t.includes(w)||e.t.includes(w2))sc+=6;else{ok=false;break}}
  if(!ok)continue;
  if(e.nn.startsWith(qn))sc+=60;else if(e.nn.split(' ').some(t=>t.startsWith(qt[0])||stripAl(t).startsWith(qt[0])))sc+=30;
  sc+=KB[e.kind]-e.nn.length*.05;out.push([sc,e])}
 out.sort((a,b)=>b[0]-a[0]);
 const seen=new Set(),res=[];for(const [,e] of out){const key=e.kind+(e.k||e.b||'')+(e.mi??'');if(seen.has(key))continue;seen.add(key);res.push(e);if(res.length>=8)break}
 return res}
function hl(text,q){const t=String(text),i=t.toLowerCase().indexOf(String(q).trim().toLowerCase());if(!q.trim()||i<0)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+q.trim().length))+'</mark>'+esc(t.slice(i+q.trim().length))}
function resRow(e,q,ix){
 let sub='',price='';
 if(e.kind==='item'){sub=e.cat?X(e.cat):'';const f=itemFrom(e.it);price=f?L('من ','From ')+P(f):(e.it.mode==='tow'?L('بعد الفحص','After check'):'')}
 else if(e.kind==='cat')sub=L('قسم كامل','Whole section');
 else if(e.kind==='repair')sub=L('سطحة لورشة موثوقة وسعر ثابت','Tow to a vetted workshop, fixed price');
 else if(e.kind==='brand')sub=L('ماركة، أضفها لمركبتي','Brand, add to my car');
 else sub=L('موديل، أضفه لمركبتي','Model, add to my car');
 const alt=e.n[ar()?1:0];
 const tc=e.kind==='item'?tn(e.it.cat):e.kind==='cat'?tn(e.k):e.kind==='repair'?tn('mech'):'';
 return `<button class="sitem${e.kind==='brand'||e.kind==='model'?' car':''}${tc}${ix===0?' act':''}" data-a="sres" data-v="${ix}" role="option"><i>${ic(e.i,22)}</i><span><b>${hl(X(e.n),q)}</b><small>${esc(sub)}${alt&&alt!==X(e.n)?` · <bdi>${hl(alt,q)}</bdi>`:''}</small></span>${price?`<em>${price}</em>`:''}</button>`}
let SR=[];
function renderSearch(){const box=$('#sres');if(!box)return;const q=S.sq;
 if(!q.trim()){SR=POPULAR.map(k=>IDX.find(e=>e.kind==='item'&&e.k===k)).filter(Boolean);
  box.innerHTML=`<p class="shint">${L('الأكثر طلباً','Most requested')}</p><div class="pop">${SR.map((e,i)=>`<button data-a="sres" data-v="${i}">${ic(e.i,16)}${esc(X(e.n))}</button>`).join('')}</div>`;return}
 SR=search(q);
 box.innerHTML=SR.length?`<p class="shint">${L('نتائج','Results')}</p>`+SR.map((e,i)=>resRow(e,q,i)).join(''):`<p class="snone">${L(`ما لقينا «${esc(q)}». جرّب كلمة ثانية، مثل: زيت، كفرات، تظليل، أو اسم سيارتك.`,`Nothing for “${esc(q)}”. Try oil, tyres, tint or your car's name.`)}</p>`}
function openSearch(){const s=$('#search');if(s)s.classList.add('open');renderSearch()}
function closeSearch(){const s=$('#search');if(s)s.classList.remove('open')}
function pickResult(e){closeSearch();const inp=$('#sq');if(inp)inp.blur();
 if(e.kind==='cat'){S.cat=e.k;go('cat')}
 else if(e.kind==='repair'){S.pre=null;go('repair')}
 else if(e.kind==='item')openItem(e.k);
 else{S.add={b:e.b,m:e.kind==='model'?e.mi:null,y:null,q:'',custom:null,cm:''};openSheet(addHTML());filterBrands()}}

/* ---------- screens ---------- */
const R={};
const MB=()=>`<button class="menu" data-a="menu" aria-label="${L('القائمة','Menu')}" aria-expanded="false">${ic('burger',22)}</button>`;
const RT=t=>`<header class="rtop">${MB()}<h1 class="ttl">${t}</h1></header>`;
const pushed=n=>S.stack.indexOf(n)>0;
const TOP=(n,t,extra='')=>{$('#s-'+n).classList.toggle('sub',pushed(n));return pushed(n)?HD(t,'',extra):RT(t).replace('</header>',extra+'</header>')};
const HD=(t,s,extra='')=>`<header class="hd"><button class="ib" data-a="back" aria-label="${L('رجوع','Back')}">${ic('back',22,'flip')}</button><h1>${t}${s?` <span class="mute xs">${s}</span>`:''}</h1>${extra}</header>`;
const carLine=pre=>!hasCar()?`<button class="card carline" data-a="addCar">${ic('car',26)}<span><b>${L('مركبتي','My vehicle')}</b><span class="mute xs">${L('أضف سيارتك عشان نطلع لك اللي يناسبها','Add your car so we show what fits it')}</span></span><span class="lnk" style="display:flex;align-items:center">${L('أضف','Add')}</span></button>`:`<div class="card carline">${ic('car',26)}<span>${pre?`<span class="mute xs">${pre}</span>`:''}<b>${esc(cname())}</b><bdi class="en">${esc(cen())}</bdi></span><button class="lnk" data-a="go" data-v="garage">${L('غيّر','Change')}</button></div>`;
const stepsOf=D.stepsOf;
const isDone=o=>o.step>=stepsOf(o).length-1;
const stepT=o=>X((stepsOf(o)[o.step]||{}).t);
const activeOrder=()=>S.remote.find(o=>!o.cancelled&&!isDone(o));
const trialLine=()=>'';
const activeCard=()=>{const o=activeOrder();if(!o)return '';const n=stepsOf(o).length;
 return `<button class="card ord" data-a="view" data-v="${esc(o.id)}"><span class="ord-h"><span class="live"></span><b>${L('طلبك الحالي','Current order')}</b><span class="mute xs">#${esc(o.code)}</span></span><span class="ord-t">${esc(stepT(o))}</span><span class="bar"><i style="width:${(o.step+1)/n*100}%"></i></span><span class="mute xs">${esc(X(o.title))} · ${L('اضغط للتفاصيل','Tap for details')}</span></button>`};
const washPromo=()=>`<button class="card promo" data-a="go" data-v="wash">${ic('repeat',28)}<span><b>${L('اشتراك الغسيل الشهري','Monthly wash plan')}</b><span class="sm mute">${L('غسلات بسعر ثابت عند بابك، حتى آخر الليل','Washes at your door at a fixed price, even late at night')}</span></span>${ic('chev',18,'flip')}</button>`;

R.home=()=>{const c=car();
$('#s-home').innerHTML=`<header class="top">${MB()}<div class="brand">${LOGO}</div>
<button class="lang" data-a="lang" aria-label="${L('Switch to English','التبديل إلى العربية')}">${L('EN','عربي')}</button>
<button class="carchip" data-a="${c?'go':'addCar'}" data-v="garage">${ic(c?'car':'plus',18)}<span>${c?`${esc(X(brand(c).n))} ${esc(X(model(c).n))}`:L('مركبتي','My vehicle')}</span></button></header>
<h1 class="hi">${TX('hi','هلا، وش نضبّط لسيارتك اليوم؟','Hi, what can we fix for your car today?')}</h1>
<div class="search" id="search"><div class="sbox">${ic('search',22)}<input id="sq" type="search" enterkeyhint="search" autocomplete="off" placeholder="${L('ابحث: زيت، كفرات، تظليل، كامري…','Search: oil, tyres, tint, Camry…')}" aria-label="${L('ابحث عن خدمة أو قطعة أو سيارة','Search for a service, part or car')}" value="${esc(S.sq)}" role="combobox" aria-expanded="false" aria-controls="sres"><button class="sx" data-a="sclear" aria-label="${L('امسح','Clear')}" ${S.sq?'':'hidden'}>${ic('x',18)}</button></div><div class="sres" id="sres" role="listbox"></div></div>

${activeCard()}
${emgCard()}
${dzCard()}
<h3 class="sec">${L('وش تبي لسيارتك؟','What does your car need?')}<button class="seeall" data-a="go" data-v="allcats">${L('كل الخدمات','All services')}</button></h3>
<div class="groups">${GROUPS.map(g=>`<button class="grp tn t-${g.k}" data-a="grp" data-v="${g.k}" aria-expanded="false" aria-controls="gpanel"><i>${ic(g.i,30)}</i><b>${X(g.n)}</b>${ic('chev',18,'dn')}</button>`).join('')}</div>
<div class="gpanel" id="gpanel"><div class="gin" id="gin"></div></div>
<section class="hero"><p class="k">${TX('hk','الصيانة والإصلاح','Maintenance and repair')}</p>
<h2>${TX('ht','سيارتك فيها عطل؟ نشيلها ونرجّعها لك مضبوطة','Car trouble? We pick it up and bring it back fixed')}</h2>
<p>${TX('hd','سطحة تاخذها لورشة موثوقة، وتشوف كل شي بعينك، والسعر مكتوب قبل لا يبدأ الشغل وما يزيد.','A tow truck takes it to a vetted workshop. You see everything, and the price is written before work starts and never goes up.')}</p>
<div class="flow">${FLOW.map(f=>`<span><i>${ic(f[0],22)}</i>${X(f[1])}</span>`).join('')}</div>
<button class="btn" data-a="repair">${ic('tow',22)}${L('اطلب صيانة بالسطحة','Book a repair with pickup')}</button>
${TRUCK.replace('class="truck"',`class="truck${ar()?'':' flip'}"`)}</section>
<button class="item joinc" data-a="go" data-v="join"><i>${ic('wrench',30)}</i><span><b>${L('انضم إلينا','Join us')}</b><span class="mute sm">${L('عندك ورشة أو خدمة سيارات في جدة؟ سجّل معنا كشريك','Run a workshop or car service in Jeddah? Sign up as a partner')}</span></span>${ic('chev',18,'flip')}</button>
${trialLine()}`;
 bindSearch();if(S.grp)renderGroup(false)};
const gi=(a,v,i,t,sub,cls='')=>`<button class="gi${cls}" data-a="${a}" data-v="${v}"><i>${ic(i,22)}</i><span><b>${t}</b><small>${sub}</small></span>${ic('chev',16,'flip')}</button>`;
function groupHTML(g){
 if(g.k==='fix')return gi('repair','', 'tow',L('الصيانة بالسطحة','Repair with pickup'),L('أي عطل، نشيلها لورشة موثوقة','Any fault, towed to a vetted workshop'),' main')+g.cats.map(k=>{const C=catOf(k);return gi('cat',k,C.i,X(C.n),X(C.d))}).join('');
 const rows=k=>catOf(k).items.map(x=>{const it=resolve(x);if(!it)return '';const f=itemFrom(it);return gi('item',it.k,itemIcon(it),X(itemName(it)),f?L('من ','From ')+P(f):L('السعر بعد الفحص','Priced after inspection'))}).join('');
 if(g.k==='wash')return szHTML()+rows('wash');
 return g.cats.map(k=>`<p class="glab">${X(catOf(k).n)}</p>`+rows(k)).join('');
}
function renderGroup(scroll){const pan=$('#gpanel'),inn=$('#gin');if(!pan)return;const g=GROUPS.find(x=>x.k===S.grp);
 $$('#s-home .grp').forEach(b=>{const on=!!g&&b.dataset.v===g.k;b.classList.toggle('open',on);b.setAttribute('aria-expanded',on)});
 pan.className='gpanel'+(g?' open tn t-'+g.k:'');
 if(g){inn.innerHTML=`<p class="gdesc">${X(g.d)}</p>`+groupHTML(g);if(scroll)setTimeout(()=>pan.scrollIntoView({behavior:'smooth',block:'nearest'}),220)}}
function bindSearch(){const inp=$('#sq');if(!inp)return;
 inp.addEventListener('focus',()=>{openSearch();inp.setAttribute('aria-expanded','true')});
 inp.addEventListener('input',()=>{S.sq=inp.value;$('.sx').hidden=!S.sq;openSearch()});
 inp.addEventListener('keydown',e=>{const rows=$$('#sres [data-a="sres"]');if(!rows.length)return;let i=[...rows].findIndex(r=>r.classList.contains('act'));
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();i=e.key==='ArrowDown'?Math.min(rows.length-1,i+1):Math.max(0,i-1);rows.forEach((r,j)=>r.classList.toggle('act',j===i));rows[i].scrollIntoView({block:'nearest'})}
  else if(e.key==='Enter'){e.preventDefault();const r=rows[Math.max(0,i)];if(r&&SR[+r.dataset.v])pickResult(SR[+r.dataset.v])}});
}

/* photos or videos the customer adds, kept in memory until the order or price request is sent */
const MAXF=5;
const filesHTML=(list,id)=>`<div class="cfiles">${list.map((x,i)=>`<div class="cf">${x.t==='video'?`<video src="${esc(x.u)}#t=0.1" muted playsinline preload="metadata"></video><span class="cfv">${ic('play',14)}</span>`:`<img src="${esc(x.u)}" alt="">`}<button class="cfx" data-a="fDel" data-v="${id}:${i}" aria-label="${L('شيل الملف','Remove file')}">${ic('x',14)}</button></div>`).join('')}${list.length<MAXF?`<label class="cfadd"><input type="file" id="${id}" accept="image/*,video/*" multiple hidden>${ic('cam',24)}<span>${list.length?L('أضف','Add'):L('صوّر أو اختر','Shoot or pick')}</span></label>`:''}</div><p class="mute xs" style="margin:6px 2px 0">${L(`لين ${MAXF} ملفات. الفيديو لحد ${Math.round(API.MAXB/1e6)} ميقا تقريباً (يعني 20 إلى 30 ثانية).`,`Up to ${MAXF} files. Videos up to about ${Math.round(API.MAXB/1e6)} MB (20 to 30 seconds).`)}</p>`;
const fList=id=>id==='rf'?S.rep&&S.rep.files:S.qt&&S.qt.files;
function addFiles(id,fl){const list=fList(id);if(!list)return;for(const f of fl){if(list.length>=MAXF){toast(L(`الحد ${MAXF} ملفات`,`${MAXF} files at most`));break}
 const t=/^video\//.test(f.type||'')||/\.(mov|mp4|m4v|webm|3gp)$/i.test(f.name||'')?'video':/^image\//.test(f.type||'')||/\.(jpe?g|png|webp|heic|heif)$/i.test(f.name||'')?'image':'';
 if(!t){toast(L('ارفع صور أو فيديو بس','Photos or videos only'));continue}
 if(t==='video'&&f.size>API.MAXB){toast(L('الفيديو أكبر من الحد، صوّر فيديو أقصر','That video is too big, record a shorter one'));continue}
 list.push({f,t,u:URL.createObjectURL(f)})}
 const box=$('#'+id+'-box');if(box)box.innerHTML=filesHTML(list,id)}
/* the price answer the customer is ordering from («كمّل الطلب») */
const qCard=q=>`<div class="card qcard">${ic('tag',22)}<span><b>${L(`تسعيرتك رقم #${esc(q.code)}`,`Your quote #${esc(q.code)}`)}</b><span class="sm">${L(`السطحة والفحص <b>${P(q.tow)}</b> ثابت.`,`Tow and inspection <b>${P(q.tow)}</b>, fixed.`)} ${q.mob!=null?L(`أو فني يجيك يفحص <b>${P(q.mob)}</b>.`,`Or an inspector comes to you for <b>${P(q.mob)}</b>.`)+' ':''}${L(`الإصلاح تقريباً من ${P(q.min)} إلى ${P(q.max)}.`,`Repair roughly ${P(q.min)} to ${P(q.max)}.`)}</span><span class="mute xs">${L('السعر النهائي يتحدد بعد الفحص، وما نبدأ إلا بموافقتك.','The final price is set after the inspection, and we start only with your OK.')}</span>${q.n?`<span class="mute xs">${L(`الصور والفيديو اللي أرسلتها (${q.n}) توصل للورشة مع الطلب.`,`Your ${q.n} photos and videos go to the workshop with the order.`)}</span>`:''}</span></div>`;

/* «فني يجيك يفحص»: a mobile inspector comes to the customer instead of a tow truck */
const modeV=o=>{const m=o&&o.details&&o.details.mode;return Array.isArray(m)?m[0]:m};
const isMob=o=>o&&o.type==='repair'&&modeV(o)==='mobile';
const insList=()=>{const it=ITEMS.in5;if(!it)return [];return PROV.filter(p=>p.cat===it.cat&&p.prices&&p.prices.in5!=null).map(p=>({...p,price:provPrice(p,it)})).sort((a,b)=>rateOf(b)-rateOf(a)||a.price-b.price)};
const rateOf=p=>p.cr?p.cr.a:(p.gr||0);
/* only real ratings: our customers' stars, or a rating from elsewhere that the owner typed in with its source */
const rateTxt=p=>[p.cr?L(`★ ${p.cr.a} · ${p.cr.n} تقييم من عملاء ضبّطها`,`★ ${p.cr.a} · ${p.cr.n} Dabbetha ratings`):'',p.gr?L(`★ ${p.gr}${p.gn?` · ${p.gn} تقييم`:''}${p.gs?` في ${esc(p.gs)}`:''}`,`★ ${p.gr}${p.gn?` · ${p.gn} ratings`:''}${p.gs?` on ${esc(p.gs)}`:''}`):''].filter(Boolean).join('<br>');
const curIns=()=>{const l=insList();return l.find(x=>x.id===S.rep.ins)||null};
const insPrice=()=>{if(S.rep.q&&S.rep.q.mob!=null)return S.rep.q.mob;const c=curIns();return c?c.price:(ITEMS.in5&&itemFrom(ITEMS.in5))||0};
const insHTML=()=>{const l=insList(),q=S.rep.q;
 if(!l.length)return `<p class="zline">${ic('search',18)}<span>${L(`فاحص من ضبّطها يجيك لين عندك، والفحص <b>${P(insPrice())}</b> ثابت.`,`A Dabbetha inspector comes to you. Inspection <b>${P(insPrice())}</b>, fixed.`)}</span></p>`;
 if(!S.rep.ins||!l.find(x=>x.id===S.rep.ins))S.rep.ins=l[0].id;
 return `<h3 class="sec">${L('اختر الفني','Choose your inspector')}</h3><div class="stack">${l.map(p=>{const on=S.rep.ins===p.id,t=rateTxt(p);return `<button class="opt${on?' sel':''}" data-a="rins" data-v="${esc(p.id)}" aria-pressed="${on}"><span class="opt-h"><b>${esc(p.name)}</b>${q&&q.mob!=null?'':`<span class="pr2">${P(p.price)}</span>`}</span>${t?`<span class="mute sm">${t}</span>`:''}</button>`}).join('')}</div>${q&&q.mob!=null?`<p class="mute xs" style="margin:6px 2px 0">${L(`الفحص المتنقل ${P(q.mob)} ثابت حسب تسعيرتك.`,`Mobile inspection ${P(q.mob)}, fixed by your quote.`)}</p>`:''}`};
const modeOpts=()=>{const r=S.rep;if(r.q)return r.q.mob!=null?['tow','mobile']:[];return S.pre?['tow','self']:['tow','mobile','self']};
const MODE={tow:[['السطحة تاخذها','We tow it'],['للورشة','To the workshop']],mobile:[['فني يجيك يفحص','Inspector comes to you'],['لين عندك','At your place']],self:[['أوصلها بنفسي','I drive it in'],['بدون سطحة','No tow']]};
const modeHTML=()=>{const r=S.rep,o=modeOpts();if(o.length<2)return '';return `<h3 class="sec">${o.includes('mobile')?L('كيف نفحص السيارة؟','How should we check the car?'):L('كيف توصل السيارة للورشة؟','How does the car get there?')}</h3><div class="seg${o.length>2?' s3':''}">${o.map(k=>`<button class="${r.mode===k?'sel':''}" data-a="rmode" data-v="${k}">${X(MODE[k][0])}<br><span class="xs">${X(MODE[k][1])}</span></button>`).join('')}</div>`};

/* repair */
const curFix=()=>S.pre&&FIX[S.pre.k]||null;
const PAPER={full:{n:['ورشة تخلّص المعاملات','Workshop handles the paperwork'],b:['نخلّص المعاملات','We do the paperwork'],d:['ترتّب لك تقرير الحادث وتقدير الضرر والتأمين، وموافقة المرور لو بتغيّر اللون. رسوم المعاملات تنضاف (مثال).','They arrange the accident report, damage estimate, insurance, and traffic approval for a colour change. Paperwork fees apply (sample).']},
 self:{n:['ورشة بوية بس','Paint-only workshop'],d:['أنت تخلّص أوراقك. غالباً تحتاج تقرير الحادث لو فيه حادث، وموافقة المرور قبل تغيير اللون.','You handle the paperwork. You usually need the accident report if there was one, and traffic approval before a colour change.']}};
const paperHTML=()=>{const r=S.rep;return `<h3 class="sec">${L('نوع الورشة','Workshop type')}</h3><div class="stack">${['full','self'].map(k=>{const x=PAPER[k],on=r.paper===k;return `<button class="opt${on?' sel':''}" data-a="paper" data-v="${k}" aria-pressed="${on}"><span class="opt-h"><b>${X(x.n)}</b>${x.b?`<span class="badge">${X(x.b)}</span>`:''}</span><span class="mute sm">${X(x.d)}</span></button>`}).join('')}</div>`};
const zone=()=>S.rep&&ZONES.find(z=>z.k===S.rep.zone);
const curISS=()=>S.pre?((curFix()||{}).iss||ISS):(zone()?zone().iss.map(x=>x.n):[]);
const zRange=()=>{const z=zone();if(!z||!z.iss.length)return null;const sel=S.rep.issues.length?S.rep.issues.map(i=>z.iss[i]):z.iss;return [Math.min(...sel.map(x=>x.r[0])),Math.max(...sel.map(x=>x.r[1]))]};
const zLine=()=>{const z=zone();if(!z)return '';const mb=S.rep.mode==='mobile',ip=mb?insPrice():INSPECT;if(z.k==='idk')return `<p class="zline">${ic('search',18)}<span>${mb?L(`الفني يفحصها لك عندك بسعر ثابت ${P(ip)}، ويقولك وش فيها قبل أي شغل.`,`The inspector checks it at your place for a fixed ${P(ip)} and tells you what is wrong before any work.`):L(`نفحصها لك بالورشة بسعر ثابت ${P(INSPECT)}، ونقولك وش فيها قبل أي شغل.`,`We inspect it at the workshop for a fixed ${P(INSPECT)} and tell you what is wrong before any work.`)}</span></p>`;
 const r=zRange();return `<p class="zline">${ic('tag',18)}<span>${L(`الفحص ${P(ip)} ثابت، والتصليح غالباً بين ${P(r[0])} و ${P(r[1])} (تقدير).`,`Inspection ${P(ip)} fixed. Repairs usually cost ${P(r[0])} to ${P(r[1])} (estimate).`)} <span class="mute">${L('السعر النهائي يوصلك هنا بعد الفحص وقبل لا يبدأ الشغل.','The final price reaches you here after inspection, before work starts.')}</span></span></p>`};
const zoneHTML=()=>{const r=S.rep,z=zone();return `<div class="zseg" role="group">${ZONES.map(x=>`<button class="${r.zone===x.k?'sel':''}" data-a="zone" data-v="${x.k}" aria-pressed="${r.zone===x.k}">${X(x.n)}</button>`).join('')}</div>
${z&&z.iss.length?`<div class="chips zchips">${z.iss.map((x,i)=>{const on=r.issues.includes(i);return `<span class="pc${on?' sel':''}"><button class="pcl" data-a="issue" data-v="${i}" aria-pressed="${on}">${X(x.n)}</button><button class="pcs" data-a="snd" data-v="${x.snd}" aria-label="${L('اسمع الصوت','Hear the sound')}">${ic('vol',18)}</button></span>`}).join('')}</div><p class="mute xs zhint">${ic('vol',14)} ${L('اضغط السماعة تسمع صوت تقريبي للتوضيح','Tap the speaker to hear a rough example')}</p>`:''}
<div id="zl">${zLine()}</div><button class="lnk dhelp" data-a="dHelp">${ic('search',16)}${L('ما تعرف وش فيها؟ خلنا نساعدك تحددها','Not sure what it is? Let us help you find it')}</button>`};
const partNames=r=>(r.parts||[]).map(k=>{const it=resolve(k);return it?X(itemName(it)):''}).filter(Boolean).join(L('، ',', '));
function newRep(){return {wnow:false,wd:firstDay('shop'),wh:null,paper:'full',zone:null,issues:[],parts:[],note:'',mode:'tow',when:0,shop:0,tow:null,ack:false,files:[],q:null}}
const curTow=()=>S.rep.tow||recTow();
/* tow price: fixed, from the customer's district to the workshop */
const areaAr=a=>{const f=AREAS.find(x=>x[0]===a||x[1]===a);return f?f[0]:null};
const kmBetween=(a,b)=>{const p=GEO[areaAr(a)],q=GEO[areaAr(b)];if(!p||!q)return 12;const R=6371,r=Math.PI/180,dl=(q[0]-p[0])*r,dn=(q[1]-p[1])*r,h=Math.sin(dl/2)**2+Math.cos(p[0]*r)*Math.cos(q[0]*r)*Math.sin(dn/2)**2;return Math.max(3,Math.round(2*R*Math.asin(Math.sqrt(h))*1.3))};
const towKm=(si)=>S.contact.area?kmBetween(S.contact.area,SHOPS[si??S.rep.shop].a[0]):null;
const towPrice=k=>{const km=towKm();if(km==null)return null;const t=TOWRATE[k];return r5(t.b+t.k*km*2)};
const nearShop=()=>{if(!S.contact.area)return 0;let b=0;SHOPS.forEach((x,i)=>{if(towKm(i)<towKm(b))b=i});return b};
const footTxt=()=>repTotal()?P(repTotal()):S.rep.mode==='tow'&&!S.contact.area?L('اختر الحي','Pick district'):L('بعد الفحص','After check');
const towLine=()=>{if(S.rep.q)return `<p class="zline">${ic('tow',18)}<span>${L(`السطحة والفحص <b>${P(S.rep.q.tow)}</b> ثابت حسب تسعيرتك.`,`Tow and inspection <b>${P(S.rep.q.tow)}</b>, fixed by your quote.`)}</span></p>`;const km=towKm(),t=TOWRATE[curTow()],sh=SHOPS[S.rep.shop];if(km==null)return `<p class="zline">${ic('pin',18)}<span>${L('اختر حيّك ونحسب لك سعر السطحة الثابت قبل لا تطلب.','Pick your district and we show the fixed tow price before you order.')}</span></p>`;
 return `<p class="zline">${ic('tow',18)}<span>${L(`من ${esc(S.contact.area)} لـ${X(sh.n)} حوالي ${km} كم. السطحة ذهاب وعودة <b>${P(towPrice(curTow()))}</b> ثابت.`,`From ${esc(S.contact.area)} to ${X(sh.n)}, about ${km} km. Tow both ways <b>${P(towPrice(curTow()))}</b>, fixed.`)} <span class="mute">${L(`${t.b} ر.س فتح + ${t.k} ر.س لكل كم.`,`${t.b} SAR base + ${t.k} SAR per km.`)}</span></span></p>`};
const areaSel=()=>`<label class="lbl" for="tw-a">${S.rep&&S.rep.mode==='mobile'?L('الفني يجيك في حي','Your district'):L('السطحة تاخذها من حي','Pickup district')}</label><select id="tw-a" class="field"><option value="">${L('اختر الحي','Choose a district')}</option>${AREAS.map(a=>`<option value="${a[0]}"${areaAr(S.contact.area)===a[0]?' selected':''}>${X(a)}</option>`).join('')}</select>`;
/* pickup pin on the map, so the tow truck drives straight to the car */
const locHTML=()=>{const l=S.rep&&S.rep.loc;return l?`<div class="card locok">${ic('pin',20)}<span><b>${L('حددت موقع الاستلام','Pickup spot set')}</b></span><button class="btn sm ghost" data-a="locOpen">${L('غيّره','Change')}</button></div>`
 :`<button class="btn ghost locbtn" data-a="locOpen">${ic('pin',18)}${L('حدد موقعي على الخريطة','Set my spot on the map')}</button><p class="mute xs" style="margin:6px 2px 0">${(S.rep&&S.rep.mode==='mobile'?L('اختياري، بس يخلي الفني يوصلك على طول بدون اتصالات.','Optional, but the inspector finds you without calling.'):L('اختياري، بس يخلي السطحة توصلك على طول بدون اتصالات.','Optional, but the tow truck finds you without calling.'))}</p>`};
let LMAP=null;
/* the district whose centre is closest to the pin, if it is within 5 km */
function nearArea(p){let best=null,bd=1e9;const r=Math.PI/180;AREAS.forEach(a=>{const g=GEO[a[0]];if(!g)return;const dl=(g[0]-p.lat)*r,dn=(g[1]-p.lng)*r,h=Math.sin(dl/2)**2+Math.cos(p.lat*r)*Math.cos(g[0]*r)*Math.sin(dn/2)**2,d=12742*Math.asin(Math.sqrt(h));if(d<bd){bd=d;best=a[0]}});return bd<=5?best:null}
function loadLeaflet(){if(window.L&&window.L.map)return Promise.resolve();return new Promise((ok,no)=>{const c=document.createElement('link');c.rel='stylesheet';c.href='vendor/leaflet/leaflet.css';document.head.appendChild(c);const j=document.createElement('script');j.src='vendor/leaflet/leaflet.js';j.onload=ok;j.onerror=no;document.head.appendChild(j)})}
function locHere(quiet){if(!navigator.geolocation){if(!quiet)toast(L('جهازك ما يعطي الموقع، حرّك الخريطة لمكانك','Your device gives no location, move the map to your spot'));return}
 const b=$('#lochere');b&&b.classList.add('busy');
 navigator.geolocation.getCurrentPosition(p=>{b&&b.classList.remove('busy');if(LMAP)LMAP.setView([p.coords.latitude,p.coords.longitude],17)},
  ()=>{b&&b.classList.remove('busy');if(!quiet)toast(L('ما قدرنا نوصل لموقعك، اسمح بالموقع أو حرّك الخريطة لمكانك','Could not get your location, allow it or move the map to your spot'))},{enableHighAccuracy:true,timeout:12000,maximumAge:60000})}
async function locOpen(){const r=S.rep,g=GEO[areaAr(S.contact.area)],start=r.loc?[r.loc.lat,r.loc.lng]:g||[21.5433,39.1728];
 openSheet(`<h2>${L('وين السيارة؟','Where is the car?')}</h2><p class="mute sm" style="margin-top:-6px">${L('حرّك الخريطة لين يصير الدبوس على مكان السيارة.','Move the map until the pin sits on the car.')}</p>
 <div class="lmap"><div id="lmap"></div><span class="lpin">${ic('pin',34)}</span></div>
 <div class="stack" style="margin-top:12px"><button class="btn ghost" id="lochere" data-a="locHere">${L('استخدم موقعي الحالي','Use my current location')}</button><button class="btn" data-a="locSet">${L('ثبّت الموقع','Set this spot')}</button>${r.loc?`<button class="btn ghost" data-a="locClear">${L('شيل الموقع','Remove the spot')}</button>`:''}</div>`);
 try{await loadLeaflet()}catch{toast(L('ما انفتحت الخريطة، تأكد من النت','The map did not load, check your connection'));return}
 const el=$('#lmap');if(!el)return;if(LMAP){LMAP.remove();LMAP=null}
 LMAP=window.L.map(el,{zoomControl:true,attributionControl:true}).setView(start,r.loc?17:g?15:12);
 window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© OpenStreetMap'}).addTo(LMAP);
 setTimeout(()=>LMAP&&LMAP.invalidateSize(),450);if(!r.loc)locHere(true)}
const towsHTML=()=>{const t=curTow(),rc=recTow(),low=isLow();
 return TOW.map(o=>{const bad=low&&o.k==='flat';return `<button class="opt${t===o.k?' sel':''}" data-a="tow" data-v="${o.k}"><span class="opt-h"><b>${X(o.n)}</b>${o.k===rc?`<span class="badge">${L('ننصح فيه','Recommended')}</span>`:''}${o.extra?`<span class="tag">${L('خيار إضافي','Optional extra')}</span>`:''}<span class="pr2">${S.rep.q?L('ضمن التسعيرة','In your quote'):towPrice(o.k)!=null?P(towPrice(o.k)):L('حسب المسافة','By distance')}</span></span><span class="mute sm">${X(o.d)}</span>${bad?`<span class="warnline">${ic('alert',16)}${S.rep.ack?L('ما تناسب سيارتك، واخترتها على مسؤوليتك','Not suitable for your car, chosen at your own risk'):L('ما تناسب سيارتك لأنها منخفضة','Not suitable, your car sits low')}</span>`:''}</button>`}).join('')};
const repTotal=()=>{if(S.rep.mode==='mobile')return insPrice();if(S.rep.q)return S.rep.q.tow;const t=S.rep.mode==='tow'?(towPrice(curTow())||0):0;return t+(S.pre&&S.pre.p?S.pre.p:0)+(!S.pre&&S.rep.zone?INSPECT:0)};
const repTotLabel=()=>S.rep.mode==='mobile'?L('الفحص المتنقل (ثابت)','Mobile inspection (fixed)'):S.rep.q?L('السطحة والفحص (ثابت)','Tow and inspection (fixed)'):!S.pre&&S.rep.zone?(S.rep.mode==='tow'?L('الفحص والسطحة (ثابت)','Inspection and tow (fixed)'):L('الفحص بالورشة (ثابت)','Workshop inspection (fixed)')):S.pre&&S.pre.p?(S.rep.mode==='tow'?L('الخدمة والسطحة (تقريبي)','Service and tow (estimate)'):L('الخدمة (تقريبي)','Service (estimate)')):S.rep.mode==='tow'?L('السطحة ذهاب وعودة','Tow, both ways'):L('الفحص في الورشة','Workshop check');
R.repair=()=>{if(!S.rep)S.rep=newRep();const r=S.rep,pre=S.pre;
$('#s-repair').innerHTML=HD(pre?X(pre.n):r.mode==='mobile'?L('طلب صيانة','Repair order'):L('طلب صيانة بالسطحة','Repair with pickup'))+`<div class="body">${carLine()}
${pre?`<div class="card carline" style="margin-top:10px">${ic(pre.i,26)}<span><span class="mute xs">${L('الخدمة','Service')}</span><b>${X(pre.n)}</b><span class="mute xs">${X(pre.d)}${pre.p?` · ${L('من ','From ')}${P(pre.p)}`:` · ${L('السعر بعد الفحص','Priced after inspection')}`}</span></span><button class="lnk" data-a="unpre">${L('شيلها','Remove')}</button></div>`:''}
${r.q?qCard(r.q):`<h3 class="sec">${!pre?L('وين المشكلة في السيارة؟','Where is the problem?'):curFix()&&curFix().q?L('وش يهمك؟','What matters to you?'):L('وش تلاحظ في السيارة؟','What do you notice?')}</h3>
${pre?`<div class="chips">${curISS().map((x,i)=>{const on=r.issues.includes(i);return `<button class="chip${on?' sel':''}" data-a="issue" data-v="${i}" aria-pressed="${on}">${X(x)}</button>`}).join('')}</div>`:`<div id="zone">${zoneHTML()}</div>`}`}
${pre&&curFix()&&curFix().parts.length?`<h3 class="sec">${curFix().q||curFix().parts.every(k=>!PT[k])?L('خدمات قريبة منها','Related services'):L('القطع الخاصة فيها','Parts for this job')}</h3>
<p class="mute sm" style="margin:-4px 0 8px">${curFix().q||curFix().parts.every(k=>!PT[k])?L('اختر لو تبي نضيفها لطلبك (اختياري)','Pick any to add to your order (optional)'):L('حدد اللي تبي نغيّره، والسعر النهائي يتأكد بعد الفحص (اختياري)','Mark what you want replaced. The final price is confirmed after inspection (optional)')}</p>
<div class="gin plist${tn(pre.cat)}">${curFix().parts.map(k=>{const it=resolve(k);if(!it)return '';const f=itemFrom(it),on=r.parts.includes(k);return `<button class="gi pk${on?' sel':''}" data-a="rpart" data-v="${k}" aria-pressed="${on}"><i>${ic(itemIcon(it),22)}</i><span><b>${X(itemName(it))}</b><small>${f?L('من ','From ')+P(f):L('السعر بعد الفحص','Priced after inspection')}${it.part?' · '+L('3 درجات','3 grades'):''}</small></span><em class="ck">${ic('check',16)}</em></button>`}).join('')}</div>`:''}
${pre&&curFix()&&curFix().paper?paperHTML():''}
<textarea id="note" class="field" rows="2" maxlength="300" placeholder="${L('اكتب لنا أكثر (اختياري)','Tell us more (optional)')}" aria-label="${L('ملاحظات','Notes')}" style="margin-top:12px">${esc(r.note)}</textarea>
${r.q?'':`<h3 class="sec">${L('صوّر المشكلة (اختياري)','Show us the problem (optional)')}</h3><p class="mute sm" style="margin:-4px 0 8px">${L('صورة أو فيديو قصير يوضّح العطل، ويوصل للورشة مع طلبك.','A photo or short video of the fault, sent to the workshop with your order.')}</p><div id="rf-box">${filesHTML(r.files,'rf')}</div>`}
${modeHTML()}
${r.mode==='tow'||r.mode==='mobile'?`<div style="margin-top:12px">${areaSel()}</div>${r.mode==='tow'?`<div id="twl">${towLine()}</div>`:''}<div id="locb">${locHTML()}</div>`:''}
${r.mode==='mobile'?insHTML():''}
${r.mode==='tow'&&!hasCar()?`<h3 class="sec">${L('نوع السطحة','Tow truck type')}</h3><p class="note">${ic('info',18)}<span>${L('أضف مركبتك فوق، ونقترح لك نوع السطحة اللي يناسبها.','Add your car above and we will suggest the right tow truck.')}</span></p>`:''}
${r.mode==='tow'&&hasCar()?`<h3 class="sec">${L('نوع السطحة','Tow truck type')}</h3>
<p class="mute sm" style="margin:-4px 0 10px">${L('اخترنا لك المناسب لسيارتك، وتقدر تغيّر.','We picked the right one for your car. You can change it.')}</p>
<div id="tows" class="stack">${towsHTML()}</div>`:''}
<h3 class="sec">${L('متى؟','When?')}</h3>
<div id="rw">${whenHTML('rwhen','shop',r.wd,r.wh,!!r.emg,r.wnow)}</div>
${r.mode==='mobile'?'':`<h3 class="sec">${L('الورشة','Workshop')}</h3>
<div class="stack">${SHOPS.map((s,i)=>`<button class="opt${r.shop===i?' sel':''}" data-a="rpick" data-v="shop:${i}" aria-pressed="${r.shop===i}"><span class="opt-h"><b>${X(s.n)}</b>${i===nearShop()?`<span class="badge">${L('الأقرب لك','Closest')}</span>`:''}</span><span class="mute sm">${X(s.a)} · ${s.spec&&hasCar()?`${L('متخصصة في','Specialist in')} ${esc(X(brand(car()).n))}`:L('كل الماركات','All brands')}${S.contact.area?` · ${towKm(i)} ${L('كم','km')}`:''}</span>${(()=>{const t=rateTxt({cr:s.cr,gr:s.r?+s.r:0,gn:s.gn,gs:s.gs});return t?`<span class="mute sm">${t}</span>`:''})()}</button>`).join('')}</div>`}
<div class="card gets"><b>${L('وش يوصلك معنا','What you get')}</b>${GETS.map(g=>`<span>${ic('check',18)}${X(g)}</span>`).join('')}</div>
</div><div class="foot"><span class="tot"><span class="mute xs" id="totl">${repTotLabel()}</span><b id="towp">${footTxt()}</b></span><button class="btn" style="flex:1" data-a="confirmRepair">${L('كمّل الطلب','Continue')}</button></div>`;
 const n=$('#note');n&&n.addEventListener('input',()=>{S.rep.note=n.value});
 const ta=$('#tw-a');ta&&ta.addEventListener('change',()=>{S.contact.area=ta.value;save();R.repair()})};
function towRefresh(){const l=$('#twl');if(l)l.innerHTML=towLine();const t=$('#tows');if(t)t.innerHTML=towsHTML();repFoot()}
function repFoot(){const t=$('#towp');if(t)t.textContent=footTxt();const l=$('#totl');if(l)l.textContent=repTotLabel()}

/* order detail */
const stepBody=(o,i)=>{const smp=`<span class="samp">${L('صورة توضيحية (مثال)','Illustration (sample)')}</span>`;
 if(o.type!=='repair')return '';if(isMob(o)&&(i===1||i===2||i===6))return '';
 if(i===1&&o.details.mode!=='self')return `<div class="road"><span class="trk">${ic('tow',26)}</span></div>${smp}`;
 if(i===2)return `<div class="ph">${[['من قدّام','Front'],['من ورا','Rear'],['اليمين','Right side'],['اليسار','Left side']].map(x=>`<figure>${ic('car',40)}<figcaption>${X(x)}</figcaption></figure>`).join('')}</div>${smp}`;
 if(i===3)return `<button class="vid${S.vid?' seen':''}" data-a="play" aria-label="${L('شغّل فيديو الفني','Play technician video')}">${VIDSVG}<span class="play"><span>${ic('play',26)}</span></span><span class="dur">0:42</span><span class="vbar"><i></i></span></button>${smp}`;
 if(i===4)return `<div class="card">${priceHTML(o)}</div>`;
 if(i===5)return `<div class="ph"><figure>${PAD(4)}<figcaption>${L('قبل','Before')}</figcaption></figure><figure>${PAD(20)}<figcaption>${L('بعد','After')}</figcaption></figure></div>${smp}`;
 if(i===6&&o.rejected)return '';
 if(i===6)return `<div class="card mini">${ic('box')}<span><b>${L('قطعتك القديمة معك','Your old part is with you')}</b><span class="mute xs">${L('في كيس داخل السيارة','In a bag inside the car')}</span></span></div>`;
 return ''};
const qRange=o=>o.quote&&o.quote.max?`<p class="mute sm" style="margin-top:8px">${L(`التسعيرة التقريبية كانت من ${P(o.quote.min)} إلى ${P(o.quote.max)}.`,`The rough quote was ${P(o.quote.min)} to ${P(o.quote.max)}.`)}</p>`:'';
/* payment steps: no payment gateway yet, Dabbetha marks them paid */
const noMore=o=>isMob(o)?L('ما تدفع شي زيادة على الفحص','you pay nothing more than the inspection'):L('ما تدفع شي زيادة على السطحة والفحص','you pay nothing more than the tow and inspection');
const payHTML=o=>{const p=o.pay;if(!p||o.cancelled)return '';const d=o.details||{};
 const rows=[p.first&&p.first.a?[d.service?L('الدفعة الأولى','First payment'):isMob(o)?L('الفحص المتنقل','Mobile inspection'):L('السطحة والفحص','Tow and inspection'),p.first]:null,p.fix&&p.fix.a!=null?[L('الإصلاح','Repair'),p.fix]:null].filter(Boolean);if(!rows.length)return '';
 return `<div class="card payc"><b class="sm">${L('الدفع','Payment')}</b>${rows.map(([n,x])=>`<div class="prow"><span><span>${n} · ${P(x.a)}</span><span class="${x.paid?'pok':'pwait'}">${x.paid?L('مدفوع','Paid'):L('بانتظار الدفع','Waiting for payment')}</span></span></div>`).join('')}</div>`};
/* inspection report: the problem the customer asked about, then other problems the workshop found; they tick the extras */
const PICK={},LATER={};const picks=o=>PICK[o.id]||(PICK[o.id]=new Set());const laters=o=>LATER[o.id]||(LATER[o.id]=new Set());
const offerTotal=o=>o.offer.items[0].p+[...picks(o)].reduce((t,i)=>t+(o.offer.items[i]?o.offer.items[i].p:0),0);
const offerHTML=o=>{const it=o.offer.items,pk=picks(o);return `<b class="sm">${L('تقرير الفحص','Inspection report')}</b><div class="prow" style="margin-top:8px"><span><span>✅ ${esc(it[0].d)}<br><span class="mute xs">${L('المشكلة اللي طلبتها','The problem you asked about')}</span></span><b>${P(it[0].p)}</b></span></div>
 ${it.length>1?`<p class="sm" style="margin:14px 0 6px"><b>${L('مشاكل ثانية لقتها الورشة في الفحص','Other problems the workshop found')}</b><br><span class="mute xs">${L('علّم «ضبّطها» على اللي تبغى نضبّطها الحين، أو «ضبّطها قريب» على اللي تبغاها بعدين.','Tick «Fix it» for now, or «Fix it soon» for later.')}</span></p>${it.slice(1).map((x,j)=>{const i=j+1;return `<div class="chk plain" style="margin-top:6px"><span style="flex:1">${esc(x.d)} · <b>${P(x.p)}</b><br><span class="xs" style="color:${x.adv==='now'?'var(--warn)':'var(--mute)'}">${L('نصيحة الورشة','Workshop advice')}: ${X(D.ADV[x.adv])}</span></span><span style="display:flex;flex-direction:column;gap:6px"><label style="display:flex;gap:6px;align-items:center;white-space:nowrap;font-weight:600;color:var(--pri)"><input type="checkbox" data-a="pickx" data-v="${i}"${pk.has(i)?' checked':''}>${L('ضبّطها','Fix it')}</label>${x.adv!=='now'?`<label style="display:flex;gap:6px;align-items:center;white-space:nowrap;font-weight:600;color:var(--pri)"><input type="checkbox" data-a="laterx" data-v="${i}"${laters(o).has(i)?' checked':''}>${L('ضبّطها قريب','Fix it soon')}</label>`:''}</span></div>`}).join('')}
 <div style="display:flex;gap:8px;margin-top:10px"><button class="btn ghost" style="flex:1;flex-direction:column;gap:0;line-height:1.3${pk.size===0?';outline:2px solid var(--pri)':''}" data-a="pickall" data-v="0">${L('ضبّط مشكلتي بس','Fix my problem only')}<span class="xs">${P(it[0].p)}</span></button><button class="btn ghost" style="flex:1;flex-direction:column;gap:0;line-height:1.3${pk.size===it.length-1?';outline:2px solid var(--pri)':''}" data-a="pickall" data-v="1">${L('ضبّطها كاملة','Fix it all')}<span class="xs">${P(it.reduce((t,x)=>t+x.p,0))}</span></button></div>`:''}
 <div class="prow" style="margin-top:10px"><span class="ptot"><b>${L('المجموع','Total')}</b><b id="otot">${P(offerTotal(o))}</b></span></div>`};
const keepScroll=()=>{const b=$('#s-track .body'),y=b?b.scrollTop:0;R.track();const n=$('#s-track .body');if(n)n.scrollTop=y};
const approvedHTML=o=>{if(!o.offer||!o.picked||o.step<5||o.rejected||o.cancelled)return '';const ok=[0,...o.picked];return `<div class="card payc"><b class="sm">${L('اللي وافقت عليه','What you approved')}</b>${o.offer.items.map((x,i)=>ok.includes(i)?`<div class="prow"><span><span>✅ ${esc(x.d)}</span><span>${P(x.p)}</span></span></div>`:'').join('')}<div class="prow"><span class="ptot"><b>${L('المجموع','Total')}</b><b>${P(o.approvedTotal)}</b></span></div>${(o.later||[]).length?`<p class="sm" style="margin:12px 0 0"><b>${L('بتضبّطها قريب','To fix soon')}</b> <span class="mute xs">${L('(ما تدفع عليها الحين، ونذكّرك فيها)','(nothing to pay now, we will remind you)')}</span></p>${o.later.map(i=>o.offer.items[i]?`<div class="prow"><span><span>⏰ ${esc(o.offer.items[i].d)}</span><span class="mute">${P(o.offer.items[i].p)}</span></span></div>`:'').join('')}`:''}</div>`};
const priceHTML=o=>{
 if(o.adminPrice!=null)return `${o.offer?offerHTML(o):`<div class="prow"><span class="ptot" style="border:0;padding:0"><b>${L('السعر النهائي من الورشة','Final price from the workshop')}</b><b>${P(o.adminPrice)}</b></span></div>`}${o.adminNote?`<p class="mute sm" style="margin-top:8px">${esc(o.adminNote)}</p>`:''}${qRange(o)}<p class="okline">${ic('shield',18)}<span>${L('هذا السعر النهائي، ما يزيد ريال. لو الفني لقى شي ثاني يرسل لك وأنت تقرر.','This is the final price and it will not go up. If anything else comes up, you decide.')}</span></p><p class="mute sm" style="margin-top:8px">${isMob(o)?L(`لو ما تبغى الإصلاح، ${noMore(o)}.`,`If you do not want the repair, ${noMore(o)}.`):L(`لو ما تبغى الإصلاح، نرجّع لك سيارتك و${noMore(o)}.`,`If you do not want the repair, we bring your car back and ${noMore(o)}.`)}</p>`;
 return `<p class="mute sm">${L('الورشة بترسل لك السعر هنا بعد الفحص، وما يبدأ أي شغل قبل موافقتك.','The workshop sends the price here after the check. No work starts before you approve.')}</p>${o.estimate?`<p class="sm" style="margin-top:6px">${L('التقدير المبدئي','Early estimate')}: <b>${P(o.estimate)}</b></p>`:''}`};
const trackFoot=o=>{
 if(o.cancelled)return `<button class="btn ghost" data-a="tab" data-v="orders">${L('رجوع لطلباتي','Back to my orders')}</button>`;
 if(o.type==='repair'&&o.step===4&&o.adminPrice!=null)return `<button class="btn" style="flex:2" data-a="approve">${L('وافق وادفع','Approve and pay')} · <span id="oapp">${P(o.offer?offerTotal(o):o.adminPrice)}</span></button><button class="btn ghost" style="flex:1" data-a="rejectAsk">${L('ما أبغى','No thanks')}</button>`;
 if(isDone(o)&&o.rating)return `<p class="mute sm" style="flex:1;text-align:center;margin:0">${L(`قيّمت الخدمة ${'★'.repeat(o.rating.s)}`,`You rated it ${'★'.repeat(o.rating.s)}`)}</p>`;
 if(isDone(o))return `<button class="btn" style="flex:1" data-a="rate">${L('قيّم الخدمة','Rate the service')}</button>`;
 return `<button class="btn ghost" data-a="refresh">${ic('refresh',18)}${L('حدّث الحالة','Refresh status')}</button>`};
/* photos and videos the workshop or Dabbetha added under each step */
const MG=(o,i)=>{const l=(o.media||[]).filter(m=>m.s===i);if(!l.length)return '';
 return `<div class="mg">${l.map(m=>{const u=API.mediaUrl(o.id,m,o.tk);return m.t==='video'?`<video src="${esc(u)}#t=0.1" controls playsinline preload="metadata"></video>`:`<button data-a="mview" data-v="${esc(u)}" aria-label="${L('كبّر الصورة','Open photo')}"><img src="${esc(u)}" loading="lazy" alt=""></button>`}).join('')}</div>`};
R.track=()=>{const el=$('#s-track'),o=S.remote.find(x=>x.id===S.view);
 if(!o){el.innerHTML=HD(L('الطلب','Order'))+`<div class="body"><div class="empty"><i>${ic('refresh',30)}</i><p class="mute">${L('جاري التحميل…','Loading…')}</p></div></div>`;return}
 const steps=stepsOf(o),d=o.details||{};
 const lines=[d.car&&X(d.car),d.service&&X(d.service),d.tier&&X(d.tier),d.tow&&X(d.tow),d.shop&&X(d.shop),d.when&&X(d.when),d.issues&&X(d.issues)].filter(Boolean);
 el.innerHTML=HD(esc(X(o.title)),'#'+esc(o.code))+`<div class="body">
<div class="card carline">${ic(o.type==='repair'?'tow':o.type==='part'?'box':o.type==='sub'?'repeat':'wrench',26)}<span>${lines.map((l,i)=>i?`<span class="mute xs">${esc(l)}</span>`:`<b>${esc(l)}</b>`).join('')}</span></div>
${o.rejected&&!o.cancelled?`<div class="note" style="margin-top:12px">${ic('info',18)}<span>${isMob(o)?L(`ما وافقت على سعر الإصلاح، و${noMore(o)}.`,`You said no to the repair price, and ${noMore(o)}.`):L(`ما وافقت على سعر الإصلاح، فبنرجّع لك سيارتك، و${noMore(o)}.`,`You said no to the repair price, so we bring your car back, and ${noMore(o)}.`)}</span></div>`:''}${approvedHTML(o)}${payHTML(o)}
${o.cancelled?`<div class="note cx" style="margin-top:12px">${ic('alert',18)}<span>${L('انلغى هذا الطلب.','This order was cancelled.')}${o.adminNote?' '+esc(o.adminNote):''}</span></div>`:o.adminNote&&!(o.type==='repair'&&o.step===4)?`<div class="note" style="margin-top:12px">${ic('info',18)}<span><b>${L('رسالة من ضبّطها','Message from Dabbetha')}</b><br>${esc(o.adminNote)}</span></div>`:''}
<ol class="tl">${steps.map((s,i)=>{const cls=i<o.step||(i===o.step&&isDone(o))?'done':i===o.step?'cur':'todo';const open=!o.cancelled&&i===o.step;return `<li class="st ${cls}"><span class="d">${cls==='done'?ic('check',14):''}</span><b>${X(s.t)}</b><p class="mute sm">${X(s.d)}</p>${open?`<div class="body2">${stepBody(o,i)}</div>`:''}${MG(o,i)}</li>`}).join('')}</ol>
<p class="demo">${L('آخر تحديث','Last updated')}: ${new Date(o.updatedAt).toLocaleString(ar()?'ar-SA':'en-GB',{hour:'numeric',minute:'2-digit',day:'numeric',month:'short'})}</p>
</div><div class="foot">${trackFoot(o)}</div>`};

/* categories */
const itemRow=x=>{const it=resolve(x);if(!it)return '';const f=itemFrom(it);
 return `<button class="item${tn(it.cat)}" data-a="item" data-v="${it.k}"><i>${ic(itemIcon(it),30)}</i><span><b>${X(itemName(it))}</b><span class="mute sm">${X(itemDesc(it))}</span><span class="pf">${f?L('من ','From ')+P(f):L('السعر بعد الفحص','Priced after inspection')}</span><span class="mode">${ic(it.mode==='tow'?'tow':it.part?'box':'pin',14)}${modeTxt(it)}</span></span>${ic('chev',18,'flip')}</button>`};
R.cat=()=>{const C=catOf(S.cat)||CATS[0];const hasPart=C.items.some(x=>typeof x==='string');
$('#s-cat').innerHTML=HD(X(C.n))+`<div class="body t-${grpOf(C.k).k}"><p class="gtag tn t-${grpOf(C.k).k}"><i>${ic(grpOf(C.k).i,16)}</i>${X(grpOf(C.k).n)}</p><p class="mute" style="margin:2px 0 16px">${X(C.d)}</p>
${hasPart?carLine(L('الأسعار والقطع تناسب','Prices and parts fit'))+'<div style="height:12px"></div>':''}${C.k==='wash'?szHTML()+'<div style="height:12px"></div>':''}
${C.k==='inspect'?inspGroups(C):`<div class="stack">${C.items.map(itemRow).join('')}</div>`}
${C.k==='wash'?washPromo():''}</div>`};
/* inspection: workshop checks and mobile inspectors who come to the home, each under its own heading */
const inspGroups=C=>{const its=C.items.map(resolve).filter(Boolean),g=[[L('فحص بالورشة','At the workshop'),'tow',its.filter(x=>x.mode==='tow')],[L('فحص متنقل، يجيك لين بيتك','Mobile, at your home'),'pin',its.filter(x=>x.mode!=='tow')]];
 return g.filter(x=>x[2].length).map(([t,i,l])=>`<h3 class="sec"><span class="sech">${ic(i,22)}${t}</span></h3><div class="stack">${l.map(x=>itemRow(x.k)).join('')}</div>`).join('')};
/* «انضم إلينا»: a workshop or service provider applies, and the owner sees it in admin */
/* «اطلب تسعيرة»: photos or videos and a description, for free (no tow, no payment). We answer on WhatsApp. */
R.quote=()=>{if(!S.qt)S.qt={files:[],desc:'',phone:S.contact.phone||'',note:'',sent:null};const q=S.qt,el=$('#s-quote');
 if(q.sent){const u=`quote.html#${q.sent.id}.${q.sent.k}`;el.innerHTML=HD(L('اطلب تسعيرة','Ask for a price'))+`<div class="body"><div class="empty"><i>${ic('check',30)}</i><h2 style="margin:6px 0 4px;font-size:20px">${L('وصلنا طلبك','We got your request')}</h2><p class="code">#${esc(q.sent.code)}</p><p class="mute">${L('بنشوف الصور والفيديو، ونرد عليك بالتسعيرة على الواتساب.','We will look at your photos and videos and send you a price on WhatsApp.')}</p>${q.sent.bad?`<p class="mute sm">${L(`ما انرفع ${q.sent.bad} من الملفات، بس طلبك وصل.`,`${q.sent.bad} file(s) did not upload, but your request is in.`)}</p>`:''}</div><a class="btn ghost" href="${esc(u)}">${L('افتح صفحة طلبك','Open your request page')}</a></div>`;return}
 el.innerHTML=HD(L('اطلب تسعيرة','Ask for a price'))+`<div class="body"><p class="mute" style="margin:2px 0 14px">${L('ما لقيت مشكلتك؟ صوّرها وارسلها لنا، ونرد عليك بسعر تقريبي على الواتساب. مجاناً، بدون سطحة وبدون دفع.','Cannot find your problem? Film it and send it, and we reply with a rough price on WhatsApp. Free, no tow and no payment.')}</p>
${carLine()}
<h3 class="sec">${L('صوّر المشكلة','Show us the problem')}</h3><div id="qf-box">${filesHTML(q.files,'qf')}</div>
<label class="lbl" for="q-d">${L('اشرح لنا وش تلاحظ','Tell us what you notice')}</label><textarea id="q-d" class="field" rows="3" maxlength="600" placeholder="${L('مثلاً: صوت طقطقة من قدّام لما أدعس فرامل','e.g. a clicking sound at the front when I brake')}">${esc(q.desc)}</textarea>
${q.note?`<p class="mute xs" style="margin:6px 2px 0">${L('اخترت','You picked')}: ${esc(q.note)}</p>`:''}
<label class="lbl" for="q-p">${L('رقم الواتساب','WhatsApp number')}</label><input id="q-p" class="field" type="tel" dir="ltr" inputmode="tel" maxlength="16" autocomplete="tel" placeholder="05xxxxxxxx" value="${esc(q.phone)}">
<button class="btn" data-a="qSend" style="margin-top:18px">${L('أرسل طلب التسعيرة','Send the price request')}</button></div>`};
R.join=()=>{const j=S.join,el=$('#s-join'),wa=BIZ?`https://wa.me/${BIZ}`:'';
 const waBtn=wa?`<a class="btn ghost" href="${esc(wa)}" target="_blank" rel="noopener" style="margin-top:10px">${ic('phone',20)}${L('أو كلّمنا واتساب','Or message us on WhatsApp')}</a>`:'';
 if(j.done){el.innerHTML=HD(L('انضم إلينا','Join us'))+`<div class="body"><div class="empty"><i>${ic('check',30)}</i><h2 style="margin:6px 0 4px;font-size:20px">${L('وصلنا طلبك','We got your request')}</h2><p class="mute">${L('بنراجع بياناتك ونتواصل معك على الواتساب.','We will review your details and contact you on WhatsApp.')}</p></div><button class="btn" data-a="joinAgain" style="margin-top:8px">${L('سجّل نشاط ثاني','Sign up another business')}</button>${waBtn}</div>`;return}
 el.innerHTML=HD(L('انضم إلينا','Join us'))+`<div class="body"><p class="mute" style="margin:2px 0 14px">${L('عندك ورشة أو خدمة سيارات في جدة؟ سجّل بياناتك ونتواصل معك على الواتساب.','Run a workshop or a car service in Jeddah? Leave your details and we will contact you on WhatsApp.')}</p>
<h3 class="sec" id="j-tl">${L('وش نوع خدمتك؟','What do you offer?')}</h3>
<div class="chips" role="radiogroup" aria-labelledby="j-tl">${JOIN.map(t=>`<button class="chip${j.type===t.k?' sel':''}" role="radio" aria-checked="${j.type===t.k}" data-a="jtype" data-v="${t.k}">${ic(t.i,18)}${X(t.n)}</button>`).join('')}</div>
<label class="lbl" for="j-biz">${L('اسم الورشة أو النشاط','Workshop or business name')}</label><input id="j-biz" class="field" maxlength="60" autocomplete="organization" value="${esc(j.biz)}">
<label class="lbl" for="j-name">${L('اسمك','Your name')}</label><input id="j-name" class="field" maxlength="60" autocomplete="name" value="${esc(j.name)}">
<label class="lbl" for="j-phone">${L('رقم الواتساب','WhatsApp number')}</label><input id="j-phone" class="field" type="tel" dir="ltr" inputmode="tel" maxlength="16" autocomplete="tel" placeholder="05xxxxxxxx" value="${esc(j.phone)}">
<label class="lbl" for="j-area">${L('الحي','District')}</label><select id="j-area" class="field"><option value="">${L('اختر الحي','Choose a district')}</option>${AREAS.map(a=>`<option value="${esc(a[0])}"${j.area===a[0]?' selected':''}>${X(a)}</option>`).join('')}</select>
<button class="btn" data-a="joinSend" style="margin-top:18px">${L('أرسل الطلب','Send')}</button>${waBtn}</div>`};
R.allcats=()=>{
$('#s-allcats').innerHTML=HD(L('كل الخدمات','All services'))+`<div class="body">
<button class="item" data-a="repair" style="margin-top:4px"><i>${ic('tow',30)}</i><span><b>${L('الصيانة بالسطحة','Repair with pickup')}</b><span class="mute sm">${L('أي عطل، نشيلها لورشة موثوقة بسعر ثابت','Any fault, towed to a vetted workshop at a fixed price')}</span></span>${ic('chev',18,'flip')}</button>
${GROUPS.map(g=>`<h2 class="gh tn t-${g.k}"><i>${ic(g.i,22)}</i>${X(g.n)}</h2>`+g.cats.map(k=>{const C=catOf(k);return `<h3 class="sec t-${g.k}"><span class="sech">${ic(C.i,22)}${X(C.n)}</span></h3><div class="stack">${C.items.map(itemRow).join('')}</div>`}).join('')).join('')}
</div>`};

/* parts in three grades */
const recWhy=rt=>!hasCar()?'':rt===2?L('سيارتك جديدة وغالباً تحت ضمان الوكالة، والأصلي يحافظ عليه.','Your car is new and likely under dealer warranty, and genuine keeps it valid.'):L(`سيارتك موديل ${car().y}، والمتوسط يعطيك عمر زين بسعر معقول.`,`For a ${car().y} car, mid range gives good life at a fair price.`);
const pn=i=>hasCar()?`${S.part.toUpperCase()}-${brand(car()).k.toUpperCase()}${car().y%100}-${'EMG'[i]}${417+i*36}`:'—';
const curTier=()=>S.tier??recTier();
const partTotal=()=>{const p=PT[S.part];return partPrice(S.part,curTier())+(S.inst?p.inst:0)};
const tierHTML=(p,i,t,rt)=>{const pr=partPrice(S.part,i),mk=r5(pr*1.17);return `<button class="opt tier${i===t?' sel':''}" data-a="tier" data-v="${i}" aria-pressed="${i===t}"><span class="opt-h"><b>${X(TN[i])}</b>${i===rt?`<span class="badge">${L('ننصح فيه','Recommended')}</span>`:''}<span class="pr">${P(pr)}</span></span><span class="mute sm">${X(TD[i])}</span><span class="mkt">${L('متوسط سعر السوق','Market average')} ${P(mk)} · <span class="save">${L('أوفر ','Save ')}${P(mk-pr)}</span></span><span class="spec"><span>${L('العمر التقريبي','Approx. life')}<b>${X(p.life[i])}</b></span><span>${L('الضمان','Warranty')}<b>${X(p.war[i])}</b></span></span><span class="more"><span><span class="boxr">${BOXSVG}<span><span class="mute xs">${L('الماركة','Brand')}</span><b>${X(TB[i])}</b><span class="mute xs">${L('رقم القطعة (مثال)','Part number (sample)')}</span><bdi class="pn">${pn(i)}</bdi></span></span></span></span></button>`};
R.tiers=()=>{const p=PT[S.part],rt=recTier(),t=curTier();
$('#s-tiers').innerHTML=HD(X(p.s))+`<div class="body">
${hasCar()?`<div class="card carline">${ic(p.i,26)}<span><b>${X(p.n)}</b><span class="mute xs">${L('تناسب','Fits')} ${esc(cname())} · <bdi>${esc(cen())}</bdi></span></span><button class="lnk" data-a="go" data-v="garage">${L('غيّر','Change')}</button></div>`:carLine()}
<h3 class="sec">${L('اختر الدرجة','Choose a grade')}</h3>
<div class="stack" id="tiersL">${[0,1,2].map(i=>tierHTML(p,i,t,rt)).join('')}</div>
${hasCar()?'':'<!--'}<p class="why">${ic('spark',18)}<span><b>${L('ليش ننصح بالـ','Why')} ${X(TN[rt])}${L('؟',' is recommended:')}</b> ${recWhy(rt)}</span></p>${hasCar()?'':'-->'}
<h3 class="sec">${L('التركيب','Installation')}</h3>
<div class="seg"><button class="${S.inst?'sel':''}" data-a="inst" data-v="1">${p.shop?L('مع التركيب بالورشة','Fitted at the workshop'):L('مع التركيب عند البيت','Fitted at home')}<br>${p.inst?'+'+P(p.inst):L('مجاناً','Free')}</button><button class="${S.inst?'':'sel'}" data-a="inst" data-v="0">${L('توصيل بس','Delivery only')}<br>${L('بدون تركيب','No fitting')}</button></div>
<p class="mute sm" style="margin-top:10px">${p.shop?L('هذي القطعة تنركّب بالورشة. نرتّب معك السطحة أو توصلها بنفسك، ونصوّر لك العلبة قبل التركيب.','This part is fitted at the workshop. We arrange a pickup or you drive in, and we photograph the box before fitting.'):L('الفني يستلم القطعة من محل قطع موثوق، يصوّر لك العلبة، ويركّبها عند بيتك.','The technician collects the part from a trusted shop, photographs the box, and fits it at your home.')}</p>
</div><div class="foot"><span class="tot"><span class="mute xs">${L('المجموع (تقريبي)','Total (estimate)')}</span><b id="ptot">${P(partTotal())}</b></span><button class="btn" style="flex:1" data-a="bookPart">${L('اختر الموعد','Pick a time')}</button></div>`};

/* wash plan */
R.wash=()=>{const el=$('#s-wash');
 if(S.sub){const pl=PLANS.find(x=>x.k===S.sub.plan)||PLANS[0],C=2*Math.PI*40,f=S.sub.left/pl.c;
 el.innerHTML=HD(L('اشتراك الغسيل','Wash plan'))+`<div class="body"><div class="card subc"><span class="ringw"><svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="40" class="rb"/><circle id="rf" cx="50" cy="50" r="40" class="rf" style="stroke-dasharray:${C};stroke-dashoffset:${C*(1-f)}"/></svg><span class="ringt"><b id="rl">${S.sub.left}/${pl.c}</b><span class="mute xs">${L('باقي','left')}</span></span></span><span class="rt"><b>${X(pl.n)}</b><span class="mute sm">${L('الموعد الأسبوعي','Weekly slot')}: ${esc(X(S.sub.day))} · ${esc(X(S.sub.time))}</span><span class="mute sm">${P(pl.p)} ${L('بالشهر (مثال)','a month (sample)')}</span></span></div>
<div class="stack" style="margin-top:14px"><button class="btn" data-a="useWash">${L('اطلب غسلة الحين','Use a wash now')}</button>${S.sub.id?`<button class="btn ghost" data-a="view" data-v="${esc(S.sub.id)}">${L('حالة الاشتراك','Plan status')}</button>`:''}<button class="lnk" style="justify-self:center" data-a="unsub">${L('شيل الاشتراك من جوالي','Remove plan from this phone')}</button></div></div>`;return}
 el.innerHTML=HD(L('اشتراك الغسيل','Wash plan'))+`<div class="body"><p class="mute" style="margin:2px 0 16px">${L('نجي لين بيتك بنفس اليوم والوقت كل أسبوع، وتقدر تأجّل أي غسلة.','We come to your home on the same day and time each week, and you can skip any wash.')}</p>
<div class="stack">${PLANS.map(p=>`<button class="opt${S.plan===p.k?' sel':''}" data-a="pick" data-v="plan:${p.k}" aria-pressed="${S.plan===p.k}"><span class="opt-h"><b>${X(p.n)}</b>${p.k==='p4'?`<span class="badge">${L('الأكثر طلباً','Most popular')}</span>`:''}<span class="pr">${P(washP(p.p))}</span></span><span class="mute sm">${X(p.d)} · ${L('الغسلة بـ','Each wash ')}${P(Math.round(washP(p.p)/p.c))}</span></button>`).join('')}</div>
<div class="feat">${[['moon',['نجي حتى بعد منتصف الليل','We come even after midnight']],['wash',['غسيل داخلي وخارجي','Inside and outside']],['repeat',['أجّل أو غيّر الموعد بضغطة','Skip or move a wash in one tap']]].map(f=>`<span>${ic(f[0])}${X(f[1])}</span>`).join('')}</div>
</div><div class="foot"><button class="btn" data-a="subscribe">${L('اطلب الاشتراك','Request this plan')}</button></div>`};

/* orders */
R.orders=()=>{const list=S.remote;
$('#s-orders').innerHTML=`${TOP('orders',L('طلباتي','My orders'),`<button class="ib" data-a="refresh" aria-label="${L('حدّث','Refresh')}">${ic('refresh',20)}</button>`)}<div class="body">
${!S.loaded&&S.mine.length?`<div class="empty"><i>${ic('refresh',30)}</i><p class="mute">${L('جاري التحميل…','Loading…')}</p></div>`:list.length?`<div class="stack" style="margin-top:14px">${list.map(o=>{const done=isDone(o);return `<button class="card orow" data-a="view" data-v="${esc(o.id)}"><span class="ri">${ic(o.type==='repair'?'tow':o.type==='part'?'box':o.type==='sub'?'repeat':'wrench')}</span><span class="rt"><b>${esc(X(o.title))}</b><span class="mute sm">#${esc(o.code)} · ${esc(stepT(o))}</span></span><span class="stc ${o.cancelled?'cx':done?'done':'on'}">${o.cancelled?L('ملغي','Cancelled'):done?L('تم','Done'):L('شغّال','Active')}</span></button>`}).join('')}</div>`
:`<div class="empty"><i>${ic('list',30)}</i><b>${L('ما عندك طلبات للحين','No orders yet')}</b><p class="mute sm">${L('أي طلب تسويه يطلع هنا وتتابع حالته.','Any order you make shows here with its status.')}</p><button class="btn" style="max-width:260px" data-a="tab" data-v="home">${L('تصفّح الخدمات','Browse services')}</button></div>`}
${trialLine()}</div>`};

/* garage */
R.garage=()=>{
$('#s-garage').innerHTML=`${TOP('garage',L('مركبتي','My car'))}<div class="body"><p class="mute" style="margin-bottom:16px">${L('احفظ سيارتك، ونطلع لك القطع والسطحة اللي تناسبها بس.','Save your car and we only show the parts and tow truck that fit it.')}</p>
<div class="stack">${S.cars.length?'':`<div class="empty" style="padding:20px 10px"><i>${ic('car',30)}</i><b>${L('ما أضفت مركبتك للحين','No car added yet')}</b><p class="mute sm">${L('أضفها عشان نطلع لك القطع والسطحة اللي تناسبها.','Add it so we show the parts and tow truck that fit.')}</p></div>`}${S.cars.map((c,i)=>{const m=model(c),b=brand(c),tw=TOW.find(x=>x.k===(m.low?'hyd':'flat')),on=i===S.car;return `<div class="card vcar${on?' sel':''}"><button style="display:flex;gap:14px;align-items:center;flex:1" data-a="setCar" data-v="${i}" aria-pressed="${on}"><span class="vi">${ic('car',30)}</span><span class="rt"><b>${esc(X(b.n))} ${esc(X(m.n))} ${c.y}</b><bdi class="en">${esc(b.n[1])} ${esc(m.n[1])}</bdi><span class="pills"><span class="tag2">${ic('tow',14)}${X(tw.n)}</span>${m.low?`<span class="tag">${L('سيارة منخفضة','Low car')}</span>`:''}</span>${c.vin?`<span class="mute xs" dir="ltr" style="text-align:start">VIN ${esc(c.vin)}</span>`:''}${c.plate?`<span class="mute xs">${L('اللوحة','Plate')}: ${esc(c.plate)}</span>`:''}</span></button><button class="del" data-a="editIds" data-v="${i}" aria-label="${L('رقم الهيكل واللوحة','VIN and plate')}">${ic('tag',18)}</button>${on?`<span class="selc">${ic('check',16)}</span><button class="del" data-a="delCar" data-v="${i}" aria-label="${L('احذف','Delete')}">${ic('trash',18)}</button>`:`<button class="del" data-a="delCar" data-v="${i}" aria-label="${L('احذف','Delete')}">${ic('trash',18)}</button>`}</div>`}).join('')}
<button class="addb" data-a="addCar">${ic('plus')}${L('أضف مركبة','Add a car')}</button></div>
<p class="demo">${L(`فيه ${BR.length} ماركة، ولو ما لقيت سيارتك تقدر تكتبها بنفسك.`,`${BR.length} brands are listed, and you can type yours if it is missing.`)}</p></div>`};

/* account */
R.me=()=>{const c=S.contact;
$('#s-me').innerHTML=`${TOP('me',L('حسابي','Account'))}<div class="body">
<div class="card prof"><span class="av">${ic('user',26)}</span><span class="rt"><b>${esc(c.name)||L('ضيف','Guest')}</b><span class="mute sm">${c.phone?`<bdi>${esc(c.phone)}</bdi> · `:''}${esc(c.area)||L('جدة','Jeddah')}</span></span><button class="lnk" data-a="editContact">${L('عدّل','Edit')}</button></div>
<div class="card list">${[['globe',L('اللغة','Language'),L('العربية، اضغط للإنجليزي','English, tap for Arabic'),'lang'],['car',L('مركبتي','My car'),cname(),'go:garage'],['list',L('طلباتي','My orders'),S.remote.length?L(`${S.remote.length} طلب`,`${S.remote.length} orders`):L('ما فيه طلبات','No orders yet'),'tab:orders'],['repeat',L('اشتراك الغسيل','Wash plan'),S.sub?L('مطلوب','Requested'):L('ما فيه اشتراك','No plan yet'),'go:wash'],['shield',L('الشروط','Terms'),L('اقرأ الشروط المبدئية','Read the draft terms'),'terms'],].map(r=>{const [a,v]=r[3].split(':');return `<button class="row" data-a="${a}"${v?` data-v="${v}"`:''}><span class="ri">${ic(r[0])}</span><span class="rt"><b>${r[1]}</b><span class="mute sm">${esc(r[2])}</span></span>${ic('chev',18,'flip')}</button>`}).join('')}</div>
${API.live()?'':`<a class="card row" href="admin.html" style="margin-top:12px;text-decoration:none;color:inherit;padding:12px 14px"><span class="ri">${ic('list')}</span><span class="rt"><b>${L('لوحة التحكم (معاينة)','Admin view (preview)')}</b><span class="mute sm">${L('شوف الطلبات وغيّر حالتها كأنك صاحب التطبيق','See orders and change their status as the owner')}</span></span>${ic('chev',18,'flip')}</a>`}
${trialLine()}</div>`};

/* ---------- navigation ---------- */
const TABS=[['home','home',['الرئيسية','Home']],['orders','list',['طلباتي','Orders']],['garage','car',['مركبتي','My car']],['me','user',['حسابي','Account']]];
let busy=false;
const cur=()=>S.stack[S.stack.length-1];
function buildTabs(){$('#tabs').setAttribute('aria-label',L('التنقل','Navigation'));$('#tabs').innerHTML='<span id="pill"></span>'+TABS.map(t=>`<button data-a="tab" data-v="${t[0]}">${ic(t[1],22)}<span>${X(t[2])}</span>${t[0]==='orders'&&activeOrder()?'<span class="dot"></span>':''}</button>`).join('')}
function tabsUI(){const root=S.stack[0],i=TABS.findIndex(t=>t[0]===root);
 $$('#tabs button').forEach(b=>b.dataset.v===root?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
 const pill=$('#pill');if(pill)pill.style.transform=`translateX(${(ar()?-100:100)*Math.max(0,i)}%)`;
 $('#tabs').classList.toggle('hide',S.stack.length>1)}
function swap(a,b,dir){
 R[b]&&R[b]();const A=$('#s-'+a),B=$('#s-'+b);tabsUI();
 B.classList.add('on');if(dir!==-1)B.scrollTop=0;
 const tidy=()=>$$('.scr.on').forEach(x=>x!==B&&x.classList.remove('on'));
 if(RM.matches||!A||A===B){tidy();return}
 busy=true;const E='cubic-bezier(.22,.8,.24,1)',Dur=dir===0?260:380,far=ar()?'-100%':'100%',near=ar()?'26%':'-26%';let ka,kb;
 if(dir===1){ka=[{transform:`translateX(${far})`},{transform:'none'}];kb=[{transform:'none',opacity:1},{transform:`translateX(${near})`,opacity:.5}];B.style.zIndex=2;A.style.zIndex=1}
 else if(dir===-1){ka=[{transform:`translateX(${near})`,opacity:.5},{transform:'none',opacity:1}];kb=[{transform:'none'},{transform:`translateX(${far})`}];B.style.zIndex=1;A.style.zIndex=2}
 else{ka=[{opacity:0,transform:'translateY(12px) scale(.99)'},{opacity:1,transform:'none'}];kb=[{opacity:1},{opacity:0}];B.style.zIndex=2;A.style.zIndex=1}
 B.animate(ka,{duration:Dur,easing:E});
 const an=A.animate(kb,{duration:Dur,easing:E});
 const end=()=>{A.classList.remove('on');tidy();A.style.zIndex='';B.style.zIndex='';busy=false};
 an.onfinish=end;an.oncancel=end}
function go(n,rep){if(busy)return;if(n===cur()){R[n]&&R[n]();return}const from=cur();const at=S.stack.indexOf(n);if(at>=0&&!rep){S.stack=S.stack.slice(0,at+1);swap(from,n,-1);return}if(rep)S.stack.pop();S.stack.push(n);swap(from,n,1)}
function back(){if(busy||S.stack.length<2)return;const from=S.stack.pop();swap(from,cur(),-1)}
function tab(n){if(busy)return;closeSheet();closeDrawer();closeSearch();const from=cur();if(from===n&&S.stack.length===1){$('#s-'+n).scrollTo({top:0,behavior:RM.matches?'auto':'smooth'});return}S.stack=[n];swap(from,n,0);if(n==='orders')refreshOrders(true)}
function rerender(){S.stack.forEach(n=>{if(n==='home'&&document.activeElement&&document.activeElement.id==='sq')return;R[n]&&R[n]()});buildTabs();tabsUI()}

/* ---------- sheet, drawer, toast ---------- */
const sh=$('#sheet'),pn2=$('#panel'),sb=$('#sbody');
let lastFocus=null;
function openSheet(html){
 if(!sh.hidden&&sh.classList.contains('open')){sb.innerHTML=html;pn2.scrollTop=0;if(!RM.matches)sb.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});return}
 lastFocus=document.activeElement;sb.innerHTML=html;sh.hidden=false;void sh.offsetWidth;sh.classList.add('open');pn2.scrollTop=0;pn2.focus({preventScroll:true})}
function closeSheet(){if(sh.hidden)return;if(SUCC)afterOrder();sh.classList.remove('open');pn2.style.transform='';setTimeout(()=>{if(!sh.classList.contains('open'))sh.hidden=true},420);lastFocus&&lastFocus.focus&&lastFocus.id!=='sq'&&lastFocus.focus({preventScroll:true})}
let y0=null;
pn2.addEventListener('pointerdown',e=>{if(!e.target.closest('.grab'))return;y0=e.clientY;pn2.setPointerCapture(e.pointerId);pn2.style.transition='none'});
pn2.addEventListener('pointermove',e=>{if(y0==null)return;pn2.style.transform=`translateY(${Math.max(0,e.clientY-y0)}px)`});
const endDrag=e=>{if(y0==null)return;const d=e.clientY-y0;y0=null;pn2.style.transition='';if(d>100)closeSheet();else pn2.style.transform=''};
pn2.addEventListener('pointerup',endDrag);pn2.addEventListener('pointercancel',endDrag);
const dw=$('#drawer'),dp=$('#dpanel');let dFocus=null;
function openDrawer(){dFocus=document.activeElement;let n=0;
 const it=(v,i,t,cls='',sm='')=>`<button class="ditem${cls?' '+cls:''}" data-a="dgo" data-v="${v}" style="animation-delay:${50+(n++)*25}ms"><i>${ic(i,20)}</i><span>${t}</span>${sm?`<small>${sm}</small>`:ic('chev',16,'flip')}</button>`;
 dp.setAttribute('aria-label',L('القائمة','Menu'));
 dp.innerHTML=`<div class="dtop"><div class="brand">${LOGO}</div><button class="ib" data-a="dclose" aria-label="${L('سكّر القائمة','Close menu')}">${ic('x',20)}</button></div>
 <button class="dcar" data-a="dgo" data-v="go:garage">${ic('car',26)}<span><span class="mute xs">${hasCar()?L('سيارتك','Your car'):L('ما أضفت سيارتك','No car yet')}</span><b>${esc(cname())}</b>${hasCar()?`<bdi class="en">${esc(cen())}</bdi>`:''}</span>${ic('chev',18,'flip')}</button>
 ${GROUPS.map(g=>`<p class="dlab dg t-${g.k}"><span></span>${X(g.n)}</p>`+(g.k==='fix'?it('repair','tow',L('الصيانة بالسطحة','Repair with pickup'),'main t-fix'):'')+g.cats.map(k=>{const C=catOf(k);return it('cat:'+k,C.i,X(C.n),'tn t-'+g.k)}).join('')+(g.k==='wash'?it('go:wash','repeat',L('اشتراك الغسيل','Wash plan'),'tn t-wash'):'')).join('')}${it('go:allcats','grid',L('كل الخدمات','All services'))}${it('go:join','wrench',L('انضم إلينا','Join us'))}
 <p class="dlab">${L('حسابك','Your account')}</p>${it('tab:orders','list',L('طلباتي','My orders'))}${it('tab:garage','car',L('مركبتي','My car'))}${it('tab:me','user',L('حسابي','Account'))}${it('lang','globe',L('اللغة','Language'),'',L('English','عربي'))}`;
 dw.hidden=false;void dw.offsetWidth;dw.classList.add('open');$$('.menu').forEach(b=>b.setAttribute('aria-expanded','true'));dp.focus({preventScroll:true})}
function closeDrawer(){if(dw.hidden)return;dw.classList.remove('open');$$('.menu').forEach(b=>b.setAttribute('aria-expanded','false'));setTimeout(()=>{if(!dw.classList.contains('open'))dw.hidden=true},430);dFocus&&dFocus.focus&&dFocus.focus({preventScroll:true})}
/* sample sounds, made here with Web Audio (no recordings) */
let AC=null;
function playSnd(t){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){return}
 const a=AC,now=a.currentTime+.02,out=a.createGain();out.gain.value=.5;out.connect(a.destination);
 const noise=(d)=>{const b=a.createBuffer(1,Math.ceil(a.sampleRate*d),a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const s=a.createBufferSource();s.buffer=b;return s};
 const env=(g,t0,att,hold,rel,peak)=>{g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(peak,t0+att);g.gain.setValueAtTime(peak,t0+att+hold);g.gain.exponentialRampToValueAtTime(.0001,t0+att+hold+rel)};
 const tone=(type,f,t0,d,peak,f2)=>{const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t0);if(f2)o.frequency.linearRampToValueAtTime(f2,t0+d);env(g,t0,.02,d*.6,d*.4,peak);o.connect(g).connect(out);o.start(t0);o.stop(t0+d+.05);return o};
 const burst=(t0,d,ftype,f,q,peak)=>{const s=noise(d),fl=a.createBiquadFilter(),g=a.createGain();fl.type=ftype;fl.frequency.value=f;fl.Q.value=q;env(g,t0,.003,d*.2,d*.8,peak);s.connect(fl).connect(g).connect(out);s.start(t0);s.stop(t0+d+.02)};
 const am=(node,t0,d,rate,depth)=>{const l=a.createOscillator(),lg=a.createGain();l.frequency.value=rate;lg.gain.value=depth;l.connect(lg).connect(node.gain);l.start(t0);l.stop(t0+d)};
 if(t==='squeal'){const o=tone('sine',3300,now,1.1,.18,3150),v=a.createOscillator(),vg=a.createGain();v.frequency.value=7;vg.gain.value=40;v.connect(vg).connect(o.frequency);v.start(now);v.stop(now+1.15)}
 else if(t==='grind'){const s=noise(1.2),fl=a.createBiquadFilter(),g=a.createGain();fl.type='bandpass';fl.frequency.value=900;fl.Q.value=3;env(g,now,.05,.8,.35,.9);s.connect(fl).connect(g).connect(out);am(g,now,1.2,28,.5);s.start(now);s.stop(now+1.25)}
 else if(t==='knock'){for(let i=0;i<12;i++)burst(now+i*.11,.04,'bandpass',1800,4,.9)}
 else if(t==='belt'){tone('sawtooth',1700,now,.45,.06,2300);tone('sawtooth',1750,now+.55,.45,.06,2350)}
 else if(t==='clunk'||t==='thud'){const n=t==='thud'?2:3;for(let i=0;i<n;i++){const t0=now+i*.45;tone('sine',t==='thud'?70:110,t0,.25,.6,40);burst(t0,.08,'lowpass',600,1,.7)}}
 else if(t==='whine'){const o=tone('sawtooth',520,now,1.2,.05,680),fl=a.createBiquadFilter();o.disconnect();fl.type='bandpass';fl.frequency.value=700;fl.Q.value=5;const g=a.createGain();env(g,now,.05,.8,.35,.5);o.connect(fl).connect(g).connect(out)}
 else if(t==='hum'){const g=a.createGain();env(g,now,.3,1,.4,.5);[110,220].forEach((f,i)=>{const o=a.createOscillator();o.type='triangle';o.frequency.setValueAtTime(f*.9,now);o.frequency.linearRampToValueAtTime(f*1.15,now+1.6);const og=a.createGain();og.gain.value=i?.3:.7;o.connect(og).connect(g);o.start(now);o.stop(now+1.75)});g.connect(out);am(g,now,1.7,6,.2)}
 else if(t==='rattle'){let x=now;while(x<now+1.2){burst(x,.025,'highpass',1500,1,.5);x+=.03+Math.random()*.05}}
 else if(t==='wobble'){const g=a.createGain();env(g,now,.2,1.1,.3,.6);const o=a.createOscillator();o.type='sine';o.frequency.value=85;o.connect(g);g.connect(out);o.start(now);o.stop(now+1.65);am(g,now,1.6,4,.45)}
}
let tt;function toast(t){const el=$('#toast');el.textContent=t;el.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>el.classList.remove('show'),2600)}

/* ---------- time slots ---------- */
const days=()=>{const o=[L('اليوم','Today'),L('بكرة','Tomorrow')];for(let i=2;i<7;i++){const d=new Date();d.setDate(d.getDate()+i);o.push(d.toLocaleDateString(ar()?'ar':'en',{weekday:'long'}))}return o};
let PEND=null;
/* when: next 7 days with dates, hourly slots; past hours today are hidden */
const dayAt=i=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+i);return d};
const dayName=i=>i===0?L('اليوم','Today'):i===1?L('بكرة','Tomorrow'):dayAt(i).toLocaleDateString(ar()?'ar-u-ca-gregory':'en',{weekday:'long'});
const dayDate=i=>dayAt(i).toLocaleDateString(ar()?'ar-u-nu-latn-ca-gregory':'en',{day:'numeric',month:'short'});
/* a slot is a one-hour window, e.g. 1:00 - 2:00 م, so the provider has an hour to arrive */
const hourLbl=h=>{const a=h%24,b=(h+1)%24,n=x=>x%12||12,m=x=>ar()?(x<12?'ص':'م'):(x<12?'AM':'PM');
 return m(a)===m(b)?`${n(a)}:00 - ${n(b)}:00 ${m(b)}`:`${n(a)}:00 ${m(a)} - ${n(b)}:00 ${m(b)}`};
const HRS={shop:[8,21],home:[8,25]};
const ksaHour=()=>{try{return +new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Riyadh'}).format(new Date())}catch(e){return new Date().getHours()}};
const hoursFor=(d,ctx)=>{const [a,b]=HRS[ctx],nh=ksaHour(),o=[];for(let h=a;h<=b;h++){if(d===0&&h<=nh+1)continue;o.push(h)}return o};
const firstDay=ctx=>hoursFor(0,ctx).length?0:1;
const whenHTML=(act,ctx,day,hour,allowNow,isNow)=>{const hs=day!=null&&!isNow?hoursFor(day,ctx):[];
 return `<div class="hs dayrow">${allowNow?`<button class="chip dchip${isNow?' sel':''}" data-a="${act}" data-v="now" aria-pressed="${!!isNow}"><b>${L('الحين','Now')}</b><small>${L('أقرب وقت','ASAP')}</small></button>`:''}${[0,1,2,3,4,5,6].map(i=>`<button class="chip dchip${!isNow&&day===i?' sel':''}" data-a="${act}" data-v="day:${i}" aria-pressed="${!isNow&&day===i}"><b>${dayName(i)}</b><small>${dayDate(i)}</small></button>`).join('')}</div>
${isNow||day==null?'':hs.length?`<div class="hrs">${hs.map(h=>`<button class="chip hchip${h>=23?' night':''}${hour===h?' sel':''}" data-a="${act}" data-v="hour:${h}" aria-pressed="${hour===h}">${h>=23?ic('moon',14):''}${hourLbl(h)}</button>`).join('')}</div>`:`<p class="mute sm" style="margin-top:8px">${L('ما فيه أوقات باقية اليوم، اختر يوم ثاني.','No times left today, pick another day.')}</p>`}`};
const repWhen=()=>{const r=S.rep;return both(()=>r.wnow?L('الحين (أقرب وقت)','Now (as soon as possible)'):`${dayName(r.wd)} ${dayDate(r.wd)} · ${hourLbl(r.wh)}`)};
function slotSheet(t,s,fn){PEND=fn;S.day=firstDay('home');S.time=null;openSheet(`<h2>${t}</h2><p class="mute">${s}</p>
<h3 class="sec">${L('اليوم والوقت','Day and time')}<span class="mute xs">${L('نجي حتى آخر الليل','Late night works too')}</span></h3>
<div id="sw">${whenHTML('swhen','home',S.day,S.time,false,false)}</div>
<button class="btn" id="slotok" data-a="slotOk" disabled style="margin-top:22px">${L('كمّل','Continue')}</button>`)}
const slotPair=()=>both(()=>`${dayName(S.day)} ${dayDate(S.day)} · ${hourLbl(S.time)}`);

/* ---------- checkout: the only place details are collected ---------- */
let CO=null;
const TERMS=()=>`<ol>
<li>${L('الأسعار المعروضة تقريبية وأمثلة، والسعر النهائي يتأكد معك قبل أي شغل.','Prices shown are rough samples. The final price is confirmed with you before any work.')}</li>
<li>${L('ما فيه دفع داخل التطبيق.','There is no in-app payment.')}</li>
<li>${L('نحفظ اسمك وجوالك وحيّك وتفاصيل السيارة والطلب بس، عشان نخدمك فيه.','We keep only your name, phone, area and the car and order details, to handle your order.')}</li>
<li>${L('تقدر تطلب حذف بياناتك في أي وقت من صاحب التطبيق.','You can ask the app owner to delete your data at any time.')}</li></ol>`;
function coHTML(){const c=S.contact,s=CO;const known=AREAS.some(a=>a[0]===c.area||a[1]===c.area);
 return `<h2>${L('آخر خطوة: بياناتك','Last step: your details')}</h2>
<div class="sum"><b>${esc(X(s.title))}</b>${s.summary.map(l=>`<span class="mute sm">${esc(l)}</span>`).join('')}${s.estimate?`<span class="sm">${L('التقدير','Estimate')}: <b>${P(s.estimate)}</b> <span class="samp">${L('(مثال)','(sample)')}</span></span>`:''}</div>
<label class="lbl" for="co-n">${L('الاسم','Name')}</label><input id="co-n" class="field" autocomplete="name" maxlength="60" value="${esc(c.name)}">
<p class="err" id="e-name" hidden>${L('اكتب اسمك','Please enter your name')}</p>
<label class="lbl" for="co-p">${L('رقم الجوال','Mobile number')}</label><input id="co-p" class="field" type="tel" inputmode="tel" autocomplete="tel" placeholder="05xxxxxxxx" maxlength="16" dir="ltr" style="text-align:${ar()?'right':'left'}" value="${esc(c.phone)}">
<p class="err" id="e-phone" hidden>${L('اكتب رقم سعودي يبدأ بـ 05 (10 أرقام)','Enter a Saudi number starting with 05 (10 digits)')}</p>
<label class="lbl" for="co-a">${L('الحي (جدة)','District (Jeddah)')}</label><select id="co-a" class="field"><option value="">${L('اختر الحي','Choose a district')}</option>${AREAS.map(a=>`<option value="${esc(a[0])}"${c.area===a[0]||c.area===a[1]?' selected':''}>${X(a)}</option>`).join('')}<option value="__other"${c.area&&!known?' selected':''}>${L('حي ثاني','Another district')}</option></select>
<input id="co-ao" class="field" maxlength="60" placeholder="${L('اكتب اسم الحي','Type the district')}" style="margin-top:8px" value="${c.area&&!known?esc(c.area):''}" ${c.area&&!known?'':'hidden'}>
<p class="err" id="e-area" hidden>${L('اختر الحي','Choose your district')}</p>
<label class="lbl" for="co-ad">${L('وصف العنوان (اختياري)','Address details (optional)')}</label><input id="co-ad" class="field" maxlength="200" placeholder="${L('مثلاً: شارع، أقرب معلم','e.g. street, nearest landmark')}" value="${esc(c.address)}">
<label class="chk plain" style="margin-top:16px"><input type="checkbox" id="co-t"><span>${L('قرأت الشروط وأوافق عليها','I have read and agree to the terms')} <button class="lnk" style="min-height:0;padding:0" data-a="coTerms">${L('(اقرأها)','(read them)')}</button></span></label>
<div class="pol" id="co-pol" hidden>${TERMS()}</div>
<p class="err" id="e-terms" hidden>${L('لازم توافق على الشروط','Please agree to the terms')}</p>
<button class="btn" id="co-go" data-a="coSubmit" style="margin-top:16px">${L('أرسل الطلب','Send order')}</button>`}
function checkout(spec){CO=spec;openSheet(coHTML());const a=$('#co-a');a&&a.addEventListener('change',()=>{$('#co-ao').hidden=a.value!=='__other'})}
function readCO(){const area=$('#co-a').value==='__other'?$('#co-ao').value.trim():$('#co-a').value;
 return {name:$('#co-n').value.trim(),phone:$('#co-p').value.trim(),area,address:$('#co-ad').value.trim()}}
function showErr(fields){['name','phone','area','terms'].forEach(f=>{const e=$('#e-'+f);if(e)e.hidden=!fields.includes(f)});
 $('#co-n').classList.toggle('bad',fields.includes('name'));$('#co-p').classList.toggle('bad',fields.includes('phone'));$('#co-a').classList.toggle('bad',fields.includes('area'))}
async function submitCO(){const c=readCO(),terms=$('#co-t').checked,f=[];
 if(c.name.length<2)f.push('name');
 const ph=c.phone.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-()+]/g,'').replace(/^00966|^966/,'0').replace(/^5(\d{8})$/,'05$1');
 if(!/^05\d{8}$/.test(ph))f.push('phone');if(c.area.length<2)f.push('area');if(!terms)f.push('terms');
 showErr(f);if(f.length){const first=$('.err:not([hidden])');first&&first.scrollIntoView({block:'center',behavior:RM.matches?'auto':'smooth'});return}
 c.phone=ph;S.contact=c;save();
 const btn=$('#co-go');btn.classList.add('busy');btn.textContent=L('جاري الإرسال…','Sending…');
 try{
  const files=CO.files||[];
  const r=await API.create({type:CO.type,title:CO.title,details:CO.details,estimate:CO.estimate||null,towAck:!!CO.towAck,terms:true,contact:c,...(CO.quote?{quote:CO.quote}:{})});
  S.mine.unshift({id:r.order.id,token:r.token});S.mine=S.mine.slice(0,50);S.remote.unshift(r.order);S.loaded=true;save();
  if(files.length){let bad=0;for(const [i,x] of files.entries()){btn.textContent=L(`جاري رفع الصور والفيديو ${i+1} من ${files.length}…`,`Uploading ${i+1} of ${files.length}…`);
    try{const m=await API.orderFile(r.order.id,r.token,x.f,p=>{btn.textContent=L(`جاري رفع ${i+1} من ${files.length}: ${Math.round(p*100)}٪`,`Uploading ${i+1} of ${files.length}: ${Math.round(p*100)}%`)});r.order.media=[...(r.order.media||[]),m.media]}catch{bad++}
    URL.revokeObjectURL(x.u)}
   if(bad)setTimeout(()=>toast(L(`طلبك وصل، بس ما انرفع ${bad} من الملفات`,`Your order is in, but ${bad} file(s) did not upload`)),900)}
  const after=CO.after;CO=null;after&&after(r.order);
  success(L('وصلنا طلبك','We got your order'),[`${L('رقم الطلب','Order number')}:`],r.order);
 }catch(e){btn.classList.remove('busy');btn.textContent=L('أرسل الطلب','Send order');
  if(e.status===400&&e.fields&&e.fields.length){showErr(e.fields);return}
  toast(e.status===429?L('طلبات كثيرة، جرّب بعد دقيقة','Too many requests, try again in a minute'):L('ما قدرنا نرسل الطلب، تأكد من النت وجرّب مرة ثانية','Could not send, check your connection and try again'))}}
let STAY=false,RATE=0;
function success(t,lines,o,stay){STAY=!!stay;openSheet(`<div class="okw"><svg class="okc" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="M15 27l7 7 15-15"/></svg><h2>${t}</h2>${lines.map(l=>`<p class="mute">${l}</p>`).join('')}${o?`<p class="code">#${esc(o.code)}</p><p class="mute sm">${esc(X(o.title))}</p><p class="mute sm">${L('تتابع حالته من «طلباتي»، وبنتواصل معك على جوالك.','Follow it in “My orders”. We will contact you on your phone.')}</p>`:''}<button class="btn" data-a="okDone" style="margin-top:10px">${o?L('شوف طلبي','See my order'):L('تمام','Done')}</button></div>`);SUCC=o}
let SUCC=null;
/* once an order is sent, leave the order form for good: go to the order's page, and back from there lands on the home page, not the form */
function afterOrder(){const o=SUCC;SUCC=null;if(STAY||!o)return;setTimeout(()=>{S.view=o.id;const from=cur();S.stack=['home'];swap(from,'home',0);setTimeout(()=>go('track'),300)},280)}

/* ---------- where is the problem? guided check for people who don't know cars ---------- */
let DG=null;
const DZ=ZONES.filter(z=>z.k!=='idk');
const zN=k=>X((ZONES.find(z=>z.k===k)||{n:['','']}).n);
const dzCard=()=>`<section class="card dz"><div class="dzh"><i>${ic('search',20)}</i><span><b>${TX('dz','حدد مكان المشكلة في المركبة','Where is the problem on your car?')}</b><span class="mute xs">${L('اختر من وين تحس بالمشكلة، ونساعدك تعرف وش فيها','Pick where you notice it, and we help you find out what it is')}</span></span></div><div class="zseg" role="group">${ZONES.map(z=>`<button data-a="dz" data-v="${z.k}">${X(z.n)}</button>`).join('')}</div><button class="lnk dhelp" data-a="quoteGo">${ic('cam',16)}${L('ما لقيت مشكلتي؟ صوّرها واطلب تسعيرة','Cannot find your problem? Film it and ask for a price')}</button></section>`;

/* ---------- emergency: «واقف بالطريق؟» big buttons, then a short second choice with price and arrival time ---------- */
const hLbl=h=>{const x=((h%24)+24)%24,n=x%12||12;return ar()?`${n} ${x<12?'ص':'م'}`:`${n} ${x<12?'AM':'PM'}`};
const emgOpen=()=>{const [a,b]=EMGH,h=ksaHour();if(a===b)return true;return a<b?h>=a&&h<b:h>=a||h<b};
const emgHrs=()=>EMGH[0]===EMGH[1]?L('طول اليوم','All day'):L(`من ${hLbl(EMGH[0])} لين ${hLbl(EMGH[1])}`,`${hLbl(EMGH[0])} to ${hLbl(EMGH[1])}`);
const emgOpts=e=>e.o.map(([k,n])=>{const it=resolve(k);if(!it)return null;return {k,it,n:n||itemName(it),p:itemFrom(it),t:EMGT[k]}}).filter(Boolean);
const emgTiles=()=>EMG.map(e=>({...e,opts:emgOpts(e)})).filter(e=>e.opts.length);
const emgMin=l=>{const ps=l.map(x=>x.p).filter(x=>x>0),ts=l.map(x=>x.t).filter(x=>x>0);return {p:ps.length?Math.min(...ps):null,t:ts.length?Math.min(...ts):null}};
const minsTxt=t=>t===90?L('ساعة ونص','1.5 h'):t>=60&&t%60===0?L(t===60?'ساعة':t===120?'ساعتين':`${t/60} ساعات`,`${t/60} h`):L(`${t} دقيقة`,`${t} min`);
const emgCard=()=>{if(EMGOFF)return '';const l=emgTiles();if(!l.length)return '';const on=emgOpen();
 const x=!!S.emgx;return `<section class="card emg${on?'':' shut'}${x?' open':''}" id="emg"><button class="emgh" data-a="emgT" aria-expanded="${x}" aria-controls="emgbody"><span class="emgdot"></span><span class="emgtx"><b>${TX('emg','واقف بالطريق؟ نضبطك الحين','Stuck on the road? We sort you out now')}</b><small>${on?TX('emgs','اختر وش صار، وتشوف السعر ووقت الوصول قبل تطلب','Pick what happened, see the price and arrival time before you order'):L(`مقفلين الحين، نستقبل الطوارئ ${emgHrs()}. تقدر تحجز أقرب وقت.`,`Closed now, emergencies ${emgHrs()}. You can book the next slot.`)}</small></span>${ic('chev',20,'emgch')}</button>
 <div class="emgbody" id="emgbody"><div class="emgin"><div class="emgg">${l.map(e=>{const m=emgMin(e.opts);return `<button class="emgb" data-a="emg" data-v="${e.k}"><i>${ic(e.i,26)}</i><b>${X(e.n)}</b><small>${m.p?L('من ','From ')+P(m.p):L('السعر بعد الفحص','Priced after check')}</small>${on&&m.t?`<small class="emgt">${L('يوصلك خلال ','In ')}${minsTxt(m.t)}</small>`:''}</button>`}).join('')}</div>
 ${on?`<p class="mute xs emgf">${ic('moon',13)}${L(`نستقبل الطوارئ ${emgHrs()}`,`Emergencies ${emgHrs()}`)}</p>`:''}</div></div></section>`};
function emgSheet(k){const e=emgTiles().find(x=>x.k===k);if(!e)return;const on=emgOpen();
 openSheet(`<h2>${X(e.n)}</h2><p class="mute">${e.opts.length>1?L('وش تحتاج بالضبط؟','What do you need exactly?'):L('هذا السعر ووقت الوصول المتوقع','Price and expected arrival time')}</p>
 <div class="stack" style="margin-top:12px">${e.opts.map((o,i)=>`<button class="opt emgo" data-a="emgGo" data-v="${k}:${i}"><span class="opt-h"><b>${X(o.n)}</b><span class="pr2">${o.p?P(o.p):L('بعد الفحص','After check')}</span></span><span class="mute sm">${on&&o.t?`${ic('repeat',14)} ${L('يوصلك خلال','Arrives within')} ${minsTxt(o.t)} ${L('تقريباً','approx.')}`:esc(X(itemDesc(o.it)))}</span></button>`).join('')}</div>
 ${on?'':`<p class="note" style="margin-top:12px">${L(`مقفلين الحين، نستقبل الطوارئ ${emgHrs()}. اختر الخدمة وتحجز أقرب موعد.`,`Closed now, emergencies ${emgHrs()}. Pick a service to book the next slot.`)}</p>`}`)}
function emgGo(v){const [k,i]=v.split(':'),e=emgTiles().find(x=>x.k===k),o=e&&e.opts[+i];if(!o)return;const it=o.it;
 if(it.mode==='tow'&&emgOpen()){closeSheet();S.pre=it;S.rep=newRep();S.rep.emg=true;S.rep.wnow=true;S.rep.wd=null;go('repair');return}
 if(it.part||it.mode!=='home'||!emgOpen()){closeSheet();setTimeout(()=>openItem(it.k),it.part||it.mode!=='home'?0:260);return}
 const nm=o.n,now=both(()=>L('الحين (طوارئ)','Now (emergency)'));
 S.prov=null;needCar(()=>pickProv(it,()=>checkout({type:'service',title:it.n,estimate:(S.prov?S.prov.price:itemFrom(it))||null,summary:[cname()].concat(nm!==it.n?[X(nm)]:[],S.prov?[S.prov.name]:[],[X(now)]),details:{...carDetails(),...(S.prov?{provider:[S.prov.name,S.prov.name],pid:[S.prov.id,S.prov.id]}:{}),service:it.n,...(nm!==it.n?{need:nm}:{}),when:now}})))}
const dCands=()=>{const g=DG;let l=DIAG.filter(d=>!d.off&&d.s===g.s&&d.z.includes(g.z)&&(!g.w||!d.w||d.w.includes(g.w)));if(!l.length&&g.w)l=DIAG.filter(d=>!d.off&&d.s===g.s&&d.z.includes(g.z));return l};
/* dashboard warning lights, drawn here: red = stop soon, amber = check soon */
const LR='#E8705F',LA='#F2A33A',LG='#86D3A6',LB='#86BEEB';
const LCOL=[{c:LR,n:['أحمر','Red']},{c:LA,n:['أصفر أو برتقالي','Yellow or amber']},{c:LG,n:['أخضر','Green']},{c:LB,n:['أزرق','Blue']}];
const LI={engine:[LA,I.engine],oil:[LR,I.oil],bat:[LR,I.bat],
 temp:[LR,'<path d="M10.2 11.6V4.2a1.8 1.8 0 0 1 3.6 0v7.4a3.3 3.3 0 1 1-3.6 0z"/><path d="M12 7.5v6"/><path d="M15.5 5.5h2.5M15.5 8.5h2.5"/><path d="M3 20.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0"/>'],
 brake:[LR,'<circle cx="12" cy="12" r="5.5"/><path d="M12 9v3.5M12 14.9v.1"/><path d="M5.2 6.5a8.5 8.5 0 0 0 0 11M18.8 6.5a8.5 8.5 0 0 1 0 11"/>'],
 abs:[LA,'<circle cx="12" cy="12" r="5.8"/><path d="M5 6.5a8.5 8.5 0 0 0 0 11M19 6.5a8.5 8.5 0 0 1 0 11"/><text x="12" y="13.9" text-anchor="middle" font-size="5.2" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">ABS</text>'],
 airbag:[LR,'<circle cx="7.5" cy="4.5" r="2"/><path d="M7.5 8.5v5.5l4.5 2.5V21M7.5 14H4.5M7.5 10.5l3 1.5"/><circle cx="17" cy="11.5" r="3.8"/>'],
 steer:[LA,'<circle cx="10" cy="12" r="6.5"/><circle cx="10" cy="12" r="1.8"/><path d="M3.8 10.5h4.4M11.8 10.5h4.4M10 13.8v4.7"/><path d="M20.5 7.5v5M20.5 15.6v.1"/>'],
 esc:[LA,'<path d="M5 12l1.5-3.5A1.5 1.5 0 0 1 7.9 7.5h8.2a1.5 1.5 0 0 1 1.4 1L19 12v2.5H5z"/><path d="M7 21c1-1.4 1-2.6 0-4M12 21c1-1.4 1-2.6 0-4M17 21c1-1.4 1-2.6 0-4"/>'],
 fuel:[LA,I.fuel],
 glow:[LA,'<path d="M3 8h3M18 8h3"/><path d="M6 8c0 6 1.5 8 3 8s1.5-4 3-4 1.5 4 3 4 3-2 3-8"/>'],
 trans:[LA,'<circle cx="9.5" cy="12" r="4.8"/><circle cx="9.5" cy="12" r="1.7"/><path d="M9.5 4.8v2.4M9.5 16.8v2.4M2.3 12h2.4M14.3 12h2.4"/><path d="M19 10V5a1.2 1.2 0 0 1 2.4 0v5a2.2 2.2 0 1 1-2.4 0z"/>'],
 pads:[LA,'<circle cx="12" cy="12" r="5.5"/><path d="M5.2 6.5a8.5 8.5 0 0 0 0 11M18.8 6.5a8.5 8.5 0 0 1 0 11" stroke-dasharray="2.2 2.2"/>'],
 master:[LA,I.alert],service:[LA,I.wrench],washer:[LA,'<path d="M3 19.5a13 13 0 0 1 18 0"/><path d="M12 19.5V13"/><path d="M12 12c-1-2.5-3.5-4-6-4M12 12c1-2.5 3.5-4 6-4M12 11.5V5" stroke-dasharray="1.2 1.6"/>'],bulb:[LA,'<path d="M12 13.5c.2-.9.6-1.5 1.3-2.2A5.2 5.2 0 1 0 4 7c0 .9.2 1.9 1.3 3 .6.6 1.1 1.3 1.3 2.2"/><path d="M6.8 16.5h5M7.6 19.5h3.4"/><path d="M19 5v8M19 16.5v.1"/>'],key:[LA,I.key],
 coolant:[LA,'<path d="M12 3v8.5"/><path d="M9 11.5a3 3 0 1 0 6 0"/><path d="M15 5h2M15 8h2"/><path d="M3 18.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0M3 21.5c1.5-1.2 3-1.2 4.5 0s3 1.2 4.5 0 3-1.2 4.5 0 3 1.2 4.5 0"/>'],
 security:[LR,'<path d="M3 15v-3l1.6-3.6A1.6 1.6 0 0 1 6 7.5h8"/><path d="M2.5 15h12"/><rect x="15" y="12" width="7" height="6" rx="1"/><path d="M16.5 12v-2a2 2 0 0 1 4 0v2"/>'],
 epc:[LA,'<rect x="2.5" y="7" width="19" height="10" rx="2"/><text x="12" y="14.2" text-anchor="middle" font-size="6" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">EPC</text>'],
 dpf:[LA,'<rect x="4" y="7" width="16" height="10" rx="2"/><path d="M2 12h2M20 12h2"/><circle cx="8.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="12" cy="13.5" r=".8" fill="currentColor"/><circle cx="15.5" cy="10.5" r=".8" fill="currentColor"/><circle cx="9.5" cy="14" r=".8" fill="currentColor"/><circle cx="14.5" cy="14" r=".8" fill="currentColor"/>'],
 adblue:[LA,'<path d="M12 3s5 5.5 5 9.5a5 5 0 0 1-10 0C7 8.5 12 3 12 3z"/><text x="12" y="15" text-anchor="middle" font-size="4.6" font-weight="700" fill="currentColor" stroke="none" font-family="system-ui,sans-serif">AD</text>'],
 lane:[LA,'<path d="M4 21L8 3M20 21L16 3"/><path d="M9.5 15.5v-3l1.2-2.5h2.6l1.2 2.5v3z"/>'],
 belt:[LR,'<circle cx="12" cy="4.5" r="2"/><path d="M8 21v-6l-1-5a2 2 0 0 1 2-2.3h6a2 2 0 0 1 2 2.3l-1 5v6"/><path d="M9 8l6 9"/>'],
 door:[LR,'<path d="M8 4h8l1.5 4v10a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2V8z"/><path d="M6.5 11L3 14.5M17.5 11l3.5 3.5"/>'],
 high:[LB,'<path d="M10 6c-3.5 0-5 2.7-5 6s1.5 6 5 6c1.5 0 2-1 2-6s-.5-6-2-6z"/><path d="M15 7.5h6M15 10.5h6M15 13.5h6M15 16.5h6"/>'],
 fog:[LG,'<path d="M10 6c-3.5 0-5 2.7-5 6s1.5 6 5 6c1.5 0 2-1 2-6s-.5-6-2-6z"/><path d="M14 8l6-1.5M14 12h6M14 16l6 1.5"/><path d="M17 5.5c-.8 2.2.8 4.3 0 6.5s.8 4.3 0 6.5"/>'],
 cruise:[LG,'<path d="M4.5 17a8 8 0 1 1 15 0"/><path d="M12 13.5l3.5-4"/><circle cx="12" cy="13.5" r="1" fill="currentColor"/>'],
 eco:[LG,'<path d="M5 19C5 10 11 5 20 5c0 9-5 14-13 14"/><path d="M5 19l8-8"/>'],
 tpms:[LA,'<path d="M6.5 5.5c-2 2.3-2.4 7-.6 10.7L6.5 18h11l.6-1.8c1.8-3.7 1.4-8.4-.6-10.7"/><path d="M6.5 20.6h2M10.7 20.6h2.6M15.5 20.6h2"/><path d="M12 8v5M12 15.4v.1"/>']};
const liIc=(k,s=26)=>{const x=LI[k];return x?`<span class="dli" style="color:${x[0]}"><svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${x[1]}</svg></span>`:''};
const dOpt=(a,v,i,t,sel)=>`<button class="dopt${sel?' sel':''}" data-a="${a}" data-v="${v}"><i>${ic(i,22)}</i><b>${t}</b></button>`;
function diagHTML(){const g=DG,sym=g.s&&DSYM.find(x=>x.k===g.s),wh=g.w&&DWHEN.find(x=>x.k===g.w);
 const crumbs=[zN(g.z),sym&&X(sym.n),wh&&X(wh.n)].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('');
 const top=`<h2>${L('خلنا نعرف وش فيها','Let us find out what it is')}</h2><p class="dcr">${crumbs}<button class="lnk" data-a="dBack">${L('رجوع','Back')}</button></p>`;
 if(g.pick!=null){const d=dCands()[g.pick];return top+dResult(d)}
 if(g.none)return top+dResult(null);
 if(!g.s)return top+`<h3 class="sec">${L('وش تلاحظ؟','What do you notice?')}</h3><div class="dgrid">${DSYM.map(x=>dOpt('dS',x.k,x.i,X(x.n))).join('')}</div>`;
 if(g.s==='sound'&&!g.w)return top+`<h3 class="sec">${L('متى يطلع الصوت؟','When do you hear it?')}</h3><div class="dgrid">${DWHEN.map(x=>dOpt('dW',x.k,x.i,X(x.n))).join('')}</div>`;
 const l=dCands(),snd=g.s==='sound';
 return top+`<h3 class="sec">${snd?L('أي صوت يشبه صوت سيارتك؟','Which sound is closest to yours?'):g.s==='light'?L('أي لمبة طالعة عندك؟','Which light is on?'):L('وش أقرب شي للي تلاحظه؟','Which is closest to what you notice?')}</h3>${snd?`<p class="mute xs zhint">${ic('vol',14)} ${L('اضغط السماعة تسمع صوت تقريبي، وبعدين اختر','Tap the speaker to hear a rough example, then pick')}</p>`:''}
${g.s==='light'?`${(()=>{const b=(d,i)=>`<button class="dopt dlo" data-a="dP" data-v="${i}">${liIc(d.li,24)}<b>${X(d.n)}</b>${d.warn?`<span class="dw">${ic('alert',14)}</span>`:''}</button>`,ix=l.map((d,i)=>[d,i]),col=k=>(LI[k]||[])[0];
 const cols=LCOL.filter(c=>ix.some(x=>x[0].more&&col(x[0].li)===c.c)),ex=DG.col?ix.filter(x=>x[0].more&&col(x[0].li)===DG.col):[];
 return `<p class="mute xs" style="margin:-4px 0 8px">${L('لونها وش؟ اختر اللون ويطلع لك كل لمباته','What colour is it? Pick a colour to see all its lights')}</p><div class="lcols">${cols.map(c=>`<button class="lcol${DG.col===c.c?' sel':''}" data-a="dCol" data-v="${c.c}" aria-pressed="${DG.col===c.c}"><i style="background:${c.c}"></i>${X(c.n)}</button>`).join('')}</div>${ex.length?`<div class="dgrid dlg" style="margin-top:10px">${ex.map(x=>b(...x)).join('')}</div>`:''}<h3 class="sec">${L('الأشهر','Most common')}</h3><div class="dgrid dlg">${ix.filter(x=>!x[0].more).map(x=>b(...x)).join('')}</div>`})()}<div class="stack" style="margin-top:8px"><button class="dc dcn" data-a="dNone">${L('لمبة ثانية، أو ما أدري','Another light, or not sure')}</button></div>`:`<div class="stack">${l.map((d,i)=>`<div class="dc"><button class="dcl" data-a="dP" data-v="${i}">${d.li?liIc(d.li):''}${X(d.n)}${d.warn?`<span class="dw">${ic('alert',14)}</span>`:''}</button>${snd&&d.snd?`<button class="pcs" data-a="snd" data-v="${d.snd}" aria-label="${L('اسمع الصوت','Hear the sound')}">${ic('vol',18)}</button>`:''}</div>`).join('')}
<button class="dc dcn" data-a="dNone">${L('ولا شي منها، أو ما أدري','None of these, or not sure')}</button></div>`}`}
function dResult(d){const insp=`<p class="mute sm">${L(`نفحصها لك بالورشة بسعر ثابت ${P(INSPECT)}، والسعر النهائي يوصلك قبل لا يبدأ أي شغل.`,`We inspect it at the workshop for a fixed ${P(INSPECT)}, and you get the final price before any work starts.`)}</p>`;
 const body=d?`<div class="dres"><p class="k">${d.ok?L('غالباً طبيعي','Probably normal'):L('غالباً السبب','Most likely')}</p><h3>${d.li?liIc(d.li,30):''}${X(d.c)}</h3><p class="mute sm">${L('الخدمة المناسبة','Suggested service')}: <b>${X(d.v)}</b></p>${d.r&&d.r[1]?`<p class="mute sm">${L(`التصليح غالباً بين ${P(d.r[0])} و ${P(d.r[1])} (تقدير).`,`Repairs usually cost ${P(d.r[0])} to ${P(d.r[1])} (estimate).`)}</p>`:''}</div>${d.warn?`<p class="note warn">${ic('alert',18)}<span>${L('الأفضل لا تسوق السيارة، خل السطحة تشيلها للورشة.','Better not to drive it. Let the tow truck take it to the workshop.')}</span></p>`:''}`
 :`<div class="dres"><p class="k">${L('ولا يهمك','No problem')}</p><h3>${L('نفحصها لك ونقولك وش فيها','We check it and tell you what it is')}</h3></div>`;
 return body+insp+`<p class="demo" style="margin:4px 0 12px">${L('هذا تخمين مبدئي يساعدك، والفحص هو اللي يأكد.','This is a first guess to help you. The inspection confirms it.')}</p><button class="btn" data-a="dGo">${ic('tow',22)}${L('كمّل طلب الصيانة','Continue to the repair order')}</button>${d?'':`<button class="btn ghost" data-a="quoteGo" data-v="diag" style="margin-top:8px">${ic('cam',20)}${L('ما لقيت مشكلتي؟ صوّرها واطلب تسعيرة','Cannot find your problem? Film it and ask for a price')}</button>`}`}
function diagOpen(z){DG={z,s:null,w:null,pick:null,none:false,col:null};openSheet(diagHTML())}
const diagShow=()=>openSheet(diagHTML());
function diagGo(){const g=DG,l=g.pick!=null?dCands():[],d=g.pick!=null?l[g.pick]:null;const keep=cur()==='repair'&&S.rep&&!S.pre;
 if(!keep){S.pre=null;S.rep=newRep()}const r=S.rep;r.zone=g.z;r.issues=d&&d.zi!=null&&g.z!=='idk'?[d.zi]:[];
 const sym=g.s&&DSYM.find(x=>x.k===g.s),wh=g.w&&DWHEN.find(x=>x.k===g.w);
 r.note=[sym&&X(sym.n),wh&&X(wh.n),d&&X(d.n)].filter(Boolean).join(L('، ',', ')).slice(0,300);
 closeSheet();if(keep)R.repair();else go('repair')}

/* ---------- add a car ---------- */
// Model year: one button showing the chosen year (2026 by default); tapping it opens the years in a list.
const yearPick=a=>{if(!a.y)a.y=YEARS[0];return `<h3 class="sec">${L('سنة الصنع','Model year')}</h3><div class="yp"><button type="button" class="ypb" data-a="aYo" aria-expanded="false" aria-controls="ypl"><span id="ypv">${a.y}</span>${ic('chev',18,'dn')}</button><div class="ypl" id="ypl" role="listbox" aria-label="${L('سنة الصنع','Model year')}" hidden>${YEARS.map(y=>`<button type="button" class="ypo${a.y===y?' sel':''}" role="option" aria-selected="${a.y===y}" data-a="aY" data-v="${y}">${y}</button>`).join('')}</div></div>`};
const addHTML=()=>{const a=S.add,b=a.b&&BR.find(x=>x.k===a.b);
 if(a.custom!=null)return `<h2>${L('أضف سيارتك بنفسك','Add your car yourself')}</h2>
<label class="lbl" for="cb">${L('الماركة','Brand')}</label><input id="cb" class="field" maxlength="30" value="${esc(a.custom)}">
<label class="lbl" for="cm">${L('النوع','Model')}</label><input id="cm" class="field" maxlength="30" value="${esc(a.cm)}" placeholder="${L('مثلاً: 300','e.g. 300')}">
${yearPick(a)}
${idFields(a.vin,a.plate)}<button class="btn" data-a="aSave" style="margin-top:22px">${L('احفظ المركبة','Save car')}</button><button class="btn ghost" data-a="aBackList" style="margin-top:8px">${L('رجوع لقائمة الماركات','Back to brand list')}</button>`;
 return `<h2>${L('أضف مركبتك','Add your car')}</h2><p class="mute sm">${L(`${BR.length} ماركة، اكتب الماركة بالعربي أو بالإنجليزي`,`${BR.length} brands, type in Arabic or English`)}</p>
<div class="srch">${ic('search',18)}<input id="bq" class="field" placeholder="${L('مثلاً: تويوتا أو Toyota','e.g. Toyota or تويوتا')}" aria-label="${L('ابحث عن الماركة','Search brand')}" value="${esc(a.q)}" autocomplete="off"></div>
<div class="brands">${BR.map(x=>`<button class="bb${a.b===x.k?' sel':''}" data-a="aB" data-v="${x.k}" data-s="${esc(norm(x.n.join(' ')+' '+(x.al||'')))}"><b>${x.n[0]}</b><bdi>${x.n[1]}</bdi></button>`).join('')}</div>
<div id="nob" hidden style="margin-top:8px"><p class="mute sm">${L('ما لقينا الماركة.','No match.')}</p><button class="addb" data-a="aCustom" style="margin-top:8px;min-height:52px">${ic('plus')}<span id="nobt"></span></button></div>
${b?`<h3 class="sec">${L('النوع','Model')}</h3><div class="chips">${b.m.map((m,i)=>`<button class="chip${a.m===i?' sel':''}" data-a="aM" data-v="${i}">${m.n[0]} <bdi class="en">${m.n[1]}</bdi></button>`).join('')}<button class="chip" data-a="aCustom">${L('نوع ثاني','Other model')}</button></div>`:''}
${b&&a.m!=null?`${yearPick(a)}`:''}
${b&&a.m!=null?idFields(a.vin,a.plate):''}<button class="btn" data-a="aSave" style="margin-top:22px"${b&&a.m!=null&&a.y?'':' disabled'}>${L('احفظ المركبة','Save car')}</button>`};
function filterBrands(){const q=norm(S.add.q);let any=false;$$('.bb').forEach(b=>{const show=!q||b.dataset.s.split(' ').some(t=>t.startsWith(q)||stripAl(t).startsWith(q))||b.dataset.s.includes(q);b.hidden=!show;any=any||show});const n=$('#nob');if(n){n.hidden=any||!q;const t=$('#nobt');if(t)t.textContent=L(`أضف «${S.add.q.trim()}» بنفسك`,`Add “${S.add.q.trim()}” yourself`)}}
function addRender(){const keep=$('#bq')&&document.activeElement===$('#bq');sb.innerHTML=addHTML();filterBrands();if(keep){const q=$('#bq');q.focus();q.setSelectionRange(q.value.length,q.value.length)}}
const resetCarChoice=()=>{if(S.rep){S.rep.tow=null;S.rep.ack=false}S.tier=null};

/* ---------- items ---------- */
const cleanVin=v=>String(v||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\s|-/g,'').toUpperCase();
const vinOk=v=>!v||/^[A-HJ-NPR-Z0-9]{17}$/.test(v);
const idFields=(vin,plate)=>`<h3 class="sec">${L('بيانات إضافية (اختياري)','Extra details (optional)')}</h3>
<label class="lbl" for="cv">${L('رقم الهيكل (VIN)','Chassis number (VIN)')}</label><input id="cv" class="field" maxlength="21" dir="ltr" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="1C3CDZAB0EN123456" value="${esc(vin||'')}" style="text-align:${ar()?'right':'left'};letter-spacing:.5px">
<p class="mute xs" style="margin:4px 2px 0">${L('17 حرف ورقم، تلقاه في الاستمارة. يساعدنا نجيب القطعة المطابقة لسيارتك بالضبط.','17 letters and digits, on your registration card. It helps us match the exact part for your car.')}</p>
<p class="err" id="e-vin" hidden>${L('رقم الهيكل لازم يكون 17 حرف ورقم بالإنجليزي، بدون الحروف I و O و Q','The VIN must be 17 English letters and digits, without I, O or Q')}</p>
<label class="lbl" for="cp">${L('رقم اللوحة','Plate number')}</label><input id="cp" class="field" maxlength="20" placeholder="${L('مثلاً: أ ب ج 1234','e.g. ABC 1234')}" value="${esc(plate||'')}">`;
function readIds(){const v=cleanVin($('#cv')?$('#cv').value:''),pl=($('#cp')?$('#cp').value:'').trim().slice(0,20);const e=$('#e-vin');if(e)e.hidden=vinOk(v);if($('#cv'))$('#cv').classList.toggle('bad',!vinOk(v));return vinOk(v)?{vin:v,plate:pl}:null}
const carDetails=()=>{const c=car(),d={car:both(()=>cname())};if(c&&c.vin)d.vin=[c.vin,c.vin];if(c&&c.plate)d.plate=[c.plate,c.plate];return d};
let AFTERCAR=null;
function needCar(fn){if(hasCar())return fn();AFTERCAR=fn;S.add={b:null,m:null,y:null,q:'',custom:null,cm:''};openSheet(`<p class="note" style="margin-bottom:10px">${ic('car',18)}<span>${L('أضف مركبتك أول، عشان نعرف وش يناسبها.','Add your car first so we know what fits it.')}</span></p>`+addHTML());filterBrands()}
/* service companies: the customer picks one when the service has active companies (admin adds them) */
let PROV=[],PROVNEXT=null;let MARKUP=1.15,MINP=0;
async function loadProviders(){try{PROV=(await API.providers()).providers||[]}catch{PROV=[]}}
/* customer price = partner price + our share: the % from settings, or the minimum profit if that is more */
const provPrice=(p,it)=>{const b=p.prices[it.k]*(isWash(it)?SZF[wsz()]:1);return r5(b+Math.max(b*(MARKUP-1),MINP))};
function pickProv(it,next){const l=PROV.filter(p=>p.cat===it.cat&&p.prices&&p.prices[it.k]!=null).map(p=>({...p,price:provPrice(p,it)})).sort((a,b)=>a.price-b.price);
 if(!l.length){S.prov=null;next();return}
 PROVNEXT=()=>next();PROVL=l;
 openSheet(`<h2>${L('اختر الشركة','Choose a company')}</h2><p class="mute">${esc(X(it.n))}${isWash(it)?` · ${X(SZN[wsz()])}`:''}</p><div class="stack" style="margin-top:12px">${l.map(p=>`<button class="opt" data-a="prov" data-v="${esc(p.id)}"><span class="opt-h"><b>${esc(p.name)}</b><span class="pr2">${P(p.price)}</span></span></button>`).join('')}</div><p class="demo" style="margin-top:12px">${L('الأسعار شاملة رسوم ضبّطها.','Prices include the Dabbetha fee.')}</p>`)}
let PROVL=[];
function openItem(k){const it=resolve(k);if(!it)return;
 if(it.part){S.part=it.k;S.tier=null;go('tiers');return}
 if(it.mode==='tow'){S.pre=it;S.rep=newRep();go('repair');return}
 if(it.mode==='sub'){go('wash');return}
 S.prov=null;needCar(()=>pickProv(it,()=>slotSheet(X(it.n),X(it.d),()=>checkout({type:'service',title:it.n,estimate:(S.prov?S.prov.price:itemFrom(it))||null,summary:[cname()].concat(S.prov?[S.prov.name]:[],isWash(it)?[X(SZN[wsz()])]:[],[slotPair()[ar()?0:1]]),details:{...carDetails(),...(isWash(it)?{size:SZN[wsz()]}:{}),...(S.prov?{provider:[S.prov.name,S.prov.name],pid:[S.prov.id,S.prov.id]}:{}),service:it.n,when:slotPair()}}))))}

/* ---------- orders sync ---------- */
let polling=null,syncing=false;
async function refreshOrders(render){if(syncing)return;syncing=true;
 try{const r=await API.mine(S.mine);const before=JSON.stringify(S.remote.map(o=>[o.id,o.updatedAt]));S.remote=(r.orders||[]).sort((a,b)=>a.createdAt<b.createdAt?1:-1);S.loaded=true;
  const changed=before!==JSON.stringify(S.remote.map(o=>[o.id,o.updatedAt]));
  if(render||changed){['orders','track','me'].forEach(n=>{if(S.stack.includes(n))R[n]()});if(S.stack.includes('home'))homeActive();buildTabs();tabsUI()}
 }catch(e){S.loaded=true;if(render){toast(L('ما قدرنا نحدّث، تأكد من النت','Could not refresh, check your connection'));if(S.stack.includes('orders'))R.orders()}}
 finally{syncing=false}}
function homeActive(){const h=$('#s-home .ord'),html=activeCard();if(h){if(html)h.outerHTML=html;else h.remove()}else if(html){const hero=$('#s-home .hero');hero&&hero.insertAdjacentHTML('afterend',html)}}
function startPolling(){clearInterval(polling);polling=setInterval(()=>{if(document.hidden||!S.mine.length)return;if(['orders','track','home'].includes(cur()))refreshOrders(false)},20000)}

/* ---------- actions ---------- */
const A={
 menu:()=>openDrawer(), dclose:()=>closeDrawer(),
 dgo:v=>{closeDrawer();const [k,x]=v.split(':');setTimeout(()=>{if(k==='lang')A.lang();else if(k==='repair')A.repair();else if(k==='tab')tab(x);else if(k==='go'){if(cur()!==x)go(x)}else if(k==='cat'){S.cat=x;if(cur()==='cat'){R.cat();return}go('cat')}},RM.matches?0:240)},
 go:v=>go(v), back:()=>back(), tab:v=>tab(v), close:()=>closeSheet(),
 lang:()=>{S.lang=ar()?'en':'ar';save();applyLang();toast(L('صار التطبيق بالعربي','The app is now in English'))},
 cat:v=>{S.cat=v;go('cat')},
 grp:v=>{S.grp=S.grp===v?null:v;renderGroup(true)},
 item:v=>openItem(v),
 repair:()=>{S.pre=null;S.rep=newRep();go('repair')},
 unpre:()=>{S.pre=null;S.rep.issues=[];S.rep.parts=[];R.repair()},
 rpart:(v,b)=>{const r=S.rep,k=r.parts.indexOf(v);if(k<0)r.parts.push(v);else r.parts.splice(k,1);b.classList.toggle('sel',k<0);b.setAttribute('aria-pressed',k<0)},
 sres:v=>{const e=SR[+v];if(e)pickResult(e)},
 sclear:()=>{S.sq='';const i=$('#sq');if(i){i.value='';i.focus()}$('.sx').hidden=true;renderSearch()},
 issue:(v,b)=>{const i=+v,k=S.rep.issues.indexOf(i);if(k<0)S.rep.issues.push(i);else S.rep.issues.splice(k,1);b.classList.toggle('sel',k<0);b.setAttribute('aria-pressed',k<0);const pc=b.closest('.pc');if(pc)pc.classList.toggle('sel',k<0);const zl=$('#zl');if(zl&&!S.pre)zl.innerHTML=zLine()},
 emg:v=>emgSheet(v),
 emgT:()=>{S.emgx=!S.emgx;const e=$('#emg');if(!e)return;e.classList.toggle('open',S.emgx);const b=e.querySelector('.emgh');b&&b.setAttribute('aria-expanded',S.emgx)},
 emgGo:v=>emgGo(v),
 dz:v=>{if(v==='idk'){S.pre=null;S.rep=newRep();S.rep.zone='idk';go('repair');return}diagOpen(v)},
 dS:v=>{DG.s=v;DG.w=null;diagShow()},
 dW:v=>{DG.w=v;diagShow()},
 dCol:v=>{DG.col=DG.col===v?null:v;sb.innerHTML=diagHTML()},
 prov:v=>{const p=PROVL.find(x=>x.id===v);if(!p)return;S.prov={id:p.id,name:p.name,price:p.price};const f=PROVNEXT;PROVNEXT=null;f&&f()},
 dP:v=>{DG.pick=+v;diagShow()},
 dNone:()=>{DG.none=true;diagShow()},
 dBack:()=>{const g=DG;if(g.pick!=null||g.none){g.pick=null;g.none=false}else if(g.w)g.w=null;else if(g.s)g.s=null;else{closeSheet();return}diagShow()},
 dGo:()=>diagGo(),
 dHelp:()=>{const z=S.rep&&S.rep.zone&&S.rep.zone!=='idk'?S.rep.zone:null;if(z)diagOpen(z);else openSheet(`<h2>${L('خلنا نعرف وش فيها','Let us find out what it is')}</h2><h3 class="sec">${L('من وين تحس بالمشكلة؟','Where do you notice it?')}</h3><div class="dgrid">${DZ.map(x=>dOpt('dz',x.k,x.i,X(x.n))).join('')}</div>`)},
 zone:v=>{const r=S.rep;r.zone=r.zone===v?null:v;r.issues=[];$('#zone').innerHTML=zoneHTML();repFoot()},
 snd:v=>playSnd(v),
 paper:(v,b)=>{S.rep.paper=v;b.parentNode.querySelectorAll('[data-a="paper"]').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-pressed',on)})},
 wsz:v=>{if(szLocked())return;S.wsz=v;save();if(cur()==='home')renderGroup(false);else if(R[cur()])R[cur()]()},
 szlist:()=>openSheet(szList()),
 rmode:v=>{S.rep.mode=v;R.repair()},
 rpick:(v,b)=>{const [g,i]=v.split(':');S.rep[g]=+i;b.parentNode.querySelectorAll('[data-a="rpick"]').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b)});if(g==='shop')towRefresh()},
 pick:(v,b)=>{const [g,i]=v.split(':');S[g]=isNaN(i)?i:+i;b.parentNode.querySelectorAll('[data-a="pick"]').forEach(x=>{x.classList.toggle('sel',x===b);x.setAttribute('aria-pressed',x===b)});if(g==='time'){const o=$('#slotok');if(o)o.disabled=false}},
 tow:v=>{if(isLow()&&v==='flat'&&!S.rep.ack){openSheet(ackHTML());return}S.rep.tow=v;towRefresh()},
 ackOk:()=>{S.rep.ack=true;S.rep.tow='flat';closeSheet();$('#tows').innerHTML=towsHTML();repFoot();toast(L('اخترت السطحة العادية على مسؤوليتك','Standard flatbed chosen at your own risk'))},
 ackNo:()=>{S.rep.tow='hyd';closeSheet();$('#tows').innerHTML=towsHTML();repFoot()},
 confirmRepair:()=>{const r=S.rep,n=$('#note');if(n)r.note=n.value.trim();if(!hasCar()){needCar(()=>{closeSheet();R.repair()});return}
  if(r.mode==='tow'&&isLow()&&curTow()==='flat'&&!r.ack){openSheet(ackHTML());return}
  if(r.wh==null&&!r.wnow){toast(L('اختر اليوم والساعة','Pick a day and time'));const w=$('#rw');w&&w.scrollIntoView({behavior:'smooth',block:'center'});return}
  if((r.mode==='tow'||r.mode==='mobile')&&!S.contact.area){toast(r.mode==='mobile'?L('اختر حيّك عشان يجيك الفني','Pick your district for the inspector'):L('اختر الحي اللي تاخذ منه السطحة السيارة','Pick the pickup district'));const ta=$('#tw-a');ta&&ta.focus();return}
  if(!S.pre&&!r.zone&&!r.note&&!r.q){toast(L('اختر وين المشكلة، أو اختر «ما أدري»','Pick where the problem is, or choose Not sure'));return}
  const T=TOW.find(x=>x.k===curTow()),sh=SHOPS[r.shop],pre=S.pre;
  const mob=r.mode==='mobile',ip=mob&&curIns();
  const details={...carDetails(),mode:r.mode,when:repWhen()};if(!mob)details.shop=sh.n;
  if(ip){details.pid=[ip.id,ip.id];details.provider=[ip.name,ip.name]}
  if(pre)details.service=pre.n;
  const IS=curISS(),zn=!pre&&zone();if(r.issues.length)details.issues=both(()=>(zn?X(zn.n)+': ':'')+r.issues.map(i=>X(IS[i])).join(L('، ',', ')));
  else if(zn)details.issues=both(()=>zn.k==='idk'?L(`ما يدري، يبي فحص بالورشة (${INSPECT} ر.س)`,`Not sure, wants a workshop inspection (${INSPECT} SAR)`):X(zn.n));
  if(r.parts.length)details.parts=both(()=>partNames(r));
  if(pre&&curFix()&&curFix().paper)details.paper=PAPER[r.paper].n;
  if(r.note)details.note=[r.note,r.note];
  if((r.mode==='tow'||mob)&&r.loc){const v=`${r.loc.lat},${r.loc.lng}`;details.loc=[v,v]}
  if(r.q){details.quote=[r.q.code,r.q.code];if(!details.issues)details.issues=both(()=>L(`حسب طلب التسعيرة #${r.q.code}`,`See price request #${r.q.code}`))}
  if(mob)details.tow=both(()=>ip?`${L('فني يجيك يفحص','Inspector comes to you')} · ${ip.name}`:L('فني يجيك يفحص','Inspector comes to you'));
  else if(r.mode==='tow')details.tow=both(()=>r.q?`${X(T.n)} · ${L('ضمن التسعيرة','In the quote')}`:`${X(T.n)} · ${towKm()} ${L('كم','km')} · ${P(towPrice(curTow()))}`);else details.tow=['أوصلها بنفسي','I drive it in'];
  checkout({type:'repair',title:pre?pre.n:mob?['فحص متنقل وصيانة','Mobile inspection and repair']:['صيانة بالسطحة','Repair with pickup'],estimate:repTotal()||null,towAck:r.mode==='tow'&&curTow()==='flat'&&isLow(),
   summary:[cname(),mob?(ip?`${L('فني يجيك','Inspector')}: ${ip.name}`:L('فني يجيك يفحص','Inspector comes to you')):r.mode==='tow'?X(T.n):L('توصلها بنفسك','You drive it in'),mob?'':X(sh.n),X(repWhen())].concat(details.issues?[X(details.issues)]:[]).concat(r.parts.length?[partNames(r)]:[]).concat(details.paper?[X(details.paper)]:[]),details,
   files:r.files.slice(),quote:r.q?{id:r.q.id,k:r.q.k}:null,
   after:()=>{S.rep=newRep();S.pre=null}})},
 coTerms:(v,b)=>{const p=$('#co-pol');p.hidden=!p.hidden},
 coSubmit:()=>submitCO(),
 view:v=>{S.view=v;S.vid=false;closeSheet();go('track');refreshOrders(false)},
 locOpen:()=>locOpen(),
 locHere:()=>locHere(false),
 locSet:()=>{if(!LMAP)return;const c=LMAP.getCenter();S.rep.loc={lat:+c.lat.toFixed(6),lng:+c.lng.toFixed(6)};closeSheet();
  const near=nearArea(S.rep.loc);if(near){S.contact.area=near;save();R.repair();toast(L(`حددنا الحي: ${near}، وتقدر تغيّره`,`District set: ${X((AREAS.find(x=>x[0]===near)||[near,near]))}, you can change it`))}
  else{const b=$('#locb');if(b)b.innerHTML=locHTML();toast(L('حددنا موقعك، اختر الحي من فوق عشان نحسب السطحة','Spot set, pick the district above to price the tow'))}},
 locClear:()=>{S.rep.loc=null;closeSheet();const b=$('#locb');if(b)b.innerHTML=locHTML()},
 mview:v=>{const d=document.createElement('div');d.className='mview';d.innerHTML=`<img src="${esc(v)}" alt=""><button aria-label="${L('إغلاق','Close')}">×</button>`;d.addEventListener('click',()=>d.remove());$('#app').appendChild(d)},
 refresh:()=>{refreshOrders(true);toast(L('جاري التحديث…','Refreshing…'))},
 pickx:(v,b)=>{const o=S.remote.find(x=>x.id===S.view);if(!o||!o.offer)return;const pk=picks(o),i=+v;if(b.checked){pk.add(i);laters(o).delete(i)}else pk.delete(i);keepScroll()},
 laterx:(v,b)=>{const o=S.remote.find(x=>x.id===S.view);if(!o||!o.offer)return;const lt=laters(o),i=+v;if(b.checked){lt.add(i);picks(o).delete(i)}else lt.delete(i);keepScroll()},
 pickall:v=>{const o=S.remote.find(x=>x.id===S.view);if(!o||!o.offer)return;const pk=picks(o);pk.clear();if(v==='1'){laters(o).clear();o.offer.items.forEach((x,i)=>{if(i)pk.add(i)})}keepScroll()},
 approve:async()=>{const o=S.remote.find(x=>x.id===S.view),m=S.mine.find(x=>x.id===S.view);if(!o||!m)return;
  try{const r=await API.approve(o.id,m.token,null,o.offer?[...picks(o)]:[],o.offer?[...laters(o)]:[]);Object.assign(o,r.order);R.track();toast(L('وافقت على السعر، ونتواصل معك للدفع','Price approved, we will contact you about payment'))}
  catch(e){toast(L('ما قدرنا نعتمد السعر، حدّث الصفحة وجرّب','Could not approve, refresh and try again'));refreshOrders(true)}},
 play:(v,b)=>{if(b.classList.contains('playing'))return;b.classList.remove('seen');void b.offsetWidth;b.classList.add('playing');setTimeout(()=>{b.classList.remove('playing');b.classList.add('seen');S.vid=true;toast(L('هذا مثال لفيديو الفني','A sample of the technician video'))},RM.matches?300:4000)},
 rate:()=>{RATE=0;openSheet(`<h2 style="text-align:center">${L('كيف كانت تجربتك؟','How was it?')}</h2><div class="stars">${[1,2,3,4,5].map(i=>`<button data-a="star" data-v="${i}" aria-label="${i}">${ic('star',30)}</button>`).join('')}</div><button class="btn" id="rateok" data-a="rateDone" disabled>${L('أرسل التقييم','Send rating')}</button>`)},
 star:v=>{RATE=+v;$$('.stars button').forEach((b,i)=>b.classList.toggle('on',i<+v));$('#rateok').disabled=false},
 rateDone:async(v,b)=>{const o=S.remote.find(x=>x.id===S.view),m=S.mine.find(x=>x.id===S.view);if(!o||!m||!RATE)return;b.disabled=true;
  try{const r=await API.rate(o.id,m.token,RATE);Object.assign(o,r.order);closeSheet();R.track();toast(L('شكراً على تقييمك','Thanks for rating'))}
  catch(e){closeSheet();toast(e&&e.status===409?L('قيّمت هذا الطلب قبل','You already rated this order'):L('ما انرسل التقييم، جرّب مرة ثانية','Rating not sent, try again'));refreshOrders(true)}},
 rins:v=>{S.rep.ins=v;R.repair()},
 tier:v=>{S.tier=+v;$$('#tiersL .tier').forEach(b=>{const on=b.dataset.v===v;b.classList.toggle('sel',on);b.setAttribute('aria-pressed',on)});$('#ptot').textContent=P(partTotal())},
 inst:(v,b)=>{S.inst=v==='1';b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('sel',x===b));$('#ptot').textContent=P(partTotal())},
 bookPart:()=>{if(!hasCar()){needCar(()=>{closeSheet();R.tiers()});return}const p=PT[S.part],t=curTier(),k=S.part,inst=S.inst;slotSheet(inst?L('موعد التركيب','Fitting time'):L('موعد التوصيل','Delivery time'),inst?L('الفني يجيب القطعة ويركّبها عند بيتك','The technician brings the part and fits it at home'):L('نوصّل لك القطعة لين البيت','We deliver the part to your home'),()=>{const tot=partTotal();
  checkout({type:'part',title:p.s,estimate:tot,summary:[cname(),`${X(p.n)} · ${X(TN[t])}`,inst?L('مع التركيب','With fitting'):L('توصيل بس','Delivery only'),slotPair()[ar()?0:1]],
   details:{...carDetails(),service:p.n,tier:TN[t],fitting:inst,when:slotPair(),part:[k,k]}})})},
 rwhen:v=>{const r=S.rep;if(v==='now'){r.wnow=true;r.wd=null;r.wh=null}else{const [g,x]=v.split(':');if(g==='day'){r.wnow=false;r.wd=+x;r.wh=null}else r.wh=+x}$('#rw').innerHTML=whenHTML('rwhen','shop',r.wd,r.wh,!!r.emg,r.wnow)},
 swhen:v=>{const [g,x]=v.split(':');if(g==='day'){S.day=+x;S.time=null}else S.time=+x;$('#sw').innerHTML=whenHTML('swhen','home',S.day,S.time,false,false);const o=$('#slotok');if(o)o.disabled=S.time==null},
 slotOk:()=>{if(S.time==null)return;const f=PEND;PEND=null;f&&f()},
 okDone:()=>closeSheet(),
 rejectAsk:()=>{const o=S.remote.find(x=>x.id===S.view);if(!o)return;const mb=isMob(o);openSheet(`<h2>${L('متأكد ما تبغى الإصلاح؟','Sure you do not want the repair?')}</h2><p class="mute">${mb?L(`ما نصلّح شي، و${noMore(o)}.`,`We do no repair, and ${noMore(o)}.`):L(`نرجّع لك سيارتك، و${noMore(o)}.`,`We bring your car back, and ${noMore(o)}.`)}</p><div class="stack" style="margin-top:14px"><button class="btn" data-a="reject">${mb?L('إيه، ما أبغى الإصلاح','Yes, no repair'):L('إيه، رجّعوا سيارتي','Yes, bring my car back')}</button><button class="btn ghost" data-a="okDone">${L('رجوع','Back')}</button></div>`)},
 reject:async(v,b)=>{const o=S.remote.find(x=>x.id===S.view),m=S.mine.find(x=>x.id===S.view);if(!o||!m)return;b.disabled=true;
  try{const r=await API.reject(o.id,m.token);Object.assign(o,r.order);closeSheet();R.track();toast(isMob(o)?L('تمام، وصلنا ردك','OK, got it'):L('تمام، بنرجّع لك سيارتك','OK, we will bring your car back'))}
  catch(e){b.disabled=false;closeSheet();toast(L('ما قدرنا نرسل ردك، حدّث الصفحة وجرّب','Could not send, refresh and try again'));refreshOrders(true)}},
 fDel:v=>{const [id,i]=v.split(':'),list=fList(id);if(!list||!list[+i])return;URL.revokeObjectURL(list[+i].u);list.splice(+i,1);const box=$('#'+id+'-box');if(box)box.innerHTML=filesHTML(list,id)},
 quoteGo:v=>{const g=v==='diag'&&DG,sym=g&&g.s&&DSYM.find(x=>x.k===g.s),wh=g&&g.w&&DWHEN.find(x=>x.k===g.w);
  S.qt={files:[],desc:'',phone:S.contact.phone||'',note:g?[zN(g.z),sym&&X(sym.n),wh&&X(wh.n)].filter(Boolean).join('، '):'',sent:null};closeSheet();go('quote')},
 qSend:async(v,b)=>{const q=S.qt;q.desc=$('#q-d').value.trim();q.phone=$('#q-p').value.trim();
  if(!hasCar()){needCar(()=>{closeSheet();R.quote()});return}
  if(!q.files.length&&q.desc.length<3){toast(L('صوّر المشكلة أو اكتب وش تلاحظ','Add a photo or video, or tell us what you notice'));return}
  const ph=q.phone.replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[\s\-()+]/g,'').replace(/^00966|^966/,'0').replace(/^5(\d{8})$/,'05$1');
  if(!/^05\d{8}$/.test(ph)){toast(L('رقم الواتساب مو صحيح، اكتبه مثل 0501234567','The WhatsApp number is not valid, write it like 0501234567'));$('#q-p').focus();return}
  b.disabled=true;const lab=b.textContent;b.textContent=L('جاري الإرسال…','Sending…');
  try{const r=await API.quoteCreate({car:both(()=>cname()),desc:q.desc,phone:ph,note:q.note});let bad=0;
   for(const [i,x] of q.files.entries()){b.textContent=L(`جاري رفع ${i+1} من ${q.files.length}…`,`Uploading ${i+1} of ${q.files.length}…`);
    try{await API.quoteFile(r.id,r.qk,x.f,p=>{b.textContent=L(`جاري رفع ${i+1} من ${q.files.length}: ${Math.round(p*100)}٪`,`Uploading ${i+1} of ${q.files.length}: ${Math.round(p*100)}%`)})}catch{bad++}}
   await API.quoteSend(r.id,r.qk);
   if(!S.contact.phone){S.contact.phone=ph;save()}
   q.files.forEach(x=>URL.revokeObjectURL(x.u));q.files=[];q.sent={id:r.id,k:r.qk,code:r.code,bad};R.quote();$('#s-quote').scrollTop=0}
  catch(e){b.disabled=false;b.textContent=lab;toast(e&&e.status===400?L('صوّر المشكلة أو اكتب وش تلاحظ','Add a photo or video, or tell us what you notice'):e&&e.status===429?L('محاولات كثيرة، جرّب بعد دقيقة','Too many tries, try again in a minute'):L('ما انرسل، تأكد من النت وجرّب مرة ثانية','Not sent, check your connection and try again'))}},
 subscribe:()=>{if(!hasCar()){needCar(()=>{closeSheet();A.subscribe()});return}const pl=PLANS.find(x=>x.k===S.plan);slotSheet(L('موعد غسيلك الأسبوعي','Your weekly wash time'),L('نفس اليوم والوقت كل أسبوع، وتقدر تغيّره بعدين','Same day and time every week, change it any time'),()=>{const day=both(()=>dayAt(S.day).toLocaleDateString(ar()?'ar-u-ca-gregory':'en',{weekday:'long'})),time=both(()=>hourLbl(S.time));
  checkout({type:'sub',title:pl.n,estimate:washP(pl.p),summary:[cname(),X(SZN[wsz()]),slotPair()[ar()?0:1]],details:{...carDetails(),size:SZN[wsz()],service:pl.n,when:slotPair()},
   after:o=>{S.sub={plan:pl.k,left:pl.c,day,time,id:o.id};save();if(S.stack.includes('wash'))R.wash()}})})},
 useWash:()=>{if(!S.sub)return;const pl=PLANS.find(x=>x.k===S.sub.plan)||PLANS[0];if(S.sub.left<1){toast(L('خلصت غسلات هذا الشهر','No washes left this month'));return}
  checkout({type:'service',title:['غسلة من الاشتراك','Wash from my plan'],summary:[cname(),L('أقرب وقت','As soon as possible')],details:{...carDetails(),service:['غسلة من الاشتراك','Wash from my plan'],when:['أقرب وقت','As soon as possible']},
   after:()=>{S.sub.left--;save();R.wash()}})},
 unsub:()=>{S.sub=null;save();R.wash();toast(L('شلنا الاشتراك من جوالك. لإلغائه فعلياً كلّمنا','Removed from this phone. Contact us to cancel it'))},
 setCar:v=>{S.car=+v;resetCarChoice();save();R.garage();toast(L('اخترت ','Now using ')+cname()+(pushed('garage')?L('، وارجع بسهم الرجوع',', tap back to return'):''))},
 editIds:v=>{const c=S.cars[+v];if(!c)return;openSheet(`<h2>${esc(cname(c))}</h2>${idFields(c.vin,c.plate)}<button class="btn" data-a="idsSave" data-v="${+v}" style="margin-top:20px">${L('احفظ','Save')}</button>`)},
 idsSave:v=>{const c=S.cars[+v],ids=readIds();if(!c||!ids)return;c.vin=ids.vin;c.plate=ids.plate;save();closeSheet();R.garage();toast(L('انحفظت بيانات المركبة','Vehicle details saved'))},
 delCar:v=>{const i=+v;const cur0=car();S.cars.splice(i,1);S.car=Math.max(0,S.cars.indexOf(cur0));resetCarChoice();save();R.garage();buildTabs();tabsUI()},
 addCar:()=>{AFTERCAR=null;S.add={b:null,m:null,y:null,q:'',custom:null,cm:''};openSheet(addHTML());filterBrands()},
 aB:v=>{S.add.b=v;S.add.m=null;S.add.y=null;addRender()},
 aM:v=>{S.add.m=+v;S.add.y=null;addRender()},
 aYo:(v,b)=>{const l=$('#ypl'),open=l.hidden;l.hidden=!open;b.setAttribute('aria-expanded',open);b.classList.toggle('open',open);if(open){const s=l.querySelector('.sel');if(s)l.scrollTop=s.offsetTop-l.clientHeight/2+s.offsetHeight/2}},
 aY:(v,b)=>{S.add.y=+v;const l=$('#ypl'),t=$('.ypb');l.querySelectorAll('.ypo').forEach(x=>{const on=x===b;x.classList.toggle('sel',on);x.setAttribute('aria-selected',on)});$('#ypv').textContent=v;l.hidden=true;if(t){t.setAttribute('aria-expanded','false');t.classList.remove('open');t.focus()}const sv=$('[data-a="aSave"]');if(sv&&S.add.custom==null&&S.add.b&&S.add.m!=null)sv.disabled=false},
 aCustom:()=>{const b=S.add.b&&BR.find(x=>x.k===S.add.b);S.add.custom=b?b.n[ar()?0:1]:S.add.q.trim();S.add.cm='';S.add.y=null;addRender()},
 aBackList:()=>{S.add.custom=null;addRender()},
 aSave:()=>{const a=S.add;const ids=readIds();if(!ids)return;
  if(a.custom!=null){const bn=$('#cb').value.trim(),mn=$('#cm').value.trim();if(bn.length<2||mn.length<1||!a.y){toast(L('اكتب الماركة والنوع واختر السنة','Enter brand and model, and pick a year'));return}S.cars.push({c:1,bn:[bn,bn],mn:[mn,mn],y:a.y,...ids})}
  else{if(!(a.b&&a.m!=null&&a.y))return;S.cars.push({b:a.b,m:a.m,y:a.y,...ids})}
  S.car=S.cars.length-1;resetCarChoice();save();closeSheet();if(S.stack.includes('garage'))R.garage();rerender();toast(L('انحفظت ','Saved ')+cname());const f=AFTERCAR;AFTERCAR=null;if(f)setTimeout(f,450)},
 jtype:(v)=>{S.join.type=v;$$('#s-join [data-a=jtype]').forEach(x=>{const on=x.dataset.v===v;x.classList.toggle('sel',on);x.setAttribute('aria-checked',on)})},
 joinAgain:()=>{S.join={type:'',biz:'',name:'',phone:'',area:'',done:false};R.join();$('#s-join').scrollTop=0},
 joinSend:async(v,b)=>{const j=S.join;
  if(!j.type){toast(L('اختر نوع خدمتك','Pick what you offer'));return}
  const need=[['biz',L('اكتب اسم الورشة أو النشاط','Enter the business name')],['name',L('اكتب اسمك','Enter your name')],['phone',L('اكتب رقم الواتساب','Enter the WhatsApp number')],['area',L('اختر الحي','Choose a district')]].find(([k])=>!String(j[k]||'').trim());
  if(need){toast(need[1]);const f=$('#j-'+need[0]);f&&f.focus();return}
  b.disabled=true;try{await API.join({type:j.type,biz:j.biz.trim(),name:j.name.trim(),phone:j.phone.trim(),area:j.area});j.done=true;R.join();$('#s-join').scrollTop=0}
  catch(e){b.disabled=false;toast(e&&e.status===400&&e.fields&&e.fields.includes('phone')?L('رقم الواتساب مو صحيح، اكتبه مثل 0501234567','The WhatsApp number is not valid, write it like 0501234567'):e&&e.status===429?L('محاولات كثيرة، جرّب بعد دقيقة','Too many tries, try again in a minute'):L('ما انرسل، جرّب مرة ثانية','Not sent, try again'))}},
 editContact:()=>{const c=S.contact;openSheet(`<h2>${L('بياناتك','Your details')}</h2><p class="mute sm">${L('تنحفظ في جوالك بس، وتنرسل مع الطلب لما تطلب.','Kept on this phone only, and sent with an order when you make one.')}</p>
<label class="lbl" for="ec-n">${L('الاسم','Name')}</label><input id="ec-n" class="field" maxlength="60" value="${esc(c.name)}">
<label class="lbl" for="ec-p">${L('رقم الجوال','Mobile number')}</label><input id="ec-p" class="field" type="tel" dir="ltr" maxlength="16" placeholder="05xxxxxxxx" value="${esc(c.phone)}">
<button class="btn" data-a="ecSave" style="margin-top:18px">${L('احفظ','Save')}</button><button class="btn ghost" data-a="ecClear" style="margin-top:8px">${L('امسح بياناتي من الجوال','Clear my details from this phone')}</button>`)},
 ecSave:()=>{S.contact.name=$('#ec-n').value.trim().slice(0,60);S.contact.phone=$('#ec-p').value.trim().slice(0,16);save();closeSheet();R.me()},
 ecClear:()=>{S.contact={name:'',phone:'',area:'',address:''};save();closeSheet();R.me();toast(L('انمسحت بياناتك من الجوال','Your details were cleared from this phone'))},
 terms:()=>openSheet(`<h2>${L('الشروط','Terms')}</h2><div class="pol" style="max-height:none">${TERMS()}</div><button class="btn" data-a="close">${L('تمام','OK')}</button>`),
 about:()=>openSheet(`<h2>${L('عن النسخة التجريبية','About this trial')}</h2><div class="stack" style="margin-top:10px">${[['check',L('الطلبات تنحفظ فعلاً، وتتابع حالتها في «طلباتي».','Orders are really saved and you follow them in “My orders”.')],['check',L('صاحب التطبيق يشوف الطلبات ويحدّث حالتها.','The app owner sees orders and updates their status.')],['x',L('ما فيه دفع داخل التطبيق.','No in-app payment.')],['x',L('الأسعار وأسماء الورش أمثلة.','Prices and workshop names are samples.')],['x',L('الفيديو والصور في التتبع صور توضيحية.','Video and photos in tracking are illustrations.')]].map(r=>`<div class="note">${ic(r[0],18)}<span>${r[1]}</span></div>`).join('')}</div><p class="demo">${API.live()?L('متصل بالخادم','Connected to the server'):L('وضع المعاينة: الطلبات محفوظة في هذا الجهاز بس','Preview mode: orders are kept on this device only')}</p><button class="btn" data-a="close" style="margin-top:12px">${L('تمام','OK')}</button>`)
};
const ackHTML=()=>`<h2>${L('هذي السطحة ما تناسب سيارتك','This tow truck does not suit your car')}</h2>
<p class="mute">${L(`سيارتك ${esc(cname())} منخفضة. السطحة العادية ممكن تضرب الصدام أو أسفل السيارة وقت التحميل، وننصحك بالهيدروليك.`,`Your ${esc(cname())} sits low. A standard flatbed can scrape the bumper or underbody while loading, so we recommend hydraulic.`)}</p>
<div class="pol" tabindex="0"><b>${L('إقرار تحمّل المسؤولية','Responsibility notice')}</b><ol>
<li>${L('السطحة العادية ما تنزل لين الأرض، وزاوية التحميل فيها أعلى.','A standard flatbed does not lower to the ground, so the loading angle is steeper.')}</li>
<li>${L('السيارات المنخفضة ممكن يحتك صدامها أو أسفلها وقت الطلوع والنزول.','Low cars can scrape the bumper or underbody when loading and unloading.')}</li>
<li>${L('أي ضرر يصير بسبب نوع السطحة اللي اخترتها ما يدخل في ضمان ضبّطها.','Damage caused by the tow type you chose is not covered by the Dabbetha guarantee.')}</li>
<li>${L('تقدر ترجع للهيدروليك في أي وقت قبل ما توصلك السطحة.','You can switch back to hydraulic any time before the truck arrives.')}</li></ol></div>
<label class="chk"><input type="checkbox" id="ackc"><span>${L('قرأت وأوافق: اخترت السطحة العادية على مسؤوليتي، وأي ضرر يصير للسيارة بسبب نوع السطحة يكون علي، مو على ضبّطها.','I have read and agree: I chose the standard flatbed at my own risk, and any damage to the car caused by this tow type is my responsibility, not Dabbetha\'s.')}</span></label>
<div class="stack"><button class="btn" id="ackok" data-a="ackOk" disabled>${L('أكمل بالسطحة العادية','Continue with standard flatbed')}</button><button class="btn ghost" data-a="ackNo">${L('خلّها هيدروليك','Keep hydraulic')}</button></div>`;

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');
 if(!e.target.closest('#search'))closeSearch();
 if(!b||b.disabled)return;const f=A[b.dataset.a];if(f){if(b.tagName==='BUTTON'&&b.closest('label'))e.preventDefault();f(b.dataset.v,b)}});
document.addEventListener('input',e=>{const jm=/^j-(biz|name|phone)$/.exec(e.target.id||'');if(jm&&S.join)S.join[jm[1]]=e.target.value;if(e.target.id==='bq'){S.add.q=e.target.value;filterBrands()}if(e.target.id==='cv')S.add.vin=e.target.value;if(e.target.id==='cp')S.add.plate=e.target.value});
document.addEventListener('change',e=>{const id=e.target.id;if(id==='rf'||id==='qf'){addFiles(id,[...e.target.files]);e.target.value=''}});
document.addEventListener('input',e=>{if(e.target.id==='q-d'&&S.qt)S.qt.desc=e.target.value;if(e.target.id==='q-p'&&S.qt)S.qt.phone=e.target.value;if(e.target.id==='note'&&S.rep)S.rep.note=e.target.value});
/* «كمّل الطلب» from the price answer page: dabbetha.com/#q=<id>.<key> opens a tow order filled from it */
async function quoteOrder(id,k){try{const {quote:q}=await API.quote(id,k);
 if(q.ordered){toast(L('كمّلت الطلب من هذي التسعيرة قبل، تلقاه في «طلباتي»','You already ordered from this quote, see “My orders”'));return}
 if(!q.reply){toast(L('ما وصلك رد التسعيرة للحين، بنرسله لك على الواتساب','Your quote is not ready yet, we will send it on WhatsApp'));return}
 S.pre=null;S.rep=newRep();S.rep.q={id,k,code:q.code,tow:q.reply.tow,mob:q.reply.mob??null,min:q.reply.min,max:q.reply.max,n:(q.media||[]).length};S.rep.note=String(q.desc||'').slice(0,300);go('repair')}
 catch{toast(L('ما قدرنا نفتح التسعيرة، افتح الرابط مرة ثانية','Could not open the quote, open the link again'))}}
document.addEventListener('change',e=>{if(e.target.id==='j-area'&&S.join)S.join.area=e.target.value;if(e.target.id==='ackc')$('#ackok').disabled=!e.target.checked});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeSearch();closeSheet();closeDrawer()}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.mine.length)refreshOrders(false)});

function applyLang(){const h=document.documentElement;h.lang=S.lang;h.dir=ar()?'rtl':'ltr';document.title=L('ضبّطها (ضبطها) | صيانة سيارتك بالسطحة وخدمات السيارات في جدة','Dabbetha | Car service in Jeddah');closeSheet();closeDrawer();buildTabs();S.stack.forEach(n=>R[n]&&R[n]());tabsUI();if(!RM.matches)$('#stage').animate([{opacity:.3},{opacity:1}],{duration:320,easing:'ease-out'})}
async function start(){load();applySite(LS.get('dab_site',null));buildIndex();$$('.scr').forEach(s=>s.classList.remove('on'));applyLang();$('#s-home').classList.add('on');
 if(/^\/join\/?$/.test(location.pathname))go('join');
 try{const C=window.Capacitor;C&&C.Plugins&&C.Plugins.SplashScreen&&C.Plugins.SplashScreen.hide()}catch{}
 await API.init();loadProviders();loadSite();if(S.mine.length)refreshOrders(true);else S.loaded=true;startPolling();
 const qh=/^#q=([\w-]{10,40})\.([\w-]{16,40})$/.exec(location.hash);if(qh){try{history.replaceState(null,'',location.pathname+location.search)}catch{}quoteOrder(qh[1],qh[2])}}
window.__dab={S,A,search,go,tab,refreshOrders,R};
start();
})();
