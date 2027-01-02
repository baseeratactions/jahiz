'use strict';
// جاهز، السوق الوسيط: يعرض الأقسام والمنتجات والخدمات، يجمع سلة الطلب، ويرسل الطلب إلى نظام جاهز (أو واتساب)
// ليحوّله فريق جاهز إلى الشريك المعتمد المنفّذ. مشترك بين index.html و en/index.html، ويحدد <html lang> اللغة.
(function(){
const EN=document.documentElement.lang==='en';
const CFG=window.JAHIZ_CONFIG||{};
const WA=String(CFG.WHATSAPP||'').replace(/\D/g,'');
const M=typeof MARKET!=='undefined'?MARKET:{CATS:[],KINDS:{},COMMISSION:[],TIERS:[]};
M.BASKETS=M.BASKETS||[];M.PERIODS=M.PERIODS||{};M.DETAILS=M.DETAILS||{};
const MIN=Math.max(0,+((M.SETTINGS||{}).minOrder)||0);
const $=id=>document.getElementById(id);
const fmt=n=>Number(n).toLocaleString('en-US');
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const L=(a,e)=>EN?e:a;
const CUR=L('ر.ق','QAR');
const PHONE_RE=/^(\+?974)?[3567]\d{7}$/;
// توحيد رقم الجوال قبل التحقق (والأرقام العربية تُحوَّل إلى لاتينية): يُقبل الرقم الملصق أو المعبّأ تلقائياً بمسافات أو شرطات أو أقواس أو بالبادئة 00974
const normPhone=v=>String(v||'').replace(/[٠-٩]/g,c=>c.charCodeAt(0)-1632).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-1776).replace(/[\s\-().\u00a0]/g,'').replace(/^00/,'+');
// a Qatari mobile shown as +974 0000 0000, kept left-to-right inside Arabic text
const phShow=v=>{const d=String(v||'').replace(/\D/g,''),l=d.length===8||(d.length===11&&d.startsWith('974'))?d.slice(-8):'';return l?'\u2066+974 '+l.slice(0,4)+' '+l.slice(4)+'\u2069':String(v||'')};
const AREAS=EN?['Doha','Al Rayyan','Lusail','Al Wakrah','Al Khor','Umm Salal','Al Daayen','Al Shamal','Al Sheehaniya']:['الدوحة','الريان','لوسيل','الوكرة','الخور','أم صلال','الظعاين','الشمال','الشحانية'];
const T={
  all:L('الكل','All'),from:L('يبدأ من','from'),add:L('أضف','Add'),items:n=>EN?`${n} items`:`${n} ${n<=10?'بنود':'بنداً'}`,
  back:L('كل الأقسام →','← All categories'),empty:L('لم نجد ما تبحث عنه. اكتبه في ملاحظات الطلب وسنوفّره لك من شركائنا.','We could not find that. Write it in the order notes and we will source it from our partners.'),
  results:q=>L(`نتائج البحث عن «${q}»`,`Results for “${q}”`),added:n=>L(`أضيف إلى السلة: ${n}`,`Added to basket: ${n}`),
  bEmpty:L('سلتك فارغة. أضف منتجات أو خدمات من الأقسام، أو اكتب ما تحتاجه في الملاحظات.','Your basket is empty. Add products or services, or write what you need in the notes.'),
  eName:L('يرجى كتابة الاسم.','Please enter your name.'),ePhone:L('يرجى كتابة رقم جوال قطري من 8 أرقام يبدأ بـ 3 أو 5 أو 6 أو 7.','Please enter an 8-digit Qatar mobile starting with 3, 5, 6 or 7.'),
  eMail:L('يرجى كتابة بريد صحيح أو تركه فارغاً.','Please enter a valid email or leave it empty.'),eBasket:L('أضف بنداً واحداً على الأقل أو اكتب طلبك في الملاحظات.','Add at least one item or write your order in the notes.'),
  eMin:r=>L(`الحد الأدنى للطلب ${fmt(MIN)} ر.ق. أضف ما قيمته ${fmt(r)} ر.ق أخرى لإرسال الطلب.`,`The minimum order is QAR ${fmt(MIN)}. Add QAR ${fmt(r)} more to send it.`),
  eAddr:L('يرجى كتابة العنوان أو أقرب معلم.','Please enter the address or a nearby landmark.'),eOk:L('يرجى الموافقة على الشروط لإرسال الطلب.','Please accept the terms to send the order.'),
  eCo:L('يرجى كتابة اسم الشركة أو المتجر.','Please enter the company or shop name.'),eCat:L('يرجى اختيار مجال عملك.','Please choose your field.'),
  sending:L('جارٍ إرسال طلبك…','Sending your order…'),
  sentOk:(id,m)=>L(`شكراً لك، وصلنا طلبك ورقمه <b>${esc(id)}</b>.${m?' أرسلنا لك تأكيداً على بريدك.':''} سيتواصل معك فريق جاهز لتأكيد السعر النهائي وموعد التوصيل، ثم نحوّل الطلب إلى الشريك المعتمد المنفّذ ونتابعه حتى يصلك.`,`Thank you, we received your order <b>${esc(id)}</b>.${m?' We emailed you a confirmation.':''} The Jahiz team will contact you to confirm the final price and delivery time, then forward the order to the accredited partner and follow it until it reaches you.`),
  sentFail:L('تعذّر إرسال الطلب عبر الموقع الآن. أرسله على واتساب من الزر أدناه وسنكمل معك فوراً.','We could not send the order online right now. Send it on WhatsApp with the button below.'),
  sentFailKeep:L('تعذّر إرسال طلبك الآن بسبب الاتصال، وبياناتك محفوظة كما هي على هذا الجهاز. اضغط «أعد المحاولة» بعد لحظات، وسنعيد الإرسال تلقائياً عند عودة الإنترنت.','We could not send your request right now because of the connection. Your details are kept on this device. Press “Try again” in a moment; we will also resend automatically when the internet is back.'),
  offline:L('الإرسال عبر الموقع غير متاح مؤقتاً، وبياناتك محفوظة على هذا الجهاز. اضغط «أعد المحاولة» بعد قليل.','Sending through the website is briefly unavailable. Your details are kept on this device. Press “Try again” shortly.'),
  pOk:id=>L(`شكراً لك، وصلنا طلب انضمامك برقم <b>${esc(id)}</b>. سيتواصل معك فريق الشراكات لمراجعة الاعتماد والاتفاق على نسبة العمولة.`,`Thank you, we received your application <b>${esc(id)}</b>. Our partnerships team will contact you to review accreditation and agree the commission.`),
  orderHead:L('السلام عليكم، أرغب في طلب من جاهز:','Hello, I would like to order from Jahiz:'),
  partnerHead:L('السلام عليكم، أرغب في الانضمام إلى جاهز كشريك معتمد.','Hello, I would like to join Jahiz as an accredited partner.'),
  est:L('الإجمالي التقديري','Estimated total'),estNote:L('أسعار استرشادية، ويؤكد الشريك المنفّذ السعر النهائي ورسوم التوصيل قبل التنفيذ.','Indicative prices; the fulfilling partner confirms the final price and delivery fee first.'),
  copied:L('تم النسخ','Copied'),rm:L('إزالة','Remove'),inc:L('زيادة','More'),dec:L('إنقاص','Less'),
  perMonth:L('ر.ق شهرياً','QAR / month'),free:L('بدون اشتراك','No subscription'),custom:L('حسب الاتفاق','By agreement'),join:t=>L(`انضم كـ«${t}»`,`Join as ${t}`),
  trkSteps:{req:L(['استلمنا طلبك','التأكيد مع الشريك المعتمد','حُوِّل للتنفيذ والتوصيل'],['Order received','Confirming with the partner','Sent for fulfilment & delivery']),
    txn:L(['استلام الطلب','تجهيز الطلب لدى الشريك','تسليم الطلب للتوصيل','في الطريق إليك','تم التسليم'],['Order received','Partner preparing','Handed to delivery','On the way','Delivered'])}
};

// ---- catalogue ----
const all=[];
M.CATS.forEach(c=>c.items.forEach(([code,ar,en,p,uar,uen,g])=>{const gr=(c.groups||[])[g];all.push({c:code,n:EN?en:ar,o:EN?ar:en,p,u:EN?uen:uar,cat:c,g:g|0,gn:gr?(EN?gr[1]:gr[0]):'',go:gr?(EN?gr[0]:gr[1]):'',d:M.DETAILS[code]||{}})}));
const nItems=all.length;
// ready baskets sit in the same basket and order as single items
const BCAT={ar:'سلال جاهزة',en:'Ready baskets',about_ar:'سلة يومية أسبوعية شهرية',about_en:'daily weekly monthly basket'};
M.BASKETS.forEach(b=>all.push({c:b.code,n:EN?b.en:b.ar,o:EN?b.ar:b.en,p:b.price,u:L('للسلة','per basket'),cat:BCAT,gn:(M.PERIODS[b.period]||{})[EN?'en':'ar']||'',bk:b}));
const byCode=Object.fromEntries(all.map(s=>[s.c,s]));
const catName=c=>EN?c.en:c.ar;
const kinds=Object.keys(M.KINDS);
document.querySelectorAll('[data-n]').forEach(el=>{const k=el.dataset.n;
  el.textContent=k==='items'?nItems:k==='baskets'?M.BASKETS.length:k==='maxdisc'?Math.max(0,...M.BASKETS.map(b=>b.disc)):k==='cats'?M.CATS.length:k==='min'?fmt(MIN):k==='food'||k==='goods'||k==='service'?M.CATS.filter(c=>c.kind===k).length:el.textContent});

let kind='all',open=null;
const cart=new Map();
const KEY='jahiz_basket';
try{(JSON.parse(localStorage.getItem(KEY)||'[]')||[]).forEach(([c,q])=>{if(byCode[c])cart.set(c,Math.max(1,Math.min(99,q|0)))})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify([...cart]))}catch(e){}};

