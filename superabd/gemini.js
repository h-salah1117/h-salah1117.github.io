/* Free AI outside Claude: Google Gemini (free tier) with the user's own key, stored only on this device.
   Exposes window.gemSample() with the same shape the app uses for Claude's sample API: limits() and json(prompt,{images,tools}). */
(function(){
const KEY="otc-gemkey";
const TEXT_MODELS=["gemini-2.5-flash-lite","gemini-2.5-flash","gemini-flash-latest"],IMG_MODELS=["gemini-2.5-flash","gemini-flash-latest","gemini-2.0-flash"];
const getKey=()=>{try{return localStorage.getItem(KEY)||""}catch(e){return ""}};
window.gemKey={get:getKey,set:v=>{try{v?localStorage.setItem(KEY,v.trim()):localStorage.removeItem(KEY)}catch(e){}}};
const b64=f=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(",")[1]);r.onerror=no;r.readAsDataURL(f)});
const err=(code,msg)=>Object.assign(new Error(msg||code),{code});
const parseJSON=t=>{t=String(t||"").trim().replace(/^```(?:json)?\s*/i,"").replace(/```\s*$/,"");
 try{return JSON.parse(t)}catch(e){const a=t.search(/[\[{]/),z=Math.max(t.lastIndexOf("}"),t.lastIndexOf("]"));if(a>=0&&z>a)return JSON.parse(t.slice(a,z+1));throw e}};
async function call(model,body,key){
 const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 if(r.status===429)throw err("rate_limited");if(r.status===400||r.status===403){const j=await r.json().catch(()=>({}));const m=(j.error&&j.error.message)||"";if(/API key/i.test(m))throw err("bad_key",m);throw err("bad_request",m)}
 if(r.status===404)throw err("no_model");if(!r.ok)throw err("http_"+r.status);return r.json()}
window.gemSample=function(){const key=getKey();if(!key)return null;const ok={};
 const run=async(list,body)=>{for(const m of ok[list[0]]?[ok[list[0]]]:list){try{let b=body;if(/2\.5/.test(m))b={...body,generationConfig:{...body.generationConfig,thinkingConfig:{thinkingBudget:0}}};
   let j;try{j=await call(m,b,key)}catch(e){if(e.code==="bad_request"&&b!==body)j=await call(m,body,key);else throw e}ok[list[0]]=m;return j}catch(e){if(e.code!=="no_model")throw e}}throw err("no_model")};
 return{provider:"gemini",limits:async()=>({images:true}),
  async json(prompt,opt={}){const imgs=opt.images||[],tools=opt.tools||[];
   let extra="";if(tools.length)extra="\n\nYou cannot call tools here. For every drug give your best brand_guess plus 2 alternative spellings in 'alternatives'; the app will match them against the Egyptian database itself.";
   const parts=[{text:prompt+extra+"\n\nReply with valid JSON only — no prose, no code fences."}];
   for(const f of imgs)parts.push({inline_data:{mime_type:f.type||"image/jpeg",data:await b64(f)}});
   const body={contents:[{role:"user",parts}],generationConfig:{temperature:0.2,responseMimeType:"application/json"}};
   const j=await run(imgs.length?IMG_MODELS:TEXT_MODELS,body);const c=j.candidates&&j.candidates[0];if(!c||!c.content)throw err("empty");
   const out=parseJSON((c.content.parts||[]).map(p=>p.text||"").join(""));
   // local matching against the drug DB instead of slow multi-turn tool calls
   const t=tools[0];if(t&&out&&Array.isArray(out.items)){for(const it of out.items){const tries=[it.brand_guess,...(it.alternatives||[]),it.as_written].filter(Boolean);
     for(const q of tries){let r=[];try{r=await t.execute({query:String(q)})}catch(e){}if(r&&r.length){const top=r[0];it.db_match=top.product;if(!it.active_ingredient)it.active_ingredient=top.ingredients;if(!it.brand_guess)it.brand_guess=top.product;break}}}}
   return out}}};
})();
