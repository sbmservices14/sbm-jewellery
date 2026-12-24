// SBM Jewellery service worker — works offline, always tries the newest version first
const C='sbm-jewellery-v43';
const FILES=['./','index.html','config.js','jewel.js','pro.js','items.js','staff.html','manifest.json','icon-192.png','icon-512.png'];
// Cloudflare sends staff.html -> /staff. A browser refuses to open a page from a "redirected" saved copy, so save a plain copy.
const plain=async r=>r.redirected?new Response(await r.blob(),{status:r.status,statusText:r.statusText,headers:r.headers}):r;
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(FILES.map(async f=>{
  const r=await fetch(f,{cache:'reload'});if(!r.ok)throw new Error(f+' '+r.status);
  if(r.redirected)await c.put(r.url,await plain(r.clone())); // also under the new address, so it opens offline
  await c.put(f,await plain(r))}))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!='GET'||!e.request.url.startsWith(self.location.origin))return; // Google Drive calls are never cached
  // show the saved copy at once, refresh it in the background
  const net=fetch(e.request).then(async r=>{if(!r.ok)return r;const p=await plain(r);const c=await caches.open(C);await c.put(e.request,p.clone());return p});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(async hit=>hit?plain(hit):net.catch(async()=>(e.request.mode=='navigate'&&await caches.match('index.html'))||Response.error())));
});
