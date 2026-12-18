const root=self.registration.scope, key='bw-rally-'+root+'-', name=key+'5b6767b848344e';
const entry=new URL('./',root).href, files=['./manifest.webmanifest','./bubu-192.png','./bubu-512.png'].map(k=>new URL(k,root).href);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(name);
 const res=await fetch(entry,{cache:'reload'});
 if(!res.ok || !res.headers.get('content-type')?.includes('text/html'))throw Error('invalid entry');
 await c.put(entry,res);
 await Promise.allSettled(files.map(f=>c.add(f)));await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(key)&&k!==name)await caches.delete(k);await self.clients.claim()
})()));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return;
 const dest=new URL(e.request.url);dest.search='';dest.hash='';
 const path=dest.href===entry+'index.html'?entry:dest.href;
 if(path!==entry&&!files.includes(path))return;
 e.respondWith((async()=>{const c=await caches.open(name);return (await c.match(path))||fetch(e.request)})());
});
