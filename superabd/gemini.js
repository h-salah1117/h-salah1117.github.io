/* Superabd free AI layer — keeps working when one provider/model hits its limit.
   Order: Claude (when opened inside Claude) → every free Gemini/Gemma model on the user's key (auto-discovered)
   → Groq vision models (optional key) → on-device OCR + Egyptian drug-name matching (always works, approximate).
   Keys live only in this device's localStorage. Exposes window.gemSample(), window.wrapSample(), window.gemKey, window.groqKey, window.aiStatus. */
(function(){
const LS={get:k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}},set:(k,v)=>{try{v?localStorage.setItem(k,String(v).trim()):localStorage.removeItem(k)}catch(e){}}};
window.gemKey={get:()=>LS.get("otc-gemkey"),set:v=>{LS.set("otc-gemkey",v);LS.set("otc-gemmodels","")}};
window.groqKey={get:()=>LS.get("otc-groqkey"),set:v=>{LS.set("otc-groqkey",v);LS.set("otc-groqmodels","")}};
const err=(code,msg,extra)=>Object.assign(new Error(msg||code),{code},extra||{});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=no;r.readAsDataURL(f)});
const parseJSON=t=>{t=String(t||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"");
 try{return JSON.parse(t)}catch(e){const a=t.search(/[\[{]/),z=Math.max(t.lastIndexOf("}"),t.lastIndexOf("]"));if(a>=0&&z>a){try{return JSON.parse(t.slice(a,z+1))}catch(_){}}throw err("bad_json")}};
const cool={};const cooling=m=>cool[m]&&cool[m]>Date.now();const rest=(m,ms)=>{cool[m]=Date.now()+ms};
const status=window.aiStatus={last:"",tried:[]};

/* ---------- Gemini / Gemma (Google AI Studio free key) ---------- */
async function gemModels(key){const cached=LS.get("otc-gemmodels");if(cached){try{const c=JSON.parse(cached);if(Date.now()-c.t<864e5&&c.m.length)return c.m}catch(e){}}
 let names=[];try{const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(key)}`);
  if(r.status===400||r.status===403)throw err("bad_key");if(r.ok){const j=await r.json();names=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes("generateContent")).map(m=>m.name.replace(/^models\//,""))}}catch(e){if(e.code==="bad_key")throw e}
 const bad=/(image|tts|audio|live|embed|aqa|thinking-exp|learnlm|robotics|computer-use|veo|imagen|nano|banana|native|deep-research)/i;
 const ver=n=>parseFloat((n.match(/(\d+(\.\d+)?)/)||[0,0])[1])||0;
 const rank=n=>(/gemma/.test(n)?40:0)+(/pro/.test(n)?30:0)+(/lite/.test(n)?5:0)+(/preview|exp/.test(n)?8:0)-ver(n);
 let m=names.filter(n=>/^(gemini|gemma)/.test(n)&&!bad.test(n)&&!/gemma-3n|gemma-3-1b|gemma-3-4b/.test(n));
 if(!m.length)m=["gemini-flash-latest","gemini-flash-lite-latest","gemma-3-27b-it"];
 m=[...new Set(m)].sort((a,b)=>rank(a)-rank(b));if(names.length)LS.set("otc-gemmodels",JSON.stringify({t:Date.now(),m}));return m}
async function gemCall(model,key,prompt,imgs){const isGemma=/gemma/.test(model);
 const parts=[{text:prompt}];for(const f of imgs)parts.push({inline_data:{mime_type:f.type||"image/jpeg",data:await b64(f)}});
 const gc={temperature:0.2};if(!isGemma)gc.responseMimeType="application/json";
 if(/gemini-2\.5/.test(model))gc.thinkingConfig={thinkingBudget:0};else if(/gemini-3|latest/.test(model))gc.thinkingConfig={thinkingLevel:"low"};
 const send=g=>fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:g})});
 let r=await send(gc);if(r.status===400&&gc.thinkingConfig){delete gc.thinkingConfig;r=await send(gc)}
 if(r.status===400&&gc.responseMimeType){delete gc.responseMimeType;r=await send(gc)}
 if(!r.ok){const j=await r.json().catch(()=>({}));const msg=(j.error&&j.error.message)||"";
  if(/API key not valid|API_KEY_INVALID/i.test(msg))throw err("bad_key",msg);
  if(r.status===429){const d=/per ?day|PerDay/i.test(msg);throw err("rate_limited",msg,{wait:d?6*36e5:65e3})}
  if(r.status===400&&/image|inline|mime|modalit/i.test(msg))throw err("no_vision",msg);
  throw err("model_fail",`${r.status} ${msg}`.slice(0,160),{wait:r.status>=500?20e3:36e5,http:r.status})}
 const j=await r.json();const c=j.candidates&&j.candidates[0];const text=c&&c.content?(c.content.parts||[]).map(p=>p.text||"").join(""):"";
 if(!text)throw err("model_fail","empty answer",{wait:15e3});return parseJSON(text)}

/* ---------- Groq (optional second free key) ---------- */
const GROQ_VISION=["qwen/qwen3.8-27b","qwen/qwen3.6-27b","meta-llama/llama-4-maverick-17b-128e-instruct","meta-llama/llama-4-scout-17b-16e-instruct"];
async function groqModels(key){const cached=LS.get("otc-groqmodels");if(cached){try{const c=JSON.parse(cached);if(Date.now()-c.t<864e5)return c.m}catch(e){}}
 let ids=[];const r=await fetch("https://api.groq.com/openai/v1/models",{headers:{Authorization:"Bearer "+key}});if(r.status===401)throw err("bad_groq_key");if(r.ok){ids=((await r.json()).data||[]).map(x=>x.id)}
 const vis=GROQ_VISION.filter(v=>ids.includes(v)).concat(ids.filter(i=>/vision|-vl|scout|maverick/i.test(i)&&!GROQ_VISION.includes(i)));
 const txt=ids.filter(i=>/llama-3\.3-70b|qwen|gpt-oss|kimi/i.test(i)&&!/guard|whisper|tts|prompt/i.test(i));
 const m={vis:vis.length?vis:GROQ_VISION,txt:txt.length?txt:["llama-3.3-70b-versatile"]};if(ids.length)LS.set("otc-groqmodels",JSON.stringify({t:Date.now(),m}));return m}
async function groqCall(model,key,prompt,imgs){const content=[{type:"text",text:prompt}];for(const f of imgs)content.push({type:"image_url",image_url:{url:`data:${f.type||"image/jpeg"};base64,${await b64(f)}`}});
 const body={model,temperature:0.2,messages:[{role:"user",content:imgs.length?content:prompt}],response_format:{type:"json_object"}};
 const send=()=>fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify(body)});
 let r=await send();if(r.status===400){delete body.response_format;r=await send()}
 if(r.status===401)throw err("bad_groq_key");if(r.status===429)throw err("rate_limited","groq limit",{wait:65e3});
 if(!r.ok){const t=await r.text();throw err("model_fail",`${r.status} ${t}`.slice(0,160),{wait:r.status>=500?20e3:36e5})}
 const j=await r.json();return parseJSON(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)}

/* ---------- on-device fallback: Tesseract OCR + Egyptian brand matching ---------- */
let tessP=null;const loadTess=()=>tessP||(tessP=new Promise((ok,no)=>{if(window.Tesseract)return ok(window.Tesseract);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=()=>ok(window.Tesseract);s.onerror=()=>{tessP=null;no(err("offline"))};document.head.appendChild(s)}));
const lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
async function localRead(img){const T=await loadTess();const r=await T.recognize(img,"eng");const text=(r&&r.data&&r.data.text)||"";
 const STOP=new Set("MEDICAL CLINIC CLINICS DOCTOR HOSPITAL PROF PROFESSOR CONSULTANT LECTURER FACULTY MEDICINE UNIVERSITY CAIRO GIZA EGYPT DATE NAME TABLET TABLETS CAPSULE CAPS SYRUP DROPS CREAM SPRAY DAILY TIMES AFTER BEFORE MEAL MEALS PHONE MOBILE ADDRESS STREET CENTER CENTRE SPECIALIST DIPLOMA MASTER MEMBER FELLOW SURGERY INTERNAL PEDIATRIC PEDIATRICS CHILDREN WOMEN FOR AND THE WITH".split(" "));
 const words=[...new Set((text.match(/[A-Za-z][A-Za-z-]{3,}/g)||[]).map(w=>w.toUpperCase().replace(/-/g,"")))].filter(w=>!STOP.has(w));
 const brands=(typeof RXB!=="undefined"?RXB:[]).map(b=>String(b).toUpperCase());const hits=[];
 for(const w of words){let best=null,bd=9;for(const b of brands){const d=lev(w,b);if(d<bd){bd=d;best=b}if(d===0)break}
  if(best&&bd<=(w.length>6?2:1)&&!hits.some(h=>h.b===best))hits.push({w,b:best,d:bd})}
 const items=hits.slice(0,12).map(h=>({as_written:h.w,brand_guess:h.b,alternatives:[],active_ingredient:"",strength:"",form:"",sig_eg:"",purpose_eg:"",moa_eg:"",reason_eg:"اتقرا على الجهاز من غير ذكاء اصطناعي",confidence:h.d===0?0.5:0.3}));
 return{doctor:{name:"",specialty:"",specialty_eg:"مش متحدد (قراءة على الجهاز)"},diagnosis_eg:"",raw_lines:text.split("\n").filter(Boolean).slice(0,20),links_eg:"",items,
  warnings_eg:["دي قراءة تقريبية على الجهاز لأن خدمات الذكاء الاصطناعي المجانية مش متاحة دلوقتي — اتأكد من كل اسم بنفسك، وجرّب تاني بعد شوية لقراءة كاملة."],unreadable_eg:items.length?"":"ما لقيتش أسماء أدوية واضحة. جرّب صورة أوضح، أو بعد شوية لما الذكاء الاصطناعي يرجع.",_local:true}}

/* ---------- the chain ---------- */
async function chain(prompt,opt){const imgs=opt.images||[],tool=(opt.tools||[])[0];status.tried=[];let lastErr=null;
 const p=prompt+(tool?"\n\nYou cannot call tools. For every drug give your best brand_guess plus 2 alternatives; the app matches them to the Egyptian database.":"")+"\n\nReply with valid JSON only — no prose, no code fences.";
 const finish=async(out,who)=>{status.last=who;if(tool&&out&&Array.isArray(out.items)){for(const it of out.items){for(const q of [it.brand_guess,...(it.alternatives||[]),it.as_written].filter(Boolean)){let r=[];try{r=await tool.execute({query:String(q)})}catch(e){}if(r&&r.length){it.db_match=r[0].product;if(!it.active_ingredient)it.active_ingredient=r[0].ingredients;break}}}}return out};
 const gk=window.gemKey.get();
 if(gk){let models=[];try{models=await gemModels(gk)}catch(e){lastErr=e}
  for(const m of models){if(cooling("g:"+m)||(imgs.length&&cooling("gv:"+m)))continue;
   for(let attempt=0;attempt<2;attempt++){try{status.tried.push(m);return await finish(await gemCall(m,gk,p,imgs),"Gemini · "+m)}
    catch(e){lastErr=e;if(e.code==="bad_key"){models=[];break}
     if(e.code==="no_vision"){rest("gv:"+m,864e5);break}
     if(e.code==="model_fail"&&e.http>=500&&attempt===0){await sleep(1200);continue}
     rest("g:"+m,e.wait||65e3);break}}
   if(lastErr&&lastErr.code==="bad_key")break}}
 const qk=window.groqKey.get();
 if(qk){let gm=null;try{gm=await groqModels(qk)}catch(e){lastErr=e}
  if(gm)for(const m of (imgs.length?gm.vis:gm.txt.concat(gm.vis))){if(cooling("q:"+m))continue;try{status.tried.push(m);return await finish(await groqCall(m,qk,p,imgs),"Groq · "+m)}catch(e){lastErr=e;if(e.code==="bad_groq_key")break;rest("q:"+m,e.wait||65e3)}}}
 if(imgs.length){try{const o=await finish(await localRead(imgs[0]),"on-device");if(lastErr&&/bad_/.test(lastErr.code||""))o.warnings_eg.unshift(lastErr.code==="bad_key"?"مفتاح Gemini غلط — صلّحه من ✨ الذكاء الاصطناعي عشان تاخد قراءة كاملة.":"مفتاح Groq غلط.");return o}catch(e){}}
 if(lastErr&&(lastErr.code==="bad_key"||lastErr.code==="bad_groq_key"))throw lastErr;throw err((gk||qk)?"rate_limited":"no_key")}

window.gemSample=function(){if(!window.gemKey.get()&&!window.groqKey.get())return{provider:"local",limits:async()=>({images:true}),json:async(prompt,opt={})=>{if((opt.images||[]).length)return localRead(opt.images[0]);throw err("no_key")}};
 return{provider:"free",limits:async()=>({images:true}),json:(prompt,opt={})=>chain(prompt,opt)}};
window.wrapSample=function(primary){if(!primary)return window.gemSample();return{provider:"claude",limits:()=>primary.limits(),
 async json(prompt,opt={}){try{const r=await primary.json(prompt,opt);status.last="Claude";return r}catch(e){if(e&&e.code==="not_granted")throw e;
  return window.gemSample().json(prompt,opt)}}}};
})();
