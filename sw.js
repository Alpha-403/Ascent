// Keeps a copy of the app on the device so it opens offline. App files: newest first. Libraries, fonts, icons: saved copy first.
const V='ascent-1',APP=['./','cloud.js','packs.js','notes.js','manifest.webmanifest'],FIXED=['vendor/firebase-app-compat.js','vendor/firebase-auth-compat.js','vendor/firebase-firestore-compat.js','fonts/barlow-400.woff2','fonts/barlow-500.woff2','fonts/barlow-600.woff2','fonts/barlow-700.woff2','fonts/barlow-semi-condensed-600.woff2','fonts/barlow-semi-condensed-700.woff2','fonts/barlow-condensed-600.woff2','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll([...APP,...FIXED].map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
async function newest(req){const c=await caches.open(V),key=req.mode==='navigate'?'./':req.url,old=await c.match(key);
 const net=fetch(req.url,{cache:'no-cache'}).then(r=>{if(r.ok)c.put(key,r.clone());return r.ok||!old?r:old.clone()});
 if(!old)return net;
 return Promise.race([net.catch(()=>old.clone()),new Promise(r=>setTimeout(()=>r(old.clone()),4000))])}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope)||u.pathname.endsWith('version.json'))return;
 const p=u.href.slice(self.registration.scope.length);
 e.respondWith(FIXED.includes(p)?caches.match(e.request).then(r=>r||fetch(e.request)):newest(e.request))});
