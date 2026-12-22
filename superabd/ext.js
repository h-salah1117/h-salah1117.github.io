/* Superabd — extra study sections: counter cases, Egyptian brands, chronic diseases, encyclopedia,
   pregnancy, fridge drugs, red-flag cases, differential diagnosis, paediatric dose calculator, tips */
(function(){const V=window.V,render=window.render,addXP=window.addXP;
const css=document.createElement("style");css.textContent=`
.xg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.xt{border:1px solid var(--line);background:var(--card);border-radius:var(--r);padding:14px;text-align:start;display:flex;flex-direction:column;gap:4px;min-height:96px;transition:transform .2s var(--ease)}
.xt:active{transform:scale(.97)}.xt .ic{font-size:24px}.xt b{font-size:15px}.xt small{opacity:.65;font-size:12px}
details.acc{background:var(--card);border:1px solid var(--line);border-radius:18px;margin:10px 0;overflow:hidden}
details.acc>summary{list-style:none;cursor:pointer;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:800}
details.acc>summary::-webkit-details-marker{display:none}
details.acc>summary small{font-weight:600;opacity:.6;display:block;font-size:12px}
details.acc>summary:after{content:"+";font-size:22px;color:var(--pri);transition:transform .25s var(--ease)}
details.acc[open]>summary:after{transform:rotate(45deg)}
details.acc .in{padding:0 16px 16px}
.xkv{margin:12px 0;display:block}.xkv h4{margin:0 0 4px;font-size:13px;color:var(--pri)}.xkv p{margin:0;line-height:1.7}
.xcls{border-inline-start:4px solid var(--mint);padding:8px 12px;margin:10px 0;background:rgba(47,212,160,.07);border-radius:10px}
.xcls b{display:block}.xcls .ex{font-size:13px;opacity:.75;direction:ltr;text-align:left}
.xcls div{margin-top:4px;line-height:1.65}
.pill{display:inline-block;background:rgba(47,212,160,.14);border-radius:99px;padding:3px 10px;margin:2px;font-size:13px}
.redx{border-inline-start:4px solid var(--coral);background:rgba(255,106,77,.08);padding:8px 12px;border-radius:10px;margin-top:10px}
.calc label{display:block;font-weight:700;margin:10px 0 4px}.calc input,.calc select{width:100%;padding:12px;border-radius:12px;border:1px solid var(--line);background:var(--bg,#fff);font:inherit}
.res{font-size:15px;line-height:1.9}.res b{color:var(--pri)}
.flip{cursor:pointer}.flip .ans{display:none}.flip.open .ans{display:block;animation:in .35s var(--ease)}
.fz td,.fz th{padding:8px;border-bottom:1px solid var(--line);vertical-align:top;text-align:start}.fz{width:100%;border-collapse:collapse;font-size:14px}

.aisteps{display:flex;flex-direction:column;gap:8px}.aisteps span{opacity:.35;transition:opacity .4s,transform .4s var(--ease)}.aisteps span.on{opacity:1;transform:translateX(-4px);font-weight:700}
.aibar{height:6px;border-radius:9px;background:rgba(47,212,160,.15);overflow:hidden;margin-top:12px}.aibar i{display:block;height:100%;width:40%;border-radius:9px;background:var(--mint);animation:aib 1.3s ease-in-out infinite}
@keyframes aib{0%{transform:translateX(160%)}100%{transform:translateX(-260%)}}
@keyframes acc{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@keyframes rip{to{transform:scale(4);opacity:0}}
@keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(47,212,160,.35)}50%{box-shadow:0 0 0 8px rgba(47,212,160,0)}}
html{scroll-behavior:smooth;-webkit-tap-highlight-color:transparent}
details.acc[open]>.in{animation:acc .38s var(--ease) both}
details.acc{transition:border-color .25s,box-shadow .3s var(--ease),transform .2s var(--ease)}
details.acc[open]{border-color:var(--mint);box-shadow:0 10px 30px -18px rgba(10,59,53,.45)}
details.acc>summary:active{transform:scale(.985)}
.stag>*{animation:in .45s var(--ease) both;animation-delay:calc(var(--j,0)*35ms)}
button,.row,.xt,.card.flip{position:relative;overflow:hidden}
button:active,.row:active{transform:scale(.97)}
.rp{position:absolute;border-radius:50%;width:40px;height:40px;margin:-20px 0 0 -20px;background:currentColor;opacity:.18;transform:scale(0);animation:rip .55s ease-out forwards;pointer-events:none}
.xt{box-shadow:0 1px 0 rgba(0,0,0,.02)}.xt:hover{transform:translateY(-3px);box-shadow:0 14px 28px -20px rgba(10,59,53,.5)}
.xt .ic{transition:transform .35s var(--ease)}.xt:hover .ic{transform:scale(1.18) rotate(-6deg)}
.card.flip.open{border-color:var(--mint);animation:pulse .9s ease-out 1}
.logo svg{transition:transform .6s var(--ease)}.logo:hover svg{transform:rotate(-12deg) scale(1.08)}
nav.nav button{transition:color .25s,transform .2s var(--ease)}nav.nav button.on svg{animation:pop .45s var(--ease)}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}.stag>*,details.acc[open]>.in,.rp{animation:none!important}}
`;document.head.appendChild(css);
const e=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const back=`<button class="back" data-back>‹ رجوع</button>`;
const srch=(id,ph,v)=>`<input class="search" id="${id}" type="search" placeholder="${ph}" value="${e(v||"")}">`;
const q={};
const TILES=[
 ["cases","🧑‍⚕️","حالات الكاونتر",CASES.length+" حالة: يسأل إيه ويصرف إيه"],
 ["brands","🏷️","الأسماء التجارية المصري",BR.length+" مشكلة وأشهر براندات السوق"],
 ["chronic","❤️","الأمراض المزمنة",CH.length+" مرض: شرح + الأدوية بتعمل إيه"],
 ["enc","📚","موسوعة الأمراض",ENC.length+" مرض: إزاي بيتعالج"],
 ["preg","🤰","الحمل والرضاعة",PREG.length+" مشكلة: الآمن والممنوع"],
 ["er","🚨","حالات خطيرة",ER.length+" حالة: اعرف تحوّل إمتى"],
 ["ddx","🧭","التشخيص التفريقي",DDX.length+" عرض: الشائع وعلامات الخطر"],
 ["fridge","❄️","أدوية التلاجة","إيه اللي يتحفظ 2-8°"],
 ["dose","🧮","جرعات الأطفال","احسب بالوزن"],
 ["ai","✨","الذكاء الاصطناعي",(window.claude?"شغال من Claude + بدائل مجانية":(window.gemKey&&(gemKey.get()||groqKey.get())?"مجاني وشغال ✅":"فعّله ببلاش"))],
 ["vit","💊","الفيتامينات والمعادن",VIT.length+" فيتامين: فايدته ونقصه وبراندات"],
 ["labs","🧪","التحاليل",LABS.length+" تحليل + إمتى تحلل من الأعراض"],
 ["tips","💡","نصايح وأسئلة سريعة",(TIPS.length+QQ.length)+" كارت"]];
const _home=V.home;
V.home=function(){const h=_home();const add=`<div class="h2" style="--i:4">أقسام المذاكرة <small>من الكتب والملازم اللي اتدرست</small></div><div class="xg" style="--i:4">${TILES.map(t=>`<button class="xt" data-go="${t[0]}"><span class="ic">${t[1]}</span><b>${t[2]}</b><small>${t[3]}</small></button>`).join("")}</div>`;
 return h.replace('<div class="h2" style="--i:1">الفصول',add+'<div class="h2" style="--i:1">الفصول')};
const filt=(arr,k,f)=>!q[k]?arr:arr.filter(x=>f(x).toLowerCase().includes(q[k]));
const bind=(id,k,rerender)=>{const el=document.getElementById(id);if(!el)return;el.addEventListener("input",()=>{q[k]=el.value.trim().toLowerCase();clearTimeout(el._t);el._t=setTimeout(()=>{const box=document.getElementById(id+"-r");if(box){box.innerHTML=rerender();[...box.children].forEach((c,i)=>c.style.setProperty("--j",Math.min(i,14)))}},200)})};

// counter cases
const caseHtml=c=>`<details class="acc"><summary><span>${e(c.t)}<small>«${e(c.c)}»</small></span></summary><div class="in">
 <div class="xkv"><h4>اسأل</h4><ul class="b">${c.ask.map(x=>`<li>${e(x)}</li>`).join("")}</ul></div>
 <div class="xkv"><h4>اصرف / اقترح</h4><ul class="b">${c.rx.map(x=>`<li>${e(x)}</li>`).join("")}</ul></div>
 <div class="xkv"><h4>نصيحة</h4><p>${e(c.tip)}</p></div>
 ${c.ref&&c.ref!=="—"?`<div class="redx"><b>حوّل لو:</b> ${e(c.ref)}</div>`:""}</div></details>`;
const casesList=()=>filt(CASES,"cases",c=>c.t+c.c+c.rx.join()+c.sec).map(caseHtml).join("")||`<p class="note">مفيش نتايج.</p>`;
V.cases=()=>`${back}<div class="h2">حالات الكاونتر <small>${CASES.length}</small></div>${srch("xq-cases","دوّر بالشكوى أو الدوا",q.cases)}<div id="xq-cases-r">${casesList()}</div><p class="note">مكتوبة بأسلوبنا من ملازم الـ OTC اللي اتبعتت، ومتراجعة على المراجع المعتمدة. اللي عليه Rx محتاج روشتة.</p>`;

// brands
const brList=()=>filt(BR,"brands",b=>b.join(" ")).map(b=>`<details class="acc"><summary><span>${e(b[0])}</span></summary><div class="in"><p style="direction:ltr;text-align:left;line-height:1.9">${e(b[1]).split(/[،,]\s*/).map(x=>`<span class="pill">${x}</span>`).join("")}</p>${b[2]&&b[2]!=="—"?`<div class="redx">${e(b[2])}</div>`:""}<button class="btn" data-dbsearch="${e(b[1].split(/[،,(\s]/)[0])}" style="margin-top:10px">دوّر في الداتابيز</button></div></details>`).join("")||`<p class="note">مفيش نتايج.</p>`;
V.brands=()=>`${back}<div class="h2">الأسماء التجارية في السوق المصري <small>${BR.length}</small></div>${srch("xq-brands","مثلاً: كحة، Congestal، حموضة",q.brands)}<div id="xq-brands-r">${brList()}</div><p class="note">من الملازم المكتوبة بخط الإيد. البراندات بتتغير — اتأكد من الداتابيز والنشرة.</p>`;

// chronic
const chHtml=k=>`<details class="acc"><summary><span>${e(k.ar)}<small>${e(k.t)}</small></span></summary><div class="in">
 <div class="xkv"><h4>يعني إيه؟</h4><p>${e(k.what)}</p></div><div class="xkv"><h4>بيحصل ليه؟</h4><p>${e(k.why)}</p></div>
 <div class="xkv"><h4>الأعراض</h4><p>${e(k.sx)}</p></div><div class="xkv"><h4>الهدف من العلاج</h4><p>${e(k.goal)}</p></div>
 ${k.life&&k.life!=="—"?`<div class="xkv"><h4>من غير أدوية</h4><p>${e(k.life)}</p></div>`:""}
 <div class="xkv"><h4>الأدوية بتعمل إيه</h4>${k.cls.map(d=>`<div class="xcls"><b>${e(d.c)}</b>${d.ex&&d.ex!=="—"?`<div class="ex">${e(d.ex)}</div>`:""}${d.moa&&d.moa!=="—"?`<div>⚙️ ${e(d.moa)}</div>`:""}${d.se&&d.se!=="—"?`<div>⚠️ ${e(d.se)}</div>`:""}${d.tip&&d.tip!=="—"?`<div>💬 ${e(d.tip)}</div>`:""}</div>`).join("")}</div>
 ${k.counter&&k.counter!=="—"?`<div class="xkv"><h4>دورك في الصيدلية</h4><p>${e(k.counter)}</p></div>`:""}
 ${k.red&&k.red!=="—"?`<div class="redx"><b>طوارئ:</b> ${e(k.red)}</div>`:""}</div></details>`;
const chList=()=>filt(CH,"chronic",k=>k.t+k.ar+k.cls.map(d=>d.c+d.ex).join()).map(chHtml).join("")||`<p class="note">مفيش نتايج.</p>`;
V.chronic=()=>`${back}<div class="h2">الأمراض المزمنة <small>${CH.length}</small></div>${srch("xq-chronic","ضغط، سكر، Concor...",q.chronic)}<div id="xq-chronic-r">${chList()}</div><p class="note">للتعليم؛ تغيير أدوية الأمراض المزمنة قرار الدكتور.</p>`;

// encyclopedia
const encList=()=>{const xs=filt(ENC,"enc",x=>x.en+x.ar+x.g+x.what);const gs=[...new Set(xs.map(x=>x.g))];
 return gs.map(g=>`<div class="h2" style="font-size:18px">${e(g)}</div>`+xs.filter(x=>x.g===g).map(x=>`<details class="acc"><summary><span>${e(x.ar)}<small>${e(x.en)}</small></span></summary><div class="in">
 <div class="xkv"><h4>يعني إيه؟</h4><p>${e(x.what)}</p></div>${x.sx!=="—"?`<div class="xkv"><h4>الأعراض</h4><p>${e(x.sx)}</p></div>`:""}${x.dx!=="—"?`<div class="xkv"><h4>التشخيص</h4><p>${e(x.dx)}</p></div>`:""}<div class="xkv"><h4>العلاج بيتم إزاي</h4><p>${e(x.tx)}</p></div></div></details>`).join("")).join("")||`<p class="note">مفيش نتايج.</p>`};
V.enc=()=>`${back}<div class="h2">موسوعة الأمراض <small>ثقافة عامة بعيد عن الـ OTC</small></div>${srch("xq-enc","دوّر: درن، جلطة، ثلاسيميا...",q.enc)}<div id="xq-enc-r">${encList()}</div><p class="note">ثقافة طبية عامة؛ العلاج الفعلي بيحدده الدكتور.</p>`;

// pregnancy
V.preg=()=>`${back}<div class="h2">الحمل والرضاعة</div><div class="card"><h3><i></i>قواعد عامة</h3><ul class="b">${PREG_RULES.map(x=>`<li>${e(x)}</li>`).join("")}</ul></div>
 ${PREG.map(p=>`<details class="acc"><summary><span>${e(p[0])}</span></summary><div class="in"><div class="xkv"><h4>✅ أول اختيار</h4><p>${e(p[1])}</p></div><div class="xkv"><h4>👍 ممكن كمان</h4><p>${e(p[2])}</p></div>${PREG_BR[p[0]]?`<div class="xkv"><h4>🏷️ في السوق المصري</h4><p>${e(PREG_BR[p[0]])}</p></div>`:""}${p[3]!=="—"?`<div class="redx"><b>⛔ تجنّب:</b> ${e(p[3])}</div>`:""}${p[4]!=="—"?`<p class="note">${e(p[4])}</p>`:""}</div></details>`).join("")}
 <p class="note">في الحمل أي دوا بيتأكد مع الدكتور أو الصيدلي. التصنيفات القديمة A/B/C/D/X اتلغت رسميًا وبقى الاعتماد على تفاصيل النشرة.</p>`;

// fridge
V.fridge=()=>`${back}<div class="h2">أدوية التلاجة <small>2-8°م</small></div><div class="card"><table class="fz"><tr><th>المجموعة</th><th>أمثلة</th></tr>${FRIDGE.map(f=>`<tr><td><b>${e(f[0])}</b><div class="note" style="margin:4px 0 0">${e(f[3])}</div></td><td style="direction:ltr;text-align:left">${e(f[1])}</td></tr>`).join("")}</table></div>
 <div class="card rf"><h3><i style="background:var(--coral)"></i>اتذكرت في الملازم بس مش تلاجة</h3><ul class="b">${NOT_FRIDGE.map(n=>`<li><b>${e(n[0])}</b>: ${e(n[1])}</li>`).join("")}</ul></div>
 <div class="card"><h3><i></i>قواعد</h3><ul class="b"><li>التلاجة 2-8° مش الفريزر؛ اللي اتجمد يترمي.</li><li>ما تحطش الدوا في باب التلاجة ولا لازق في الحيطة الورانية.</li><li>ترمومتر وسجل حرارة يومي؛ لو الكهربا قطعت سجّل المدة.</li><li>في التوصيل: شنطة تبريد من غير ما التلج يلمس العلبة.</li></ul></div>`;

// red flags quiz
V.er=()=>`${back}<div class="h2">حالات خطيرة <small>دوس على الحالة تشوف الإجابة</small></div>${ER.map((r,i)=>`<div class="card flip" data-flip="${i}"><p style="margin:0;font-weight:700">🧑 ${e(r[0])}</p><div class="ans"><div class="xkv"><h4>غالبًا</h4><p class="en" style="direction:ltr;text-align:left">${e(r[1])}</p></div>${r[2]!=="—"?`<div class="xkv"><h4>درس للصيدلي</h4><p>${e(r[2])}</p></div>`:""}<div class="redx">حوّل فورًا — ما تحاولش تعالج في الصيدلية.</div></div></div>`).join("")}<p class="note">الأفكار من كتاب 100 Cases in Acute Medicine، متلخصة بزاوية الصيدلي.</p>`;

// ddx
const ddxList=()=>filt(DDX,"ddx",d=>d.join(" ")).map(d=>`<div class="card"><h3><i></i><span class="en">${e(d[0])}</span></h3>${d[1]!=="—"?`<div class="xkv"><h4>الشائع</h4><p>${e(d[1])}</p></div>`:""}<div class="redx"><b>🚩 علامات خطر:</b> ${e(d[2])}</div></div>`).join("");
V.ddx=()=>`${back}<div class="h2">التشخيص التفريقي <small>العرض ده ممكن يكون إيه؟</small></div>${srch("xq-ddx","Headache، كحة، دوخة...",q.ddx)}<div id="xq-ddx-r">${ddxList()}</div><p class="note">مستوحى من Differential Diagnosis (common vs rare) — نسخة الملف كانت ناقصة/تالفة فاتقرا الجزء الأول بس.</p>`;



// AI settings (free keys)
const keyBox=(id,label,val,help,ph)=>`<label for="${id}">${label}</label><input id="${id}" type="password" autocomplete="off" placeholder="${ph}" value="${e(val)}"><p class="note" style="margin:4px 0 0">${help}</p>`;
const KEYS=[["gk",()=>gemKey,"1) Gemini — الأساسي","AIza...",`<a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener">aistudio.google.com/apikey</a> ← Create API key`],
 ["qk",()=>groqKey,"2) Groq — احتياطي","gsk_...",`<a href="https://console.groq.com/keys" target="_blank" rel="noopener">console.groq.com/keys</a> ← Create API Key (من غير فيزا)`],
 ["ok",()=>window.orKey,"3) OpenRouter — احتياطي فيه موديلات صور مجانية كتير","sk-or-...",`<a href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener">openrouter.ai/settings/keys</a> ← Create Key (الموديلات اللي آخرها :free ببلاش)`],
 ["mk",()=>window.misKey,"4) Mistral — احتياطي","...",`<a href="https://console.mistral.ai/api-keys" target="_blank" rel="noopener">console.mistral.ai/api-keys</a> ← خطة Experiment المجانية`]];
V.ai=()=>{const inClaude=!!window.claude;const has=KEYS.some(k=>k[1]().get());const ps=(window.aiProviders?aiProviders():[]);
 return `${back}<div class="h2">الذكاء الاصطناعي</div>
 <div class="card"><h3><i></i>بيشتغل إزاي</h3><ol class="b" style="line-height:1.9">${inClaude?"<li>جوه Claude: بيستخدم Claude الأول.</li>":""}<li>بيلف على كل موديلات الصور المجانية في كل مفتاح عندك (Gemini ← Groq ← OpenRouter ← Mistral). اللي يوصل لحده بيستريح والتاني يكمّل.</li><li>لو كل موديلات الصور خلصت: الفون بيقرا النص من الصورة، ويبعته لموديل نصّي مجاني (حدوده منفصلة) يرتّبه.</li><li>لو مفيش نت أو مفيش أي حاجة: قراءة على الفون نفسه + مطابقة مع الأدوية المصرية.</li><li>وفي القارئ نفسه: قص، لف، تحسين الصورة، كتابة بإيدك، أو تبعت الصورة لأي تطبيق ذكاء اصطناعي وتلصق الرد.</li></ol>
 ${ps.some(p=>p.on)?`<div class="chips" style="margin-top:8px">${ps.filter(p=>p.on).map(p=>`<span class="chip">${p.bad?"❌":p.cooling?"⏳":"✅"} ${p.name}${p.cooling?` (${p.cooling} مستريح)`:""}</span>`).join("")}</div>`:""}</div>
 <div class="card calc"><h3><i></i>المفاتيح المجانية (بتتحفظ على الفون ده بس)</h3><p class="note" style="margin-top:0">كل ما تحط مفاتيح أكتر، كل ما القراءة تفضل شغالة. واحد كفاية، والباقي احتياطي.</p>
 ${KEYS.map(([id,o,l,ph,h])=>keyBox(id,l,o().get(),h,ph)).join('<div style="height:10px"></div>')}
 <div style="display:flex;gap:8px;margin-top:12px"><button class="btn" id="gksave" style="flex:1">حفظ وجرّب</button>${has?`<button class="btn" id="gkdel" style="background:var(--coral)">مسح الكل</button>`:""}</div>
 <div id="gkres" class="res" style="margin-top:10px"></div></div>
 <div class="card rf"><h3><i style="background:var(--coral)"></i>خصوصية</h3><p style="margin:0;line-height:1.8">الخدمات المجانية ممكن تستخدم اللي بتبعته لتحسين خدماتها. غطّي اسم المريض وبياناته قبل التصوير.</p></div>`};
document.addEventListener("click",async ev=>{
 if(ev.target.id==="gksave"){const out=document.getElementById("gkres");KEYS.forEach(([id,o])=>o().set(document.getElementById(id).value.trim()));
  await (window.reloadAI&&reloadAI());if(!KEYS.some(k=>k[1]().get())){out.textContent="الصق مفتاح واحد على الأقل.";return}
  out.textContent="بجرّب...";try{const s=gemSample();const j=await s.json('Return {"ok":true,"msg":"<one short Egyptian Arabic greeting>"}');out.innerHTML=`✅ شغال (${e(aiStatus.last)}): ${e(j.msg||"تمام")}`;}
  catch(er){out.innerHTML=`<span style="color:var(--coral)">${er.code==="bad_key"?"مفتاح Gemini غلط — انسخه تاني.":er.code==="bad_groq_key"?"مفتاح Groq غلط — انسخه تاني.":er.code==="bad_other_key"?"مفتاح OpenRouter أو Mistral غلط.":er.code==="rate_limited"?"المفاتيح سليمة بس الموديلات واصلة للحد دلوقتي، جرّب بعد دقيقة.":"ما اشتغلش: "+e(er.message||er.code)}</span>`}}
 if(ev.target.id==="gkdel"){KEYS.forEach(([,o])=>o().set(""));await (window.reloadAI&&reloadAI());render()}});
// vitamins
const vitList=()=>filt(VIT,"vit",v=>v.join(" ")).map(v=>`<details class="acc"><summary><span>${e(v[1])}<small>${e(v[0])}</small></span></summary><div class="in">
 <div class="xkv"><h4>بيعمل إيه</h4><p>${e(v[2])}</p></div>${v[3]!=="—"?`<div class="xkv"><h4>مصادره في الأكل</h4><p>${e(v[3])}</p></div>`:""}
 ${v[4]!=="—"?`<div class="xkv"><h4>أعراض النقص</h4><p>${e(v[4])}</p></div>`:""}${v[5]!=="—"?`<div class="redx"><b>الزيادة:</b> ${e(v[5])}</div>`:""}
 ${v[6]!=="—"?`<div class="xkv"><h4>الاحتياج اليومي للكبار</h4><p>${e(v[6])}</p></div>`:""}<div class="xkv"><h4>🏷️ في السوق</h4><p>${e(v[7])}</p></div>${v[8]!=="—"?`<p class="note">💬 ${e(v[8])}</p>`:""}</div></details>`).join("")||`<p class="note">مفيش نتايج.</p>`;
V.vit=()=>`${back}<div class="h2">الفيتامينات والمعادن <small>${VIT.length}</small></div><div class="card"><h3><i></i>قواعد</h3><ul class="b">${VIT_RULES.map(x=>`<li>${e(x)}</li>`).join("")}</ul></div>${srch("xq-vit","B12، حديد، تساقط شعر...",q.vit)}<div id="xq-vit-r">${vitList()}</div>`;
// labs
const labList=()=>filt(LABS,"labs",l=>l.join(" ")).map(l=>`<details class="acc"><summary><span>${e(l[0])}</span></summary><div class="in">${l[1]!=="—"?`<div class="xkv"><h4>القيم</h4><p style="direction:ltr;text-align:left">${e(l[1])}</p></div>`:""}<div class="xkv"><h4>إمتى تطلبه / تنصح بيه</h4><p>${e(l[2])}</p></div>${l[3]!=="—"?`<p class="note">💬 ${e(l[3])}</p>`:""}</div></details>`).join("");
const symList=()=>filt(SYM2LAB,"labs",s=>s.join(" ")).map(s=>`<div class="row" style="display:block"><b>${e(s[0])}</b><div style="opacity:.8;margin-top:4px">🧪 ${e(s[1])}</div></div>`).join("");
V.labs=()=>`${back}<div class="h2">التحاليل <small>العرض ده محتاج تحلل إيه؟</small></div>${srch("xq-labs","تعب، تنميل، TSH...",q.labs)}<div id="xq-labs-r"><div class="list">${symList()}</div><div class="h2" style="font-size:18px">التحاليل نفسها</div>${labList()}</div><p class="note">القيم الطبيعية بتختلف بين المعامل — المرجع هو الرقم المكتوب جنب النتيجة في التقرير.</p>`;
// tips
V.tips=()=>`${back}<div class="h2">نصايح الكاونتر</div>${TIPS.map(t=>`<details class="acc"><summary><span>${e(t.t)}</span></summary><div class="in"><ul class="b">${t.pts.map(x=>`<li>${e(x)}</li>`).join("")}</ul></div></details>`).join("")}
 <div class="h2">أسئلة سريعة <small>دوس تشوف الرد</small></div>${QQ.map((x,i)=>`<div class="card flip" data-flip="q${i}"><p style="margin:0;font-weight:700">❓ ${e(x.q)}</p><div class="ans"><p style="margin:8px 0 0">${e(x.a)}</p></div></div>`).join("")}`;

// dose calculator
const P=[["Paracetamol drops 100mg/ml (Cetal drops)",100],["Paracetamol syrup 120mg/5ml (Cetal/Abimol)",24],["Paracetamol syrup 250mg/5ml",50]];
const I=[["Ibuprofen syrup 100mg/5ml (Brufen/Cetafen)",20],["Ibuprofen 200mg/5ml (forte)",40]];
const estW=(age,unit)=>{if(!age)return 0;const m=unit==="m"?age:age*12;if(m<12)return 0.5*m+4;const y=m/12;return y<=5?2*y+8:3*y+7};
const calc=()=>{const w=+document.getElementById("dw").value,a=+document.getElementById("da").value,u=document.getElementById("du").value;
 const W=w||estW(a,u);const out=document.getElementById("dres");if(!W){out.innerHTML="اكتب الوزن (الأحسن) أو السن.";return}
 const months=u==="m"?a:a*12;const r=x=>Math.round(x*10)/10;
 let h=`<div>الوزن المستخدم: <b>${r(W)} كجم</b>${w?"":" (تقديري من السن — الوزن الحقيقي أدق)"}</div>`;
 h+=`<div style="margin-top:8px"><b>Paracetamol</b> 10-15 mg/kg/dose = <b>${r(W*10)}-${r(W*15)} مجم</b> كل 4-6 ساعات، أقصى 4 جرعات/يوم (60 مجم/كجم/يوم)</div>`+P.map(p=>`<div>• ${p[0]}: <b>${r(W*10/p[1])}-${r(W*15/p[1])} مل</b></div>`).join("");
 if(a&&months<3&&!w)h+=`<div class="redx">أقل من 3 شهور مع سخونية → دكتور.</div>`;
 h+=`<div style="margin-top:8px"><b>Ibuprofen</b> 5-10 mg/kg/dose = <b>${r(W*5)}-${r(W*10)} مجم</b> كل 6-8 ساعات (أقصى 30-40 مجم/كجم/يوم)</div>`+(W<5||(a&&months<3)?`<div class="redx">مش تحت 3 شهور أو 5 كجم.</div>`:I.map(p=>`<div>• ${p[0]}: <b>${r(W*5/p[1])}-${r(W*10/p[1])} مل</b></div>`).join(""));
 out.innerHTML=h+`<p class="note">اتأكد دايمًا من تركيز المنتج اللي في إيدك ومن جدول الجرعات في النشرة.</p>`};
V.dose=()=>`${back}<div class="h2">حاسبة جرعات الأطفال</div><div class="card calc"><label for="dw">الوزن (كجم)</label><input id="dw" type="number" inputmode="decimal" min="1" max="80" placeholder="مثلاً 12">
 <label for="da">أو السن</label><div style="display:flex;gap:8px"><input id="da" type="number" inputmode="numeric" min="0" placeholder="السن"><select id="du" style="max-width:120px"><option value="y">سنة</option><option value="m">شهر</option></select></div>
 <button class="btn" id="dgo" style="margin-top:12px;width:100%">احسب</button><div class="res" id="dres" style="margin-top:12px"></div></div>
 <div class="card"><h3><i></i>تقدير الوزن من السن</h3><ul class="b"><li>1-12 شهر: (0.5 × الشهور) + 4</li><li>1-5 سنين: (2 × السنين) + 8</li><li>6-12 سنة: (3 × السنين) + 7</li></ul></div>`;

document.addEventListener("click",ev=>{const f=ev.target.closest("[data-flip]");if(f){const was=f.classList.contains("open");f.classList.toggle("open");if(!was&&!f.dataset.got){f.dataset.got=1;window.xpOnce&&xpOnce("card:"+(location.hash||"")+":"+(f.textContent||"").trim().slice(0,40),1,f)}}
 if(ev.target.id==="dgo")calc();
 const sm=ev.target.closest("details.acc>summary");if(sm&&!sm.parentElement.open&&!sm.dataset.got){sm.dataset.got=1;window.xpOnce&&xpOnce("card:"+(location.hash||"")+":"+(sm.textContent||"").trim().slice(0,40),1,sm)}});
const stag=()=>{document.querySelectorAll("#app .xg,#app [id$=-r],#app .list").forEach(b=>{b.classList.add("stag");[...b.children].forEach((c,i)=>c.style.setProperty("--j",Math.min(i,14)))})};
document.addEventListener("pointerdown",ev=>{const b=ev.target.closest("button,.row,.xt,.card.flip,details.acc>summary");if(!b||matchMedia("(prefers-reduced-motion: reduce)").matches)return;const r=b.getBoundingClientRect(),d=document.createElement("span");d.className="rp";d.style.left=(ev.clientX-r.left)+"px";d.style.top=(ev.clientY-r.top)+"px";if(getComputedStyle(b).position==="static")b.style.position="relative";b.appendChild(d);setTimeout(()=>d.remove(),600)},{passive:true});
const hook=()=>{stag();bind("xq-cases","cases",casesList);bind("xq-brands","brands",brList);bind("xq-chronic","chronic",chList);bind("xq-enc","enc",encList);bind("xq-ddx","ddx",ddxList);bind("xq-vit","vit",vitList);bind("xq-labs","labs",()=>`<div class="list">${symList()}</div><div class="h2" style="font-size:18px">التحاليل نفسها</div>${labList()}`)};
new MutationObserver(hook).observe(document.getElementById("app"),{childList:true});
const mine=["ai","vit","labs","cases","brands","chronic","enc","preg","fridge","er","ddx","tips","dose"];
if(mine.includes((location.hash||"").slice(1))||!location.hash||location.hash==="#home")render();
})();
