// UWELL service worker: offline-friendly app shell. Pages: network first; assets: cache, refreshed in background.
const V='uwell-v1';
const CORE=['/','/studio','/beatmaker','/contacts','/offline.html','/style.css','/music/player.js','/newyear.js','/uwell-prod-logo.png','/icons/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==location.origin)return;               // Supabase, fonts, forms: straight to network
 if(u.pathname.startsWith('/cabinet')||u.pathname.endsWith('.mp3'))return; // cabinet & audio streaming: never cached
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(res=>{const c=res.clone();caches.open(V).then(x=>x.put(r,c));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('/offline.html'))));return}
 e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>m);return m||net}))});
