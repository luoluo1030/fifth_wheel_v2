/* 伍輪 Service Worker：各頁（首頁、en/、museum/…）先抓網路、失敗用該頁自己的快取；圖片與圖示用快取優先 */
const V='fw-v8';const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','og.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('fw-')&&k!==V&&k!==V+'-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 圖片：先給快取、背景再抓一次更新（同檔名換照片時，下次打開就是新圖）
const IMG=/\/(vinyl|covers|pets|assets|cards|outfits|toys|gear|books|films|fanart|timeline)\/[^?]+\.(jpe?g|png|webp|gif)$/i;
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  // 直播狀態、OBS、控制頁不快取
  if(u.searchParams.has('obs')||u.searchParams.has('ctl')||u.pathname.includes('/obs/')||u.pathname.includes('/admin/'))return; // 後台另外處理，不能被當成首頁快取
  if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){
    // 每頁用自己的網址當快取鍵（首頁、en/、museum/ 分開），離線時才不會開到別頁；?query、#hash 不分
    const key=u.origin+u.pathname.replace(/index\.html$/,'');
    e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put(key,c))}return res}).catch(()=>caches.open(V).then(x=>x.match(key)).then(m=>m||(key===new URL('./',location).href?caches.match('./'):undefined)).then(m=>m||Response.error())));return}
  if(IMG.test(u.pathname)){
    const net=caches.open(V+'-img').then(async c=>{const res=await fetch(r);if(res.ok){await c.put(r,res.clone());c.keys().then(k=>{if(k.length>600)c.delete(k[0])})}return res});
    e.respondWith(caches.open(V+'-img').then(c=>c.match(r)).then(m=>{if(m){e.waitUntil(net.catch(()=>{}));return m}return net}));return}
  e.respondWith(caches.match(r).then(m=>m||fetch(r)))});
