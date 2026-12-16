/* fw-admin6：Phase 6 後台效率工具
   1. 時光機：每次存檔或刪除前，把舊版本存進 hist/<路徑>，每筆保留最近 10 版，可一鍵還原
   2. Steam 代碼：網站控制頁抓到的 Steam 資料，貼進「遊戲評論」就能開新評論
   3. AI 潤飾與標籤建議：用後台內建的 Claude（不需要 API 金鑰） */
(()=>{
  const FW=window.FW;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=id=>document.getElementById(id);const T=m=>(window.toast||alert)(m);const A=()=>FW._A5||{};
  const SKIP=/^(hist|join|keylog|log|logs|mail|mails|mst|presence|people)\//;
  const hid=p=>'hist/'+encodeURIComponent(p).replace(/%/g,'_');
  const tm={
    // 每個舊版本存成一份文件（hist/<路徑>~<時間>），不用先讀舊紀錄，成員存檔也記得到
    async snap(ref,act){try{const p=ref&&ref.path;const db=FW.gdb();if(!p||!db||SKIP.test(p))return;const s=await ref.get();if(!s.exists)return;
        const data=s.data();const j=JSON.stringify(data);if(j.length>60000)return;const at=Date.now();
        await db.doc(hid(p)+'~'+at).set({path:p,at,by:window.myId||'',act:act||'修改',t:String(data.title||data.t||data.n||data.name||data.w||'').slice(0,60),d:j})}catch(e){console.warn('時光機沒有記到',e)}},
    async all(){const db=FW.gdb();const q=await db.collection('hist').get();return q.docs.map(d=>({id:d.id,...d.data()})).filter(x=>x.path&&x.at).sort((a,b)=>b.at-a.at)},
    // 每筆只留最近 10 版（管理員打開時光機時順便清）
    async prune(L){const db=FW.gdb();const by={};L.forEach(x=>(by[x.path]=by[x.path]||[]).push(x));for(const k in by)for(const x of by[k].slice(10))await db.doc('hist/'+x.id).delete().catch(()=>{})},
    async restore(id){const db=FW.gdb();const h=await db.doc('hist/'+id).get();if(!h.exists)return false;const x=h.data();const ref=db.doc(x.path);await tm.snap(ref,'還原前');await ref.set(JSON.parse(x.d));return true}};
  FW.tm=tm;
  const wn=k=>{try{return A().wn?.(k)||k}catch(e){return k}};
  const fmt=t=>new Date(t).toLocaleString('zh-TW',{timeZone:'Asia/Taipei',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  const PN={reviews:'遊戲評論',songs:'歌回',vinyl:'黑膠',deals:'合作案件',keys:'序號',hl:'精華',ann:'公告',cases:'合作實績',wish:'許願池',req:'點歌',pets:'動物夥伴',petdiary:'動物日記',petph:'動物相片',progress:'遊戲進度',cfg:'設定',sch:'週表',days:'生日與紀念日',vinpriv:'黑膠帳本'};
  const drawTM=async()=>{const box=$('fw6Tm');if(!box)return;box.innerHTML='<p class="note">讀取中…</p>';let L;try{L=await FW.tm.all()}catch(e){box.innerHTML='<p class="note">讀不到時光機紀錄（只有管理員看得到）。</p>';return}
    FW.tm.prune(L).catch(()=>{});const by={};L.forEach(x=>(by[x.path]=by[x.path]||[]).push(x));const recent=L.slice(0,10);
    box.innerHTML=recent.length?`<ol class="fw6tm">${recent.map(x=>{const vs=by[x.path].slice(0,10);return `<li><div><b>${esc(PN[x.path.split('/')[0]]||x.path.split('/')[0])}${x.t?'・'+esc(x.t):''}</b><span class="note" style="margin:0">${esc(wn(x.by))} ${esc(x.act||'修改')}・${fmt(x.at)}</span></div>
      <details><summary>這筆的 ${vs.length} 個舊版本</summary>${vs.map(v=>`<div class="fw6tv"><span>${fmt(v.at)} ${esc(wn(v.by))}${esc(v.act||'修改')}之前的內容${v.t&&v.t!==x.t?'（'+esc(v.t)+'）':''}</span><button class="btn" type="button" data-tmr="${esc(v.id)}">↩ 還原成這版</button></div>`).join('')}</details></li>`}).join('')}</ol>`:'<p class="note">還沒有變更紀錄。之後每次存檔或刪除，舊內容都會自動留在這裡。</p>'};
  document.addEventListener('click',async e=>{const b=e.target.closest('[data-tmr]');if(!b)return;if(b.dataset.sure!=='1'){b.dataset.sure='1';b.textContent='再按一次確定還原';setTimeout(()=>{b.dataset.sure='';b.textContent='↩ 還原成這版'},4000);return}
    b.disabled=true;try{T(await FW.tm.restore(b.dataset.tmr)?'已還原，目前的內容也先存成一個版本了':'找不到這個版本')}catch(x){T('還原失敗：你可能沒有權限')}drawTM()});

  /* ---------- Steam 代碼 ---------- */
  const decode=c=>{try{const s=String(c||'').trim();if(!s.startsWith('FWS1.'))return null;const o=JSON.parse(decodeURIComponent(escape(atob(s.slice(5)))));return o&&/^\d{1,10}$/.test(String(o.id))&&o.n?o:null}catch(e){return null}};
  const steamIn=v=>{const o=decode(v);const info=$('fw6StI');if(!o){info.textContent='代碼看起來不對，請到網站控制頁重新複製。';return}
    const a=A();if(a.GN&&!a.GN[o.id])a.GN[o.id]=String(o.n).slice(0,120);FW._steam={...o};
    info.innerHTML=`已帶入 <b>${esc(o.n)}</b>（AppID ${esc(o.id)}）${o.tags?.length?'・'+esc(o.tags.join('、')):''}`;a.openRv?.(String(o.id));$('fw6St').value=''};

  /* ---------- AI 潤飾與標籤建議 ---------- */
  const TAGS=Array.isArray(FW._TAGS)?FW._TAGS:[];
  const ai=async btn=>{const f=btn.closest('form');const t=f.elements.t,s=f.elements.s;const draft=(t.value||'').trim()||(s.value||'').trim();if(!draft){T('先寫一點草稿，AI 才知道要潤飾什麼');return}
    const name=f.querySelector('h3')?.textContent||'';const st=FW._steam&&String(FW._steam.n)===name?FW._steam:null;
    let sample=null;try{sample=FW.mock?null:await FW.use('sample')}catch(e){}
    const prompt=`你是台灣實況主組合「伍輪」（珞珞、諾琳）的文字小編。請把下面的遊戲評論草稿潤飾成口語、好笑、帶點自嘲的繁體中文（台灣用語），不要改變原意、不要加入草稿沒有的事實。
遊戲：${name}
${st?.desc?'官方簡介：'+st.desc+'\n':''}草稿：
${draft}

請只回傳 JSON：{"t":"潤飾後的完整評論，300 字以內","s":"一句話短評，20 字以內，要有梗","tags":["從標籤庫挑 3 到 6 個最符合的標籤"]}
標籤庫（只能從這裡挑）：${[...new Set([...(st?.tags||[]),...TAGS])].slice(0,300).join('、')}`;
    btn.disabled=true;const o0=btn.textContent;btn.textContent='✨ 潤飾中…';let r=null;
    try{if(sample)r=await sample.json(prompt,{modelTier:'quick'});else if(FW.mock)r={t:'（mock）'+draft+'，玩完只想說：這遊戲很爛，但我更爛。',s:'（mock）爛得很有誠意',tags:TAGS.slice(0,3)};else{T('這個畫面不能使用 AI，請在 Claude 裡打開後台');return}}
    catch(e){T(e?.code==='rate_limited'?'AI 使用太頻繁，等一下再試':e?.code==='not_granted'?'沒有開放 AI 功能':'AI 暫時沒有回應，請稍後再試');return}finally{btn.disabled=false;btn.textContent=o0}
    if(!r||typeof r!=='object'){T('AI 回傳的格式不對，再按一次試試');return}
    const box=f.querySelector('.fw6ai')||Object.assign(document.createElement('div'),{className:'fw6ai full'});btn.closest('.full').after(box);
    const tg=(Array.isArray(r.tags)?r.tags:[]).map(x=>String(x).slice(0,20)).filter(x=>!TAGS.length||TAGS.includes(x)||st?.tags?.includes(x)).slice(0,6);
    box.innerHTML=`<p class="note" style="margin:0 0 6px">✨ AI 建議（按「套用」才會改到上面的欄位，存檔前都可以再改）</p>${r.s?`<p><b>短評：</b>${esc(String(r.s).slice(0,40))}</p>`:''}${r.t?`<p style="white-space:pre-wrap"><b>評論：</b>${esc(String(r.t).slice(0,1500))}</p>`:''}${tg.length?`<p><b>建議標籤：</b>${tg.map(x=>`<span class="fw6tag">${esc(x)}</span>`).join(' ')}</p>`:''}
      <p style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="button" data-aiok>套用</button><button class="btn" type="button" data-aiundo hidden>還原成我的草稿</button><button class="btn" type="button" data-aino>不要</button></p>`;
    const old={t:t.value,s:s.value};
    box.querySelector('[data-aiok]').onclick=()=>{if(r.t)t.value=String(r.t).slice(0,1500);if(r.s)s.value=String(r.s).slice(0,40);f.dataset.tg=JSON.stringify(tg);box.querySelector('[data-aiundo]').hidden=false;T('已套用，記得按存檔')};
    box.querySelector('[data-aiundo]').onclick=()=>{t.value=old.t;s.value=old.s;delete f.dataset.tg;T('已還原成草稿')};
    box.querySelector('[data-aino]').onclick=()=>box.remove()};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ai]');if(b){e.preventDefault();ai(b)}});

  /* 後台首頁提示（取代 Discord 通知）：7 天內的生日紀念日、離整數里程碑不到 2% 的追蹤數 */
  const ovExtra=(due,days,mkh)=>{const t=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Taipei'}));t.setHours(0,0,0,0);
    (Array.isArray(days)?days:[]).forEach(x=>{if(!/^\d{2}-\d{2}$/.test(x?.md||''))return;let d=new Date(t.getFullYear(),+x.md.slice(0,2)-1,+x.md.slice(3));if(d<t)d.setFullYear(d.getFullYear()+1);const n=Math.round((d-t)/864e5);
      if(n<=7)due.push({d:n,txt:`🎂 ${x.t||'紀念日'}${n===0?'就是今天！':'還有 '+n+' 天'}`})});
    const last=Array.isArray(mkh)&&mkh[mkh.length-1];if(!last)return;const P={l:'珞珞',n:'諾琳'},K={x:'X',ig:'Instagram',twitch:'Twitch',dcard:'Dcard',yt:'YouTube'};
    const goal=v=>{for(const st of [100,500,1000,5000,10000,50000,100000])if(v<st*10)return(Math.floor(v/st)+1)*st;return(Math.floor(v/100000)+1)*100000};
    for(const m in P)for(const k in (last[m]||{})){const v=last[m][k];if(typeof v!=='number'||v<=0)continue;const g=goal(v);if((g-v)/g<0.02)due.push({d:1,txt:`🎉 ${P[m]} ${K[k]||k} ${v.toLocaleString()} 追蹤，差 ${(g-v).toLocaleString()} 就到 ${g.toLocaleString()}`})}};
  FW.adm6={ovExtra,start(){$('fw6St')?.addEventListener('change',e=>steamIn(e.target.value));$('fw6St')?.addEventListener('paste',e=>setTimeout(()=>steamIn(e.target.value),0));
      document.querySelector('nav button[data-p="log"]')?.addEventListener('click',()=>setTimeout(drawTM,50));$('fw6TmR')?.addEventListener('click',drawTM)},drawTM};
})();
