/* Superabd free AI layer — keeps working when one provider/model hits its limit.
   Order: Claude (when opened inside Claude) → every free Gemini/Gemma model on the user's key (auto-discovered)
   → Groq vision models (optional key) → on-device OCR + Egyptian drug-name matching (always works, approximate).
   + OpenRouter / Mistral free keys, OCR→text-model rescue, timeouts.
   Keys live only in this device's localStorage. Exposes window.gemSample(), window.wrapSample(), window.gemKey, window.groqKey, window.aiStatus. */
(function(){
const LS={get:k=>{try{return localStorage.getItem(k)||""}catch(e){return ""}},set:(k,v)=>{try{v?localStorage.setItem(k,String(v).trim()):localStorage.removeItem(k)}catch(e){}}};
window.gemKey={get:()=>LS.get("otc-gemkey"),set:v=>{LS.set("otc-gemkey",v);LS.set("otc-gemmodels","")}};
window.groqKey={get:()=>LS.get("otc-groqkey"),set:v=>{LS.set("otc-groqkey",v);LS.set("otc-groqmodels","")}};
window.orKey={get:()=>LS.get("otc-orkey"),set:v=>{LS.set("otc-orkey",v);LS.set("otc-ormodels","")}};
window.misKey={get:()=>LS.get("otc-miskey"),set:v=>{LS.set("otc-miskey",v);LS.set("otc-mismodels","")}};
const anyKey=()=>!!(window.gemKey.get()||window.groqKey.get()||window.orKey.get()||window.misKey.get());window.anyAIKey=anyKey;
const err=(code,msg,extra)=>Object.assign(new Error(msg||code),{code},extra||{});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
/* every network call has a time limit, so a stuck model never freezes the reader */
let TMO=40000;
async function tfetch(url,opt={},ms=TMO){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);
 try{return await fetch(url,Object.assign({},opt,{signal:c.signal}))}catch(e){if(e&&e.name==="AbortError")throw err("model_fail","timeout",{wait:9e4});if(!navigator.onLine)throw err("offline");throw err("model_fail",String(e&&e.message||e).slice(0,120),{wait:3e4})}finally{clearTimeout(t)}}
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=no;r.readAsDataURL(f)});
const parseJSON=t=>{t=String(t||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"");
 try{return JSON.parse(t)}catch(e){const a=t.search(/[\[{]/),z=Math.max(t.lastIndexOf("}"),t.lastIndexOf("]"));if(a>=0&&z>a){try{return JSON.parse(t.slice(a,z+1))}catch(_){}}throw err("bad_json")}};
const cool={};const cooling=m=>cool[m]&&cool[m]>Date.now();const rest=(m,ms)=>{cool[m]=Date.now()+ms};
const status=window.aiStatus={last:"",tried:[]};

/* ---------- Gemini / Gemma (Google AI Studio free key) ---------- */
async function gemModels(key){const cached=LS.get("otc-gemmodels");if(cached){try{const c=JSON.parse(cached);if(Date.now()-c.t<864e5&&c.m.length)return c.m}catch(e){}}
 let names=[];try{const r=await tfetch(`https://generativelanguage.googleapis.com/v1beta/models?pageSize=200&key=${encodeURIComponent(key)}`);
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
 const send=g=>tfetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({contents:[{role:"user",parts}],generationConfig:g})});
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
 let ids=[];const r=await tfetch("https://api.groq.com/openai/v1/models",{headers:{Authorization:"Bearer "+key}});if(r.status===401)throw err("bad_groq_key");if(r.ok){ids=((await r.json()).data||[]).map(x=>x.id)}
 const vis=GROQ_VISION.filter(v=>ids.includes(v)).concat(ids.filter(i=>/vision|-vl|scout|maverick/i.test(i)&&!GROQ_VISION.includes(i)));
 const txt=ids.filter(i=>/llama-3\.3-70b|qwen|gpt-oss|kimi/i.test(i)&&!/guard|whisper|tts|prompt/i.test(i));
 const m={vis:vis.length?vis:GROQ_VISION,txt:txt.length?txt:["llama-3.3-70b-versatile"]};if(ids.length)LS.set("otc-groqmodels",JSON.stringify({t:Date.now(),m}));return m}
async function groqCall(model,key,prompt,imgs){const content=[{type:"text",text:prompt}];for(const f of imgs)content.push({type:"image_url",image_url:{url:`data:${f.type||"image/jpeg"};base64,${await b64(f)}`}});
 const body={model,temperature:0.2,messages:[{role:"user",content:imgs.length?content:prompt}],response_format:{type:"json_object"}};
 const send=()=>tfetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},body:JSON.stringify(body)});
 let r=await send();if(r.status===400){delete body.response_format;r=await send()}
 if(r.status===401)throw err("bad_groq_key");if(r.status===429)throw err("rate_limited","groq limit",{wait:65e3});
 if(!r.ok){const t=await r.text();throw err("model_fail",`${r.status} ${t}`.slice(0,160),{wait:r.status>=500?20e3:36e5})}
 const j=await r.json();return parseJSON(j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content)}

