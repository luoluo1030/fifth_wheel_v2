/* fw-films：博物館「🎬 光影放映室」（#films，2026-12-19）
   - 資料：資料 repo 的 films 集合 → 匯出成 const FM=[...]（海報在網站 films/<id>.jpg，2:3，旁邊有 _thumb_400w／_full_1200w.webp）
     id n(片名) on(原文名) k(anime 動畫／movie 電影／drama 影集／variety 綜藝) yr(上映年) sea(季數／集數，例如 第二季)
     st(done 看完／watching 追劇中) ed(看完日期 YYYY、YYYY-MM 或 YYYY-MM-DD) who(l/n/b) rate(0.5～5) plat(在哪看)
     one(一句短評) note(長心得) spo(true＝心得有雷，先摺起來) tags[] link(預告片 https) img
     私人筆記 priv 本來就不匯出
   - 版面：老電影院。銀幕投「最近看完」的一部，追劇中的放在老電視裡，下方是攤開的一捲橫向膠卷時間軸（依看完月份分段，追劇中的在最前面）
     篩選：類型頁籤、誰看的、看完年份、評分、搜尋
   - 點海報打開膠卷邊框的檢視窗；有雷的心得要按按鈕才顯示
   - 同一份資料另外寫成 films/fm.json，給博物館遊戲 1F 影音館的電視讀
   - ?mock=true 且沒有資料時用內建示範資料；?fdemo=1 一律用示範資料（自動測試用，有真的資料之後也測得到） */
