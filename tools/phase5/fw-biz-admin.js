/* fw-biz-admin：Phase 5 後台（商務頁設定、結案戰報、評論與黑膠社群圖卡）
   前台只拿得到「每月件數」，案件名稱、金額、窗口都不會寫進 cfg/biz */
(()=>{
  const FW=window.FW;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const $=id=>document.getElementById(id);const D=()=>FW._DATA||{};const A=()=>FW._A5||{};const T=m=>(window.toast||alert)(m);
  const H=u=>/^https:\/\/\S+$/.test(u||'')?String(u).slice(0,500):'';
  const rows=(t,n)=>String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).slice(0,n).map(l=>l.split(/[｜|]/).map(x=>x.trim()));
  const tpe=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const addM=(ym,n)=>{const[y,m]=ym.split('-').map(Number);return new Date(Date.UTC(y,m-1+n,1)).toISOString().slice(0,7)};
  const db=()=>FW.gdb();let BIZ={};

  /* ---------- 商務頁設定：檔期燈號、FAQ、設備 ---------- */
  const capNow=()=>{const c={};Object.values(D().deals||{}).forEach(r=>{if(!r||r.st==='婉拒或取消'||!/^\d{4}-\d{2}/.test(r.due||''))return;const k=r.due.slice(0,7);c[k]=(c[k]||0)+1});
    const m0=tpe().slice(0,7);const out={};for(let i=0;i<6;i++){const k=addM(m0,i);out[k]=c[k]||0}return out};
  const lab=(n,full)=>n>=full?'已滿檔':n>=full-1?'檔期緊湊':'尚有餘裕';
  const render=()=>{const f=$('fw5Biz');if(!f||f.contains(document.activeElement))return;const full=Math.max(1,+BIZ.full||3);const cap=capNow();
    f.innerHTML=`<p class="note" style="margin:0 0 8px">網站上的「預計月份」燈號只會顯示每個月有幾件（依案件的「截止或下一步日期」計算，不含婉拒），不會公開案件名稱、品牌或金額。</p>
      <div class="fw5cg">${Object.entries(cap).map(([k,n])=>`<span><b>${k.replace('-','/')}</b>${n} 件・${lab(n,full)}</span>`).join('')}</div>
      <label>幾件算滿檔<input name="full" type="number" min="1" max="20" value="${full}" data-nodraft></label>
      <label class="full">合作常見問題（問題｜回答，一行一題；留白會用網站預設的 5 題）<textarea name="faq" rows="4" data-nodraft>${esc((BIZ.faq||[]).map(x=>x.q+'｜'+x.a).join('\n'))}</textarea></label>
      <label class="full">設備與好物（誰｜名稱｜說明｜連結｜圖片網址，後兩個選填）<textarea name="gear" rows="4" data-nodraft placeholder="珞珞｜Shure SM7B｜動態麥克風，吃雜音很乖｜https://…">${esc((BIZ.gear||[]).map(x=>[x.who||'',x.t,x.d||'',x.u||'',x.img||''].join('｜').replace(/｜+$/,'')).join('\n'))}</textarea></label>
      <div class="full act"><button class="btn p">存檔並更新燈號</button>${BIZ.at?`<span class="note">上次更新 ${new Date(BIZ.at).toLocaleString('zh-TW',{timeZone:'Asia/Taipei'})}</span>`:''}</div>`};
  const saveBiz=async e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));const bad=[];
    const faq=rows(v.faq,20).filter(p=>p[0]&&p[1]).map(([q,a])=>({q:q.slice(0,80),a:a.slice(0,300)}));
    const gear=rows(v.gear,24).filter(p=>p[1]).map(([who,t,d,u,img])=>{const o={t:t.slice(0,60)};if(who)o.who=who.slice(0,20);if(d)o.d=d.slice(0,160);if(u){if(H(u))o.u=H(u);else bad.push(`「${t}」的連結要是 https`)}if(img){if(H(img))o.img=H(img);else bad.push(`「${t}」的圖片網址要是 https`)}return o});
    if(bad.length)return T(bad[0]);
    try{await db().doc('cfg/biz').set({cap:capNow(),full:Math.max(1,Math.min(20,+v.full||3)),faq,gear,by:window.myId||'',at:Date.now()});document.activeElement?.blur();T('商務頁設定已存檔，下次同步就會更新網站')}catch(x){console.warn(x);T('存檔失敗：你可能沒有編輯權限')}};

  /* ---------- 結案戰報 ---------- */
  const ED=['待結案','已完成'];
  const repForm=()=>{const f=$('fw5Rep');if(!f||f.contains(document.activeElement))return;const ds=Object.entries(D().deals||{}).filter(([,r])=>r&&ED.includes(r.st)).sort((a,b)=>String(b[1].due||'').localeCompare(a[1].due||''));
    f.innerHTML=ds.length?`<label>哪個案件<select name="id">${ds.map(([k,r])=>`<option value="${esc(k)}">${esc(r.title)}${r.brand?'・'+esc(r.brand):''}（${esc(r.st)}）</option>`).join('')}</select></label>
      <label>直播日期（開始）<input name="d0" type="date"></label><label>直播日期（結束）<input name="d1" type="date"></label>
      <label>觀看人數<input name="views" inputmode="numeric" maxlength="12"></label><label>最高同時觀看<input name="peak" inputmode="numeric" maxlength="12"></label><label>平均同時觀看<input name="ccv" inputmode="numeric" maxlength="12"></label>
      <label>聊天訊息數<input name="chat" inputmode="numeric" maxlength="12"></label><label>新追隨<input name="fol" inputmode="numeric" maxlength="12"></label>
      <label class="full">其他精華或 VOD 連結（一行一個，會和精華牆在這段日期內新增的精華合併）<textarea name="links" rows="2"></textarea></label>
      <label class="full">給廠商的話<textarea name="msg" rows="3" maxlength="800">感謝這次的合作！以下是直播成效整理，如需原始數據或精華檔案歡迎再跟我們說。</textarea></label>
      <div class="full act"><button class="btn p">產生戰報</button><span class="note">戰報不會放上網站，也不會包含報價、窗口或款項資訊。</span></div>`:'<p class="note">狀態是「待結案」或「已完成」的案件會出現在這裡。</p>'};
  const repHTML=(r,v,clips)=>{const st=[['觀看人數',v.views],['最高同時觀看',v.peak],['平均同時觀看',v.ccv],['聊天訊息數',v.chat],['新追隨',v.fol]].filter(x=>String(x[1]||'').trim());
    const dt=[v.d0,v.d1].filter(Boolean).map(d=>d.replace(/-/g,'/')).join(' – ');
    return `<!DOCTYPE html><html lang="zh-Hant-TW"><head><meta charset="utf-8"><title>${esc(r.title)} 結案報告｜FIFTH WHEEL 伍輪</title><meta name="viewport" content="width=device-width,initial-scale=1">
<style>body{margin:0;background:#fffaf0;color:#1b1410;font:16px/1.7 "Noto Sans TC",system-ui,sans-serif}main{max-width:820px;margin:0 auto;padding:32px 24px}header{background:#ffd23f;border:3px solid #1b1410;border-radius:18px;padding:22px 26px;box-shadow:6px 6px 0 #1b1410}
header small{font-weight:900;letter-spacing:.12em}h1{margin:6px 0 4px;font-size:30px}h2{font-size:20px;margin:30px 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px}.g div{border:3px solid #1b1410;border-radius:14px;padding:12px 14px;background:#fff}
.g b{display:block;font-size:28px}.g span{font-weight:700;color:#5e5246}ul{padding-left:1.2em}a{color:#6a1fe0}footer{margin-top:40px;font-size:13px;color:#5e5246}@media print{header,.g div{box-shadow:none}}</style></head><body><main>
<header><small>FIFTH WHEEL 伍輪・合作結案報告</small><h1>${esc(r.title)}</h1><div>${r.brand?esc(r.brand)+'・':''}${esc(dt||r.due||'')}</div></header>
${v.msg?`<p style="margin-top:22px">${esc(v.msg).replace(/\n/g,'<br>')}</p>`:''}
${r.deliver?`<h2>交付內容</h2><p>${esc(r.deliver).replace(/\n/g,'<br>')}</p>`:''}
${st.length?`<h2>直播成效</h2><div class="g">${st.map(([l,x])=>`<div><b>${esc(x)}</b><span>${l}</span></div>`).join('')}</div>`:''}
${clips.length?`<h2>精華與 VOD</h2><ul>${clips.map(c=>`<li><a href="${esc(c.url)}">${esc(c.title||c.url)}</a></li>`).join('')}</ul>`:''}
<footer>報告產生於 ${tpe().replace(/-/g,'/')}・twitch.tv/luoluo1030・twitch.tv/noreen_cani</footer></main></body></html>`};
  let lastRep=null;
  const makeRep=e=>{e.preventDefault();const v=Object.fromEntries(new FormData(e.target));const r=(D().deals||{})[v.id];if(!r)return;
    const t0=v.d0?Date.parse(v.d0+'T00:00:00+08:00'):0,t1=v.d1?Date.parse(v.d1+'T23:59:59+08:00'):0;
    const hl=t0?Object.values(D().hl||{}).filter(h=>h&&H(h.url)&&h.at>=t0&&(!t1||h.at<=t1)).map(h=>({url:h.url,title:h.title})):[];
    const ex=String(v.links||'').split('\n').map(x=>x.trim()).filter(H).map(u=>({url:u,title:''}));
    const html=repHTML(r,v,[...hl,...ex].slice(0,20));lastRep={html,name:`${r.title}-結案報告.html`.replace(/[\\/:*?"<>|]+/g,'-')};
    const d=$('fw5RepDlg');$('fw5RepF').srcdoc=html;d.showModal?.()};
  const dlRep=async()=>{if(!lastRep)return;const d=window.claude?await FW.use('downloads').catch(()=>null):null;const blob=new Blob([lastRep.html],{type:'text/html'});
    if(!d){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=lastRep.name;document.body.append(a);a.click();setTimeout(()=>a.remove(),1000);return}
    try{await d.save({filename:lastRep.name,data:blob});T('戰報已下載，可以直接寄給廠商，或用瀏覽器打開後列印成 PDF')}catch(x){T(x&&x.code==='declined'?'已取消下載':'下載失敗')}};

  /* ---------- 社群圖卡：遊戲評論、黑膠 ---------- */
  const SC5=[['kuso','糞作指數'],['fun','趣味性'],['show','節目效果'],['pol','精神污染'],['buy','推薦購買']];
  let pick={rv:'',vin:''};
  const own=k=>k==='rv'||k==='vin';
  const list=k=>{const a=A();if(k==='rv')return Object.entries(a.RVS||{}).filter(([,r])=>r&&r.id).sort((x,y)=>(y[1].at||0)-(x[1].at||0)).map(([id,r])=>({id,r,label:(a.GN?.[r.id]||r.n||'Steam '+r.id)+'・'+(a.wn?.(r.who)||'')}));
    return Object.entries(a.VIN||{}).filter(([,v])=>v&&v.t).sort((x,y)=>(y[1].at||0)-(x[1].at||0)).map(([id,v])=>({id,r:v,label:v.t+(v.a?'・'+v.a:'')}))};
  const ctl=k=>{const L=list(k);if(!L.find(x=>x.id===pick[k]))pick[k]=L[0]?.id||'';$('scCtl').innerHTML=L.length?`<label class="note" style="margin:0">選一${k==='rv'?'則評論':'張黑膠'} <select id="sc5Sel">${L.map(x=>`<option value="${esc(x.id)}"${x.id===pick[k]?' selected':''}>${esc(x.label)}</option>`).join('')}</select></label>`:`<p class="note">還沒有${k==='rv'?'評論':'黑膠'}資料。</p>`;
    $('sc5Sel')?.addEventListener('change',e=>{pick[k]=e.target.value;draw(k)})};
  const loadBlob=u=>new Promise(r=>{if(!u)return r(null);const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=u});
  const draw=async k=>{const a=A();const[W,Hh,lab]=a.fmt||[1080,1350,''];const L=list(k);const it=L.find(x=>x.id===pick[k]);
    try{await Promise.all(['900 60px "Noto Sans TC"','400 30px Bungee'].map(f=>document.fonts.load(f)))}catch(e){}
    const{cx,INK,F,wide,pad,hh}=a.base(W,Hh,k==='rv'?'遊戲鑑定':'黑膠收藏',it?(k==='rv'?(a.wn?.(it.r.who)||'')+'評':(it.r.y||'')):'');const foot=wide?70:(Hh>1500?120:96);
    if(!it){cx.fillStyle=INK;cx.font=`700 40px ${F}`;cx.fillText('還沒有資料',pad,hh+120);a.foot(cx,W,Hh,wide,pad,foot);return}
    const r=it.r;let y=hh+(wide?70:110);
    if(k==='rv'){cx.fillStyle=INK;cx.font=`900 ${wide?64:84}px ${F}`;const nm=a.GN?.[r.id]||r.n||'Steam '+r.id;a.wrap(cx,nm,W-pad*2,2).forEach(l=>{cx.fillText(l,pad,y);y+=wide?74:96});
      if(r.s){cx.font=`700 ${wide?36:46}px ${F}`;cx.fillStyle='#5e5246';a.wrap(cx,'「'+r.s+'」',W-pad*2,2).forEach(l=>{cx.fillText(l,pad,y+10);y+=wide?48:60});y+=20}
      const sc=r.sc||{};const rows=SC5.map(([kk,l])=>[l,sc[kk]!=null?+sc[kk]:kk==='kuso'&&r.f!=null?r.f*2:kk==='buy'&&r.r!=null?r.r*2:null]).filter(x=>x[1]!=null);
      const bw=W-pad*2-(wide?200:240)-(wide?130:150),rh=wide?Math.min(70,(Hh-y-foot-20)/Math.max(rows.length,1)):Math.min(Hh>1500?150:110,(Hh-y-foot-30)/Math.max(rows.length,1));
      rows.forEach(([l,v],i)=>{const Y=y+20+i*rh;cx.fillStyle=INK;cx.font=`900 ${wide?30:38}px ${F}`;cx.fillText(l,pad,Y+rh*.5);const X=pad+(wide?200:240);
        cx.fillStyle='#fff';a.rr(cx,X,Y+rh*.18,bw,rh*.44,rh*.22);cx.fill();cx.strokeStyle=INK;cx.lineWidth=4;cx.stroke();cx.fillStyle=l==='糞作指數'||l==='精神污染'?'#ffb0b0':'#ffd23f';
        if(v>0){a.rr(cx,X,Y+rh*.18,Math.max(rh*.44,bw*v/10),rh*.44,rh*.22);cx.fill();cx.stroke()}cx.fillStyle=INK;cx.font=`900 ${wide?28:34}px ${F}`;cx.textAlign='right';cx.fillText(v+' / 10',W-pad,Y+rh*.5);cx.textAlign='left'})}
    else{const im=await loadBlob(a.blob?.(r.f));const S=wide?Hh-hh-foot-80:W-pad*2-(Hh>1500?0:180);const ix=pad,iy=y-40;
      if(im){cx.drawImage(im,ix,iy,S,S)}else{cx.fillStyle='#1b1410';cx.beginPath();cx.arc(ix+S/2,iy+S/2,S/2,0,7);cx.fill();cx.fillStyle='#ffd23f';cx.beginPath();cx.arc(ix+S/2,iy+S/2,S/6,0,7);cx.fill()}
      cx.strokeStyle=INK;cx.lineWidth=6;cx.strokeRect(ix,iy,S,S);let tx=wide?ix+S+50:pad,ty=wide?y:iy+S+(Hh>1500?110:80);const tw=wide?W-tx-pad:W-pad*2;
      cx.fillStyle=INK;cx.font=`900 ${wide?56:72}px ${F}`;a.wrap(cx,r.t,tw,2).forEach(l=>{cx.fillText(l,tx,ty);ty+=wide?66:86});cx.font=`700 ${wide?34:44}px ${F}`;cx.fillStyle='#5e5246';if(r.a){cx.fillText(a.fit(cx,r.a,tw),tx,ty);ty+=wide?52:64}
      const meta=[r.gn,r.fmt].filter(Boolean).join('・');if(meta){cx.font=`700 ${wide?26:32}px ${F}`;cx.fillText(a.fit(cx,meta,tw),tx,ty);ty+=wide?44:52}
      if(r.story&&(Hh-foot-ty>120)){cx.font=`400 ${wide?26:32}px ${F}`;cx.fillStyle=INK;a.wrap(cx,r.story,tw,wide?4:3).forEach(l=>{cx.fillText(l,tx,ty+10);ty+=wide?38:46})}}
    a.foot(cx,W,Hh,wide,pad,foot);$('scInfo').textContent=`${lab}・${W}×${Hh}px`};
  FW.sc5={own,sel:(k,id)=>{if(own(k))pick[k]=String(id)},redraw:k=>{ctl(k);draw(k)},name:()=>{const k=document.querySelector('#scKinds [aria-pressed=true]')?.dataset.kind;const it=list(k).find(x=>x.id===pick[k]);return(k==='rv'?'評論-':'黑膠-')+String(it?.label||'').split('・')[0].replace(/[\\/:*?"<>|\s]+/g,'-').slice(0,40)}};

  FW.biz5={
    start(){const f=$('fw5Biz');if(!f||!db())return;f.addEventListener('submit',saveBiz);$('fw5Rep')?.addEventListener('submit',makeRep);$('fw5RepDl')?.addEventListener('click',dlRep);
      $('fw5RepPr')?.addEventListener('click',()=>{try{$('fw5RepF').contentWindow.print()}catch(e){T('請先下載，再用瀏覽器打開列印')}});$('fw5RepX')?.addEventListener('click',()=>$('fw5RepDlg').close());
      db().doc('cfg/biz').onSnapshot(s=>{BIZ=s.exists?{...s.data()}:{};render()},()=>{});render();repForm()},
    refresh(){render();repForm()}};
})();
