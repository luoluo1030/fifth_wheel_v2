/* 後台「🏛 博物館編輯器」分頁（2026-12-22）
   直接嵌入博物館 repo 的場景編輯器（同一個網域 luoluo1030.github.io，所以共用後台的 GitHub 登入）。
   編輯器裡按「💾 存到網站」會把 scene.json 直接寫進 fifth_wheel_museum，Action 自動重建遊戲。
   編輯器要續期登入時，會呼叫這頁的 FW.gh.token()，避免兩邊各自續期互相把對方登出。 */
(()=>{
  const FW=window.FW;const P=document.getElementById('p-mus');if(!FW||!P)return;
  const URL0='https://luoluo1030.github.io/fifth_wheel_museum/editor/?embed=1';
  const box=document.getElementById('musBox');let loaded=false;
  function open(){if(loaded)return;loaded=true;
    const f=document.createElement('iframe');f.src=URL0;f.title='博物館場景編輯器';f.className='mus-frame';f.allow='autoplay';box.replaceChildren(f)}
  document.querySelector('nav button[data-p="mus"]')?.addEventListener('click',()=>setTimeout(open,0));
  if(P.classList.contains('on'))open();
  // 離開後台前，提醒編輯器裡還有沒存到網站的修改（草稿本身會自動存在這台瀏覽器）
})();
/* 📊 博物館使用統計（2026-12-22）：打開摺疊時從 fw-live Worker 的 GET /api/mu 讀，只有每天的加總 */
(()=>{
  const FW=window.FW,d=document.getElementById('muSt'),box=document.getElementById('muStB');if(!FW||!d||!box)return;
  const RN={lobby:'博物館大廳',atrium:'中庭天井',game:'遊戲館',music:'音樂館',curio:'珍品館',pets:'小夥伴起居室',cinema:'影音館',life:'生活館',travel:'旅途館',hall2:'電梯廊廳',studio:'創作工坊',lab:'實驗室',library:'藏書閣',arcade:'街機廳'};
  const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
  const note=t=>box.replaceChildren(el('p',t,'note'));
  function draw(day){
    const D=Object.keys(day).sort(),S={};D.forEach(k=>Object.entries(day[k]).forEach(([e,n])=>{if(Number.isFinite(n))S[e]=(S[e]||0)+n}));
    if(!D.length)return note('還沒有紀錄。博物館更新後，有人玩過就會出現在這裡。');
    const pct=(a,b)=>b?Math.round(a/b*100)+'%':'—',play=S.play||0,k=el('div',null,'muk');
    for(const [n,t] of [[S.open||0,'次打開遊戲'],[play,`次有走進展間（${pct(play,S.open)}）`],[play?((S.min||0)/play).toFixed(1):'—','分鐘，平均每次'],[pct(S.mob||0,play),'用手機玩'],[S.chest||0,'次開寶箱'],[S.ticket||0,'次下載門票'],[S.doodle||0,'次投稿塗鴉']]){const x=el('div');x.append(el('b',n),el('span',t));k.append(x)}
    const R=Object.entries(S).filter(([e])=>e.startsWith('room:')).sort((a,b)=>b[1]-a[1]),mx=R[0]?.[1]||1,g=el('div',null,'mub');
    for(const [e,n] of R){const i=el('i');i.style.width=Math.max(2,n/mx*100)+'%';const w=el('span');w.append(i);g.append(el('span',RN[e.slice(5)]||e.slice(5)),w,el('span',n))}
    box.replaceChildren(el('p',`${D[0]} 到 ${D.at(-1)}`,'note'),k,...(R.length?[el('h3','哪些展間最多人進去'),g]:[]))}
  async function load(){const a=FW.askAdm;let t='';try{t=a&&a.base()&&await a.atok()}catch(e){}
    if(!t)return note('請先用 GitHub 登入，才看得到統計。');
    try{const r=await fetch(a.base()+'/api/mu',{headers:{Authorization:'Bearer '+t}}),j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error||r.status);draw(j.day||{})}
    catch(e){note('讀不到統計（'+(e.message||'')+'），等一下再打開看看。')}}
  FW.muStat={draw,load};d.addEventListener('toggle',()=>{if(d.open)load()});
})();
