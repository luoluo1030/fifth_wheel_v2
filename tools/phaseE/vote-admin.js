/* 後台「🗳 每月投票」分頁（GitHub 版後台）
   資料在 fw-live Worker（KV「vote」「votehist」），權限和 💌 提問箱共用（GitHub 登入或小工具密碼）。
   從許願池挑 2～8 款（也可以手動加），設定截止日，按「儲存並開放」前台就會出現；「結算並封存」會留下最後結果。 */
(()=>{
  const FW=window.FW;if(!FW||!document.getElementById('p-vote'))return;
  const $=id=>document.getElementById(id);
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const T=m=>(window.toast||alert)(m);
  const SITE='https://luoluo1030.github.io/fifth_wheel_v2/';
  const A=()=>FW.askAdm;
  async function call(body){
    const a=A();if(!a||!a.base())throw new Error('還沒設定直播小工具 Worker');
    const tk=await a.atok();if(!tk)throw new Error('請先用 GitHub 登入，或在 💌 提問箱分頁輸入小工具密碼');
    const r=await fetch(a.base()+'/api/vote/admin',{method:'POST',headers:{Authorization:'Bearer '+tk,'Content-Type':'application/json'},body:JSON.stringify(body)});
    const d=await r.json().catch(()=>({}));
    if(r.status===401)throw new Error(a.bad401());
    if(r.status===404&&!d.error)throw new Error('Worker 還沒更新成有投票的版本（推上去後幾分鐘會自動部署）');
    if(!r.ok)throw new Error(d.error||('失敗（'+r.status+'）'));return d}
  FW.voteAdm={call};
  const TPE=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const monthEnd=()=>{const t=TPE();const d=new Date(Date.UTC(+t.slice(0,4),+t.slice(5,7),0));return d.toISOString().slice(0,10)};
  const defId=()=>TPE().slice(0,7);
  const col=c=>{const S=FW.gh?.store;if(!S)return{};const o={};for(const[k,v]of S)if(k.startsWith(c+'/')&&!k.slice(c.length+1).includes('/'))o[k.slice(c.length+1)]=v;return o};
  const pool=()=>Object.values(col('wish')).filter(r=>r&&r.n&&!['不考慮','已受苦'].includes(r.st)).sort((a,b)=>(+b.v||0)-(+a.v||0));
  let P=null,H=[],ed=null,loaded=false;
  const freeId=()=>{const b=defId();let id=b,i=2;while(H.some(h=>h.id===id))id=b+'-'+(i++);return id};
  const blank=()=>({id:freeId(),title:(+TPE().slice(5,7))+' 月糞作投票',desc:'這個月要玩哪一款？一人一票，月底開獎！',from:TPE(),to:monthEnd(),open:true,opts:[]});
  function draw(){
    const box=$('voteBox');if(!box)return;const p=ed||blank();
    const total=P?P.opts.reduce((s,o)=>s+o.v,0):0;
    const pl=pool();
    box.innerHTML=`${P?`<div class="card" style="margin-bottom:12px"><h3 style="margin:0 0 6px">${P.open?'🟢 投票中':'⏸ 沒有開放'}：${esc(P.title)}</h3>
      <p class="note" style="margin:0 0 8px">${esc(P.from||'')} ～ ${esc(P.to||'')}・共 ${total} 票</p>
      ${P.opts.map(o=>{const pc=total?Math.round(o.v*100/total):0;return `<div style="margin:4px 0"><b>${esc(o.n)}</b> ${o.v} 票（${pc}%）<div style="height:8px;background:#eee;border-radius:9px"><div style="height:8px;width:${pc}%;background:#7a5cff;border-radius:9px"></div></div></div>`}).join('')}
      <div class="fwakb" style="margin-top:10px"><button class="btn" type="button" data-v="re">↻ 重新數票</button><button class="btn" type="button" data-v="close">🏁 結算並封存</button><button class="btn" type="button" data-v="obs">📺 複製 OBS 網址</button><button class="btn" type="button" data-v="link">🔗 複製投票頁網址</button></div></div>`:'<p class="note">目前沒有投票。填好下面的設定，按「儲存並開放」就會出現在網站上。</p>'}
    <div class="card"><h3 style="margin:0 0 8px">${P?'修改這次投票':'開一個新投票'}</h3>
      <div class="fwakb"><label>標題<input id="vtT" maxlength="60" value="${esc(p.title)}"></label><label>代號（英數，不能和以前重複）<input id="vtI" maxlength="30" value="${esc(p.id)}"${P?' readonly':''}></label></div>
      <label style="display:block;margin:8px 0">說明<input id="vtD" maxlength="300" value="${esc(p.desc)}" style="width:100%"></label>
      <div class="fwakb"><label>開始<input id="vtF" type="date" value="${esc(p.from)}"></label><label>截止（台北時間，當天可以投）<input id="vtE" type="date" value="${esc(p.to)}"></label><label><input id="vtO" type="checkbox"${p.open?' checked':''}> 開放投票</label></div>
      <h4 style="margin:12px 0 6px">選項（2～8 個）</h4>
      <div id="vtL">${p.opts.map((o,i)=>`<div class="fwakb" data-i="${i}" style="margin:4px 0"><input data-n maxlength="60" value="${esc(o.n)}" style="flex:1"><input data-id type="number" min="0" placeholder="Steam AppID（選填）" value="${o.id||''}" style="width:170px"><button class="btn" type="button" data-rm="${i}">移除</button></div>`).join('')||'<p class="note">還沒有選項</p>'}</div>
      <div class="fwakb" style="margin-top:8px"><select id="vtP"><option value="">＋ 從許願池加入（${pl.length} 款）</option>${pl.map((r,i)=>`<option value="${i}">${esc(r.n)}${r.v?'（'+esc(r.v)+' 票）':''}${r.st?'・'+esc(r.st):''}</option>`).join('')}</select><button class="btn" type="button" data-v="add">＋ 手動加一個</button></div>
      <div class="fwakb" style="margin-top:12px"><button class="btn p" type="button" data-v="save">💾 儲存並${p.open?'開放':'先不開放'}</button>${P?'<button class="btn" type="button" data-v="reset">取消修改</button>':''}</div></div>
    ${H.length?`<details class="card" style="margin-top:12px"><summary><b>📜 以前的投票（${H.length}）</b></summary>${H.map(h=>{const t=h.opts.reduce((s,o)=>s+o.v,0);const w=[...h.opts].sort((a,b)=>b.v-a.v)[0];return `<p style="margin:8px 0"><b>${esc(h.title)}</b>（${esc(h.end||h.to||'')}，${t} 票）：🏆 ${esc(w?.n||'')}<br><span class="note">${h.opts.map(o=>esc(o.n)+' '+o.v).join('・')}</span></p>`}).join('')}</details>`:''}`;
    const pick=$('vtP');if(pick)pick.onchange=()=>{const r=pl[+pick.value];if(!r)return;keep();if(ed.opts.length>=8)return T('最多 8 個選項');if(ed.opts.some(o=>o.n===r.n))return T('已經在選項裡了');ed.opts.push({n:r.n,...(r.appid>0?{id:+r.appid}:{})});draw()}}
  const keep=()=>{ed=ed||blank();const v=id=>$(id)?.value??'';ed={...ed,title:v('vtT').trim(),id:v('vtI').trim().toLowerCase(),desc:v('vtD').trim(),from:v('vtF'),to:v('vtE'),open:!!$('vtO')?.checked,
    opts:[...document.querySelectorAll('#vtL [data-i]')].map(r=>({...(ed.opts[+r.dataset.i]?.k?{k:ed.opts[+r.dataset.i].k}:{}),n:r.querySelector('[data-n]').value.trim(),...(+r.querySelector('[data-id]').value>0?{id:+r.querySelector('[data-id]').value}:{})}))}};
  const fromLive=p=>p?{id:p.id,title:p.title,desc:p.desc,from:p.from,to:p.to,open:p.open0??p.open,opts:p.opts.map(o=>({k:o.k,n:o.n,...(o.id?{id:o.id}:{})}))}:null;
  async function load(re){try{const d=await call({op:re?'recount':'get'});P=d.poll;H=d.hist||[];ed=fromLive(P);loaded=true;draw()}catch(e){$('voteBox').innerHTML=`<p class="note">${esc(e.message)}</p>`}}
  document.addEventListener('click',async e=>{
    if(e.target.closest('[data-p="vote"]')){if(!loaded)setTimeout(()=>load(),50);return}
    const box=$('voteBox');if(!box||!box.contains(e.target))return;const b=e.target.closest('button');if(!b)return;
    try{
      if(b.dataset.rm!=null){keep();ed.opts.splice(+b.dataset.rm,1);draw();return}
      const v=b.dataset.v;
      if(v==='add'){keep();if(ed.opts.length>=8)return T('最多 8 個選項');ed.opts.push({n:''});draw();document.querySelector('#vtL [data-i]:last-child [data-n]')?.focus();return}
      if(v==='reset'){ed=fromLive(P);draw();return}
      if(v==='re'){await load(true);T('已重新數票');return}
      if(v==='obs'){const u=SITE+'obs/vote/';navigator.clipboard?.writeText(u).then(()=>T('已複製 OBS 網址：'+u),()=>prompt('OBS 瀏覽器來源網址',u));return}
      if(v==='link'){const u=SITE+'#vote';navigator.clipboard?.writeText(u).then(()=>T('已複製：'+u),()=>prompt('投票頁網址',u));return}
      if(v==='close'){if(!confirm('結算這次投票？結算後就不能再投，結果會留在「以前的投票」。'))return;const d=await call({op:'close'});P=null;H=d.hist||[];ed=null;draw();T('已結算並封存');return}
      if(v==='save'){keep();const p={...ed,opts:ed.opts.filter(o=>o.n).map((o,i)=>({k:o.k||('o'+i+Math.random().toString(36).slice(2,5)),n:o.n,...(o.id?{id:o.id}:{})}))};
        if(!/^[a-z0-9-]{1,30}$/.test(p.id))return T('代號只能用小寫英數和 -');if(!p.title)return T('請寫標題');if(p.opts.length<2)return T('至少要 2 個選項');
        if(p.to&&p.from&&p.to<p.from)return T('截止日比開始日還早');
        const d=await call({op:'set',poll:p});P=d.poll;H=d.hist||H;ed=fromLive({...P,open0:p.open});draw();T(p.open?'已開放投票，網站幾秒內就會出現':'已儲存（還沒開放）')}
    }catch(x){T(x.message||'失敗')}});
  draw();
})();