function toast(t){const el=$('toast');if(!el)return;el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,1800)}
// an item the supplier has not priced yet (price 0) reads «السعر عند الطلب» and is confirmed with the customer
const ONREQ=L('السعر عند الطلب','Price on request');
const priceHTML=s=>!s.p?`<span class="price"><small>${ONREQ}</small> <small>${esc(s.u)}</small></span>`:`<span class="price"><small>${T.from}</small> ${s.d&&s.d.was>s.p?`<s class="num">${fmt(s.d.was)}</s> `:''}${fmt(s.p)} <small>${CUR} ${esc(s.u)}</small></span>`;

const kbox=$('kinds');
if(kbox){[['all',T.all],...kinds.map(k=>[k,EN?M.KINDS[k].en:M.KINDS[k].ar])].forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.k=k;b.textContent=n;b.setAttribute('aria-pressed',k==='all');b.onclick=()=>{kind=k;open=null;$('sq').value='';if(location.hash.startsWith('#cat='))history.replaceState(null,'','#shop');render()};kbox.appendChild(b)})}

function catTile(c){const ps=c.items.map(i=>i[3]).filter(p=>p>0),lo=ps.length?Math.min(...ps):0;
  return `<a class="cat" href="#cat=${c.code}"><span class="ic" aria-hidden="true">${c.icon}</span><b>${esc(catName(c))}</b><span>${T.items(units(c.items.map(i=>byCode[i[0]])).length)} · ${T.from} <span class="num">${fmt(lo)}</span> ${CUR}</span></a>`}
// specifications the management filled in (لوحة الإدارة ← المواد): pack, origin and quality under the name, a picture when there is one
function specs(d){return [EN?d.pack_en||d.pack:d.pack,EN?d.origin_en||d.origin:d.origin,EN?d.quality_en||d.quality:d.quality,EN?d.brand_en||d.brand:d.brand].filter(Boolean)}
// the supplier company, when the management names one (المورد), shows under the specifications and is searchable
const supOf=d=>EN?d.sup_en||d.sup:d.sup;
const imgSrc=u=>window.MARKET_STORE&&MARKET_STORE.src?MARKET_STORE.src(u):u;
// favourites: the customer stars the items they buy often; kept on this device only and shown first in the shop
const FKEY='jahiz_favs';let favs=[];try{favs=(JSON.parse(localStorage.getItem(FKEY)||'[]')||[]).filter(c=>byCode[c])}catch(e){}
const saveFavs=()=>{try{localStorage.setItem(FKEY,JSON.stringify(favs))}catch(e){}};
const favBtn=s=>{const on=favs.includes(s.c);return `<button type="button" class="fav${on?' on':''}" data-fav="${s.c}" aria-pressed="${on}" aria-label="${esc((on?L('إزالة من المفضلة: ','Remove from favourites: '):L('أضف إلى المفضلة: ','Add to favourites: '))+s.n)}" title="${on?L('في المفضلة','In favourites'):L('أضف إلى المفضلة','Add to favourites')}">${on?'★':'☆'}</button>`};
function favsHTML(){const list=favs.map(c=>byCode[c]).filter(Boolean);if(!list.length)return '';const avail=list.filter(s=>!(s.d&&s.d.st==='out')&&s.p>0);
  return `<section class="favs" aria-labelledby="favH"><div class="kindh"><h3 id="favH">★ ${L('مفضلتي','My favourites')}</h3><span class="mute">${list.length} ${L('صنف','items')}</span>${avail.length?`<button type="button" class="btn sm" data-favall>${L('أضف الكل إلى السلة','Add all to basket')}</button>`:''}</div>${block(list)}</section>`}
// today's picks: a daily shelf of priced, in-stock items that have a picture; everyone sees the same picks on the same Doha day
function picksList(){const pool=all.filter(s=>!s.bk&&s.d&&s.d.img&&s.p>0&&s.d.st!=='out');if(!pool.length)return [];
  const day=new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Qatar'});let h=7;for(const ch of day)h=(h*31+ch.charCodeAt(0))>>>0;
  const rnd=()=>{h=(Math.imul(h,1103515245)+12345)>>>0;return h/4294967296};const a=pool.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  // one item per product family, and at most 2 per category while others are available
  const seen=new Set(),per={},out=[];
  for(const cap of [2,99])for(const s of a){if(out.length>=10)break;const f=s.d.fam||s.c,k=s.cat.code;if(seen.has(f)||(per[k]||0)>=cap)continue;seen.add(f);per[k]=(per[k]||0)+1;out.push(s)}
  return out}
function pickCard(s){const q=cart.get(s.c)||0,sp=specs(s.d).slice(0,2);
  return `<article class="pick" data-c="${s.c}"><a class="pimg" href="#cat=${s.cat.code}" aria-label="${esc(catName(s.cat))}"><img src="${esc(imgSrc(s.d.img))}" alt="${esc(s.n)}" loading="lazy" width="120" height="120"></a>
   <b title="${esc(s.n)}">${esc(s.n)}</b>${sp.length?`<span class="spec">${sp.map(esc).join(' · ')}</span>`:''}
   <div class="pp"><span class="price"><span class="num">${fmt(s.p)}</span> <small>${CUR}</small></span>${q?qtyHTML(s,q):`<button type="button" class="add" data-add="${s.c}" aria-label="${esc(T.add+' '+s.n)}">${T.add}</button>`}</div></article>`}
function picksHTML(){const list=picksList();if(list.length<4)return '';
  return `<section class="picks" aria-labelledby="pkH"><div class="kindh"><h3 id="pkH">${L('مختارات اليوم','Today’s picks')}</h3><span class="mute">${L('تتجدد كل يوم، من موردينا المعتمدين','Refreshed daily, from our accredited suppliers')}</span></div><div class="prail">${list.map(pickCard).join('')}</div></section>`}
function itemCard(s){const q=cart.get(s.c)||0,d=s.d||{},out=d.st==='out',sp=specs(d);
  return `<div class="item${out?' out':''}${d.feat?' feat':''}" data-c="${s.c}">${d.img?`<img class="ph" src="${esc(imgSrc(d.img))}" alt="${esc(s.n)}" loading="lazy" width="72" height="72">`:''}<div class="t"><b>${esc(s.n)}</b>${sp.length?`<span class="spec">${sp.map(esc).join(' · ')}</span>`:''}${d.sup?`<span class="sup">${L('المورد: ','Supplier: ')}${esc(supOf(d))}</span>`:''}<small>${esc(s.gn||catName(s.cat))} · <span class="code">${s.c}</span></small></div>
   <div class="p">${favBtn(s)}${priceHTML(s)}${out?`<span class="oos">${L('غير متوفر حالياً','Out of stock')}</span>`:q?qtyHTML(s,q):`<button type="button" class="add" data-add="${s.c}" aria-label="${esc(T.add+' '+s.n)}">${T.add}</button>`}</div></div>`}
