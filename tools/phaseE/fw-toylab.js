/* fw-toylab（2026-12-31）：微奢收藏櫃的「擺在一起看多大」和「攝影棚」。
   - 尺寸：讀後台的「尺寸」欄第一個 cm／mm 數字，當成高度，同一把尺排好；沒寫尺寸的另外列，不猜
   - 一排放不下就換排，每排各有一把尺、比例都一樣；寬度一定照照片原本的長寬比，不壓扁（2027-01-01）
   - 圖四周的透明空白會先裁掉（讀不到像素就用整張）
   - 攝影棚：預覽和下載是同一張畫布（1200×900），不會有按鈕入鏡 */
{const {E,img,cut}=FWK,box=document.getElementById('toyroom'),ALL=(window.FWtoys?.list()||[]).filter(t=>t.img);
  const cm=t=>{const m=/(\d+(?:\.\d+)?)\s*(cm|公分|mm|毫米)/i.exec(t.sz||'');return m?+m[1]/(/mm|毫米/i.test(m[2])?10:1):0};
  const load=async u=>await cut(img(u,'f'))||await cut(u);
  if(box&&ALL.length>1){const K=ALL.filter(cm).sort((a,b)=>cm(a)-cm(b)),U=ALL.filter(t=>!cm(t)),sec=document.createElement('section');sec.className='tl-box';box.after(sec);
    // 名稱後面括號裡的原文不放進來（點開展品看得到），免得一格被撐寬；滑鼠停著看得到全名
    const sn=t=>(t.n.replace(/[（(][^（）()]*[）)]\s*$/,'').trim()||t.n).replace(/^(\d+) /,'$1\u00a0');
    const ruler=m=>`<div class="tl-ru" aria-hidden="true">${Array.from({length:m+1},(_,i)=>`<i style="--n:${i}">${i%(m>15?5:m>6?2:1)?'':`<span>${i}</span>`}</i>`).join('')}<b>公分</b></div>`;
    const max=Math.ceil(Math.max(...K.map(cm),1)+.5);
    sec.innerHTML=`${K.length>1?`<h3 class="rm-s">擺在一起看多大</h3><div class="tl-size"><div class="tl-row"><ul>${K.map(t=>`<li><button type="button" data-tlo="${E(t.id)}" title="${E(t.n)}"><span class="tl-p" style="--c:${cm(t)}" data-tlp="${E(t.id)}"></span><b>${E(sn(t))}</b><small>${E(t.sz)}</small></button></li>`).join('')}</ul></div></div>
      <p class="tl-n">用標示的尺寸當高度排的，實際可能差一點。${U.length?`<span>尺寸未知：${U.map(t=>E(t.n)).join('、')}</span>`:''}</p>`:''}
      <h3 class="rm-s">攝影棚</h3><p class="tl-n">挑兩件擺在一起拍照。在畫面上拖著走，或用下面的拉桿。</p><div class="tl-st"><canvas width="1200" height="900" tabindex="-1" role="img" aria-label="攝影棚預覽"></canvas><div class="tl-ct"></div></div>`;
    sec.addEventListener('click',e=>{const b=e.target.closest('[data-tlo]');if(b)FWtoys.open(b.dataset.tlo)});
    const crop=(r,c)=>{const g=c.getContext('2d');c.width=Math.min(600,r.w);c.height=c.width*r.h/r.w;g.drawImage(r.im,r.x,r.y,r.w,r.h,0,0,c.width,c.height)};
    // 排版：先試著縮一點塞進一排，還是放不下才分排（每排寬度盡量平均）
    const box2=sec.querySelector('.tl-size'),LI0=box2?[...box2.querySelectorAll('li')]:[];let lastW=0;
    const fit=()=>{const ul=box2?.querySelector('ul');if(!ul||!ul.clientWidth)return;lastW=box2.clientWidth;const A=ul.clientWidth,G=10,sm=A<500,top=Math.min(30,300/max);
      const I=LI0.map((li,i)=>{const c=li.querySelector('canvas'),b=li.querySelector('b');b.style.width='min-content';const l=b.getBoundingClientRect().width;b.style.width='';return{li,c:cm(K[i]),r:c?c.width/c.height:.75,l:Math.ceil(Math.max(l,sm?76:84))}});
      const w=(o,u)=>Math.max(o.l,o.c*o.r*u),sum=(R,u)=>R.reduce((s,o)=>s+w(o,u)+G,-G);
      let u=top;while(u>top*.7&&sum(I,u)>A)u-=.25;let R=[I];
      if(sum(I,u)>A){u=Math.min(sm?top*.62:top*.87,...I.map(o=>A/(o.c*o.r)));const cut=W=>{const R=[[]];for(const o of I){if(R.at(-1).length&&sum([...R.at(-1),o],u)>W)R.push([]);R.at(-1).push(o)}return R};
        const n=cut(A).length;let W=A;while(W>80&&cut(W-8).length===n)W-=8;R=cut(W)}
      box2.style.setProperty('--u',u+'px');const act=document.activeElement;
      box2.replaceChildren(...R.map(r=>{const m=Math.ceil(Math.max(...r.map(o=>o.c))+.5),d=document.createElement('div'),l=document.createElement('ul');d.className='tl-row';d.style.setProperty('--m',m);d.innerHTML=ruler(m);for(const o of r){o.li.style.flexBasis=w(o,u)+'px';l.append(o.li)}d.append(l);return d}));
      if(box2.contains(act))act.focus({preventScroll:true})};
    if(box2)new ResizeObserver(()=>{if(box2.clientWidth&&box2.clientWidth!==lastW)fit()}).observe(box2);
    const cv=sec.querySelector('.tl-st canvas'),x=cv.getContext('2d'),ct=sec.querySelector('.tl-ct'),W=1200,H=900,FL=640;
    const ST={wood:['胡桃木','#8a5632','#5c351d'],stone:['大理石','#efe9e0','#b9b0a4'],velvet:['紅絨布','#9c2437','#5e1120'],none:['不放','','']},BG={wall:['石牆藍','#33496b','#1c2a42'],wine:['酒紅','#6d2230','#371018'],cream:['奶油','#f6e8c8','#d9bf8c'],green:['墨綠','#2f5547','#16302a']},LI={l:['左邊',-1],c:['正上方',0],r:['右邊',1]};
    const faces=t=>t.spin.length>1?t.spin.map((u,i)=>[u,t.sf[i]]):[[t.img,'正面']],P0=()=>({a:[0,1].map(i=>({id:ALL[i].id,f:0,x:i?800:400,y:FL,s:100,r:0})),st:'wood',bg:'wall',li:'l'});
    let S=P0(),on=0,ready=false;const IM=new Map(),get=u=>{if(!IM.has(u)){IM.set(u,null);load(u).then(r=>{IM.set(u,r);draw()})}return IM.get(u)};
    const obj=o=>{const t=ALL.find(t=>t.id===o.id),F=faces(t);return{t,F,r:get(F[o.f%F.length][0]),h:(cm(t)?Math.max(.45,cm(t)/(max-.5)):.7)*430*o.s/100}};
    // 柔邊：把形狀畫在畫面外，只留下它的模糊影子（Safari 沒有 ctx.filter，所以用 shadowBlur）
    const HZ=548,soft=(c,col,bl,dy,f)=>{c.save();c.shadowColor=col;c.shadowBlur=bl;c.shadowOffsetX=3000;c.shadowOffsetY=dy;c.translate(-3000,0);c.fillStyle='#000';f(c);c.restore()};
    const L2=document.createElement('canvas'),l2=L2.getContext('2d');L2.width=W;L2.height=H;
    const lay=f=>{l2.clearRect(0,0,W,H);const m=f(l2);l2.globalCompositeOperation='destination-in';l2.fillStyle=m;l2.fillRect(0,0,W,H);l2.globalCompositeOperation='source-over';x.drawImage(L2,0,0)};
    const draw=()=>{const[,b1,b2]=BG[S.bg],dir=LI[S.li][1];let g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,b2);g.addColorStop(.7,b1);g.addColorStop(1,b2);x.fillStyle=g;x.fillRect(0,0,W,H);
      // 牆和地板的交界要在腳的後面，選「不放」時才不會像貼在牆上
      g=x.createLinearGradient(0,HZ,0,H);g.addColorStop(0,'rgba(0,0,0,.34)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(0,HZ,W,H);
      if(S.st!=='none')soft(x,'rgba(0,0,0,.5)',26,10,c=>c.fillRect(90,FL+150,1020,36));
      if(S.st!=='none'){const[,c1,c2]=ST[S.st];x.fillStyle=c1;x.beginPath();x.moveTo(170,FL-50);x.lineTo(1030,FL-50);x.lineTo(1120,FL+90);x.lineTo(80,FL+90);x.closePath();x.fill();x.fillStyle=c2;x.fillRect(80,FL+90,1040,90);
        if(S.st==='stone'){x.strokeStyle='rgba(120,110,100,.35)';x.lineWidth=3;for(const[a,b,c,d]of[[260,-40,420,80],[640,-45,560,85],[900,-30,980,70]]){x.beginPath();x.moveTo(a,FL+b);x.bezierCurveTo(a+50,FL+b+40,c-60,FL+d-50,c,FL+d);x.stroke()}}
        if(S.st==='wood'){x.strokeStyle='rgba(50,25,10,.25)';x.lineWidth=3;for(let i=1;i<5;i++){x.beginPath();x.moveTo(170-i*18,FL-50+i*28);x.lineTo(1030+i*18,FL-50+i*28);x.stroke()}}}
      // 聚光燈：光束畫在另一張畫布，邊緣暈開、往下變淡，檯面上再疊一圈光
      const lx=600+dir*430,tx=600+dir*40,ell=(X,Y,a,k,C)=>{x.save();x.translate(X,Y);x.scale(1,k);const g=x.createRadialGradient(0,0,0,0,0,a);C.forEach((c,i)=>g.addColorStop(i/(C.length-1),c));x.fillStyle=g;x.fillRect(-a,-a,a*2,a*2);x.restore()};
      ell(600,520,980,.8,['rgba(8,6,16,0)','rgba(8,6,16,.06)','rgba(8,6,16,.5)']);ell(tx,FL-190,560,.85,['rgba(255,232,184,.34)','rgba(255,232,184,.12)','rgba(255,232,184,0)']);
      lay(c=>{soft(c,'rgba(255,240,208,.34)',44,0,c=>{c.beginPath();c.moveTo(lx-34,-60);c.lineTo(lx+34,-60);c.lineTo(tx+380,FL+40);c.lineTo(tx-380,FL+40);c.fill()});const g=c.createLinearGradient(0,0,0,FL+40);g.addColorStop(0,'#000');g.addColorStop(.55,'rgba(0,0,0,.5)');g.addColorStop(1,'rgba(0,0,0,0)');return g});
      ell(tx,FL+14,500,.2,['rgba(255,238,200,.42)','rgba(255,238,200,.2)','rgba(255,238,200,0)']);
      ready=true;for(const o of[...S.a].sort((a,b)=>a.y-b.y)){const{r,h}=obj(o);if(!r){ready=false;continue}const w=h*r.w/r.h;
        // 影子從腳底長出來：腳下一圈淡影、往燈的另一邊倒的身影、貼著腳的深色接觸影；不超出檯面
        const put=c=>{c.translate(0,-h/2);c.rotate(o.r*Math.PI/180);c.drawImage(r.im,r.x,r.y,r.w,r.h,-w/2,-h/2,w,h)};
        x.save();if(S.st!=='none'){x.beginPath();x.moveTo(170,FL-50);x.lineTo(1030,FL-50);x.lineTo(1120,FL+90);x.lineTo(80,FL+90);x.clip()}
        ell(o.x-dir*w*.06,o.y-h*.03,w*.72,.24,['rgba(20,8,4,.5)','rgba(20,8,4,.24)','rgba(20,8,4,0)']);
        lay(c=>{soft(c,'rgba(20,8,4,.62)',12,0,c=>{c.transform(1,0,dir*.62,.2,o.x,o.y-h*.02);put(c)});const g=c.createLinearGradient(0,o.y,0,o.y-h*.2);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,.12)');return g});
        soft(x,'rgba(20,8,4,.75)',9,4,c=>{c.beginPath();c.rect(-9e3,o.y-h*.12,18e3,h);c.clip();c.translate(o.x,o.y);put(c)});x.restore();
        x.save();x.translate(o.x,o.y-h/2);x.rotate(o.r*Math.PI/180);x.drawImage(r.im,r.x,r.y,r.w,r.h,-w/2,-h/2,w,h);x.restore()}};
    const sel=(k,n,o,v)=>`<label>${n}<select class="chip" data-tls="${k}">${Object.entries(o).map(([a,b])=>`<option value="${a}"${a===v?' selected':''}>${b[0]}</option>`).join('')}</select></label>`;
    const rg=(k,n,a,b,v)=>`<label>${n}<input type="range" data-tlr="${k}" min="${a}" max="${b}" value="${v}"></label>`;
    const panel=()=>{const o=S.a[on],{F}=obj(o);ct.innerHTML=`<div class="cdchips" role="group" aria-label="調整哪一件">${S.a.map((o,i)=>`<button type="button" class="chip" data-tli="${i}" aria-pressed="${i===on}">第 ${i+1} 件</button>`).join('')}</div>
        <label>展品<select class="chip" data-tls="id">${ALL.map(t=>`<option value="${E(t.id)}"${t.id===o.id?' selected':''}>${E(t.n)}</option>`).join('')}</select></label>
        ${F.length>1?`<div class="cdchips" role="group" aria-label="轉到哪一面">${F.map((f,i)=>`<button type="button" class="chip" data-tlf="${i}" aria-pressed="${i===o.f}">${f[1]}</button>`).join('')}</div>`:''}
        ${rg('x','左右',100,1100,o.x)}${rg('y','前後',FL-40,FL+84,o.y)}${rg('s','大小',50,160,o.s)}${rg('r','傾斜',-45,45,o.r)}
        <div class="tl-c2">${sel('st','展示台',ST,S.st)}${sel('bg','背景',BG,S.bg)}${sel('li','聚光燈',LI,S.li)}</div><p class="fw-act"><button type="button" class="btn p" data-tlk="save">下載照片</button><button type="button" class="btn" data-tlk="reset">重設</button></p>`};
    ct.addEventListener('input',e=>{const k=e.target.dataset.tlr;if(k){S.a[on][k]=+e.target.value;draw()}});
    ct.addEventListener('change',e=>{const k=e.target.dataset.tls;if(!k)return;if(k==='id'){Object.assign(S.a[on],{id:e.target.value,f:0});panel();ct.querySelector('[data-tls=id]').focus()}else S[k]=e.target.value;draw()});
    ct.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.tli!=null){on=+d.tli;panel();ct.querySelector(`[data-tli="${on}"]`).focus()}else if(d.tlf!=null){S.a[on].f=+d.tlf;panel();draw();ct.querySelector(`[data-tlf="${d.tlf}"]`).focus()}
      else if(d.tlk==='reset'){S=P0();on=0;panel();draw();ct.querySelector('[data-tlk=reset]').focus()}else if(d.tlk==='save'){if(!ready)return FW.shareSay(b,'');const p=JSON.parse(JSON.stringify(S)),n=S.a.map(o=>obj(o).t.n),r=await FW.shareCanvas(cv,FW.fname('攝影棚',...n));if(r==='saved'||r==='shared')FW.keep('photo',Date.now().toString(36),n.join('、'),p);FW.shareSay(b,r)}});
    // 紀念品櫃重畫：借用同一張畫布，畫完換回來；展品撤下就畫不出來
    FW.ren.photo=[async p=>{if(!Array.isArray(p?.a)||p.a.length!==2||p.a.some(o=>!ALL.some(t=>t.id===o.id))||!ST[p.st]||!BG[p.bg]||!LI[p.li])return null;const was=S;S=p;draw();for(let i=0;i<60&&!ready;i++)await new Promise(r=>setTimeout(r,100));draw();const c=document.createElement('canvas');c.width=W;c.height=H;const ok=ready;if(ok)c.getContext('2d').drawImage(cv,0,0);S=was;draw();return ok?c:null}];
    let dr=null;const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*W/b.width,(e.clientY-b.top)*H/b.height]};
    cv.addEventListener('pointerdown',e=>{const[a,b]=pos(e),h=[1,0].find(i=>{const o=S.a[i],{r,h}=obj(o);if(!r)return;const w=Math.max(h*r.w/r.h,120);return Math.abs(a-o.x)<w/2&&b<o.y+20&&b>o.y-h-20});if(h==null)return;e.preventDefault();on=h;dr=[a-S.a[h].x,b-S.a[h].y];cv.setPointerCapture(e.pointerId);panel()});
    cv.addEventListener('pointermove',e=>{if(!dr)return;const[a,b]=pos(e),o=S.a[on],c=(v,l,h)=>Math.round(Math.max(l,Math.min(h,v)));o.x=c(a-dr[0],100,1100);o.y=c(b-dr[1],FL-40,FL+84);draw();for(const k of'xy')ct.querySelector(`[data-tlr=${k}]`).value=o[k]});
    for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{dr=null});
    let up=0;const go=()=>{if(up||location.hash!=='#toys')return;up=1;panel();draw();K.length>1&&K.forEach(async t=>{const s=sec.querySelector(`[data-tlp="${CSS.escape(t.id)}"]`),r=await load(t.img);if(r){const c=document.createElement('canvas');crop(r,c);s.append(c);fit()}else s.textContent='照片整理中'})};
    addEventListener('hashchange',go);go();window.__fwlab={get S(){return S},cv,ready:()=>ready}}
  FWK.en({'擺在一起看多大':'How big are they?','公分':'cm','攝影棚':'Photo studio','攝影棚預覽':'Photo studio preview','挑兩件擺在一起拍照。在畫面上拖著走，或用下面的拉桿。':'Pick two and take a photo. Drag them on the picture or use the sliders.','用標示的尺寸當高度排的，實際可能差一點。':'Listed size is used as height, so it may be slightly off.','調整哪一件':'Which one','轉到哪一面':'Which side','展品':'Item','正面':'Front','右側':'Right','背面':'Back','左側':'Left','左右':'Left and right','前後':'Near and far','大小':'Size','傾斜':'Tilt','展示台':'Stand','背景':'Background','聚光燈':'Spotlight','胡桃木':'Walnut','大理石':'Marble','紅絨布':'Red velvet','不放':'None','石牆藍':'Stone blue','酒紅':'Wine','奶油':'Cream','墨綠':'Dark green','左邊':'Left','正上方':'Above','右邊':'Right','下載照片':'Save photo','重設':'Reset','照片整理中':'Photo coming soon'},[[/^第 ([12]) 件$/,(m,a)=>`Item ${a}`],[/^尺寸未知：(.+)$/,(m,a)=>`Size not listed: ${a}`]]);
}
