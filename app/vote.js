/* fw-vote：前台「🗳 每月投票」（#vote）
   資料在 fw-live Worker：GET /api/vote 拿目前的投票和以前的結果，POST /api/vote 投票（同一人再投是改票）。
   這台裝置的隨機投票代號存在 localStorage「fw-voter」（一台裝置一票），投了哪個存在「fw-vote-<代號>」。?mock=true 時不連 Worker。
   這一頁是博物館風格的投票所，樣式在 fw-voteroom.css；下面這支只留粉絲專區的投票提示 */
(()=>{
  const FW=window.FW||{},$=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base=()=>{const u=FW.live?.url?.()||'';return u&&u!=='mock'?u.replace(/\/api\/live$/,''):''};
  const at=$('ask');if(!at)return;
  const MK='fw-mock-vote-v1';
  const mock={get(){try{const v=JSON.parse(localStorage.getItem(MK));if(v&&v.poll)return v}catch(e){}
      return{poll:{id:'mock-12',title:'12 月糞作投票',desc:'這個月要玩哪一款？一人一票，月底開獎！',from:'2026-12-01',to:'2026-12-31',open:true,
        opts:[{k:'a',n:'洗衣店模擬器',v:12},{k:'b',n:'Hand Simulator',v:30,id:657200},{k:'c',n:'Getting Over It',v:7,id:240720}]},
        hist:[{id:'mock-11',title:'11 月糞作投票',end:'2026-11-30',opts:[{k:'a',n:'Goat Simulator',v:41},{k:'b',n:'Octodad',v:22}]},{id:'mock-10',title:'10 月糞作投票',end:'2026-10-31',opts:[{k:'a',n:'I Am Bread',v:8},{k:'b',n:'Surgeon Simulator',v:8},{k:'c',n:'Human Fall Flat',v:3}]},{id:'mock-09',title:'9 月糞作投票',end:'2026-09-30',opts:[{k:'a',n:'QWOP',v:0},{k:'b',n:'Getting Over It',v:0}]}]}},
    set(v){try{localStorage.setItem(MK,JSON.stringify(v))}catch(e){}}};
  const vid=()=>{try{let v=localStorage.getItem('fw-voter');if(!/^[a-z0-9]{16,40}$/.test(v||'')){const a=new Uint32Array(4);crypto.getRandomValues(a);v=[...a].map(x=>x.toString(36)).join('').slice(0,24).padEnd(16,'0');localStorage.setItem('fw-voter',v)}return v}catch(e){return''}};
  const mine=id=>{try{return localStorage.getItem('fw-vote-'+id)||''}catch(e){return''}};
  const setMine=(id,k)=>{try{localStorage.setItem('fw-vote-'+id,k)}catch(e){}};
  async function load(){if(FW.mock)return mock.get();const b=base();if(!b)throw new Error('no worker');
    const r=await fetch(b+'/api/vote',{cache:'no-cache'});if(!r.ok)throw new Error('http '+r.status);return r.json()}
  window.FWvoteLoad=load;
  async function send(id,k){
    if(FW.mock){const m=mock.get();const old=mine(id);m.poll.opts.forEach(o=>{if(o.k===old)o.v--;if(o.k===k)o.v++});mock.set(m);return{poll:m.poll}}
    const r=await fetch(base()+'/api/vote',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,k,v:vid(),website:''})});
    const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||('投票失敗（'+r.status+'）'));return d}
  const sec=document.createElement('section');sec.className='band page rm-room';sec.id='vote';
  sec.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap"><p class="fbk"><a href="#fans">← 回粉絲專區</a></p>
    <h2 class="rm-t">每月投票</h2>
    <p class="lede">這個月要看我們玩哪一款？一人一票，截止前都可以改票，票數最高的會排進週表。</p>
    <div class="vt-m"><div class="vt-pp" id="vtb" aria-live="polite"><p class="lvo">載入中…</p></div>
      <div class="vt-box"><i aria-hidden="true"></i><p id="vtn">票箱</p></div></div>
    <p class="small fwpv"><span>想知道投票會留下什麼，可以看</span> <a href="privacy/">隱私說明</a></p><div id="vth"></div></div>
    <div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"><div class="rm-props"><i class="v1"></i><i class="v2"></i><i class="v3"></i></div></div>`;
  at.after(sec);
  const st=document.createElement('style');st.textContent=`.fw-vban{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 16px}`;
  document.head.append(st);
  document.querySelectorAll('#ddm5').forEach(m=>{if(!m.querySelector('a[href="#vote"]'))m.querySelector('a[href="#ask"]')?.insertAdjacentHTML('afterend','<a href="#vote">🗳 每月投票</a>')});
  window.FWG?.PG?.push('vote');
  let D=null,busy=false,msg='',fresh=false;
  const dd=s=>s?s.replace(/^\d{4}-0?(\d+)-0?(\d+)$/,'$1/$2'):'';
  function draw(){
    const box=$('vtb');if(!box)return;
    if(!D){box.innerHTML='<p class="lvo">投票暫時連不上，請稍後再來。</p>';return}
    const p=D.poll;
    if(!p){box.innerHTML='<p class="lvo"><span>這個月的投票還沒開始，先去<a href="#wishform">推薦一款糞作</a>，說不定下次就上榜！</span></p>'}
    else{const tot=p.opts.reduce((s,o)=>s+(o.v||0),0);const me=mine(p.id);$('vtn').textContent=`共 ${tot} 票`;
      box.innerHTML=`<h4>${esc(p.title)}</h4>${p.desc?`<p>${esc(p.desc)}</p>`:''}
        <p class="small">${p.open?'投票中':'目前沒有開放投票'}${p.to?`・${p.open?'截止':'到'} ${dd(p.to)}`:''}・共 ${tot} 票${me?'・你已經投了，點別的可以改票':''}</p>
        <ul class="vto">${p.opts.map(o=>{const pc=tot?Math.round((o.v||0)*100/tot):0,on=o.k===me;return `<li><button class="vo${on?' me':''}${on&&fresh?' new':''}" type="button" data-k="${esc(o.k)}"${p.open&&!busy?'':' disabled'} aria-pressed="${on}">
          <span class="vs" aria-hidden="true"></span><b>${esc(o.n)}</b><span class="vn">${o.v||0} 票・${pc}%</span><span class="vb"><i style="width:${pc}%"></i></span></button>${o.id?`<a href="https://store.steampowered.com/app/${+o.id}/" target="_blank" rel="noopener">Steam 頁面</a>`:''}</li>`}).join('')}</ul>
        <p class="vmsg" role="status">${esc(msg)}</p>`;fresh=false}
    const h=(D.hist||[]).filter(x=>x&&x.opts&&x.opts.length);
    $('vth').innerHTML=h.length?`<h3 class="rm-s">以前的投票結果</h3><ul class="vh">${h.map(x=>{const t=x.opts.reduce((s,o)=>s+(o.v||0),0);const m=Math.max(...x.opts.map(o=>o.v||0)),w=m?x.opts.filter(o=>(o.v||0)===m):[];/* 平票全部列出來；沒人投就不選冠軍 */
      return `<li><small>${esc(x.title)}</small>${w.map(o=>`<b>${esc(o.n)}</b>`).join('')}<span>${!m?'本期無人投票':w.length>1?`${w.length} 款並列最高票，各 ${m} / ${t} 票`:`最高票，${m} / ${t} 票`}</span></li>`}).join('')}</ul>`:'';
    const fg=$('fg');let bn=document.querySelector('.fw-vban');
    if(p&&p.open&&fg){if(!bn){bn=document.createElement('div');bn.className='fbox fw-vban';fg.before(bn)}bn.innerHTML=`<b>🗳 ${esc(p.title)}進行中！</b><a class="btn p" href="#vote">去投票</a>`}else bn?.remove()}
  sec.addEventListener('click',async e=>{const b=e.target.closest('.vo[data-k]');if(!b||busy||!D?.poll?.open)return;const k=b.dataset.k;const p=D.poll;
    if(mine(p.id)===k){msg='你已經投這個了';draw();return}
    busy=true;msg='送出中…';draw();
    try{const d=await send(p.id,k);if(d.poll)D.poll=d.poll;const ch=!!mine(p.id);setMine(p.id,k);fresh=true;msg=ch?'已改票！':'投票成功，謝謝你！';window.FW?.confetti?.(1200)}
    catch(x){msg=x.message||'投票失敗，請稍後再試'}finally{busy=false;draw()}});
  let t0=Date.now();const refresh=async()=>{try{D=await load()}catch(e){if(!D)D=null}draw()};
  addEventListener('hashchange',()=>{if(location.hash==='#vote'&&Date.now()-t0>15000){t0=Date.now();refresh()}});
  refresh();
  if(location.hash==='#vote')dispatchEvent(new HashChangeEvent('hashchange'));
})();
