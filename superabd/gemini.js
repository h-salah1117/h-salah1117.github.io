/* Free AI outside Claude: Google Gemini (free tier) with the user's own key, stored only on this device.
   Exposes window.gemSample() with the same shape the app uses for Claude's sample API: limits() and json(prompt,{images,tools}). */
(function(){
const KEY="otc-gemkey";
const MODELS=["gemini-flash-latest","gemini-2.5-flash","gemini-2.0-flash"];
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
window.gemSample=function(){const key=getKey();if(!key)return null;let model=null;
 const run=async body=>{for(const m of model?[model]:MODELS){try{const j=await call(m,body,key);model=m;return j}catch(e){if(e.code!=="no_model")throw e}}throw err("no_model")};
 return{provider:"gemini",limits:async()=>({images:true}),
  async json(prompt,opt={}){const parts=[{text:prompt+"\n\nReply with valid JSON only — no prose, no code fences."}];
   for(const f of opt.images||[])parts.push({inline_data:{mime_type:f.type||"image/jpeg",data:await b64(f)}});
   const tools=(opt.tools||[]);const contents=[{role:"user",parts}];
   const body={contents,generationConfig:{temperature:0.2}};
   if(tools.length)body.tools=[{functionDeclarations:tools.map(t=>({name:t.name,description:t.description,parameters:t.inputSchema}))}];
   else body.generationConfig.responseMimeType="application/json";
   for(let turn=0;turn<12;turn++){const j=await run(body);const c=j.candidates&&j.candidates[0];if(!c||!c.content)throw err("empty");
    const ps=c.content.parts||[];const calls=ps.filter(p=>p.functionCall);
    if(calls.length){contents.push(c.content);contents.push({role:"user",parts:await Promise.all(calls.map(async p=>{const t=tools.find(x=>x.name===p.functionCall.name);let result;try{result=t?await t.execute(p.functionCall.args||{}):{error:"unknown tool"}}catch(e){result={error:String(e)}}return{functionResponse:{name:p.functionCall.name,response:{result}}}}))});continue}
    const text=ps.map(p=>p.text||"").join("");return parseJSON(text)}
   throw err("too_many_steps")}}};
})();
