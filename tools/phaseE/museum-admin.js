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
