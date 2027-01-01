/* fw-guild（2026-12-26）：合作與委託（#biz）、社群連結（#links）、Media Kit（#mediakit）改成冒險公會。
   - 不改原本的內容和 id，只把節點搬進場景：合作類型＝布告欄上的委託書、追蹤數＝左邊畫框、信箱＝右邊畫框、流程＝地板上的銘牌
   - 配色融合博物館（石牆、胡桃木）和音樂電車（墨綠烤漆、黃銅、皮革紅）；櫃台後面是珞珞和諾琳（assets/guild/luo.webp、nor.webp，8 格動作橫排，見 P）；點委託書、道具、複製信箱或兩人，會換動作和台詞
   - 要在 fw-fold、fw-mkit 之後執行（四個折疊區和 Media Kit 按鈕由它們產生） */
(()=>{
  const biz=document.getElementById('biz'),old=biz?.querySelector('.wrap.biz');if(!old)return;
  const $=s=>biz.querySelector(s),mk=(t,c,h)=>{const e=document.createElement(t);e.className=c;if(h)e.innerHTML=h;return e};
  const put=(b,...n)=>{b.append(...n.filter(Boolean));return b};
  // 動作格：平常、眨眼、招呼（諾琳是動耳朵）、說明、說明閉嘴、遞委託書（諾琳是寫字）、想一想（諾琳是蓋章）、道謝（諾琳是完成）
  const P={idle:0,blink:1,hi:2,talk:3,shut:4,act:5,alt:6,done:7};
  const SAY={hi:[['歡迎光臨！想委託哪一種，點布告欄上的委託書。','hi'],['預算和檔期寫清楚，回信就快。','talk']],
    q0:[['遊戲業配：我會真的玩給大家看，越怪的遊戲我越認真。','act'],['先跟我說遊戲名稱和希望的月份。','alt']],
    q1:[['產品業配：可以開箱，也可以在直播裡自然帶到。','act'],['必提資訊列給我們，台詞我們自己講。','act']],
    q2:[['聯動：多人合作、對戰都可以，人多比較熱鬧。','act'],['我唱歌、玩遊戲都行。時間要先約。','talk']],
    letter:[['不知道怎麼寫？勾一勾，信我們幫你寫好。','act'],['寫好記得寄出，不要只存著。','act']],
    book:[['大家常問的都在這本。','talk'],['費用、授權、檔期，先翻這本再問我。','talk']],
    chest:[['自己做的遊戲也歡迎丟過來！','hi'],['序號先不要寫，我們回信再說。','talk']],
    crate:[['Logo、頭像、色碼都在箱子裡。','act'],['拿去用可以，不要改顏色。','alt']],
    mail:[['信箱給你了，等你的信！','done'],['收到信，三個工作天內回。','alt']]};
  const CTA={q0:1,q1:1,q2:1};
  const gd=mk('div','gd'),low=mk('div','gd-low');
  const sign=put(mk('div','gd-sign'),$('h2'));
  const board=put(mk('div','gd-board'),$('.types'));
  const n=board.querySelectorAll('.types>div').length;
  board.append(mk('div','gd-qs',[...board.querySelectorAll('.types>div')].map((d,i)=>`<button type="button" data-say="q${Math.min(i,2)}" aria-label="${d.querySelector('b')?.textContent.replace(/["<&]/g,'')||''}"></button>`).join('')));
  board.style.setProperty('--n',n||3);
  const who=(h,m)=>put(mk('div','gd-who'),$(h)?.previousElementSibling,$(h),m);
  const data=put(mk('div','gd-fr gd-data'),mk('h3','gd-sr','各平台追蹤數'),$('#mkall'),who('#mk'),who('#mk2'));
  const en=$('a[hreflang="en"]')?.parentElement;
  const win=put(mk('div','gd-fr gd-win'),mk('h3','','委託窗口'),$('.mail'),mk('button','btn gd-w','自動寫委託信'),en,mk('p','gd-no','不接活動出席'));
  win.querySelector('.gd-w').type='button';win.querySelector('.gd-w').dataset.open='letter';
  const lede=$('.lede');
  const desk=mk('div','gd-desk',`<img class="bk" loading="lazy" src="assets/guild/desk.webp" alt="" width="1471" height="863">
    <button class="gd-ch luo" type="button" data-who="0" aria-label="跟珞珞說話"><i></i></button><button class="gd-ch nor" type="button" data-who="1" aria-label="跟諾琳說話"><i></i></button>
    <img class="ft" loading="lazy" src="assets/guild/deskf.webp" alt="" width="1471" height="863">
    <a class="gd-mk" href="#mediakit"><b>完整 Media Kit</b><span>翻開公會名冊，可存成 PDF</span></a>`);
  $('.fw-mkgo')?.remove();
  const bub=(c,nm,t)=>{const b=mk('div','gd-bub '+c,`<b>${nm}</b><p></p>`);b.setAttribute('aria-live','polite');if(t)b.querySelector('p').replaceWith(t);else b.querySelector('p').textContent='來信附上預算和希望檔期，三個工作天內回覆。';return b};
  const bl=bub('l','珞珞',lede),bn=bub('n','諾琳');bl.append(mk('p','say'));bl.lastChild.hidden=true;
  const T=[['letter','詢問信產生器',0],['book','合作常見問題',1],['chest','獨立遊戲投遞',2],['crate','媒體素材包',3]];
  const tools=c=>mk('div','gd-tools '+c,(c==='tl'?T.slice(0,2):T.slice(2)).map(([k,t])=>`<button type="button" data-open="${k}"><img loading="lazy" src="assets/guild/${k}.webp" alt=""><span>${t}</span></button>`).join(''));
  const steps=$('ol.steps'),apply=$('.apply'),mkd=$('#mkd'),folds=$('#fw5biz');
  put(gd,board,sign,data,win,bl,bn,desk,tools('tl'),tools('tr'),mk('h3','gd-sr','合作流程'),steps);
  const lw=put(mk('div','wrap gd-lw'),apply,folds);folds.classList.remove('wrap');if(mkd)lw.append(mkd);low.append(lw);
  old.remove();const gw=put(mk('div','gdw'),gd);biz.prepend(gw,low);biz.classList.add('guild');

  /* ---- 人物：平常會眨眼，互動時換動作和台詞，幾秒後慢慢換回平常 ---- */
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  const C=[...desk.querySelectorAll('.gd-ch')].map((b,i)=>({b,i,busy:0,t:[]}));
  const base=C.map(c=>c.b.querySelector('i'));
  // 換格用疊化：新的一格疊在上面淡入，再換掉底下那格
  const pose=(c,f)=>{if(c.f===f)return;c.f=f;const a=base[c.i],n=a.cloneNode();n.style.setProperty('--f',f);
    if(calm.matches||f===P.blink||c.last===P.blink){a.style.setProperty('--f',f)}else{n.className='in';c.b.append(n);setTimeout(()=>{a.style.setProperty('--f',f);n.remove()},220)}c.last=f};
  const stop=c=>{c.t.forEach(clearTimeout);c.t=[]};
  const act=(c,p)=>{stop(c);c.busy=1;pose(c,P[p]);
    if(p==='talk'&&!calm.matches)for(let k=1;k<8;k++)c.t.push(setTimeout(()=>{base[c.i].style.setProperty('--f',k%2?P.shut:P.talk);c.f=c.last=k%2?P.shut:P.talk},300+k*200));
    c.t.push(setTimeout(()=>{c.busy=0;pose(c,P.idle)},4200))};
  const ps=bl.querySelector('.say'),pn=bn.querySelector('p');
  const say=k=>{const s=SAY[k];if(!s)return;lede.hidden=true;ps.hidden=false;ps.textContent=s[0][0];pn.textContent=s[1][0];
    bl.querySelector('.go')?.remove();if(CTA[k]){const g=mk('button','btn go','寫委託信');g.type='button';g.dataset.open='letter';bl.append(g)}
    act(C[0],s[0][1]);act(C[1],s[1][1])};
  const blink=c=>{setTimeout(()=>{if(!c.busy&&biz.classList.contains('on')&&!document.hidden&&!calm.matches){base[c.i].style.setProperty('--f',c.i&&Math.random()<.3?P.hi:P.blink);setTimeout(()=>{if(!c.busy)base[c.i].style.setProperty('--f',P.idle)},150)}blink(c)},2600+Math.random()*3200)};C.forEach(blink);
  const F=['fw5q','fw5faq','fw5indie'],fold=k=>{const i=T.findIndex(t=>t[0]===k);return i<3?document.getElementById(F[i])?.closest('.fwfold'):biz.querySelector('.kit')?.closest('.fwfold')};
  T.forEach(([k])=>{const s=fold(k)?.querySelector('summary');if(s)s.style.setProperty('--ic',`url(${new URL('assets/guild/'+k+'.webp',document.baseURI)})`)});
  let li=0;const KS=['hi','q0','letter','book','q2','chest'];
  biz.addEventListener('click',e=>{const o=e.target.closest('[data-open]'),q=e.target.closest('[data-say]');
    if(o){say(o.dataset.open);const d=fold(o.dataset.open);if(d){d.open=true;d.scrollIntoView({behavior:calm.matches?'auto':'smooth',block:'start'});d.querySelector('summary').focus({preventScroll:true})}}
    else if(q)say(q.dataset.say);
    else if(e.target.closest('.gd-ch'))say(KS[li++%KS.length]);
    else if(e.target.closest('#cpm,#cptpl'))say('mail')});

  /* ---- 社群連結：三座傳送門 ---- */
  // 一道門：後面是一直轉的漩渦和閃爍的星星，前面是挖空門洞的石門
  // 石門和漩渦都到了才換上會動的門（.ok）；在那之前先看到內嵌在樣式裡的小張模糊圖，不會空白，也不會只剩方形漩渦。快捲到時就優先下載石門
  const near='IntersectionObserver' in window&&new IntersectionObserver(L=>L.forEach(({target:i,isIntersecting:on})=>{if(on){near.unobserve(i);i.fetchPriority='high';i.loading='eager'}}),{rootMargin:'1600px 0px'});
  const door=(c,n)=>{const g=mk('div','gt-g gt-'+c),v=mk('div','gt-v');v.append(mk('i','gt-w'),mk('i','gt-w gt-2'));
    // 左、上（%）、大小（門寬的 %）、第幾種圖案、延遲秒數
    [[26,16,30,0,0],[74,24,22,1,1.7],[80,62,26,0,3.1],[20,74,28,1,2.3],[60,86,20,0,4.2],[36,42,16,1,3.7],[50,55,90,3,1.2]].forEach(([x,y,w,k,t])=>{const s=mk('i','gt-s');s.style.cssText=`left:${x}%;top:${y}%;width:${w}%;--k:${k};animation-delay:${-t-n*1.3}s`;v.append(s)});
    const im=mk('img','');sw=new Image();
    // fw-imx＝石門載不到、換成「暫時維修中」；漩渦載不到就一直用模糊圖
    const see=()=>{const bad=im.classList.contains('fw-imx');g.classList.toggle('bad',bad);g.classList.toggle('ok',!bad&&im.complete&&im.naturalWidth>0&&!!sw.done)};
    sw.onload=()=>{sw.done=1;see()};sw.src=`assets/guild/swirl_${c}.webp`;im.addEventListener('load',see);
    g.append(v,Object.assign(im,{loading:'lazy',width:407,height:465,src:`assets/guild/portal_${c}.webp`,alt:''}));if(near)near.observe(im);g.setAttribute('aria-hidden','true');return g};
  // 由左到右：珞珞（金）、伍輪（藍）、諾琳（紅）；頁面原本的順序是伍輪、珞珞、諾琳
  const lk=document.querySelector('#links .wrap');if(lk){const g=mk('div','gt'),hs=[...lk.querySelectorAll('h3.llh')];if(hs.length>1)hs.splice(0,2,hs[1],hs[0]);hs.forEach((h,i)=>{const l=h.nextElementSibling;if(!l?.matches('.ll'))return;
    const d=mk('div','gt-d');d.append(h,door(['y','b','r'][i%3],i),l);g.append(d)});lk.append(g);document.getElementById('links').classList.add('guild')}
})();
