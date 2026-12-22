/* Superabd — Apple-style layer: grouped lists, segmented controls, bottom sheet.
   1) XP: levels, fair rules (no farming), XP page.  2) Chapter: separate "Mind map" tab with a sheet per lesson.
   3) Drug pages: organised into sections & tabs instead of walls of text. */
(function(){
const H=window.UIH;const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");css.textContent=`
:root{--sep:rgba(60,60,67,.14);--lab2:rgba(60,60,67,.6);--fill:rgba(120,120,128,.12)}
@media (prefers-color-scheme:dark){:root:not([data-theme=light]){--sep:rgba(84,84,88,.55);--lab2:rgba(235,235,245,.6);--fill:rgba(120,120,128,.24)}}
.ig{margin:18px 0 0}.ig>.hd{font-size:13px;font-weight:600;color:var(--lab2);margin:0 16px 6px;letter-spacing:.2px}
.ig>.ft{font-size:12px;color:var(--lab2);margin:6px 16px 0;line-height:1.5}
.ig>.bx{background:var(--card);border-radius:14px;overflow:hidden;box-shadow:0 1px 0 var(--sep)}
.ir{display:flex;align-items:center;gap:12px;width:100%;min-height:50px;padding:10px 16px;border:0;background:none;text-align:start;color:var(--ink);font:inherit;position:relative;text-decoration:none}
.ir+.ir:before{content:"";position:absolute;top:0;inset-inline-end:0;inset-inline-start:58px;height:1px;background:var(--sep)}
.ir.noic+.ir:before,.ir.noic:before{inset-inline-start:16px}
.ir .ic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;font-size:16px;flex:none;color:#fff}
.ir .t{flex:1;min-width:0}.ir .t b{display:block;font-weight:600;font-size:15px;line-height:1.35}.ir .t small{display:block;color:var(--lab2);font-size:13px;line-height:1.45;margin-top:2px}
.ir .v{color:var(--lab2);font-size:15px;text-align:end;max-width:55%}.ir .chev{color:var(--lab2);opacity:.6;font-size:20px;line-height:1}
.ir.tx{display:block}.ir.tx p{margin:0;font-size:15px;line-height:1.65}
.ir .pill{font-size:13px;font-weight:700;border-radius:99px;padding:4px 10px;background:var(--fill);color:var(--ink);white-space:nowrap}
.ir .dot{width:9px;height:9px;border-radius:50%;flex:none}
.seg{display:flex;background:var(--fill);border-radius:10px;padding:2px;margin:16px 0 0;position:relative}
.seg button{flex:1;border:0;background:none;border-radius:8px;padding:8px 4px;font:inherit;font-size:13px;font-weight:600;color:var(--ink);min-height:34px;transition:background .2s,box-shadow .2s}
.seg button.on{background:var(--card);box-shadow:0 3px 8px rgba(0,0,0,.12),0 0 0 .5px rgba(0,0,0,.04)}
.ihero{display:flex;gap:14px;align-items:center;margin-top:6px}.ihero .tile{width:76px;height:76px;border-radius:18px;display:grid;place-items:center;color:#fff;font-size:34px;flex:none;box-shadow:0 8px 20px -10px rgba(0,0,0,.4);overflow:hidden}
.ihero .tile img{width:100%;height:100%;object-fit:cover}.ihero h1{margin:0;font-size:24px;line-height:1.2}.ihero .sub{color:var(--lab2);font-size:14px;margin-top:3px}
.ihero .tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.ihero .tags span{font-size:12px;font-weight:600;border-radius:99px;padding:3px 10px;background:var(--fill)}
.quote{background:var(--fill);border-radius:14px;padding:12px 14px;font-size:15px;line-height:1.65}
.sheet-bg{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:60;opacity:0;transition:opacity .25s}
.sheet{position:fixed;inset-inline:0;bottom:0;z-index:61;background:var(--bg,#f2f2f7);border-radius:16px 16px 0 0;max-height:88vh;overflow:auto;transform:translateY(100%);transition:transform .32s cubic-bezier(.32,.72,0,1);padding:8px 16px calc(24px + env(safe-area-inset-bottom));max-width:720px;margin:0 auto}
.sheet.on{transform:none}.sheet-bg.on{opacity:1}.sheet .grab{width:38px;height:5px;border-radius:9px;background:var(--sep);margin:2px auto 8px}
.sheet .shtop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.sheet .x{border:0;background:var(--fill);width:30px;height:30px;border-radius:50%;font-size:15px;color:var(--lab2);flex:none}
.mmtree{position:relative}.mmtree .ir .ic{border-radius:50%}
.lvl{display:flex;align-items:center;gap:10px;margin-top:12px;background:rgba(255,255,255,.1);border-radius:14px;padding:10px 12px;color:#fff;text-decoration:none}
.lvl .bd{width:38px;height:38px;border-radius:12px;background:#fff;color:#0a3b35;display:grid;place-items:center;font-weight:900;font-size:16px;flex:none}
.lvl .t{flex:1;min-width:0}.lvl .t b{display:block;font-size:14px}.lvl .t small{opacity:.8;font-size:12px}
.lvl .br{height:6px;border-radius:9px;background:rgba(255,255,255,.25);margin-top:6px;overflow:hidden}.lvl .br i{display:block;height:100%;background:#5ef2c2;border-radius:9px}
.bars{display:flex;align-items:flex-end;gap:6px;height:110px;padding:12px 16px 4px}.bars div{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end}
.bars i{display:block;width:100%;border-radius:6px 6px 3px 3px;background:var(--brand2);min-height:3px}.bars i.td{background:#ff6a4d}.bars small{font-size:10px;color:var(--lab2)}
`;document.head.appendChild(css);
const grp=(hd,rows,ft)=>rows?`<div class="ig">${hd?`<div class="hd">${hd}</div>`:""}<div class="bx">${rows}</div>${ft?`<div class="ft">${ft}</div>`:""}</div>`:"";
const ic=(sym,bg)=>`<span class="ic" style="background:${bg}">${sym}</span>`;
const C={blue:"#0a84ff",green:"#30b45a",red:"#ff453a",orange:"#ff9f0a",purple:"#8e5cf7",teal:"#0f8f84",gray:"#8e8e93",pink:"#ff375f",indigo:"#5e5ce6"};

/* ================= 1) XP ================= */
const LEVELS=["طالب صيدلة","متدرب كاونتر","صيدلي تحت التدريب","صيدلي مبتدئ","صيدلي","صيدلي شاطر","صيدلي خبير","مدير صيدلية","استشاري OTC","أسطورة الكاونتر"];
const need=l=>50*l*(l+1); /* total XP to reach level l+1: 100, 300, 600, 1000, 1500... */
function lvl(x){let l=0;while(x>=need(l+1)&&l<60)l++;const a=need(l),b=need(l+1);return{n:l+1,title:LEVELS[Math.min(l,LEVELS.length-1)],into:x-a,span:b-a,left:b-x}}
window.xpLabel=x=>`Lv ${lvl(x).n} · ${x} XP`;
const LK="otc-xpled";const led=()=>{try{return JSON.parse(localStorage.getItem(LK))||{}}catch(_){return{}}};const setLed=o=>{try{localStorage.setItem(LK,JSON.stringify(o))}catch(_){}};
/* once ever per key */
window.xpOnce=(key,n,el)=>{const L=led();if(L[key])return false;L[key]=Date.now();setLed(L);try{addXP(n,el)}catch(_){}return true};
/* once per day per key */
window.xpDaily=(key,n,el)=>{const L=led(),k="d:"+key,t=H.today();if(L[k]===t)return false;L[k]=t;setLed(L);try{addXP(n,el)}catch(_){}return true};
window.onXP=(n,before)=>{const a=lvl(before),b=lvl(before+n);if(b.n>a.n){setTimeout(()=>{H.toast(`🎉 المستوى ${b.n}: ${b.title}`);H.confetti(80)},700)}};
const RULES=[["📖","خلّصت درس (تم)","+5","أول مرة بس لكل درس"],["📝","نجحت في اختبار درس","+15","أول نجاح · +5 لو 100% · بعد كده +3 مرة في اليوم"],["🏆","نجحت في امتحان فصل كامل","+40","أول نجاح · بعد كده +10 مرة في اليوم"],["🎯","خلّصت مهمة اليوم","+25","مرة في اليوم"],["🔁","كارت مراجعة صح","+2","كل كارت"],["🎮","الألعاب","+10 لـ +15","حسب اللعبة"],["📂","فتحت كارت مذاكرة جديد","+1","أول مرة بس لكل كارت"]];
V.xp=function(){const st=H.st(),L=lvl(st.xp),t=st.days[H.today()]||0;
 const days=[...Array(14)].map((_,i)=>13-i).map(k=>{const d=H.ago(k);return{d,v:st.days[d]||0,k}});const mx=Math.max(H.GOAL,...days.map(x=>x.v));
 return `<button class="back" data-back>‹ رجوع</button><div class="h2">⭐ الـ XP والمستوى</div>
 <div class="card" style="background:linear-gradient(135deg,#0a3b35,#0f5a50);color:#fff;border:0"><div style="display:flex;align-items:center;gap:14px"><div class="lvl" style="margin:0;background:none;padding:0;flex:1"><span class="bd" style="width:56px;height:56px;font-size:22px">${L.n}</span><span class="t"><b style="font-size:18px">${L.title}</b><small>${st.xp} XP إجمالي</small><div class="br"><i style="width:${Math.round(L.into*100/L.span)}%"></i></div><small>فاضل ${L.left} XP للمستوى ${L.n+1}${LEVELS[L.n]?" · "+LEVELS[L.n]:""}</small></span></div></div></div>
 ${grp("النهارده",`<div class="ir">${ic("🔥",C.orange)}<span class="t"><b>${st.streak} يوم ورا بعض</b><small>أحسن رقم ${st.best||0} يوم</small></span></div><div class="ir">${ic("⚡",C.green)}<span class="t"><b>${t} من ${H.GOAL} XP</b><small>${t>=H.GOAL?"خلّصت هدف النهارده 🎉":"هدف اليوم عشان الـ streak يكمل"}</small></span><span class="pill">${Math.min(100,Math.round(t*100/H.GOAL))}%</span></div>`)}
 ${grp("آخر 14 يوم",`<div class="bars">${days.map(x=>`<div><i class="${x.k===0?"td":""}" style="height:${Math.round(x.v*100/mx)}%"></i><small>${+x.d.slice(-2)}</small></div>`).join("")}</div>`)}
 ${grp("إزاي تجمع XP",RULES.map(r=>`<div class="ir">${ic(r[0],C.indigo)}<span class="t"><b>${r[1]}</b><small>${r[3]}</small></span><span class="pill">${r[2]}</span></div>`).join(""),"الـ XP بيتحسب مرة واحدة لكل حاجة عشان يبقى عادل — مينفعش تجمّعه بإنك تدوس تم وتلغيها.")}
 ${grp("المستويات",LEVELS.map((n,i)=>`<div class="ir noic"><span class="t"><b>${i+1}. ${n}</b></span><span class="v">${need(i)} XP</span>${i+1===L.n?`<span class="pill" style="background:var(--brand2);color:#fff">انت هنا</span>`:""}</div>`).join(""))}`};
/* level strip inside the home hero */
const _home=V.home;V.home=function(){const h=_home();const st=H.st(),L=lvl(st.xp);const i=h.indexOf("</section>");if(i<0)return h;
 return h.slice(0,i)+`<a class="lvl" href="#xp"><span class="bd">${L.n}</span><span class="t"><b>${L.title}</b><small>${L.into}/${L.span} XP للمستوى الجاي</small><div class="br"><i style="width:${Math.round(L.into*100/L.span)}%"></i></div></span><span style="opacity:.7">‹</span></a>`+h.slice(i)};

/* ================= 2) Chapter: lessons | mind map tabs + sheet ================= */
const DR=id=>DRUGS.find(d=>d.id===id);
const isDone=id=>!!(window.lessonProgress&&lessonProgress.isDone("c:"+id));
const qBest=k=>{try{return (lessonProgress.get().quiz||{})[k]}catch(_){return undefined}};
let chTab="map";
function mapList(id,s){const cs=CONDS.filter(c=>c.s===id);
 return `<div class="ig"><div class="hd">🧠 ${e(s.ar)} · دوس على أي درس يفتح فروعه</div><div class="bx mmtree">${cs.map((c,i)=>{const n=(c.tx||[]).length;
  return `<button class="ir" data-mms="${c.id}">${ic(isDone(c.id)?"✓":i+1,isDone(c.id)?C.green:s.c)}<span class="t"><b>${e(c.ar)}</b><small>${n?n+" دوا":"يتحوّل للدكتور"} · ${(c.rf||[]).length} علامة خطر</small></span><span class="chev">‹</span></button>`}).join("")}</div></div>`}
function sheetHtml(c){const s=H.S[c.s]||{c:C.teal};const tx=(c.tx||[]).map(DR).filter(Boolean);const b=qBest("c:"+c.id);
 return `<div class="grab"></div><div class="shtop"><div class="ihero" style="margin:0">${`<div class="tile" style="background:${s.c};width:56px;height:56px;font-size:26px;border-radius:14px">🧠</div>`}<div><h1 style="font-size:20px">${e(c.ar)}</h1><div class="sub en">${e(c.en)}</div></div></div><button class="x" data-shx aria-label="اقفل">✕</button></div>
 ${grp("يعني إيه",`<div class="ir tx"><p>${e(c.eg||c.ov)}</p></div>`)}
 ${c.pt?grp("المريض بيقول",`<div class="ir tx"><div class="quote">🗣️ «${e(c.pt)}»</div></div>`):""}
 ${grp("العلاج",tx.length?tx.map(d=>`<button class="ir" data-go="drug-${d.id}" data-shx>${ic("💊",C.blue)}<span class="t"><b>${e(d.b&&d.b[0]||d.g)}</b><small class="en" dir="ltr" style="text-align:start">${e(d.g)}</small></span><span class="chev">‹</span></button>`).join(""):`<div class="ir">${ic("🩺",C.gray)}<span class="t"><b>مش حالة OTC</b><small>يتحوّل للدكتور</small></span></div>`)}
 ${(c.rf||[]).length?grp("حوّل للدكتور لو",c.rf.map(r=>`<div class="ir">${ic("!",C.red)}<span class="t"><b class="en" dir="ltr" style="text-align:start;font-weight:500">${e(r)}</b></span></div>`).join("")):""}
 ${(c.adv||[]).length?grp("نصايح للمريض",c.adv.map(r=>`<div class="ir">${ic("✓",C.green)}<span class="t"><b class="en" dir="ltr" style="text-align:start;font-weight:500">${e(r)}</b></span></div>`).join("")):""}
 ${(c.q||[]).length?grp("اسأل المريض",c.q.map(r=>`<div class="ir">${ic("?",C.purple)}<span class="t"><b class="en" dir="ltr" style="text-align:start;font-weight:500">${e(r)}</b></span></div>`).join("")):""}
 <div style="display:flex;gap:10px;margin-top:18px"><button class="btn alt" style="flex:1" data-go="cond-${c.id}" data-shx>📖 الدرس كامل</button><button class="btn" style="flex:1" data-go="quiz-${c.id}" data-shx>📝 اختبار${b!=null?` · ${b}%`:""}</button></div>`}
function openSheet(html){closeSheet(true);const bg=document.createElement("div");bg.className="sheet-bg";bg.dataset.shx="1";const sh=document.createElement("div");sh.className="sheet";sh.setAttribute("role","dialog");sh.innerHTML=html;
 document.body.append(bg,sh);requestAnimationFrame(()=>{bg.classList.add("on");sh.classList.add("on")});document.body.style.overflow="hidden"}
function closeSheet(now){document.body.style.overflow="";document.querySelectorAll(".sheet,.sheet-bg").forEach(x=>{if(now)return x.remove();x.classList.remove("on");setTimeout(()=>x.remove(),320)})}
addEventListener("hashchange",()=>closeSheet(true));
/* replace the older inline map with tabs */
const _sec=V.sec;V.sec=function(id){let h=_sec(id);const s=H.S[id];if(!s)return h;
 h=h.replace(/<div class="card mm"[\s\S]*?<div id="mmslot">[\s\S]*?<\/div><\/div>/,"");
 const cs=CONDS.filter(c=>c.s===id),b=qBest("sec:"+id);
 const i=h.indexOf("</section>");const top=`<button class="btn" data-go="quiz-sec-${id}" style="width:100%;margin-top:14px">📝 امتحان على الفصل كله · 20 سؤال${b!=null?` · أحسن نتيجة ${b}%`:""}</button>
 <div class="seg" role="tablist"><button data-cht="map" class="${chTab==="map"?"on":""}">🧠 الخريطة الذهنية</button><button data-cht="list" class="${chTab==="list"?"on":""}">📚 الدروس</button></div>`;
 h=h.slice(0,i+10)+top+h.slice(i+10);
 return h.replace('<div class="list" style="margin-top:14px">',`<div id="chmap" ${chTab==="map"?"":"hidden"}>${mapList(id,s)}</div><div class="list" id="chlist" style="margin-top:14px" ${chTab==="list"?"":"hidden"}>`)};
document.addEventListener("click",ev=>{
 const t=ev.target.closest("[data-cht]");if(t){chTab=t.dataset.cht;document.querySelectorAll("[data-cht]").forEach(x=>x.classList.toggle("on",x===t));const m=document.getElementById("chmap"),l=document.getElementById("chlist");if(m)m.hidden=chTab!=="map";if(l)l.hidden=chTab!=="list";return}
 const m=ev.target.closest("[data-mms]");if(m){const c=CONDS.find(x=>x.id===m.dataset.mms);if(c)openSheet(sheetHtml(c));return}
 if(ev.target.closest("[data-shx]"))closeSheet()});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape")closeSheet()});

/* ================= 3) Drug pages ================= */
let dTab="ov";
const segD=()=>`<div class="seg" role="tablist">${[["ov","نظرة عامة"],["safe","الجرعة والأمان"],["alt","البدائل"],["more","المزيد"]].map(([k,l])=>`<button data-dt="${k}" class="${dTab===k?"on":""}">${l}</button>`).join("")}</div>`;
const pane=(k,html)=>`<div data-dp="${k}" ${dTab===k?"":"hidden"}>${html}</div>`;
const linkRows=name=>{const q=encodeURIComponent(name);return [["Drugs.com",`https://www.drugs.com/search.php?searchterm=${q}`,C.blue],["Medscape",`https://reference.medscape.com/search?q=${q}`,C.teal],["DailyMed (النشرة)",`https://dailymed.nlm.nih.gov/dailymed/search.cfm?query=${q}`,C.indigo],["Wikipedia",`https://en.wikipedia.org/wiki/Special:Search?search=${q}`,C.gray]].map(([n,u,c])=>`<a class="ir" href="${u}" target="_blank" rel="noopener">${ic("↗",c)}<span class="t"><b>${n}</b></span><span class="chev">‹</span></a>`).join("")};
V.drug=function(id){const d=H.D[id];if(!d)return V.drugs();const s=H.secOf(d),ph=H.getPhoto(d.id),used=CONDS.filter(c=>c.tx.includes(d.id)),a=(typeof ALT!=="undefined"&&ALT[d.id])||[];const br=d.b[0]||d.g;
 return `<button class="back" data-back>‹ رجوع</button>
 <div class="ihero"><div class="tile" style="background:${s.c}">${ph?`<img src="${ph}" alt="">`:"💊"}</div><div style="min-width:0"><h1 class="en">${e(br)}</h1><div class="sub en">${e(d.g)}</div><div class="tags"><span class="en">${e(d.c)}</span>${d.b.length>1?`<span class="en">${e(d.b.slice(1,3).join(" · "))}</span>`:""}</div></div></div>
 ${H.langBar()}${segD()}
 ${pane("ov",`${grp("بيشتغل إزاي — بالمصري",`<div class="ir tx"><p>${d.meg}</p></div>`)}
  ${grp("Mechanism",`<div class="ir tx"><p class="en" dir="ltr" style="text-align:left" data-tr>${d.moa}</p></div>`)}
  ${grp("قول للمريض",`<div class="ir tx"><div class="quote">💬 ${d.tip}</div></div>`)}
  ${used.length?grp("بيتصرف في",used.map(c=>`<button class="ir" data-go="cond-${c.id}">${ic("🩺",(H.S[c.s]||{}).c||C.teal)}<span class="t"><b>${e(c.ar)}</b><small class="en">${e(c.en)}</small></span><span class="chev">‹</span></button>`).join("")):""}`)}
 ${pane("safe",`${grp("الجرعة",`<div class="ir">${ic("⏱",C.blue)}<span class="t"><b>جرعة الكبار</b><small class="en" dir="ltr" style="text-align:start" data-tr>${d.d}</small></span></div>`)}
  ${grp("الأمان",`<div class="ir">${ic("⚠︎",C.orange)}<span class="t"><b>الأعراض الجانبية</b><small class="en" dir="ltr" style="text-align:start" data-tr>${d.se}</small></span></div><div class="ir">${ic("⛔",C.red)}<span class="t"><b>احتياطات وموانع</b><small class="en" dir="ltr" style="text-align:start" data-tr>${d.ci}</small></span></div>`)}`)}
 ${pane("alt",`${a.length?grp("في السوق المصري · الأرخص الأول",a.map(([n,p],i)=>`<div class="ir">${ic(i+1,i?C.gray:C.green)}<span class="t"><b class="en" style="font-weight:500">${e(n)}</b></span><span class="pill">${p} £</span></div>`).join(""),"الأسعار من داتاسيت منتصف 2026 وممكن تكون اتغيّرت."):""}
  ${grp("",`<button class="ir" data-dbsearch="${e(d.g.split(" ")[0])}">${ic("🔎",C.blue)}<span class="t"><b>كل المنتجات اللي فيها المادة دي</b><small>في داتا الأدوية المصرية كلها</small></span><span class="chev">‹</span></button>`)}`)}
 ${pane("more",`${grp("صورة العلبة",`<a class="ir" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(br+" "+d.g+" Egypt")}" target="_blank" rel="noopener">${ic("🖼",C.pink)}<span class="t"><b>شوف العلبة على جوجل</b></span><span class="chev">‹</span></a><label class="ir" style="cursor:pointer"><input type="file" accept="image/*" data-photo="${d.id}" hidden>${ic("📷",C.purple)}<span class="t"><b>${ph?"غيّر صورة العلبة":"ارفع صورة العلبة من موبايلك"}</b><small>بتتحفظ على الفون ده بس</small></span><span class="chev">‹</span></label>`)}
  ${grp("اعرف أكتر",linkRows(d.g.split(" (")[0]))}`)}`};
V.prod=function(i){const DB=H.getDB();if(!DB){H.loadDB().then(render);return `<div class="note">بحمّل داتا الأدوية…</div>`}const r=DB[+i];if(!r)return V.drugs();const ci=H.clsInfo(r[3]),m=r[8]&&H.D[r[8]];
 const same=DB.map((x,j)=>[x,j]).filter(([x,j])=>j!=i&&x[2]===r[2]&&x[7]===0).sort((a,b)=>a[0][5]-b[0][5]).slice(0,15);const col=m?H.secOf(m).c:"#0f5a50";
 return `<button class="back" data-back>‹ رجوع</button>
 <div class="ihero"><div class="tile" style="background:${col}">💊</div><div style="min-width:0"><h1 class="en" style="font-size:19px">${e(r[0])}</h1>${r[1]?`<div class="sub">${e(r[1])}</div>`:""}<div class="tags"><span>${r[5]} £</span>${r[3]?`<span class="en">${e(r[3])}</span>`:""}</div></div></div>
 ${r[7]?`<div class="card rf" style="margin-top:14px"><b>${r[7]===1?"الدوا ده متلغي التسجيل بتاعه":"الدوا ده مش متاح حالياً (N/A)"}</b></div>`:""}
 ${H.langBar()}${segD()}
 ${pane("ov",`${grp("البيانات",[["🧪","المادة الفعالة",r[2],C.blue],["🗂","المجموعة",r[3]||"—",C.indigo],["💉","طريقة الاستخدام",r[4]||"—",C.teal],["🏭","الشركة",r[6]||"—",C.gray],["£","السعر",r[5]+" جنيه",C.green]].map(([s,k,v,c])=>`<div class="ir">${ic(s,c)}<span class="t"><b>${k}</b><small class="en">${e(v)}</small></span></div>`).join(""))}
  ${ci?grp("بيشتغل إزاي — بالمصري",`<div class="ir tx"><p>${ci[3]}</p></div>`,"الشرح على مستوى المجموعة الدوائية، مش للمنتج ده بالذات.")+grp("Mechanism",`<div class="ir tx"><p class="en" dir="ltr" style="text-align:left" data-tr>${ci[1]}</p></div>`)+grp("Main uses",`<div class="ir tx"><p class="en" dir="ltr" style="text-align:left" data-tr>${ci[2]}</p></div>`):grp("",`<div class="ir tx"><p>مفيش شرح للمجموعة دي لسه. ارجع للنشرة الداخلية.</p></div>`)}
  ${m?grp("",`<button class="ir" data-go="drug-${m.id}">${ic("📘",C.blue)}<span class="t"><b>الشرح المفصّل: <span class="en">${e(m.g)}</span></b><small>الميكانيزم بالمصري، الجرعة، نصايح المريض</small></span><span class="chev">‹</span></button>`):""}`)}
 ${pane("safe",`${H.aiDrugBox(r)}`)}
 ${pane("alt",same.length?grp("نفس المادة الفعالة · الأرخص الأول",same.map(([x,j],k)=>`<button class="ir" data-go="prod-${j}">${ic(k+1,k?C.gray:C.green)}<span class="t"><b class="en" style="font-weight:500">${e(x[0])}</b></span><span class="pill">${x[5]} £</span><span class="chev">‹</span></button>`).join("")):grp("",`<div class="ir tx"><p>مفيش بدايل بنفس المادة في الداتا.</p></div>`))}
 ${pane("more",grp("صورة العلبة",`<a class="ir" href="https://www.google.com/search?tbm=isch&q=${encodeURIComponent(r[0])}" target="_blank" rel="noopener">${ic("🖼",C.pink)}<span class="t"><b>شوف العلبة على جوجل</b></span><span class="chev">‹</span></a>`)+grp("اعرف أكتر",linkRows(H.firstIngr(r[2]))))}
 <p class="note" style="margin-top:16px">الداتا من داتاسيت الأدوية المصرية المفتوحة (منتصف 2026). مش كل دوا هنا OTC، والأسعار ممكن تكون اتغيّرت.</p>`};
document.addEventListener("click",ev=>{const t=ev.target.closest("[data-dt]");if(!t)return;dTab=t.dataset.dt;document.querySelectorAll("[data-dt]").forEach(x=>x.classList.toggle("on",x===t));document.querySelectorAll("[data-dp]").forEach(p=>p.hidden=p.dataset.dp!==dTab)});
addEventListener("hashchange",()=>{if(/^#(drug|prod)-/.test(location.hash))dTab="ov"});
try{H.hud()}catch(_){}
if(/^#(sec-|drug-|prod-|xp|home|$)/.test(location.hash)||!location.hash)render();
})();
