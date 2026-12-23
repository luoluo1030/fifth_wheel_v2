/* fw-sch30：週表頁的「📅 未來 30 天」
   - 資料：SCH30（後台「下週～第 5 週」存在 schd/<日期>，資料匯出成每列有 date 的清單）；這週用已經套好預排的 SCH（主程式的 shim 會用 SCH30 取代）
   - 一週都沒有預排 → 顯示「這週還沒排」；有預排的週，沒預排的日子沿用每週固定的週表（SCHB）；那天沒時段 → 不列出（或列休假說明）
   - 主程式包在 {} 裡，資料由 build_index_e.py 交出：window.FWS()={SCH,SCHB,SCH30,SCHST,MEMS,mon,tp} */
(()=>{
  if(typeof window.FWS!=='function')return;
  const {SCH,SCHB,SCH30,SCHST,MEMS,mon,tp}=window.FWS();
  const box0=document.querySelector('#schedule .wrap.sched');if(!box0)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const add=(x,n)=>{const d=new Date(x+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const wd=x=>new Date(x+'T00:00:00Z').getUTCDay();const DN='日一二三四五六';
  const md=x=>(+x.slice(5,7))+'/'+(+x.slice(8,10));
  const M={};(Array.isArray(MEMS)?MEMS:[]).forEach(m=>M[m.k]={n:String(m.name||'').split('・')[0]||m.k,c:m.color||'#ddd'});M.w={n:'伍輪全員',c:'#ffd23f'};
  const L30=(Array.isArray(SCH30)?SCH30:[]).filter(r=>r&&r.date);
  const end=add(tp,30);
  const weeks=[];for(let w=mon;w<=end;w=add(w,7))weeks.push(w);
  const paused=['unpub','off'].includes(SCHST&&SCHST.st);
  const rowsFor=(date,wk)=>{if(wk===mon)return SCH.filter(r=>r&&r.d===wd(date));const P=L30.filter(r=>r.date===date);return P.length?P:(SCHB||[]).filter(r=>r&&+r.d===wd(date))};
  const slot=r=>{const m=M[r.who]||{n:r.who||'',c:'#ddd'};const cx=r.st==='cancel';
    return `<div class="s30s${cx?' cx':''}"><span class="s30t">${r.st==='tbd'?'未定':E(r.t||'')}</span><span class="s30w" style="background:${E(m.c)}">${E(m.n)}</span><span class="s30g">${cx?'<b class="s30x">取消</b> ':''}${E(r.g||'開台')}${r.s?`<small>${E(r.s)}</small>`:''}</span></div>`};
  const html=weeks.map(wk=>{const sun=add(wk,6);const planned=wk===mon||L30.some(r=>r.date>=wk&&r.date<=sun);
    const head=`<h4>${wk===mon?'這週':wk===add(mon,7)?'下週':md(wk)+' 那週'}<small>${md(wk)}（一）～${md(sun)}（日）</small></h4>`;
    if(wk===mon&&paused)return `<div class="s30w0">${head}<p class="lvo">${SCHST.st==='off'?'這週休假中':'這週的週表還沒公布'}</p></div>`;
    if(!planned)return `<div class="s30w0">${head}<p class="lvo">這週還沒排，排好會出現在這裡。</p></div>`;
    const days=[];for(let d=wk;d<=sun;d=add(d,1)){if(d<tp||d>end)continue;const R=rowsFor(d,wk);const on=R.filter(r=>r.who);
      if(on.length)days.push(`<div class="s30d${d===tp?' today':''}"><div class="s30dn">${md(d)}<span>週${DN[wd(d)]}${d===tp?'・今天':''}</span></div><div>${on.map(slot).join('')}</div></div>`);
      else if(R.some(r=>r.g))days.push(`<div class="s30d rest"><div class="s30dn">${md(d)}<span>週${DN[wd(d)]}</span></div><div class="s30rest">${E(R.find(r=>r.g).g)}</div></div>`)}
    return `<div class="s30w0">${head}${days.length?days.join(''):'<p class="lvo">這週剩下的日子沒有排開台。</p>'}</div>`}).join('');
  const sec=document.createElement('div');sec.className='wrap s30';sec.id='sch30';
  sec.innerHTML=`<h3 style="font-size:clamp(22px,2.6vw,28px);margin:30px 0 6px">📅 未來 30 天</h3><p class="lede">已經排好的開台都在這裡，訂閱上面的日曆也會一起收到。</p><div class="s30l">${html}</div>`;
  box0.after(sec);
  const st=document.createElement('style');st.textContent=`.s30 .s30l{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:18px;align-items:start}
.s30 .s30w0{background:var(--card);border:2px solid var(--line);border-radius:18px;box-shadow:5px 5px 0 var(--line);padding:14px 18px}
.s30 h4{margin:0 0 8px;font-size:18px}.s30 h4 small{margin-left:8px;font-weight:400;color:var(--soft);font-size:13px}
.s30 .s30d{display:grid;grid-template-columns:64px 1fr;gap:10px;padding:8px 0;border-top:2px dashed var(--line)}.s30 .s30d:first-of-type{border-top:0}
.s30 .s30d.today .s30dn{color:light-dark(#6d28d9,#b9a5ff)}.s30 .s30dn{font-weight:900;font-size:18px;line-height:1.1}.s30 .s30dn span{display:block;font-size:12px;font-weight:700;color:var(--soft)}
.s30 .s30s{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;margin:2px 0}.s30 .s30t{font-weight:800;min-width:44px}.s30 .s30w{border:2px solid var(--line);border-radius:99px;padding:0 8px;font-size:12px;font-weight:800;color:#1b1410}
.s30 .s30g small{display:block;color:var(--soft);font-size:12px}.s30 .s30s.cx .s30g{text-decoration:line-through;opacity:.6}.s30 .s30x{color:#b3261e;text-decoration:none;display:inline-block}
.s30 .s30d.rest{opacity:.7}.s30 .s30rest{color:var(--soft)}`;
  document.head.append(st);
})();
