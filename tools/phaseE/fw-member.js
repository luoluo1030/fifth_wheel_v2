/* fw-member：兩位主播的成員頁（#m/l 珞珞、#m/n 諾琳；頁面 id 是 m-l、m-n）
   - 自介、暱稱、頻道連結、下次開台、直播中：直接從「關於伍輪」的主播卡片（#crew .pc[data-ch]）讀，後台改卡片這裡就跟著變
   - 自動整理：遊戲庫（FWG.G／G2，h 是分鐘）、最近評論（FWR）、最近直播（streams.json）、精華（HL 的 p 名單）、歌回（SG，諾琳）、追蹤數（MK／MK2）
   - 樣子（2026-12-30）：石牆展間（fw-room.css）＋金框裡自己的房間＋釘滿便條的布告板，樣式在 fw-memberroom.css；房間、人物沿用「走進房間」的圖（assets/about/），人站的位置和 fw-aboutroom.js 的 at、scr 一樣
   - 主程式包在 {} 裡，資料由 build_index_e.py 交出：window.FWG（G、G2、cover、PG、AL、D={HL,SG,MK,MK2}）、window.FWR */
(()=>{
  const SRC=window.FWG;if(!SRC||!SRC.G)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const D=SRC.D||{};
  const M={l:{ch:'luoluo1030',name:'珞珞',G:SRC.G,mk:D.MK},n:{ch:'noreen_cani',name:'諾琳',G:SRC.G2,mk:D.MK2}};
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
  // 房間圖（1536×1024）上的位置：螢幕 [左,上,寬,高,畫面]；人站的地方依凌晨、白天、傍晚、晚上、開台
  const RM={l:{scr:[[660,408,168,112,'run'],[526,416,126,108,'hall'],[836,416,126,108,'chat'],[1154,398,107,88,'ufo']],at:[[217,800],[235,878],[262,872],[290,884],[764,884]]},
    n:{scr:[[604,418,158,102,'song'],[771,418,156,102,'tile']],at:[[217,800],[262,882],[240,874],[217,800],[764,884]]}};
  const pic=(k,live,name)=>{const r=RM[k],v=(a,n)=>a.map((x,i)=>`--${n[i]}:${x}`).join(';');
    return `<div class="mb-pic${live?' live':''}" role="img" aria-label="${E(name)}的房間"><div class="mb-rm" style="${r.at.map(([x,y],i)=>`--x${i}:${x};--y${i}:${y}`).join(';')}"><i class="mb-sky"></i>${r.scr.map(c=>`<i class="mb-scr" style="${v(c.slice(0,4),'xywh')};background-image:url(assets/about/s_${c[4]}.webp)"></i>`).join('')}<img src="assets/about/room_${k}.webp" alt="" width="1536" height="1024" loading="lazy">${live?'':`<img class="mb-chair" src="assets/about/chair_${k}.webp" alt="" loading="lazy">`}<i class="mb-man" style="background-image:url(assets/about/man_${k}.webp)"></i></div></div>`};
  const secs={};
  for(const k of ['l','n']){const s=document.createElement('section');s.className='band page rm-room mbp';s.id='m-'+k;s.innerHTML='<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap" data-mb></div><div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"></div>';crew.after(s);secs[k]=s;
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
    <h2 class="rm-t">${E(q('h3')?.textContent||m.name)}${q('.enm')?`<small>${E(q('.enm').textContent)}</small>`:''}</h2>
    <div class="mbtop"><div class="mbid" hidden></div><div class="mbr">${pic(k,live,m.name)}<div class="mbh">
      ${q('.pcr')?`<span class="pcr">${E(q('.pcr').textContent)}</span>`:''}${live?'<a class="mbx" href="#live">直播中，去看 →</a>':''}
      ${q('.intro')?`<p class="intro">${E(q('.intro').textContent.trim())}</p>`:''}
      <div class="mbf">${q('.names')?`<span><b>暱稱</b> <span class="names">${q('.names').innerHTML}</span></span>`:''}<span><b>下次開台</b> ${E(q('#pcnx-'+k)?.textContent||'—')}</span></div>
      ${q('.pcs')?.outerHTML||''}</div></div></div>
    <div class="mb-bd"><div class="mbg">
      ${mk.length?`<div class="fbox"><h3>各平台追蹤數</h3><div class="mbk"><div class="tot"><span>${mk.length} 個平台合計</span><b>${mkTot>=10000?'約 '+(mkTot/10000).toFixed(1)+' 萬':mkTot.toLocaleString('en-US')}</b></div>${mk.map(([p,v])=>`<div><span>${p}</span><b>${p==='X'&&m.mk.xShown?E(m.mk.xShown):v.toLocaleString('en-US')}</b></div>`).join('')}</div>${m.mk.date?`<p class="small" style="margin:8px 0 0">資料期間 ${E(D.span(m.mk))}・合計是各平台相加，未去除重複追蹤的人</p>`:''}</div>`:''}
      <div class="fbox gm"><h3>遊戲庫</h3><div class="mbs"><div><b>${games.length}</b><span>款遊戲</span></div><div><b>${played}</b><span>款玩過</span></div><div><b>${HR(tot)}</b><span>小時</span></div></div>
        ${top.length?`<h4 style="margin:6px 0">玩最久的 5 款</h4><ul class="mbl">${top.map(g=>`<li><span class="mbc">${COV(g)}</span><div><b>${E(g.n)}</b><small>${HR(g.h)} 小時</small></div></li>`).join('')}</ul>`:''}
        <p style="margin:10px 0 0"><a href="#games">去遊戲收藏館 →</a>・<a href="#games-roll">抽一款</a></p></div>
      <div class="fbox"><h3>最近的評論</h3>${rv.length?`<ul class="mbl">${rv.map(r=>`<li><div><b>${E(gn(r.id)||r.t||'')}</b>${r.s?`<small>「${E(String(r.s).slice(0,80))}」</small>`:''}<small>${E(r.d||'')}${r.r?'・<span>'+E(r.r)+' 分</span>':''}</small></div></li>`).join('')}</ul><p style="margin:10px 0 0"><a href="#kuso">去糞作鑑定所 →</a></p>`:'<p class="lvo">還沒有評論。</p>'}</div>
      <div class="fbox"><h3>最近直播</h3>${ss.length?`<ul class="mbl">${ss.map(x=>`<li><div><b>${E(x.title||'直播')}</b><small>${E(dt(x.start))}${x.game?'・'+E(x.game):''}${x.min?'・'+Math.round(x.min/60*10)/10+' 小時':''}</small></div>${https(x.vod)?`<a href="${E(x.vod)}" target="_blank" rel="noopener">▶ VOD</a>`:''}</li>`).join('')}</ul>`:'<p class="lvo">下播後會自動出現在這裡。</p>'}<p style="margin:10px 0 0"><a href="#live">去直播卡片 →</a></p></div>
      ${k==='n'?`<div class="fbox sg"><h3>歌回</h3>${sg.length?`<div class="mbs"><div><b>${sg.length}</b><span>首歌</span></div><div><b>${perf.length}</b><span>次演唱</span></div></div>${perf.length?`<h4 style="margin:6px 0">最近唱的歌</h4><ul class="mbl">${perf.slice(0,5).map(p=>`<li><div><b>${E(p.t)}</b><small>${E(p.a||'')}${p.d?'・'+E(p.d):''}</small></div>${https(p.u)?`<a href="${E(p.u)}" target="_blank" rel="noopener">▶</a>`:''}</li>`).join('')}</ul>`:''}`:'<p class="lvo">歌回紀錄整理中。</p>'}<p style="margin:10px 0 0"><a href="#songs">去歌回典藏廳 →</a>・<a href="#songform">我想聽這首</a></p></div>`:''}
      ${hl.length?`<div class="fbox"><h3>精華</h3><div class="mbt">${hl.map(h=>`<a href="${E(h.url)}" target="_blank" rel="noopener">${yt(h.url)?`<img src="https://i.ytimg.com/vi/${yt(h.url)}/hqdefault.jpg" alt="" loading="lazy">`:''}<b>${E(h.title)}</b></a>`).join('')}</div><p style="margin:10px 0 0"><a href="#clips">更多精華 →</a></p></div>`:''}
    </div></div>`;
    const id=CL.find(x=>x&&x.k===k&&x.n);if(id&&window.FWBadge){const b=box.querySelector('.mbid');b.append(FWBadge.make(id));b.hidden=false}}
  const show=()=>{const h=location.hash.slice(1);const k=h==='m/l'||h==='m-l'?'l':h==='m/n'||h==='m-n'?'n':'';if(k)draw(k).catch(()=>{}).then(()=>document.documentElement.classList.remove('fw-boot'))};
  addEventListener('hashchange',show);
  if(/^#m[\/-][ln]$/.test(location.hash)){dispatchEvent(new HashChangeEvent('hashchange'))}
})();
