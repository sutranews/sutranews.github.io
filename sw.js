// Sutra offline helper. Always tries the network first so hourly news shows up straight away;
// falls back to the last saved copy, then to a small offline page.
const C='sutra-202612220655';
const B=new URL(self.registration.scope).pathname; // works at / and at /sutra-app/
const SHELL=[B,B+'offline.html',B+'manifest.webmanifest',B+'icons/icon-192.png',B+'icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin){
    if(r.mode==='navigate'){
      e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(B,cp));return res})
        .catch(()=>caches.match(B).then(m=>m||caches.match(B+'offline.html'))));return;}
    e.respondWith(caches.match(r).then(m=>m||fetch(r)));return;}
  if(u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'){
    e.respondWith(caches.open(C+'-fonts').then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{c.put(r,res.clone());return res}))));}
});
