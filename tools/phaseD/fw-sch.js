/* fw-sch：週表範本＋撞期提醒（後台「週表」分頁）
   - 📣 前台週表狀態：cfg/schst {st:''|'unpub'|'off',until?:'YYYY-MM-DD'}，由資料 repo 匯出成前台的 SCHST；until 過了前台自動恢復成已公布
   - 💾 存成範本：把畫面上整週 7 天的時段與休假說明存到 cfg/schtpl（最多 10 個，同名覆蓋）
   - 📋 套用範本：把整週換成範本內容，只改畫面、標成未存檔，按各天的「存檔」或「💾 整週存檔」才會生效
   - 💾 整週存檔：把有改過的每一天依序存檔（撞期、同時間只問一次）
   - 撞期：同一天同一個人（開台者或參與者，伍輪全員＝所有人）兩個時段相隔不到 2 小時 → 兩個時段標黃，存檔要再按一次
   需要主程式提供 FW.sch={slotHTML,markDirty,mem,save,dirty,render}（build_admin_gh.py 注入）。 */
(()=>{
  const FW=window.FW,$=id=>document.getElementById(id),wk=$('wk');if(!FW||!wk||!FW.sch)return;
  const T=m=>(window.toast||alert)(m),db=()=>FW.gh?.db||FW.gdb?.();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const GAP=120,DN='日一二三四五六';
  document.head.append(Object.assign(document.createElement('style'),{textContent:`
.fw-schtb{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}.fw-schtb>*{flex:0 0 auto;width:auto!important;margin:0}.fw-schtb select{min-height:36px;max-width:220px}.fw-schtb [hidden]{display:none!important}
#wk .slot.clash{background:#fff3c4;outline:2px solid #e0a400;border-radius:10px}
#wk .slot.cx{opacity:.6;background:repeating-linear-gradient(135deg,transparent 0 10px,rgba(200,0,0,.06) 10px 20px);border-radius:10px}
#wk .fw-clash{margin:6px 0 0;padding:6px 10px;border-radius:8px;background:#fff3c4;font-size:13px}`}));
  const tm=t=>{const[h,m]=String(t||'').split(':');return +h*60+ +m};
  const readForm=f=>({slots:[...f.querySelectorAll('.slot')].map(r=>({who:r.querySelector('[data-f=who]').value,t:r.querySelector('[data-f=t]').value||'20:00',
      g:r.querySelector('[data-f=g]').value.trim(),s:r.querySelector('[data-f=s]').value.trim(),
      p:[...r.querySelectorAll('[data-f=p]:checked')].map(x=>x.value),guests:r.querySelector('[data-f=guests]').value.trim(),st:r.querySelector('[data-f=st]')?.value||'',dur:+r.querySelector('[data-f=dur]')?.value||0})).sort((a,b)=>tm(a.t)-tm(b.t)),
    rest:(f.querySelector('[data-f=rest]')?.value||'').trim()});
  const people=sl=>{const M=FW.sch.mem();const all=M.map(m=>m.k);if(sl.who==='w')return new Set(all);return new Set([sl.who,...(sl.p||[])])};
  const nameOf=k=>(FW.sch.mem().find(m=>m.k===k)||{}).name||k;
  // 回傳 [[i,j,人]...]（i、j 是畫面上的時段順序）
  function clashes(f){const rows=[...f.querySelectorAll('.slot')];
    const sl=rows.map(r=>({x:r.querySelector('[data-f=st]')?.value==='cancel',t:r.querySelector('[data-f=t]').value,who:r.querySelector('[data-f=who]').value,p:[...r.querySelectorAll('[data-f=p]:checked')].map(x=>x.value)}));
    const out=[];for(let i=0;i<sl.length;i++)for(let j=i+1;j<sl.length;j++){if(!sl[i].t||!sl[j].t||sl[i].x||sl[j].x)continue;
      if(Math.abs(tm(sl[i].t)-tm(sl[j].t))>=GAP)continue;
      const a=people(sl[i]),b=people(sl[j]);const both=[...a].filter(x=>b.has(x));if(both.length)out.push([i,j,both])}
    return out}
  function mark(f){const rows=[...f.querySelectorAll('.slot')];rows.forEach(r=>r.classList.remove('clash'));f.querySelector('.fw-clash')?.remove();
    const c=clashes(f);if(!c.length){delete f.dataset.clashok;return c}
    c.forEach(([i,j])=>{rows[i].classList.add('clash');rows[j].classList.add('clash')});
    const msg=document.createElement('p');msg.className='fw-clash';
    msg.textContent='⚠️ 可能撞期：'+c.map(([i,j,w])=>`${w.map(nameOf).join('、')} 在 ${rows[i].querySelector('[data-f=t]').value} 和 ${rows[j].querySelector('[data-f=t]').value} 都有時段`).join('；')+'（相隔不到 2 小時）';
    f.querySelector('.slots').after(msg);return c}
  const markAll=()=>wk.querySelectorAll('form').forEach(mark);
  wk.addEventListener('input',e=>{const f=e.target.closest('form');if(f){delete f.dataset.clashok;mark(f)}});
  wk.addEventListener('change',e=>{const f=e.target.closest('form');if(f)mark(f);const st=e.target.closest('[data-f=st]');if(st){st.closest('.slot')?.classList.toggle('cx',st.value==='cancel');if(f)FW.sch.markDirty(f)}});
  wk.addEventListener('click',e=>{if(e.target.closest('[data-add],[data-rm]')){const f=e.target.closest('form');setTimeout(()=>f&&f.isConnected&&mark(f))}});
  wk.addEventListener('submit',e=>{const f=e.target;if(!mark(f).length)return;
    if(f.dataset.clashok==='1'){delete f.dataset.clashok;return}
    e.preventDefault();e.stopImmediatePropagation();f.dataset.clashok='1';T('這天有人可能撞期（黃色時段），確定沒問題的話再按一次存檔')},true);
  new MutationObserver(()=>{clearTimeout(markAll.t);markAll.t=setTimeout(markAll,50)}).observe(wk,{childList:true});

  /* ---------- 範本 ---------- */
  const bar=document.createElement('div');bar.className='fw-schtb';
  bar.innerHTML=`<button class="btn" type="button" data-tsave>💾 把這週存成範本</button><select data-tsel aria-label="選擇範本"><option value="">（還沒有範本）</option></select><button class="btn" type="button" data-tapply>📋 套用範本</button><button class="btn d" type="button" data-tdel hidden>刪除這個範本</button><button class="btn p" type="button" data-wsave disabled>💾 整週存檔</button><span class="note" style="margin:0">套用範本或改了好幾天之後，按「整週存檔」一次存好</span>`;
  wk.before(bar);
  let TPL=[];const list=()=>TPL;
  const load=async()=>{try{const x=await db().doc('cfg/schtpl').get();const d=x&&x.exists!==false&&x.data?x.data():null;TPL=Array.isArray(d?.list)?d.list:[]}catch(e){}drawSel()};
  const drawSel=()=>{const L=list(),sel=bar.querySelector('[data-tsel]'),v=sel.value;
    sel.innerHTML=L.length?L.map(t=>`<option value="${esc(t.name)}">${esc(t.name)}</option>`).join(''):'<option value="">（還沒有範本）</option>';
    if(L.some(t=>t.name===v))sel.value=v;bar.querySelector('[data-tapply]').disabled=!L.length;bar.querySelector('[data-tdel]').hidden=!L.length};
  const save=async L=>{await db().doc('cfg/schtpl').set({list:L,by:FW.gh?.me?.id||'',at:Date.now()});TPL=L;drawSel()};
  bar.addEventListener('click',async e=>{
    if(e.target.closest('[data-tsave]')){const name=(prompt('範本名稱（例如：一般週、期末週）',bar.querySelector('[data-tsel]').value||'一般週')||'').trim().slice(0,20);if(!name)return;
      const days={};wk.querySelectorAll('form[data-id]').forEach(f=>days[f.dataset.id]=readForm(f));
      const L=list().filter(t=>t.name!==name);if(L.length>=10){T('範本最多 10 個，先刪掉一個');return}
      try{await save([...L,{name,days,at:Date.now()}]);bar.querySelector('[data-tsel]').value=name;T(`已存成範本「${name}」`)}catch(x){T('範本存檔失敗：'+(x.message||'請檢查網路'))}return}
    if(e.target.closest('[data-tapply]')){const name=bar.querySelector('[data-tsel]').value;const tp=list().find(t=>t.name===name);if(!tp)return;
      if(!confirm(`把整週換成範本「${name}」？只會改畫面，要按「整週存檔」才會生效。`))return;
      wk.querySelectorAll('form[data-id]').forEach(f=>{const d=tp.days?.[f.dataset.id]||{slots:[],rest:''};
        f.querySelector('.slots').innerHTML=(d.slots||[]).map(FW.sch.slotHTML).join('');
        const r=f.querySelector('[data-f=rest]');if(r)r.value=d.rest||'';FW.sch.markDirty(f);mark(f)});
      wsync();T(`已套用「${name}」，檢查後按「整週存檔」`);return}
    const ws=e.target.closest('[data-wsave]');if(ws){wsave(ws);return}
    const del=e.target.closest('[data-tdel]');if(del){const name=bar.querySelector('[data-tsel]').value;if(!name)return;
      if(del.dataset.c!=='1'){del.dataset.c='1';del.textContent='再按一次確定刪除';setTimeout(()=>{del.dataset.c='';del.textContent='刪除這個範本'},3000);return}
      try{await save(list().filter(t=>t.name!==name));T(`已刪除範本「${name}」`)}catch(x){T('刪除失敗：'+(x.message||''))}}});
  /* ---------- 整週存檔 ---------- */
  const dforms=()=>[...wk.querySelectorAll('form[data-id]')].filter(f=>FW.sch.dirty?.().has(f.dataset.id));
  const wsync=()=>{const b=bar.querySelector('[data-wsave]');if(!b||b.dataset.busy)return;const n=dforms().length;b.disabled=!n||!FW.sch.save;b.textContent=n?`💾 整週存檔（${n} 天）`:'💾 整週存檔'};
  wk.addEventListener('input',()=>setTimeout(wsync));wk.addEventListener('click',()=>setTimeout(wsync));
  new MutationObserver(()=>setTimeout(wsync)).observe(wk,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']});
  async function wsave(b){const L=dforms();if(!L.length||!FW.sch.save)return;
    const cl=L.filter(f=>mark(f).length),tm2=L.filter(f=>{const t=[...f.querySelectorAll('[data-f=t]')].map(x=>x.value).filter(Boolean);return new Set(t).size<t.length});
    const warn=[cl.length?`${cl.length} 天可能撞期（黃色時段）`:'',tm2.length?`${tm2.length} 天有兩個時段時間一樣`:''].filter(Boolean).join('、');
    if(warn&&!confirm(`${warn}，確定還是要存？`))return;
    b.dataset.busy='1';b.disabled=true;let ok=0,bad=[];
    for(const f of L){b.textContent=`⏳ 存檔中 ${ok+bad.length+1}/${L.length}…`;let r=false;try{r=await FW.sch.save(f,true)}catch(x){console.warn(x)}
      if(r)ok++;else bad.push('週'+DN[+f.dataset.d])}
    delete b.dataset.busy;try{await FW.sch.render()}catch(x){}wsync();
    T(bad.length?`存好 ${ok} 天，${bad.join('、')} 沒存成功，請再按一次`:`整週存檔完成（${ok} 天）`)}
  /* ---------- 前台週表狀態（cfg/schst）：已公布／還沒公布／這週休假 ---------- */
  const sb=document.createElement('div');sb.className='fw-schtb';
  sb.innerHTML=`<span class="note" style="margin:0">📣 前台週表狀態</span><select data-schst aria-label="前台週表狀態"><option value="">已公布</option><option value="unpub">還沒公布</option><option value="off">這週休假</option></select><label class="note" data-schul style="margin:0;display:flex;gap:4px;align-items:center" hidden>到<input type="date" data-schu aria-label="結束日（選填）" style="width:auto;min-height:36px">為止</label><span class="note" style="margin:0">還沒公布：前台每天顯示「週表還沒公布」；這週休假：每天顯示休假。可以設結束日，過了自動恢復成已公布</span>`;
  bar.before(sb);const ss=sb.querySelector('[data-schst]'),su=sb.querySelector('[data-schu]'),sul=sb.querySelector('[data-schul]');
  const sload=async()=>{try{const x=await db().doc('cfg/schst').get();const d=x&&x.exists!==false&&x.data?x.data():null;const tp=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());const exp=d?.until&&tp>d.until;ss.value=!exp&&['unpub','off'].includes(d?.st)?d.st:'';su.value=ss.value?(d?.until||''):'';sul.hidden=!ss.value}catch(e){}};
  const ssave=async()=>{sul.hidden=!ss.value;try{await db().doc('cfg/schst').set({st:ss.value,until:ss.value?su.value:'',by:FW.gh?.me?.id||'',at:Date.now()});T('週表狀態已存檔，前台約 3 分鐘後更新')}catch(x){T('存檔失敗：'+(x.message||'請檢查網路'));sload()}};
  ss.addEventListener('change',ssave);su.addEventListener('change',ssave);
  try{db().collection('cfg').onSnapshot(()=>{load();sload()})}catch(e){}
  load();sload();markAll();wsync();
})();
