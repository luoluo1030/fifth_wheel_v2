/* fw-live：Phase 3 直播小工具共用層（前台、OBS 頁、後台 HUD 共用）
   資料來源是 live-worker（Cloudflare KV）。只放公開資訊：休假模式、計數器、賓果盤。 */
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
    const size=s?.bingo?.size===5?5:3;
    return{
      at:parseInt(s?.at)||0,
      recharge_mode:{active:!!r.active,title:str(r.title,60),message:str(r.message,400),
        return_date:/^\d{4}-\d{2}-\d{2}/.test(r.return_date||'')?String(r.return_date).slice(0,25):null,
        postcard_image:/^https:\/\//.test(r.postcard_image||'')?str(r.postcard_image,500):null},
      counters:(Array.isArray(s?.counters)?s.counters:[{id:'lost',label:'迷路次數',n:0},{id:'tilt',label:'破防瞬間',n:0}]).slice(0,8)
        .map((c,i)=>({id:str(c?.id||'c'+i,20),label:str(c?.label,20),n:Math.max(0,Math.min(99999,parseInt(c?.n)||0))})),
      bingo:{title:str(s?.bingo?.title,40),size,cells:(Array.isArray(s?.bingo?.cells)?s.bingo.cells:[]).slice(0,size*size).map(c=>({t:str(c?.t,30),on:!!c?.on}))}};
  };
  const apply=(s,b)=>{
    if(b.op==='inc'){const c=s.counters.find(x=>x.id===b.id);if(c)c.n=Math.max(0,c.n+(b.d===-1?-1:1))}
    else if(b.op==='add'){const c=s.counters.find(x=>x.id===b.id);if(c)c.n=Math.max(0,c.n+(parseInt(b.n)||0))}
    else if(b.op==='cell'){const c=s.bingo.cells[+b.i];if(c)c.on=!c.on}
    else if(b.op==='set'){for(const k of ['recharge_mode','counters','bingo'])if(b.patch&&k in b.patch)s[k]=b.patch[k]}
    s.at=Date.now();return norm(s)};

  // mock：存在這台瀏覽器的 localStorage，前台／OBS 頁／後台開在同一台電腦會互相同步
  const SAMPLE=()=>{const q=new URLSearchParams(location.search);const rc=q.get('recharge')==='1';
    return norm({at:Date.now(),
      recharge_mode:{active:rc,title:'🧳 伍輪充電旅行中',message:'珞珞和諾琳出門充電一下，回來帶土產給大家！這段時間可以先看看補檔。',return_date:new Date(Date.now()+5*864e5).toISOString().slice(0,10),postcard_image:null},
      counters:[{id:'lost',label:'迷路次數',n:3},{id:'tilt',label:'破防瞬間',n:1}],
      bingo:{title:'今晚實況賓果',size:3,cells:['又迷路','說「等一下」','被嚇到尖叫','隊友陣亡','撿到垃圾','笑到停不下來','忘記存檔','聊天室刷 W','又開新存檔'].map(t=>({t,on:false}))}})};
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
      if(r.status===403&&body.op==='add'){ // 舊版 Worker 還不認得 add：改回一下一下送
        let s=null;for(let i=0;i<Math.min(Math.abs(body.n|0),50);i++)s=await live.post({op:'inc',id:body.id,d:body.n<0?-1:1},token);return s}
      if(r.status===403)throw new Error('Mod 密碼只能按計數器和賓果');
      if(!r.ok)throw new Error('更新失敗（'+r.status+'）');
      return norm(await r.json())},
    // 定時拉資料，有變才呼叫 fn；mock 時另外監聽其他分頁的改動
    // when()：只有在需要的頁面才去拉，省 Worker 流量
    subscribe(fn,ms=5000,when){let last=null;
      const tick=async()=>{if(when&&!when())return;if(live._pend)return; // 計數器還有沒送出的點擊，先不要用舊資料蓋掉畫面
const d=await live.get();const k=JSON.stringify(d);if(k!==last){last=k;fn(d)}};
      tick();const t=setInterval(()=>{if(!document.hidden)tick()},ms);
      const onS=e=>{if(e.key===MK)tick()};addEventListener('storage',onS);
      if(when)addEventListener('hashchange',tick);
      return()=>{clearInterval(t);removeEventListener('storage',onS);removeEventListener('hashchange',tick)}},
    // 計數器連按合併（省 Cloudflare KV 每天 1,000 次寫入額度）：畫面馬上變，停手 0.6 秒才把累計的次數送一次
    // getD：目前的資料物件；redraw：重畫；send：頁面自己的 post（失敗回傳 null）
    bump(getD,redraw,send){const pend={};let t=null;
      const flush=async()=>{t=null;
        for(const id of Object.keys(pend)){const n=pend[id];delete pend[id];if(!n)continue;
          let r=await send({op:'add',id,n});if(!r){await new Promise(ok=>setTimeout(ok,800));r=await send({op:'add',id,n})}}
        live._pend=Object.keys(pend).length};
      return(id,d)=>{const c=getD()?.counters?.find(x=>x.id===id);if(!c)return;
        const v=Math.max(0,Math.min(99999,c.n+(d===-1?-1:1))),e=v-c.n;if(!e)return;
        c.n=v;pend[id]=(pend[id]||0)+e;live._pend=1;redraw();clearTimeout(t);t=setTimeout(flush,600)}},
    // 回歸倒數：還剩幾天（今天回來 = 0；日期空或已過 = null）
    daysLeft(date,now=new Date()){const d=Date.parse(String(date||'').slice(0,10));if(isNaN(d))return null;
      const today=Date.parse(new Date(now.getTime()+8*36e5).toISOString().slice(0,10)); // 以台灣時間的日期計算
      const n=Math.round((d-today)/864e5);return n<0?null:n},
    // 賓果連線數（橫、直、兩條斜線）
    lines(b){const n=b.size,on=i=>!!b.cells[i]?.on;if(b.cells.length<n*n)return 0;let k=0;
      for(let i=0;i<n;i++){if([...Array(n)].every((_,j)=>on(i*n+j)))k++;if([...Array(n)].every((_,j)=>on(j*n+i)))k++}
      if([...Array(n)].every((_,j)=>on(j*n+j)))k++;if([...Array(n)].every((_,j)=>on(j*n+n-1-j)))k++;return k},
    counterHTML(d,btn){return d.counters.map(c=>`<div class="fw-ctr"><span>${esc(c.label)}</span><b>${c.n}</b>${btn?`<span class="fw-ctrb"><button type="button" data-ctr="${esc(c.id)}" data-d="-1" aria-label="${esc(c.label)} 減一">−</button><button type="button" data-ctr="${esc(c.id)}" data-d="1" aria-label="${esc(c.label)} 加一">＋</button></span>`:''}</div>`).join('')},
    bingoHTML(d,btn){const b=d.bingo;if(!b.cells.length)return'';const k=live.lines(b);
      return `<div class="fw-bgo"><p><b>${esc(b.title||'實況賓果')}</b>${k?`<span class="fw-bgok">🎉 ${k} 條連線</span>`:''}</p><div class="fw-bgg" style="--n:${b.size}">${b.cells.map((c,i)=>btn
        ?`<button type="button" data-cell="${i}" aria-pressed="${c.on}">${esc(c.t)}</button>`
        :`<span class="${c.on?'on':''}">${esc(c.t)}</span>`).join('')}</div></div>`}
  };
  FW.live=live;
})();
