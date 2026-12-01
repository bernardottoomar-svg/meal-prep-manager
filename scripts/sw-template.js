const PREFIX='meal-prep-manager-shell-';
const CACHE=PREFIX+'__BUILD_HASH__';
const FILES=__PRECACHE_FILES__;
const scope=self.registration.scope;
const urls=FILES.map(f=>new URL(f,scope).href);
const index=new URL('./index.html',scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 try{await cache.addAll(urls.map(url=>new Request(url,{cache:'reload'})));}
 catch(error){await caches.delete(CACHE);throw error;}
 // First installation activates normally. Updates wait until user accepts.
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 // Keep previous shell caches: other open tabs may still need old hashed assets.
 // Only remove obsolete caches after a later explicit cleanup, not during update.
 await self.clients.claim();
})()));
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')event.waitUntil(self.skipWaiting());});
self.addEventListener('fetch',event=>{
 const req=event.request;const url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin||!url.href.startsWith(scope))return;
 if(req.mode==='navigate'){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(index)||fetch(req);})());return;}
 if(urls.includes(url.href)){event.respondWith((async()=>{const cache=await caches.open(CACHE);return await cache.match(req)||fetch(req);})());return;}
 // Old fingerprinted bundles for an already open tab, not arbitrary requests.
 if(url.pathname.startsWith(new URL('assets/',scope).pathname)){event.respondWith((async()=>{for(const key of await caches.keys()){if(key.startsWith(PREFIX)){const hit=await (await caches.open(key)).match(req);if(hit)return hit;}}return fetch(req);})());}
});
