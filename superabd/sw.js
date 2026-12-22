const C="superabd-v12b";
const CORE=["./","index.html","manifest.json","data.js","more1.js","more2.js","more3.js","more4.js","more5.js","more6.js","more7.js","more8.js","more9.js","classes.js","rxbrands.js","rxregs.js","rxstudy.js","alt.js","study.js","ext.js","gemini.js","progress.js","rxplus.js","home.js","chapter.js","plan.js","icons/icon-192.png","icons/icon-512.png"];
/* install: always pull fresh copies (skip the browser's HTTP cache) */
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(CORE.map(u=>fetch(new Request(u,{cache:"reload"})).then(r=>r.ok&&c.put(u,r)).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!=="superabd-share").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("message",e=>{if(e.data==="skip")self.skipWaiting()});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);
 if(e.request.method==="POST"&&u.pathname.endsWith("/share")){e.respondWith((async()=>{try{const fd=await e.request.formData();const f=fd.get("image");if(f){const c=await caches.open("superabd-share");await c.put("shared-image",new Response(f,{headers:{"Content-Type":f.type||"image/jpeg"}}))}}catch(_){}return Response.redirect("./index.html?shared=1#rx",303)})());return}
 if(e.request.method!=="GET")return;
 if(u.origin!==location.origin)return;
 /* network first, so updates show up right away; cache only when offline */
 e.respondWith(fetch(e.request,{cache:"no-cache"}).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match("index.html"))))});

/* daily plan reminder (Android installed app: periodic background sync) */
self.addEventListener("periodicsync",e=>{if(e.tag!=="superabd-daily")return;e.waitUntil((async()=>{try{const c=await caches.open("superabd-share");const r=await c.match("task-state");const s=r?await r.json():null;if(!s||s.off)return;
 const d=new Date(),t=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");const [hh,mm]=(s.time||"20:00").split(":");if(d.getHours()*60+d.getMinutes()<(+hh)*60+(+mm)-60)return;
 if(s.date===t&&!s.left)return;await self.registration.showNotification("Superabd 📚",{body:s.date===t?`فاضلك ${s.left} دروس النهارده — خلّصهم وامتحن عليهم.`:"مهمة النهارده مستنياك — افتح Superabd.",icon:"icons/icon-192.png",tag:"superabd-daily",data:{url:"./index.html#home"}})}catch(_){}})())});
self.addEventListener("notificationclick",e=>{e.notification.close();const url=(e.notification.data&&e.notification.data.url)||"./index.html";e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{for(const c of cs){if("focus" in c){c.navigate&&c.navigate(url);return c.focus()}}return clients.openWindow(url)}))});
