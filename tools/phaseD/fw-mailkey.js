/* fw-mailkey：信件提醒、序號到期／重複、Twitch CSV 重複匯入提示（主程式由 build_admin_gh.py 第 22 步接上 FW.mk2）
   ✉️ 信件
   - 📧 Gmail 原信：有原信連結就直接開；沒有就用寄件人＋主旨在 Gmail 搜尋
   - 🔁 重複邀約：同一家廠商（同網域；gmail 等個人信箱看完整地址）或主旨裡同一款遊戲（《》「」【】裡的名字）之前來過信
   - 🔒 NDA 解禁日：存在 mailState 的 nda；還沒到顯示 🔒，到了顯示 🔓 已解禁
   - ⏰ 3 天沒回：狀態還是「待處理」、收信超過 3 天 → 紅框
   🎁 序號
   - 卡片：過期（還沒兌換）紅框、7 天內到期黃框、同一組序號重複標出來；篩選多一顆「⏳ 快到期」
   - 存檔前檢查重複序號（再按一次存檔才會存）
   📊 Twitch CSV：預覽時列出跟之前匯入重疊的天數（幾天數字一樣），可以選「已匯入過的日子保留原本的數字」 */
(()=>{
  const FW=window.FW;if(!FW)return;
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tp=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const days=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/864e5);
  const md=x=>(+x.slice(5,7))+'/'+(+x.slice(8,10));
  const FREE=/^(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|icloud|me|msn|qq|163|126|proton|protonmail|pm)\./i;
  const addr=s=>{const m=String(s||'').match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/);return m?m[0].toLowerCase():''};
  const vendor=s=>{const a=addr(s);if(!a)return '';const d=a.split('@')[1];return FREE.test(d)?a:d};
  const games=s=>[...String(s||'').matchAll(/[《「【『]([^》」】』]{2,40})[》」】』]/g)].map(m=>m[1].trim().toLowerCase());
  let IDX=[];
  const index=M=>{IDX=[];(M||[]).forEach(m=>(Array.isArray(m.items)?m.items:[]).forEach(it=>IDX.push({day:m.id,id:it.id,v:vendor(it.from),g:games(it.subject),subj:String(it.subject||'')})))};
  const prev=(m,it)=>{const v=vendor(it.from),g=games(it.subject);
    return IDX.filter(x=>!(x.day===m.id&&x.id===it.id)&&x.day<=m.id&&((v&&x.v===v)||g.some(y=>x.g.includes(y)))).sort((a,b)=>b.day.localeCompare(a.day))};
  const late=(m,st)=>(st.status||'待處理')==='待處理'&&/^\d{4}-\d{2}-\d{2}$/.test(m.id)&&days(m.id,tp())>=3;
  const link=it=>{if(/^https:\/\//.test(it.link||''))return `<a class="fw-gm" href="${esc(it.link)}" target="_blank" rel="noopener">📧 Gmail 原信</a>`;
    const a=addr(it.from),q=[a?`from:(${a})`:'',it.subject?`"${String(it.subject).replace(/"/g,'').slice(0,60)}"`:''].filter(Boolean).join(' ');
    return q?`<a class="fw-gm" href="https://mail.google.com/mail/u/0/#search/${encodeURIComponent(q)}" target="_blank" rel="noopener">📧 在 Gmail 搜尋這封</a>`:''};
  const tags=(m,it,st)=>{const o=[];
    if(late(m,st))o.push(`<span class="tag fw-late">⏰ ${days(m.id,tp())} 天沒回</span>`);
    const P=prev(m,it);if(P.length)o.push(`<span class="tag fw-dup" title="${esc(P.slice(0,3).map(x=>md(x.day)+' '+x.subj).join('\n'))}">🔁 之前來過 ${P.length} 次（上次 ${md(P[0].day)}）</span>`);
    if(/^\d{4}-\d{2}-\d{2}$/.test(st.nda||''))o.push(tp()>=st.nda?`<span class="tag fw-ndaok">🔓 NDA 已解禁（${md(st.nda)}）</span>`:`<span class="tag fw-nda">🔒 NDA 到 ${md(st.nda)}</span>`);
    return o.join('')};
  const cls=(m,it,st)=>(late(m,st)?' fw-latec':'')+(st.nda&&tp()>=st.nda&&!['已完成','略過'].includes(st.status)?' fw-ndac':'');
  /* ---------- 序號 ---------- */
  const nk=c=>String(c||'').replace(/[\s-]/g,'').toUpperCase();
  const done=r=>['已兌換','過期'].includes(r.st);
  const soon=r=>{if(done(r)||!/^\d{4}-\d{2}-\d{2}$/.test(r.exp||''))return false;return days(tp(),r.exp)<=7};
  const kcls=(r,L)=>{if(done(r)||!r.exp)return dupIn(r,L)?' fw-kdup':'';const d=days(tp(),r.exp);return (d<0?' fw-kexp':d<=7?' fw-ksoon':'')+(dupIn(r,L)?' fw-kdup':'')};
  const dupIn=(r,L)=>{const c=nk(r.code);return !!c&&(L||[]).some(x=>x._k!==r._k&&nk(x.code)===c)};
  const kbadge=(r,L)=>{const o=[];if(!done(r)&&r.exp){const d=days(tp(),r.exp);if(d<0)o.push('<span class="badge fw-kb-exp">已過期還沒兌換</span>');else if(d<=7)o.push(`<span class="badge fw-kb-soon">⏳ ${d?'剩 '+d+' 天':'今天到期'}</span>`)}
    if(dupIn(r,L))o.push('<span class="badge fw-kb-dup">⚠️ 序號重複</span>');return o.join('')};
  let dupOk='';
  const dupKey=(v,cur)=>{const c=nk(v.code);if(!c)return '';const D=window.FW?._DATA?.keys||{};
    const hit=Object.entries(D).find(([k,r])=>k!==cur&&nk(r.code)===c);if(!hit){dupOk='';return ''}
    if(dupOk===c){dupOk='';return ''}dupOk=c;return `這組序號跟「${hit[1].game||'另一筆'}」重複了，確定要存的話再按一次存檔`};
  /* ---------- Twitch CSV ---------- */
  const twPrev=(by,had)=>{const box=document.getElementById('twPrev');if(!box)return;box.querySelector('.fw-twdup')?.remove();
    let over=0,same=0;const ms=[];
    for(const[ym,dd]of Object.entries(by)){const old=(had[ym]||{}).days||{};let o=0;for(const[d,v]of Object.entries(dd))if(old[d]){o++;over++;if(JSON.stringify(old[d])===JSON.stringify(v))same++}if(o)ms.push(`${+ym.slice(5)} 月 ${o} 天`)}
    if(!over)return;
    const el=document.createElement('div');el.className='fw-twdup';
    el.innerHTML=`<p style="margin:0 0 6px">⚠️ 這個檔案有 <b>${over}</b> 天之前匯入過（${esc(ms.join('、'))}）${same===over?'，數字都一樣，可能是同一份檔案。':same?`，其中 ${same} 天數字一樣、${over-same} 天不一樣。`:'，數字跟之前不一樣。'}</p>
      <label style="display:flex;gap:6px;align-items:center;margin:0"><input type="checkbox" id="twSkip"> 已經匯入過的日子保留原本的數字（只補新的日子）</label>`;
    box.querySelector('#twImGo')?.before(el)};
  FW.mk2={index,link,tags,cls,kcls,kbadge,soon,dupKey,twPrev};
  document.head.append(Object.assign(document.createElement('style'),{textContent:`
.mi .fw-gm{display:inline-block;margin-right:8px;font-weight:700}
.tag.fw-late{background:#ffd9d6;color:#8a1c12;border-color:#b3261e}.tag.fw-dup{background:#e9e3ff}.tag.fw-nda{background:#eef2f6}.tag.fw-ndaok{background:#d9f5e1;color:#14532d}
.card.mi.fw-latec{outline:3px solid #b3261e;outline-offset:-3px}.card.mi.fw-ndac{outline:3px solid #2e9d5b;outline-offset:-3px}
#keyList .card.fw-kexp{outline:3px solid #b3261e;outline-offset:-3px}#keyList .card.fw-ksoon{outline:3px solid #e0a400;outline-offset:-3px;background:#fffbe8}
#keyList .card.fw-kdup .mask{background:#ffe0dd}
.badge.fw-kb-exp{background:#b3261e;color:#fff}.badge.fw-kb-soon{background:#ffd23f}.badge.fw-kb-dup{background:#ffd9d6;color:#8a1c12}
.fw-twdup{margin:0 0 10px;padding:10px 12px;border-radius:10px;background:#fff3c4;border:2px solid #e0a400}`}));
})();
