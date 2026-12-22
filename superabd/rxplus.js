/* Superabd — prescription reader extras: many ways to get a reading, so it never just "stops".
   Editor (rotate / crop / enhance), on-device read, type-it-yourself, send to any AI app + paste the reply,
   paste from clipboard, share-to-app, offline queue, history, retry panel. */
(function(){
const $=s=>document.querySelector(s);const A=()=>window.RXAPI||{};const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LSJ={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
const css=document.createElement("style");css.textContent=`
.rxtools{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}.rxtools .btn{font-size:14px;padding:10px 8px;min-height:46px}
.rxed{position:relative;touch-action:none;border-radius:14px;overflow:hidden;background:#0a3b35;margin:10px 0}.rxed canvas{display:block;width:100%;height:auto}
.rxsel{position:absolute;border:2px dashed #39d6a6;background:rgba(57,214,166,.15);pointer-events:none;border-radius:6px}
.rxrow{display:flex;gap:8px;flex-wrap:wrap}.rxrow .btn{flex:1;min-width:120px}
.rxta{width:100%;min-height:120px;border:1px solid var(--line);border-radius:12px;padding:10px;font:inherit;background:var(--card);color:var(--ink);direction:ltr}
.rxhist{display:flex;justify-content:space-between;align-items:center;gap:8px}
.rxbig{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:110px;border-radius:16px;border:2px dashed var(--line);font-weight:700;cursor:pointer;color:var(--ink)}
.rxbig span{font-size:30px}.rxbig.pri{background:var(--brand2);border:0;color:#fff}
.rxmore{margin-top:12px}.rxmore summary{cursor:pointer;font-size:13px;opacity:.7;list-style:none}
#rxout{margin-top:14px;scroll-margin-top:84px}`;document.head.appendChild(css);

/* ---------- state ---------- */
let orig=null,bmp=null,rot=0,crop=null,enh=false;
const out=()=>$("#rxout");
async function setFile(f){orig=f;rot=0;crop=null;enh=false;try{bmp=await createImageBitmap(f)}catch(_){bmp=null}}
function drawBase(){if(!bmp)return null;const sw=rot%180?bmp.height:bmp.width,sh=rot%180?bmp.width:bmp.height;const k=Math.min(1,2200/Math.max(sw,sh));
 const c=document.createElement("canvas");c.width=Math.round(sw*k);c.height=Math.round(sh*k);const g=c.getContext("2d");g.translate(c.width/2,c.height/2);g.rotate(rot*Math.PI/180);
 const w=bmp.width*k,h=bmp.height*k;g.drawImage(bmp,-w/2,-h/2,w,h);return c}
async function editedFile(){const c=drawBase();if(!c)return orig;let src=c;
 if(crop&&crop.w>0.04&&crop.h>0.03){const x=Math.round(crop.x*c.width),y=Math.round(crop.y*c.height),w=Math.round(crop.w*c.width),h=Math.round(crop.h*c.height);src=document.createElement("canvas");src.width=w;src.height=h;src.getContext("2d").drawImage(c,x,y,w,h,0,0,w,h)}
 let f=await new Promise(r=>src.toBlob(b=>r(new File([b],"rx.jpg",{type:"image/jpeg"})),"image/jpeg",0.92));
 if(enh&&window.rxEnhance){try{f=await window.rxEnhance(f)}catch(_){}}return f}

/* ---------- 1) editor before reading ---------- */
/* picking a photo starts reading right away; crop/rotate is optional from the result */
window.rxStart=async function(f){await setFile(f);if(!navigator.onLine){await queueSave(f);return localNow(f)}A().readRx(f)};
function editor(){const o=out();if(!o)return;
 o.innerHTML=`<div class="card"><h3><i></i>جهّز الصورة</h3><p class="note" style="margin-top:0">اسحب بصباعك على جزء الأدوية عشان تقصّه (اختياري) — القص بيخلي القراءة أدق وأسرع.</p>
 <div class="rxed" id="rxed"><canvas id="rxcv"></canvas><div class="rxsel" id="rxsel" hidden></div></div>
 <div class="rxrow"><button class="btn alt" data-rx="rotl">↺ لف</button><button class="btn alt" data-rx="rotr">↻ لف</button><button class="btn alt" data-rx="enh" aria-pressed="${enh}">${enh?"✅":"✨"} تحسين الخط</button><button class="btn alt" data-rx="clr">إلغاء القص</button></div>
 <div class="rxrow" style="margin-top:10px"><button class="btn" data-rx="go" style="flex:2">🔍 اقرا الروشتة</button></div>
 <div class="rxtools"><button class="btn alt" data-rx="local">📴 اقرا على الفون (من غير نت)</button><button class="btn alt" data-rx="ext">🤖 ابعتها لتطبيق ذكاء اصطناعي</button></div>
 ${!navigator.onLine?`<p class="note">📶 مفيش نت — الصورة اتحفظت، وهتتقرا لوحدها لما النت يرجع.</p>`:""}</div>`;
 paint();bindCrop()}
function paint(){const cv=$("#rxcv");if(!cv)return;const c=drawBase();if(!c){cv.width=10;cv.height=10;return}cv.width=c.width;cv.height=c.height;cv.getContext("2d").drawImage(c,0,0);
 if(enh){const g=cv.getContext("2d"),im=g.getImageData(0,0,cv.width,cv.height),d=im.data;for(let i=0;i<d.length;i+=4){const v=Math.min(d[i],d[i+1],d[i+2]);const w=v>150?255:Math.max(0,v*1.4-60);d[i]=d[i+1]=d[i+2]=w}g.putImageData(im,0,0)}
 const s=$("#rxsel");if(s){if(crop){s.hidden=false;Object.assign(s.style,{left:crop.x*100+"%",top:crop.y*100+"%",width:crop.w*100+"%",height:crop.h*100+"%"})}else s.hidden=true}}
function bindCrop(){const box=$("#rxed");if(!box)return;let st=null;
 const pt=ev=>{const r=box.getBoundingClientRect();return{x:Math.min(1,Math.max(0,(ev.clientX-r.left)/r.width)),y:Math.min(1,Math.max(0,(ev.clientY-r.top)/r.height))}};
 box.addEventListener("pointerdown",ev=>{st=pt(ev);box.setPointerCapture(ev.pointerId);crop={x:st.x,y:st.y,w:0,h:0};paint()});
 box.addEventListener("pointermove",ev=>{if(!st)return;const p=pt(ev);crop={x:Math.min(st.x,p.x),y:Math.min(st.y,p.y),w:Math.abs(p.x-st.x),h:Math.abs(p.y-st.y)};paint()});
 const end=()=>{st=null;if(crop&&(crop.w<0.04||crop.h<0.03))crop=null;paint()};box.addEventListener("pointerup",end);box.addEventListener("pointercancel",end)}

/* ---------- 2) on-device read ---------- */
async function localNow(f){const o=out();o.innerHTML=`<div class="card aiwait rxprog"><div class="rxph"><b>📴 بقرا على الفون...</b><b id="rxpc">0%</b></div><div class="rxpb"><i id="rxpf"></i></div><p class="note" style="margin:8px 0 0">أول مرة بتاخد وقت أطول عشان بينزّل أداة القراءة.</p></div>`;o.scrollIntoView({behavior:"smooth",block:"start"});
 const t0=Date.now(),tm=setInterval(()=>{const p=Math.min(95,Math.round(95*(1-Math.exp(-(Date.now()-t0)/3000))));const a=document.getElementById("rxpf"),b=document.getElementById("rxpc");if(!a){clearInterval(tm);return}a.style.width=p+"%";b.textContent=p+"%"},200);
 try{const j=await window.rxLocalRead(f);clearInterval(tm);done(j,"on-device")}catch(er){o.innerHTML=`<div class="card rf"><p style="margin:0">القراءة على الفون محتاجة نت أول مرة بس عشان تنزّل الأداة. اكتب الأسامي بإيدك تحت.</p></div>`+failHtml()}}
function done(j,who){A().setRX(j);try{window.onRxDone(j,who)}catch(_){}out().innerHTML=A().rxHtml(j)+`<p class="note" style="text-align:center">اتقرت بـ ${e(who)}</p>`+(j._local?failHtml(true):"");out().scrollIntoView({behavior:"smooth",block:"start"})}

/* ---------- 3) type it yourself ---------- */
function typeBox(prefill){return `<div class="card"><h3><i></i>✍️ اكتب اللي شايفه</h3><p class="note" style="margin-top:0">اكتب كل دوا في سطر زي ما هو مكتوب، حتى لو مش متأكد من الحروف (مثلًا: augmntin 1g). التطبيق هيلاقي أقرب أدوية مصرية.</p>
 <textarea class="rxta" id="rxtype" placeholder="Augmentin 1g&#10;Cataflam 50&#10;Otrivin">${e(prefill||"")}</textarea><button class="btn" data-rx="match" style="width:100%;margin-top:8px">🔎 دوّر على الأدوية</button></div>`}
function matchTyped(){const t=($("#rxtype")||{}).value||"";if(!t.trim())return;A().loadDB&&A().loadDB().then(()=>{const j=window.rxMatchText(t);
 /* lines the fuzzy matcher missed still show, so the database search under each card can help */
 const seen=new Set(j.items.map(x=>x.as_written));t.split(/\n+/).map(x=>x.trim()).filter(x=>x.length>2).forEach(l=>{const w=l.split(/\s+/)[0].toUpperCase();if(!j.items.some(x=>l.toUpperCase().includes(x.as_written))&&!seen.has(w))j.items.push({as_written:l,brand_guess:l,alternatives:[],confidence:0.4,reason_eg:"زي ما كتبته"})});
 j.doctor.specialty_eg="—";j.items.forEach(x=>{x.confidence=Math.max(x.confidence||0,0.7);if(/على الجهاز/.test(x.reason_eg||""))x.reason_eg="أقرب اسم مصري للي كتبته"});done(j,"اللي انت كتبته")})}

/* ---------- 4) send to any AI app, paste the reply ---------- */
const EXT_PROMPT=`Read this Egyptian handwritten prescription. Do not write the patient's name. Reply ONLY with JSON:
{"doctor":{"name":"","specialty":"","specialty_eg":"specialty in Egyptian Arabic"},"diagnosis_eg":"","items":[{"as_written":"","brand_guess":"Egyptian brand","alternatives":["",""],"active_ingredient":"","strength":"","form":"","sig_eg":"dose in Egyptian Arabic","purpose_eg":"","confidence":0.0}],"warnings_eg":[]}`;
async function extSend(){const f=await editedFile();let shared=false;
 try{await navigator.clipboard.writeText(EXT_PROMPT)}catch(_){}
 try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],text:EXT_PROMPT});shared=true}}catch(er){if(er&&er.name==="AbortError")shared=true}
 if(!shared){const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download="roshetta.jpg";document.body.appendChild(a);a.click();a.remove()}
 out().innerHTML=`<div class="card"><h3><i></i>🤖 خليه يقراها في تطبيق تاني — ببلاش ومن غير حدود</h3><ol class="b" style="line-height:1.9">
 <li>${shared?"اختار تطبيق Gemini أو ChatGPT أو Claude من قايمة المشاركة.":"الصورة نزلت على جهازك — افتح Gemini أو ChatGPT أو Claude وارفعها."}</li>
 <li>الطلب اتنسخ — الصقه مع الصورة وابعت.</li><li>انسخ الرد كله وارجع الصقه هنا.</li></ol>
 <button class="btn alt" data-rx="copyp" style="width:100%">📋 انسخ الطلب تاني</button>
 <textarea class="rxta" id="rxpaste" style="margin-top:10px" placeholder="الصق الرد هنا"></textarea><button class="btn" data-rx="parse" style="width:100%;margin-top:8px">✅ اعرض القراءة</button></div>`}