/* ---------- OpenRouter (optional free key — many ":free" vision models) ---------- */
async function orModels(){const cached=LS.get("otc-ormodels");if(cached){try{const c=JSON.parse(cached);if(Date.now()-c.t<864e5&&c.m.vis.length)return c.m}catch(e){}}
 let list=[];try{const r=await tfetch("https://openrouter.ai/api/v1/models",{},12000);if(r.ok)list=(await r.json()).data||[]}catch(e){}
 const free=list.filter(m=>/:free$/.test(m.id)||(m.pricing&&+m.pricing.prompt===0&&+m.pricing.completion===0));
 const isVis=m=>((m.architecture&&m.architecture.input_modalities)||[]).includes("image")||/vision|-vl|vl-/i.test(m.id);
 const rank=id=>(/qwen.*vl|qwen3/i.test(id)?0:/gemma-3|gemma-4/i.test(id)?1:/llama-4|maverick|scout/i.test(id)?2:/mistral-small|pixtral/i.test(id)?3:5);
 const vis=free.filter(isVis).map(m=>m.id).sort((a,b)=>rank(a)-rank(b)).slice(0,8);
 const txt=free.filter(m=>!isVis(m)).map(m=>m.id).filter(i=>/deepseek|llama-3\.3|qwen|gpt-oss|mistral|gemma/i.test(i)).slice(0,5);
 const m={vis:vis.length?vis:["qwen/qwen2.5-vl-72b-instruct:free","meta-llama/llama-4-maverick:free","google/gemma-3-27b-it:free","mistralai/mistral-small-3.1-24b-instruct:free"],txt:txt.length?txt:["deepseek/deepseek-chat-v3-0324:free","meta-llama/llama-3.3-70b-instruct:free"]};
 if(list.length)LS.set("otc-ormodels",JSON.stringify({t:Date.now(),m}));return m}
async function oaCall(url,key,model,prompt,imgs,strImg){const content=[{type:"text",text:prompt}];
 for(const f of imgs){const u=`data:${f.type||"image/jpeg"};base64,${await b64(f)}`;content.push({type:"image_url",image_url:strImg?u:{url:u}})}
 const body={model,temperature:0.2,messages:[{role:"user",content:imgs.length?content:prompt}],response_format:{type:"json_object"}};
 const send=()=>tfetch(url,{method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key,"HTTP-Referer":location.origin,"X-Title":"Superabd"},body:JSON.stringify(body)});
 let r=await send();if(r.status===400){delete body.response_format;r=await send()}
 if(r.status===401||r.status===403)throw err("bad_other_key");if(r.status===429||r.status===402)throw err("rate_limited","limit",{wait:r.status===402?36e5:65e3});
 if(r.status===404)throw err("model_fail","gone",{wait:864e5});
 if(!r.ok){const t=await r.text();throw err("model_fail",`${r.status} ${t}`.slice(0,160),{wait:r.status>=500?20e3:36e5})}
 const j=await r.json();const c=j.choices&&j.choices[0]&&j.choices[0].message&&j.choices[0].message.content;if(!c)throw err("model_fail","empty",{wait:15e3});
 return parseJSON(Array.isArray(c)?c.map(x=>x.text||"").join(""):c)}

