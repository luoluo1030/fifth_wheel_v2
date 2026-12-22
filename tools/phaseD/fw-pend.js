/* 後台「總覽」：🎨 待審塗鴉、💌 未讀提問的數量，點了直接到那個分頁（2026-12-22）。
   數字從 fw-live Worker 的 count 讀（用 GitHub 登入或小工具密碼）；打開後台、回到總覽時更新，最多每 2 分鐘一次。 */
(()=>{
  const FW=window.FW,k=document.getElementById('kpis');if(!FW||!k)return;
  const box=document.createElement('div');box.className='kpis';box.id='fwPend';box.hidden=true;k.after(box);
  const L=[['dd','待審的塗鴉',()=>FW.ddAdm?.call({op:'count'}).then(d=>[d.pend,''])],
           ['ask','未讀的提問',()=>FW.askAdm?.call({op:'count'}).then(d=>[d.unread,d.more?'+':''])]];
  const draw=R=>{box.replaceChildren(...L.map(([p,t],i)=>{const v=R[i],b=document.createElement('button');b.type='button';b.dataset.go=p;
      if(v&&v[0])b.className='hl';const n=document.createElement('b'),s=document.createElement('span');
      n.textContent=v?v[0]+v[1]:'—';s.textContent=v?t:t+'（讀不到）';b.append(n,s);return b}));box.hidden=false};
  let at=0;
  async function load(){
    if(Date.now()-at<120e3)return;
    const a=FW.askAdm;let t='';try{t=a&&a.base()&&await a.atok()}catch(e){}
    if(!t)return;at=Date.now();
    draw(await Promise.all(L.map(([, ,f])=>Promise.resolve().then(f).then(v=>v&&Number.isFinite(v[0])?v:null).catch(()=>null))))}
  box.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)document.querySelector(`nav button[data-p="${b.dataset.go}"]`)?.click()});
  document.addEventListener('click',e=>{if(e.target.closest('nav [data-p="ov"]'))load()});
  FW.pend={load,draw};
  let n=0;const iv=setInterval(()=>{if(at||++n>40)clearInterval(iv);else load()},1500); // 等 GitHub 登入完成
})();
