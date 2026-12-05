/* МатКарта: offline cache only for app shell and packaged games.
   Remote math trainers stay online until their files are migrated into the app. */
const CACHE='matkarta-shell-v11-skill-map';
const FILES=['./','./index.html','./manifest.webmanifest','./favicon.png','./icons/skill-brain.webp','./skill-progress.js','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable-512.png','./icons/apple-touch-icon.png','./gorod-masterov.html','./sluzhba-dostavki.html','./ozhivlenie_tsifr.html'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const pathname=new URL(req.url).pathname;
 const ownRoot=new URL('./',self.registration.scope).pathname;
 if(!pathname.startsWith(ownRoot))return;
 // Stream MP4 media directly: do not cache partial HTTP Range responses.
 if(req.headers.has('range')||pathname.endsWith('.mp4'))return;
 // Always fetch the current lesson trainers and reading cards before trying the offline copy.
 if(pathname===ownRoot||pathname===ownRoot+'index.html'||(pathname===ownRoot+'lesson-5-trainer.html'||pathname===ownRoot+'lesson-6-trainer.html'||pathname===ownRoot+'lesson-7-trainer.html'||pathname===ownRoot+'lesson-6-guide.html'||pathname===ownRoot+'lesson-7-guide.html'||pathname===ownRoot+'lesson-cards.html')){event.respondWith(fetch(req).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;}).catch(()=>caches.match(req)));return;}
 event.respondWith(caches.match(req).then(existing=>existing||fetch(req).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;})));
});