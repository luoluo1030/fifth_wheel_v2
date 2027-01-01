/* 年度大賞和金馬桶獎（2027-01-02，精修 R04-09、R10-17）：awards 集合（編號＝年份-pop／年份-gold）→ 網站 #awards
   狀態 st：draft 草稿（不匯出）、open 開放投票、done 已結算。入圍名單 c[獎項].n 由成員決定；r 是「種類:編號」指到網站展品，也可以只寫名字。
   投票期間不能換掉選項的代號 k，所以改名字會保留原本的票；移除入圍，那個選項的票就不算。
   結算：截止隔天才能按，這時 Worker 已經不收票，把票數 v 和得獎者 w（同票並列）寫進資料，之後不再跟著變。挑展品共用 fw-gazette-admin.js 的清單 */
let AWS={};
const AWN={pop:['年度人氣大賞',[['live','年度最佳直播',['TL','HL']],['kuso','年度最糞遊戲',['RV']],['fit','年度最喜歡的穿搭',['OF']],['pet','年度最可愛小夥伴',['PETS']],['song','年度最佳歌回',['SG']],['clip','年度最佳名場面',['HL']]]],
  gold:['金馬桶獎',[['best','年度最佳糞作',['RV']],['mind','最大精神污染',['RV']],['nobuy','最不值得購買',['RV']],['show','最佳節目效果',['RV']],['wow','最意外神作',['RV']],['victim','最佳受害者',[]],['refund','退款速度最快',['RV']],['again','最值得重新鑑定',['RV']]]]};
const AWST={draft:'草稿，還沒上網站',open:'開放投票',done:'已結算'};
function renderAwards(){const A=Object.values(AWS).sort((a,b)=>String(b.id).localeCompare(String(a.id)));
  $('awList').innerHTML=A.length?A.map(a=>`<button class="card petc" type="button" data-awe="${esc(a.id)}"><b>${esc(a.y)} ${AWN[a.s]?.[0]||''}</b><span>${AWST[a.st]||''}${a.to?'・截止 '+esc(a.to):''}</span></button>`).join(''):'<p class="note">還沒有任何一屆。</p>'}
const awRow=(c,o={},v)=>`<div class="gzr" data-awr="${esc(o.k||newId('o').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,24))}"><label><input name="n" maxlength="200" value="${esc(o.r?GZP.lab[o.r]||o.n||o.r:o.n||'')}" list="awl-${c}" placeholder="挑展品或自己寫名字" aria-label="入圍" autocomplete="off"></label><label><input name="x" maxlength="120" value="${esc(o.x||'')}" placeholder="入圍理由（可以不填）" aria-label="入圍理由"></label>${v!=null?`<span class="note">${+v||0} 票</span>`:''}<button class="btn" type="button" data-awrm>移除</button></div>`;
async function awardForm(a){const box=$('awEdit');box.innerHTML='<p class="note">讀取網站目前的公開館藏…</p>';try{await gzLoad()}catch(x){console.warn(x);box.innerHTML='<p class="note">讀不到網站目前的資料，請重新整理後台再試一次。</p>';return}
  const S=AWN[a.s],done=a.st==='done',C=a.c||{};
  box.innerHTML=`<form class="card" id="awF" data-id="${esc(a.id||'')}" data-s="${a.s}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${a.id?esc(a.y)+' ':'新增'}${S[0]}</h3>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px"><label><span>年份（必填）</span><input name="y" maxlength="4" inputmode="numeric" value="${esc(a.y||todayTpe().slice(0,4))}"${a.id?' readonly':''}></label>
      <label><span>狀態</span><select name="st"${done?' disabled':''}>${Object.entries(AWST).filter(([k])=>done||k!=='done').map(([k,n])=>`<option value="${k}"${k===(a.st||'draft')?' selected':''}>${n}</option>`).join('')}</select></label>
      <label><span>開始投票</span><input name="from" type="date" value="${esc(a.from||'')}"></label><label><span>截止（當天還可以投，台北時間）</span><input name="to" type="date" value="${esc(a.to||'')}"></label></div>
    ${S[1].map(([k,t,K])=>{const c=C[k]||{};return`<fieldset class="gzs" data-awc="${k}"><legend>${t}</legend>${done?`<p style="margin:0 0 8px"><b>${c.vac||!(c.w||[]).length?'從缺':(c.n||[]).filter(o=>c.w.includes(o.k)).map(o=>esc(o.n)).join('、')+(c.w.length>1?'（同票並列）':'')}</b></p>`:''}<div data-rows>${(c.n||[]).map(o=>awRow(k,o,done?(c.v||{})[o.k]||0:null)).join('')}</div>${done?'':`<button class="btn" type="button" data-awadd="${k}">＋ 加入圍</button> `}<label class="ck" style="display:inline-flex;gap:6px;align-items:center"><input type="checkbox" name="vac" style="width:22px;height:22px;margin:0"${c.vac?' checked':''}> 這個獎從缺（沒有可靠紀錄）</label>
      <datalist id="awl-${k}">${Object.entries(GZP.pick).filter(([,r])=>K.includes(r.slice(0,r.indexOf(':')))).map(([n])=>`<option value="${esc(n)}">`).join('')}</datalist></fieldset>`}).join('')}
    <p class="note" id="awMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button>${a.id&&a.st==='open'?'<button class="btn" type="button" id="awEnd">結算</button>':''}<button class="btn" type="button" id="awX">取消</button>${a.id?'<button class="btn" type="button" id="awDel">刪除</button>':''}</div></form>`;
  $('awF').scrollIntoView({block:'start',behavior:'smooth'})}
