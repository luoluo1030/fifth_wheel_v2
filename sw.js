/* 伍輪 Service Worker：各頁（首頁、en/、museum/…）先抓網路、失敗用該頁自己的快取；圖片與圖示用快取優先 */
const V='fw-v9';const quiet=p=>p.catch(()=>{}); // 手機空間滿了存不進快取時，下載好的內容照樣交給頁面
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
// 首頁的程式和樣式在 app/（網址帶內容雜湊 ?v=）：安裝時照首頁上寫的清單先存一份，離線也能開
const APP=/\/app\/[\w.-]+\.(js|css)$/;
const appList=async c=>{const r=await c.match('index.html');const L=r?[...new Set((await r.text()).match(/app\/[\w.-]+\?v=\w+/g)||[])]:[];await c.addAll(L);for(const k of L.length?await c.keys():[])if(/\/app\/[^/]+$/.test(new URL(k.url).pathname)&&!L.some(x=>k.url.endsWith(x)))await c.delete(k)}; // 首頁不再用到的舊程式一起清掉
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE).then(()=>appList(c))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>/^fw-v\d/.test(k)&&k!==V&&k!==V+'-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 圖片：先給快取、晚一點再抓一次更新（同檔名換照片時，下次打開就是新圖）
const IMG=/\/(vinyl|covers|pets|assets|cards|outfits|toys|gear|books|films|fanart|timeline|want|crew|eats|store|posters)\/[^?]+\.(jpe?g|png|webp|gif)$/i;
const keep=(r,res)=>quiet(caches.open(V+'-img').then(async c=>{await c.put(r,res);const k=await c.keys();if(k.length>600)await c.delete(k[0])}));
// 圖片更新：等 6 秒沒有新的圖要載，再一次抓兩張
const Q=new Map(),lanes=[0,0];let last=0;
const nap=ms=>new Promise(r=>setTimeout(r,ms));
const lane=async i=>{for(;;){const w=last+6000-Date.now();if(w>0){await nap(w);continue}const x=Q.entries().next().value;if(!x)break;Q.delete(x[0]);await quiet(fetch(x[1]).then(res=>res.ok&&keep(x[1],res)))}lanes[i]=0};
const later=r=>{last=Date.now();Q.set(r.url,r);return Promise.all(lanes.map((l,i)=>lanes[i]=l||lane(i)))};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(u.origin!==location.origin)return;
  // 直播狀態、OBS、控制頁不快取
  if(u.searchParams.has('obs')||u.searchParams.has('ctl')||u.pathname.includes('/obs/')||u.pathname.includes('/admin/'))return; // 後台另外處理，不能被當成首頁快取
  if(r.mode==='navigate'||/\/(index\.html)?$/.test(u.pathname)){
    // 每頁用自己的網址當快取鍵（首頁、en/、museum/ 分開），離線時才不會開到別頁；?query、#hash 不分
    const key=u.origin+u.pathname.replace(/index\.html$/,'');
    // 博物館頁每次都向網站確認是不是最新版：剛存完檔重新整理就要看得到
    e.respondWith((u.pathname.includes('/museum/')?fetch(r,{cache:'no-cache'}):fetch(r)).then(res=>{if(res.ok){const c=res.clone();quiet(caches.open(V).then(x=>x.put(key,c)))}return res}).catch(()=>caches.open(V).then(x=>x.match(key)).then(m=>m||(key===new URL('./',location).href?caches.match('./'):undefined)).then(m=>m||Response.error())));return}
  // app/：雜湊一樣就直接用快取；換版才下載，存好後刪掉同一支的舊版。斷線又沒有新版時，先用舊版頂著
  if(APP.test(u.pathname)){e.respondWith((async()=>{let c,m;try{c=await caches.open(V);m=await c.match(r)}catch(x){return fetch(r)} // 快取壞掉就直接走網路
    if(m)return m;
    try{const res=await fetch(r);if(res.ok){const keep=res.clone();await quiet((async()=>{await c.put(r,keep);for(const k of await c.keys(r,{ignoreSearch:true}))if(k.url!==r.url)await c.delete(k)})())}return res}
    catch(x){return (await c.match(r,{ignoreSearch:true}))||Response.error()}})());return}
  if(IMG.test(u.pathname)){
    // 沒有快取：下載多少就先給多少，不等存完。有快取：馬上給，更新排到後面慢慢抓（GitHub 每次部署都會讓整站圖片「看起來變了」，
    // 一打開就全部重抓會把慢的網路塞滿，害還沒看過的圖一直出不來）
    e.respondWith(caches.open(V+'-img').then(c=>c.match(r)).catch(()=>null).then(m=>{if(m){e.waitUntil(later(r));return m}
      return fetch(r).then(res=>{if(res.ok)e.waitUntil(keep(r,res.clone()));return res})}));return}
  e.respondWith(caches.match(r).catch(()=>null).then(m=>m||fetch(r)))});