(()=>{
  const box=document.getElementById('filmroom');if(!box)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const IMG=(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u;
  const IMGA=(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(u,s):`src="${u}"`;
  const GHV='https://luoluo1030.github.io/fifth_wheel_v2/',fx=p=>typeof p==='string'&&p.startsWith('films/')?GHV+p:p;
  const WN={l:'珞珞',n:'諾琳',b:'一起看'};
  const K={anime:['🌸','動畫'],movie:['🎬','電影'],drama:['📺','影集'],variety:['🎤','綜藝']},KO=Object.keys(K);
  const demo=()=>[
    {id:'f1',n:'葬送的芙莉蓮',on:'葬送のフリーレン',k:'anime',yr:'2023',sea:'第一季',st:'done',ed:'2026-12-14',who:'b',rate:5,plat:'巴哈姆特動畫瘋',one:'後勁超強，每一集都在講「時間」。',note:'本來以為是很普通的冒險故事，結果看到辛美爾的回憶就整個淚崩。我們開台一起看的那集，聊天室也全部在哭。\n最喜歡的是一級魔法使考試篇，每個角色都很有魅力。',spo:true,tags:['奇幻','催淚','開台一起看'],link:'https://www.youtube.com/'},
    {id:'f2',n:'你想活出怎樣的人生',on:'君たちはどう生きるか',k:'movie',yr:'2023',st:'done',ed:'2026-11-30',who:'l',rate:4,plat:'電影院',one:'看不太懂，但畫面美到不想眨眼。',tags:['吉卜力','奇幻']},
    {id:'f3',n:'黑暗榮耀',k:'drama',yr:'2022',sea:'全 16 集',st:'done',ed:'2026-10',who:'n',rate:4.5,plat:'Netflix',one:'一口氣追完，宋慧喬的眼神太可怕了。',note:'復仇計畫一步一步收網的感覺超爽，最後一集的結局有點意外。',spo:true,tags:['復仇','韓劇']},
    {id:'f4',n:'這！就是街舞',k:'variety',yr:'2024',sea:'第六季',st:'watching',who:'n',plat:'YouTube',one:'每週等更新，隊長們互相嗆聲好好笑。',tags:['舞蹈','競技']},
    {id:'f5',n:'間諜家家酒',on:'SPY×FAMILY',k:'anime',yr:'2022',sea:'第二季',st:'watching',who:'l',plat:'Netflix',one:'安妮亞每一集都在偷走我的心。',tags:['喜劇','家庭']},
    {id:'f6',n:'奧本海默',on:'Oppenheimer',k:'movie',yr:'2023',st:'done',ed:'2026-08-20',who:'b',rate:4,one:'三個小時完全不覺得長，音效震到椅子在抖。',tags:['傳記','歷史']},
    {id:'f7',n:'玩命關頭',on:'Fast & Furious',k:'movie',yr:'2001',st:'done',ed:'2026-06',who:'l',rate:3,one:'重溫第一集，那時候的車好復古。',tags:['動作','重溫']},
    {id:'f8',n:'綜藝玩很大',k:'variety',yr:'2013',st:'done',ed:'2026-05',who:'b',rate:3.5,one:'吃飯配這個剛剛好。',tags:['台綜','下飯']}];
  const SRC=(typeof FM!=='undefined'&&Array.isArray(FM))?FM:[];
  const ALL=(/[?&]fdemo=1\b/.test(location.search)?demo():SRC.length?SRC:/[?&]mock=true\b/.test(location.search)?demo():[]).filter(f=>f&&f.n)
    .map(f=>({...f,k:K[f.k]?f.k:'movie',st:f.st==='watching'?'watching':'done',tags:Array.isArray(f.tags)?f.tags.filter(Boolean):[],img:fx(f.img)}));
  // 銀幕（內容投在上面）和放映機，沒有片單時也會擺著
  const scr=h=>`<div class="fm-cq"><div class="fm-scr"><i class="fm-crest" aria-hidden="true"></i><div class="fm-pic">${h}</div></div></div>`,PROJ='<div class="fm-proj" aria-hidden="true"></div>';
  if(!ALL.length){box.innerHTML=scr('<p class="fm-soon">放映室的片單整理中，很快就開演！</p>')+`<div class="fm-row">${PROJ}</div>`;return}

  // 沒有海報時用片名畫一張色塊海報（同一部片顏色固定）
  const HUE=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
  const dTxt=d=>{const m=/^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(d||'');if(!m)return '';return m[1]+' 年'+(m[2]?` ${+m[2]} 月`:'')+(m[3]?` ${+m[3]} 日`:'')};
  const stars=r=>{if(!(r>0))return '';const f=Math.floor(r),h=r-f>=.5;return `<span class="fm-stars" role="img" aria-label="${r} 顆星">${'★'.repeat(f)}${h?'<i>★</i>':''}${'☆'.repeat(5-f-(h?1:0))}</span>`};
  const poster=(f,sz)=>f.img?`<img ${IMGA(E(f.img),sz)} alt="" loading="lazy" decoding="async">`
    :`<span class="fm-blank" style="--h:${HUE(f.n)}"><span aria-hidden="true">${K[f.k][0]}</span><b>${E(f.n)}</b>${f.on?`<small>${E(f.on)}</small>`:''}</span>`;
  const kTag=f=>`<span class="fm-k fm-k-${f.k}">${K[f.k][0]} ${K[f.k][1]}</span>`;
  // 看完的照日期新到舊；追劇中的排最前面
  const byDate=(a,b)=>String(b.ed||'').localeCompare(String(a.ed||''));
  const done=ALL.filter(f=>f.st==='done').sort(byDate),watching=ALL.filter(f=>f.st==='watching');
  const latest=done.find(f=>f.ed)||done[0];

  // ---------- 銀幕投最近看完的一部，追劇中的放在老電視裡 ----------
  const now=()=>latest?scr(`<button type="button" class="fm-now" data-f="${E(latest.id)}"><span class="fm-now-p">${poster(latest,'(max-width:760px) 40vw, 260px')}</span>
      <span class="fm-now-t"><small>最近看完</small><b>${E(latest.n)}</b>${latest.on?`<i>${E(latest.on)}</i>`:''}
      <span class="fm-now-m">${kTag(latest)}${latest.rate?stars(latest.rate):''}${latest.ed?`<span>${E(dTxt(latest.ed))}</span>`:''}${latest.who?`<span>${E(WN[latest.who])}</span>`:''}</span>
      ${latest.one?`<q>${E(latest.one)}</q>`:''}</span></button>`):'';
  const tvs=()=>watching.length?`<div class="fm-watch"><h4>追劇中</h4><ul>${watching.map(f=>`<li><button type="button" class="fm-tv" data-f="${E(f.id)}"><span class="fm-tvs">${poster(f,'220px')}</span><b>${E(f.n)}</b><small>${E([K[f.k][1],f.sea,WN[f.who]].filter(Boolean).join('・'))}</small></button></li>`).join('')}</ul></div>`:'';
  const F={k:'',who:'',yr:'',rate:0,q:''};
  const WHOS=[...new Set(ALL.map(f=>f.who).filter(w=>WN[w]))];
  const YRS=[...new Set(done.map(f=>String(f.ed||'').slice(0,4)).filter(y=>/^\d{4}$/.test(y)))].sort().reverse();
  const cnt=k=>ALL.filter(f=>!k||f.k===k).length;
  box.innerHTML=now()+`<div class="fm-row">${PROJ}<div class="fm-side">${tvs()}<div class="fm-tabs" role="tablist" aria-label="放映室分類"><button type="button" role="tab" data-ft="" aria-selected="true">🎞 全部 <small>${cnt('')}</small></button>${KO.filter(k=>cnt(k)).map(k=>`<button type="button" role="tab" data-ft="${k}" aria-selected="false">${K[k][0]} ${K[k][1]} <small>${cnt(k)}</small></button>`).join('')}</div>
    <div class="fm-bar">${WHOS.length>1?`<div class="cdchips" role="group" aria-label="誰看的"><button type="button" class="chip" data-fc="who" data-v="" aria-pressed="true">全部</button>${WHOS.map(w=>`<button type="button" class="chip" data-fc="who" data-v="${w}" aria-pressed="false">${WN[w]}</button>`).join('')}</div>`:''}
      ${YRS.length>1?`<label class="fm-sel"><span>看完年份</span><select data-fs="yr"><option value="">全部</option>${YRS.map(y=>`<option value="${y}">${y}</option>`).join('')}</select></label>`:''}
      <label class="fm-sel"><span>評分</span><select data-fs="rate"><option value="0">全部</option><option value="5">★5 神作</option><option value="4">★4 以上</option><option value="3">★3 以上</option></select></label>
      <label class="fm-q"><span class="sr-only">搜尋片名、標籤</span><input type="search" data-fs="q" placeholder="🔍 搜尋片名、季數、標籤" maxlength="40"></label></div></div></div>
    <div id="fmbody" aria-live="polite"></div>
    <dialog class="fm-dlg" id="fmdlg" aria-label="影片檢視"><div id="fmview"></div></dialog>`;
  const body=box.querySelector('#fmbody'),dlg=box.querySelector('#fmdlg'),view=box.querySelector('#fmview');
  // 搜尋不分大小寫、全形、空格；「第二季」「第 2 季」當成同一種寫法
  const CN='零一二三四五六七八九',num=s=>/^\d+$/.test(s)?+s:s.includes('十')?(CN.indexOf(s.split('十')[0]||'一')*10+Math.max(0,CN.indexOf(s.split('十')[1]||'零'))):CN.indexOf(s);
  const Z=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s+/g,'').replace(/第([一二三四五六七八九十]{1,3}|\d+)(?=[季部期集])/g,(m,n)=>'第'+num(n));
  const hit=(f,q)=>!q||[f.n,f.on,f.plat,f.sea,...f.tags].some(x=>Z(x).includes(q));
  const list=()=>{const q=Z(F.q);
    return [...watching,...done].filter(f=>(!F.k||f.k===F.k)&&(!F.who||!f.who||f.who===F.who||f.who==='b')&&(!F.yr||String(f.ed||'').startsWith(F.yr))&&(!F.rate||(f.rate||0)>=F.rate)&&hit(f,q))};
  // 海報牆不用格子：做成一捲橫向膠卷，依看完月份排成時間軸（左邊最新），追劇中的放在最前面「上映中」
  const frame=f=>`<button type="button" class="fm-fr" data-f="${E(f.id)}" aria-label="${E(f.n+'，'+K[f.k][1]+(f.rate?`，${f.rate} 顆星`:''))}"><span class="fm-p">${poster(f,'(max-width:760px) 38vw, 170px')}</span>
    <span class="fm-cap"><b>${E(f.n)}</b><span>${K[f.k][0]} ${f.rate?stars(f.rate):''}</span></span></button>`;
  const ym=f=>/^\d{4}-\d{2}/.test(f.ed||'')?f.ed.slice(0,7):/^\d{4}/.test(f.ed||'')?f.ed.slice(0,4):'';
  const ymTxt=k=>k==='now'?'上映中':!k?'更早以前':k.length===4?k+' 年':`${k.slice(0,4)}.${k.slice(5,7)}`;
  const render=()=>{const L=list(),G=[];
    for(const f of L){const k=f.st==='watching'?'now':ym(f);const g=G[G.length-1];if(g&&g.k===k)g.L.push(f);else G.push({k,L:[f]})}
    body.innerHTML=L.length?`<div class="fm-reel"><i class="fm-roll" aria-hidden="true"></i><i class="fm-roll fm-roll2" aria-hidden="true"></i><button type="button" class="fm-nav" data-fn="-1" aria-label="往新的片捲">◀</button>
      <div class="fm-strip-h" tabindex="0" role="region" aria-label="片單膠卷，左右捲動">${G.map(g=>`<div class="fm-grp"><span class="fm-ym${g.k==='now'?' now':''}">${ymTxt(g.k)}</span><div class="fm-frs">${g.L.map(frame).join('')}</div></div>`).join('')}<span class="fm-tail" aria-hidden="true">THE END</span></div>
      <button type="button" class="fm-nav" data-fn="1" aria-label="往舊的片捲">▶</button></div><p class="small fm-hint">共 ${L.length} 部・左右滑動膠卷，越右邊越早看的</p>`
      :window.FWnone('films',F.q);
    box.querySelectorAll('[data-ft]').forEach(b=>b.setAttribute('aria-selected',b.dataset.ft===F.k))};
  // 滑鼠滾輪直向捲動時，改成橫向捲膠卷
  body.addEventListener('wheel',e=>{const h=e.target.closest('.fm-strip-h');if(!h||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    const max=h.scrollWidth-h.clientWidth;if(max<=0)return;const x=h.scrollLeft+e.deltaY;if((e.deltaY<0&&h.scrollLeft<=0)||(e.deltaY>0&&h.scrollLeft>=max))return;e.preventDefault();h.scrollLeft=x},{passive:false});
  box.addEventListener('click',e=>{const t=e.target.closest('[data-ft]');if(t){F.k=t.dataset.ft;render();return}
    const n=e.target.closest('[data-fn]');if(n){const h=body.querySelector('.fm-strip-h');h&&h.scrollBy({left:+n.dataset.fn*h.clientWidth*.8,behavior:'smooth'});return}
    const c=e.target.closest('[data-fc]');if(c){F[c.dataset.fc]=c.dataset.v;box.querySelectorAll(`[data-fc="${c.dataset.fc}"]`).forEach(x=>x.setAttribute('aria-pressed',x===c));render();return}
    const f=e.target.closest('[data-f]');if(f&&!dlg.contains(f))open(f.dataset.f)});
  box.addEventListener('input',e=>{const s=e.target.closest('[data-fs]');if(!s)return;F[s.dataset.fs]=s.dataset.fs==='rate'?+s.value:s.value;render()});
  render();

  // ---------- 檢視窗（膠卷邊框） ----------
  const open=id=>{const f=ALL.find(x=>x.id===id);if(!f)return;window.FWseen?.('films',f.id,f.n,f.img);view.dataset.id=id;
    const dl=[['類型',K[f.k][1]],['上映',f.yr&&f.yr+' 年'],['季數／集數',f.sea],['在哪看',f.plat],['誰看的',WN[f.who]],[f.st==='watching'?'狀態':'看完',f.st==='watching'?'追劇中':dTxt(f.ed)]].filter(x=>x[1]);
    const note=f.note?(f.spo?`<div class="fm-spo"><button type="button" class="btn" data-fspo aria-expanded="false">⚠️ 心得有雷，點我展開</button><p class="fm-note" hidden>${E(f.note)}</p></div>`:`<p class="fm-note">${E(f.note)}</p>`):'';
    view.innerHTML=`<div class="fm-strip"><div class="fm-v"><div class="fm-big">${f.img?`<a href="${E(IMG(f.img,'f'))}" target="_blank" rel="noopener"><img src="${E(IMG(f.img,'f'))}" alt="${E(f.n)} 海報" decoding="async"></a>`:poster(f)}</div>
      <div class="fm-vi">${kTag(f)}<h3>${E(f.n)}</h3>${f.on?`<p class="fm-on">${E(f.on)}</p>`:''}${f.rate?`<p class="fm-rate">${stars(f.rate)} <small>${f.rate} / 5</small></p>`:''}
      ${f.one?`<p class="fm-one">${E(f.one)}</p>`:''}<dl>${dl.map(([k,v])=>`<dt>${k}</dt><dd>${E(v)}</dd>`).join('')}</dl>${note}${window.FWmo?.film(f)||''}
      ${window.FWrel?.forFilm?.(f)||''}${f.tags.length?`<p class="fm-tg">${f.tags.map(t=>`<span>#${E(t)}</span>`).join('')}</p>`:''}
      <div class="fm-ctl">${f.link&&/^https:\/\//.test(f.link)?`<a class="btn p" href="${E(f.link)}" target="_blank" rel="noopener">▶ 看預告</a>`:''}<button class="btn" type="button" data-fx>關閉</button></div></div></div></div>`;
    if(!dlg.open){try{dlg.showModal()}catch(e){dlg.setAttribute('open','')}}window.FW?.sfx?.('slide')};
  view.addEventListener('click',e=>{if(e.target.closest('[data-fx]')){dlg.close();return}
    const s=e.target.closest('[data-fspo]');if(s){const p=s.nextElementSibling;p.hidden=!p.hidden;s.setAttribute('aria-expanded',String(!p.hidden));s.textContent=p.hidden?'⚠️ 心得有雷，點我展開':'收起心得'}});
  dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
  dlg.addEventListener('close',()=>{view.innerHTML=''});
  // ?film=<id>#films 可以直接打開某一部（博物館遊戲 1F 影音館的電視會連過來）
  let did=false;const deep=()=>{if(did||location.hash!=='#films')return;const id=new URLSearchParams(location.search).get('film');if(id){did=true;setTimeout(()=>open(id),80)}};
  addEventListener('hashchange',deep);deep();
  // 從原聲帶回來（上一頁或「相關動畫」）時，重新打開剛才那一部
  let ret='';view.addEventListener('click',e=>{const a=e.target.closest('[data-fwv]');if(a){ret=view.dataset.id;dlg.close()}});
  addEventListener('hashchange',()=>{if(location.hash==='#films'&&ret){const id=ret;ret='';setTimeout(()=>{if(!dlg.open)open(id)},80)}});
  window.FWfilms={list:()=>ALL.slice(),open:id=>{ret='';open(id)}};
})();
