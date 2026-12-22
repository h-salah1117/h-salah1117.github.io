/* Superabd — lesson progress ("تم"), progress bars per chapter/section, and a quiz for every lesson */
(function(){const V=window.V,render=window.render,addXP=window.addXP;
const K="otc-progress";
const load=()=>{try{return JSON.parse(localStorage.getItem(K))||{done:{},quiz:{}}}catch(e){return{done:{},quiz:{}}}};
let P=load();const save=()=>{try{localStorage.setItem(K,JSON.stringify(P))}catch(e){}};
const isDone=id=>!!P.done[id];const setDone=(id,v)=>{if(v)P.done[id]=Date.now();else delete P.done[id];save()};
window.lessonProgress={isDone,setDone,get:()=>P};
const e=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct=(a,b)=>b?Math.round(a/b*100):0;
const bar=(d,t,label)=>`<div class="pg"><div class="pgt"><span>${label||"التقدم"}</span><b>${d}/${t} · ${pct(d,t)}%</b></div><div class="pgb"><i style="width:${pct(d,t)}%"></i></div></div>`;
const css=document.createElement("style");css.textContent=`
.pg{margin:12px 0}.pgt{display:flex;justify-content:space-between;font-size:13px;margin-bottom:6px;opacity:.85}
.pgb{height:10px;border-radius:99px;background:rgba(47,212,160,.15);overflow:hidden}.pgb i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,var(--mint),#16a37f);transition:width .8s var(--ease)}
.sec .pgb{height:6px;background:rgba(255,255,255,.3);margin-top:6px}.sec .pgb i{background:#fff}.sec .pgp{font-size:11px;opacity:.9}
.donebar{display:flex;gap:10px;margin:16px 0}.donebar .btn{flex:1}
.btn.ok{background:var(--mint);color:#06302a}
.row .dn{margin-inline-start:auto;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--mint);color:#06302a;font-weight:900;flex:none;animation:pop .4s var(--ease)}
details.acc.dn>summary span:first-child:before{content:"✓ ";color:var(--mint);font-weight:900}
.qz .opt{display:block;width:100%;text-align:start;padding:14px;margin:8px 0;border-radius:14px;border:1px solid var(--line);background:var(--card);font:inherit;line-height:1.6}
.qz .opt.right{background:rgba(47,212,160,.18);border-color:var(--mint)}.qz .opt.wrong{background:rgba(255,106,77,.12);border-color:var(--coral)}
.qz .qn{font-size:13px;opacity:.7}.qz h3{line-height:1.6}
.xt .pgb{height:5px;margin-top:6px}
`;document.head.appendChild(css);

/* ---------- quiz generation ---------- */
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const pick=(a,n)=>shuf(a).slice(0,n);
const D=id=>DRUGS.find(d=>d.id===id);
const dn=d=>d?`${d.g}${d.b&&d.b[0]?" ("+d.b[0]+")":""}`:"";
function mcq(q,right,pool,n=3){pool=[...new Set(pool.filter(x=>x&&x!==right))];if(pool.length<2||!right)return null;return{q,right,opts:shuf([right,...pick(pool,n)])}}
function condQuiz(c){const Q=[];const others=CONDS.filter(x=>x.id!==c.id);const same=others.filter(x=>x.s===c.s);
 if(c.eg)Q.push(mcq(`«${c.eg.slice(0,150)}${c.eg.length>150?"…":""}» — ده شرح لأنهي حالة؟`,c.ar,(same.length>=3?same:others).map(x=>x.ar)));
 if(c.pt)Q.push(mcq(`مريض بيقول: «${c.pt.slice(0,140)}» — الأقرب؟`,c.ar,(same.length>=3?same:others).map(x=>x.ar)));
 const tx=(c.tx||[]).map(D).filter(Boolean);
 if(tx.length){const d=tx[Math.floor(Math.random()*tx.length)];const notTx=DRUGS.filter(x=>!c.tx.includes(x.id)&&!others.filter(o=>o.s===c.s).some(o=>o.tx.includes(x.id)));
  Q.push(mcq(`أنهي دوا من دول بيتصرف في «${c.ar}»؟`,dn(d),notTx.map(dn)));
  if(d.meg)Q.push(mcq(`ميكانيزم ${d.g} إيه؟`,d.meg,DRUGS.filter(x=>x.id!==d.id&&x.meg).map(x=>x.meg)));
  if(d.ci)Q.push(mcq(`موانع ${d.g}؟`,d.ci,DRUGS.filter(x=>x.id!==d.id&&x.ci&&x.ci!==d.ci).map(x=>x.ci)))}
 if(c.rf&&c.rf.length){const r=c.rf[Math.floor(Math.random()*c.rf.length)];const adv=others.flatMap(x=>x.adv||[]).concat(c.adv||[]);Q.push(mcq(`في «${c.ar}»، أنهي واحدة علامة خطر لازم تحوّل فيها للدكتور؟`,r,adv))}
 if(c.adv&&c.adv.length){const a=c.adv[Math.floor(Math.random()*c.adv.length)];Q.push(mcq(`أنهي نصيحة مناسبة لـ «${c.ar}»؟`,a,others.filter(x=>x.s!==c.s).flatMap(x=>x.adv||[])))}
 if(!c.tx.length)Q.push({q:`«${c.ar}» — الصيدلي يعمل إيه؟`,right:"يحوّل للدكتور (مش حالة OTC)",opts:shuf(["يحوّل للدكتور (مش حالة OTC)","يصرف مسكن ويطمّن المريض","يصرف مضاد حيوي","يستنى أسبوعين"])});
 return Q.filter(Boolean).slice(0,6)}
function chQuiz(k){const Q=[];const others=CH.filter(x=>x.id!==k.id);const cls=k.cls.filter(d=>d.moa&&d.moa!=="—");const allCls=CH.flatMap(x=>x.cls).filter(d=>d.moa&&d.moa!=="—");
 Q.push(mcq(`«${k.what.slice(0,140)}…» — ده تعريف أنهي مرض؟`,k.ar,others.map(x=>x.ar)));
 for(const d of pick(cls,2))Q.push(mcq(`${d.c} بيشتغل إزاي؟`,d.moa,allCls.filter(x=>x.c!==d.c).map(x=>x.moa)));
 const ex=k.cls.filter(d=>d.ex&&d.ex!=="—"&&d.ex!=="انظر النوع الأول");if(ex.length){const d=ex[Math.floor(Math.random()*ex.length)];Q.push(mcq(`أنهي مجموعة دي أمثلتها: ${d.ex.split(",").slice(0,2).join("، ")}؟`,d.c,allCls.map(x=>x.c)))}
 const se=cls.filter(d=>d.se&&d.se!=="—");if(se.length){const d=se[Math.floor(Math.random()*se.length)];Q.push(mcq(`أعراض «${d.c}» الجانبية الأشهر؟`,d.se,allCls.filter(x=>x.c!==d.c&&x.se&&x.se!=="—").map(x=>x.se)))}
 if(k.red&&k.red!=="—")Q.push(mcq(`في «${k.ar}» إمتى تعتبرها طوارئ؟`,k.red,others.map(x=>x.life).filter(x=>x&&x!=="—")));
 return Q.filter(Boolean).slice(0,6)}
const QZ={};
function secQuiz(id){const cs=shuf(CONDS.filter(c=>c.s===id));const Q=[];for(const c of cs){const q=shuf(condQuiz(c))[0];if(q)Q.push(q);if(Q.length>=20)break}return Q}
V.quiz=function(arg){if(arg.startsWith("sec-")){const id=arg.slice(4);const s=SECTIONS.find(x=>x.id===id);if(!s)return V.home();QZ.cur={key:"sec:"+id,qs:secQuiz(id),i:0,score:0,title:"امتحان الفصل كله — "+s.ar};return quizHtml()}
 const isCh=arg.startsWith("ch-");const id=isCh?arg.slice(3):arg;const item=isCh?CH.find(x=>x.id===id):CONDS.find(x=>x.id===id);
 if(!item)return V.home();const qs=isCh?chQuiz(item):condQuiz(item);QZ.cur={key:(isCh?"ch:":"c:")+id,qs,i:0,score:0,title:item.ar};return quizHtml()};
function quizHtml(){const z=QZ.cur;if(!z.qs.length)return `<button class="back" data-back>‹ رجوع</button><div class="card"><p>مفيش أسئلة كفاية للدرس ده لسه.</p></div>`;
 if(z.i>=z.qs.length){const p=pct(z.score,z.qs.length),pass=p>=60;const prev=P.quiz[z.key]||0;P.quiz[z.key]=Math.max(prev,p);if(pass)P.done[z.key]=P.done[z.key]||Date.now();save();
  if(!z.rewarded){z.rewarded=1;const sec=z.key.startsWith("sec:");
   if(pass){if(!xpOnce("pass:"+z.key,sec?40:15))xpDaily("quiz:"+z.key,sec?10:3);if(p===100)xpOnce("perfect:"+z.key,5)}else xpDaily("try:"+z.key,1)}
  return `<button class="back" data-back>‹ رجوع</button><div class="card qz" style="text-align:center"><div style="font-size:56px">${pass?"🎉":"💪"}</div><h3>${e(z.title)}</h3><div style="font-size:34px;font-weight:900;color:var(--pri)">${z.score}/${z.qs.length}</div>${bar(z.score,z.qs.length,"النتيجة")}
  <p>${pass?(z.key.startsWith("sec:")?"عدّيت امتحان الفصل 🎉":"عدّيت الاختبار، والدرس اتعلّم عليه تم ✅"):"محتاج 60% عشان تعدّي — راجع وجرّب تاني."}</p><div class="donebar"><button class="btn" data-qagain>اختبار تاني</button><button class="btn ok" data-back>رجوع</button></div></div>`}
 const q=z.qs[z.i];return `<button class="back" data-back>‹ رجوع</button><div class="h2">📝 اختبار: ${e(z.title)}</div>${bar(z.i,z.qs.length,"السؤال "+(z.i+1)+" من "+z.qs.length)}
 <div class="card qz"><h3>${e(q.q)}</h3>${q.opts.map((o,j)=>`<button class="opt" data-qopt="${j}">${e(o)}</button>`).join("")}<div id="qnext"></div></div>`}

/* ---------- condition page: done + quiz buttons ---------- */
const _cond=V.cond;V.cond=function(id){const h=_cond(id);const c=CONDS.find(x=>x.id===id);if(!c)return h;const d=isDone("c:"+id);const best=P.quiz["c:"+id];
 return h+`<div class="donebar"><button class="btn ${d?"ok":""}" data-done="c:${id}">${d?"✅ خلصت الدرس ده":"✔️ تم — خلصته"}</button><button class="btn" data-go="quiz-${id}">📝 اختبار${best!=null?` (أحسن نتيجة ${best}%)`:""}</button></div>`};
// section page: chapter progress + check marks
const _sec=V.sec;V.sec=function(id){let h=_sec(id);const cs=CONDS.filter(c=>c.s===id);const d=cs.filter(c=>isDone("c:"+c.id)).length;
 return h.replace('<div class="list" style="margin-top:14px">',bar(d,cs.length,"تقدّمك في الفصل")+'<div class="list" style="margin-top:14px">')};

/* ---------- study sections (cases, chronic, ...): done per item + section bars ---------- */
const SETS={cases:()=>CASES.length,brands:()=>BR.length,chronic:()=>CH.length,enc:()=>ENC.length,preg:()=>PREG.length,vit:()=>VIT.length,labs:()=>LABS.length,tips:()=>TIPS.length};
const doneIn=v=>Object.keys(P.done).filter(k=>k.startsWith(v+":")).length;
const viewName=()=>(location.hash||"#home").slice(1);
function decorate(){const v=viewName();
 // condition rows → ✓
 document.querySelectorAll('#app .row[data-go^="cond-"]').forEach(r=>{const id=r.dataset.go.slice(5);if(isDone("c:"+id)&&!r.querySelector(".dn")){const s=document.createElement("span");s.className="dn";s.textContent="✓";r.appendChild(s)}});
 // home chapter cards → bar
 document.querySelectorAll('#app .sec[data-go^="sec-"]').forEach(b=>{if(b.querySelector(".pgb"))return;const id=b.dataset.go.slice(4);const cs=CONDS.filter(c=>c.s===id);const d=cs.filter(c=>isDone("c:"+c.id)).length;const sp=b.querySelector("span");if(sp)sp.insertAdjacentHTML("beforeend",`<div class="pgb"><i style="width:${pct(d,cs.length)}%"></i></div><small class="pgp">${pct(d,cs.length)}% خلصت</small>`)});
 // home study tiles → bar
 document.querySelectorAll('#app .xt[data-go]').forEach(t=>{const k=t.dataset.go;if(!SETS[k]||t.querySelector(".pgb"))return;const tot=SETS[k]();t.insertAdjacentHTML("beforeend",`<div class="pgb"><i style="width:${pct(doneIn(k),tot)}%"></i></div>`)});
 // overall progress on home
 if(v==="home"&&!document.getElementById("allpg")){const tot=CONDS.length;const d=CONDS.filter(c=>isDone("c:"+c.id)).length;const anchor=document.querySelector('#app .h2[style*="--i:1"]');if(anchor)anchor.insertAdjacentHTML("beforebegin",`<div class="card" id="allpg" style="--i:1">${bar(d,tot,"📚 إجمالي الأمراض اللي خلصتها")}</div>`)}
 // accordions in study sections
 if(SETS[v]){const box=document.querySelector("#app");if(!document.getElementById("setpg")){const h2=box.querySelector(".h2");if(h2)h2.insertAdjacentHTML("afterend",`<div id="setpg">${bar(doneIn(v),SETS[v](),"تقدّمك في القسم")}</div>`)}
  box.querySelectorAll("details.acc").forEach(dt=>{const t=(dt.querySelector("summary span")||dt.querySelector("summary")).childNodes[0];const name=(t&&t.textContent||"").trim().slice(0,60);if(!name)return;const pid=v+":"+name;dt.dataset.pid=pid;dt.classList.toggle("dn",isDone(pid));
   const inn=dt.querySelector(".in");if(inn&&!inn.querySelector("[data-done]")){const chId=v==="chronic"?(CH.find(k=>k.ar===name)||{}).id:null;inn.insertAdjacentHTML("beforeend",`<div class="donebar"><button class="btn ${isDone(pid)?"ok":""}" data-done="${e(pid)}">${isDone(pid)?"✅ خلصته":"✔️ تم"}</button>${chId?`<button class="btn" data-go="quiz-ch-${chId}">📝 اختبار</button>`:""}</div>`)}})}}
const refreshBars=()=>{document.getElementById("setpg")&&(document.getElementById("setpg").innerHTML=bar(doneIn(viewName()),SETS[viewName()]?SETS[viewName()]():0,"تقدّمك في القسم"))};
new MutationObserver(()=>{clearTimeout(window._dec);window._dec=setTimeout(decorate,30)}).observe(document.getElementById("app"),{childList:true,subtree:true});

document.addEventListener("click",ev=>{
 const d=ev.target.closest("[data-done]");if(d){const id=d.dataset.done;const now=!isDone(id);setDone(id,now);d.classList.toggle("ok",now);
  d.textContent=now?(id.startsWith("c:")?"✅ خلصت الدرس ده":"✅ خلصته"):(id.startsWith("c:")?"✔️ تم — خلصته":"✔️ تم");
  const dt=d.closest("details.acc");if(dt)dt.classList.toggle("dn",now);if(now)xpOnce("done:"+id,5,d);refreshBars();return}
 const o=ev.target.closest("[data-qopt]");if(o&&QZ.cur){const z=QZ.cur,q=z.qs[z.i];if(o.closest(".qz").dataset.ans)return;o.closest(".qz").dataset.ans=1;
  const ok=o.textContent===q.right;if(ok)z.score++;o.classList.add(ok?"right":"wrong");
  if(!ok)document.querySelectorAll("[data-qopt]").forEach(b=>{if(b.textContent===q.right)b.classList.add("right")});
  document.getElementById("qnext").innerHTML=`<button class="btn" data-qnext style="width:100%;margin-top:10px">${z.i+1<z.qs.length?"السؤال اللي بعده ›":"شوف النتيجة"}</button>`;return}
 if(ev.target.closest("[data-qnext]")&&QZ.cur){QZ.cur.i++;document.getElementById("app").innerHTML=quizHtml();window.scrollTo({top:0,behavior:"smooth"});return}
 if(ev.target.closest("[data-qagain]")&&QZ.cur){render();return}});
})();
