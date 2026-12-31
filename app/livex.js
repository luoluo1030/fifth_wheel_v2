/* fw-livex：直播卡片「🎮 正在玩」＋「📼 過去直播」（#live 頁）
   - 正在玩：開台中的卡片向 decapi.me/twitch/game/<頻道> 問目前的遊戲（跟開台檢查同一個服務，5 分鐘內不重問）
     對得到遊戲收藏館（G／G2，比對英文名稱）就附上時數、伍輪評論和 Steam 連結；「收藏館」連結會帶到遊戲收藏館並搜尋這款
   - 過去直播：讀 streams.json（排程大約每小時同步 Twitch，下播時記一筆，最多 60 場），可以只看珞珞或諾琳 */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lvg=document.getElementById('lvg');if(!lvg)return;
  const SRC=window.FWG||{};const RV=window.FWR||[];
  const key=n=>String(n||'').toLowerCase().normalize('NFKC').replace(/[™®©:：\-–—'’!！?？.,，()（）\s]/g,'');
  const IDX=new Map();
  [['l',SRC.G||[]],['n',SRC.G2||[]]].forEach(([w,L])=>L.forEach(g=>{const k=key(g.n);if(!k)return;const o=IDX.get(k)||{n:g.n,id:g.id,hl:null,hn:null};o[w==='l'?'hl':'hn']=g.h||0;IDX.set(k,o)}));
  const find=name=>IDX.get(key(name))||null;
  const HR=m=>m==null?'':m>=60?Math.round(m/60).toLocaleString('en-US')+' 小時':m>0?'不到 1 小時':'還沒玩';
  const NM={luoluo1030:'珞珞',noreen_cani:'諾琳'};
  const st=document.createElement('style');st.textContent=`.lvgame{display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;margin:8px 0 0;font-size:14px}
.lvgame b{font-size:15px}.lvgame a,.lvgame button{font-size:13px;padding:2px 10px;border:1.5px solid var(--line);border-radius:999px;background:var(--card);color:inherit;text-decoration:none;cursor:pointer}
.lvgame .rv{flex-basis:100%;font-size:13px;color:var(--soft)}
#pastlive{margin-top:28px}#pastlive ol{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}
#pastlive li{display:grid;grid-template-columns:auto 1fr auto;gap:4px 12px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:14px;padding:10px 14px}
#pastlive li .d{font-weight:800;white-space:nowrap}#pastlive li .t{min-width:0}#pastlive li .t b{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#pastlive li .t small{color:var(--soft)}
#pastlive li .t button{border:0;background:none;padding:0;color:inherit;text-decoration:underline;cursor:pointer;font:inherit}
#pastlive .pl-who{display:flex;gap:8px;flex-wrap:wrap}#pastlive .pl-mo[hidden]{display:none}#pastlive .pl-mo{display:flex;gap:8px;align-items:center;font-weight:700}#pastlive .pl-mo select{min-height:44px;padding:0 12px;border:2px solid var(--line);border-radius:4px;background:var(--card);color:var(--ink);font:inherit}#pastlive [data-plmore]{margin-top:12px;min-height:44px}@media(max-width:560px){#pastlive li{grid-template-columns:1fr}#pastlive li .v{justify-self:start}}`;document.head.append(st);
  // 帶到遊戲收藏館並搜尋這款
  const toDex=name=>{location.hash='#games';setTimeout(()=>{const q=document.getElementById('q'),g=window.FWG?.GC?.find(x=>x.n===name);if(g)window.FWG.find(g.id);else if(q){q.value=name;q.dispatchEvent(new Event('input',{bubbles:true}))}q?.scrollIntoView({block:'center'})},120)};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-dex]');if(b){e.preventDefault();toDex(b.dataset.dex)}});
  const gameHTML=name=>{if(!name)return '';const g=find(name);
    let h=`<span>🎮 正在玩：<b>${E(name)}</b></span>`;
    if(g){const t=[g.hl!=null?`🦍 ${HR(g.hl)}`:'',g.hn!=null?`🐺 ${HR(g.hn)}`:''].filter(Boolean).join('・');
      h+=`<button type="button" data-dex="${E(g.n)}">📚 收藏館${t?'・'+E(t):''}</button><a href="https://store.steampowered.com/app/${g.id}/" target="_blank" rel="noopener">Steam</a>`;
      const r=RV.filter(x=>x&&x.id===g.id);if(r.length)h+=`<span class="rv">💬 ${r.map(x=>`${E(x.who)} ${'★'.repeat(Math.max(0,Math.min(5,+x.r||0)))}${x.s?'「'+E(String(x.s).slice(0,40))+'」':''}`).join('　')}</span>`}
    return h};
  /* ---------- 正在玩 ---------- */
  const GC={};
  const game=async c=>{const o=GC[c];if(o&&Date.now()-o.at<5*60e3)return o.v;
    try{const r=await fetch('https://decapi.me/twitch/game/'+encodeURIComponent(c),{cache:'no-store'});const t=r.ok?(await r.text()).trim():'';
      const v=t&&!/error|not found|invalid|offline|^-$/i.test(t)&&t.length<120?t:'';GC[c]={v,at:Date.now()};return v}catch(e){return o?.v||''}};
  let busy=false;
  const paint=async()=>{if(busy)return;busy=true;try{
    for(const a of lvg.querySelectorAll('article.lc.on[data-c]')){const c=a.dataset.c;const v=await game(c);
      let el=a.querySelector('.lvgame');if(!v){el&&el.remove();continue}
      if(el&&el.dataset.g===v)continue;if(!el){el=document.createElement('div');el.className='lvgame';a.querySelector('.lch')?.after(el)}
      el.dataset.g=v;el.innerHTML=gameHTML(v)}}finally{busy=false}};
  new MutationObserver(()=>{clearTimeout(paint.t);paint.t=setTimeout(paint,300)}).observe(lvg,{childList:true,subtree:true});
  /* ---------- 過去直播 ---------- */
  const sec=document.createElement('div');sec.id='pastlive';
  sec.innerHTML=`<h3 style="margin:0 0 6px">📼 過去直播</h3><p class="small" style="margin:0 0 8px">每場下播後自動記下標題、遊戲和時長，點 VOD 可以看重播（Twitch 的重播會保留一段時間）。</p>
    <div class="pl-who" role="group" aria-label="只看誰"><button class="chip" type="button" data-pw="" aria-pressed="true">全部</button><button class="chip" type="button" data-pw="luoluo1030" aria-pressed="false">🦍 珞珞</button><button class="chip" type="button" data-pw="noreen_cani" aria-pressed="false">🐺 諾琳</button><label class="pl-mo" hidden><span>月份</span> <select data-plm></select></label></div><div data-pl></div>`;
  (document.getElementById('lvt')||lvg).after(sec);
  let LIST=null,ERR=false,who='',mo='',lim=30;
  // 月份用台北時間分
  const ym=x=>{const d=new Date(new Date(x.start).getTime()+8*3600e3);return isNaN(d)?'':d.toISOString().slice(0,7)};
  const fmtD=s=>{const d=new Date(new Date(s).getTime()+8*3600e3);return isNaN(d)?'':`${d.getUTCMonth()+1}/${d.getUTCDate()}（${'日一二三四五六'[d.getUTCDay()]}）${String(d.getUTCHours()).padStart(2,'0')}:${String(d.getUTCMinutes()).padStart(2,'0')}`};
  const fmtM=m=>m>=60?`${Math.floor(m/60)} 小時 ${m%60} 分`:`${m} 分`;
  const draw=()=>{const box=sec.querySelector('[data-pl]');if(ERR){box.innerHTML='<p class="small" role="status"><span>過去直播暫時讀不到，紀錄都還在。</span> <button class="btn" type="button" data-plre>再試一次</button></p>';return}
    if(LIST===null){box.innerHTML='<p class="small">讀取中…</p>';return}
    const ms=[...new Set(LIST.map(ym).filter(Boolean))].sort().reverse(),sm=sec.querySelector('[data-plm]');sm.closest('label').hidden=ms.length<2;if(mo&&!ms.includes(mo))mo='';
    sm.innerHTML='<option value="">全部</option>'+ms.map(m=>`<option value="${m}"${m===mo?' selected':''}>${m.slice(0,4)} 年 ${+m.slice(5)} 月</option>`).join('');
    const L=LIST.filter(x=>(!who||x.c===who)&&(!mo||ym(x)===mo));
    if(!L.length&&LIST.length){box.innerHTML=`<p class="small" role="status"><span>${mo?'這個條件沒有直播紀錄，換個月份或成員看看。':`目前沒有${E(NM[who]||'這位')}的紀錄，其他人的直播還在。`}</span> <button class="btn" type="button" data-plall>看全部</button></p>`;return}
    if(!L.length){box.innerHTML='<p class="small">還沒有紀錄。下播後會自動出現在這裡（大約每小時更新一次）。</p>';return}
    box.innerHTML=`<ol>${L.slice(0,lim).map(x=>{const g=x.game?find(x.game):null;
      return `<li><span class="d">${E(NM[x.c]||x.c)}・${E(fmtD(x.start))}</span><span class="t"><b>${E(x.title||'（沒有標題）')}</b><small>${x.game?(g?`🎮 <button type="button" data-dex="${E(g.n)}">${E(x.game)}</button>`:`🎮 ${E(x.game)}`):''}${x.min?`・${fmtM(+x.min)}`:''}</small></span><span class="v">${/^https:\/\/www\.twitch\.tv\//.test(x.vod||'')?`<a class="btn" href="${E(x.vod)}" target="_blank" rel="noopener">▶ VOD</a>`:''}</span></li>`}).join('')}</ol>${L.length>lim?`<button class="btn" type="button" data-plmore>再看 30 場 <small>（還有 ${L.length-lim} 場）</small></button>`:''}`};
  sec.addEventListener('change',e=>{if(e.target.matches('[data-plm]')){mo=e.target.value;lim=30;draw()}});
  sec.addEventListener('click',e=>{if(e.target.closest('[data-plre]')){load();return}
    if(e.target.closest('[data-plmore]')){const n=lim;lim+=30;draw();const f=sec.querySelectorAll('[data-pl] li')[n];if(f){f.tabIndex=-1;f.focus({preventScroll:true})}return}if(e.target.closest('[data-plall]'))mo='';const b=e.target.closest('[data-plall]')?sec.querySelector('[data-pw=""]'):e.target.closest('[data-pw]');if(!b)return;if(e.target!==b&&!b.contains(e.target))b.focus();who=b.dataset.pw;lim=30;sec.querySelectorAll('[data-pw]').forEach(x=>x.setAttribute('aria-pressed',x===b));draw()});
  // 404＝還沒有任何下播紀錄（檔案第一次下播才會產生）；其他錯誤＝這次沒讀到，不能說成「沒有紀錄」
  const load=async()=>{ERR=false;LIST=null;draw();try{const r=await fetch('streams.json',{cache:'no-cache'});if(!r.ok&&r.status!==404)throw new Error('http '+r.status);
    LIST=r.ok?((await r.json()).list||[]).filter(x=>x&&x.c&&x.start):[]}catch(e){LIST=null;ERR=true}draw()};
  draw();
  const go=()=>{if(location.hash==='#live'&&LIST===null)load()};addEventListener('hashchange',go);go();
})();
