/* fw-live：Phase 3 直播小工具共用層（前台、OBS 頁、後台 HUD 共用）
   資料來源是 live-worker（Cloudflare KV）。只放公開資訊：休假模式。 */
(()=>{
  const FW=window.FW;
  // 部署 live-worker 之後把網址填在這裡，例如 https://fw-live.<你的帳號>.workers.dev/api/live
  const URL0='https://fw-live.cheryl-hsieh-1030.workers.dev/api/live';
  const MK='fw-mock-live-v1';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const str=(v,m)=>String(v??'').slice(0,m);

  // Fallback：缺哪一層補哪一層（和 Worker 端 clean() 同一套規則）
  const norm=s=>{
    const r=s?.recharge_mode||{};
    return{
      at:parseInt(s?.at)||0,
      recharge_mode:{active:!!r.active,title:str(r.title,60),message:str(r.message,400),
        return_date:/^\d{4}-\d{2}-\d{2}/.test(r.return_date||'')?String(r.return_date).slice(0,25):null,
        postcard_image:/^https:\/\//.test(r.postcard_image||'')?str(r.postcard_image,500):null}};
  };
  const apply=(s,b)=>{
    if(b.op==='set'&&b.patch&&'recharge_mode' in b.patch)s.recharge_mode=b.patch.recharge_mode;
    s.at=Date.now();return norm(s)};

  // mock：存在這台瀏覽器的 localStorage，前台／OBS 頁／後台開在同一台電腦會互相同步
  const SAMPLE=()=>{const q=new URLSearchParams(location.search);const rc=q.get('recharge')==='1';
    return norm({at:Date.now(),
      recharge_mode:{active:rc,title:'🧳 伍輪充電旅行中',message:'珞珞和諾琳出門充電一下，回來帶土產給大家！這段時間可以先看看補檔。',return_date:new Date(Date.now()+5*864e5).toISOString().slice(0,10),postcard_image:null}})};
  const mockGet=()=>{try{const v=localStorage.getItem(MK);if(v)return norm(JSON.parse(v))}catch(e){}const s=SAMPLE();try{localStorage.setItem(MK,JSON.stringify(s))}catch(e){}return s};

  const url=()=>FW.mock?'mock':URL0;
  const live={
    url,norm,
    on:()=>!!url(),
    async get(){
      if(!url())return null;
      if(FW.mock)return mockGet();
      try{const r=await fetch(URL0,{cache:'no-store'});return r.ok?norm(await r.json()):null}catch(e){return null}},
    async post(body,token){
      if(FW.mock){const s=apply(mockGet(),body);localStorage.setItem(MK,JSON.stringify(s));return s}
      if(!URL0)throw new Error('還沒設定直播小工具的 Worker 網址');
      const r=await fetch(URL0,{method:'POST',headers:{Authorization:'Bearer '+(token||''),'Content-Type':'application/json'},body:JSON.stringify(body)});
      if(r.status===401)throw new Error('小工具密碼不對');
      if(r.status===403)throw new Error('這要用管理員密碼');
      if(!r.ok)throw new Error('更新失敗（'+r.status+'）');
      return norm(await r.json())},
    // 定時拉資料，有變才呼叫 fn；mock 時另外監聽其他分頁的改動
    // when()：只有在需要的頁面才去拉，省 Worker 流量
    subscribe(fn,ms=5000,when){let last=null;
      const tick=async()=>{if(when&&!when())return;
        const d=await live.get();const k=JSON.stringify(d);if(k!==last){last=k;fn(d)}};
      tick();const t=setInterval(()=>{if(!document.hidden)tick()},ms);
      const onS=e=>{if(e.key===MK)tick()};addEventListener('storage',onS);
      if(when)addEventListener('hashchange',tick);
      return()=>{clearInterval(t);removeEventListener('storage',onS);removeEventListener('hashchange',tick)}},
    // 回歸倒數：還剩幾天（今天回來 = 0；日期空或已過 = null）
    daysLeft(date,now=new Date()){const d=Date.parse(String(date||'').slice(0,10));if(isNaN(d))return null;
      const today=Date.parse(new Date(now.getTime()+8*36e5).toISOString().slice(0,10)); // 以台灣時間的日期計算
      const n=Math.round((d-today)/864e5);return n<0?null:n}
  };
  FW.live=live;
})();
