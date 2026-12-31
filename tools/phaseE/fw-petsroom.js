/* 小夥伴起居室（2026-12-25）：會動的客廳。三隻貓依台北時間換位置和動作，圖是 assets/museum/pt_<貓><時段>.webp（橫排 4 格）。
   時段 3 凌晨（03–07）、0 早上（07–15）、1 傍晚（15–19）、2 晚上（19–隔天 03），分界在 fw-room.js 的 FWper。
   爬蟲層架（2026-12-26）：四個家照實際的缸畫（rp_<誰>_home.webp），四隻也跟著時段換位置（rp_<誰><時段>.webp）。
   魚缸（2026-12-26）：一種魚一張卡，缸裡照實際隻數游（fs_<魚>.webp，橫排 4 格），時段不同位置不同。
   新的動物夥伴沒有動畫也沒關係：只有卡片，不會出現在客廳裡。樣式在 fw-petsroom.css */
{const S=1254,ORD=[3,0,1,2];
  // 每個時段：[中心 x, 腳底 y, 格寬, 格高, 一輪秒數, 在做什麼, 影子]，座標是客廳圖（1254×1254）的位置
  const CATS={petmxjsm0fljzk4:['pt_beast',{3:[938,1152,211,116,3.2,'在啃貓草',1],0:[600,588,237,121,1.8,'在窗邊甩尾巴',1],1:[988,726,142,139,4.4,'在壁爐前取暖',1],2:[1030,950,180,140,3.6,'在扶手椅上睡覺']}],
    petmxj7a0abm4x0:['pt_orange',{3:[625,1128,218,159,3.2,'在伸懶腰',1],0:[632,1122,236,123,2.6,'在地毯上翻肚',1],1:[262,1160,219,131,2.4,'在吃飯',1],2:[229,944,244,96,3.8,'在沙發上打呼']}],
    petmxpyr0up7rmf:['pt_doubao',{3:[722,580,138,162,2.4,'趴在窗台看外面'],0:[222,1048,150,104,4,'躲在沙發下偷看'],1:[196,316,175,118,3.4,'在貓跳台上探頭'],2:[640,1124,194,147,1.6,'在玩毛線球',1]}]};
  // 爬蟲：家在層架（1192×1087）的位置 at:[x,y,寬,高]，box 是家的原圖裁掉外框後的 [左,上,寬,高]，下面的座標都是原圖的位置
  // 每個時段：[中心 x, 腳底 y, 放大, 轉幾度, 一輪秒數, 在做什麼, 格寬, 格高, 影子, 左右翻, 只露出這一塊（被洞口擋住的部分不畫）]
  const RP={petmy3ak2cg6vbi:['rp_dragon',{at:[79,132,694,453],box:[11,17,1513,988]},{3:[1235,905,1.35,0,2.8,'盯著隔壁的綠豆椪',303,151,1],0:[430,470,1.4,16,3.6,'在沉木上曬太陽',293,178],1:[925,650,1.3,17,3,'在啃地瓜葉',322,169],2:[640,545,1.35,17,4.2,'趴在沉木上睡覺',315,89]}],
    petmy3b2p21xgby:['rp_agama',{at:[787,90,326,495],box:[15,17,993,1505]},{3:[597,790,1.45,8,2.4,'在往樹上爬',245,214],0:[285,425,1.25,17,2.6,'在做伏地挺身',333,126],1:[300,915,1.25,0,3,'在舔葉子上的水珠',328,103],2:[590,335,1.2,0,5,'倒掛在網子上睡覺',258,214]}],
    petmy39onticbm9:['rp_leo',{at:[79,672,512,336],box:[10,13,1516,997]},{3:[640,790,1.2,0,2.8,'在喝水',317,150,0,1],0:[1300,830,1.15,0,4.4,'躲在岩洞裡睡覺',309,147,0,0,'1060,690 1190,680 1225,676 1290,680 1320,720 1318,815 1330,840 1330,900 1060,900'],1:[1270,632,1.15,0,3.6,'在舔眼睛',307,181],2:[1240,915,1.2,0,3.2,'撲蟋蟀又撲空',340,188,1]}],
    petmy3a4yjqqe1e:['rp_fat',{at:[601,672,512,336],box:[11,17,1516,990]},{3:[655,768,1.15,0,2.8,'在喝水',321,165],0:[725,722,.95,0,4.4,'窩在軟木洞裡睡覺',250,189,0,0,'590,600 610,520 660,478 715,470 770,500 815,550 832,620 830,690 800,735 600,760'],1:[372,705,.85,0,4,'從岩洞探頭看外面',253,202,0,0,'262,665 285,590 330,548 380,536 430,545 458,580 462,668 500,720 240,720'],2:[1060,900,1.3,0,1.6,'在散步',339,136,1]}]};
  // 魚：[圖, 格寬, 格高]；每個時段 [在做什麼, 每一隻 [左, 上, 寬, 往右游多遠, 來回秒數, 圖（同種不同色才寫）, 轉幾度]]，位置都是魚缸圖的百分比
  const FI={red:[336,168],pink:[336,172],dani:[267,122],garr3:[283,119],garr0:[140,212],garr1:[144,212],garr2:[280,81]},FS={
    petmyfishbarb01:['red',{3:['浮在水面等早餐',[[10,30,25,30,15],[56,34,23,-22,19,'pink']]],0:['在沉木旁邊繞圈',[[36,33,25,32,13],[28,40,23,38,17,'pink']]],1:['追著彼此跑',[[8,41,25,58,9],[26,45,23,44,9,'pink']]],2:['停在石頭旁邊睡覺',[[62,59,25,4,24],[6,71,23,4,28,'pink']]]}],
    petmyfishdani01:['dani',{3:['從水草後面探頭',[[7,47,14,10,12],[26,45,13,12,15],[44,48,14,-9,13]]],0:['排隊游過水草上面',[[24,48,15,55,16],[11,50,14,55,16.6],[17,54,14,55,17.2]]],1:['在鵝卵石上找東西吃',[[12,88,15,24,11],[42,86,14,28,14],[72,91,15,-20,12]]],2:['躲在水草裡睡覺',[[9,58,14,2,26],[24,62,13,2,30],[35,55,14,2,28]]]}],
    petmyfishgarr01:['garr',{3:['趴在水草葉子上',[[5,54,15]]],0:['貼在石頭上發呆',[[53,60,11]]],1:['沿著沉木往上爬',[[67,58,11,0,0,'',14]]],2:['趴在鵝卵石上睡覺',[[58,85.5,19]]]}]};
  // 老虎小精靈四個時段姿勢不同，圖名後面加時段；尾巴擺動的秒數
  const GS=[3.6,1.8,6,3];
  const PALL=(Array.isArray(PETS)?PETS:[]).filter(Boolean);for(const id in RP){const v=RP[id][2];CATS[id]=[RP[id][0],Object.fromEntries(ORD.map(t=>[t,[0,0,v[t][6],v[t][7],v[t][4],v[t][5]]]))]}
  for(const id in FS){const[k,v]=FS[id];CATS[id]=['fs_'+k,Object.fromEntries(ORD.map(t=>[t,[0,0,...FI[k]||FI[k+t],k==='garr'?GS[t]:t===2?4:1.6,v[t][0]]]))]}
  const P=PALL.filter(p=>CATS[p.id]&&!RP[p.id]&&!FS[p.id]),rm=document.getElementById('lrrm');
  const hour=()=>FWper();
  let now=hour();const pc=v=>(v/S*100).toFixed(3)+'%';
  const spr=(k,t,s)=>`background-image:url(assets/museum/${k}${/^fs_(?!garr)/.test(k)?'':t}.webp);animation-duration:${s}s`;
  rm.insertAdjacentHTML('beforeend',P.map(p=>`<a class="lr-cat" href="#pet/${encodeURIComponent(p.id)}" data-pet="${p.id}"><i aria-hidden="true"></i><span></span></a>`).join(''));
  rm.querySelectorAll('.lr-cat span').forEach((e,i)=>e.textContent=P[i].name);
  // 爬蟲的卡片移到層架旁邊；層架上每個家一定在，牠在後台公開了才會出現
  const rp=document.getElementById('rprm'),g2=document.getElementById('ptg2'),isR=p=>RP[p.id]||/守宮|蜥|龜|蛇|蛙/.test(p.kd||'');
  for(const p of PALL.filter(isR)){const c=document.querySelector(`#ptg .ptnow[data-pet="${CSS.escape(p.id)}"]`)?.closest('.ptc');if(c)g2.append(c)}
  g2.append(...Object.keys(RP).map(id=>g2.querySelector(`.ptnow[data-pet="${id}"]`)?.closest('.ptc')).filter(Boolean));
  document.getElementById('rpsec').hidden=!g2.children.length;
  rp.insertAdjacentHTML('afterbegin',Object.entries(RP).map(([id,[k,h]])=>{const p=PALL.find(p=>p.id===id),[x,y,w,H]=h.at,T=p?'a':'div';return`<${T} class="rp-t"${p?` href="#pet/${id}" data-pet="${id}"`:''} style="left:${x/11.92}%;top:${y/10.87}%;width:${w/11.92}%;height:${H/10.87}%"><i class="rp-h" style="background-image:url(assets/museum/${k}_home.webp)"></i>${p?'<span class="rp-c"><b><i aria-hidden="true"></i></b></span><em></em>':''}</${T}>`}).join(''));
  rp.querySelectorAll('.rp-t em').forEach(e=>e.textContent=PALL.find(p=>p.id===e.parentNode.dataset.pet).name);
  const rdraw=t=>{rp.dataset.p=t;rp.querySelectorAll('a.rp-t').forEach(a=>{const [k,h,v]=RP[a.dataset.pet],[bx,by,bw,bh]=h.box,[x,y,z,r,s,,w,H,sh,fl,cl]=v[t],m=a.querySelector('b'),X=n=>((n-bx)/bw*100).toFixed(2)+'%',Y=n=>((n-by)/bh*100).toFixed(2)+'%';
    a.dataset.at=k+t;m.className=sh?'sh':'';m.style.cssText=`left:${X(x-w*z/2)};top:${Y(y-H*z)};width:${(w*z/bw*100).toFixed(2)}%;aspect-ratio:${w}/${H};rotate:${r}deg`;m.firstChild.style.cssText=spr(k,t,s)+(fl?';scale:-1 1':'');
    m.parentNode.style.clipPath=cl?`polygon(${cl.split(' ').map(q=>{const[a,b]=q.split(',');return X(+a)+' '+Y(+b)}).join()})`:''})};
  // 魚缸：後台公開了哪幾種，缸裡就有哪幾種
  const tk=document.getElementById('fstk'),g3=document.getElementById('ptg3');
  g3.append(...Object.keys(FS).map(id=>document.querySelector(`#ptg .ptnow[data-pet="${id}"]`)?.closest('.ptc')).filter(Boolean));document.getElementById('fssec').hidden=!g3.children.length;
  g3.querySelectorAll('.ptc').forEach(c=>{const p=PALL.find(p=>p.id===c.querySelector('.ptnow').dataset.pet);if(p.intro){const e=document.createElement('p');e.className='fs-in';e.textContent=p.intro;c.querySelector('.ptb').append(e)}});
  const fdraw=t=>{if(tk.dataset.p==t)return;tk.dataset.p=t;tk.querySelectorAll('.fs-f').forEach(e=>e.remove());
    for(const id in FS){const p=PALL.find(p=>p.id===id);if(!p)continue;FS[id][1][t][1].forEach(([x,y,w,dx,s,c,r],i)=>{const g=FS[id][0]==='garr',k=c||FS[id][0]+(g?t:''),[fw,fh]=FI[k],a=document.createElement('a');a.className='fs-f'+(dx<0?' rv':'');a.href='#pet/'+id;a.dataset.pet=id;if(i)a.tabIndex=-1;a.setAttribute('aria-label',p.name);
      a.style.cssText=`left:${x}%;top:${y}%;rotate:${r||0}deg;width:${w}%;aspect-ratio:${fw}/${fh}`+(dx?`;--dx:${dx}cqw;animation:fsgo ${s}s linear ${-s*i*.31}s infinite`:'');a.innerHTML=`<i style="${spr('fs_'+k.replace(/\d/,''),t,g?GS[t]:t===2?4:k==='dani'?1:1.6)}"></i>`;tk.append(a)})}};
  const draw=(t=now)=>{rm.dataset.p=t;rdraw(t);fdraw(t);
    rm.querySelectorAll('.lr-cat').forEach(a=>{const [k,v]=CATS[a.dataset.pet],[x,y,w0,h0,s,,sh]=v[t],z=/beast2|doubao[01]/.test(k+t)?1:1.14,w=w0*z,h=h0*z;a.style.cssText=`left:${pc(x-w/2)};top:${pc(y-h)};width:${pc(w)};aspect-ratio:${w}/${h}`;
      a.firstChild.style.cssText=spr(k,t,s);a.classList.toggle('sh',!!sh);a.dataset.at=k+t});
    document.querySelectorAll('.ptnow').forEach(e=>{const c=CATS[e.dataset.pet],here=e.closest('#pets');e.hidden=!c;if(!c)return;
      const v=c[1][t],q=RP[e.dataset.pet]?.68:FS[e.dataset.pet]?.6:1;e.innerHTML=(here?'':`<i class="lr-spr" aria-hidden="true" style="width:${v[2]*q}px;height:${v[3]*q}px;${spr(c[0],t,v[4])}"></i>`)+`<b>現在</b><span>${v[5]}</span>`})};
  // 滑過卡片時，客廳裡的那隻也亮起來；反過來也一樣
  const on=(id,v)=>document.querySelectorAll('#pets [data-pet]').forEach(e=>{const x=e.closest('.ptc,.lr-cat,.rp-t,.fs-f');if(x)x.classList.toggle('hi',v&&e.dataset.pet===id)});
  const pet=e=>{const c=e.target.closest?.('.ptc,.lr-cat,.rp-t,.fs-f');return c&&(c.dataset.pet||c.querySelector('.ptnow')?.dataset.pet)};
  const sec=document.getElementById('pets');for(const[n,v]of[['pointerover',1],['pointerout',0],['focusin',1],['focusout',0]])sec.addEventListener(n,e=>{const id=pet(e);if(id)on(id,!!v)});
  /* 今天誰來迎接你（2026-12-31）：每天第一次打開首頁，貓和爬蟲裡隨機一位從左下角探頭，點了進牠的頁面。
     用的是起居室這個時段的動作；同一天重新整理不再出現。?hello=1 可以強制看，?hello=<寵物 id> 指定哪一隻 */
  (()=>{const K='fw-hello',day=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()),force=new URLSearchParams(location.search).get('hello');
    const C=PALL.filter(p=>CATS[p.id]&&!FS[p.id]&&!p.rip);if(!C.length||document.documentElement.classList.contains('fw-obs')||new URLSearchParams(location.search).has('obs'))return;
    const show=()=>{if(!/^#?(home)?$/.test(location.hash))return;removeEventListener('hashchange',show);
      try{if(!force&&localStorage.getItem(K)===day)return;localStorage.setItem(K,day)}catch(e){if(!force)return}
      const p=C.find(p=>p.id===force)||C[Math.floor(Math.random()*C.length)],t=hour(),v=CATS[p.id][1][t],z=Math.min(1,150/v[2],130/v[3]);
      const d=document.createElement('aside');d.className='fw-hello';d.setAttribute('aria-label','今天來迎接你的小夥伴');
      d.innerHTML=`<a href="#pet/${encodeURIComponent(p.id)}"><span class="fh-say"><b data-noi18n></b><small></small></span><i aria-hidden="true" style="width:${v[2]*z}px;height:${v[3]*z}px;${spr(CATS[p.id][0],t,v[4])}"></i></a><button type="button" aria-label="讓牠回去休息">✕</button>`;
      d.querySelector('b').textContent=p.name;d.querySelector('small').textContent=v[5]+'，被你發現了';
      const bye=()=>{d.classList.remove('on');setTimeout(()=>d.remove(),700)};d.querySelector('button').addEventListener('click',bye);
      document.body.append(d);setTimeout(()=>d.classList.add('on'),60);addEventListener('hashchange',bye,{once:true});
      let left=14000,at=0,tm=0;const go=()=>{at=Date.now();tm=setTimeout(bye,left)},hold=()=>{clearTimeout(tm);left=Math.max(3000,left-(Date.now()-at))};
      d.addEventListener('pointerenter',hold);d.addEventListener('pointerleave',go);d.addEventListener('focusin',hold);d.addEventListener('focusout',go);go()};
    addEventListener('hashchange',show);setTimeout(show,1200)})();
  window.FWpetnow=draw;draw();setInterval(()=>{const n=hour();if(n!==now){now=n;draw()}},60000);
}
