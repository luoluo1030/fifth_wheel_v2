/* fw-tidy（2026-12-22）：
   1. 還沒有展品的展廳先從博物館選單拿掉，在大廳是關著的門（fw-lobby.js）；資料匯出後有展品就自動回到選單，舊連結一直能開
   2. 打錯的網址（#不存在的頁）會說一聲，不再默默回到首頁
   3. 每一頁有自己的標題（瀏覽器分頁、書籤、瀏覽紀錄、流量統計看得懂是哪一頁），中英文跟著切換
   4. 分享連結帶的參數（?card=、?toy=…）只屬於那一頁：去別頁時從網址拿掉，重新整理才不會又跳回去（2026-12-31） */
{
  FWG.HALLS=[...document.querySelectorAll('#ddm3 a[href^="#"]')].map(a=>[a.getAttribute('href').slice(1),a.textContent.trim()]);  // 完整順序（含籌備中），給展廳底部的導覽用
  if(!/[?&](mock=true|[a-z]*demo=1)\b/.test(location.search)){
    const len=n=>{try{return Function('return typeof '+n+'!=="undefined"&&Array.isArray('+n+')?'+n+'.length:0')()}catch(e){return 1}};
    const gone=[['gear','GR'],['books','BK'],['films','FM'],['fanart','FA'],['posters','PO'],['closet','OF'],['timeline','TL'],['toys','TS'],['want','WT'],['treasure','EA']].filter(([,n])=>!len(n)).map(([h])=>h);
    if(!len('MT'))document.querySelectorAll('.nav a[href="#store"]').forEach(a=>a.remove()); // 移動商店還沒上架商品
    gone.forEach(h=>document.querySelectorAll(`#ddm3 a[href="#${h}"],.ptabs a[href="#${h}"]`).forEach(a=>a.remove()));
  }
  // obs-tools、myshow、keep 是排在這支後面的 fw-obst.js、fw-myshow.js、fw-keep.js 做出來的（draw-live 是 fw-stage.js），這時候還沒有
  const known=h=>!h||/^(pet|show)\//.test(h)||['show','obs-tools','myshow','keep','draw-live','lost','gazette','lexicon','awards'].includes(h)||FWG.PG.includes(h)||h in FWG.AL||!!document.getElementById(h);
  let tm;const check=()=>{let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
    if(known(h))return;history.replaceState(null,'','#home');
    let b=document.querySelector('.fw-404');if(!b){b=document.createElement('div');b.className='fw-404';b.setAttribute('role','status');document.body.append(b)}
    b.textContent='找不到這一頁，先帶你回首頁。';clearTimeout(tm);tm=setTimeout(()=>b.remove(),6000)};
  addEventListener('hashchange',check);check();
  const OWN=[[/^(card|cq|csec|csort|call|desk|dn|dt|cf_\w+)$/,'cards'],[/^toy$/,'toys'],[/^film$/,'films'],[/^art$/,'fanart'],[/^poster$/,'posters'],[/^tl$/,'timeline'],[/^eat$/,'treasure'],[/^show$/,'myshow'],[/^item$/,'store'],[/^quiz$/,'fans'],[/^issue$/,'gazette'],[/^lexicon$/,'lexicon'],[/^award$/,'awards']];
  const drop=()=>{const h=location.hash.slice(1);if(!h||!location.search)return;const u=new URL(location.href),K=[...u.searchParams.keys()].filter(k=>OWN.some(([r,p])=>r.test(k)&&p!==h));
    K.forEach(k=>u.searchParams.delete(k));if(K.length)history.replaceState(history.state,'',u)};
  addEventListener('hashchange',drop);drop();
  const TT={'m-l':['珞珞','LuoLuo'],'m-n':['諾琳','Noreen'],crew:['關於伍輪','About us'],fans:['粉絲專區','Fan zone'],wrapped:['年度回顧','Year in review'],wishform:['推薦一款糞作','Suggest a game'],songform:['我想聽這首','Request a song'],
    ask:['匿名提問箱','Anonymous questions'],vote:['每月投票','Monthly vote'],show:['節目單','Programme'],schedule:['週表與實況中心','Schedule and live'],live:['直播卡片','Live cards'],multi:['多視角','Multi-view'],clips:['精華','Clips'],
    museum:['博物館大廳','Museum lobby'],games:['遊戲收藏館','Game gallery'],'games-roll':['糞作輪盤','Game roulette'],'obs-tools':['OBS 工具總控台','OBS tool console'],myshow:['我的私人特展','My own exhibition'],keep:['我的紀念品櫃','My keepsake cabinet'],'draw-live':['直播抽選台','Live draw stage'],lost:['失物招領處','Lost and found'],gazette:['伍輪館刊','Museum gazette'],lexicon:['語錄辭典','Inside jokes dictionary'],awards:['歷屆大賞展牆','Hall of awards'],'games-tomb':['棄坑墓園','Graveyard of dropped games'],'games-done':['遊戲收藏館','Game gallery'],songs:['歌回典藏廳','Karaoke hall'],vinyl:['黑膠收藏間','Vinyl room'],pets:['小夥伴之家',"Pets' Home"],petp:['小夥伴之家',"Pets' Home"],
    cards:['卡牌收藏櫃','Trading cards'],closet:['穿搭大衣櫃','Wardrobe'],gear:['實況裝備庫','Streaming gear'],books:['萬象藏書閣','Library'],films:['光影放映室','Film room'],fanart:['異想創意館','Fan art'],posters:['定格海報牆','Poster wall'],timeline:['伍輪編年表','Fifth Wheel Timeline'],toys:['微奢收藏櫃','Toys'],want:['館長想入手','Wish list'],treasure:['美食藏寶櫃','Food Treasure Cabinet'],
    spotify:['音樂動態','Music'],kuso:['糞作鑑定所','Kusoge reviews'],store:['移動商店','Pop-up shop train'],thanks:['特別感謝','Special thanks'],projects:['專案與伺服器','Projects'],biz:['合作與委託','Work with us'],mediakit:['Media Kit','Media Kit'],links:['社群連結','Links']};
  const T0=document.title;
  const title=()=>{let h=location.hash.slice(1);if(h.startsWith('pet/'))h='petp';if(h.startsWith('show/'))h='show';const t=TT[h]||TT[FWG.AL[h]],en=document.documentElement.lang==='en';
    document.title=t?(en?t[1]+' | FIFTH WHEEL':t[0]+'｜FIFTH WHEEL 伍輪'):en?'FIFTH WHEEL':T0};
  addEventListener('hashchange',title);new MutationObserver(title).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});title();
}
