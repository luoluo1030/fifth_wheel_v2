/* fw-fanx：Phase 4 後台「粉絲專區」新欄位（二創藝廊、數位周邊、企劃登機證、隱藏彩蛋、梗出處） */
(()=>{
  const FW=window.FW;const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const A=a=>Array.isArray(a)?a:[];const H=u=>/^https:\/\/\S+$/.test(u||'')?String(u).slice(0,500):'';
  const rows=(t,n)=>String(t||'').split('\n').map(l=>l.trim()).filter(Boolean).slice(0,n).map(l=>l.split(/[｜|]/).map(x=>x.trim()));
  const join=r=>r.map(x=>x??'').join('｜').replace(/｜+$/,'');
  const LOCK='🔒已加密';
  FW.fanX={
    memesText:F=>A(F.memes).map(x=>join([x.w,x.d||'',x.c||''])).join('\n'),
    fields(F){const g=F.egg||{};return `
  <h3 class="full" style="margin:12px 0 0">Phase 4 粉絲互動</h3>
  <label class="full">二創藝廊（圖片網址｜繪師｜繪師連結｜作品標題，網址都要 https）<textarea name="fx_art" rows="3" placeholder="https://i.imgur.com/xxx.jpg｜小明｜https://x.com/xiaoming｜猩猩與大狼">${esc(A(F.art).map(x=>join([x.img,x.by||'',x.u||'',x.t||''])).join('\n'))}</textarea></label>
  <label class="full">數位周邊（名稱｜說明｜下載網址｜密碼，密碼選填）<textarea name="fx_loot" rows="3" placeholder="三週年桌布｜開台限定｜https://drive.google.com/…｜wolf2026">${esc(A(F.loot).map(x=>join([x.t,x.d||'',x.enc?LOCK:(x.u||'')])).join('\n'))}</textarea>
    <span class="note">有填密碼的連結會先在這台電腦加密，網站上只看得到加密後的亂碼，粉絲輸入密碼才解得開。密碼不會存檔。已加密的那行會顯示「${LOCK}」，保持原樣就沿用；要換連結或密碼就整行重填。</span></label>
  <label class="full">企劃登機證（YYYY-MM-DD HH:MM｜企劃名稱｜說明，台北時間，活動前 48 小時開放領取）<textarea name="fx_ev" rows="2" placeholder="2027-01-20 20:00｜伍輪三週年｜開台抽獎＋雙人連線">${esc(A(F.events).map(x=>join([x.at,x.t,x.d||''])).join('\n'))}</textarea></label>
  <label class="full">隱藏彩蛋訊息（Konami 指令或通關密語觸發）<textarea name="fx_emsg" rows="2" maxlength="300">${esc(g.msg||'')}</textarea></label>
  <label>彩蛋桌布圖片網址（https，選填）<input name="fx_eimg" maxlength="500" value="${esc(g.img||'')}"></label>
  <label>彩蛋語音網址（https，選填）<input name="fx_eau" maxlength="500" value="${esc(g.audio||'')}"></label>
  <label>通關密語（在網站搜尋框輸入就會觸發，選填）<input name="fx_eword" maxlength="30" value="${esc(g.word||'')}"></label>`},
    async read(form,F){const v=Object.fromEntries(new FormData(form));const bad=[];
      const memes=rows(v.memes,30).filter(p=>p[0]).map(([w,d,c],i)=>{const o={w:w.slice(0,60)};if(d)o.d=d.slice(0,160);if(c){if(H(c))o.c=H(c);else bad.push(`梗詞典第 ${i+1} 行的出處要是 https 網址`)}return o});
      const art=rows(v.fx_art,40).map(([img,by,u,t],i)=>{if(!H(img)){bad.push(`二創第 ${i+1} 行的圖片網址要是 https`);return null}const o={img:H(img)};if(by)o.by=by.slice(0,40);if(H(u))o.u=H(u);if(t)o.t=t.slice(0,60);return o}).filter(Boolean);
      const loot=[];for(const [i,[t,d,u,pw]] of rows(v.fx_loot,20).entries()){if(!t)continue;const o={t:t.slice(0,60)};if(d)o.d=d.slice(0,160);
        if(u===LOCK){const old=A(F.loot).find(x=>x.t===t&&x.enc);if(old&&!pw){o.enc=old.enc;loot.push(o);continue}bad.push(`周邊「${t}」找不到原本的加密連結，請整行重填網址和密碼`);continue}
        if(!H(u)){bad.push(`周邊「${t}」的網址要是 https`);continue}
        if(pw){if(!FW.crypt){bad.push('加密元件沒有載入');continue}o.enc=await FW.crypt.seal(H(u),pw)}else o.u=H(u);loot.push(o)}
      const events=rows(v.fx_ev,20).map(([at,t,d],i)=>{if(!/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(at||'')||!t){bad.push(`企劃第 ${i+1} 行格式要是「2027-01-20 20:00｜名稱｜說明」`);return null}const o={at,t:t.slice(0,60)};if(d)o.d=d.slice(0,160);return o}).filter(Boolean);
      const egg={};const m=String(v.fx_emsg||'').trim().slice(0,300);if(m)egg.msg=m;
      [['fx_eimg','img'],['fx_eau','audio']].forEach(([k,o])=>{const x=String(v[k]||'').trim();if(x){if(H(x))egg[o]=H(x);else bad.push('彩蛋的圖片和語音網址要是 https')}});
      const w=String(v.fx_eword||'').trim().slice(0,30);if(w)egg.word=w;
      if(bad.length){(window.toast||alert)(bad[0]);return null}
      return{memes,art,loot,events,egg}}};
})();
