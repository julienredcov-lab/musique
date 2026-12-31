const C='musique-v3';
const FILES=['./','index.html','data.json','manifest.webmanifest','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// Réseau d'abord (2,5 s max), sinon la copie hors ligne : l'appli s'ouvre toujours, même sans réseau.
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(C).then(async c=>{const hit=await c.match(e.request,{ignoreSearch:true});
  const net=fetch(e.request).then(r=>{if(r&&r.ok)c.put(e.request,r.clone());return r});
  if(!hit)return net;
  const timer=new Promise(res=>setTimeout(()=>res(hit),2500));
  return Promise.race([net.catch(()=>hit),timer])}))});
