/* fw-err：前台錯誤回報。觀眾的瀏覽器出現 JavaScript 錯誤時，把「錯誤訊息、檔名、行號、頁面、裝置類型」送到 fw-live Worker 計數。
   不送網址參數、不送個人資料；同一個錯誤一次瀏覽只送一次，每台裝置每天最多 5 筆；外掛、跨網域、網路斷線這類跟網站無關的錯誤不送。
   後台「總覽」的「🩺 前台錯誤」看得到最近 7 天統計。 */
(()=>{
  if(location.protocol==='file:'||/[?&]mock=true\b/.test(location.search))return;
  const API='https://fw-live.cheryl-hsieh-1030.workers.dev/api/err',K='fw-err-day',seen=new Set();
  const skip=/^Script error\.?$|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|AbortError|chrome-extension|moz-extension|safari-extension|webkit-masked-url/i;
  const dev=()=>/iPad|Tablet/i.test(navigator.userAgent)?'tablet':/Mobi|Android|iPhone/i.test(navigator.userAgent)?'mobile':'desktop';
  const quota=()=>{const t=new Date(Date.now()+8*3600e3).toISOString().slice(0,10);let o={};try{o=JSON.parse(localStorage.getItem(K)||'{}')}catch(e){}
    if(o.d!==t)o={d:t,n:0};if(o.n>=5)return false;o.n++;try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}return true};
  function send(m,src,line){
    m=String(m||'').slice(0,160);if(!m||skip.test(m)||skip.test(src||''))return;
    let s='';try{const u=new URL(src||'',location.href);if(u.origin!==location.origin&&src)return;s=u.pathname.split('/').filter(Boolean).slice(-2).join('/')||'index.html'}catch(e){}
    const key=m+'|'+s+'|'+line;if(seen.has(key)||seen.size>=10)return;seen.add(key);if(!quota())return;
    const body=JSON.stringify({m,s,l:+line||0,p:(location.hash||'/').slice(0,20),d:dev()});
    try{if(navigator.sendBeacon&&navigator.sendBeacon(API,new Blob([body],{type:'text/plain'})))return}catch(e){}
    try{fetch(API,{method:'POST',body,headers:{'Content-Type':'text/plain'},keepalive:true,mode:'cors'}).catch(()=>{})}catch(e){}}
  addEventListener('error',e=>{if(e.target&&e.target!==window)return;send(e.message,e.filename,e.lineno)});
  addEventListener('unhandledrejection',e=>{const r=e.reason;send(r&&(r.message||String(r)),r&&r.stack&&(/\((https?:[^)]+?):(\d+):\d+\)/.exec(r.stack)||[])[1]||location.href,r&&r.stack&&(/:(\d+):\d+\)?\s*$/m.exec(r.stack)||[])[1])});
  window.FW=window.FW||{};FW.err={send};
})();