function awRead(){const F=$('awF'),old=AWS[F.dataset.id]||{},v=n=>String(F.elements[n].value||'').trim(),d={y:v('y'),s:F.dataset.s,st:old.st==='done'?'done':v('st'),from:v('from'),to:v('to'),c:{}};d.pub=d.st!=='draft';d.id=F.dataset.id||d.y+'-'+d.s;
  let n=0,one='';F.querySelectorAll('[data-awc]').forEach(b=>{const k=b.dataset.awc,o0=old.c?.[k]||{},L=[...b.querySelectorAll('[data-awr]')].map(r=>{const t=r.querySelector('[name=n]').value.trim(),x=r.querySelector('[name=x]').value.trim(),p=GZP.pick[t],was=(o0.n||[]).find(o=>o.k===r.dataset.awr),ref=p||(was?.r&&(t===was.n||t===was.r)?was.r:'');
      return t?{k:r.dataset.awr,n:p?t.replace(/^[^｜]*｜/,'').replace(/（\d{4}-[\d-]*）$/,''):t,...(ref?{r:ref}:{}),...(x?{x}:{})}:null}).filter(Boolean),vac=b.querySelector('[name=vac]').checked;
    if(L.length===1&&!vac)one=b.querySelector('legend').textContent;n+=L.length;if(L.length||vac)d.c[k]={n:L,...(vac?{vac:true}:{}),...(o0.v?{v:o0.v,w:o0.w||[]}:{})}});
  const e=!/^20\d\d$/.test(d.y)?'年份請寫四位數，例如 2026':!F.dataset.id&&AWS[d.id]?'這一年已經有了，請直接編輯那一屆':d.from&&d.to&&d.from>d.to?'開始日期要在截止日期之前':d.st==='open'&&!d.to?'開放投票要填截止日期':d.st==='open'&&!n?'還沒有任何入圍':d.st==='open'&&one?`「${one}」只有一個入圍，至少要兩個才能投票`:'';return{d,e}}
function startAwards(){if(!$('awList'))return;db.collection('awards').onSnapshot(s=>{AWS={};s.docs.forEach(d=>AWS[d.id]=d.data());renderAwards()},err);
  const box=$('awEdit'),msg=t=>{const m=$('awMsg');if(m)m.textContent=t};
  document.querySelectorAll('[data-awnew]').forEach(b=>b.addEventListener('click',()=>awardForm({s:b.dataset.awnew})));
  $('awList').addEventListener('click',e=>{const b=e.target.closest('[data-awe]');if(b)awardForm(AWS[b.dataset.awe])});
  box.addEventListener('click',async e=>{const t=e.target;if(t.dataset.awadd){const g=t.closest('[data-awc]').querySelector('[data-rows]');g.insertAdjacentHTML('beforeend',awRow(t.dataset.awadd));g.lastElementChild.querySelector('input').focus();return}
    if('awrm'in t.dataset){t.closest('.gzr').remove();return}if(t.id==='awX'){box.innerHTML='';return}
    if(t.id==='awDel'){if(!twoStep(t,'確定刪除這一屆？'))return;try{const r=db.doc('awards/'+$('awF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();box.innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}return}
    if(t.id==='awEnd'){const a=AWS[$('awF').dataset.id];if(!a.to||todayTpe()<=a.to){msg(`還在投票期間（到 ${a.to}），截止隔天才能結算。`);return}if(!twoStep(t,'結算後不能再投票，確定？'))return;
      try{const b=FW.askAdm?.base?.();if(!b)throw new Error('還沒設定直播小工具 Worker');const r=await fetch(b+'/api/award?id='+encodeURIComponent(a.id),{cache:'no-store'});if(!r.ok)throw new Error('讀不到票數（'+r.status+'）');const N=(await r.json()).n||{},c={};
        for(const[k]of AWN[a.s][1]){const o=a.c?.[k];if(!o)continue;const v={};for(const x of o.n)v[x.k]=+N[k]?.[x.k]||0;const m=Math.max(0,...Object.values(v));c[k]={...o,v,w:o.vac||!m?[]:o.n.filter(x=>v[x.k]===m).map(x=>x.k)}}
        if(await save(db.doc('awards/'+a.id),{...a,st:'done',c},'已結算，約 3 分鐘後結果會掛上展牆'))box.innerHTML=''}catch(x){msg('沒有結算：'+x.message)}}});
  box.addEventListener('submit',async e=>{e.preventDefault();const{d,e:x}=awRead();if(x){msg(x);return}
    if(await save(db.doc('awards/'+d.id),d,d.st==='draft'?'草稿已存檔，還不會上網站':'已存檔，約 3 分鐘後會更新到網站'))box.innerHTML=''})}
