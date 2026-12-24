/* МатКарта: offline cache only for app shell and packaged games.
   Lesson screens and practice use a network-first strategy. */
const CACHE='matkarta-shell-v52';
const FILES=[
 './practice/warmup-prep.html',
 './practice/warmup-core.js?v=52','./practice/warmup.js?v=52','./practice/warmup.css?v=52','./skill-progress.js?v=52',
 './practice/course-trainer.html','./practice/plan.js?v=50','./practice/cards.js?v=50','./practice/catalog.css?v=50','./practice/problems.js?v=50','./practice/runner.js?v=52','./','./index.html','./manifest.webmanifest','./icons/matkarta-16.png','./icons/matkarta-32.png','./icons/matkarta-48.png','./skill-progress.js','./practice/ravnye-chasti-i-doli.html','./practice/chislitel-i-znamenatel.html','./practice/drob-na-chislovoy-pryamoy.html','./practice/pravilnye-i-nepravilnye-drobi.html','./practice/smeshannye-chisla.html','./practice/vydelyaem-tseluyu-chast.html','./practice/iz-smeshannogo-v-nepravilnuyu-drob.html','./practice/miks-doli-i-smeshannye-chisla.html','./practice/podgotovka.js?v=lessons-13','./practice/rules-2510.png','./practice/rules-2510.pdf','./icons/matkarta-192.png','./icons/matkarta-512.png','./icons/matkarta-maskable-512.png','./icons/matkarta-180.png','./game-tour.css','./game-tour.js','./gorod-masterov.html','./sluzhba-dostavki.html','./ozhivlenie_tsifr.html'];
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(path=>new Request(path,{cache:'no-cache'})))).then(()=>self.skipWaiting()));});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('matkarta-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
 const pathname=new URL(req.url).pathname;
 const ownRoot=new URL('./',self.registration.scope).pathname;
 if(!pathname.startsWith(ownRoot))return;
 // Stream MP4 media directly: do not cache partial HTTP Range responses.
 if(req.headers.has('range')||pathname.endsWith('.mp4'))return;
 // Revalidate the page on launch so installed copies pick up the new lesson menu.
 const shell=pathname===ownRoot||pathname===ownRoot+'index.html';
 // Get the latest lesson materials and the course games before trying the offline copy.
 if(pathname===ownRoot+'skill-progress.js'||pathname===ownRoot+'sladkaya-dolya.html'||pathname===ownRoot+'kofeynya.html'||pathname===ownRoot+'vitrazh.html'||pathname===ownRoot+'sad-svetlyachkov.html'||pathname===ownRoot+'dva-mosta.html'||pathname===ownRoot+'vstrecha-na-ostanovke.html'||pathname.startsWith(ownRoot+'practice/')||shell||(pathname===ownRoot+'lesson-5-trainer.html'||pathname===ownRoot+'lesson-6-trainer.html'||pathname===ownRoot+'lesson-7-trainer.html'||pathname===ownRoot+'lesson-6-guide.html'||pathname===ownRoot+'lesson-7-guide.html'||pathname===ownRoot+'lesson-cards.html')){event.respondWith(fetch(req,shell?{cache:'no-cache'}:undefined).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;}).catch(()=>caches.match(req,{ignoreSearch:shell||pathname===ownRoot+'practice/course-trainer.html'})));return;}
 event.respondWith(caches.match(req).then(existing=>existing||fetch(req).then(response=>{if(response.ok){const clone=response.clone();caches.open(CACHE).then(cache=>cache.put(req,clone));}return response;})));
});