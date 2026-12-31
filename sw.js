const version='milo-piano-web-v1';
const base=self.registration.scope;
const paths=['./','./app.webmanifest','./lesson-assets.js','./offline.css','./offline.js',
 './icon-180.png','./icon-192.png','./icon-512.png','./hands.webp','./teacher.webp',
 './lake.webp','./forest.webp','./valley.webp','./piano.webp','./cloud.webp'];
const urls=paths.map(path=>new URL(path,base).href);
async function install(){
 const store=await caches.open(version);
 const work=urls.slice();
 const runner=async()=>{
  while(work.length){
   const url=work.shift();
   let response;
   try{response=await fetch(url,{credentials:'same-origin',cache:'default'})}catch{}
   if(!response?.ok)response=await fetch(url,{credentials:'same-origin',cache:'reload'});
   if(!response.ok||new URL(response.url).origin!==self.location.origin)throw Error("Asset not available");
   const kind=response.headers.get('content-type')||'';
   if(url===base){
    if(!(await response.clone().text()).includes('id="teacherBtn"'))throw Error('Missing lesson');
   }else if(kind.includes('text/html'))throw Error('Unexpected login screen');
   if(url.endsWith('/lesson-assets.js')&&(await response.clone().blob()).size<8900000)throw Error('Missing audio');
   await store.put(url,response);
  }
 };
 await Promise.all([runner(),runner(),runner()]);
 await self.skipWaiting();
}
self.addEventListener('install',ev=>ev.waitUntil(install()));
self.addEventListener('activate',ev=>ev.waitUntil(self.clients.claim()));
self.addEventListener('fetch',ev=>{
 const req=ev.request, url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 url.search='';url.hash='';
 let key=url.href;
 if(key===new URL('./index.html',base).href)key=base;
 if(!urls.includes(key))return;
 ev.respondWith((async()=>{
  const copy=await (await caches.open(version)).match(key);
  return copy||fetch(req)
 })())
});
self.addEventListener('message',ev=>{
 if(ev.data!=='verify'||!ev.ports[0])return;
 ev.waitUntil((async()=>{
  const keys=new Set((await (await caches.open(version)).keys()).map(r=>r.url));
  ev.ports[0].postMessage(urls.every(key=>keys.has(key)))
 })())
});
