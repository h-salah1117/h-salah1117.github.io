/* Superabd — top of every chapter: mind map (tap a lesson to open its branches) + full-chapter exam. */
(function(){
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const css=document.createElement("style");css.textContent=`
.mm{position:relative;margin-top:14px}
.mm .root{display:flex;align-items:center;justify-content:space-between;gap:10px}
.mm .root b{font-size:17px}.mm .exam{white-space:nowrap}
.mm .nodes{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px;padding-top:12px;border-top:2px dashed var(--line);position:relative}
.mm .nd{border:1.5px solid var(--mmc);background:var(--card);color:var(--ink);border-radius:99px;padding:7px 12px;font-size:13px;font-weight:700;min-height:36px;transition:background .2s,color .2s}
.mm .nd.dn{background:var(--mmc);color:#fff}.mm .nd.on{box-shadow:0 0 0 3px color-mix(in srgb,var(--mmc) 30%,transparent)}
.mm .br{margin-top:12px;border-inline-start:3px solid var(--mmc);padding-inline-start:12px;animation:mmIn .3s ease both}
@keyframes mmIn{from{opacity:0;transform:translateY(-6px)}}
.mm .br h4{margin:0 0 8px;font-size:16px}
.mm .lf{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:start;margin:0 0 10px}
.mm .lf .k{font-size:12px;font-weight:800;background:color-mix(in srgb,var(--mmc) 14%,transparent);color:var(--ink);border-radius:8px;padding:3px 8px;white-space:nowrap}
.mm .lf .v{font-size:14px;line-height:1.6}
.mm .acts{display:flex;gap:8px}.mm .acts .btn{flex:1;min-height:42px;padding:8px}
.mm .nodes.clip{max-height:132px;overflow:hidden;-webkit-mask-image:linear-gradient(#000 70%,transparent)}
.mm .all{margin-top:10px;font-size:13px;background:none;border:0;color:var(--brand2);font-weight:700;padding:4px 0}`;document.head.appendChild(css);
const D=id=>DRUGS.find(d=>d.id===id);
const done=id=>!!(window.lessonProgress&&lessonProgress.isDone("c:"+id));
const best=k=>{try{return (lessonProgress.get().quiz||{})[k]}catch(_){return undefined}};
function branch(c){const tx=(c.tx||[]).map(D).filter(Boolean);
 return `<div class="br" id="mmbr"><h4>${e(c.ar)} <small class="en note">${e(c.en)}</small></h4>
 <div class="lf"><span class="k">🧠 يعني إيه</span><span class="v">${e(c.eg||c.ov||"")}</span>
 ${c.pt?`<span class="k">🗣️ المريض</span><span class="v">«${e(c.pt.slice(0,120))}»</span>`:""}
 <span class="k">💊 العلاج</span><span class="v">${tx.length?tx.map(d=>`<div dir="ltr" style="text-align:left">${d.b&&d.b[0]?`<b>${e(d.b[0])}</b> · `:""}${e(d.g)}</div>`).join(""):"مش OTC — يتحوّل للدكتور"}</span>
 ${(c.rf||[]).length?`<span class="k">🚩 حوّل لو</span><span class="v en" style="direction:ltr;text-align:start">${c.rf.slice(0,3).map(e).join(" · ")}</span>`:""}
 ${(c.adv||[]).length?`<span class="k">💡 نصيحة</span><span class="v en" style="direction:ltr;text-align:start">${e(c.adv[0])}</span>`:""}</div>
 <div class="acts"><button class="btn alt" data-go="cond-${c.id}">📖 افتح الدرس</button><button class="btn" data-go="quiz-${c.id}">📝 اختبار</button></div></div>`}
function mapHtml(id){const s=SECTIONS.find(x=>x.id===id);const cs=CONDS.filter(c=>c.s===id);const b=best("sec:"+id);
 return `<div class="card mm" id="mm" data-sec="${id}" style="--mmc:${s.c}">
 <div class="root"><div><small class="note">🧠 الخريطة الذهنية</small><b style="display:block">${e(s.ar)} · ${cs.length} درس</b></div></div>
 <button class="btn exam" data-go="quiz-sec-${id}" style="width:100%;margin-top:10px">📝 امتحان على الفصل كله (20 سؤال)${b!=null?` · أحسن نتيجة ${b}%`:""}</button>
 <div class="nodes ${cs.length>12?"clip":""}">${cs.map((c,i)=>`<button class="nd ${done(c.id)?"dn":""}" data-mm="${c.id}">${done(c.id)?"✓ ":""}${e(c.ar)}</button>`).join("")}</div>
 ${cs.length>12?`<button class="all" data-mmall>⌄ اعرض كل الدروس (${cs.length})</button>`:""}
 <div id="mmslot"><p class="note" style="margin:10px 0 0">دوس على أي درس يظهرلك فروعه: الشرح، المريض، العلاج، وإمتى تحوّل.</p></div></div>`}
const _sec=V.sec;V.sec=function(id){const h=_sec(id);if(!SECTIONS.find(x=>x.id===id))return h;const i=h.indexOf("</section>");return i<0?h:h.slice(0,i+10)+mapHtml(id)+h.slice(i+10)};
document.addEventListener("click",ev=>{const al=ev.target.closest("[data-mmall]");if(al){const n=document.querySelector(".mm .nodes");const open=n.classList.toggle("clip");al.textContent=open?`⌄ اعرض كل الدروس (${n.children.length})`:"⌃ اقفل";return}
 const n=ev.target.closest("[data-mm]");if(!n)return;const c=CONDS.find(x=>x.id===n.dataset.mm);if(!c)return;
 const was=n.classList.contains("on");document.querySelectorAll(".mm .nd.on").forEach(x=>x.classList.remove("on"));const slot=document.getElementById("mmslot");
 if(was){slot.innerHTML="";return}n.classList.add("on");slot.innerHTML=branch(c)});
if(/^#sec-/.test(location.hash))render();
})();
