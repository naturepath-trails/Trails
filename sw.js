const T="np-tiles-v1",S="np-shell-v1";
const TILE=/tile\.openstreetmap\.org|tile\.opentopomap\.org|arcgisonline\.com|elevation-tiles-prod/;
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{
  const r=e.request;
  if(r.method!=="GET")return;
  const u=r.url;
  if(/\.mp4(\?|$)/.test(u))return;
  if(TILE.test(u)){
    e.respondWith(caches.open(T).then(async c=>{
      const m=await c.match(r);
      if(m)return m;
      try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}catch(x){return Response.error()}
    }));
    return;
  }
  if(/cdn\.jsdelivr\.net/.test(u)||u.startsWith(self.location.origin)){
    e.respondWith(caches.open(S).then(async c=>{
      try{const n=await fetch(r);if(n.ok)c.put(r,n.clone());return n}
      catch(x){
        const m=await c.match(r,{ignoreSearch:true});
        return m||(r.mode==="navigate"?await c.match("index.html"):null)||Response.error();
      }
    }));
  }
});