const qtyHTML=(s,q)=>`<span class="qty"><button type="button" data-dec="${s.c}" aria-label="${esc(T.dec+' '+s.n)}">−</button><output class="num">${q}</output><button type="button" data-inc="${s.c}" aria-label="${esc(T.inc+' '+s.n)}">+</button></span>`;
// Arabic matches anywhere in a word (prefixes such as «ال»), English from the start of a word so «ac» does not hit «packed»
// the category summary is searched only when no item name, group or specification matches, so «AC» does not list every accredited partner
// both languages are searched on either page, and Arabic spelling variants (أ/إ/ا، ة/ه، ى/ي and diacritics) count as the same letter
const norm=x=>String(x||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/ؤ/g,'و').replace(/ئ/g,'ي');
// common local names for the same product, so «بندورة» finds tomatoes and «رز» finds rice
const SYN={'بندوره':'طماطم','رز':'ارز','بطاطا':'بطاطس','بطيخ احمر':'بطيخ','جاج':'دجاج','فراخ':'دجاج','كوسه':'كوسا','مكيف':'تكييف','مكيفات':'تكييف','غساله':'غسال'};
// every word of the query must be found, in any order; an English word of one or two letters («ac») must be the whole word
function match(s,q,wide){const t=norm([s.n,s.o,s.cat.ar,s.cat.en,s.gn,s.go,s.c].concat(s.d?[specs(s.d).join(' '),s.d.origin_en,s.d.origin,s.d.brand,s.d.brand_en,s.d.sup,s.d.sup_en,s.d.barcode,s.d.tags]:[]).concat(wide?[s.cat.about_en,s.cat.about_ar]:[]).filter(Boolean).join(' '));
  const one=w=>/[\u0600-\u06FF]/.test(w)?t.includes(w)||(SYN[w]&&t.includes(SYN[w])):new RegExp('(^|[^a-z0-9])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(w.length<3?'($|[^a-z0-9])':'')).test(t);
  q=norm(q);return (SYN[q]&&t.includes(SYN[q]))||q.split(/\s+/).filter(Boolean).every(one)}
// ---- nothing found: close spellings to try, or ask for it in the order ----
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m||!n)return m||n;let p=[...Array(n+1).keys()];for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const bare=w=>w.replace(/^(وال|بال|فال|ال)/,'');
function suggest(q){const qw=norm(q).split(/\s+/).filter(w=>w.length>1).map(bare);if(!qw.length)return [];
  const sc=all.map(s=>{const ws=norm(s.n).split(/[\s()\/،,-]+/).filter(Boolean).map(bare);let tot=0;
    for(const w of qw){let best=9;for(const x of ws){const d=lev(w,x.slice(0,Math.max(w.length,x.length)));if(d<best)best=d}const lim=w.length<=3?1:w.length<=6?2:3;if(best>lim)return null;tot+=best}return {s,tot}}).filter(Boolean);
  sc.sort((a,b)=>a.tot-b.tot||a.s.n.length-b.s.n.length);const top=sc.length?sc[0].tot:0,seen=new Set(),out=[];for(const {s,tot} of sc){if(tot>top)break;if(!seen.has(s.n)){seen.add(s.n);out.push(s)}if(out.length>=4)break}return out}
function emptyHTML(q){const sg=suggest(q);
  return `<div class="empty">${T.empty}${sg.length?`<p class="sugg">${L('هل تقصد:','Did you mean:')} ${sg.map(s=>`<button type="button" class="chip" data-sugg="${esc(s.n)}">${esc(s.n)}</button>`).join(' ')}</p>`:''}<p class="row" style="margin-top:10px"><button type="button" class="btn pri sm" data-askfor="${esc(q)}">${L('أضفه إلى ملاحظات طلبي','Add it to my order notes')}</button></p></div>`}
document.addEventListener('click',e=>{const g=e.target.closest('[data-sugg]');if(g){$('sq').value=g.dataset.sugg;render();return}
  const a=e.target.closest('[data-askfor]');if(a){const n=$('oNote');if(n){const line=L('أبحث عن: ','Looking for: ')+a.dataset.askfor;if(!n.value.includes(line))n.value=(n.value?n.value+'\n':'')+line;$('order').scrollIntoView({block:'start'});n.focus();toast(L('أضفناه إلى ملاحظات طلبك ✓','Added to your order notes ✓'))}}});
function render(){const box=$('catalog');if(!box)return;const q=($('sq').value||'').trim();
  kbox&&kbox.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===kind));
  if(q){let hits=all.filter(s=>match(s,q));if(!hits.length)hits=all.filter(s=>match(s,q,true));
    box.innerHTML=`<p class="lead">${esc(T.results(q))}</p>`+(hits.length?viewSw()+block(hits):emptyHTML(q));return}
  if(open){const c=M.CATS.find(x=>x.code===open);
    box.innerHTML=`<div class="catv"><a class="btn sm ghost" href="#shop" style="align-self:flex-start">${T.back}</a><div class="cathead"><span class="ic" aria-hidden="true">${c.icon}</span><div><h3>${esc(catName(c))}</h3><p class="lead">${esc(EN?c.about_en:c.about_ar)}</p></div></div>
      ${catBody(c)}<p class="note">${T.estNote}</p></div>`;return}
  const rail=box.querySelector('.prail'),sl=rail?rail.scrollLeft:0;
  box.innerHTML=(kind==='all'?favsHTML()+picksHTML():'')+kinds.filter(k=>kind==='all'||kind===k).map(k=>`<div class="kindh"><h3>${esc(EN?M.KINDS[k].en:M.KINDS[k].ar)}</h3><span class="mute">${M.CATS.filter(c=>c.kind===k).length} ${L('أقسام','categories')}</span></div><div class="cats">${M.CATS.filter(c=>c.kind===k).map(catTile).join('')}</div>`).join('');
  const r2=box.querySelector('.prail');if(r2&&sl)r2.scrollLeft=sl}
// the same product from several origins or suppliers ("fam" in the item details) is shown once, with its prices compared
const fams={};all.forEach(s=>{const f=s.d&&s.d.fam;if(f)(fams[f]=fams[f]||[]).push(s)});
const famPick={};
const vLabel=s=>[EN?s.d.origin_en||s.d.origin:s.d.origin,EN?s.d.quality_en||s.d.quality:s.d.quality].filter(Boolean).join(' · ')||s.c;
function units(list){const seen=new Set(),out=[];list.forEach(s=>{const f=s.d&&s.d.fam;if(f&&fams[f]&&fams[f].length>1){if(seen.has(f))return;seen.add(f);out.push(fams[f])}else out.push(s)});return out}
function famCard(vs){const sorted=vs.slice().sort((a,b)=>a.p-b.p),lo=sorted[0].p,hi=sorted[sorted.length-1].p,f=vs[0].d.fam,pick=byCode[famPick[f]]||sorted[0],q=cart.get(pick.c)||0,inCart=vs.filter(s=>cart.has(s.c));
  return `<div class="item fam" data-fam="${f}"><div class="t"><b>${esc(vs[0].n)}</b><span class="spec">${L(`${vs.length} مصادر للمقارنة`,`${vs.length} sources to compare`)} · ${fmt(lo)}${lo!==hi?' – '+fmt(hi):''} ${CUR} ${esc(vs[0].u)}</span><small>${esc(vs[0].gn||catName(vs[0].cat))}</small></div>
   <label class="vsel"><span>${L('اختر المصدر','Choose the source')}</span><select data-fsel="${f}">${sorted.map(s=>`<option value="${s.c}" ${s===pick?'selected':''}>${esc(vLabel(s))} · ${fmt(s.p)} ${CUR}${s.p===lo&&lo!==hi?' · '+L('الأرخص','cheapest'):''}${s.d.st==='out'?' · '+L('غير متوفر','out of stock'):''}</option>`).join('')}</select></label>
   <div class="p">${priceHTML(pick)}${pick.d.st==='out'?`<span class="oos">${L('غير متوفر حالياً','Out of stock')}</span>`:q?qtyHTML(pick,q):`<button type="button" class="add" data-add="${pick.c}" aria-label="${esc(T.add+' '+pick.n+' '+vLabel(pick))}">${T.add}</button>`}</div>
   <details class="cmp"><summary>${L('قارن الأسعار','Compare prices')}</summary><table><thead><tr><th>${L('المنشأ والجودة','Origin and quality')}</th><th>${L('السعر','Price')}</th><th></th></tr></thead><tbody>${sorted.map(s=>{const n=cart.get(s.c)||0;return `<tr${s.p===lo&&lo!==hi?' class="best"':''}><td>${esc(vLabel(s))}<br><span class="code">${s.c}</span></td><td class="num">${fmt(s.p)} <small>${CUR}</small>${s.p===lo&&lo!==hi?`<br><small class="tag">${L('الأرخص','Cheapest')}</small>`:''}</td><td>${s.d.st==='out'?`<span class="oos">${L('غير متوفر','Out')}</span>`:n?qtyHTML(s,n):`<button type="button" class="add sm" data-add="${s.c}">${T.add}</button>`}</td></tr>`}).join('')}</tbody></table></details>
   ${inCart.length?`<small class="incart">${L('في سلتك: ','In your basket: ')}${inCart.map(s=>esc(vLabel(s))+' × '+cart.get(s.c)).join('، ')}</small>`:''}</div>`}
