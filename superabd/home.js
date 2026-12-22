/* Superabd — organised home: hero → quick actions → continue card → tabs (chapters / counter / drugs / diseases). */
(function(){
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");css.textContent=`
.qa4{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}
.qa4 button{border:1px solid var(--line);background:var(--card);border-radius:16px;padding:10px 4px;display:flex;flex-direction:column;align-items:center;gap:6px;font-weight:700;font-size:12px;color:var(--ink);position:relative;min-height:84px;justify-content:center}
.qa4 .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;font-size:20px;background:var(--mintbg,rgba(57,214,166,.14))}
.qa4 .bd{position:absolute;top:6px;inset-inline-end:8px;background:var(--coral);color:#fff;border-radius:99px;font-size:11px;padding:1px 6px;min-width:18px}
.cont{display:flex;align-items:center;gap:12px}.cont .tx{flex:1;min-width:0}.cont .tx b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cont .go{white-space:nowrap;min-height:44px;padding:10px 14px}
.htabs{display:flex;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:5px;position:sticky;top:64px;z-index:5}
.htabs button{flex:1;border:0;background:none;border-radius:12px;padding:10px 4px;font-weight:700;font-size:13px;color:var(--ink);opacity:.7;transition:background .25s,opacity .25s}
.htabs button.on{background:var(--brand2);color:#fff;opacity:1}
.hpanel{margin-top:12px;animation:hpin .35s var(--ease,ease) both}@keyframes hpin{from{opacity:0;transform:translateY(8px)}}
.secs2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sc2{border:0;border-radius:16px;padding:12px;color:#fff;text-align:start;display:flex;gap:10px;align-items:center;min-height:72px;position:relative;overflow:hidden}
.sc2 svg{width:30px;height:30px;flex:none;opacity:.95}.sc2 .t{flex:1;min-width:0}.sc2 b{display:block;font-size:14px;line-height:1.3}.sc2 small{opacity:.85;font-size:11px}
.sc2 .pb{height:4px;border-radius:9px;background:rgba(255,255,255,.3);margin-top:6px;overflow:hidden}.sc2 .pb i{display:block;height:100%;background:#fff;border-radius:9px}
.lst{background:var(--card);border:1px solid var(--line);border-radius:18px;overflow:hidden}
.lr{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;padding:12px 14px;text-align:start;color:var(--ink);border-top:1px solid var(--line)}
.lr:first-child{border-top:0}.lr .ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;font-size:21px;background:var(--mintbg,rgba(57,214,166,.14));flex:none}
.lr{min-height:0!important;line-height:1.35}.lr .t{flex:1;min-width:0}.lr b{display:block;font-size:15px}.lr small{display:block}.lr small{opacity:.65;font-size:12px}
.lr .pc{font-size:12px;font-weight:700;opacity:.75}.lr .ch{opacity:.35;font-size:18px}
.lgrp{font-size:17px;font-weight:800;margin:22px 4px 10px}`;document.head.appendChild(css);

const P=()=>{try{return JSON.parse(localStorage.getItem("otc-progress")||"{}").done||{}}catch(_){return{}}};
const doneIn=k=>Object.keys(P()).filter(x=>x.startsWith(k+":")).length;
const pct=(a,b)=>b?Math.round(a*100/b):0;
const GROUPS={
 counter:[["cases","🧑‍⚕️","حالات الكاونتر","يسأل إيه ويصرف إيه",()=>CASES.length],["ddx","🧭","التشخيص التفريقي","الشائع وعلامات الخطر",()=>DDX.length],["er","🚨","حالات خطيرة","اعرف تحوّل إمتى",()=>ER.length],["dose","🧮","جرعات الأطفال","احسب بالوزن",null],["tips","💡","نصايح وأسئلة سريعة","كروت سريعة",()=>TIPS.length]],
 drugs:[["brands","🏷️","الأسماء التجارية المصري","أشهر براندات السوق",()=>BR.length],["preg","🤰","الحمل والرضاعة","الآمن والممنوع",()=>PREG.length],["fridge","❄️","أدوية التلاجة","إيه اللي يتحفظ 2-8°",null],["vit","💊","الفيتامينات والمعادن","فايدته ونقصه وبراندات",()=>VIT.length]],
 dis:[["chronic","❤️","الأمراض المزمنة","شرح + الأدوية بتعمل إيه",()=>CH.length],["enc","📚","موسوعة الأمراض","إزاي بيتعالج",()=>ENC.length],["labs","🧪","التحاليل","إمتى تحلل من الأعراض",()=>LABS.length]]};
const TABS=[["ch","📖 الفصول"],["counter","⚕️ الكاونتر"],["drugs","💊 الأدوية"],["dis","🩺 الأمراض"]];
let tab=(()=>{try{return localStorage.getItem("otc-htab")||"ch"}catch(_){return"ch"}})();

const row=([k,ic,t,sub,tot])=>{const n=tot?tot():0,d=tot?doneIn(k):0;
 return `<button class="lr" data-go="${k}"><span class="ic">${ic}</span><span class="t"><b>${t}</b><small>${n?n+" · ":""}${sub}</small></span>${n&&d?`<span class="pc">${pct(d,n)}%</span>`:""}<span class="ch">‹</span></button>`};
function chapters(){const done=P();return `<div class="secs2">${SECTIONS.map(s=>{const cs=CONDS.filter(c=>c.s===s.id),d=cs.filter(c=>done["c:"+c.id]).length;
 const art=(document.querySelector(`.sec[data-go="sec-${s.id}"] svg`)||{}).outerHTML||"";
 return `<button class="sc2" data-go="sec-${s.id}" style="background:${s.c}">${art}<span class="t"><b>${s.ar}</b><small>${cs.length} حالة${d?` · ${pct(d,cs.length)}%`:""}</small><div class="pb"><i style="width:${pct(d,cs.length)}%"></i></div></span></button>`}).join("")}</div>`}
const panel=()=>tab==="ch"?chapters():`<div class="lst">${GROUPS[tab].map(row).join("")}</div>`;

const _home=V.home;
V.home=function(){const h=_home();const hero=h.slice(0,h.indexOf("</section>")+10);
 const due=(h.match(/<span class="n">(\d+)<\/span><b>كارت مراجعة/)||[0,0])[1];
 const done=P();const tot=CONDS.length,d=CONDS.filter(c=>done["c:"+c.id]).length;
 const next=CONDS.find(c=>!done["c:"+c.id]);
 /* hidden copy of the old chapter art, so the compact cards can reuse the drawings */
 const art=(h.match(/<div class="secs"[\s\S]*?<\/div>\s*<div class="h2"/)||[""])[0].replace(/<div class="h2"$/,"");
 return `${hero}
 <div class="h2" style="--i:1;margin-top:18px">📖 الفصول <small>${d} من ${tot} درس (${pct(d,tot)}%)</small></div>
 ${next?`<div class="card cont" id="allpg" style="--i:1;margin-bottom:12px"><div class="tx"><small class="note">الدرس اللي عليه الدور</small><b>${e(next.ar)}</b><div class="pgb" style="margin-top:8px"><i style="width:${pct(d,tot)}%"></i></div></div><button class="btn go" data-go="cond-${next.id}">كمّل ›</button></div>`:`<div id="allpg"></div>`}
 <div id="hpanel" style="--i:2">${chapters()}</div>
 <div class="lgrp" style="--i:3">⚕️ الكاونتر</div><div class="lst" style="--i:3">${GROUPS.counter.map(row).join("")}</div>
 <div class="lgrp" style="--i:4">💊 الأدوية</div><div class="lst" style="--i:4">${GROUPS.drugs.map(row).join("")}</div>
 <div class="lgrp" style="--i:4">🩺 الأمراض</div><div class="lst" style="--i:4">${GROUPS.dis.map(row).join("")}</div>
 <div class="lgrp" style="--i:5">🧰 أدوات</div>
 <div class="qa4" style="--i:5">
  <button data-go="rx"><span class="ic">📷</span>قارئ الروشتة</button>
  <button data-go="game-counter"><span class="ic">⚕️</span>شيفت</button>
  <button data-go="review"><span class="ic">🔁</span>مراجعة${+due?`<span class="bd">${due}</span>`:""}</button>
  <button data-go="ai"><span class="ic">✨</span>ذكاء اصطناعي</button></div>
 <div hidden id="hart">${art}</div>
 <p class="note" style="--i:5;margin-top:16px">للتعليم بس. الأسماء التجارية والأسعار من داتاسيت الأدوية المصرية (منتصف 2026)، واتأكد من حالة الـ OTC على قوايم هيئة الدواء. <b>· إصدار 15</b></p>`};
document.addEventListener("click",ev=>{const b=ev.target.closest("[data-htab]");if(!b)return;tab=b.dataset.htab;try{localStorage.setItem("otc-htab",tab)}catch(_){}
 document.querySelectorAll("[data-htab]").forEach(x=>{x.classList.toggle("on",x===b);x.setAttribute("aria-selected",x===b)});const p=document.getElementById("hpanel");if(p){p.innerHTML=panel();p.style.animation="none";p.offsetHeight;p.style.animation=""}});
/* chapter art lives in the hidden copy; fill the compact cards once the page is on screen */
new MutationObserver(()=>{const p=document.getElementById("hpanel");if(p&&!p.dataset.art&&document.getElementById("hart")){p.dataset.art=1;p.innerHTML=chapters()}}).observe(document.getElementById("app"),{childList:true});
if(!location.hash||location.hash==="#home")render();
})();
