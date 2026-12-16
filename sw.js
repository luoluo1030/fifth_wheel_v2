/* 伍輪 Service Worker：首頁（含所有圖鑑資料）先抓網路、失敗用快取；圖片與圖示用快取優先 */
const V='fw-v6-2';const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','og.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fw-')&&k!==V&&k!==V+'-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const IMG=/\/(vinyl|covers|pets|assets)\/[^?]+\.(jpe?g|png|webp|gif)$/i;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  // 直播狀態、OBS、控制頁不快取
  if(u.searchParams.has('obs')||u.searchParams.has('ctl')||u.pathname.includes('/obs/')||u.pathname.includes('/admin/'))return; // 後台另外處理，不能被當成首頁快取
  if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('index.html',c))}return res}).catch(()=>caches.match('index.html').then(m=>m||caches.match('./'))));return}
  if(IMG.test(u.pathname)){
    e.respondWith(caches.open(V+'-img').then(async c=>{const m=await c.match(r);if(m)return m;const res=await fetch(r);if(res.ok){c.put(r,res.clone());c.keys().then(k=>{if(k.length>400)c.delete(k[0])})}return res}));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