function parsePasted(){const t=($("#rxpaste")||{}).value||"";if(!t.trim())return;let j=null;try{j=window.rxParse(t)}catch(_){}
 A().loadDB&&A().loadDB().then(()=>{if(!j||!Array.isArray(j.items)){j=window.rxMatchText(t);j.warnings_eg=["الرد ماكانش بالشكل المطلوب، فطلّعت منه أسماء الأدوية اللي تشبه الأدوية المصرية."]}done(j,"تطبيق ذكاء اصطناعي تاني")})}

/* ---------- 5) offline queue (IndexedDB) ---------- */
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open("superabd",1);r.onupgradeneeded=()=>r.result.createObjectStore("kv");r.onsuccess=()=>ok(r.result);r.onerror=no});
async function queueSave(f){try{const d=await idb();d.transaction("kv","readwrite").objectStore("kv").put(f,"pending")}catch(_){}}
async function queueTake(){try{const d=await idb();return await new Promise(ok=>{const t=d.transaction("kv","readwrite"),s=t.objectStore("kv"),g=s.get("pending");g.onsuccess=()=>{s.delete("pending");ok(g.result||null)};g.onerror=()=>ok(null)})}catch(_){return null}}
addEventListener("online",async()=>{const f=await queueTake();if(!f)return;if(location.hash!=="#rx")location.hash="rx";setTimeout(async()=>{await setFile(f);A().readRx(await editedFile())},400)});

