/* fw-pub：存檔後顯示「發布中 → 已上線／發布失敗」。
   私人資料 repo 的匯出 Action 跑完會把結果寫回 cfg/ghlog（{at, ok, log}），這裡存檔後每 15 秒重讀一次，
   看到比存檔時間新的紀錄就顯示結果；8 分鐘都沒有就提示去看執行紀錄。 */
(()=>{
  const FW=window.FW;if(!FW||!FW.gh)return;
  const RUNS='https://github.com/luoluo1030/fifth_wheel_data/actions/workflows/export.yml';
  document.head.append(Object.assign(document.createElement('style'),{textContent:`
#fwPub{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:60;max-width:min(560px,calc(100vw - 24px));display:flex;gap:10px;align-items:flex-start;padding:10px 14px;border:2px solid var(--line,#1b1410);border-radius:14px;background:var(--card,#fff);box-shadow:3px 3px 0 var(--line,#1b1410);font-size:14px;line-height:1.5}
#fwPub[hidden]{display:none}#fwPub.ok{background:#e7f7e3}#fwPub.bad{background:#fde4e1}
#fwPub .t{flex:1;min-width:0}#fwPub .t small{display:block;color:var(--soft,#6b6158);word-break:break-word}
#fwPub a{color:inherit;font-weight:700}#fwPub button{border:0;background:transparent;font-size:18px;line-height:1;cursor:pointer;padding:0 2px}`}));
  const box=document.createElement('div');box.id='fwPub';box.hidden=true;box.setAttribute('role','status');box.setAttribute('aria-live','polite');
  document.body.append(box);
  const esc=t=>String(t??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let since=0,timer=null,hide=null,t0=0;
  const show=(cls,html,auto)=>{clearTimeout(hide);box.className=cls;box.innerHTML=`<div class="t">${html}</div><button type="button" aria-label="關閉">✕</button>`;box.hidden=false;
    box.querySelector('button').onclick=()=>{box.hidden=true;stop()};if(auto)hide=setTimeout(()=>{box.hidden=true},auto)};
  const stop=()=>{clearTimeout(timer);timer=null};
  const ghlog=()=>FW.gh.store?.get?.('cfg/ghlog')||null;
  const check=async()=>{
    try{await FW.gh.db.pull(true)}catch(e){}
    const g=ghlog();
    if(g&&+g.at>since){stop();
      if(g.ok)show('ok',`✅ <b>已上線</b><small>網站約 1 分鐘內會換成新內容（${new Date(+g.at).toLocaleTimeString('zh-TW',{hour:'2-digit',minute:'2-digit'})} 匯出完成）</small>`,15000);
      else show('bad',`❌ <b>發布失敗，網站這次沒有更新</b><small>${esc(g.log||'')}</small><small><a href="${RUNS}" target="_blank" rel="noopener">看執行紀錄</a>；資料已經存好了，修好後再存一次就會重新發布。</small>`);
      return}
    if(Date.now()-t0>8*60e3){stop();show('bad',`⚠️ <b>8 分鐘還沒收到發布結果</b><small>可能 GitHub 比較慢，資料已經存好了。<a href="${RUNS}" target="_blank" rel="noopener">看執行紀錄</a></small>`);return}
    timer=setTimeout(check,15000)};
  addEventListener('fw-saved',e=>{
    const L=(e.detail||[]).filter(p=>!/^log\//.test(p));if(!L.length)return; // 只有操作紀錄的存檔不用提示
    if(!timer){since=Date.now();t0=Date.now()}
    show('',`⏳ <b>發布中…</b><small>已存檔，正在更新公開網站（通常 1～2 分鐘）</small>`);
    stop();timer=setTimeout(check,20000)});
  FW.pub={check,_state:()=>({since,running:!!timer})};
})();
