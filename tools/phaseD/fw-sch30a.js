/* fw-sch30a：後台週表「本週／下週／第 3～5 週」＋週表貼文
   - 本週：照舊存 sched/d0..d6（每週重複的週表）；這週某天如果有預排（schd/<日期>），畫面和前台都以預排為準，
     存檔時兩邊一起更新（主程式 schSave 會呼叫 FW.schw.mirror）
   - 下週～第 5 週：每天一份 schd/<YYYY-MM-DD> {date,d,slots,rest}；到了那週，前台（build_index_e.py 的 shim）逐天換上預排
   - 主程式的 renderSch／schSave 由 build_admin_gh.py 改成讀 FW.schw.wk()；範本、撞期、整週存檔（fw-sch.js）照樣能用
   - 📋 週表貼文：依目前選的那週產生 X／Discord 用的文字，可以先改再複製 */
(()=>{
  const FW=window.FW,$=id=>document.getElementById(id),wk=$('wk');if(!FW||!wk||!FW.sch)return;
  const T=m=>(window.toast||alert)(m),db=()=>FW.gh?.db||FW.gdb?.();
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const DN='日一二三四五六',ORDER=[1,2,3,4,5,6,0],N=5;
  const tp=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const add=(x,n)=>{const d=new Date(x+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10)};
  const wd=x=>new Date(x+'T00:00:00Z').getUTCDay();
  const md=x=>(+x.slice(5,7))+'/'+(+x.slice(8,10));
  const mon=()=>{const t=tp();return add(t,-((wd(t)+6)%7))};
  const date=(off,i)=>add(mon(),off*7+i);
  let off=0,D={},BASE={};
  const toSlots=s=>Array.isArray(s?.slots)?s.slots:[];
  FW.schw={
    off:()=>off,
    wk:()=>off?ORDER.map((d,i)=>{const x=date(off,i);return{date:x,md:md(x)+(D[x]?'':'・沿用每週固定'),doc:D[x]||BASE['d'+d]||null}}):null,
    at:(o,i)=>D[date(o,i)]||null,
    // 本週：有預排的日子用預排蓋掉 sched/dN（畫面、做圖、總覽都會一致）
    overlay:S=>{if(!S.__fwb){BASE={...S};Object.defineProperty(S,'__fwb',{value:1})}for(let i=0;i<7;i++){const x=D[date(0,i)];if(x)S['d'+ORDER[i]]=x}},
    // 本週存檔時，那天如果有預排就一起更新，免得前台又被舊的預排蓋掉
    mirror:async(d,data)=>{const x=date(0,(d+6)%7);if(!D[x])return;
      try{await db().doc('schd/'+x).set({date:x,...data,by:FW.gh?.me?.id||'',at:Date.now()})}catch(e){console.warn(e);T('預排沒有同步成功，請再存一次')}}
  };
  document.head.append(Object.assign(document.createElement('style'),{textContent:`
#wk .fw-wkd{font-size:.62em;font-weight:700;opacity:.75}
.fw-wksw{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:0 0 10px}.fw-wksw .btn{min-height:36px}.fw-wksw .btn[aria-pressed="true"]{background:#ffd23f;font-weight:800}
.fw-wksw small{font-weight:400;opacity:.75;margin-left:4px}.fw-wknote{margin:0 0 12px;padding:8px 12px;border-radius:10px;background:#eef6ff;font-size:13px}
.fw-post{margin:0 0 14px;padding:12px;border:2px solid #1b1410;border-radius:14px;background:#fffaf0}.fw-post textarea{width:100%;min-height:200px;font:14px/1.6 ui-monospace,Menlo,Consolas,monospace}
.fw-post .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}`}));
  const sw=document.createElement('div');sw.className='fw-wksw';sw.setAttribute('role','group');sw.setAttribute('aria-label','編輯哪一週');
  const note=document.createElement('p');note.className='fw-wknote';note.hidden=true;
  const pb=document.createElement('div');pb.className='fw-post';pb.hidden=true;
  const first=wk.parentNode.querySelector('.fw-schtb')||wk;first.before(sw);sw.after(note);
  const lab=o=>o===0?'本週':o===1?'下週':`第 ${o+1} 週`;
  const draw=()=>{sw.innerHTML='<span class="note" style="margin:0">📅 編輯</span>'+Array.from({length:N},(_,o)=>
      `<button type="button" class="btn" data-off="${o}" aria-pressed="${o===off}">${lab(o)}<small>${md(date(o,0))}–${md(date(o,6))}</small></button>`).join('')+
      '<button type="button" class="btn" data-post="x">📋 X 貼文</button><button type="button" class="btn" data-post="dc">📋 Discord 貼文</button>';
    const has=ORDER.some((d,i)=>D[date(0,i)]);
    note.hidden=false;
    note.textContent=off?`這是 ${md(date(off,0))}–${md(date(off,6))} 的預排：存檔後前台「📅 未來 30 天」和日曆會先顯示，到了那週的週一自動換上週表。標「沿用每週固定」的日子還沒預排，沒改就照固定週表。`
      :has?'本週有幾天是之前預排的，畫面顯示的是預排內容；在這裡改完存檔，前台會一起更新。':'本週：存檔後就是每週固定的週表（之後沒有預排的週也會沿用）。'};
  sw.addEventListener('click',e=>{const b=e.target.closest('[data-off]');
    if(b){const o=+b.dataset.off;if(o===off)return;
      if(FW.sch.dirty().size&&!confirm('這週還有沒存檔的修改，切換會放棄這些修改，確定嗎？'))return;
      FW.sch.dirty().clear();off=o;draw();pb.hidden=true;FW.sch.render();return}
    const p=e.target.closest('[data-post]');if(p)post(p.dataset.post)});
  /* ---------- 週表貼文 ---------- */
  const days=o=>ORDER.map((d,i)=>{const x=date(o,i);const s=o===0?FW.sch.sch?.()['d'+d]:(D[x]||BASE['d'+d]);
    return{x,d,sl:toSlots(s),rest:(s&&s.rest)||''}});
  const nm=()=>{const M={};(FW.sch.mem()||[]).forEach(m=>M[m.k]=String(m.name||'').split('・')[0]||m.k);M.w='伍輪全員';return M};
  const URL='https://luoluo1030.github.io/fifth_wheel_v2/#schedule';
  function text(kind){const M=nm(),L=days(off),a=md(L[0].x),b=md(L[6].x);
    const head=off===0?'本週':off===1?'下週':`${a} 那週`;
    const line=(x,sl)=>{const who=sl.who==='w'?'伍輪全員':(M[sl.who]||sl.who||'');const t=sl.st==='tbd'?'時間未定':sl.t;const g=sl.g||'開台';
      if(kind==='x')return `${sl.st==='cancel'?'❌ ':''}${md(x)}（${DN[wd(x)]}）${t} ${who}｜${g}${sl.st==='cancel'?'（取消）':''}`;
      const body=`**${md(x)}（${DN[wd(x)]}）${t}**　${who}｜${g}${sl.s?`（${sl.s}）`:''}`;return sl.st==='cancel'?`~~${body}~~ 取消`:body};
    const out=[];
    if(kind==='x'){out.push(`📅 伍輪${head}開台 ${a}–${b}`,'');L.forEach(y=>y.sl.forEach(sl=>out.push(line(y.x,sl))));
      const rest=L.filter(y=>!y.sl.length).map(y=>md(y.x));if(rest.length)out.push('',`休息：${rest.join('、')}`);
      out.push('',URL,'#伍輪 #FIFTHWHEEL #Twitch')}
    else{out.push(`## 📅 伍輪${head}開台（${a}–${b}）`,'');
      L.forEach(y=>{if(y.sl.length)y.sl.forEach(sl=>out.push('• '+line(y.x,sl)));else out.push(`• ${md(y.x)}（${DN[wd(y.x)]}）休息${y.rest?'｜'+y.rest:''}`)});
      out.push('','完整週表和日曆訂閱：'+URL)}
    return out.join('\n')}
  const xlen=s=>[...s].reduce((n,c)=>n+(/[\u1100-\uffff]/.test(c)?2:1),0);
  function post(kind){const t=text(kind);pb.hidden=false;sw.after(pb);
    pb.innerHTML=`<b>${kind==='x'?'X':'Discord'} 貼文（${lab(off)}）</b><span class="note" style="margin:0 0 0 8px">用已存檔的內容產生，可以先改再複製</span>
      <textarea aria-label="貼文內容">${esc(t)}</textarea><div class="row"><button type="button" class="btn p" data-copy>複製</button><button type="button" class="btn" data-close>關閉</button><span class="note" style="margin:0" data-len></span></div>`;
    const ta=pb.querySelector('textarea'),ln=pb.querySelector('[data-len]');
    const upd=()=>{if(kind==='x'){const n=xlen(ta.value.replace(/https?:\/\/\S+/g,'x'.repeat(23)));ln.textContent=`約 ${n}/280（中文算 2）${n>280?'，太長了，X 會擋':''}`;ln.style.color=n>280?'#b3261e':''}};
    ta.addEventListener('input',upd);upd();
    pb.querySelector('[data-close]').onclick=()=>{pb.hidden=true};
    pb.querySelector('[data-copy]').onclick=async()=>{try{await navigator.clipboard.writeText(ta.value);T('已複製')}catch(e){ta.select();document.execCommand('copy');T('已複製')}}}
  /* ---------- 讀預排 ---------- */
  const fill=docs=>{D={};docs.forEach(d=>{const x=d.data();if(/^\d{4}-\d{2}-\d{2}$/.test(d.id))D[d.id]=x});
    const S=FW.sch.sch?.();if(S)FW.schw.overlay(S);draw();if(!FW.sch.dirty().size)FW.sch.render()};
  try{db().collection('schd').onSnapshot(s=>fill(s.docs||[]),e=>console.warn(e))}catch(e){console.warn(e)}
  draw();
})();