/* ---------- 6) paste from clipboard + share-to-app ---------- */
document.addEventListener("paste",ev=>{if(location.hash!=="#rx")return;const it=[...(ev.clipboardData&&ev.clipboardData.items||[])].find(i=>i.type.startsWith("image/"));if(it){ev.preventDefault();window.rxStart(it.getAsFile())}});
async function pasteBtn(){try{const items=await navigator.clipboard.read();for(const it of items){const t=it.types.find(x=>x.startsWith("image/"));if(t){const b=await it.getType(t);return window.rxStart(new File([b],"pasted.png",{type:t}))}}alert("مفيش صورة منسوخة. انسخ صورة الروشتة الأول (من الواتساب مثلًا).")}catch(_){alert("الفون مش سامح بالقراءة من الحافظة — استخدم «ارفع صورة» أو شارك الصورة لـ Superabd.")}}
async function takeShared(){if(!/shared/.test(location.search+location.hash))return;try{const c=await caches.open("superabd-share");const r=await c.match("shared-image");if(r){const b=await r.blob();await c.delete("shared-image");history.replaceState(null,"",location.pathname+"#rx");if(window.render)render();setTimeout(()=>window.rxStart(new File([b],"shared.jpg",{type:b.type||"image/jpeg"})),300)}}catch(_){}}

