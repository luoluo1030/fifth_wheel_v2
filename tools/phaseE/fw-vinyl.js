/* 黑膠收藏間（2026-12-25 改版）：木牌、搜尋、曲風、最愛、排序，唱片架選一張，下面左邊抽出黑膠、右邊看曲目和介紹。
   由 build_index_e.py 換掉底稿裡舊的那一段，留在主程式原本的位置。
   - 唱片按鈕 [data-i][aria-label] 一直都在、順序和 VN 一樣（篩選用 hidden、排序用 CSS order）：
     全站搜尋、相關黑膠、分享連結都是找到按鈕再點，點到被篩掉的會先清掉篩選
   - 我的最愛只存在訪客自己的瀏覽器（fw-vfav） */
(()=>{const box=document.getElementById('vroom');if(!box)return;const $=id=>document.getElementById(id);
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('vinyl/')?GHV+p:p;   // 黑膠照片放在 GitHub Pages
  const L=(Array.isArray(VN)?VN:[]).filter(v=>v&&v.t);
  L.forEach(v=>{v.f=fx(v.f);v.b=fx(v.b);(v.d||[]).forEach(d=>{['a','b','s','sb'].forEach(k=>d[k]=fx(d[k]))})});
  if(!L.length){box.innerHTML='<p class="small">唱片櫃整理中，第一批收藏很快就會上架！</p>';return}
  const WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'},AZ='ABCDEFGHIJKLMNOPQRSTUVWXYZ',RM=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
  const spId=u=>{const m=/\/(album|playlist|track)\/([A-Za-z0-9]{22})/.exec(u||'');return m?m[1]+'/'+m[2]:''},hex=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'';
  const FL='<svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg>';
  /* ---- 篩選 ---- */
  const GR=[['anime','動畫',/anime/i],['game','遊戲',/video game|game soundtrack|esports|league of legends/i],['ost','原聲配樂',/soundtrack|score/i],['pop','流行',/pop|r&b|reggae/i],['rock','搖滾',/rock|metal|punk/i],['elec','電子',/electronic|house|techno/i],['folk','民謠',/folk/i],['jazz','爵士',/jazz/i]];
  const inG=(v,g)=>g[2].test((v.gn||'')+' '+(v.a||'')),used=GR.filter(g=>L.some(v=>inG(v,g)));
  if(L.some(v=>!GR.some(g=>inG(v,g))))used.push(['etc','其他',{test:s=>!GR.some(g=>g[2].test(s))}]);
  let fav=new Set();try{fav=new Set(JSON.parse(localStorage.getItem('fw-vfav')||'[]'))}catch(e){}
  const key=v=>String(v.id||v.t),nFav=()=>L.filter(v=>fav.has(key(v))).length;
  const text=L.map(v=>[v.t,v.sub,v.a,v.gn,...(v.tr||[])].join(' ').toLowerCase());
  let g='',V=[],cur=-1,side=0,view='tr';
  $('vrn').textContent=`伍輪家唱片櫃，共 ${L.length} 張專輯`;
  box.innerHTML=`<div class="vr-bar"><div class="vr-chips" role="group" aria-label="曲風">${[['','全部'],...used,['fav','我的最愛']].map(([k,n])=>`<button class="btn" type="button" data-g="${k}" aria-pressed="${!k}">${n}${k==='fav'?` <b data-noi18n>${nFav()}</b>`:''}</button>`).join('')}</div>
      <label class="vr-sort"><span>排序</span><select id="vso" class="btn"><option value="got">最近入手</option><option value="y">發行年份</option><option value="t">專輯名稱</option></select></label></div>
    <div class="vr-sh"><button class="vr-ar" type="button" data-v="-1" aria-label="上一張"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button>
      <div class="vr-shelf" id="vsh">${L.map((v,i)=>`<button class="vr-rec" type="button" data-i="${i}" aria-label="${esc(v.t)}／${esc(v.a)}" style="${v.f?`background-image:url('${esc(fwImg(v.f,'t'))}')`:`background-color:${hex(v.col)||'#3b2f0c'}`}">${v.f?'':`<b data-noi18n>${esc(v.t)}</b>`}<span>正在看這張</span></button>`).join('')}</div>
      <button class="vr-ar" type="button" data-v="1" aria-label="下一張"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></div>
    <p class="vr-none" role="status" hidden></p><div id="vdet"></div>`;
  const sh=$('vsh'),cards=[...sh.children],det=$('vdet'),none=box.querySelector('.vr-none');
  const draw=()=>{const s=$('vq').value.trim().toLowerCase(),o=$('vso').value,G=used.find(x=>x[0]===g);
    V=L.map((_,i)=>i).filter(i=>(!s||text[i].includes(s))&&(g==='fav'?fav.has(key(L[i])):!G||inG(L[i],G)))
      .sort((a,b)=>o==='t'?String(L[a].t).localeCompare(L[b].t,'zh-Hant'):String(L[b][o]||'').localeCompare(String(L[a][o]||''))||a-b);
    // 第一張放中間，左邊接最後面的幾張
    const n=V.length,k=n>4?n>>1:0;cards.forEach(c=>c.hidden=true);V.forEach((i,p)=>{cards[i].hidden=false;cards[i].style.order=p>=n-k?p-n:p});
    box.querySelectorAll('[data-g]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.g===g));
    box.querySelectorAll('.vr-ar').forEach(b=>b.hidden=n<2);sh.hidden=det.hidden=!n;none.hidden=!!n;
    none.textContent=n?'':g==='fav'&&!s?'還沒有最愛。打開一張唱片，按「加入最愛」就會出現在這裡。':'找不到這張。換個關鍵字，或按「全部」看整櫃。';
    if(n){go(V.includes(cur)?cur:V[0],1);tilt()}};
  /* ---- 唱片架 ---- */
  let raf=0,tm=0,dx=null,sl=0,moved=0;
  const off=el=>el.offsetLeft+el.offsetWidth/2-sh.scrollLeft-sh.clientWidth/2;
  const near=()=>V.reduce((b,i)=>Math.abs(off(cards[i]))<Math.abs(off(cards[b]))?i:b,V[0]);
  const tilt=()=>{raf=0;if(!sh.clientWidth||!V.length)return;const b=near();
    V.map(i=>[cards[i],off(cards[i])/cards[i].offsetWidth]).forEach(([el,d])=>{const k=Math.max(-1.5,Math.min(1.5,d));el.style.transform=`rotateY(${-k*26}deg) scale(${1-Math.min(1,Math.abs(k))*.16})`;el.style.zIndex=20-Math.round(Math.abs(d));el.toggleAttribute('data-on',el===cards[b])});
    clearTimeout(tm);tm=setTimeout(()=>{if(dx===null&&V.length&&sh.clientWidth){const i=near();if(i!==cur)open(i)}},200)};
  const go=(i,now)=>sh.scrollTo({left:sh.scrollLeft+off(cards[i]),behavior:now||RM()?'instant':'smooth'});
  const step=n=>{if(V.length>1)go(V[(V.indexOf(near())+n+V.length)%V.length])};
  FW.vinStep=step;   // 鍵盤左右鍵（fw6-glue.js）
  sh.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(tilt)},{passive:true});
  addEventListener('resize',()=>{if(sh.clientWidth&&V.includes(cur))go(cur,1);tilt()});
  // 滑鼠拖曳（手機用原生滑動）
  sh.addEventListener('pointerdown',e=>{moved=0;if(e.pointerType!=='mouse')return;dx=e.clientX;sl=sh.scrollLeft});
  addEventListener('pointermove',e=>{if(dx===null)return;moved=Math.max(moved,Math.abs(e.clientX-dx));if(moved>6)sh.classList.add('drag');sh.scrollLeft=sl-(e.clientX-dx)});
  const drop=()=>{if(dx===null)return;dx=null;sh.classList.remove('drag');if(moved>6&&V.length)go(near())};
  addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
  sh.addEventListener('click',e=>{const c=e.target.closest('.vr-rec');if(!c)return;if(moved>6){moved=0;return}
    if(c.hidden){g='';$('vq').value='';draw()}go(+c.dataset.i)});
  /* ---- 封套和唱片 ---- */
  const back=v=>v.b?`<div class="fc bk" style="background-image:url('${esc(fwImg(v.b,'f'))}')"></div>`:`<div class="fc bk"><div class="gbk"><b>${esc(v.t)}</b><span>${esc(v.a)}${v.y?'・'+esc(v.y):''}</span>${(v.tr||[]).length?`<ol>${v.tr.slice(0,20).map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:''}</div></div>`;
  const sleeve=v=>`<div class="slv">${v.f?`<div class="fc" style="background-image:url('${esc(fwImg(v.f,'f'))}')" role="img" aria-label="${esc(v.t)} 封面"></div>`:`<div class="fc"><div class="gbk" style="background:linear-gradient(160deg,${hex(v.col)||'#3b2f0c'},#111);justify-content:flex-end"><b style="font-size:1.5em">${esc(v.t)}</b><span>${esc(v.a)}</span><span>封面照片準備中</span></div></div>`}${back(v)}</div>`;
  const D=v=>v.d&&v.d.length?v.d:[{}],dn=(v,s)=>Math.min(s>>1,D(v).length-1);
  const slvOf=(v,n)=>{const d=D(v)[n];return d.s?{...v,f:d.s,b:d.sb||''}:v};
  const face=(v,d,k,s)=>{const im=d[k];return `<div class="lbl l${k}${im?' full':''}"><div class="lbi" style="${im?`background-image:url('${esc(fwImg(im,'f'))}')`:`background-color:${hex(v.col)||'#c33'}`}">${im?'':`${esc(v.t)}<br>${s} 面`}</div></div>`};
  const disc=(v,s)=>{const d=D(v)[dn(v,s)],e=s-s%2;return `<div class="disc ds-${FW.discStyle(v,d)}" style="--vc:${hex(d.c)||'#141414'}"><div class="grv"></div><i class="fw-ds" aria-hidden="true"></i><div class="dsk${s%2?' fl':''}">${face(v,d,'a',AZ[e])}${face(v,d,'b',AZ[e+1])}</div></div>`};
  /* ---- 曲目：'A1 歌名' 拆成面、編號、歌名 ---- */
  const tracks=v=>(v.tr||[]).map(t=>{const m=/^([A-Z])(\d+)[.\s]+(.+)$/.exec(t);return m?{s:AZ.indexOf(m[1]),n:m[1]+m[2],t:m[3]}:{s:-1,n:'',t:String(t)}});
  const nSide=v=>Math.max(D(v).length*2,...tracks(v).map(x=>x.s+1));
  /* ---- 下面兩張卡 ---- */
  let timer=0;
  const out=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>det.querySelector('.disc')?.classList.add('out')));
  const labels=()=>{const v=L[cur],f=fav.has(key(v)),q=a=>det.querySelector(`[data-a=${a}]`);
    q('back').innerHTML=FL+(det.querySelector('.slv').classList.contains('flip')?'看封套正面':'看封套背面');q('side').innerHTML=FL+`換到 ${AZ[(side+1)%nSide(v)]} 面`;
    q('fav').innerHTML=`<svg class="fwfl" viewBox="0 0 24 24" aria-hidden="true"><path${f?' style="fill:#d8433b"':''} d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/></svg>${f?'已加入最愛':'加入最愛'}`;q('fav').setAttribute('aria-pressed',f)};
  const list=top=>{const v=L[cur],T=tracks(v),S=[...new Set(T.map(x=>x.s))].sort((a,b)=>a-b);
    const body=view==='in'?`<h4>專輯介紹</h4><p class="vtx">${esc(v.intro)}</p>`:view==='ab'?`<h4><span>關於</span> ${esc(v.a)}</h4><p class="vtx">${esc(v.abio)}</p>`:!T.length?'<p>曲目整理中</p>':
      S.map(s=>{const X=T.filter(x=>x.s===s),n=s>=0&&!(s%2)&&D(v).length>1?D(v)[dn(v,s)].n:'';return `<h4 data-h="${s}"><span>${s<0?`曲目，${X.length} 首`:`${AZ[s]} 面，${X.length} 首`}</span>${n?` <small>${esc(n)}</small>`:''}</h4><ol>${X.map(x=>`<li><b>${x.n}</b><span>${esc(x.t)}</span></li>`).join('')}</ol>`}).join('');
    const tab=(k,n)=>`<button class="btn" type="button" data-w="${k}" aria-pressed="${view===k}">${n}</button>`;
    det.querySelector('.vr-list').innerHTML=`<div class="vr-tabs" role="group" aria-label="選唱片的哪一面">${Array.from({length:nSide(v)},(_,s)=>`<button class="btn" type="button" data-s="${s}" aria-pressed="${s===side}">${AZ[s]} 面</button>`).join('')}</div>
      <div class="vr-sheet" tabindex="0" role="region" aria-label="曲目與介紹">${body}</div><div class="vr-tg">${tab('tr','曲目')}${v.intro?tab('in','專輯介紹'):''}${v.abio?tab('ab','關於歌手'):''}</div>`;
    const h=top&&det.querySelector(`[data-h="${side}"]`);if(h&&side)h.parentNode.scrollTop=h.offsetTop-h.parentNode.offsetTop-10};
  const setSide=s=>{const v=L[cur],n0=dn(v,side);if(s!==side){side=s;clearTimeout(timer);const d=det.querySelector('.disc');d.classList.remove('out');d.classList.add('back');
      timer=setTimeout(()=>{det.querySelector('.disc').outerHTML=disc(v,side);if(dn(v,side)!==n0||D(v)[n0].s)det.querySelector('.vstage .slv').outerHTML=sleeve(slvOf(v,dn(v,side)));labels();out()},RM()?0:560)}
    view='tr';labels();list(1)};
  const open=i=>{cur=i;side=0;view='tr';clearTimeout(timer);const v=L[i],id=spId(v.sp),n=D(v).length;if(!(v.tr||[]).length)view=v.intro?'in':v.abio?'ab':'tr';
    const dl=(A,c)=>A.filter(x=>x[1]).map(([k,x])=>`<div${c}><dt>${k}</dt><dd>${esc(x)}</dd></div>`).join('');
    det.innerHTML=`<div class="vdet vr-two"><section class="vr-cd vr-info" aria-label="目前這張唱片"><div class="vr-in"><h3>${esc(v.t)}</h3><p class="vr-by">${v.sub?esc(v.sub)+'<br>':''}${esc(v.a)}</p>
        <div class="vstage">${disc(v,0)}${sleeve(slvOf(v,0))}</div><div class="vr-mid"><button class="btn" type="button" data-a="back"></button><button class="btn" type="button" data-a="side"></button></div>
        <dl>${dl([['發行',v.y],['入手',v.got],['收藏者',WN[v.who]],['片數',n>1?n+' 張':'']],'')}${dl([['廠牌',v.lb],['曲風',v.gn],['版本',v.fmt]],' class="w"')}</dl>
        ${v.story?`<p class="vr-st"><b>館長的話</b><span>${esc(v.story)}</span></p>`:''}
        <div class="vr-act">${id?`<button class="btn vr-go" type="button" data-spplay="${esc(id)}" data-t="${esc(v.t)}" title="點了才會連到 Spotify"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Spotify 試聽</button>`:''}<button class="btn" type="button" data-a="fav"></button></div>
        ${id.startsWith('playlist/')?'<p class="small">※ Spotify 上未上架同名專輯，以播放清單展示</p>':''}</div></section><section class="vr-cd vr-list" aria-label="曲目與介紹"></section></div>`;
    labels();list();window.FWrel?.afterVinyl(v,det);window.FW4?.vinyl(v,det);
    const gp=det.querySelector('.fw-gpv');if(gp)det.querySelector('.vr-act').append(gp);   // 九宮格和分享按鈕跟其他按鈕放一起
    FW.sfx('slide');out()};
  det.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const {a,s,w}=b.dataset;
    if(a==='back'){det.querySelector('.vstage .slv').classList.toggle('flip');labels()}
    else if(a==='side')setSide((side+1)%nSide(L[cur]));
    else if(a==='fav'){const k=key(L[cur]);fav.has(k)?fav.delete(k):fav.add(k);try{localStorage.setItem('fw-vfav',JSON.stringify([...fav]))}catch(x){}box.querySelector('[data-g=fav] b').textContent=nFav();labels();if(g==='fav')draw()}
    else if(s||w){if(s)setSide(+s);else{view=w;list()}det.querySelector(s?`[data-s="${s}"]`:`[data-w="${w}"]`)?.focus({preventScroll:true})}});
  box.addEventListener('click',e=>{const c=e.target.closest('[data-g]'),r=e.target.closest('.vr-ar');if(c){g=c.dataset.g;draw()}else if(r)step(+r.dataset.v)});
  $('vq').addEventListener('input',draw);$('vso').addEventListener('change',draw);
  const font=()=>{if($('vr-font'))return;const l=document.createElement('link');l.id='vr-font';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)};   // 標題字體只有這一頁用，打開才載
  const once=()=>{if(location.hash!=='#vinyl')return;font();setTimeout(()=>{if(cur<0)draw();else if(V.length){go(V.includes(cur)?cur:V[0],1);tilt()}},60)};
  draw();addEventListener('hashchange',once);once();
})();
