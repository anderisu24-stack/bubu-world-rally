// A cache belongs to this game scope only, even on a shared static domain.
const root=self.registration.scope, prefix='bw-rally-'+root+'-', active=prefix+'22-845ef562a984a064'
const entry=new URL('./',root).href
const extra=['./manifest.webmanifest','./bubu-192.png','./bubu-512.png'].map(k=>new URL(k,root).href)
const isEntry=async r=>r.ok&&!r.redirected&&r.headers.get('content-type')?.includes('text/html')&&(await r.clone().text()).includes('name="bubu-release" content="2.2-')
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const r=await fetch(entry,{cache:'reload'})
 if(!await isEntry(r))throw Error('Entry version mismatch')
 const c=await caches.open(active)
 await c.put(entry,r)
 await Promise.allSettled(extra.map(x=>c.add(new Request(x,{cache:'reload'}))))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys()){
  if((k.startsWith(prefix)&&k!==active)||(new URL(root).pathname==='/'&&k.startsWith('bubu-test2-')))await caches.delete(k)
 }
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(root))return
 const dest=new URL(e.request.url);dest.search='';dest.hash=''
 const path=dest.href===entry+'index.html'?entry:dest.href
 if(path!==entry&&!extra.includes(path))return
 e.respondWith((async()=>{
   const c=await caches.open(active),saved=await c.match(path)
   if(path!==entry)return saved||fetch(e.request)
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),3500)
   try{
    const r=await fetch(entry,{cache:'no-store',signal:ctrl.signal})
    if(await isEntry(r)){
      try{await c.put(entry,r.clone())}catch{}
      return r
    }
   }catch{}finally{clearTimeout(timer)}
   return saved||fetch(e.request)
 })())
})
