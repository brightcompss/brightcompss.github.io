// BRICOSS public app v4: fresh HTML, no cached API responses, ballots or administrator pages.
const CACHE='bricoss-school-public-v4';
const CORE=['/app.html','/assets/bricoss-badge.png','/assets/bricoss-icon-192.png','/assets/bricoss-icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(async c=>{await Promise.allSettled(CORE.map(x=>c.add(x)));}).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bricoss-school-public-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==self.location.origin)return;
const path=u.pathname.toLowerCase();if(path.startsWith('/api/')||path.includes('admin')||path.includes('login')||path.includes('ballot')||path.includes('voting-booth')||path.includes('election')||path.includes('festival-vote')||path.includes('admissions'))return;
// HTML must be fetched fresh. Never silently serve outdated public pages.
if(r.mode==='navigate'||path.endsWith('.html')||path==='/'||path.endsWith('.js')||path.endsWith('.css')||path.endsWith('.webmanifest'))return;
if(!/\.(?:png|jpg|jpeg|webp|svg|ico)$/i.test(path))return;
e.respondWith(fetch(r).then(resp=>{if(resp.ok&&resp.type==='basic'){const clone=resp.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,clone)).catch(()=>{}))}return resp}).catch(()=>caches.match(r)));
});