/* ---------- 7) history ---------- */
window.onRxDone=function(j,who){setTimeout(()=>{const o=out();if(o&&orig&&!o.querySelector("[data-rx=edit]"))o.insertAdjacentHTML("beforeend",`<div class="rxrow" style="margin-top:6px"><button class="btn alt" data-rx="edit">✂️ قص أو لف وأعد القراءة</button><button class="btn alt" data-rx="local">📴 قارن بقراءة الفون</button></div>`)},0);const h=LSJ.get("otc-rxhist",[]);const slim=Object.assign({},j);delete slim.raw_lines;
 h.unshift({t:Date.now(),who:who||(window.aiStatus&&aiStatus.last)||"",sp:(j.doctor&&(j.doctor.specialty_eg||j.doctor.specialty))||"",n:(j.items||[]).map(x=>x.brand_guess||x.as_written).filter(Boolean).slice(0,4).join("، "),j:slim});LSJ.set("otc-rxhist",h.slice(0,15))};
function histHtml(){const h=LSJ.get("otc-rxhist",[]);if(!h.length)return `<div class="card"><p class="note" style="margin:0">لسه مفيش قراءات محفوظة.</p></div>`;
 return `<div class="card"><h3><i></i>🕘 القراءات السابقة</h3>${h.map((x,i)=>`<div class="rxhist" style="border-top:1px solid var(--line);padding:8px 0"><div><b class="en">${e(x.n||"—")}</b><div class="note">${e(x.sp)} · ${new Date(x.t).toLocaleString("ar-EG",{dateStyle:"short",timeStyle:"short"})}</div></div><button class="btn alt" data-rxh="${i}" style="min-height:40px;padding:6px 12px">افتح</button></div>`).join("")}
 <button class="btn alt" data-rx="hclr" style="width:100%;margin-top:8px;color:var(--coral)">مسح السجل</button></div>`}

