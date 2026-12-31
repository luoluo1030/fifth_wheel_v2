      /* 送出（tools/phaseE/fw-send.js）：先請 fw-live Worker 代送，它會回報 Google 有沒有收下。
         Worker 連不上、或說「改用直接送出」時，才用隱藏 iframe 直接送到 Google，這條路看不到結果，所以只說「已經送出」 */
      const v={};Object.entries(cfg.f||{}).forEach(([fld,entry])=>{const src=f.elements[fld];if(src&&/^entry\.\d+$/.test(entry))v[fld]=src.value.trim()});
      const sentTo=v.to||'';btn.disabled=true;msg.textContent='送出中…';
      const done=t=>{try{localStorage.setItem('fw_'+k,Date.now())}catch(x){}f.reset();btn.disabled=false;if(k!=='song')window.FW?.pass?.wish(f.dataset.wq);msg.textContent=t};
      const fail=t=>{btn.disabled=false;f.dispatchEvent(new CustomEvent('fw-sendfail',{bubbles:true}));msg.textContent=t+'。你填的內容還在'};
      const thx=()=>k==='kuso'?'收到了！糞作鑑定所會認真受苦的 💩':k==='wish'?({'珞珞':'收到了！謝謝推坑，猩猩已經在發抖了 🦍','諾琳':'收到了！謝謝推坑，大狼會好好研究的 🐺'}[sentTo]||'收到了！謝謝推坑，伍輪全員收到 🎮'):'收到了！大狼會看到你的點歌 🐺';
      const direct=()=>{const nm='fwif'+(++n);const ifr=document.createElement('iframe');ifr.name=nm;ifr.hidden=true;ifr.title='送出';document.body.appendChild(ifr);
        const out=document.createElement('form');out.method='POST';out.action=cfg.a;out.target=nm;out.hidden=true;
        Object.entries(v).forEach(([fld,val])=>{const i=document.createElement('input');i.type='hidden';i.name=cfg.f[fld];i.value=val;out.appendChild(i)});document.body.appendChild(out);
        let ok=false;ifr.addEventListener('load',()=>{if(ok)return;ok=true;done('已經送出，但這次沒辦法確認有沒有收到。過幾分鐘可以用查詢碼看進度');setTimeout(()=>{out.remove();ifr.remove()},1500)});
        setTimeout(()=>{if(!ok){ok=true;out.remove();ifr.remove();fail('好像沒有送出去，請稍後再試一次')}},15000);
        out.submit()};
      const lu=window.FW?.live?.url?.()||'',api=lu&&lu!=='mock'?lu.replace(/\/api\/live$/,'/api/form'):'';
      if(!api){direct();return}
      const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),15000);
      fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({k,c:cfg,v,website:''}),signal:ac.signal})
        .then(async r=>({s:r.status,d:await r.json()})).then(({s,d})=>{if(s===200&&d.ok)done(thx());else if(d.fallback||s===404||(s>=500&&!d.error))direct();else fail(d.error||'沒有送出去，請稍後再試')},()=>direct())
        .finally(()=>clearTimeout(tm))})})}
