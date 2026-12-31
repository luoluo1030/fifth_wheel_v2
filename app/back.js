/* fw-back（2026-12-30）：彈窗開著時按返回鍵，先關掉彈窗，不離開展間。
   - 每開一層就在瀏覽紀錄多放一筆（網址不變），按返回只退掉那一筆；用按鈕或 Esc 關掉時，把那一筆一起收回，紀錄不會越積越多
   - 所有 <dialog> 自動套用；不是 dialog 的（紀念品店攤開的紙）用 FWback.add({on,off})，關掉時叫 FWback.sync()
   - 每個彈窗右上角都有固定的 ✕，不用滑到最底下才關得掉（自己已經有的不加）
   - 打開時一律從最上面開始看：瀏覽器會自動捲到第一個連結，手機上第一眼就看不到照片 */
{let L=[],busy=0;const dep=()=>history.state?.fwd||0;
  const sync=()=>{if(busy)return;L=L.filter(x=>x.on());const d=dep();
    if(L.length<d){busy=1;setTimeout(()=>{busy=0},800);history.go(L.length-d)}
    else for(let i=d+1;i<=L.length;i++){history.scrollRestoration='manual';history.pushState({fwd:i},'')}   // 關掉後頁面要留在原本的位置，不讓瀏覽器捲回舊位置
    if(!L.length&&!d)history.scrollRestoration='auto'};
  addEventListener('popstate',()=>{if(!busy){L=L.filter(x=>x.on());const d=dep();while(L.length>d)L.pop().off()}busy=0;setTimeout(sync)});
  const add=x=>{L=L.filter(y=>y.on()&&y.key!==x.key);L.push(x);sync()};
  window.FWback={add,sync};addEventListener('load',()=>setTimeout(sync));
  const P=window.HTMLDialogElement?.prototype,open=P?.showModal;
  if(open)P.showModal=function(){
    if(!this.matches('#cld,#plb,#fwk,.ea-dlg,.mt-dlg')&&!this.querySelector(':scope>.fw-dx')){const b=document.createElement('button');b.type='button';b.className='fw-dx';b.textContent='✕';b.setAttribute('aria-label','關閉');b.onclick=()=>this.close();this.prepend(b)}
    open.call(this);this.scrollTop=0;
    if(!this.fwBack){this.fwBack=1;this.addEventListener('close',()=>setTimeout(sync))}
    add({key:this,on:()=>this.isConnected&&this.open,off:()=>this.close()})}}