/* ---------- 8) tools strip + failure panel ---------- */
window.rxToolsHtml=()=>{const ps=window.aiProviders?aiProviders().filter(p=>p.on):[];
 return `<div class="lgrp">طرق تانية</div><div class="lst">
 <button class="lr" data-rx="type"><span class="ic">✍️</span><span class="t"><b>اكتب الأسامي بإيدك</b><small>حتى لو بأخطاء إملائية</small></span><span class="ch">‹</span></button>
 <button class="lr" data-rx="extpick"><span class="ic">🤖</span><span class="t"><b>اقرا بتطبيق ذكاء اصطناعي</b><small>Gemini أو ChatGPT اللي عندك — ببلاش ومن غير حدود</small></span><span class="ch">‹</span></button>
 <button class="lr" data-rx="paste"><span class="ic">📋</span><span class="t"><b>الصق صورة منسوخة</b><small>من الواتساب مثلًا</small></span><span class="ch">‹</span></button>
 <button class="lr" data-rx="hist"><span class="ic">🕘</span><span class="t"><b>القراءات السابقة</b><small>آخر 15 روشتة</small></span><span class="ch">‹</span></button>
 <button class="lr" data-go="ai"><span class="ic">🔑</span><span class="t"><b>مفاتيح الذكاء الاصطناعي</b><small>${ps.length?ps.map(p=>(p.bad?"❌":p.cooling?"⏳":"✅")+" "+p.name).join(" · "):"مفيش مفاتيح — هيقرا على الفون بس"}</small></span><span class="ch">‹</span></button></div>`};
function failHtml(soft){return `<div class="card"><h3><i></i>${soft?"عايز قراءة أدق؟":"جرّب طريقة تانية"}</h3><div class="rxtools">
 ${orig?`<button class="btn" data-rx="retry">🔁 جرّب تاني</button><button class="btn alt" data-rx="edit">✂️ قص جزء الأدوية</button><button class="btn alt" data-rx="local">📴 اقرا على الفون</button><button class="btn alt" data-rx="ext">🤖 تطبيق ذكاء اصطناعي</button>`:""}
 <button class="btn alt" data-rx="type">✍️ اكتبها بإيدك</button><button class="btn alt" data-go="ai">🔑 ضيف مفتاح تاني</button></div></div>`}
window.rxFailHtml=()=>failHtml(false);

let pickExt=false;
document.addEventListener("click",async ev=>{const b=ev.target.closest("[data-rx],[data-rxh]");if(!b)return;
 if(b.dataset.rxh){const x=LSJ.get("otc-rxhist",[])[+b.dataset.rxh];if(x){A().setRX(x.j);out().innerHTML=A().rxHtml(x.j)+`<p class="note" style="text-align:center">قراءة محفوظة (${e(x.who)})</p>`}return}
 const a=b.dataset.rx;
 if(a==="rotl"){rot=(rot+270)%360;crop=null;paint()}else if(a==="rotr"){rot=(rot+90)%360;crop=null;paint()}
 else if(a==="enh"){enh=!enh;b.innerHTML=(enh?"✅":"✨")+" تحسين الخط";paint()}else if(a==="clr"){crop=null;paint()}
 else if(a==="go"||a==="retry"){if(!orig)return;const f=await editedFile();if(!navigator.onLine){await queueSave(f);return localNow(f)}A().readRx(f)}
 else if(a==="edit"){if(orig)editor()}
 else if(a==="local"){if(orig)localNow(await editedFile())}
 else if(a==="ext"){if(orig)extSend()}
 else if(a==="extpick"){pickExt=true;const i=document.getElementById("rxgal");if(i)i.click()}
 else if(a==="copyp"){try{await navigator.clipboard.writeText(EXT_PROMPT);b.textContent="✅ اتنسخ"}catch(_){}}
 else if(a==="parse")parsePasted();
 else if(a==="type"){out().innerHTML=typeBox();$("#rxtype").focus()}
 else if(a==="match")matchTyped();
 else if(a==="paste")pasteBtn();
 else if(a==="hist")out().innerHTML=histHtml();
 else if(a==="hclr"){LSJ.set("otc-rxhist",[]);out().innerHTML=histHtml()}});
/* "read with another AI app" picks a photo, then goes straight to the share step */
const _start=window.rxStart;window.rxStart=async f=>{if(pickExt){pickExt=false;await setFile(f);return extSend()}return _start(f)};
addEventListener("hashchange",()=>{if(location.hash==="#rx")queueTake().then(f=>{if(f&&navigator.onLine){setTimeout(async()=>{await setFile(f);A().readRx(await editedFile())},300)}else if(f)queueSave(f)})});
takeShared();
addEventListener("hashchange",()=>{if(location.hash==="#rx")setTimeout(()=>window.rxWarmOCR&&rxWarmOCR(),1500)});if(location.hash==="#rx")setTimeout(()=>window.rxWarmOCR&&rxWarmOCR(),1500);
if(window.render&&location.hash==="#rx")render();
})();
