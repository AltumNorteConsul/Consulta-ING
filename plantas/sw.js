/* Entrega lo guardado en el teléfono; si algo no está guardado, lo pide a internet */
const NOM='plantas-ing',base=new URL('./',self.location).href;
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);
if(e.request.method!='GET'||!u.href.startsWith(base)||u.searchParams.has('h')||/\/(archivos\.json|sw\.js)$/.test(u.pathname))return;
const q=e.request.mode=='navigate'?base+'index.html':u.origin+u.pathname;
e.respondWith(caches.open(NOM).then(c=>c.match(q,{ignoreSearch:true})).catch(()=>null).then(r=>r||fetch(e.request)))});