// a whole list can also be read as rows (name, specifications, unit, price), which is quicker for long categories
let VIEW='cards';try{VIEW=localStorage.getItem('jahiz_view')==='list'?'list':'cards'}catch(e){}
function rowHTML(s){const q=cart.get(s.c)||0,d=s.d||{},sp=specs(d);return `<tr${d.st==='out'?' class="out"':''}><td>${favBtn(s)}<b>${esc(s.n)}</b>${sp.length?`<br><small>${sp.map(esc).join(' · ')}</small>`:''}</td><td class="u">${esc(s.u)}</td><td class="num">${s.p?`<b>${fmt(s.p)}</b> <small>${CUR}</small>`:`<small>${ONREQ}</small>`}</td><td>${d.st==='out'?`<span class="oos">${L('غير متوفر','Out')}</span>`:q?qtyHTML(s,q):`<button type="button" class="add sm" data-add="${s.c}" aria-label="${esc(T.add+' '+s.n)}">${T.add}</button>`}</td></tr>`}
function block(list){if(VIEW==='list')return `<div class="ilist"><table><thead><tr><th>${L('الصنف','Item')}</th><th>${L('الوحدة','Unit')}</th><th>${L('السعر','Price')}</th><th></th></tr></thead><tbody>${list.slice().sort((a,b)=>a.n===b.n?a.p-b.p:0).map(rowHTML).join('')}</tbody></table></div>`;
  return `<div class="items">${units(list).map(u=>Array.isArray(u)?famCard(u):itemCard(u)).join('')}</div>`}
const viewSw=()=>`<div class="vsw" role="group" aria-label="${L('طريقة العرض','View')}"><button type="button" class="chip" data-view="cards" aria-pressed="${VIEW==='cards'}">${L('بطاقات','Cards')}</button><button type="button" class="chip" data-view="list" aria-pressed="${VIEW==='list'}">${L('قائمة','List')}</button></div>`;
// a category with groups shows a chip per group and a heading over each group's items
function catBody(c){const gs=c.groups||[];const list=c.items.map(i=>byCode[i[0]]);
  if(gs.length<2)return viewSw()+block(list);
  return `<div class="catbar"><nav class="grpnav" aria-label="${L('مجموعات القسم','Category groups')}">${gs.map((g,k)=>{const n=units(list.filter(s=>s.g===k)).length;return n?`<a class="chip" href="#g-${c.code}-${k}">${esc(EN?g[1]:g[0])} <span class="num">${n}</span></a>`:''}).join('')}</nav>${viewSw()}</div>`+
    gs.map((g,k)=>{const its=list.filter(s=>s.g===k);return its.length?`<h4 class="grph" id="g-${c.code}-${k}">${esc(EN?g[1]:g[0])}</h4>${block(its)}`:''}).join('')}
document.addEventListener('change',e=>{const f=e.target.closest('[data-fsel]');if(f){famPick[f.dataset.fsel]=f.value;render()}});
document.addEventListener('click',e=>{const v=e.target.closest('[data-view]');if(v){VIEW=v.dataset.view;try{localStorage.setItem('jahiz_view',VIEW)}catch(x){}render()}});
// ---- ready baskets: daily, weekly or monthly, with their contents and the saving against buying each item ----
let per='all';
const qtxt=q=>q<1?L(`${fmt(q*1000)} غ`,`${fmt(q*1000)} g`):`× ${fmt(q)}`;
function basketCard(b){const s=byCode[b.code],q=cart.get(b.code)||0,P=M.PERIODS[b.period]||{};
  return `<article class="bkt" data-c="${b.code}"><div class="bkt-h"><span class="bkt-per">${esc(EN?P.en:P.ar)}</span>${b.disc?`<span class="bkt-off">${L('وفّر','Save')} ${b.disc}%</span>`:''}</div>
   <h3>${esc(s.n)}</h3><p class="mute">${esc(EN?b.for_en:b.for_ar)} · <span class="code">${b.code}</span></p>
   <details><summary>${L('محتويات السلة','What is inside')} (${b.items.length})</summary><ul>${b.items.map(([c,n])=>{const it=byCode[c];return it?`<li><span>${esc(it.n)}</span><span class="num">${qtxt(n)}</span></li>`:''}).join('')}</ul></details>
   <div class="bkt-f"><span class="price">${b.disc?`<s class="num">${fmt(b.list)}</s> `:''}${fmt(b.price)} <small>${CUR} ${L('للسلة','per basket')}</small></span>${q?qtyHTML(s,q):`<button type="button" class="add" data-add="${b.code}" aria-label="${esc(T.add+' '+s.n)}">${T.add}</button>`}</div></article>`}
function renderBaskets(){const box=$('bkts');if(!box)return;
  const pb=$('periods');if(pb&&!pb.childElementCount)[['all',T.all],...Object.keys(M.PERIODS).map(k=>[k,EN?M.PERIODS[k].en:M.PERIODS[k].ar])].forEach(([k,n])=>{const b=document.createElement('button');b.type='button';b.className='chip';b.dataset.p=k;b.textContent=n;b.onclick=()=>{per=k;renderBaskets()};pb.appendChild(b)});
  pb&&pb.querySelectorAll('.chip').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===per));
  box.innerHTML=M.BASKETS.filter(b=>per==='all'||b.period===per).map(basketCard).join('')}
function setQty(c,q){if(q<=0)cart.delete(c);else cart.set(c,Math.min(99,q));save();render();renderBaskets();renderBasket()}
document.addEventListener('click',e=>{const fb=e.target.closest('[data-fav]');if(fb){const c=fb.dataset.fav,on=favs.includes(c);favs=on?favs.filter(x=>x!==c):[c,...favs].slice(0,60);saveFavs();render();toast(on?L('أُزيل من المفضلة','Removed from favourites'):L('أُضيف إلى المفضلة ★','Added to favourites ★'));const nb=document.querySelector(`[data-fav="${c}"]`);nb&&nb.focus();return}
  if(e.target.closest('[data-favall]')){let n=0;favs.forEach(c=>{const s=byCode[c];if(s&&!(s.d&&s.d.st==='out')&&s.p>0&&!cart.has(c)){cart.set(c,1);n++}});save();render();renderBaskets();renderBasket();toast(n?L(`أُضيف ${n} من المفضلة إلى السلة`,`${n} favourites added to the basket`):L('كل المفضلة في السلة','All favourites are already in the basket'));return}
  const t=e.target.closest('[data-add],[data-inc],[data-dec],[data-rm]');if(!t)return;
  if(t.dataset.add){const s=byCode[t.dataset.add];setQty(t.dataset.add,1);toast(T.added(s.n+(s.d&&s.d.fam?' ('+vLabel(s)+')':'')))}
  else if(t.dataset.inc)setQty(t.dataset.inc,(cart.get(t.dataset.inc)||0)+1);
  else if(t.dataset.dec)setQty(t.dataset.dec,(cart.get(t.dataset.dec)||0)-1);
  else if(t.dataset.rm)setQty(t.dataset.rm,0)});
