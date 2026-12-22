/* 後台「🎨 塗鴉審核」分頁（GitHub 版後台，2026-12-19）
   博物館遊戲 2F 創作工坊的像素塗鴉板：觀眾投稿先進「待審」，這裡核准後才會掛上遊戲裡的「觀眾創作牆」。
   資料在 fw-live Worker（KV ddp:<id> 待審、ddwall 創作牆），權限和 💌 提問箱共用（GitHub 登入或小工具密碼）。 */
(()=>{
  const FW=window.FW;if(!FW||!document.getElementById('p-dd'))return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T=m=>(window.toast||alert)(m);
  const A=()=>FW.askAdm;
  async function call(body){
    const a=A();if(!a||!a.base())throw new Error('還沒設定直播小工具 Worker');
    const tk=await a.atok();if(!tk)throw new Error('請先用 GitHub 登入，或在 💌 提問箱分頁輸入小工具密碼');
    const r=await fetch(a.base()+'/api/doodle/admin',{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(r.status===401)throw new Error(a.bad401());
    if(r.status===404&&!d.error)throw new Error('Worker 還沒更新成有塗鴉板的版本（推上去後幾分鐘會自動部署）');
    if(!r.ok)throw new Error(d.error||('失敗（'+r.status+'）'));return d}
  let D=null,loaded=false;
  const when=t=>t?new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  function pic(it){const c=document.createElement('canvas');c.width=c.height=it.w;const g=c.getContext('2d'),P=D.pal||[];
    for(let i=0;i<it.w*it.w;i++){g.fillStyle=P[parseInt(it.px[i],16)]||'#fff';g.fillRect(i%it.w,Math.floor(i/it.w),1,1)}
    c.style.cssText='width:128px;height:128px;image-rendering:pixelated;border:2px solid #5a4234;border-radius:4px;background:#f4f4f4;flex:none';return c}
  function draw(){const box=$('ddBox');if(!box)return;if(!D){box.innerHTML='<p class="note">讀取中…</p>';return}
    const pend=D.pend||[],wall=D.wall||[];
    $('ddCnt').textContent=`待審 ${pend.length} 張・創作牆 ${wall.length}/60 張`;
    box.innerHTML=`<div class="fwakb" style="margin-bottom:10px"><button class="btn" type="button" data-d="re">↻ 重新整理</button><button class="btn" type="button" data-d="obs">📺 複製 OBS 輪播網址</button></div>
      <h3 style="margin:8px 0">🕓 待審（${pend.length}）</h3><div id="ddPend">${pend.length?'':'<p class="note">沒有待審的作品。</p>'}</div>
      <h3 style="margin:18px 0 8px">🖼 觀眾創作牆（${wall.length}）</h3><div id="ddWall">${wall.length?'':'<p class="note">牆上還沒有作品。</p>'}</div>`;
    for(const it of pend){const c=document.createElement('div');c.className='card';c.dataset.id=it.id;c.style.cssText='display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:10px';
      c.appendChild(pic(it));const f=document.createElement('div');f.style.cssText='flex:1;min-width:200px';
      f.innerHTML=`<p class="note" style="margin:0 0 6px">${it.w}×${it.w}・${esc(when(it.at))} 投稿</p>
        <div class="fwakb"><label>暱稱<input data-k="nick" maxlength="12" value="${esc(it.nick)}"></label><label>作品名稱<input data-k="t" maxlength="20" value="${esc(it.t||'')}"></label></div>
        <p class="note" style="margin:6px 0">掛上去前可以順手修改暱稱或名稱（例如拿掉不適合的字）。</p>
        <div class="fwakb"><button class="btn p" type="button" data-d="ok">✅ 核准，掛上創作牆</button><button class="btn" type="button" data-d="no">❌ 退回（刪除）</button></div>`;
      c.appendChild(f);$('ddPend').appendChild(c)}
    const g=$('ddWall');if(wall.length){g.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px'}
    for(const it of wall){const c=document.createElement('div');c.className='card';c.dataset.id=it.id;c.style.cssText='text-align:center;padding:10px';
      const p=pic(it);p.style.margin='0 auto';c.appendChild(p);
      c.insertAdjacentHTML('beforeend',`<p style="margin:6px 0 2px"><b>${esc(it.t||'（無題）')}</b></p><p class="note" style="margin:0 0 6px">${esc(it.nick)}・${esc(when(it.ok||it.at))}</p><button class="btn" type="button" data-d="del">🗑 撤下</button>`);
      g.appendChild(c)}}
  async function load(){try{D=await call({op:'list'});loaded=true;draw()}catch(e){$('ddBox').innerHTML=`<p class="note">${esc(e.message)}</p>`}}
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-p="dd"]')){if(!loaded)setTimeout(load,50);return}
    const box=$('ddBox');if(!box||!box.contains(e.target))return;const b=e.target.closest('button[data-d]');if(!b)return;
    const v=b.dataset.d,card=b.closest('[data-id]'),id=card&&card.dataset.id;
    try{
      if(v==='obs'){const u='https://luoluo1030.github.io/fifth_wheel_v2/obs/doodle/';navigator.clipboard?.writeText(u).then(()=>T('已複製 OBS 網址：'+u),()=>prompt('OBS 瀏覽器來源網址',u));return}
      if(v==='re'){D=null;draw();await load();return}
      if(v==='no'&&!confirm('退回這張？會直接刪除，觀眾不會收到通知。'))return;
      if(v==='del'&&!confirm('從觀眾創作牆撤下這張？撤下後就刪除了。'))return;
      b.disabled=true;
      const body={op:v,id};if(v==='ok'){body.nick=card.querySelector('[data-k=nick]').value.trim();body.t=card.querySelector('[data-k=t]').value.trim()}
      D=await call(body);draw();T(v==='ok'?'已掛上創作牆，遊戲裡大約 30 秒內會出現':v==='no'?'已退回':'已撤下')
    }catch(x){b.disabled=false;T(x.message||'失敗')}});
  FW.ddAdm={call,load};
})();
