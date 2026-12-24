/* fw-member：兩位主播的成員頁（#m/l 珞珞、#m/n 諾琳；頁面 id 是 m-l、m-n）
   - 自介、暱稱、頻道連結、下次開台、直播中：直接從「關於伍輪」的主播卡片（#crew .pc[data-ch]）讀，後台改卡片這裡就跟著變
   - 自動整理：遊戲庫（FWG.G／G2，h 是分鐘）、最近評論（FWR）、最近直播（streams.json）、精華（HL 的 p 名單）、歌回（SG，諾琳）、追蹤數（MK／MK2）
   - 主程式包在 {} 裡，資料由 build_index_e.py 交出：window.FWG（G、G2、cover、PG、AL、D={HL,SG,MK,MK2}）、window.FWR */
(()=>{
  const SRC=window.FWG;if(!SRC||!SRC.G)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const D=SRC.D||{};
  const M={l:{ch:'luoluo1030',name:'珞珞',emo:'🦍',G:SRC.G,mk:D.MK},n:{ch:'noreen_cani',name:'諾琳',emo:'🐺',G:SRC.G2,mk:D.MK2}};
  const HR=m=>Math.round((m||0)/60).toLocaleString('en-US');
  const COV=g=>{try{return SRC.cover(g)}catch(e){return ''}};
  const dt=s=>{const d=new Date(s);return isNaN(d)?String(s||'').slice(0,10):d.toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'})};
  const https=u=>/^https:\/\/\S+$/.test(u||'');
  const yt=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/))([\w-]{11})/);return m?m[1]:''};
  // 工作證：museum-crew.json（gen_crew.py 產生，博物館也讀這份）；讀不到或沒公開就不顯示
  let crewData=null;
  const loadCrew=()=>crewData||(crewData=fetch('museum-crew.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(a=>Array.isArray(a)?a:[]).catch(()=>{crewData=null;return []}));
  let streams=null;
  const loadStreams=()=>streams||(streams=fetch('streams.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).then(a=>Array.isArray(a)?a:Array.isArray(a?.list)?a.list:[]).catch(()=>[]));
  const crew=document.getElementById('crew');if(!crew)return;
  const card=k=>crew.querySelector(`.pc[data-ch="${M[k].ch}"]`);
  const st=document.createElement('style');st.textContent=`.mbp .mbh{display:grid;grid-template-columns:auto 1fr;gap:18px 24px;align-items:center;background:var(--card);border:2px solid var(--line);border-radius:22px;box-shadow:6px 6px 0 var(--line);padding:22px;border-top:14px solid var(--c)}
.mbp .mbh img.pcav{width:120px;height:120px;border-radius:50%;border:3px solid var(--line);object-fit:cover}
.mbp .mbh h2{margin:0;font-size:clamp(26px,4vw,40px)}.mbp .mbh .enm{display:block;color:var(--soft);font-weight:700}.mbp .mbh .pcr{display:inline-block;margin-top:6px;background:var(--c);border:2px solid var(--line);border-radius:99px;padding:2px 12px;font-weight:800}
.mbp .mbtop{display:grid;gap:24px}.mbp .mbid{min-width:0}.mbp .mbid[hidden]{display:none}@media(min-width:900px){.mbp .mbtop:has(.mbid:not([hidden])){grid-template-columns:340px minmax(0,1fr);align-items:start}}
.mbp .intro{white-space:pre-line;margin:0;grid-column:1/-1}.mbp .mbf{grid-column:1/-1;display:flex;gap:10px 18px;flex-wrap:wrap;align-items:center}
.mbp .mbf .names span{display:inline-block;margin-right:6px}.mbp .pcs{grid-column:1/-1}.mbp .mbx{display:inline-block;background:#e5383b;color:#fff;font-weight:800;border-radius:99px;padding:3px 12px;border:2px solid var(--line)}
.mbp .mbg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:22px;margin-top:24px;align-items:start}
.mbp .mbs{display:grid;grid-template-columns:repeat(auto-fit,minmax(110px,1fr));gap:10px;margin:0 0 12px}.mbp .mbs div{border:2px solid var(--line);border-radius:14px;padding:10px;text-align:center;background:var(--bg)}
.mbp .mbs b{display:block;font-size:24px}.mbp .mbs span{font-size:13px;color:var(--soft)}
.mbp .mbl{list-style:none;margin:0;padding:0}.mbp .mbl li{display:flex;gap:10px;align-items:center;padding:8px 0;border-top:2px dashed var(--line)}.mbp .mbl li:first-child{border-top:0}
.mbp .mbl .mbc{position:relative;display:block;width:92px;height:43px;flex:none;overflow:hidden;border-radius:8px;background:var(--line)}.mbp .mbl .mbc>*{position:static!important;width:100%!important;height:100%!important;margin:0!important;object-fit:cover;display:block;font-size:9px}.mbp .mbl div{flex:1;min-width:0}.mbp .mbl small{display:block;color:var(--soft)}
.mbp .mbk{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}.mbp .mbk>div{display:flex;justify-content:space-between;border:2px solid var(--line);border-radius:12px;padding:8px 12px;background:var(--bg)}
.mbp .mbk .tot{grid-column:1/-1;background:var(--c)}.mbp .mbt{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:10px}.mbp .mbt a{display:block;text-decoration:none;color:inherit}
.mbp .mbt img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;border:2px solid var(--line)}
@media(max-width:560px){.mbp .mbh{grid-template-columns:1fr;text-align:center}.mbp .mbh img.pcav{margin:0 auto}.mbp .mbf{justify-content:center}}
.pc .mbgo{display:inline-block;margin-top:10px;font-weight:800}`;
  document.head.append(st);
  const secs={};
  for(const k of ['l','n']){const s=document.createElement('section');s.className='band page mbp';s.id='m-'+k;s.innerHTML='<div class="wrap" data-mb></div>';crew.after(s);secs[k]=s;
    SRC.PG?.push('m-'+k);if(SRC.AL)SRC.AL['m/'+k]='m-'+k;
    const c=card(k);if(c&&!c.querySelector('.mbgo'))(c.querySelector('.pcs')||c).insertAdjacentHTML('beforebegin',`<a class="mbgo" href="#m/${k}">看完整介紹 →</a>`)}
  async function draw(k){
    const m=M[k],c=card(k),box=secs[k].querySelector('[data-mb]');if(!c)return;
    const q=s=>c.querySelector(s);
    const live=q('.pclive')&&!q('.pclive').hidden&&getComputedStyle(q('.pclive')).display!=='none';
    const color=c.style.getPropertyValue('--c')||'#ffd23f';secs[k].style.setProperty('--c',color);
    const games=(m.G||[]).filter(g=>g&&g.n);const tot=games.reduce((s,g)=>s+(g.h||0),0);const played=games.filter(g=>g.h>0).length;
    const top=[...games].sort((a,b)=>(b.h||0)-(a.h||0)).slice(0,5);
    const rv=(window.FWR||[]).filter(r=>r&&r.who===m.name).sort((a,b)=>String(b.d||'').localeCompare(String(a.d||''))).slice(0,4);
    const gn=id=>(SRC.GC||[]).find(g=>g.id===id)?.n||'';
    const hl=(D.HL||[]).filter(h=>h&&h.title&&https(h.url)&&((Array.isArray(h.p)&&h.p.includes(m.name))||h.ch===m.ch||h.who===m.name)).slice(0,6);
    const sg=k==='n'?(D.SG||[]).filter(r=>r&&r.t):[];
    const perf=sg.flatMap(r=>(r.p||[]).map(p=>({t:r.t,a:r.a,d:p.d||'',u:p.c||p.u||''}))).sort((a,b)=>b.d.localeCompare(a.d));
    const mk=m.mk&&typeof m.mk==='object'?Object.entries({Twitch:m.mk.twitch,YouTube:m.mk.yt,X:m.mk.x,Instagram:m.mk.ig,Dcard:m.mk.dcard}).filter(([,v])=>typeof v==='number'):[];
    const mkTot=mk.reduce((s,[,v])=>s+v,0);
    const [SL,CL]=await Promise.all([loadStreams(),loadCrew()]);const ss=SL.filter(x=>x&&x.c===m.ch).slice(0,5);
    box.innerHTML=`<p class="fbk"><a href="#crew">← 回關於伍輪</a></p>
    <div class="mbtop"><div class="mbid" hidden></div><div class="mbh">${q('img.pcav')?.outerHTML||`<span style="font-size:80px">${m.emo}</span>`}
      <div><h2>${E(q('h3')?.textContent||m.name)}</h2>${q('.enm')?`<span class="enm">${E(q('.enm').textContent)}</span>`:''}${q('.pcr')?`<span class="pcr">${E(q('.pcr').textContent)}</span>`:''}</div>
      ${q('.intro')?`<p class="intro">${E(q('.intro').textContent.trim())}</p>`:''}
      <div class="mbf">${live?`<a class="mbx" href="#live">🔴 直播中，去看 →</a>`:''}${q('.names')?`<span><b>暱稱</b> <span class="names">${q('.names').innerHTML}</span></span>`:''}<span><b>下次開台</b> ${E(q('#pcnx-'+k)?.textContent||'—')}</span></div>
      ${q('.pcs')?.outerHTML||''}</div></div>
    <div class="mbg">
      ${mk.length?`<div class="fbox"><h3>📊 各平台追蹤數</h3><div class="mbk"><div class="tot"><span>${mk.length} 個平台合計</span><b>${mkTot>=10000?'約 '+(mkTot/10000).toFixed(1)+' 萬':mkTot.toLocaleString('en-US')}</b></div>${mk.map(([p,v])=>`<div><span>${p}</span><b>${p==='X'&&m.mk.xShown?E(m.mk.xShown):v.toLocaleString('en-US')}</b></div>`).join('')}</div>${m.mk.date?`<p class="small" style="margin:8px 0 0">資料期間 ${E(D.span(m.mk))}・合計是各平台相加，未去除重複追蹤的人</p>`:''}</div>`:''}
      <div class="fbox"><h3>🎮 遊戲庫</h3><div class="mbs"><div><b>${games.length}</b><span>款遊戲</span></div><div><b>${played}</b><span>款玩過</span></div><div><b>${HR(tot)}</b><span>小時</span></div></div>
        ${top.length?`<h4 style="margin:6px 0">玩最久的 5 款</h4><ul class="mbl">${top.map(g=>`<li><span class="mbc">${COV(g)}</span><div><b>${E(g.n)}</b><small>${HR(g.h)} 小時</small></div></li>`).join('')}</ul>`:''}
        <p style="margin:10px 0 0"><a href="#games">去遊戲收藏館 →</a>・<a href="#games-roll">🎲 抽一款</a></p></div>
      <div class="fbox"><h3>✍️ 最近的評論</h3>${rv.length?`<ul class="mbl">${rv.map(r=>`<li><div><b>${E(gn(r.id)||r.t||'')}</b>${r.s?`<small>「${E(String(r.s).slice(0,80))}」</small>`:''}<small>${E(r.d||'')}${r.r?'・⭐ '+E(r.r):''}</small></div></li>`).join('')}</ul><p style="margin:10px 0 0"><a href="#kuso">去糞作鑑定所 →</a></p>`:'<p class="lvo">還沒有評論。</p>'}</div>
      <div class="fbox"><h3>📼 最近直播</h3>${ss.length?`<ul class="mbl">${ss.map(x=>`<li><div><b>${E(x.title||'直播')}</b><small>${E(dt(x.start))}${x.game?'・'+E(x.game):''}${x.min?'・'+Math.round(x.min/60*10)/10+' 小時':''}</small></div>${https(x.vod)?`<a href="${E(x.vod)}" target="_blank" rel="noopener">▶ VOD</a>`:''}</li>`).join('')}</ul>`:'<p class="lvo">下播後會自動出現在這裡。</p>'}<p style="margin:10px 0 0"><a href="#live">去直播卡片 →</a></p></div>
      ${k==='n'?`<div class="fbox"><h3>🎤 歌回</h3>${sg.length?`<div class="mbs"><div><b>${sg.length}</b><span>首歌</span></div><div><b>${perf.length}</b><span>次演唱</span></div></div>${perf.length?`<h4 style="margin:6px 0">最近唱的歌</h4><ul class="mbl">${perf.slice(0,5).map(p=>`<li><div><b>${E(p.t)}</b><small>${E(p.a||'')}${p.d?'・'+E(p.d):''}</small></div>${https(p.u)?`<a href="${E(p.u)}" target="_blank" rel="noopener">▶</a>`:''}</li>`).join('')}</ul>`:''}`:'<p class="lvo">歌回紀錄整理中。</p>'}<p style="margin:10px 0 0"><a href="#songs">去歌回典藏廳 →</a>・<a href="#songform">🎤 我想聽這首</a></p></div>`:''}
      ${hl.length?`<div class="fbox"><h3>🎬 精華</h3><div class="mbt">${hl.map(h=>`<a href="${E(h.url)}" target="_blank" rel="noopener">${yt(h.url)?`<img src="https://i.ytimg.com/vi/${yt(h.url)}/hqdefault.jpg" alt="" loading="lazy">`:''}<b>${E(h.title)}</b></a>`).join('')}</div><p style="margin:10px 0 0"><a href="#clips">更多精華 →</a></p></div>`:''}
    </div>`;
    const id=CL.find(x=>x&&x.k===k&&x.n);if(id&&window.FWBadge){const b=box.querySelector('.mbid');b.append(FWBadge.make(id));b.hidden=false}}
  const show=()=>{const h=location.hash.slice(1);const k=h==='m/l'||h==='m-l'?'l':h==='m/n'||h==='m-n'?'n':'';if(k)draw(k).catch(()=>{})};
  addEventListener('hashchange',show);
  if(/^#m[\/-][ln]$/.test(location.hash)){dispatchEvent(new HashChangeEvent('hashchange'))}
})();
