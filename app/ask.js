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
  let D=null,cur='',loading=false;
  const want=new URLSearchParams(location.search).get('ask')||'';
  function draw(){
    const t=$('askt'),box=$('askb');if(!t||!box)return;
    if(!D){box.innerHTML=`<p class="lvo">${loading?'載入中…':'提問箱暫時連不上，請稍後再來。'}</p>`;t.innerHTML='';return}
    const L=D.boxes||[];
    if(!L.length){t.innerHTML='';box.innerHTML='<p class="lvo">目前沒有開放的提問箱。</p>';return}
    const sameT=b=>b.title.trim()===document.querySelector('#ask h2')?.textContent.trim();  // 和頁面大標一樣就不重複寫
    if(!L.some(b=>b.id===cur))cur=(L.find(b=>b.id===want)||L.find(b=>b.open)||L[0]).id;
    t.innerHTML=L.length>1?L.map(b=>`<button class="chip" type="button" role="tab" aria-selected="${b.id===cur}" data-askb="${esc(b.id)}">${esc(b.title)}${b.open?'':' <small>（已結束）</small>'}</button>`).join(''):'';
    const b=L.find(x=>x.id===cur);const W=(D.wall||{})[b.id]||[];const draft=$('askf')?.t?.value||'';
    box.innerHTML=`<div class="fbox fw-askc">${L.length>1||!sameT(b)?`<h3>${esc(b.title)}</h3>`:''}${b.desc?`<p>${esc(b.desc)}</p>`:''}${range(b)?`<p class="small">開放期間：${esc(range(b))}</p>`:''}
      ${b.open?`<form class="ff" id="askf" novalidate>
        <label>想說的話 <em>必填</em><textarea name="t" maxlength="500" rows="5" required placeholder="${esc(b.ph||'匿名送出，不會記錄你是誰')}"></textarea></label>
        <p class="small fw-askn" aria-live="polite"><span id="askc">0</span> / 500</p>
        <label>暱稱 <span>選填，唸出來時會用到</span><input name="n" maxlength="30" autocomplete="nickname"></label>
        <label class="hpot" aria-hidden="true">網站<input name="website" tabindex="-1" autocomplete="off"></label>
        <div class="fact"><button class="btn p" type="submit">💌 匿名送出</button><span class="fmsg" role="status"></span></div>
        <p class="small">同一個網路 10 分鐘內最多 3 則，一起連同一個 Wi-Fi 的人會合併計算。含網址的訊息會先由我們看過。請不要留下電話、地址等個資。</p>
      </form>`:'<p class="lvo">這個提問箱已經收件結束，謝謝大家！</p>'}</div>
      ${W.length?`<h3 class="fw-askh">已回覆（${W.length}）</h3><div class="fw-askw">${W.map(m=>`<article class="fw-aska"><p class="q" data-noi18n>${esc(m.t)}</p><p class="small">— ${esc(m.n||'匿名')}・${dt(m.at)}</p><p class="a"><b>伍輪：</b><span data-noi18n>${esc(m.r)}</span></p></article>`).join('')}</div>`:''}`;
    const f=$('askf');if(f&&draft){f.t.value=draft;$('askc').textContent=[...draft].length}}
  async function refresh(){if(loading)return;loading=true;if(!D)draw();try{D=await load()}catch(e){if(!D)D=null}loading=false;draw()}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-askb]');if(b){cur=b.dataset.askb;draw()}});
  document.addEventListener('input',e=>{if(e.target.closest('#askf')&&e.target.name==='t')$('askc').textContent=[...e.target.value].length});
  document.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='askf')return;e.preventDefault();
    const msg=f.querySelector('.fmsg'),btn=f.querySelector('button[type=submit]');const t=f.t.value.trim();
    if(!t){msg.textContent='請寫點內容再送出';f.t.focus();return}
    if([...t].length>500){msg.textContent='最多 500 字';return}
    btn.disabled=true;msg.textContent='送出中…';
    try{await send({box:cur,t,n:f.n.value.trim(),website:f.website.value});f.t.value='';$('askc').textContent='0';msg.textContent='✅ 收到了！謝謝你';FW.sfx?.('tick')}
    catch(err){msg.textContent='❌ '+(err.message||'送出失敗')+'，內容還留著，等一下再按一次'}
    finally{btn.disabled=false}});
  const on=()=>location.hash==='#ask';
  addEventListener('hashchange',()=>{if(on())refresh()});
  if(on())refresh();
  FW.ask={refresh,get:()=>D};
})();
