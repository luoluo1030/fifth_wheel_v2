/* fw-hifi：黑膠收藏間裡的「我們的聆聽設備」（#vinyl 最下面，2027-01-01）
   - 只放聽唱片用的器材。實況、唱歌、打電動用的音響在實況裝備庫（#gear），兩邊資料分開，不互相讀取（珞珞：使用性質不同）
   - 資料：const HF=[...]：id n(名稱) mdl(品牌型號) cat(分類) who(l/n/b) yr(入手 YYYY 或 YYYY-MM) st(on 使用中／off 退役／save 存錢中，還沒買的預留位) tag(一句話) note img
   - 每個人一層架子，照聲音走的順序排（唱盤→唱頭→唱放→擴大機→喇叭→耳機），中間用一條線接起來；保養工具和其他配件不接線
   - 有照片放照片，沒有照片放線條示意圖。沒有資料時整區不出現；?hfdemo=1 一律用內建示範資料 */
(()=>{
  const box=document.getElementById('hfroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CAT={tt:'唱盤',cart:'唱頭',phono:'唱頭放大器',amp:'擴大機',spk:'喇叭',hp:'耳機',care:'保養工具',other:'其他配件'},CO=Object.keys(CAT),OFF=['care','other'],ST={off:'退役',save:'存錢中'};
  const WT={l:'珞珞在用的',n:'諾琳在用的',b:'兩個人一起用的'},WN={l:'珞珞',n:'諾琳',b:'共用'};
  const ART={
    tt:'<rect x="8" y="46" width="144" height="52" rx="4"/><path d="M8 84h144M24 98v8h14v-8M122 98v8h14v-8"/><ellipse cx="66" cy="46" rx="50" ry="13"/><ellipse cx="66" cy="44" rx="50" ry="13"/><ellipse cx="66" cy="44" rx="34" ry="8.5"/><ellipse class="f" cx="66" cy="44" rx="16" ry="4.5"/><path d="M66 44v-7M132 48V26M125 26h14M132 30 92 40l-10 3"/><circle class="f" cx="136" cy="70" r="6"/><path d="M20 70h34"/>',
    cart:'<path d="M14 30h78l12 8v14H14zM104 40h30M40 52v10h62V52M48 62v26h46l10-14V62"/><path class="f" d="M58 70h26v10H58z"/><path d="m94 88 8 16M88 104h32"/>',
    phono:'<rect x="22" y="44" width="116" height="52" rx="4"/><path d="M34 96v8h14v-8M112 96v8h14v-8"/><circle cx="56" cy="70" r="14"/><path d="M56 70v-12"/><circle class="f" cx="92" cy="70" r="4"/><circle cx="116" cy="70" r="8"/>',
    amp:'<rect x="6" y="34" width="148" height="64" rx="4"/><path d="M20 98v8h16v-8M124 98v8h16v-8M6 84h148"/><circle cx="122" cy="58" r="17"/><path d="M122 58V44"/><rect x="18" y="44" width="34" height="24" rx="2"/><rect x="58" y="44" width="34" height="24" rx="2"/><path d="m35 66 9-16M75 66l6-17"/><circle class="f" cx="22" cy="76" r="3"/><circle cx="40" cy="76" r="3"/><circle cx="58" cy="76" r="3"/>',
    spk:'<rect x="14" y="8" width="58" height="98" rx="3"/><rect x="88" y="8" width="58" height="98" rx="3"/><circle cx="43" cy="30" r="10"/><circle cx="117" cy="30" r="10"/><circle cx="43" cy="72" r="21"/><circle cx="117" cy="72" r="21"/><circle class="f" cx="43" cy="72" r="7"/><circle class="f" cx="117" cy="72" r="7"/><circle class="f" cx="43" cy="30" r="3"/><circle class="f" cx="117" cy="30" r="3"/>',
    hp:'<path d="M38 72V54a42 42 0 0 1 84 0v18M46 72V54a34 34 0 0 1 68 0v18"/><rect x="28" y="62" width="26" height="42" rx="10"/><rect x="106" y="62" width="26" height="42" rx="10"/><path class="f" d="M54 68h7v30h-7zM99 68h7v30h-7z"/>',
    care:'<g transform="translate(0 15)"><rect x="20" y="50" width="120" height="22" rx="8"/><path d="M28 72v18h104V72M40 74v14M52 74v14M64 74v14M76 74v14M88 74v14M100 74v14M112 74v14M122 74v14"/><path class="f" d="M62 36h36v14H62z"/></g>',
    other:'<rect x="30" y="36" width="100" height="68" rx="4"/><path d="M30 56h100M68 36v20h24V36"/>'};
  const art=c=>`<svg class="hf-art" viewBox="0 0 160 108" preserveAspectRatio="xMidYMax meet" aria-hidden="true">${ART[c]}</svg>`;
  const demo=()=>[['l','tt','示範唱盤','轉速很穩，放唱片的人不一定'],['l','cart','示範唱頭',''],['l','amp','示範擴大機','暖機比本人起床快'],['l','spk','示範喇叭','鄰居也聽過整張專輯'],['n','tt','示範唱盤',''],['n','amp','示範擴大機',''],['n','hp','示範耳機','半夜聽唱片靠這副'],['b','care','示範唱片刷','聽之前先刷一圈'],['b','spk','示範預留位','目前的預算只夠左聲道','save']]
    .map(([who,cat,n,tag,st],i)=>({id:'hfd'+i,who,cat,n,mdl:'品牌型號待補',tag,yr:st?'':'2026',st:st||'on',note:i?'':'這裡會放使用心得：為什麼選它、聽起來怎麼樣、搭配哪張唱片最喜歡。'}));
  const ALL=(/[?&]hfdemo=1\b/.test(location.search)?demo():typeof HF!=='undefined'&&Array.isArray(HF)?HF:[]).filter(g=>g&&g.n)
    .map(g=>({...g,cat:CAT[g.cat]?g.cat:'other',who:WT[g.who]?g.who:'b',st:ST[g.st]?g.st:'on'}));
  if(!ALL.length)return;
  const ph=(g,sz)=>g.img?`<img ${window.fwImgA?window.fwImgA(E(g.img),sz):`src="${E(g.img)}"`} alt="" loading="lazy" decoding="async">`:art(g.cat);
  const nm=t=>E(t).replace(/[A-Za-z]+-[A-Za-z]*\d[\w-]*/g,'<span class="nw">$&</span>');  // 型號（AT-LP70XBT）不從連字號斷行
  const item=(g,wire)=>`<li class="${wire?'on ':''}${g.st==='save'?'sv':''}"><button type="button" class="hf-it" data-hf="${E(g.id)}"><span class="hf-ph${g.img?'':' no'}">${ph(g,'240px')}</span>
    <span class="hf-tx"><i>${CAT[g.cat]}</i><b>${nm(g.mdl||g.n)}</b>${ST[g.st]?`<em>${ST[g.st]}</em>`:''}${g.tag?`<span>${E(g.tag)}</span>`:''}</span></button></li>`;
  const shelf=w=>{const L=ALL.filter(g=>g.who===w).sort((a,b)=>CO.indexOf(a.cat)-CO.indexOf(b.cat));if(!L.length)return '';
    const live=g=>!!g&&g.st==='on'&&!OFF.includes(g.cat),rk=g=>live(g)?0:g.st==='on'?1:g.st==='save'?2:3;L.sort((a,b)=>rk(a)-rk(b));  // 配件、存錢中、退役依序排在後面，線才接得起來
    const n=L.length>5?Math.min(5,Math.ceil(L.length/2)):Math.max(4,L.length);  // 超過 5 件分兩排，兩排件數接近
    return `<section class="hf-sh"><h4>${WT[w]}</h4><ul style="--n:${n}">${L.map((g,i)=>item(g,i%n&&live(g)&&live(L[i-1]))).join('')}</ul></section>`};
  box.innerHTML=`<h3 class="rm-s" id="hfh" tabindex="-1">我們的聆聽設備</h3><p class="hf-ld">放唱片時用的器材，照聲音走的順序擺。點一件看使用心得。${ALL.some(g=>g.st==='save')?'<br>夢想是發燒音響，目前只有錢包在發燒。':''}</p>
    <div class="rm-cq"><div class="rm-cab hf-cab"><div class="hf-in">${['l','n','b'].map(shelf).join('')}</div></div></div>
    <dialog class="hf-dlg" id="hfdlg" aria-labelledby="hfdt"><div></div></dialog>`;
  const dlg=box.querySelector('#hfdlg'),view=dlg.firstElementChild;
  const go=document.createElement('p');go.className='hf-go';go.innerHTML='<button class="btn" type="button">看我們的聆聽設備</button>';
  document.getElementById('vroom').before(go);
  go.firstChild.addEventListener('click',()=>{const h=box.querySelector('#hfh');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})});
  const yr=y=>{const m=/^(\d{4})(?:-(\d{2}))?$/.exec(y||'');return m?m[1]+' 年'+(m[2]?` ${+m[2]} 月`:''):''};
  const open=id=>{const g=ALL.find(x=>x.id===id);if(!g)return;
    view.innerHTML=`<div class="hf-big">${g.img?`<img src="${E(window.fwImg?window.fwImg(g.img,'f'):g.img)}" alt="${E(g.n)}" decoding="async">`:art(g.cat)}</div><div><h3 id="hfdt">${nm(g.mdl||g.n)}</h3>
      <dl>${[['名稱',g.mdl&&g.n],['分類',CAT[g.cat]],['使用人',WN[g.who]],['入手',yr(g.yr)],['狀態',ST[g.st]||'使用中']].filter(x=>x[1]).map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>
      ${g.tag?`<p class="hf-q">${E(g.tag)}</p>`:''}${g.note?`<p class="hf-n">${E(g.note)}</p>`:''}</div>`;
    if(!dlg.open)dlg.showModal();window.FW?.sfx?.('slide')};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-hf]');if(b)open(b.dataset.hf);else if(e.target===dlg)dlg.close()});
  window.FWhifi={list:()=>ALL.slice(),open};
})();
