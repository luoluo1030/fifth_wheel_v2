/* fw-mkit：Media Kit 獨立頁（#mediakit）＋列印／存成 PDF
   - 追蹤數、合作類型、合作流程、聯絡信箱、過往合作、受眾輪廓、媒體素材包：打開頁面時從首頁「合作與委託」（#biz）複製一份，後台改了這裡就跟著變；
     過往合作、受眾輪廓沒有資料（#cases／#aud 是 hidden）就不顯示
   - 另外自動算：遊戲庫、遊戲時數、評論、歌曲、直播紀錄（streams.json）、代表精華（HL 勾「首頁」的前 3 支）
   - 首頁「合作與委託」只留重點：下面的過往合作／受眾輪廓／素材包收起來，改放「📄 完整 Media Kit」按鈕 */
(()=>{
  const SRC=window.FWG;const biz=document.getElementById('biz');if(!SRC||!biz)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const D=SRC.D||{};
  const https=u=>/^https:\/\/\S+$/.test(u||'');
  const yt=u=>{const m=String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/))([\w-]{11})/);return m?m[1]:''};
  const SITE='https://luoluo1030.github.io/fifth_wheel_v2/';
  const sec=document.createElement('section');sec.className='band page mkp';sec.id='mediakit';sec.innerHTML='<div class="wrap" data-mk></div>';
  biz.after(sec);SRC.PG?.push('mediakit');
  // 首頁：收起下半部，加按鈕
  const lowWrap=biz.querySelector('#cases')?.closest('.wrap');if(lowWrap&&lowWrap!==biz.querySelector('.wrap.biz'))lowWrap.classList.add('fw-mklow');
  const en=biz.querySelector('a[hreflang="en"]');
  (en?en.parentElement:biz.querySelector('.lede'))?.insertAdjacentHTML('afterend','<p class="fw-mkgo"><a class="btn p" href="#mediakit">📄 完整 Media Kit（過往合作、受眾、素材包，可存成 PDF）→</a></p>');
  const st=document.createElement('style');st.textContent=`#biz .fw-mklow{display:none}.fw-mkgo{margin:0 0 16px}
.mkp .mkh{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:flex-end;border-bottom:4px solid var(--line);padding-bottom:12px;margin-bottom:18px}
.mkp .mkh h2{margin:0}.mkp .mkh p{margin:4px 0 0;color:var(--soft)}.mkp .mka{display:flex;gap:8px;flex-wrap:wrap}
.mkp .mkg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr));gap:22px;align-items:start}
.mkp .mkm{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;margin:0 0 22px}
.mkp .mkm>div{display:flex;gap:14px;align-items:center;border:2px solid var(--line);border-radius:18px;padding:14px;background:var(--card);border-left:12px solid var(--c)}
.mkp .mkm img{width:76px;height:76px;border-radius:50%;border:2px solid var(--line);object-fit:cover;flex:none}.mkp .mkm b{font-size:20px}.mkp .mkm small{display:block;color:var(--soft)}
.mkp .mks{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}.mkp .mks div{border:2px solid var(--line);border-radius:14px;padding:12px;text-align:center;background:var(--bg)}
.mkp .mks b{display:block;font-size:26px}.mkp .mks span{font-size:13px;color:var(--soft)}
.mkp .mkt{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:12px}.mkp .mkt a{text-decoration:none;color:inherit}.mkp .mkt img{width:100%;aspect-ratio:16/9;object-fit:cover;border-radius:10px;border:2px solid var(--line)}
.mkp h3{margin-top:0}.mkp .fbox{margin-bottom:0}
#fw-mkprint{display:none}
@media print{html.fw-mkp body>*{display:none!important}html.fw-mkp body>#fw-mkprint{display:block!important;padding:0 8mm}
#fw-mkprint .mka,#fw-mkprint .fbk,#fw-mkprint .kit a.btn{display:none!important}#fw-mkprint .fbox{break-inside:avoid;box-shadow:none}#fw-mkprint .mkg{gap:12px}
#fw-mkprint *{-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:A4;margin:12mm}}`;
  document.head.append(st);
  const clone=sel=>{const n=biz.querySelector(sel)||document.querySelector(sel);if(!n)return'';const c=n.cloneNode(true);c.removeAttribute('id');c.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));c.querySelectorAll('button').forEach(b=>b.remove());c.hidden=false;return c.outerHTML};
  const shown=sel=>{const n=document.querySelector(sel);return n&&!n.hidden&&n.textContent.trim()};
  let streams=null;
  async function draw(){
    const box=sec.querySelector('[data-mk]');
    if(!streams)streams=await fetch('streams.json',{cache:'no-cache'}).then(r=>r.ok?r.json():[]).catch(()=>[]);
    const S=Array.isArray(streams)?streams:Array.isArray(streams?.list)?streams.list:[];
    const GC=SRC.GC||[];const hrs=Math.round(GC.reduce((s,g)=>s+(g.hl||0)+(g.hn||0),0)/60);
    const sg=(D.SG||[]).filter(r=>r&&r.t);const rv=(window.FWR||[]).length;
    const hl=(D.HL||[]).filter(h=>h&&h.title&&https(h.url));const top=[...hl.filter(h=>h.home),...hl.filter(h=>!h.home)].slice(0,3);
    const pcs=[...document.querySelectorAll('#crew .pcg:not(.pals .pcg) > .pc')].slice(0,2);
    const mail=(biz.querySelector('.mail')?.textContent.match(/[\w.+-]+@[\w-]+\.[\w.]+/)||[])[0]||'';
    // 更新日期＝追蹤數的資料日期（不是打開頁面的這一天）；數字太小的項目先不顯示，累積到 MIN 才出現
    const asof=[D.MK?.date,D.MK2?.date].filter(Boolean).sort().pop()||'';const MIN=10;
    box.innerHTML=`<p class="fbk"><a href="#biz">← 回合作與委託</a></p>
    <div class="mkh"><div><h2>伍輪 FIFTH WHEEL Media Kit</h2><p>${E(biz.querySelector('.lede')?.textContent||'')}</p><p class="small">${asof?`資料日期 ${E(asof.replace(/-/g,'/'))}・`:''}${E(SITE)}</p></div>
      <div class="mka"><button class="btn p" type="button" data-mkp>🖨 列印／存成 PDF</button><a class="btn" href="${SITE}en/" hreflang="en" lang="en">🌐 English</a><button class="btn" type="button" data-mkc>🔗 複製這頁網址</button></div></div>
    <div class="mkm">${pcs.map(c=>`<div style="--c:${E(c.style.getPropertyValue('--c')||'#ffd23f')}">${c.querySelector('img.pcav')?.outerHTML||''}<div><b>${E(c.querySelector('h3')?.textContent||'')}</b><small>${E(c.querySelector('.enm')?.textContent||'')}${c.querySelector('.pcr')?'・'+E(c.querySelector('.pcr').textContent):''}</small><small>${E((c.querySelector('.intro')?.textContent||'').trim().split('\n').filter(Boolean).slice(-1)[0]||'')}</small></div></div>`).join('')}</div>
    <div class="mkg">
      <div class="fbox"><h3>📊 各平台追蹤數</h3>${clone('#mkall')}<h4 class="mkh0">🦍 珞珞</h4>${clone('#mk')}<h4>🐺 諾琳</h4>${clone('#mk2')}${clone('#mkd')}</div>
      <div class="fbox"><h3>🎮 內容與數據</h3><div class="mks"><div><b>${GC.length}</b><span>款遊戲</span></div><div><b>${hrs.toLocaleString('en-US')}</b><span>小時遊戲時數</span></div>${rv>=MIN?`<div><b>${rv}</b><span>則糞作評論</span></div>`:''}${sg.length>=MIN?`<div><b>${sg.length}</b><span>首歌回曲目</span></div>`:''}${S.length>=MIN?`<div><b>${S.length}</b><span>場直播紀錄</span></div>`:''}</div>
        <h4>合作類型</h4>${clone('.types')}</div>
      ${top.length?`<div class="fbox"><h3>🎬 代表精華</h3><div class="mkt">${top.map(h=>`<a href="${E(h.url)}" target="_blank" rel="noopener">${yt(h.url)?`<img src="https://i.ytimg.com/vi/${yt(h.url)}/hqdefault.jpg" alt="" loading="lazy">`:''}<b>${E(h.title)}</b></a>`).join('')}</div></div>`:''}
      ${shown('#cases')?`<div class="fbox"><h3>🤝 過往合作</h3>${clone('#csg')}</div>`:''}
      ${shown('#aud')?`<div class="fbox"><h3>👥 受眾輪廓</h3>${clone('#audp')}${clone('#audg')}${clone('#audn')}</div>`:''}
      <div class="fbox"><h3>📮 合作流程</h3>${clone('ol.steps')}${mail?`<p><b>聯絡信箱</b> <a href="mailto:${E(mail)}">${E(mail)}</a></p>`:''}</div>
      ${biz.querySelector('.kit')?`<div class="fbox"><h3>🎨 媒體素材包</h3>${clone('.kit')}${clone('.swl')}</div>`:''}
    </div>`}
  sec.addEventListener('click',e=>{
    if(e.target.closest('[data-mkp]')){const p=document.createElement('div');p.id='fw-mkprint';p.className='mkp';p.innerHTML=sec.querySelector('[data-mk]').innerHTML;document.body.append(p);
      document.documentElement.classList.add('fw-mkp');const done=()=>{document.documentElement.classList.remove('fw-mkp');p.remove();removeEventListener('afterprint',done)};addEventListener('afterprint',done);
      setTimeout(()=>{print();setTimeout(()=>{if(document.getElementById('fw-mkprint'))done()},1500)},300);return}
    if(e.target.closest('[data-mkc]')){const u=SITE+'mediakit/';navigator.clipboard?.writeText(u).then(()=>{e.target.textContent='✅ 已複製'},()=>prompt('這頁的網址',u))}});
  const show=()=>{if(location.hash==='#mediakit')draw().catch(()=>{})};
  addEventListener('hashchange',show);
  if(location.hash==='#mediakit')dispatchEvent(new HashChangeEvent('hashchange'));
})();
