/* 伍輪 GitHub 版後台：圖片讀取（只管 ./_blob/<id>）
   後台把 token 用 postMessage 交給這裡，這裡帶著 token 去私人 repo 的 assets/<id> 讀圖片。
   token 只放在記憶體；瀏覽器把這支程式停掉後，會再跟後台要一次。 */
let CFG=null;const C='fw-gh-img-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{const d=e.data||{};if('fwToken' in d){CFG=d.fwToken?{t:d.fwToken,o:d.owner,r:d.repo,b:d.br}:null;if(!CFG)caches.delete(C)}});
const sniff=u8=>u8[0]===0x89&&u8[1]===0x50?'image/png':u8[0]===0xff&&u8[1]===0xd8?'image/jpeg':u8[0]===0x47&&u8[1]===0x49?'image/gif':u8[0]===0x52&&u8[8]===0x57?'image/webp':u8[0]===0x3c?'image/svg+xml':'application/octet-stream';
async function askToken(){const cs=await self.clients.matchAll({type:'window'});cs.forEach(c=>c.postMessage('fw-need-token'));for(let i=0;i<20&&!CFG;i++)await new Promise(r=>setTimeout(r,150))}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);const i=u.pathname.indexOf('/_blob/');if(u.origin!==location.origin||i<0)return;
  const id=decodeURIComponent(u.pathname.slice(i+7));if(!/^[\w.-]{1,120}$/.test(id))return e.respondWith(new Response('',{status:400}));
  e.respondWith((async()=>{const cache=await caches.open(C);const hit=await cache.match(id);if(hit)return hit;
    if(!CFG)await askToken();if(!CFG)return new Response('',{status:401});
    const r=await fetch(`https://api.github.com/repos/${CFG.o}/${CFG.r}/contents/assets/${encodeURIComponent(id)}?ref=${CFG.b}`,{headers:{Authorization:'Bearer '+CFG.t,Accept:'application/vnd.github.raw+json','X-GitHub-Api-Version':'2022-11-28'}}).catch(()=>null);
    if(!r||!r.ok)return new Response('',{status:r?r.status:502});
    const buf=await r.arrayBuffer();const res=new Response(buf,{headers:{'Content-Type':sniff(new Uint8Array(buf.slice(0,12))),'Cache-Control':'private, max-age=604800'}});
    await cache.put(id,res.clone());return res})())});
