// Offline reading. Pages always come from the network first (so an update shows at once); the saved copy is only a fallback.
const C='pearls-8ffc1c6469',CORE=['./','fonts/frank-core.woff2','fonts/heebo-core.woff2','fonts/frank-latin.woff2','fonts/heebo-latin.woff2','icons/icon.svg','manifest.webmanifest'];
addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pearls-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
  if(u.pathname.includes('/fonts/')){e.respondWith(caches.match(r).then(h=>h||fetch(r)));return}
  const home=r.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname);
  if(home)e.respondWith((async()=>{const net=fetch(r).then(async a=>{if(a.ok)await (await caches.open(C)).put('./',a.clone());return a});net.catch(()=>{});
    const saved=await caches.match('./');if(!saved)return net;
    return Promise.race([net.catch(()=>saved),new Promise(ok=>setTimeout(()=>ok(saved),4000))])})());
  else if(r.mode==='navigate'){const id=(u.pathname.match(/\/p\/(y\d{4}-\d+)\.html$/)||[])[1];if(id)e.respondWith(fetch(r).catch(()=>Response.redirect(new URL('./#'+id,registration.scope).href)))}
  else e.respondWith(fetch(r).catch(()=>caches.match(r).then(h=>h||Response.error())))});
