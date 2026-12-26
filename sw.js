// Offline reading. Pages always come from the network first (so an update shows at once); the saved copy is only a fallback.
const C='pearls-3014a6cdea',CORE=['./','fonts/bona-regular-core.woff2','fonts/bona-bold-core.woff2','fonts/heebo-core.woff2','fonts/bona-regular-latin.woff2','fonts/bona-bold-latin.woff2','fonts/heebo-latin.woff2','art/cave-s.webp','art/cover-tall.webp','art/cruise-s.webp','art/dance-s.webp','art/day-s.webp','art/desert-s.webp','art/eagle-s.webp','art/fire-s.webp','art/flags-s.webp','art/hearth-s.webp','art/home-s.webp','art/lion-s.webp','art/lotus-s.webp','art/moon-s.webp','art/olive-s.webp','art/rainbow-s.webp','art/sea-s.webp','art/spring-s.webp','art/storm-s.webp','art/water-s.webp','art/x-hut.webp','icons/icon.svg','manifest.webmanifest'];
addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pearls-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(/\/fonts\//.test(u.pathname)){e.respondWith(caches.match(r).then(h=>h||fetch(r)));return}
  // paintings: kept as they are met; offline, the small one stands in for a large one not yet seen
  if(/-l(-n)?\.webp$/.test(u.pathname)){e.respondWith(fetch(r).then(async a=>{if(a.ok)(await caches.open(C)).put(r,a.clone());return a}).catch(()=>caches.match(r).then(h=>h||Response.error())));return}   // living parts: without them the painting simply stands still
  if(/\/art\//.test(u.pathname)){e.respondWith(fetch(r).then(async a=>{if(a.ok)(await caches.open(C)).put(r,a.clone());return a}).catch(()=>caches.match(r).then(h=>h||caches.match(r.url.replace(/(-n)?(-s)?\.webp$/,'-s.webp'))).then(h=>h||caches.match('art/cover-tall.webp')).then(h=>h||Response.error())));return}
  const home=r.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname);
  if(home)e.respondWith((async()=>{const net=fetch(r,{cache:'no-cache'}).then(async a=>{if(a.ok)await (await caches.open(C)).put('./',a.clone());return a});net.catch(()=>{});
    const saved=await caches.match('./');if(!saved)return net;
    return Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))])})());
  else if(r.mode==='navigate'){const id=(u.pathname.match(/\/p\/(y\d{4}-\d+(?:-en)?)\.html$/)||[])[1];if(id)e.respondWith(fetch(r).catch(()=>Response.redirect(new URL('./#'+id,registration.scope).href)))}
  else e.respondWith(fetch(r).catch(()=>caches.match(r).then(h=>h||Response.error())))});
