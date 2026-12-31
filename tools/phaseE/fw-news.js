/* 館長公告欄（2026-12-31）：首頁週表下面，最近三則「第一次公開」的內容。
   - 資料 NW 由資料 repo 匯出（export_public.py 的 news()）：每種內容只放最近一天那一批，n＝幾件；沒有新內容就整塊不出現。
   - 「上次來之後新增」：localStorage「fw-nw」記這次和上次來的時間（離開 30 分鐘以上再來才算下一次），第一次來的人不標。
   - 看過的蓋「已閱」。這些只存在觀眾自己的裝置。 */
{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const sec=document.getElementById('nwblk'),arr=n=>{try{const v=Function('return typeof '+n+'!=="undefined"?'+n+':[]')();return Array.isArray(v)?v:[]}catch(e){return []}};
  const H={RV:['糞作鑑定所','kuso',id=>FWkuso.open(id)],SG:['歌回典藏廳','songs',id=>FWsongs.open(id)],HL:['精華','clips',(id,t)=>[...document.querySelectorAll('[data-cl]')].find(x=>(x.getAttribute('aria-label')||'').includes(t))?.click()],
    VN:['黑膠收藏間','vinyl',(id,t)=>[...document.querySelectorAll('#vinyl [data-i][aria-label]')].find(x=>x.getAttribute('aria-label').includes(t))?.click()],
    CD:['卡牌收藏櫃','cards',id=>FWcardsLoad().then(()=>setTimeout(()=>FWcards.open(id),50))],OF:['穿搭大衣櫃','closet',id=>FWcloset.open(id)],BK:['萬象藏書閣','books',id=>FWbooks.open(id)],FM:['光影放映室','films',id=>FWfilms.open(id)],
    FA:['異想創意館','fanart',id=>FWart.open(id)],TS:['微奢收藏櫃','toys',id=>FWtoys.open(id)],PO:['定格海報牆','posters',id=>FWposters.open(id)],WT:['館長想入手','want',id=>FWwant.open(id)],EA:['私房藏寶庫','treasure',id=>FWtreasure.open(id)],GR:['實況裝備庫','gear',id=>FWgear.open(id)],MT:['移動商店','store',id=>FWstore.open(id)],
    TL:['時光標本室','timeline',id=>FWtl.open(id)],PETS:['小夥伴起居室','pets'],PDI:['夥伴日記','pets']};
  const now=Date.now(),demo=/[?&]nwdemo=1\b/.test(location.search);
  const src=demo?[['SG',0],['BK',1],['CD',2]].flatMap(([k,i])=>{const x=(k==='CD'?[{id:'x',n:'示範卡牌'}]:arr(k))[0];return x?[{k,id:x.id,t:x.t||x.n,at:Math.floor(now/1000)-i*864e2*3,n:k==='CD'?12:1}]:[]}):arr('NW');
  const name=x=>x.k==='RV'?FWG.GC.find(g=>String(g.id)===x.id)?.n||'':x.t;
  const L=src.filter(x=>x&&H[x.k]&&name(x)).slice(0,3),key=x=>x.k+x.id+x.at;
  if(sec&&L.length){let s={};try{s=JSON.parse(localStorage.getItem('fw-nw'))||{}}catch(e){}
    if(!s.v||now-s.v>18e5)s={...s,p:s.v||0};s.v=now;s.r=Array.isArray(s.r)?s.r:[];
    const keep=()=>{try{localStorage.setItem('fw-nw',JSON.stringify({v:s.v,p:s.p,r:s.r.slice(-30)}))}catch(e){}};keep();
    addEventListener('pagehide',()=>{s.v=Date.now();keep()});
    const day=at=>new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'}).format(at*1000);
    const url=x=>/^(PETS|PDI)$/.test(x.k)&&(x.k==='PDI'||x.n===1)?'pet/'+encodeURIComponent(x.id.split('|')[0]):H[x.k][1];
    const draw=()=>{sec.querySelector('ul').innerHTML=L.map((x,i)=>{const rd=s.r.includes(key(x)),nw=!rd&&s.p&&x.at*1000>s.p;
      return `<li><a href="#${url(x)}" data-nw="${i}">${nw?'<small class="nw-new">上次來之後新增</small>':''}<small>${H[x.k][0]}</small><b>${E(name(x))}</b><small class="nw-f"><span>${day(x.at)}</span>${x.n>1?`・<span>這天新增 ${+x.n} 件</span>`:''}</small>${rd?'<span class="nw-st">已閱</span>':''}</a></li>`}).join('')};
    draw();sec.hidden=false;document.getElementById('wkblk')?.after(sec);
    sec.addEventListener('click',e=>{const a=e.target.closest('[data-nw]');if(!a)return;const x=L[a.dataset.nw],f=H[x.k][2];if(!s.r.includes(key(x))){s.r.push(key(x));keep()}
      if(e.ctrlKey||e.metaKey||e.shiftKey)return void draw();
      setTimeout(()=>{draw();if(f&&x.n===1&&!demo)try{f(x.id,x.t)}catch(err){}},200)})}
}