$('sq')&&$('sq').addEventListener('input',()=>{open=null;render()});

// ---- routing: #cat=XX opens one category inside the shop section ----
function route(){const m=location.hash.match(/^#cat=([A-Z]{2})$/);
  if(m&&M.CATS.some(c=>c.code===m[1])){open=m[1];$('sq').value='';const c=M.CATS.find(x=>x.code===m[1]);kind=c.kind;render();$('shop').scrollIntoView({block:'start'});return}
  if(location.hash==='#shop'&&open){open=null;render()}}
addEventListener('hashchange',route);
// the one search box sits at the top of the shop: it filters as you type, and Enter (or the button) brings the results into view
$('hs')&&$('hs').addEventListener('submit',e=>{e.preventDefault();if($('hq'))$('sq').value=$('hq').value.trim();open=null;kind='all';render();$('catalog').scrollIntoView({block:'start'});$('sq').blur()});
document.querySelectorAll('[data-kind]').forEach(a=>a.addEventListener('click',()=>{kind=a.dataset.kind;open=null;$('sq').value='';render()}));

// ---- paste a shopping list: one item per line, matched to the catalogue; what is not found goes to the order notes ----
(function(){const hs=$('hs');if(!hs)return;const d=document.createElement('details');d.className='plist';
  d.innerHTML=`<summary>📝 ${L('عندك قائمة مشتريات؟ الصقها هنا ونجهّز سلتك','Have a shopping list? Paste it and we fill your basket')}</summary>
  <label for="plT" class="mute sm">${L('صنف في كل سطر، ويمكن كتابة الكمية قبله أو بعده: «2 أرز بسمتي» أو «حليب × 3»','One item per line, with the quantity before or after it: “2 basmati rice” or “milk x 3”')}</label>
  <textarea id="plT" rows="5" placeholder="${L('أرز بسمتي\n2 حليب\nطماطم','basmati rice\n2 milk\ntomatoes')}"></textarea>
  <div class="row"><button type="button" class="btn pri sm" data-plgo>${L('طابِق القائمة','Match my list')}</button></div><div id="plR" aria-live="polite"></div>`;
  hs.after(d)})();
const toLat=t=>String(t).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c));
function parseLine(line){let t=toLat(line).replace(/^[\s\-•*·▪◦]+|\s+$/g,'');let q=1;
  let m=t.match(/^(\d{1,2})\s*[x×*]?\s+(.+)$/i)||t.match(/^(.+?)\s*(?:[x×*]|:)\s*(\d{1,2})$/i)||t.match(/^(.+?)\s+(\d{1,2})$/);
  if(m){if(/^\d/.test(m[1])){q=+m[1];t=m[2]}else{t=m[1];q=+m[2]}}return {name:t.trim(),q:Math.max(1,Math.min(99,q))}}
