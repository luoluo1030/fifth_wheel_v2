/* 參觀設定抽屜（2026-12-31，外部精修 R08-18、R08-19）。設定值在 fw-prefs0.js 的 FWP，只存在這台裝置。
   - 入口：上方工具列、手機選單、頁尾的「⚙ 參觀設定」，或任何 [data-prefs] 按鈕
   - 省流量：圖片先給 400 寬的小圖、不自動下載 3D 模型、背景動畫停下來；彈窗裡多一顆「載入高畫質照片」 */
{const FW=window.FW,P=window.FWP,E=FWK.E;P.css();
  const G=[['fs','文字大小',[[0,'標準'],[1,'放大'],[2,'特大']]],['mo','動畫',[[0,'完整'],[1,'簡化'],[2,'關閉']]],['li','展館光線',[['auto','自動'],['day','白天'],['night','夜晚']]],['hq','圖片品質',[[0,'原始'],[1,'省流量']]]];
  const NOTE={mo:'裝置設定了「減少動態效果」時，會照裝置的設定。',li:'自動會跟著台北時間換白天、傍晚、夜晚和凌晨。',hq:'省流量會先給小圖，不自動下載 3D 模型，背景動畫也會停下來。'};
  const bgOn=()=>P.p.bg??!!FW.sfxOn?.();FW.bgOn=bgOn;
  const d=document.createElement('dialog');d.id='fw-prefs';d.setAttribute('aria-labelledby','fw-pft');document.body.append(d);
  const sw=(k,n,on)=>`<button type="button" class="pf-sw" role="switch" aria-checked="${on}" data-pfs="${k}">${n}<i aria-hidden="true"></i></button>`;
  const draw=()=>{const p=P.p,o=FW.seen.get(),en=FWK.lang()==='en',ae=d.contains(document.activeElement)&&document.activeElement.dataset;
    const b=d.querySelector('.pf')||d.appendChild(Object.assign(document.createElement('div'),{className:'pf'}));
    const seg=([k,n,L])=>`<fieldset><legend>${n}</legend><div class="pf-seg">${L.map(([v,t])=>`<button type="button" data-pf="${k}" data-pv="${v}" aria-pressed="${String(p[k])===String(v)}">${t}</button>`).join('')}</div>${NOTE[k]?`<p>${NOTE[k]}</p>`:''}</fieldset>`;
    b.innerHTML=`<h3 id="fw-pft">參觀設定</h3><p>只存在這台裝置，換到別的展館或重新整理都會記得。</p>${G.slice(0,2).map(seg).join('')}
      <fieldset><legend>聲音</legend>${sw('bg','背景音樂與環境聲',bgOn())}<label><span>背景音量</span><input type="range" min="0" max="100" step="5" value="${p.bv}" data-pfr="bv"><output>${p.bv}%</output></label>
      ${sw('sfx','操作音效',!!FW.sfxOn?.())}<label><span>音效音量</span><input type="range" min="0" max="100" step="5" value="${p.sv}" data-pfr="sv"><output>${p.sv}%</output></label><p>背景聲音是音樂動態的車聲和黑膠的唱針聲；Spotify 和影片的音量請在播放器裡調。</p></fieldset>
      ${G.slice(2).map(seg).join('')}
      <fieldset data-noi18n><legend>${en?'Language':'語言'}</legend><div class="pf-seg">${[['zh','中文'],['en','English']].map(([v,t])=>`<button type="button" data-pf="lang" data-pv="${v}" aria-pressed="${en===(v==='en')}">${t}</button>`).join('')}</div></fieldset>
      <fieldset><legend>瀏覽紀錄</legend>${sw('seen','記住我看過的館藏和逛到哪裡',!o.off)}<p class="pf-n"><button type="button" class="btn" data-pfs="clr"${o.L.length||FWK.get('fw-last',null)?'':' disabled'}>清除瀏覽紀錄</button><span role="status"></span></p></fieldset>
      <p class="pf-e"><button type="button" class="btn" data-pfs="def">恢復預設值</button><button type="button" class="btn p" data-pfs="x">完成</button></p>`;
    if(ae)d.querySelector(ae.pf?`[data-pf="${ae.pf}"][data-pv="${ae.pv}"]`:ae.pfs?`[data-pfs="${ae.pfs}"]`:'x-x')?.focus({preventScroll:true})};
  const open=()=>{draw();if(!d.open)d.showModal()};P.open=open;
  const say=t=>{const s=d.querySelector('.pf-n span');if(s)s.textContent=t};
  d.addEventListener('click',e=>{if(e.target===d){d.close();return}const b=e.target.closest('[data-pf],[data-pfs]');if(!b)return;const k=b.dataset.pf,v=b.dataset.pv,s=b.dataset.pfs;
    if(k==='lang'){FW.i18n.set(v);setTimeout(draw,60);return}
    if(k)P.set({[k]:k==='li'?v:+v});
    if(s==='x'){d.close();return}
    if(s==='bg')P.set({bg:!bgOn()});if(s==='sfx'){if(P.p.bg==null)P.set({bg:bgOn()});FW.sfxToggle()}   // 分開調之後，兩個開關互不影響
    if(s==='seen'){const o=FW.seen.get();FW.seen.set({off:!o.off,L:o.off?[]:[]});if(!o.off)localStorage.removeItem('fw-last')}
    if(s==='clr'){const o=FW.seen.get();FW.seen.set({off:o.off,L:[]});try{localStorage.removeItem('fw-last')}catch(e){}draw();say('已經清除了。');return}
    if(s==='def'){P.set({...P.DEF});if(FW.sfxOn?.())FW.sfxToggle()}
    draw();if(s==='def')d.querySelector('.pf>p').textContent='已經恢復預設值。語言和瀏覽紀錄維持原樣。'});
  d.addEventListener('input',e=>{const k=e.target.dataset.pfr;if(!k)return;P.set({[k]:+e.target.value});e.target.nextElementSibling.textContent=e.target.value+'%'});
  d.addEventListener('change',e=>{if(e.target.dataset.pfr==='sv')FW.sfx?.('tune')});
  document.addEventListener('click',e=>{if(e.target.closest('[data-prefs]')){e.preventDefault();open()}});

  /* ---- 省流量：彈窗裡的「載入高畫質照片」 ---- */
  const T='_thumb_400w.webp',H='_full_1200w.webp';
  const big=x=>{P.full=true;x.querySelectorAll('img,[style*="_thumb_400w"],a[href*="_thumb_400w"]').forEach(n=>{for(const a of['src','href','style']){const v=n.getAttribute(a);if(!v?.includes(T))continue;
      if(a==='src'&&!n.closest('.ts-th,.no-hq')){const o=n.onerror;n.onerror=()=>{n.onerror=o;n.src=v}}n.setAttribute(a,v.replaceAll(T,H))}});x.querySelector(':scope>.fw-hq')?.remove()};
  const add=x=>{if(!P.save()||x===d||x.querySelector(':scope>.fw-hq')||!x.querySelector('[src*="_thumb_400w"],[style*="_thumb_400w"]'))return;
    const b=document.createElement('button');b.type='button';b.className='btn fw-hq';b.textContent='載入高畫質照片';b.onclick=()=>big(x);x.append(b)};
  const look=()=>{if(!P.p.hq)return;const L=[...document.querySelectorAll('dialog[open]')];if(!L.length)P.full=false;L.forEach(add)};
  let t;new MutationObserver(()=>{if(P.p.hq&&!t)t=setTimeout(()=>{t=0;look()},150)}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open']});
  // 隨機小問答（fw4-glue.js）的英文，那支比翻譯先載入，所以放這裡
  FWK.en({'把這份考卷傳給朋友':'Send this quiz to a friend','換一份再考':'Take a new quiz','✅ 考卷連結已複製':'✅ Quiz link copied','連結只帶題目，朋友看不到你的作答和分數。':'The link holds only the questions. Friends cannot see your answers or score.','再考同一份':'Take this one again','清除成績紀錄':'Clear scores','回到考卷':'Back to the quiz','你們的題目和順序一樣，考完再比分數。':'You both get the same questions in the same order. Compare scores afterwards.','開始作答':'Start','改考隨機題目':'Take a random quiz instead',
    '10 題隨機出題，題目來自黑膠、遊戲圖鑑、歌回和動物夥伴。考完可以下載成績卡，也可以把同一份考卷傳給朋友。':'Ten random questions from the vinyl, game, karaoke and pet collections. Download a score card afterwards, or send the same quiz to a friend.'},[[/^歷次成績（(\d+) 次）$/,(m,n)=>`Past scores (${n})`],[/^朋友傳來一份考卷，共 (\d+) 題。$/,(m,n)=>`A friend sent you a quiz with ${n} questions.`],[/^有 (\d+) 題的館藏已經撤下，所以少了幾題。$/,(m,n)=>`${n} questions were dropped because the items are no longer on display.`],[/^(\d+) 分$/,(m,n)=>`${n} pts`]]);
  FWK.en({'參觀設定':'Visit settings','⚙ 參觀設定':'⚙ Visit settings','只存在這台裝置，換到別的展館或重新整理都會記得。':'Saved on this device only. They stay on in every room and after a reload.','文字大小':'Text size','標準':'Standard','放大':'Large','特大':'Extra large','動畫':'Animation','完整':'Full','簡化':'Reduced','關閉':'Off',
    '裝置設定了「減少動態效果」時，會照裝置的設定。':'If your device asks for reduced motion, that setting wins.','聲音':'Sound','背景音樂與環境聲':'Background sound','背景音量':'Background volume','操作音效':'Interface sounds','音效音量':'Interface volume','背景聲音是音樂動態的車聲和黑膠的唱針聲；Spotify 和影片的音量請在播放器裡調。':'Background sound means the train on the music page and the vinyl crackle. Set Spotify and video volume in their own players.',
    '展館光線':'Room lighting','自動':'Auto','白天':'Day','夜晚':'Night','自動會跟著台北時間換白天、傍晚、夜晚和凌晨。':'Auto follows Taipei time through day, dusk, night and the small hours.','圖片品質':'Image quality','原始':'Original','省流量':'Data saver','省流量會先給小圖，不自動下載 3D 模型，背景動畫也會停下來。':'Data saver loads small images first, waits before fetching 3D models and pauses background animation.',
    '瀏覽紀錄':'Browsing history','記住我看過的館藏和逛到哪裡':'Remember what I viewed and where I stopped','清除瀏覽紀錄':'Clear history','已經清除了。':'Cleared.','恢復預設值':'Reset to default','完成':'Done','已經恢復預設值。語言和瀏覽紀錄維持原樣。':'Settings are back to default. Language and history are unchanged.','載入高畫質照片':'Load full-quality photos','繼續參觀':'Continue','不用了':'No thanks','繼續上次的參觀':'Continue your last visit'},[[/^歡迎回來！上次你在(.+)逛到一半，要繼續參觀嗎？$/,(m,a)=>`Welcome back! You stopped halfway through ${FW.i18n.dict[a]||a}. Continue?`],[/^搜尋「(.+)」、看過「(.+)」$/,(m,a,b)=>`Searched “${a}”, viewed “${b}”`],[/^搜尋「(.+)」$/,(m,a)=>`Searched “${a}”`],[/^看過「(.+)」$/,(m,a)=>`Viewed “${a}”`]]);
}
