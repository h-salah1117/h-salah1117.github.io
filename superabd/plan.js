/* Superabd — daily plan: pick how many lessons a day; each lesson = study it + pass its quiz. Daily reminder. */
(function(){
const e=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const K="otc-plan";const load=()=>{try{return JSON.parse(localStorage.getItem(K))||null}catch(_){return null}};
const save=p=>{try{localStorage.setItem(K,JSON.stringify(p))}catch(_){}syncSW()};
const today=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")};
const LP=()=>window.lessonProgress;const best=id=>((LP()&&LP().get().quiz)||{})["c:"+id];
const passed=id=>(best(id)||0)>=60;const studied=id=>LP()&&LP().isDone("c:"+id);
const css=document.createElement("style");css.textContent=`
.task{border:2px solid var(--brand2)}.task .hd{display:flex;justify-content:space-between;align-items:center;gap:8px}.task .hd b{font-size:17px}
.task .it{display:flex;align-items:center;gap:10px;width:100%;border:0;background:none;padding:10px 0;border-top:1px solid var(--line);text-align:start;color:var(--ink)}
.task .it:first-of-type{border-top:0}.task .st{flex:none;font-size:12px;font-weight:800;border-radius:99px;padding:5px 10px;background:var(--line)}
.task .st.q{background:#ffe2c2;color:#8a4a00}.task .st.ok{background:var(--mint);color:#06302a}.task .nm{flex:1;min-width:0;font-weight:700}
.task .gear{background:none;border:0;font-size:20px;padding:4px}
.stp{display:flex;align-items:center;gap:14px;justify-content:center;margin:10px 0}.stp button{width:52px;height:52px;border-radius:50%;font-size:26px}.stp b{font-size:40px;min-width:60px;text-align:center}
.plf label{display:block;font-weight:700;margin:14px 0 6px}.plf select,.plf input[type=time]{width:100%;min-height:48px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 12px;font:inherit}`;document.head.appendChild(css);

function pool(p){return CONDS.filter(c=>p.scope==="all"||c.s===p.scope)}
function todayTask(){const p=load();if(!p)return null;const t=today();p.days=p.days||{};
 if(!p.days[t]){const ids=pool(p).filter(c=>!passed(c.id)).slice(0,p.n).map(c=>c.id);p.days[t]=ids;
  const keys=Object.keys(p.days).sort();while(keys.length>14)delete p.days[keys.shift()];save(p)}
 const ids=p.days[t].filter(id=>CONDS.some(c=>c.id===id));const left=ids.filter(id=>!passed(id)).length;return{p,ids,left}}
function stateOf(id){return passed(id)?["ok","✅ خلص"]:studied(id)?["q","📝 امتحن"]:["","📖 ادرس"]}
function cardHtml(){const T=todayTask();
 if(!T)return `<div class="card" style="--i:1;margin-top:14px;display:flex;align-items:center;gap:12px"><span style="font-size:30px">🎯</span><div style="flex:1"><b>خطة يومية</b><div class="note">حدد عدد دروس كل يوم، ويفكّرك تخلصها وتمتحن عليها.</div></div><button class="btn" data-go="plan">حدّد</button></div>`;
 const {ids,left,p}=T;const n=ids.length,d=n-left;
 if(!n)return `<div class="card task" style="--i:1;margin-top:14px"><div class="hd"><b>🎯 مهمة النهارده</b><button class="gear" data-go="plan" aria-label="إعدادات الخطة">⚙️</button></div><p style="margin:8px 0 0">خلصت كل الدروس في الخطة دي 🎉 غيّر الفصل من ⚙️.</p></div>`;
 if(!left&&!(p.rewarded||{})[today()]){p.rewarded=p.rewarded||{};p.rewarded[today()]=1;save(p);setTimeout(()=>{try{addXP(20)}catch(_){}},400)}
 const go=id=>studied(id)&&!passed(id)?"quiz-"+id:"cond-"+id;
 return `<div class="card task" style="--i:1;margin-top:14px"><div class="hd"><b>🎯 مهمة النهارده · ${d}/${n}</b><button class="gear" data-go="plan" aria-label="إعدادات الخطة">⚙️</button></div>
 <div class="pgb" style="margin:10px 0 6px"><i style="width:${Math.round(d*100/n)}%"></i></div>
 ${left?`<p class="note" style="margin:0 0 4px">كل درس: اقراه ← دوس «تم» ← امتحن عليه وجيب 60% أو أكتر.</p>`:`<p style="margin:0 0 4px;font-weight:700">خلصت مهمة النهارده 🎉 +20 XP</p>`}
 ${ids.map(id=>{const c=CONDS.find(x=>x.id===id);const [k,l]=stateOf(id);return `<button class="it" data-go="${go(id)}"><span class="nm">${e(c.ar)}</span><span class="st ${k}">${l}</span></button>`}).join("")}</div>`}
const _home=V.home;V.home=function(){const h=_home();const i=h.indexOf("</section>");return i<0?h:h.slice(0,i+10)+cardHtml()+h.slice(i+10)};

/* ---------- settings ---------- */
V.plan=function(){const p=load()||{n:3,scope:"all",time:"20:00",notif:false};const perm=("Notification" in window)?Notification.permission:"unsupported";
 return `<button class="back" data-back>‹ رجوع</button><div class="h2">🎯 الخطة اليومية</div>
 <div class="card plf"><label>كام درس كل يوم؟</label><div class="stp"><button class="btn alt" data-pl="-">−</button><b id="pln">${p.n}</b><button class="btn alt" data-pl="+">+</button></div>
 <p class="note" style="text-align:center;margin:0">${CONDS.length} درس ÷ <span id="plnn">${p.n}</span> = حوالي <span id="pldays">${Math.ceil(CONDS.length/p.n)}</span> يوم للكتاب كله</p>
 <label for="plsc">من أنهي فصل؟</label><select id="plsc"><option value="all">كل الفصول بالترتيب</option>${SECTIONS.map(s=>`<option value="${s.id}" ${p.scope===s.id?"selected":""}>${s.ar}</option>`).join("")}</select>
 <label for="pltm">ميعاد التذكير</label><input type="time" id="pltm" value="${e(p.time||"20:00")}">
 <button class="btn" data-pl="save" style="width:100%;margin-top:16px">💾 احفظ الخطة</button>
 ${load()?`<button class="btn alt" data-pl="del" style="width:100%;margin-top:8px;color:var(--coral)">إلغاء الخطة</button>`:""}</div>
 <div class="card"><h3><i></i>🔔 التذكير اليومي</h3>
 <p class="note" style="margin-top:0">المتصفح مش بيسمح لصفحة ويب تبعت إشعار في ميعاد ثابت وهي مقفولة، فعشان التذكير يوصلك أكيد كل يوم استخدم التقويم:</p>
 <button class="btn" data-pl="gcal" style="width:100%">📅 ضيف تذكير يومي في Google Calendar</button>
 <button class="btn alt" data-pl="ics" style="width:100%;margin-top:8px">📥 ملف تذكير لأي تقويم (.ics)</button>
 <p class="note">وكمان إشعارات التطبيق: لما تفتحه بعد ميعاد التذكير ومهمتك لسه ناقصة بيفكّرك، ولو التطبيق متسطب على أندرويد ممكن يبعت تذكير في الخلفية من وقت للتاني.</p>
 <button class="btn alt" data-pl="notif" style="width:100%">${perm==="granted"?"✅ الإشعارات شغالة":perm==="denied"?"🚫 الإشعارات مقفولة من إعدادات المتصفح":perm==="unsupported"?"المتصفح ده مش بيدعم الإشعارات":"🔔 فعّل إشعارات التطبيق"}</button></div>`};
const curN=()=>+((document.getElementById("pln")||{}).textContent||3);
function link(p){const [hh,mm]=(p.time||"20:00").split(":");const d=new Date();d.setHours(+hh,+mm,0,0);const z=x=>String(x).padStart(2,"0");
 const f=dt=>`${dt.getFullYear()}${z(dt.getMonth()+1)}${z(dt.getDate())}T${z(dt.getHours())}${z(dt.getMinutes())}00`;const end=new Date(d.getTime()+30*60000);
 return{d,end,f,title:`📚 Superabd: ${p.n} دروس + امتحان`,body:`افتح Superabd وخلّص مهمة النهارده: ${p.n} دروس، وامتحن على كل درس.\nhttps://h-salah1117.github.io/superabd/`}}
document.addEventListener("click",async ev=>{const b=ev.target.closest("[data-pl]");if(!b)return;const a=b.dataset.pl;
 if(a==="+"||a==="-"){const n=Math.max(1,Math.min(15,curN()+(a==="+"?1:-1)));document.getElementById("pln").textContent=n;document.getElementById("plnn").textContent=n;document.getElementById("pldays").textContent=Math.ceil(CONDS.length/n);return}
 if(a==="save"){const old=load()||{};const p=Object.assign(old,{n:curN(),scope:document.getElementById("plsc").value,time:document.getElementById("pltm").value||"20:00"});
  if(old.n!==p.n||old.scope!==p.scope){p.days=p.days||{};delete p.days[today()]}save(p);try{addXP(5,b)}catch(_){}location.hash="home";return}
 if(a==="del"){try{localStorage.removeItem(K)}catch(_){}syncSW();location.hash="home";return}
 const p=load()||{n:curN(),time:(document.getElementById("pltm")||{}).value||"20:00"};
 if(a==="gcal"){const L=link(p);const u=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(L.title)}&details=${encodeURIComponent(L.body)}&dates=${L.f(L.d)}/${L.f(L.end)}&recur=${encodeURIComponent("RRULE:FREQ=DAILY")}`;window.open(u,"_blank","noopener");return}
 if(a==="ics"){const L=link(p);const ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Superabd//AR","BEGIN:VEVENT","UID:superabd-daily@h-salah1117","DTSTAMP:"+L.f(new Date()),"DTSTART:"+L.f(L.d),"DTEND:"+L.f(L.end),"RRULE:FREQ=DAILY","SUMMARY:"+L.title,"DESCRIPTION:"+L.body.replace(/\n/g,"\\n"),"BEGIN:VALARM","ACTION:DISPLAY","DESCRIPTION:"+L.title,"TRIGGER:PT0M","END:VALARM","END:VEVENT","END:VCALENDAR"].join("\r\n");
  const a2=document.createElement("a");a2.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a2.download="superabd-reminder.ics";document.body.appendChild(a2);a2.click();a2.remove();return}
 if(a==="notif"){if(!("Notification" in window))return;const r=await Notification.requestPermission();if(r==="granted"){const p2=load();if(p2){p2.notif=true;save(p2)}
   try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync){try{await reg.periodicSync.register("superabd-daily",{minInterval:12*3600*1000})}catch(_){}}reg.showNotification("Superabd 🔔",{body:"تمام، هفكّرك بمهمة كل يوم.",icon:"icons/icon-192.png",tag:"superabd-test"})}catch(_){try{new Notification("Superabd 🔔",{body:"تمام، هفكّرك بمهمة كل يوم."})}catch(__){}}}
  render();return}});

/* ---------- reminders ---------- */
async function syncSW(){try{const T=load()?todayTask():null;const c=await caches.open("superabd-share");await c.put("task-state",new Response(JSON.stringify(T?{date:today(),left:T.left,n:T.ids.length,time:T.p.time}:{off:true}),{headers:{"Content-Type":"application/json"}}))}catch(_){}}
async function nudge(){const p=load();if(!p||!("Notification" in window)||Notification.permission!=="granted")return;const T=todayTask();if(!T||!T.left)return;
 const [hh,mm]=(p.time||"20:00").split(":");const now=new Date(),at=new Date();at.setHours(+hh,+mm,0,0);if(now<at)return;
 if(p.nudged===today())return;p.nudged=today();save(p);
 try{const reg=await navigator.serviceWorker.ready;reg.showNotification("Superabd 📚",{body:`فاضلك ${T.left} من ${T.ids.length} دروس النهارده — خلّصهم وامتحن عليهم.`,icon:"icons/icon-192.png",tag:"superabd-daily",data:{url:"./index.html#home"}})}catch(_){try{new Notification("Superabd 📚",{body:`فاضلك ${T.left} دروس النهارده.`})}catch(__){}}}
document.addEventListener("visibilitychange",()=>{if(!document.hidden){syncSW();nudge()}});setTimeout(()=>{syncSW();nudge()},3000);
addEventListener("hashchange",()=>setTimeout(syncSW,500));
if(!location.hash||location.hash==="#home"||location.hash==="#plan")render();
})();
