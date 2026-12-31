/* fw-ask：前台匿名提問箱（#ask）
   資料在 fw-live Worker：GET /api/ask 拿開放中的箱子和已公開的回覆，POST /api/ask 投稿。
   投稿只存內容和選填暱稱，不存 IP；?mock=true 時改存這台瀏覽器。 */
(()=>{
  const FW=window.FW,$=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const base=()=>{const u=FW.live?.url?.()||'';return u&&u!=='mock'?u.replace(/\/api\/live$/,''):''};
  const MK='fw-mock-ask-v1';
  const mock={get(){try{const v=JSON.parse(localStorage.getItem(MK));if(v&&v.boxes)return v}catch(e){}
      return{boxes:[{id:'ask',title:'💌 匿名提問箱',desc:'想問伍輪什麼都可以，匿名送出，開台時可能會唸出來。',ph:'',open:true,from:'',to:''},
        {id:'bday',title:'🎂 珞珞生日祝福',desc:'生日當天開台會一則一則唸出來！',ph:'祝珞珞……',open:true,from:'',to:''},
        {id:'old',title:'🎄 聖誕願望（已結束）',desc:'謝謝大家的願望！',ph:'',open:false,from:'2025-12-01',to:'2025-12-25'}],
        wall:{ask:[{id:'ask:1',t:'請問兩位最近最想玩的糞作是什麼？',n:'路過的猩猩',r:'正在物色洗衣店模擬器！',at:Date.now()-864e5,ra:Date.now()-3600e3}]},sent:[]}},
    set(v){try{localStorage.setItem(MK,JSON.stringify(v))}catch(e){}}};
  async function load(){
    if(FW.mock)return mock.get();
    const b=base();if(!b)throw new Error('no worker');
    const r=await fetch(b+'/api/ask',{cache:'no-cache'});if(!r.ok)throw new Error('http '+r.status);return r.json()}
  async function send(body){
    if(FW.mock){const m=mock.get();m.sent.push({...body,at:Date.now()});mock.set(m);return}
    const r=await fetch(base()+'/api/ask',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||('送出失敗（'+r.status+'）'))}
  const dt=t=>t?new Date(t).toLocaleDateString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric'}):'';
  const range=b=>b.from||b.to?`${b.from?b.from.replace(/-/g,'/'):''} ～ ${b.to?b.to.replace(/-/g,'/'):''}`:'';
  const bare=t=>String(t||'').replace(/^[^\p{L}\p{N}]+/u,'');   // 牌子上不放 emoji
  // 每個信箱各留一份草稿，只留在這次開頁期間（不寫進裝置，共用電腦也不會看到別人的草稿）
  let PRE='';const pre=t=>{PRE=t;const f=$('askf');if(f&&!f.t.value){f.t.value=t;PRE='';left()}};const DR={},keep=()=>{const f=$('askf');if(f)DR[f.dataset.box]={t:f.t.value,n:f.n.value}};
  // 字數跟收件端一樣算（一個 emoji 算 1，組合 emoji 算好幾個）；輸入框的 maxlength 算法不同，所以在這裡擋
  const MAX=500,left=()=>{const f=$('askf');if(f)$('askc').textContent=`還可以寫 ${Math.max(0,MAX-[...f.t.value].length)} 字`};
  const cut=t=>{if([...t.value].length<=MAX)return;const p=t.selectionStart,over=[...t.value].length-MAX,a=[...t.value.slice(0,p)];const h=a.slice(0,Math.max(0,a.length-over)).join('');t.value=[...(h+t.value.slice(p))].slice(0,MAX).join('');t.setSelectionRange(h.length,h.length)};
  let D=null,cur='',loading=false,rd=-1;   // rd＝信紙上正在看第幾封回覆，-1 是寫信
  const want=new URLSearchParams(location.search).get('ask')||'';
  const wall=()=>(D?.wall||{})[cur]||[];
  /* 郵務室（2026-12-27）：中間的信紙寫信，也用來看回覆；左邊信件格一格一封（超過 12 封就疊在同一格），右邊牌子換信箱 */
  function draw(){
    const t=$('askt'),box=$('askb');if(!t||!box)return;
    const L=D?.boxes||[],holes=(n,w)=>{$('asks').innerHTML=Array.from({length:12},(_,i)=>{const k=Math.ceil((n-i)/12);return `<span>${k>0?`<button type="button" data-askr="${i}" aria-label="第 ${i+1} 封回覆：${esc([...w[i].t].slice(0,24).join(''))}"${rd>=0&&rd%12===i?' class="on"':''}><img loading="lazy" src="assets/fans/env${Math.min(k,3)}.webp" alt=""></button>`:''}</span>`}).join('');
      $('askl').textContent=n?'已回覆的信，點一封打開':'回覆的信會放在這裡'};
    if(!D||!L.length){t.innerHTML='';t.hidden=true;holes(0,[]);$('askd').textContent='不用登入，也不會記錄你是誰。';$('askp').textContent='休息中';
      box.innerHTML=`<p class="lvo">${D?'目前沒有開放的提問箱。':loading?'載入中…':'提問箱暫時連不上，請稍後再來。'}</p>`;return}
    if(!L.some(b=>b.id===cur))cur=(L.find(b=>b.id===want)||L.find(b=>b.open)||L[0]).id;
    t.hidden=L.length<2;$('askh').textContent=L.length>1?'今天收哪一種信':bare(L[0].title);
    t.innerHTML=L.length>1?L.map(b=>`<button class="chip" type="button" role="tab" aria-selected="${b.id===cur}" data-askb="${esc(b.id)}">${esc(bare(b.title))}${b.open||/已結束/.test(b.title)?'':' <small>（已結束）</small>'}</button>`).join(''):'';
    const b=L.find(x=>x.id===cur),W=wall(),dr=(keep(),DR[cur]||{t:'',n:''});if(PRE){if(!dr.t)dr.t=PRE;PRE=''}if(rd>=W.length)rd=-1;
    const ds=`${esc(b.desc||'')}${range(b)?` <small>開放期間：${esc(range(b))}</small>`:''}`;$('askd').innerHTML=L.length>1?'':ds;/* 信箱不只一個時，牌子放按鈕，說明寫在信紙上 */$('askp').textContent=b.open?'收件中':'收完了';holes(W.length,W);
    const m=W[rd],form=b.open?`<form class="ff" id="askf" data-box="${esc(b.id)}" novalidate${m?' hidden':''}>
        <h3>寫一封不用署名的信</h3>${L.length>1&&(b.desc||range(b))?`<p class="ds">${ds}</p>`:''}
        <label class="grow">想說的話 <em>必填</em><small class="cnt"><span id="askc"></span></small><textarea name="t" maxlength="1500" rows="3" required placeholder="${esc(b.ph||'匿名送出，不會記錄你是誰')}"></textarea></label>
        <label class="hpot" aria-hidden="true">網站<input name="website" tabindex="-1" autocomplete="off"></label>
        <div class="f5row"><label>暱稱 <span>選填，唸出來時會用到</span><input name="n" maxlength="30" autocomplete="nickname"></label><button class="btn p" type="submit">封緘寄出</button></div>${L.length>1?`<p class="small askto">這封信會寄到：<b>${esc(bare(b.title))}</b></p>`:''}
        <p class="fmsg" role="status"></p>
        <p class="small">不用登入，也不會記錄你是誰，開台時可能會被唸出來。同一個網路 10 分鐘內最多 3 則；含網址的會先由我們看過。請不要留下電話、地址等個資。 <a href="privacy/">隱私說明</a></p>
      </form>`:m?'':'<p class="lvo">這個提問箱已經收件結束，謝謝大家！</p>';
    box.innerHTML=(m?`<article class="f5read" tabindex="-1"><header><button type="button" class="btn" data-askr="-1">${b.open?'回去寫信':'收起來'}</button>${W.length>1?`<span class="pg"><button type="button" class="btn" data-askr="${(rd+W.length-1)%W.length}" aria-label="上一封">‹</button><b>${rd+1} / ${W.length}</b><button type="button" class="btn" data-askr="${(rd+1)%W.length}" aria-label="下一封">›</button></span>`:''}</header>
      <div class="bd" tabindex="0" role="group" aria-label="信的內容"><p class="q" data-noi18n>${esc(m.t)}</p><p class="by"><span data-noi18n>${esc(m.n||'匿名')}</span>・${dt(m.at)}</p><p class="a"><b>伍輪回信</b><span data-noi18n>${esc(m.r)}</span></p></div></article>`:'')+form;
    const f=$('askf');if(f){f.t.value=dr.t;f.n.value=dr.n;left()}}
  async function refresh(){if(loading)return;loading=true;if(!D)draw();try{D=await load()}catch(e){if(!D)D=null}loading=false;const f=$('askf');if(f?.contains(document.activeElement)||f?.querySelector('[type=submit]:disabled'))return;draw()}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-askb]');if(b){cur=b.dataset.askb;rd=-1;draw();$('askt').querySelector('[aria-selected=true]')?.focus({preventScroll:true});return}
    const r=e.target.closest('[data-askr]');if(!r)return;rd=+r.dataset.askr;draw();const p=$('askb');(p.querySelector('.f5read')||p.querySelector('[name=t]'))?.focus({preventScroll:true});
    if(p.getBoundingClientRect().top<70||p.getBoundingClientRect().top>innerHeight*.6)p.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})});
  document.addEventListener('input',e=>{if(e.target.closest('#askf')&&e.target.name==='t'){if(!e.isComposing)cut(e.target);left()}});
  document.addEventListener('compositionend',e=>{if(e.target.closest?.('#askf')&&e.target.name==='t'){cut(e.target);left()}});
  // 送出後一封信飛進右邊的郵筒（看得到郵筒時才飛）
  const fly=btn=>{const p=document.querySelector('#ask .f5post');if(!p?.offsetWidth||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const a=btn.getBoundingClientRect(),z=p.getBoundingClientRect(),g=Object.assign(new Image(),{src:'assets/fans/env1.webp',alt:'',className:'f5fly'});
    document.body.append(g);const x=a.left+a.width/2-60,y=a.top-20,X=z.left+z.width/2-60,Y=z.top+z.height*.275-38;
    g.animate([{transform:`translate(${x}px,${y}px)`},{transform:`translate(${(x+X)/2}px,${Math.min(y,Y)-90}px) rotate(12deg)`,offset:.5},{transform:`translate(${X}px,${Y}px) scale(.6)`,opacity:1,offset:.9},{transform:`translate(${X}px,${Y+14}px) scale(.55,.1)`,opacity:0}],{duration:1100,easing:'ease-in-out'}).onfinish=()=>g.remove()};
  document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='askf')return;e.preventDefault();
    const msg=f.querySelector('.fmsg'),btn=f.querySelector('button[type=submit]');const t=f.t.value.trim();
    if(!t){msg.textContent='請寫點內容再送出';f.t.focus();return}
    if([...t].length>MAX){msg.textContent='最多 500 字';return}
    const to=f.dataset.box;btn.disabled=true;msg.textContent='送出中…';
    try{await send({box:to,t,n:f.n.value.trim(),website:f.website.value});f.t.value='';f.n.value='';delete DR[to];left();msg.textContent='✅ 收到了！謝謝你';FW.sfx?.('tick');fly(btn)}
    catch(err){msg.textContent='❌ '+(err.message||'送出失敗')+'，內容還留著，等一下再按一次'}
    finally{btn.disabled=false}});
  const on=()=>location.hash==='#ask';
  addEventListener('hashchange',()=>{if(on())refresh()});
  if(on())refresh();
  FW.ask={refresh,pre,get:()=>D};
})();
