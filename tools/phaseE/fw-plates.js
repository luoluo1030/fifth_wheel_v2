/* fw-plates（2027-01-02）：博物館各館的大名牌按鈕和館名圖示，照卡牌收藏櫃的做法：黃銅名牌＋像素圖示＋名稱＋數量。
   - 各館的程式照舊畫自己的按鈕，這裡只在畫好之後換成名牌的樣子，點擊和篩選都不變。樣式在 fw-plates.css
   - gm-tabs 是大的（分類、分頁），gm-who 是小的（人物）。數字是 gm_icons.webp 的第幾格，館名圖示用 icons16b.webp（和頁尾「去別間逛逛」同一套）
   - 新增分類沒有指定圖示時用 18（木箱） */
{const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],N=n=>n.toLocaleString('en-US');
  const ic=n=>`<i class="gm-i" aria-hidden="true" style="--i:${n}"></i>`,bare=t=>t.replace(/^[^\p{L}\p{N}]+/u,'').replace(/\s+\d+$/,'').trim();   // 去掉表情符號和原本寫在名稱後面的數量
  const put=(b,n,c)=>{if(b.querySelector('.gm-i'))return;const k=b.cloneNode(true),bd=k.querySelector('.kp-n');k.querySelectorAll('small,.kp-n').forEach(x=>x.remove());
    b.innerHTML=`${ic(n)}<span><b>${bare(k.textContent)}</b>${c==null?'':`<small>${c}</small>`}</span>${bd?bd.outerHTML:''}`};
  const bar=(el,big)=>{const n=el.querySelectorAll('a,button').length;el.classList.add(big?'gm-tabs':'gm-who');el.style.setProperty('--n',n);if(big){el.classList.toggle('few',n<4);el.classList.toggle('odd',n%2>0||n===6);el.classList.toggle('two',n%3===2)}};
  /* ---------- 館名 ---------- */
  ['museum',,'songs','vinyl',,'closet','gear','books','films','fanart','timeline','toys','want','pets','treasure','posters'].forEach((h,i)=>$(`#${h} .rm-t`)?.insertAdjacentHTML('afterbegin',`<i class="gm-i r" aria-hidden="true" style="--i:${i}"></i>`));
  $('#keep .rm-t')?.insertAdjacentHTML('afterbegin',ic(33));
  /* ---------- 上方選單：表情符號換成和頁尾「去別間逛逛」同一套的小圖示（menu_icons.webp：前 16 格同 icons16b.webp，第 17 格是失物招領處的木箱） ---------- */
  const menu=(id,L,o)=>L.forEach((h,i)=>{const a=$(`#${id} a[href="#${h}"]`);if(!a)return;const t=[...a.childNodes].find(x=>x.nodeType===3);t.data=bare(t.data)+(t.nextSibling?' ':'');a.insertAdjacentHTML('afterbegin',`<i class="gm-m${o==null?'':' o'}" aria-hidden="true" style="--i:${(o||0)+i}"></i>`)});
  menu('ddm3',['museum','games','songs','vinyl','cards','closet','gear','books','films','fanart','timeline','toys','want','pets','treasure','posters','lost']);
  // 其他四個選單用 menu_more.webp，每一項的圖都不重複；紀念品櫃後面的未讀數字要留著
  menu('ddm5',['fans','keep','ask','vote','wishform','songform','wrapped','store','thanks'],0);menu('ddm2',['schedule','live','multi','clips'],9);menu('ddm4',['crew','projects'],13);menu('ddm',['biz','links'],15);
  // 右上角工具列（手機在選單最上面）：menu_tools.webp 0 參觀設定 1 全站搜尋；2、3 是音效開關，由 fw-front.js 的 sfxSync 畫
  $$('header.nav :is([data-prefs],[data-fwk])').forEach(b=>{b.innerHTML=`<i class="gm-m t" aria-hidden="true" style="--i:${b.dataset.prefs!=null?0:1}"></i>${bare(b.textContent)}`});
  FWK.en({'伍輪編年表':'Fifth Wheel Timeline','美食藏寶櫃':'Food Treasure Cabinet','小夥伴之家':'Pets\' Home','粉絲專區':'Fan zone','連結':'Links'});
  /* ---------- 遊戲收藏館、糞作鑑定所、糞作輪盤、棄坑墓園：數量跟著目前選的遊戲庫換，和書架右上角的數字一致 ---------- */
  const T={'#games':0,'#games-done':1,'#kuso':2,'#games-roll':3,'#games-tomb':4},H={games:8,kuso:9,'games-roll':10,'games-tomb':4},W={0:5,1:6,2:7,l:5,n:6,b:7,a:0};
  for(const h in H){const P=document.getElementById(h);if(!P)continue;const t=P.querySelector('.rm-t'),n=P.querySelector('.ptabs');
    n.before(t);t.insertAdjacentHTML('afterbegin',ic(H[h]));bar(n,1);n.querySelectorAll('a').forEach(a=>put(a,T[a.getAttribute('href')],''))}
  const B=FWG.GC.filter(g=>g.own==='b').length,C={0:FWG.G.length,1:FWG.G2.length,2:B,l:FWG.G.length,n:FWG.G2.length,b:B,a:FWG.GC.length};
  $$('#gwho [data-w],[data-rwho] [data-k]').forEach(b=>{const k=b.dataset.w??b.dataset.k;put(b,W[k],N(C[k])+' 款')});$$('#gwho,[data-rwho]').forEach(x=>bar(x));
  $$('#chips .chip').forEach(c=>{c.textContent=c.textContent.replace(/^[^\p{L}\p{N}]+|\s+[^\p{L}\p{N}\s]+$/gu,'')});   // 篩選按鈕和卡牌頁一樣只留字
  const cnt=()=>{$$('#gco .chip').forEach(c=>{const t=bare(c.textContent);if(t!==c.textContent)c.textContent=t});
    const w=+$('#gwho [aria-pressed=true]').dataset.w,m=$('#gco [aria-pressed=true]')?.dataset.cm||'b',D=w<2?[FWG.G,FWG.G2][w]:FWG.GC.filter(g=>g.own===m);
    const V={'#games':N(D.length)+' 款','#games-done':N(D.filter(FWG.isDone).length)+' 款','#kuso':N(FWkuso.rows.length)+' 份鑑定','#games-roll':N(FWG.GC.filter(g=>!g.h).length)+' 款積灰','#games-tomb':N(window.FWtomb?.list().length||0)+' 款'};
    $$('.ptabs.gm-tabs a').forEach(a=>{const s=a.querySelector('small'),v=V[a.getAttribute('href')];if(s.dataset.v!==v)s.textContent=s.dataset.v=v})};
  cnt();const mo=new MutationObserver(cnt);['#gwho','#gco'].forEach(s=>mo.observe($(s),{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']}));
  /* ---------- 其他展間 ---------- */
  const P3={'':7,l:5,n:6,b:7};
  // 一排按鈕：選擇器、哪個 data-、圖示對照、大小、數量（清單和單位；'' 是全部）
  const set=(q,k,M,big,L,u)=>{const b=$$(q);if(!b.length)return;b.forEach(x=>{const v=x.dataset[k];put(x,M[v]??18,L&&N(v?L.filter(o=>o.k===v).length:L.length)+u)});bar(b[0].parentElement,big)};
  const L=(w,f='list')=>window[w]?.[f]?.()||[];
  set('#toys [data-tf=k]','v',{'':11,blind:12,fig:13,gacha:3},1,L('FWtoys'),' 件');set('#toys [data-tf=who]','v',P3);
  set('#posters [data-pk]','pk',{'':14,game:0,anime:15,movie:16,live:19,illust:17},1,L('FWposters'),' 張');
  set('#fanart [data-ak]','ak',{'':20,fan:21,com:22,gift:12},1,L('FWart'),' 件');set('#fanart [data-aw]','aw',P3);
  set('#timeline [data-tc=k]','v',{'':23,site:24,channel:25,event:27,life:26},1,L('FWtl'),' 個標本');set('#timeline [data-tc=who]','v',P3);
  set('#films [data-ft]','ft',{'':28,anime:15,movie:16,drama:25,variety:19},1,L('FWfilms'),' 部');set('#films [data-fc=who]','v',P3);
  set('#gear [data-gc=who]','v',P3);set('#gear [data-gc=tab]','v',{all:29,pc:24,rack:19});
  // 這兩排每次切換都會重畫，重畫後再換一次
  const re=(el,f)=>{if(!el)return;f();new MutationObserver(f).observe(el,{childList:true})};
  re($('#gear .dk'),()=>set('#gear [data-dk]','dk',P3));
  re($('#keep .kp-tb'),()=>set('#keep [data-kt]','kt',{0:30,1:31,2:32,3:33,4:26},1))}