let plRes=[];
function plMatch(){const lines=($('plT').value||'').split(/\n+/).map(x=>x.trim()).filter(Boolean).slice(0,40);
  plRes=lines.map(line=>{const {name,q}=parseLine(line);let hits=all.filter(s=>match(s,name)&&!(s.d&&s.d.st==='out')&&s.p>0);
    const nn=norm(name),rank=x=>{const t=norm(x.n);return t===nn?0:t.startsWith(nn)?1:2};hits.sort((a,b)=>rank(a)-rank(b)||a.n.length-b.n.length||a.p-b.p);return {line,name,q,s:hits[0]||null,alt:hits.slice(1,4)}});
  const found=plRes.filter(r=>r.s),miss=plRes.filter(r=>!r.s);
  $('plR').innerHTML=!plRes.length?`<p class="mute">${L('اكتب صنفاً واحداً على الأقل.','Write at least one item.')}</p>`:
   `<p><b>${L(`وجدنا ${found.length} من ${plRes.length}`,`Found ${found.length} of ${plRes.length}`)}</b></p><ul class="plr">${plRes.map((r,i)=>r.s?`<li><label><input type="checkbox" data-pli="${i}" checked><span><b>${esc(fullName(r.s))}</b> × ${r.q}<small>${esc(r.line)} · ${fmt(r.s.p*r.q)} ${CUR}</small></span></label></li>`:`<li class="miss"><span>⚠ ${esc(r.line)}<small>${L('غير موجود في المتجر، نضيفه إلى ملاحظات الطلب لنوفّره لك','Not in the shop; we will add it to your order notes and source it')}</small></span></li>`).join('')}</ul>
   <div class="row"><button type="button" class="btn pri" data-pladd>${L('أضف إلى السلة','Add to basket')}</button></div>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-plgo]')){plMatch();return}
  if(!e.target.closest('[data-pladd]'))return;let n=0;
  plRes.forEach((r,i)=>{const cb=document.querySelector(`[data-pli="${i}"]`);if(r.s&&cb&&cb.checked){cart.set(r.s.c,Math.min(99,(cart.get(r.s.c)||0)+r.q));n++}});
  const miss=plRes.filter(r=>!r.s).map(r=>r.line),note=$('oNote');
  if(miss.length&&note){const add=miss.map(x=>L('أبحث عن: ','Looking for: ')+x).filter(x=>!note.value.includes(x));if(add.length)note.value=(note.value?note.value+'\n':'')+add.join('\n')}
  save();render();renderBaskets();renderBasket();toast(L(`أضفنا ${n} صنفاً إلى السلة`+(miss.length?` و${miss.length} إلى الملاحظات`:''),`${n} items added to the basket`+(miss.length?`, ${miss.length} to the notes`:'')));
  $('plT').value='';$('plR').innerHTML='';plRes=[]});

// ---- basket and order ----
const fullName=s=>s.n+(s.d&&s.d.fam?' ('+vLabel(s)+')':'');
function basketLines(){return [...cart].map(([c,q])=>`${fullName(byCode[c])} (${c}) × ${q}`)}
function total(){let t=0;cart.forEach((q,c)=>t+=byCode[c].p*q);return t}
function renderBasket(){const n=[...cart.values()].reduce((a,b)=>a+b,0);
  const fab=$('fab');if(fab){fab.hidden=!n;fab.querySelector('.n').textContent=n;const ft=$('fabT');if(ft)ft.textContent=n?fmt(total())+' '+CUR:''}
  const bl=$('basket');if(!bl)return;
  bl.innerHTML=cart.size?[...cart].map(([c,q])=>{const s=byCode[c];return `<div class="bi"><div><b>${esc(fullName(s))}</b><small>${s.p?`${T.from} ${fmt(s.p)} ${CUR}`:ONREQ} ${esc(s.u)} · <span class="code">${c}</span></small></div>${qtyHTML(s,q)}<span class="lt num">${s.p?fmt(s.p*q):'—'}</span></div>`}).join(''):`<div class="empty">${T.bEmpty}</div>`;
  $('bTotal').textContent=fmt(total())+' '+CUR;
  // one item is enough as long as the order reaches the minimum value
  const mn=$('bMin');if(mn&&MIN){const r=Math.max(0,MIN-total());mn.hidden=false;mn.className='bmin '+(cart.size&&r?'short':cart.size?'ok':'');
    mn.textContent=!cart.size?L(`الحد الأدنى للطلب ${fmt(MIN)} ر.ق، ويمكن أن يكون صنفاً واحداً.`,`Minimum order QAR ${fmt(MIN)}; a single item is fine.`):r?L(`باقي ${fmt(Math.ceil(r))} ر.ق للوصول إلى الحد الأدنى (${fmt(MIN)} ر.ق).`,`QAR ${fmt(Math.ceil(r))} to go to reach the minimum (QAR ${fmt(MIN)}).`):L('وصلت إلى الحد الأدنى للطلب ✓','Minimum order reached ✓')}
  if(typeof renderShare==='function'){renderShare();renderHist()}
  renderBudget()}
// ---- my budget: the shopper sets a ceiling and sees what is left, or by how much the basket goes over (saved on this device) ----
var budBox=null,BUD=0;try{BUD=Math.max(0,parseInt(localStorage.getItem('jahiz_budget')||'0',10)||0)}catch(e){}
function renderBudget(){if(!budBox){const tl=$('bTotal');const tot=tl&&tl.closest('.total');if(!tot)return;
    budBox=document.createElement('div');budBox.className='bbud';budBox.id='bBud';tot.after(budBox);
    budBox.addEventListener('click',e=>{const t=e.target.closest('[data-bud]');if(!t)return;const a=t.dataset.bud;
      if(a==='edit'){budBox.dataset.edit='1';renderBudget();const i=budBox.querySelector('input');i&&i.focus();return}
      if(a==='off'){BUD=0;try{localStorage.removeItem('jahiz_budget')}catch(x){}delete budBox.dataset.edit;renderBudget();return}
      if(a==='cancel'){delete budBox.dataset.edit;renderBudget();return}});
    budBox.addEventListener('submit',e=>{e.preventDefault();const i=budBox.querySelector('input');
      const v=parseInt(String(i.value).replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d]/g,''),10)||0;
      if(v<1){i.setAttribute('aria-invalid','true');i.focus();return}
      BUD=Math.min(v,999999);try{localStorage.setItem('jahiz_budget',String(BUD))}catch(x){}delete budBox.dataset.edit;renderBudget();
      toast(L(`حُفظت ميزانيتك: ${fmt(BUD)} ${CUR} ✓`,`Budget saved: ${CUR} ${fmt(BUD)} ✓`))})}
  if(budBox.dataset.edit){budBox.className='bbud edit';
    budBox.innerHTML=`<form class="row"><label>${L('ميزانيتي لهذا الطلب','My budget for this order')} <input type="text" inputmode="numeric" dir="ltr" maxlength="7" value="${BUD||''}" placeholder="300" aria-describedby="bBudU"> <span id="bBudU">${CUR}</span></label><button class="btn sm">${L('حفظ','Save')}</button><button type="button" class="btn ghost sm" data-bud="cancel">${L('إلغاء','Cancel')}</button></form>`;return}
  if(!BUD){budBox.className='bbud';budBox.innerHTML=`<button type="button" class="linkbtn" data-bud="edit">🎯 ${L('حدّد ميزانيتك لتعرف المتبقي وأنت تتسوق','Set a budget to see what is left as you shop')}</button>`;return}
  const t=total(),left=BUD-t,pc=Math.min(100,Math.round(t/BUD*100)),over=left<0;
  let tip='';if(over&&cart.size){let mx=null;cart.forEach((q,c)=>{const v=byCode[c].p*q;if(!mx||v>mx.v)mx={c,v}});
    if(mx)tip=`<small>${L('أعلى بند في سلتك: ','Your largest line: ')}${esc(fullName(byCode[mx.c]))} (${fmt(mx.v)} ${CUR})</small>`}
  budBox.className='bbud'+(over?' over':pc>=85?' near':'');
  budBox.innerHTML=`<div class="bt"><span>${L('ميزانيتك','Your budget')} <b class="num">${fmt(BUD)} ${CUR}</b></span><span class="${over?'neg':''}">${over?L(`تجاوزتها بـ <b class="num">${fmt(Math.ceil(-left))} ${CUR}</b>`,`Over by <b class="num">${CUR} ${fmt(Math.ceil(-left))}</b>`):L(`المتبقي <b class="num">${fmt(Math.floor(left))} ${CUR}</b>`,`Left <b class="num">${CUR} ${fmt(Math.floor(left))}</b>`)}</span></div>
<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}" aria-label="${L('نسبة الإجمالي من الميزانية','Basket total as a share of the budget')}"><i style="width:${pc}%"></i></div>${tip}
<div class="row"><button type="button" class="linkbtn" data-bud="edit">${L('تعديل','Edit')}</button><button type="button" class="linkbtn" data-bud="off">${L('إلغاء الميزانية','Remove budget')}</button></div>`}
// ---- share the basket: a link that rebuilds the same basket on any device (#basket=CODE:QTY,...) ----
const bMinEl=$('bMin');let shareBox=null;
if(bMinEl){shareBox=document.createElement('div');shareBox.className='bshare';shareBox.id='bShare';shareBox.hidden=true;
  shareBox.innerHTML=`<span>${L('شارك سلتك مع العائلة أو الزملاء ليكملوها أو يرسلوها:','Share your basket with family or colleagues to finish or send it:')}</span><div class="row"><button type="button" class="btn ghost sm" id="bCopy">🔗 ${L('انسخ رابط السلة','Copy basket link')}</button><a class="btn green sm" id="bWaShare" target="_blank" rel="noopener">${L('أرسلها على واتساب','Send on WhatsApp')}</a></div>`;
  bMinEl.after(shareBox)}
// ---- previous orders on this device: reorder in one tap, and delivery details remembered ----
const HKEY='jahiz_history',PKEY='jahiz_profile';let hist=[];try{hist=(JSON.parse(localStorage.getItem(HKEY)||'[]')||[]).filter(h=>h&&Array.isArray(h.items))}catch(e){}
let histBox=null;if(shareBox){histBox=document.createElement('div');histBox.className='bhist';histBox.id='bHist';histBox.hidden=true;shareBox.after(histBox)}
const dmy=t=>{const d=new Date(t),p=n=>String(n).padStart(2,'0');return p(d.getDate())+'/'+p(d.getMonth()+1)+'/'+d.getFullYear()};
function renderHist(){if(!histBox)return;const hs=hist.map((h,i)=>({h,i,items:h.items.filter(([c])=>byCode[c])})).filter(x=>x.items.length);histBox.hidden=!hs.length;if(!hs.length)return;
  histBox.innerHTML=`<b>${L('طلباتك السابقة على هذا الجهاز','Your previous orders on this device')}</b>`+hs.map(({h,i,items})=>`<div class="bh"><span><bdi class="num" dir="ltr">${dmy(h.at)}</bdi> · ${items.length} ${L('أصناف','items')}${h.ref?` · <bdi dir="ltr" style="white-space:nowrap">${esc(h.ref)}</bdi>`:''}<small>${esc(items.slice(0,3).map(([c])=>byCode[c].n).join('، ')+(items.length>3?'…':''))}</small></span><button type="button" class="btn ghost sm" data-reorder="${i}">${L('اطلب مجدداً','Order again')}</button></div>`).join('')+`<button type="button" class="linkish" id="bHistClear">${L('امسح السجل من هذا الجهاز','Clear history on this device')}</button>`}
histBox&&histBox.addEventListener('click',e=>{const b=e.target.closest('[data-reorder]');
  if(b){const h=hist[+b.dataset.reorder];let n=0;h.items.forEach(([c,q])=>{if(byCode[c]){cart.set(c,Math.max(1,Math.min(99,q|0)));n++}});save();render();renderBaskets();renderBasket();toast(L(`أُضيفت ${n} أصناف إلى سلتك ✓`,`${n} items added to your basket ✓`));return}
  if(e.target.id==='bHistClear'){hist=[];try{localStorage.removeItem(HKEY);localStorage.removeItem(PKEY)}catch(x){}renderHist()}});
function remember(ref){if(!cart.size)return;hist.unshift({at:Date.now(),ref:ref||'',items:[...cart],total:total()});hist=hist.slice(0,5);
  try{localStorage.setItem(HKEY,JSON.stringify(hist));localStorage.setItem(PKEY,JSON.stringify({n:$('oName').value.trim(),ph:$('oPhone').value.trim(),em:$('oMail').value.trim(),area:area?area.value:'',addr:$('oAddr').value.trim()}))}catch(e){}renderHist()}
function shareLink(){return location.origin+location.pathname+'#basket='+[...cart].map(([c,q])=>c+':'+q).join(',')}
function renderShare(){if(!shareBox)return;shareBox.hidden=!cart.size;if(!cart.size)return;
  const msg=L('سلة من جاهز','A basket from Jahiz')+' ('+fmt(total())+' '+CUR+'):\n'+basketLines().join('\n')+'\n\n'+L('افتحها وأكمل الطلب:','Open it and complete the order:')+' '+shareLink();
  $('bWaShare').href='https://wa.me/?text='+encodeURIComponent(msg)}
$('bCopy')&&$('bCopy').addEventListener('click',()=>{const u=shareLink(),ok=()=>toast(L('نُسخ رابط السلة ✓','Basket link copied ✓'));
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(ok,()=>prompt(L('انسخ الرابط:','Copy the link:'),u));else prompt(L('انسخ الرابط:','Copy the link:'),u)});
function openShared(){const m=location.hash.match(/^#basket=([A-Za-z0-9:,\-]+)$/);if(!m)return false;let n=0;
  m[1].split(',').forEach(x=>{const [c,q]=x.split(':');if(byCode[c]){cart.set(c,Math.max(1,Math.min(99,parseInt(q,10)||1)));n++}});
  history.replaceState(null,'','#order');
  if(n){save();renderBasket();toast(L(`أُضيفت ${n} أصناف من السلة المشتركة ✓`,`${n} items added from the shared basket ✓`));const o=$('order');o&&o.scrollIntoView({block:'start'})}
  else toast(L('رابط السلة غير صالح أو انتهت أصنافه','This basket link is invalid or its items are no longer listed'));return true}
addEventListener('hashchange',openShared);
// the floating basket button steps aside while the basket itself is on screen
const ordSec=$('order');if(ordSec&&'IntersectionObserver' in window)new IntersectionObserver(([e])=>document.body.classList.toggle('in-order',e.isIntersecting),{threshold:.1}).observe(ordSec);
const area=$('oArea');if(area)AREAS.forEach(a=>{const o=document.createElement('option');o.textContent=a;area.appendChild(o)});
const pCat=$('pCat');if(pCat)M.CATS.forEach(c=>{const o=document.createElement('option');o.value=c.code;o.textContent=`${c.icon} ${catName(c)}`;pCat.appendChild(o)});
const post=o=>fetch(CFG.API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(o)}).then(r=>r.json());
const sel=el=>el.options[el.selectedIndex].text;
// each error message is linked to its field (aria-invalid + aria-describedby), and focus moves to the first field that needs fixing
const ERR_FOR={eName:'oName',ePhone:'oPhone',eMail:'oMail',eAddr:'oAddr',eOk:'oOk',epCo:'pCo',epName:'pName',epPhone:'pPhone',epMail:'pMail',epCat:'pCat',epOk:'pOk'};
function check(id,ok,msg){const e=$(id);if(e)e.textContent=ok?'':msg;const f=$(ERR_FOR[id]);
  if(f&&e){if(ok)f.removeAttribute('aria-invalid');else f.setAttribute('aria-invalid','true');const d=(f.getAttribute('aria-describedby')||'').split(' ').filter(x=>x&&x!==id);if(!ok)d.push(id);if(d.length)f.setAttribute('aria-describedby',d.join(' '));else f.removeAttribute('aria-describedby')}
  return ok}
function focusFirstErr(form){const f=form&&form.querySelector('[aria-invalid="true"]');if(f)f.focus()}
// when an order cannot reach the server and no WhatsApp number is set, the customer is never left at a dead end:
// the basket and details stay on this device, with a retry button, an automatic retry when the connection returns, and the text to copy
function rescue(out,msg,form){let r=out.querySelector('.rescue');if(!r){r=document.createElement('div');r.className='row rescue';out.appendChild(r)}
  r.innerHTML=`<button type="button" class="btn pri sm" data-retry>${L('أعد المحاولة','Try again')}</button><button type="button" class="btn ghost sm" data-copy>${L('انسخ نص الطلب','Copy the order text')}</button>`;
  const again=()=>{window.removeEventListener('online',again);if(r.isConnected){r.remove();form.requestSubmit()}};
  r.querySelector('[data-retry]').onclick=again;window.addEventListener('online',again);
  r.querySelector('[data-copy]').onclick=()=>{const done=()=>toast(T.copied);const old=()=>{const t=document.createElement('textarea');t.value=msg;t.setAttribute('readonly','');t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}t.remove()};
    navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(msg).then(done,old):old()}}
const unrescue=out=>{const r=out.querySelector('.rescue');if(r)r.remove()};
const oF=$('oForm');
if(oF)oF.addEventListener('submit',async e=>{e.preventDefault();
  const n=$('oName').value.trim(),ph=normPhone($('oPhone').value),em=$('oMail').value.trim(),addr=$('oAddr').value.trim(),note=$('oNote').value.trim();
  const ok=[check('eName',!!n,T.eName),check('ePhone',PHONE_RE.test(ph),T.ePhone),check('eMail',!em||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em),T.eMail),
    check('eBasket',cart.size?total()>=MIN:!!note,cart.size?T.eMin(Math.ceil(MIN-total())):T.eBasket),check('eAddr',!!addr,T.eAddr),check('eOk',$('oOk').checked,T.eOk)].every(Boolean);
  if(!ok){focusFirstErr(oF);return}
  const lines=basketLines(),info=[`${L('المنطقة','Area')}: ${sel(area)}`,`${L('العنوان','Address')}: ${addr}`,`${L('موعد التوصيل','Delivery time')}: ${sel($('oWhen'))}`,`${L('طريقة الدفع','Payment')}: ${sel($('oPay'))}`];
  if(note)info.push(`${L('ملاحظات','Notes')}: ${note}`);
  if(cart.size)info.push(`${T.est}: ${fmt(total())} ${CUR}`);
  const services=[...lines,...info].join('\n');
  const msg=`${T.orderHead}\n${L('الاسم','Name')}: ${n}\n${L('الجوال','Mobile')}: ${phShow(ph)}${em?'\n'+L('البريد','Email')+': '+em:''}\n\n${services}`;
  const wa=$('oWa');wa.hidden=!WA;wa.href=`https://wa.me/${WA}?text=`+encodeURIComponent(msg);$('oOut').hidden=false;
  if(!CFG.API)remember('');
  const st=$('oState');
  unrescue($('oOut'));
  if(!CFG.API){st.className='status';if(WA){st.innerHTML=L('اضغط «أرسل الطلب على واتساب» لإكمال طلبك.','Press “Send the order on WhatsApp” to complete your order.')}else{st.textContent=T.offline;rescue($('oOut'),msg,oF)}return}
  st.className='status';st.textContent=T.sending;const btn=oF.querySelector('[type=submit]');btn.disabled=true;
  try{const j=await post({action:'request',name:n,phone:ph,email:em,type:sel($('oType')),plan:'',contact:sel($('oVia')),services,codes:[...cart.keys()],lang:EN?'en':'ar',page:location.href,hp:$('oHp').value});
    if(!j.ok)throw new Error(j.error);remember(j.id);st.className='status ok';st.innerHTML=T.sentOk(j.id,j.mailed);cart.clear();save();render();renderBasket()}
  catch(err){st.className='status bad';st.textContent=WA?T.sentFail:T.sentFailKeep;if(!WA)rescue($('oOut'),msg,oF)}
  finally{btn.disabled=false}
  $('oOut').scrollIntoView({block:'nearest'})});