/* ---------- Mistral (optional free "Experiment" key — Pixtral / Mistral Small vision) ---------- */
async function misModels(key){const cached=LS.get("otc-mismodels");if(cached){try{const c=JSON.parse(cached);if(Date.now()-c.t<864e5)return c.m}catch(e){}}
 let ids=[];try{const r=await tfetch("https://api.mistral.ai/v1/models",{headers:{Authorization:"Bearer "+key}},12000);if(r.status===401)throw err("bad_other_key");if(r.ok)ids=((await r.json()).data||[]).filter(x=>!x.deprecation).map(x=>({id:x.id,v:!!(x.capabilities&&x.capabilities.vision)}))}catch(e){if(e.code==="bad_other_key")throw e}
 const vis=[...new Set(ids.filter(x=>x.v&&/latest/.test(x.id)).map(x=>x.id))];
 const m={vis:vis.length?vis.sort((a,b)=>(/small|medium/.test(a)?0:1)-(/small|medium/.test(b)?0:1)):["mistral-small-latest","pixtral-12b-latest","mistral-medium-latest"],txt:["mistral-small-latest"]};
 if(ids.length)LS.set("otc-mismodels",JSON.stringify({t:Date.now(),m}));return m}

/* ---------- on-device fallback: image clean-up + two OCR passes + Egyptian brand matching ---------- */
let tessP=null;const loadTess=()=>tessP||(tessP=new Promise((ok,no)=>{if(window.Tesseract)return ok(window.Tesseract);const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js";s.onload=()=>ok(window.Tesseract);s.onerror=()=>{tessP=null;no(err("offline"))};document.head.appendChild(s)}));
let workerP=null;const getWorker=()=>workerP||(workerP=loadTess().then(T=>T.createWorker("eng")).catch(e=>{workerP=null;throw e}));
const lev=(a,b)=>{const m=a.length,n=b.length;if(Math.abs(m-n)>2)return 9;const d=Array.from({length:m+1},(_,i)=>[i]);for(let j=1;j<=n;j++)d[0][j]=j;for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n]};
/* ink-friendly clean-up: darkest colour channel (blue/black pen → dark, paper → white), contrast stretch, upscale small photos */
window.rxEnhance=async function(file,opt={}){const bm=await createImageBitmap(file);const max=opt.max||2000;const k=Math.min(2.5,max/Math.max(bm.width,bm.height));
 const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);const g=c.getContext("2d");g.imageSmoothingQuality="high";g.drawImage(bm,0,0,c.width,c.height);
 const im=g.getImageData(0,0,c.width,c.height),d=im.data,h=new Uint32Array(256);
 for(let i=0;i<d.length;i+=4){const v=Math.min(d[i],d[i+1],d[i+2]);d[i]=v;h[v]++}
 const tot=d.length/4;let lo=0,hi=255,acc=0;for(let v=0;v<256;v++){acc+=h[v];if(acc>tot*0.01){lo=v;break}}acc=0;for(let v=255;v>=0;v--){acc+=h[v];if(acc>tot*0.25){hi=v;break}}
 const span=Math.max(20,hi-lo);for(let i=0;i<d.length;i+=4){let v=(d[i]-lo)*255/span;v=v<0?0:v>255?255:v;if(opt.bw)v=v<150?0:255;d[i]=d[i+1]=d[i+2]=v}
 g.putImageData(im,0,0);return await new Promise(r=>c.toBlob(b=>r(new File([b],"enhanced.jpg",{type:"image/jpeg"})),"image/jpeg",0.92))};
let DICT=null;function dict(){if(DICT)return DICT;const m=new Map();const add=(w,tier)=>{w=String(w||"").toUpperCase().replace(/[^A-Z]/g,"");if(w.length<4)return;if(!m.has(w)||m.get(w)>tier)m.set(w,tier)};
 (typeof RXB!=="undefined"?RXB:[]).forEach(b=>add(b,0));
 const DB=window.RXAPI&&window.RXAPI.getDB&&window.RXAPI.getDB();if(DB)for(const r of DB)add(String(r[0]).split(/[\s(]/)[0],1);
 const arr=[...m.entries()];const byLen={};for(const [w,t] of arr)(byLen[w.length]=byLen[w.length]||[]).push([w,t]);DICT={byLen,size:arr.length,hasDB:!!DB};return DICT}
let CO=null;function coMap(){if(CO)return CO;CO=new Map();(typeof RXREG!=="undefined"?RXREG:[]).forEach(l=>{const bs=String(l).toUpperCase().split("+").map(x=>x.trim().split(" ")[0]).filter(Boolean);bs.forEach(a=>{if(!CO.has(a))CO.set(a,new Set());bs.forEach(b=>b!==a&&CO.get(a).add(b))})});return CO}
const STOP=new Set("MEDICAL CLINIC CLINICS DOCTOR HOSPITAL PROF PROFESSOR CONSULTANT LECTURER FACULTY MEDICINE UNIVERSITY CAIRO GIZA EGYPT DATE NAME TABLET TABLETS CAPSULE CAPS SYRUP DROPS CREAM SPRAY DAILY TIMES AFTER BEFORE MEAL MEALS PHONE MOBILE ADDRESS STREET CENTER CENTRE SPECIALIST DIPLOMA MASTER MEMBER FELLOW SURGERY INTERNAL PEDIATRIC PEDIATRICS CHILDREN WOMEN FOR AND THE WITH EVERY HOURS HOUR MORNING NIGHT WEEK WEEKS DAYS MONTH CLINIC TEL FAX MAIL WWW COM SAT SUN MON TUE WED THU FRI APPOINTMENT".split(" "));
function matchWords(text){const D=dict();let fixes=[];try{fixes=JSON.parse(localStorage.getItem("otc-rxfix")||"[]")}catch(e){}
 const fixMap=new Map(fixes.map(([w,b])=>[String(w).toUpperCase().replace(/[^A-Z]/g,""),String(b).toUpperCase()]));
 const words=[...new Set((text.match(/[A-Za-z][A-Za-z-]{2,}/g)||[]).map(w=>w.toUpperCase().replace(/-/g,"")))].filter(w=>w.length>=4&&!STOP.has(w));const hits=[];
 for(const w of words){if(fixMap.has(w)){hits.push({w,b:fixMap.get(w),d:0,t:-1});continue}let best=null,bd=9,bt=9;
  for(let L=w.length-2;L<=w.length+2;L++)for(const [b,t] of (D.byLen[L]||[])){const dd=lev(w,b);if(dd<bd||(dd===bd&&t<bt)){bd=dd;best=b;bt=t}if(dd===0&&t===0)break}
  const lim=bt===0?(w.length>6?2:1):(w.length>7?1:0);if(best&&bd<=lim&&!hits.some(h=>h.b===best))hits.push({w,b:best,d:bd,t:bt})}
 const co=coMap();for(const h of hits){h.co=hits.filter(o=>o!==h&&co.get(h.b)&&co.get(h.b).has(o.b)).length}
 return hits.sort((a,b)=>(a.t-b.t)||(b.co-a.co)||(a.d-b.d)).slice(0,12)}
const ocrMemo=new WeakMap();
function ocrText(img){if(ocrMemo.has(img))return ocrMemo.get(img);const p=(async()=>{const W=await getWorker();
 const en=await window.rxEnhance(img,{max:1600});await W.setParameters({tessedit_pageseg_mode:"11"});return ((await W.recognize(en)).data||{}).text||""})();
 ocrMemo.set(img,p);p.catch(()=>ocrMemo.delete(img));return p}
window.rxWarmOCR=()=>{getWorker().catch(()=>{})};
function localJSON(text,hits,note){const items=hits.map(h=>({as_written:h.w,brand_guess:h.b,alternatives:[],active_ingredient:"",strength:"",form:"",sig_eg:"",purpose_eg:"",moa_eg:"",reason_eg:h.t===-1?"اتعرف من تصحيح انت عملته قبل كده":h.co?"اتقرا على الجهاز، وبيتكتب عادةً مع دوا تاني في نفس الروشتة":"اتقرا على الجهاز من غير ذكاء اصطناعي",confidence:h.t===-1?0.8:Math.min(0.65,(h.d===0?0.5:0.3)+(h.co?0.15:0))}));
 return{doctor:{name:"",specialty:"",specialty_eg:"مش متحدد (قراءة على الجهاز)"},diagnosis_eg:"",raw_lines:text.split("\n").map(x=>x.trim()).filter(x=>x.length>2).slice(0,25),links_eg:"",items,
  warnings_eg:[note||"دي قراءة تقريبية على الجهاز لأن خدمات الذكاء الاصطناعي المجانية مش متاحة دلوقتي — اتأكد من كل اسم بنفسك."],unreadable_eg:items.length?"":"ما لقيتش أسماء أدوية واضحة. جرّب «قص» جزء الأدوية بس، أو «اكتبها بإيدك»، أو «ابعتها لتطبيق ذكاء اصطناعي».",_local:true}}
async function localRead(img){if(window.RXAPI&&window.RXAPI.loadDB){try{await window.RXAPI.loadDB();DICT=DICT&&DICT.hasDB?DICT:null}catch(e){}}
 const text=await ocrText(img);return localJSON(text,matchWords(text))}
window.rxMatchText=function(text){DICT=DICT&&DICT.hasDB?DICT:null;return localJSON(text,matchWords(text),"دي مطابقة للكلام اللي كتبته مع أسماء الأدوية المصرية — اتأكد منها.")};
window.rxParse=parseJSON;window.rxLocalRead=async f=>{const o=await localRead(f);status.last="on-device";return o};

/* ---------- providers ---------- */
const P=[
 {id:"g",name:"Gemini",key:()=>window.gemKey.get(),list:async k=>{const m=await gemModels(k);return{vis:m,txt:m}},call:(m,k,p,i)=>gemCall(m,k,p,i),bad:"bad_key"},
 {id:"q",name:"Groq",key:()=>window.groqKey.get(),list:k=>groqModels(k),call:(m,k,p,i)=>groqCall(m,k,p,i),bad:"bad_groq_key"},
 {id:"o",name:"OpenRouter",key:()=>window.orKey.get(),list:()=>orModels(),call:(m,k,p,i)=>oaCall("https://openrouter.ai/api/v1/chat/completions",k,m,p,i,false),bad:"bad_other_key"},
 {id:"m",name:"Mistral",key:()=>window.misKey.get(),list:k=>misModels(k),call:(m,k,p,i)=>oaCall("https://api.mistral.ai/v1/chat/completions",k,m,p,i,true),bad:"bad_other_key"}];
const badKeys=new Set();
window.aiProviders=()=>P.map(p=>({id:p.id,name:p.name,on:!!p.key(),bad:badKeys.has(p.id),cooling:Object.keys(cool).filter(k=>k.startsWith(p.id+":")&&cooling(k)).length}));
async function tryProviders(prompt,imgs,kind){let lastErr=null;
 for(const pr of P){const k=pr.key();if(!k||badKeys.has(pr.id))continue;let lists=null;try{lists=await pr.list(k)}catch(e){lastErr=e;if(e.code===pr.bad){badKeys.add(pr.id);continue}}
  const models=lists?(kind==="vis"?lists.vis:lists.txt):[];
  for(const m of models){const ck=pr.id+":"+m;if(cooling(ck)||(imgs.length&&cooling(pr.id+"v:"+m)))continue;
   for(let attempt=0;attempt<2;attempt++){try{status.tried.push(pr.name+" · "+m);return{out:await pr.call(m,k,prompt,imgs),who:pr.name+" · "+m}}
    catch(e){lastErr=e;if(e.code===pr.bad){badKeys.add(pr.id);break}if(e.code==="offline")throw e;
     if(e.code==="no_vision"){rest(pr.id+"v:"+m,864e5);break}
     if(e.code==="model_fail"&&e.http>=500&&attempt===0){await sleep(1200);continue}
     rest(ck,e.wait||65e3);break}}
   if(badKeys.has(pr.id))break}}
 throw lastErr||err(anyKey()?"rate_limited":"no_key")}

/* ---------- fast race: the quickest model of every key at the same time, first good answer wins ---------- */
const FASTPICK={g:m=>m.find(x=>/flash-lite/.test(x))||m.find(x=>/flash/.test(x))||m[0],q:m=>m[0],o:m=>m[0],m:m=>m[0]};
async function race(prompt,imgs){const live=P.filter(p=>p.key()&&!badKeys.has(p.id));if(!live.length)throw err("no_key");
 const lists=await Promise.all(live.map(p=>p.list(p.key()).catch(e=>{if(e.code===p.bad)badKeys.add(p.id);return null})));
 const runs=[];live.forEach((pr,i)=>{const L=lists[i];if(!L)return;const ok=L.vis.filter(m=>!cooling(pr.id+":"+m)&&!cooling(pr.id+"v:"+m));const m=FASTPICK[pr.id](ok);if(!m)return;
  status.tried.push(pr.name+" · "+m);runs.push(pr.call(m,pr.key(),prompt,imgs).then(out=>({out,who:pr.name+" · "+m}),e=>{if(e.code===pr.bad)badKeys.add(pr.id);else if(e.code==="no_vision")rest(pr.id+"v:"+m,864e5);else rest(pr.id+":"+m,e.wait||65e3);throw e}))});
 if(!runs.length)throw err("rate_limited");return await Promise.any(runs).catch(ag=>{throw (ag.errors&&ag.errors[0])||err("rate_limited")})}

/* ---------- the chain ---------- */
async function chain(prompt,opt){const imgs=opt.images||[],tool=(opt.tools||[])[0];status.tried=[];badKeys.clear();let lastErr=null;
 const p=prompt+(tool?"\n\nYou cannot call tools. For every drug give your best brand_guess plus 2 alternatives; the app matches them to the Egyptian database.":"")+"\n\nReply with valid JSON only — no prose, no code fences.";
 const finish=async(out,who)=>{status.last=who;if(tool&&out&&Array.isArray(out.items)){for(const it of out.items){for(const q of [it.brand_guess,...(it.alternatives||[]),it.as_written].filter(Boolean)){let r=[];try{r=await tool.execute({query:String(q)})}catch(e){}if(r&&r.length){it.db_match=r[0].product;if(!it.active_ingredient)it.active_ingredient=r[0].ingredients;break}}}}return out};
 /* 1) fast mode: race every key's quickest model (20 s cap), then the rest one by one */
 TMO=opt.fast?20000:40000;
 if(opt.fast&&imgs.length){try{const r=await race(p,imgs);return await finish(r.out,r.who)}catch(e){lastErr=e;if(e.code==="offline")imgs.length&&0}}
 try{const r=await tryProviders(p,imgs,"vis");return await finish(r.out,r.who)}catch(e){lastErr=e}
 if(!imgs.length)throw lastErr;
 /* 2) OCR on the phone, then let a free TEXT model (separate limits) clean the OCR up */
 let text="";try{text=await ocrText(imgs[0])}catch(e){}
 if(text.trim()&&anyKey()&&!(lastErr&&lastErr.code==="offline")){
  const cand=matchWords(text).map(h=>h.b).join(", ");
  const tp=prompt+`\n\nThe image itself could not be sent. Below is noisy OCR text of the prescription made on the phone, plus brand names from the Egyptian market that look similar. Reconstruct the prescription from it as best you can; mark low confidence where the OCR is unclear.\nOCR TEXT:\n"""\n${text.slice(0,3500)}\n"""\nSIMILAR EGYPTIAN BRANDS: ${cand||"none"}\n\nReply with valid JSON only — no prose, no code fences.`;
  try{const r=await tryProviders(tp,[],"txt");r.out.warnings_eg=["اتقرت من نص الصورة (OCR) + ذكاء اصطناعي نصي لأن موديلات الصور واصلة لحدها — دقتها أقل من القراءة العادية.",...(r.out.warnings_eg||[])];return await finish(r.out,r.who+" (نص)")}catch(e){lastErr=e}}
 /* 3) pure on-device */
 try{if(window.RXAPI&&window.RXAPI.loadDB){try{await window.RXAPI.loadDB();DICT=DICT&&DICT.hasDB?DICT:null}catch(e){}}
  const o=localJSON(text,matchWords(text));if(badKeys.has("g"))o.warnings_eg.unshift("مفتاح Gemini غلط — صلّحه من ✨ الذكاء الاصطناعي.");if(badKeys.has("q"))o.warnings_eg.unshift("مفتاح Groq غلط.");return await finish(o,"on-device")}catch(e){}
 if(lastErr&&/bad_/.test(lastErr.code||""))throw lastErr;throw err(anyKey()?"rate_limited":"no_key")}

window.gemSample=function(){if(!anyKey())return{provider:"local",limits:async()=>({images:true}),json:async(prompt,opt={})=>{if((opt.images||[]).length){const o=await localRead(opt.images[0]);status.last="on-device";return o}throw err("no_key")}};
 return{provider:"free",limits:async()=>({images:true}),json:(prompt,opt={})=>chain(prompt,opt)}};
window.wrapSample=function(primary){if(!primary)return window.gemSample();return{provider:"claude",limits:()=>primary.limits(),
 async json(prompt,opt={}){try{const o={};for(const k of ["images","tools","modelTier"])if(opt[k]!==undefined)o[k]=opt[k];const r=await primary.json(prompt,o);status.last="Claude";return r}catch(e){if(e&&e.code==="not_granted")throw e;
  return window.gemSample().json(prompt,opt)}}}};
})();
