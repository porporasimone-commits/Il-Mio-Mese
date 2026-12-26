// Il mio mese: apre subito anche con rete lenta. I dati di Supabase non vengono mai messi in cache.
const C='imm-v13';
const CORE=['./','index.html','icon-180.png','icon-192.png','icon-512.png','manifest.webmanifest'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.hostname.endsWith('supabase.co'))return;
  if(r.mode==='navigate'){
    // pagina: prova la rete (così vedi subito gli aggiornamenti), ma dopo 1,5 s usa la copia salvata
    const net=fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put('index.html',cp))}return res});
    const slow=new Promise(ok=>setTimeout(()=>caches.match('index.html').then(m=>m&&ok(m)),1500));
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match('index.html')));
    return;
  }
  // icone, font e libreria: dalla copia salvata, se c'è
  e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res})));
});