// ---- partners: tiers, commission table, calculator and application ----
const tiers=$('tiers');
if(tiers)tiers.innerHTML=M.TIERS.map(t=>`<div class="tier${t.key==='plus'?' feat':''}"><h3>${esc(EN?t.en:t.ar)}</h3><div class="amt">${t.fee===0?T.free:t.fee==null?T.custom:`${fmt(t.fee)} <small>${T.perMonth}</small>`}</div><ul>${(EN?t.feat_en:t.feat_ar).map(f=>`<li>${esc(f)}</li>`).join('')}</ul><a class="btn ${t.key==='plus'?'pri':'ghost'}" href="#join" data-tier="${esc(EN?t.en:t.ar)}">${esc(T.join(EN?t.en:t.ar))}</a></div>`).join('');
document.querySelectorAll('[data-tier]').forEach(a=>a.addEventListener('click',()=>{const m=$('pMsg');if(m&&!m.value)m.value=L('مستوى الشراكة المطلوب: ','Partnership level: ')+a.dataset.tier}));
const ct=$('ctable');
if(ct)ct.innerHTML=M.COMMISSION.map(r=>`<tr><td>${esc(EN?r.en:r.ar)}</td><td class="num">${L(`من ${r.min}% إلى ${r.max}%`,`${r.min}% – ${r.max}%`)}</td></tr>`).join('');
const cR=$('cRate'),cA=$('cAmt'),cN=$('cN');
if(cR){M.COMMISSION.forEach((r,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${EN?r.en:r.ar} (${L(`${r.min} إلى ${r.max}%`,`${r.min}–${r.max}%`)})`;cR.appendChild(o)});
  const calc=()=>{const r=M.COMMISSION[cR.value],a=Math.max(0,+cA.value||0),n=Math.max(0,+cN.value||0),mid=(r.min+r.max)/2,sales=a*n,com=Math.round(sales*mid/100);
    $('cOut').innerHTML=L(`مبيعات شهرية تقديرية <b class="num">${fmt(sales)}</b> ر.ق، وعمولة جاهز نحو <b class="num">${fmt(com)}</b> ر.ق (${mid}%)، ويبقى لك <b class="num">${fmt(sales-com)}</b> ر.ق قبل تكاليفك.`,`Estimated monthly sales <b class="num">${fmt(sales)}</b> QAR; Jahiz commission about <b class="num">${fmt(com)}</b> QAR (${mid}%), leaving you <b class="num">${fmt(sales-com)}</b> QAR before your costs.`)};
  [cR,cA,cN].forEach(x=>x.addEventListener('input',calc));calc()}
const pF=$('pForm');
if(pF)pF.addEventListener('submit',async e=>{e.preventDefault();
  const co=$('pCo').value.trim(),n=$('pName').value.trim(),ph=normPhone($('pPhone').value),em=$('pMail').value.trim();
  const ok=[check('epCo',!!co,T.eCo),check('epName',!!n,T.eName),check('epPhone',PHONE_RE.test(ph),T.ePhone),check('epMail',!em||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em),T.eMail),check('epCat',!!pCat.value,T.eCat),check('epOk',$('pOk').checked,T.eOk)].every(Boolean);
  if(!ok){focusFirstErr(pF);return}
  const services=[L('طلب انضمام شريك معتمد','Partner application'),`${L('الشركة أو المتجر','Company or shop')}: ${co}`,`${L('المجال','Field')}: ${sel(pCat).replace(/^\S+\s/,'')} (${pCat.value})`,
    `${L('السجل التجاري','Commercial registration')}: ${$('pCr').value.trim()||'-'}`,`${L('مناطق التغطية','Coverage')}: ${$('pArea').value.trim()||'-'}`,`${L('حسابات التواصل','Social accounts')}: ${$('pSocial').value.trim()||'-'}`,$('pMsg').value.trim()].filter(Boolean).join('\n');
  const msg=`${T.partnerHead}\n${L('الاسم','Name')}: ${n}\n${L('الجوال','Mobile')}: ${phShow(ph)}${em?'\n'+L('البريد','Email')+': '+em:''}\n${services}`;
  $('pWa').hidden=!WA;$('pWa').href=`https://wa.me/${WA}?text=`+encodeURIComponent(msg);$('pOut').hidden=false;const st=$('pState');
  unrescue($('pOut'));
  if(!CFG.API){st.className='status';if(WA){st.textContent=L('اضغط «أرسل على واتساب» لإكمال طلب الانضمام.','Press “Send on WhatsApp” to complete your application.')}else{st.textContent=T.offline;rescue($('pOut'),msg,pF)}return}
  st.className='status';st.textContent=T.sending;const btn=pF.querySelector('[type=submit]');btn.disabled=true;
  try{const j=await post({action:'request',name:co+' - '+n,phone:ph,email:em,type:L('شريك معتمد','Partner'),plan:'',contact:'',services,codes:[pCat.value],lang:EN?'en':'ar',page:location.href,hp:$('pHp').value});
    if(!j.ok)throw new Error(j.error);st.className='status ok';st.innerHTML=T.pOk(j.id)}
  catch(err){st.className='status bad';st.textContent=WA?T.sentFail:T.sentFailKeep;if(!WA)rescue($('pOut'),msg,pF)}
  finally{btn.disabled=false}});

// ---- tracking an order by its number and the last 4 digits of the mobile ----
const tF=$('trkF');
if(tF)tF.addEventListener('submit',async e=>{e.preventDefault();const out=$('trkOut'),er=$('trkErr');er.textContent='';out.innerHTML='';
  const ref=$('trkRef').value.trim(),ph=$('trkPh').value.replace(/\D/g,'');
  if(!/^[TtRr]-?\d{1,6}$/.test(ref)||ph.length!==4){er.textContent=L('اكتب رقم الطلب كما وصلك، مثل R-0045، وآخر 4 أرقام من جوالك.','Enter the order number as we sent it, such as R-0045, and the last 4 digits of your mobile.');return}
  if(!CFG.API){er.textContent=L('التتبع غير متاح الآن. تواصل معنا على واتساب.','Tracking is not available right now. Message us on WhatsApp.');return}
  try{const r=await post({action:'track',ref,phone:ph});
    if(!r.ok){er.textContent=r.error==='rate_limited'?L('محاولات كثيرة. حاول بعد ساعة.','Too many tries. Try again in an hour.'):L('لم نجد طلباً بهذا الرقم وآخر 4 أرقام.','We could not find an order with this number and digits.');return}
    const steps=T.trkSteps[r.kind==='txn'?'txn':'req'];
    if(r.cancelled||r.closed&&r.step<3){out.innerHTML=`<p class="status bad">${L('أُغلق هذا الطلب. للاستفسار تواصل معنا.','This order was closed. Contact us for any question.')}</p>`;return}
    out.innerHTML=`<div class="panel"><b class="num">${esc(r.ref)}</b><ol class="trksteps">${steps.map((s,i)=>`<li class="${i+1<r.step?'done':i+1===r.step?'now':''}"${i+1===r.step?' aria-current="step"':''}>${esc(s)}</li>`).join('')}</ol>${r.updated?`<p class="mute">${L('آخر تحديث: ','Last update: ')}${esc(r.updated)}</p>`:''}</div>`}
  catch(x){er.textContent=L('تعذر الاتصال الآن. حاول بعد قليل.','Could not connect right now. Please try again shortly.')}});

// ---- social channels and contact links from config.js ----
const soc=$('social'),S=CFG.SOCIAL||{};
const NAMES={instagram:'Instagram',tiktok:'TikTok',snapchat:'Snapchat',x:'X',facebook:'Facebook'};
if(soc){const links=Object.entries(NAMES).filter(([k])=>/^https:\/\//.test(S[k]||'')).map(([k,n])=>`<a href="${esc(S[k])}" target="_blank" rel="noopener">${n}</a>`);
  soc.innerHTML=(WA?`<a href="https://wa.me/${WA}" target="_blank" rel="noopener">WhatsApp</a>`:'')+links.join('')}
if(WA)document.querySelectorAll('a[href^="https://wa.me/"]').forEach(a=>{if(!a.id)a.href=a.href.replace(/wa\.me\/\d*/,'wa.me/'+WA)});
document.querySelectorAll('[data-phone]').forEach(a=>{const p=CFG.PHONE||(WA?(/^974\d{8}$/.test(WA)?phShow(WA).replace(/[\u2066\u2069]/g,''):'+'+WA):'');a.textContent=(a.getAttribute('data-pre')||'')+p;a.dir='ltr';if(a.tagName==='A'){a.href=p?'tel:+'+p.replace(/\D/g,''):'tel:';a.hidden=!p}});
document.querySelectorAll('[data-mail]').forEach(a=>{const m=CFG.EMAIL||'';a.textContent=(a.getAttribute('data-pre')||'')+m;a.href='mailto:'+m;a.hidden=!m});

// ---- mobile menu ----
const bg=$('burger');if(bg)bg.onclick=()=>{const o=!document.body.classList.contains('menu-open');document.body.classList.toggle('menu-open',o);bg.setAttribute('aria-expanded',o)};
document.querySelectorAll('#nav a').forEach(a=>a.addEventListener('click',()=>{document.body.classList.remove('menu-open');bg&&bg.setAttribute('aria-expanded','false')}));

try{const pf=JSON.parse(localStorage.getItem(PKEY)||'null');if(pf){[['oName',pf.n],['oPhone',pf.ph],['oMail',pf.em],['oAddr',pf.addr]].forEach(([id,v])=>{const el=$(id);if(el&&!el.value&&v)el.value=v});if(area&&pf.area&&[...area.options].some(o=>o.value===pf.area))area.value=pf.area}}catch(e){}
render();renderBaskets();renderBasket();if(!openShared())route();
})();
