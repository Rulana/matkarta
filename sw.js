/* МатКарта: offline cache only for app shell and packaged games.
   Lesson screens and practice use a network-first strategy. */
const CACHE='matkarta-shell-v33';
const FILES=['./','./index.html','./manifest.webmanifest','./icons/matkarta-16.png','./icons/matkarta-32.png','./icons/matkarta-48.png','./skill-progress.js','./practice/podgotovka.js?v=lessons-5','./practice/rules-2510.png','./practice/rules-2510.pdf','./icons/matkarta-192.png','./icons/matkarta-512.png','./icons/matkarta-maskable-512.png','./icons/matkarta-180.png','./game-tour.css','./game-tour.js','./gorod-masterov.html','./sluzhba-dostavki.html','./ozhivlenie_tsifr.html'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>
  path==='./'||path==='./index.html'?new Request(path,{cache:'no-cache'}):path
  ))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('matkarta-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const pathname=new URL(req.url).pathname;
 const ownRoot=new URL('./',self.registration.scope).pathname;
 if(!pathname.startsWith(ownRoot))return;
 // Stream MP4 media directly: do not cache partial HTTP Range responses.
 if(req.headers.has('range')||pathname.endsWith('.mp4'))return;
 // Revalidate the app on launch, even when the browser still has a fresh HTTP cache entry.
 if(pathname===ownRoot||pathname===ownRoot+'index.html'){
  event.respondWith((async()=>{
   const cache=await caches.open(CACHE);
   try{
    const response=await fetch(req,{cache:'no-cache'});
    if(response.ok)await cache.put(req,response.clone()).catch(()=>{});
    return response;
   }catch(error){
    const saved=await cache.match(req,{ignoreSearch:true});
    if(saved)return saved;
    throw error;
   }
  })());
  return;
 }
 // Get the latest lesson materials and the course games before trying the offline copy.
 if(pathname===ownRoot+'sladkaya-dolya.html'||pathname===ownRoot+'kofeynya.html'||pathname===ownRoot+'vitrazh.html'||pathname===ownRoot+'sad-svetlyachkov.html'||pathname===ownRoot+'vstrecha-na-ostanovke.html'||pathname.startsWith(ownRoot+'practice/')||(pathname===ownRoot+'lesson-5-trainer.html'||pathname===ownRoot+'lesson-6-trainer.html'||pathname===ownRoot+'lesson-7-trainer.html'||pathname===ownRoot+'lesson-6-guide.html'||pathname===ownRoot+'lesson-7-guide.html'||pathname===ownRoot+'lesson-cards.html')){event.respondWith(fetch(req).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;}).catch(()=>caches.match(req)));return;}
 event.respondWith(caches.match(req).then(existing=>existing||fetch(req).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;})));
});