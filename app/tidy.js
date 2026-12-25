/* fw-tidy（2026-12-22）：
   1. 還沒有展品的展廳先從博物館選單拿掉，收進大廳的「籌備中」；資料匯出後有展品就自動回到選單，舊連結一直能開
   2. 打錯的網址（#不存在的頁）會說一聲，不再默默回到首頁
   3. 每一頁有自己的標題（瀏覽器分頁、書籤、瀏覽紀錄、流量統計看得懂是哪一頁），中英文跟著切換 */
{
  FWG.HALLS=[...document.querySelectorAll('#ddm3 a[href^="#"]')].map(a=>[a.getAttribute('href').slice(1),a.textContent.trim()]);  // 完整順序（含籌備中），給展廳底部的導覽用
  if(!/[?&](mock=true|[a-z]*demo=1)\b/.test(location.search)){
    const len=n=>{try{return Function('return typeof '+n+'!=="undefined"&&Array.isArray('+n+')?'+n+'.length:0')()}catch(e){return 1}};
    const gone=[['gear','GR'],['books','BK'],['films','FM'],['fanart','FA'],['closet','OF'],['timeline','TL'],['toys','TS'],['want','WT']].filter(([,n])=>!len(n)).map(([h])=>h);
    const links=[];
    gone.forEach(h=>document.querySelectorAll(`#ddm3 a[href="#${h}"],.ptabs a[href="#${h}"]`).forEach(a=>{if(a.closest('#ddm3'))links.push(a);a.remove()}));
    const tabs=document.querySelector('#museum .ptabs');
    if(links.length&&tabs){const p=document.createElement('p');p.className='mussoon';p.innerHTML='<b>🚧 籌備中</b>';links.forEach(a=>p.append(a));
      const s=document.createElement('span');s.textContent='有展品之後就會回到上面的選單。';s.style.marginLeft='10px';p.append(s);tabs.after(p)}
  }
  const known=h=>!h||h.startsWith('pet/')||FWG.PG.includes(h)||h in FWG.AL||!!document.getElementById(h);
  let tm;const check=()=>{let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
    if(known(h))return;history.replaceState(null,'','#home');
    let b=document.querySelector('.fw-404');if(!b){b=document.createElement('div');b.className='fw-404';b.setAttribute('role','status');document.body.append(b)}
    b.textContent='找不到這一頁，先帶你回首頁。';clearTimeout(tm);tm=setTimeout(()=>b.remove(),6000)};
  addEventListener('hashchange',check);check();
  const TT={'m-l':['珞珞','LuoLuo'],'m-n':['諾琳','Noreen'],crew:['關於伍輪','About us'],fans:['粉絲專區','Fan zone'],wrapped:['年度回顧','Year in review'],wishform:['推薦一款糞作','Suggest a game'],songform:['我想聽這首','Request a song'],
    ask:['匿名提問箱','Anonymous questions'],vote:['每月投票','Monthly vote'],schedule:['週表與實況中心','Schedule and live'],live:['直播卡片','Live cards'],multi:['多視角','Multi-view'],clips:['精華','Clips'],
    museum:['博物館大廳','Museum lobby'],games:['遊戲收藏館','Game gallery'],'games-roll':['糞作輪盤','Game roulette'],'games-done':['遊戲收藏館','Game gallery'],songs:['歌回典藏廳','Karaoke hall'],vinyl:['黑膠收藏間','Vinyl room'],pets:['小夥伴起居室',"Pets' lounge"],petp:['小夥伴起居室',"Pets' lounge"],
    cards:['卡牌收藏櫃','Trading cards'],closet:['穿搭大衣櫃','Wardrobe'],gear:['實況裝備庫','Streaming gear'],books:['萬象藏書閣','Library'],films:['光影放映室','Film room'],fanart:['異想創意館','Fan art'],timeline:['時光標本室','Timeline'],toys:['微奢收藏櫃','Toys'],want:['館長想入手','Wish list'],treasure:['私房藏寶庫','Food finds'],
    spotify:['音樂動態','Music'],kuso:['糞作鑑定所','Kusoge reviews'],thanks:['特別感謝','Special thanks'],projects:['專案與伺服器','Projects'],biz:['合作與委託','Work with us'],mediakit:['Media Kit','Media Kit'],links:['社群連結','Links']};
  const T0=document.title;
  const title=()=>{let h=location.hash.slice(1);if(h.startsWith('pet/'))h='petp';const t=TT[h]||TT[FWG.AL[h]],en=document.documentElement.lang==='en';
    document.title=t?(en?t[1]+' | FIFTH WHEEL':t[0]+'｜FIFTH WHEEL 伍輪'):en?'FIFTH WHEEL':T0};
  addEventListener('hashchange',title);new MutationObserver(title).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});title();
}
