/* fw-binders：卡牌收藏櫃的「📒 卡冊」分頁（2026-12-21）
   - 資料：資料 repo 的 binders 集合 → 匯出成 const CB=[...]（放在 const CD 前面，fw-cards.js 才看得到要不要加這個分頁）
     欄位：id n(冊名) br(品牌型號) c(書背顏色) sp(書背照) cv(封面照) pk(每頁格數 4/9/12) pg(頁數) who story
           sl {"頁-格": 卡片 id}（頁從 1 起、格從 0 起；只會有已公開的卡）
   - 版面：左邊卡冊清單，右邊書櫃裡並排的卡冊書背；點清單（或書背），那本卡冊會從書櫃抽出來，
     下面出現封面和介紹，按「📖 翻開」打開卡冊：電腦一次兩頁、手機一次一頁，卡袋裡的卡點一下用卡牌檢視窗看（反光、翻面）
   - 卡冊沒有照片時用顏色＋冊名畫書背和封面（伍輪自己的樣式）
   - fw-cards.js 切到這個分頁時呼叫 FWbinders.show(容器) */
(()=>{
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('cards/')?GHV+p:p;
  const RM=matchMedia('(prefers-reduced-motion:reduce)'),WIDE=matchMedia('(min-width:880px)');
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
  const COLS={4:2,9:3,12:4};
  const HEX=/^#[0-9a-f]{6}$/i,PAL=['#7a3b2e','#2f4f6f','#3f6b4a','#6a4a7a','#8a6a2a','#22303a'];
  const SL=/^(\d+)-(\d+)$/;
  let B=null,cardsById=null;
  // 資料：真的卡冊，或 ?mock=true／?cdemo=1 時用示範卡排出兩本示範卡冊
  const load=()=>{if(B)return B;
    const L=window.FWcards?.list?.()||[];cardsById=new Map(L.map(c=>[c.id,c]));
    let src=(typeof CB!=='undefined'&&Array.isArray(CB))?CB:[];
    if(!src.length&&/[?&](mock=true|cdemo=1)\b/.test(location.search)){const ids=L.filter(c=>c.kind==='raw'||c.kind==='promo').map(c=>c.id);
      const sl=(a)=>Object.fromEntries(a.map((id,i)=>[`${1+Math.floor(i/9)}-${i%9}`,id]));
      src=[{id:'cb1',n:'示範卡冊・閃卡本',br:'9 格卡冊（示範）',c:'#7a3b2e',pk:9,pg:6,who:'l',story:'示範用的卡冊：點卡袋裡的卡可以拿出來看。',sl:sl(ids.concat(ids))},
        {id:'cb2',n:'示範卡冊・特典',c:'#2f4f6f',pk:4,pg:4,who:'n',sl:Object.fromEntries(ids.slice(0,3).map((id,i)=>['1-'+i,id]))},
        {id:'cb3',n:'示範卡冊・空的',c:'#3f6b4a',pk:12,pg:4,who:'b',sl:{}}]}
    B=src.filter(b=>b&&b.n).map((b,i)=>{const pk=COLS[b.pk]?+b.pk:9,pg=Number.isSafeInteger(+b.pg)&&+b.pg>=1?Math.min(+b.pg,200):10;
      const sl={};for(const [k,v] of Object.entries(b.sl||{})){const m=SL.exec(k);if(m&&+m[1]>=1&&+m[1]<=pg&&+m[2]<pk&&cardsById.has(v))sl[`${+m[1]}-${+m[2]}`]=v}
      return {...b,pk,pg,sl,c:HEX.test(b.c||'')?b.c:PAL[i%PAL.length],sp:fx(b.sp),cv:fx(b.cv)}});
    // 假資料頁（?mock=true／?cdemo=1）：還沒放卡的卡冊先排滿 4 頁示範卡，方便看翻頁效果（不影響真的網站）
    if(/[?&](mock=true|cdemo=1)\b/.test(location.search)){const ids=L.filter(c=>(c.kind==='raw'||c.kind==='promo')&&c.f).map(c=>c.id);
      if(ids.length)B.forEach((b,j)=>{if(Object.keys(b.sl).length)return;const n=Math.min(4,b.pg)*b.pk;
        for(let k=0;k<n;k++)b.sl[`${1+Math.floor(k/b.pk)}-${k%b.pk}`]=ids[(k+j*n)%ids.length]})}
    return B};
  const nIn=b=>Object.keys(b.sl).length;
  // 卡冊裡的卡照頁、格排好：[["頁-格", 卡片 id], ...]
  const order=b=>Object.entries(b.sl).map(([k,v])=>{const m=SL.exec(k);return [(+m[1])*1000+(+m[2]),k,v]}).sort((a,b)=>a[0]-b[0]).map(x=>[x[1],x[2]]);
  // 書背：有照片用照片，沒有就畫顏色＋直書冊名
  const spine=b=>b.sp?`<img src="${E(b.sp)}" alt="" decoding="async">`
    :`<span class="cbsp-band"></span><span class="cbsp-lab" aria-hidden="true">${[...String(b.n)].slice(0,14).map(ch=>ch.trim()?`<i>${E(ch)}</i>`:'<i class="sp"></i>').join('')}</span><span class="cbsp-band b2"></span><span class="cbsp-ring"></span>`;
  const cover=b=>b.cv?`<img ${IMGA(E(b.cv),'420px')} alt="${E(b.n)} 封面" decoding="async">`
    :`<div class="cbcv-art"><span class="cbcv-emb">FIFTH WHEEL</span><b>${E(b.n)}</b>${b.br?`<small>${E(b.br)}</small>`:''}<i></i></div>`;

  let root=null,sel=0;
  function show(host){
    const L=load();
    if(root){root.hidden=false;return}
    root=document.createElement('div');root.className='cbroom';host.appendChild(root);
    if(!L.length){root.innerHTML='<p class="small cbempty">卡冊整理中，卡冊書櫃很快就會擺上第一本！</p>';return}
    root.innerHTML=`<div class="cbwrap">
      <nav class="cblist" aria-label="卡冊清單"><h4>📒 卡冊清單 <small>${L.length} 本</small></h4><p class="cbhint">點一下抽出，雙擊翻開</p><div class="cblis">${L.map((b,i)=>`<button type="button" class="cbli" data-b="${i}" aria-pressed="false"><i style="background:${E(b.c)}"></i><span><b>${E(b.n)}</b><small>${nIn(b)} 張${b.who?'・'+E(WN[b.who]||''):''}</small></span></button>`).join('')}</div></nav>
      <div class="cbcase"><div class="cbshelf" role="group" aria-label="書櫃中並排的卡冊"><div class="cbrow">${L.map((b,i)=>`<button type="button" class="cbbook${b.sp?' ph':''}" data-b="${i}" style="--c:${E(b.c)}" aria-label="${E(b.n)}，${nIn(b)} 張卡">${spine(b)}</button>`).join('')}</div></div></div></div>
      <dialog class="cbdlg" aria-label="翻開的卡冊"><div class="cbopen"></div></dialog>`;
    // 點一下抽出；雙擊（或再點一下已抽出的那本）就抽出後翻開
    root.addEventListener('click',e=>{const t=e.target.closest('[data-b]');if(!t)return;const i=+t.dataset.b;
      if(i===sel&&root.querySelector('.cbbook.out'))openBinder(i);else pick(i,true)});
    const dlg=root.querySelector('.cbdlg');
    dlg.addEventListener('click',e=>{if(e.target===dlg){dlg.close();return}const k=e.target.closest('[data-cbk]')?.dataset.cbk;
      if(k==='prev')turn(-1);else if(k==='next')turn(1);else if(k==='x')dlg.close();
      const s=e.target.closest('[data-cbs]')?.dataset.cbs;
      if(s==='back'||e.target.classList.contains('cbshow')){putBack();return}
      if(s==='prev'||s==='next'){showStep(s==='next'?1:-1);return}
      if(s==='zoom'&&cur){const O=order(L[sel]);window.FWcards?.openIn?.(O.map(x=>x[1]),cur.id,O.findIndex(x=>x[0]===cur.k));return}
      const p=e.target.closest('.cbpk[data-id]');if(p)pullOut(p)});
    dlg.addEventListener('keydown',e=>{const f=cur?showStep:turn;if(e.key==='ArrowRight'){f(1);e.preventDefault()}else if(e.key==='ArrowLeft'){f(-1);e.preventDefault()}});
    // Esc：先把拿出來的卡放回去，再按一次才闔上卡冊
    dlg.addEventListener('cancel',e=>{if(cur){e.preventDefault();putBack()}});
    dlg.addEventListener('close',()=>{cur=null;if(flip){cancelAnimationFrame(flip.raf);flip=null}busy=false;dlg.querySelector('.cbopen').innerHTML='';dlg.querySelector('.cbshow')?.remove()});
    // 展示卡片時左右滑換卡
    let sx=null;dlg.addEventListener('touchstart',e=>{sx=cur&&e.touches.length===1?e.touches[0].clientX:null},{passive:true});
    dlg.addEventListener('touchend',e=>{if(sx==null||!cur)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>50)showStep(dx<0?1:-1)},{passive:true});
    // 拖曳翻頁：抓住頁面往左拉翻下一頁、往右拉翻上一頁，頁面跟著手指繞書脊轉；
    // 放開時翻過一半或甩得夠快就翻過去，不然彈回原位
    let dg=null,noClick=0;
    dlg.addEventListener('pointerdown',e=>{if(cur||busy||flip||e.button!==0)return;const bk=e.target.closest('.cbbk');if(!bk)return;
      dg={x:e.clientX,y:e.clientY,id:e.pointerId,on:false,lx:e.clientX,lt:performance.now(),vx:0,bk}});
    dlg.addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id)return;const dx=e.clientX-dg.x,dy=e.clientY-dg.y;
      if(!dg.on){if(Math.abs(dx)<8)return;if(Math.abs(dy)>Math.abs(dx)){dg=null;return}
        const f=startTurn(dx<0?1:-1);if(!f){dg=null;return}
        const r=dg.bk.getBoundingClientRect(),two=per()===2,spine=two?r.left+r.width/2:r.left,w=two?r.width/2:r.width;
        dg.on=true;dg.g=Math.max(w*.35,Math.min(w,Math.abs(dg.x-spine)));dg.w=w;try{dg.bk.setPointerCapture(e.pointerId)}catch(_){} }
      const now=performance.now();if(now>dg.lt){dg.vx=dg.vx*.6+.4*(e.clientX-dg.lx)/(now-dg.lt)}dg.lx=e.clientX;dg.lt=now;
      let p;if(flip.single&&flip.d<0)p=dx/(dg.w*1.1);
      else{const c=(dg.g-Math.abs(dx)*(Math.sign(dx)===-flip.d?1:-1))/dg.g;p=Math.acos(Math.max(-1,Math.min(1,c)))/Math.PI}
      setP(Math.max(0,Math.min(1,p)));e.preventDefault()});
    const up=e=>{if(!dg||e.pointerId!==dg.id)return;const d=dg;dg=null;if(!d.on||!flip)return;noClick=performance.now()+350;
      const v=d.vx*-flip.d,ok=e.type!=='pointercancel'&&v>-.45&&(v>.45||flip.p>.5);
      run(ok?1:0,180+420*Math.abs((ok?1:0)-flip.p),'out')};
    dlg.addEventListener('pointerup',up);dlg.addEventListener('pointercancel',up);
    dlg.addEventListener('click',e=>{if(performance.now()<noClick){e.stopPropagation();e.preventDefault()}},true);
    WIDE.addEventListener?.('change',()=>{if(dlg.open&&!flip)draw()});
    }

  // 從書櫃抽出一本：清單和書背同步標示
  let pickedAt=0;
  function pick(i,user){sel=i;pickedAt=performance.now();
    root.querySelectorAll('.cbli').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.b===i));
    root.querySelectorAll('.cbbook').forEach(x=>{x.classList.toggle('out',+x.dataset.b===i);x.setAttribute('aria-pressed',+x.dataset.b===i)});
    const bk=root.querySelector(`.cbbook[data-b="${i}"]`);if(user&&bk)bk.scrollIntoView({block:'nearest',inline:'center',behavior:RM.matches?'auto':'smooth'});
    if(user)window.FW?.sfx?.('tick')}

  // ---------- 翻開的卡冊 ----------
  let page=1;
  const per=()=>WIDE.matches?2:1;
  const lastPage=b=>{let m=0;for(const k in b.sl)m=Math.max(m,+SL.exec(k)[1]);return Math.max(1,Math.min(b.pg,m||1))};
  let busy=false,flip=null;
  const showDlg=dlg=>{try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}};
  // 先把要出現的圖解碼好（最多等 ms 毫秒），動畫中才不會邊跑邊載圖卡頓
  const predecode=(html,ms)=>{const t=document.createElement('template');t.innerHTML=html;
    const ps=[...t.content.querySelectorAll('img')].map(o=>{const im=new Image();const ss=o.getAttribute('srcset'),sz=o.getAttribute('sizes');if(sz)im.sizes=sz;if(ss)im.srcset=ss;im.src=o.getAttribute('src');return im.decode?im.decode().catch(()=>{}):null});
    return Promise.race([Promise.all(ps),new Promise(r=>setTimeout(r,ms))])};
  // 書從書櫃抽出 → 轉正飛到眼前（只動 transform，順）→ 落在封面的位置，同一個動作接著把封面繞書脊翻開
  function openBinder(i){if(busy)return;const b=load()[i],dlg=root.querySelector('.cbdlg');if(!b||dlg.open)return;
    if(sel!==i||!root.querySelector('.cbbook.out'))pick(i,true);
    sel=i;page=1;const bk=root.querySelector(`.cbbook[data-b="${i}"]`);
    if(RM.matches||!bk||!bk.animate){showDlg(dlg);draw();window.FW?.sfx?.('slide');return}
    busy=true;const n=per();
    Promise.all([predecode(cover(b)+[1,2].slice(0,n).map(p=>pageHTML(b,p)).join(''),700),new Promise(r=>setTimeout(r,Math.max(0,380-(performance.now()-pickedAt))))]).then(()=>{
      if(!busy)return;
      const r0=bk.getBoundingClientRect();
      showDlg(dlg);try{dlg.animate({opacity:[0,1]},{duration:300,pseudoElement:'::backdrop'})}catch(e){}
      draw();const box=dlg.querySelector('.cbopen'),f=startOpen(),r1=f.el.getBoundingClientRect();
      box.style.visibility='hidden';box.classList.remove('land');
      const fly=document.createElement('div');fly.className='cbfly'+(n===2?' half':'');fly.style.setProperty('--c',b.c);fly.innerHTML=cover(b);
      Object.assign(fly.style,{left:r1.left+'px',top:r1.top+'px',width:r1.width+'px',height:r1.height+'px'});
      dlg.appendChild(fly);window.FW?.sfx?.('slide');
      const s0=r0.height/r1.height,tx=r0.left-r1.left,ty=r0.top-r1.top-r1.height/2+s0*r1.height/2;
      const T=(x,y,sc,ry)=>`translate(${x}px,${y}px) perspective(1600px) scale(${sc}) rotateY(${ry}deg)`;
      const a=fly.animate([
        {transform:T(tx,ty,s0,84),boxShadow:'0 10px 20px rgba(0,0,0,.5)'},
        {transform:T(tx,ty-46,s0,80),boxShadow:'0 18px 30px rgba(0,0,0,.55)',offset:.22},
        {transform:T(0,0,1,0),boxShadow:'0 0 0 rgba(0,0,0,0)'}],{duration:760,easing:'cubic-bezier(.4,.05,.2,1)',fill:'forwards'});
      a.onfinish=a.oncancel=()=>{if(!flip){fly.remove();busy=false;return}
        box.style.visibility='';box.classList.add('land');fly.remove();
        run(1,950,'io',()=>{busy=false})}})}
  function turn(d){if(flip||busy)return;const f=startTurn(d);if(!f)return;if(RM.matches){end(true);return}run(1,640,'io')}

  // ---------- 翻頁：一片「頁」繞書脊轉，正面、背面各放一頁的複製 ----------
  const box4=el=>({x:el.offsetLeft,y:el.offsetTop,w:el.offsetWidth,h:el.offsetHeight});
  const putAt=(html,r,dx,cols)=>html.replace('<section class="cbpg',`<section style="--cols:${cols};position:absolute;margin:0;left:${r.x-dx}px;top:${r.y}px;width:${r.w}px;height:${r.h}px" class="cbpg`);
  const pagesOf=bk=>[...bk.children].filter(x=>x.classList.contains('cbpg'));
  // kind：r＝右半頁（繞左邊的書脊轉）、l＝左半頁（繞右邊轉）、w＝單頁模式整頁（繞左邊轉）
  // 塑膠內頁是軟的：卡片本身是硬的，頁面只會在兩欄卡片中間的空隙彎折，
  // 所以照卡袋的欄切成幾條相連的面（9 格＝3 條），每條接在前一條上再多轉一點，翻的時候整頁彎成弧形。
  // cuts＝切線位置（翻頁片自己的座標，由書脊往外）；每條的正、背面各放一份整頁內容，用位移只露出自己那一段
  function mkLeaf(bk,kind,extra,fh,bh,cuts=[]){const W=bk.clientWidth,H=bk.clientHeight,L=kind==='w'?W:W/2,R=kind==='l',el=document.createElement('div');
    el.className=`cbleaf ${kind}${extra?' '+extra:''}`;
    Object.assign(el.style,{left:(kind==='r'?W/2:0)+'px',top:'0px',width:L+'px',height:H+'px'});
    const xs=[0,...cuts.filter(x=>x>0&&x<L).sort((a,b)=>a-b),L];let seg=xs.slice(1).map((x,i)=>[xs[i],x]);if(R)seg.reverse();
    const ov=seg.length>1?.6:0;let h='';
    for(let i=seg.length-1;i>=0;i--){const [a,b]=seg[i],w=b-a,pos=i===0?a:(R?-w:seg[i-1][1]-seg[i-1][0]);
      h=`<div class="cbstrip" style="left:${(pos-(R?ov:0)).toFixed(2)}px;width:${(w+ov).toFixed(2)}px"><div class="cblf f"><div class="cbin" style="left:${(-a+(R?ov:0)).toFixed(2)}px;width:${L}px">${fh}</div></div><div class="cblf b"><div class="cbin" style="left:${(-(L-b)).toFixed(2)}px;width:${L}px">${bh}</div></div>${h}</div>`}
    el.innerHTML=h;bk.appendChild(el);el._s=[...el.querySelectorAll('.cbstrip')];return el}
  // 一頁裡兩欄卡片中間空隙的位置（書本座標）
  function gaps(sec,cols){const pk=[...sec.querySelectorAll('.cbgr>.cbpk')].slice(0,cols),r=[];
    for(let i=0;i+1<pk.length;i++)r.push(sec.offsetLeft+(pk[i].offsetLeft+pk[i].offsetWidth+pk[i+1].offsetLeft)/2);return r}
  function startOpen(){const b=load()[sel],bk=root.querySelector('.cbbk'),S=pagesOf(bk);let el;
    if(per()===2){bk.classList.add('opening');el=mkLeaf(bk,'r','cover',`<div class="cbcvf">${cover(b)}</div>`,`<div class="cbcvb"></div>${putAt(pageHTML(b,page),box4(S[0]),0,COLS[b.pk])}`)}
    else el=mkLeaf(bk,'w','cover',`<div class="cbcvf">${cover(b)}</div>`,'<div class="cbcvb"></div>');
    flip={el,a0:0,a1:-180,p:0,to:page,d:1,open:true,single:per()===1};setP(0);return flip}
  function startTurn(d){if(flip)return null;const b=load()[sel],n=per(),max=Math.ceil(b.pg/n)*n-n+1,to=Math.max(1,Math.min(max,page+d*n));if(to===page)return null;
    const bk=root.querySelector('.cbbk');if(!bk)return null;
    const S=pagesOf(bk),R=S.map(box4),W=bk.clientWidth,cols=COLS[b.pk],pl=(p,r,dx)=>putAt(pageHTML(b,p),r,dx,cols);
    let f;
    if(n===2){
      if(d>0){f={el:mkLeaf(bk,'r','',pl(page+1,R[1],W/2),pl(to,R[0],0),gaps(S[1],cols).map(x=>x-W/2)),a0:0,a1:-180,ok:[0,to],no:[1,page+1]};S[1].outerHTML=pageHTML(b,to+1)}
      else{f={el:mkLeaf(bk,'l','',pl(page,R[0],0),pl(to+1,R[1],W/2),gaps(S[0],cols)),a0:0,a1:180,ok:[1,to+1],no:[0,page]};S[0].outerHTML=pageHTML(b,to)}
    }else{
      const back='<div class="cbpg-back"></div>';
      if(d>0){f={el:mkLeaf(bk,'w','',pl(page,R[0],0),back,gaps(S[0],cols)),a0:0,a1:-180,ok:null,no:[0,page]};S[0].outerHTML=pageHTML(b,to)}
      else f={el:mkLeaf(bk,'w','',pl(to,R[0],0),back,gaps(S[0],cols)),a0:-180,a1:0,ok:[0,to],no:null};
    }
    flip=Object.assign(f,{p:0,to,d,single:n===1});setP(0);window.FW?.sfx?.('tick');return flip}
  // 頁的角度：越靠外緣的細條轉得越多（外緣領先），翻到一半彎最多，平放時是直的
  function setP(p){const f=flip;if(!f)return;f.p=p;const a=f.a0+(f.a1-f.a0)*p,sg=a<0?-1:1,m=Math.abs(a),S=f.el._s,K=S.length;
    // 塑膠頁中間會因為重量往下垂：在起點這側外緣被提起、領先；翻過書脊後靠書脊那段先倒向書面、外緣落後翹著，
    // 兩邊都是中間低、外緣高（∪ 形）；立起來時是直的，攤平時也是直的
    const r=m*Math.PI/180,B=95*Math.sin(r)*Math.cos(r);let prev=0;
    for(let i=0;i<K;i++){const t=K>1?i/(K-1):0,phi=K>1?Math.max(0,Math.min(180,m+B*(t*t-.3))):m;
      S[i].style.transform=`rotateY(${(sg*(phi-prev)).toFixed(2)}deg)`;S[i].style.setProperty('--sh',(Math.sin(phi*Math.PI/180)*.42).toFixed(3));prev=phi}
    if(f.single)f.el.style.opacity=Math.max(0,Math.min(1,(180-m)/45)).toFixed(3)}
  const EASE={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out:t=>1-Math.pow(1-t,3)};
  function run(to,dur,ease,cb){const f=flip;if(!f)return;cancelAnimationFrame(f.raf);const p0=f.p,t0=performance.now(),E2=EASE[ease]||EASE.io;
    const step=now=>{if(flip!==f)return;const t=Math.min(1,(now-t0)/dur);setP(p0+(to-p0)*E2(t));if(t<1)f.raf=requestAnimationFrame(step);else{end(to===1);cb&&cb()}};
    f.raf=requestAnimationFrame(step)}
  // 收尾：把翻好的那一頁（已經畫好的節點）直接搬回書裡，不重畫，所以不會閃
  // 收尾：書裡換上翻好的那一頁，等它的圖解碼好（翻頁片正好蓋在同一位置）再拿掉翻頁片，所以不會閃
  function end(ok){const f=flip;if(!f)return;flip=null;const bk=f.el.parentNode;
    if(f.open){bk?.classList.remove('opening');f.el.remove();return}
    const mv=ok?f.ok:f.no,S=bk?pagesOf(bk):[];
    if(mv&&S[mv[0]]){const t=document.createElement('template');t.innerHTML=pageHTML(load()[sel],mv[1]);const nd=t.content.firstElementChild;S[mv[0]].replaceWith(nd);
      Promise.race([Promise.all([...nd.querySelectorAll('img')].map(i=>i.decode?i.decode().catch(()=>{}):0)),new Promise(r=>setTimeout(r,160))]).then(()=>f.el.remove())}
    else f.el.remove();
    if(ok){page=f.to;chrome()}}
  // 只更新標題頁碼和上下頁按鈕
  function chrome(){const b=load()[sel],n=per(),box=root.querySelector('.cbopen'),sp=box.querySelector('.cbhead span');
    if(sp)sp.textContent=`${n===2&&page+1<=b.pg?`第 ${page}–${page+1} 頁`:`第 ${page} 頁`}／共 ${b.pg} 頁・${nIn(b)} 張`;
    const pv=box.querySelector('[data-cbk="prev"]'),nx=box.querySelector('[data-cbk="next"]');if(pv)pv.disabled=page<=1;if(nx)nx.disabled=page+n>b.pg;
    // 前後兩組頁先解碼，翻的時候就順
    const pre=[];for(const q of [page+n,page+2*n-1,page-n,page-1])if(q>=1&&q<=b.pg&&(q<page||q>=page+n))pre.push(pageHTML(b,q));
    if(pre.length)setTimeout(()=>predecode(pre.join(''),0),60)}
  const pocket=(b,p,s)=>{const id=b.sl[`${p}-${s}`],c=id&&cardsById.get(id);
    return c?`<button type="button" class="cbpk" data-id="${E(c.id)}" data-k="${p}-${s}" aria-label="${E(c.n)}${c.rar?'，'+E(c.rar):''}">${c.f?`<img ${IMGA(E(c.f),'(max-width:880px) 30vw, 120px')} alt="" decoding="async">`:`<span class="cbph">${E(c.n)}</span>`}</button>`
      :(t=>`<span class="cbpk e${t?' thru':''}" aria-hidden="true">${t}</span>`)(thru(b,p,s))};
  // 同一張內頁的正反兩面：封面背後是第 1 頁，之後第 2・3 頁、第 4・5 頁……各是同一張的兩面。
  // 這面的空格會透出背面同位置那張卡的卡背；從正面看背面，左右相反（左上對到背面的右上）
  const thru=(b,p,s)=>{const q=p%2?p-1:p+1;if(q<1||q>b.pg)return '';const cols=COLS[b.pk],r=Math.floor(s/cols),k=s%cols;
    const id=b.sl[`${q}-${r*cols+cols-1-k}`],c=id&&cardsById.get(id);if(!c)return '';
    return `<i class="cbthru">${c.b?`<img ${IMGA(E(c.b),'(max-width:880px) 30vw, 120px')} alt="" decoding="async">`:'<span class="cdbk"><b>FIFTH<br>WHEEL</b><span>伍輪收藏</span></span>'}</i>`}
  const pageHTML=(b,p)=>p>b.pg?'<section class="cbpg blank" aria-hidden="true"></section>'
    :`<section class="cbpg" aria-label="第 ${p} 頁" style="--cols:${COLS[b.pk]}"><div class="cbgr">${Array.from({length:b.pk},(_,s)=>pocket(b,p,s)).join('')}</div><span class="cbpn">${p}</span></section>`;
  function draw(){const b=load()[sel],n=per(),box=root.querySelector('.cbopen');
    if(page>b.pg)page=Math.max(1,b.pg-(b.pg-1)%n);if(n===2&&page%2===0)page--;
    const pages=[];for(let k=0;k<n;k++)pages.push(page+k);
    const last=lastPage(b);
    box.innerHTML=`<div class="cbhead"><h3>${E(b.n)}${b.br?`<small>${E(b.br)}</small>`:''}</h3><span></span></div>
      <div class="cbbk${n===2?' two':''}" style="--c:${E(b.c)}">${pages.map(p=>pageHTML(b,p)).join('')}</div>
      <div class="cbctl"><button class="btn" type="button" data-cbk="prev" aria-label="上一頁">‹ 上一頁</button>
        <span class="small">${last<b.pg?`卡片放到第 ${last} 頁・可以拖曳翻頁`:'可以拖曳翻頁'}</span>
        <button class="btn" type="button" data-cbk="next" aria-label="下一頁">下一頁 ›</button><button class="btn" type="button" data-cbk="x">闔上</button></div>`;
    chrome()}

  // ---------- 從卡袋抽出一張卡：卡往上滑出卡袋，飛到左邊展示，右邊顯示資料 ----------
  const KN={raw:'一般',slab:'鑑定',promo:'特典',pack:'卡包',frame:'卡框'},HN={none:'',holo:'閃卡',rev:'反閃',full:'全圖閃'};
  let cur=null;// {k:'頁-格', id}
  const rows=c=>[['系列',c.set],['卡號',c.no],['語言',c.lang],['稀有度',c.rar],['類型',(KN[c.kind]||'')+(HN[c.holo]?'・'+HN[c.holo]:'')],
    ['鑑定',c.kind==='slab'?[c.gco,c.gr].filter(Boolean).join(' '):''],['特典來源',c.src],['收藏者',WN[c.who]],['入手日',c.got]].filter(x=>x[1]);
  const where=k=>{const m=SL.exec(k);return `第 ${m[1]} 頁・第 ${+m[2]+1} 格`};
  function showHTML(c,k){const O=order(load()[sel]),i=O.findIndex(x=>x[0]===k);
    return `<div class="cbsh-card${c.holo&&c.holo!=='none'?' holo':''}">${c.f?`<img ${IMGA(E(c.f),'(max-width:760px) 70vw, 360px')} alt="${E(c.n)}" decoding="async">`:`<span class="cbph">${E(c.n)}</span>`}</div>
      <div class="cbsh-info"><p class="cbsh-at">📒 ${where(k)}</p><h3>${E(c.n)}</h3>
        <dl>${rows(c).map(([a,v])=>`<dt>${a}</dt><dd>${E(v)}</dd>`).join('')}</dl>${c.story?`<p class="cbsh-story">${E(c.story)}</p>`:''}
        <div class="cbsh-btn"><button class="btn" type="button" data-cbs="prev"${i<=0?' disabled':''} aria-label="上一張">‹</button><span class="small">${i+1} / ${O.length}</span><button class="btn" type="button" data-cbs="next"${i>=O.length-1?' disabled':''} aria-label="下一張">›</button>
          <button class="btn" type="button" data-cbs="zoom">🔍 反光・翻面</button><button class="btn p" type="button" data-cbs="back">放回卡冊</button></div></div>`}
  const rectOf=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  function pullOut(p){if(cur)return;const c=cardsById.get(p.dataset.id),dlg=root.querySelector('.cbdlg');if(!c)return;
    cur={k:p.dataset.k,id:c.id};
    const ov=document.createElement('div');ov.className='cbshow';ov.setAttribute('role','group');ov.setAttribute('aria-label',c.n);
    ov.innerHTML=`<div class="cbsh-in">${showHTML(c,cur.k)}</div>`;dlg.appendChild(ov);window.FW?.sfx?.('slide');
    const im=p.querySelector('img'),slot=ov.querySelector('.cbsh-card');
    if(RM.matches||!im||!im.animate){ov.classList.add('on');ov.querySelector('[data-cbs="back"]').focus({preventScroll:true});return}
    const r0=im.getBoundingClientRect(),r1=slot.getBoundingClientRect();
    const fly=im.cloneNode();fly.removeAttribute('loading');fly.className='cbfly2';dlg.appendChild(fly);
    p.classList.add('out');slot.classList.add('wait');requestAnimationFrame(()=>ov.classList.add('on'));
    const up={left:r0.left,top:r0.top-r0.height*.62,width:r0.width,height:r0.height};
    const a=fly.animate([{...rectOf(r0),transform:'rotate(0)'},{...rectOf(up),transform:'rotate(-3deg)',offset:.35},{...rectOf(r1),transform:'rotate(0)'}],
      {duration:700,easing:'cubic-bezier(.4,.05,.2,1)',fill:'forwards'});
    const done=()=>{fly.remove();slot.classList.remove('wait');ov.querySelector('[data-cbs="back"]')?.focus({preventScroll:true})};a.onfinish=done;a.oncancel=done}
  function putBack(){if(!cur)return;const dlg=root.querySelector('.cbdlg'),ov=dlg.querySelector('.cbshow'),k=cur.k;cur=null;
    const p=dlg.querySelector(`.cbpk[data-k="${k}"]`),im=p&&p.querySelector('img'),slot=ov&&ov.querySelector('.cbsh-card img');
    const end=()=>{ov?.remove();p?.classList.remove('out');p?.focus({preventScroll:true})};
    if(!ov)return end();
    if(RM.matches||!p||!im||!slot||!slot.animate){end();return}
    const r0=slot.getBoundingClientRect(),r1=im.getBoundingClientRect();
    const fly=slot.cloneNode();fly.className='cbfly2';dlg.appendChild(fly);slot.parentNode.style.visibility='hidden';ov.classList.remove('on');
    const up={left:r1.left,top:r1.top-r1.height*.62,width:r1.width,height:r1.height};
    const a=fly.animate([{...rectOf(r0)},{...rectOf(up),offset:.65},{...rectOf(r1)}],{duration:560,easing:'cubic-bezier(.4,.05,.2,1)',fill:'forwards'});
    const done=()=>{fly.remove();end()};a.onfinish=done;a.oncancel=done;window.FW?.sfx?.('tick')}
  // 展示中換上一張／下一張：卡冊跟著翻到那一頁，卡袋標成空的
  function showStep(d){if(!cur)return;const O=order(load()[sel]),i=O.findIndex(x=>x[0]===cur.k),nx=O[i+d];if(!nx)return;
    const dlg=root.querySelector('.cbdlg');dlg.querySelector(`.cbpk[data-k="${cur.k}"]`)?.classList.remove('out');
    cur={k:nx[0],id:nx[1]};const pg=+SL.exec(nx[0])[1],n=per(),want=n===2?pg-((pg-1)%2):pg;
    if(want!==page){page=want;draw()}
    dlg.querySelector(`.cbpk[data-k="${cur.k}"]`)?.classList.add('out');
    const ov=dlg.querySelector('.cbshow .cbsh-in');ov.innerHTML=showHTML(cardsById.get(nx[1]),nx[0]);
    ov.classList.remove('sw');void ov.offsetWidth;ov.classList.add('sw');window.FW?.sfx?.('tick')}

  window.FWbinders={show,hide:()=>{if(root)root.hidden=true},count:()=>load().length,list:()=>load().slice()};
})();
