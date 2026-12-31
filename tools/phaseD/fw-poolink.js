/* 許願池／點歌（2026-12-31）：狀態是「已受苦」「已唱」時，多一個選單選對應的糞作鑑定或哪一場歌回，存在 lk
   （遊戲＝鑑定的 appid；歌＝「歌曲 id|場次日期」）。匯出只在那首歌、那份鑑定已經公開時才帶上，觀眾查投稿進度就能直接點過去；沒選就跟以前一樣。 */
for(const [k,done] of [['wish','已受苦'],['req','已唱']]){const C=ED[k],open0=C.open,nm=x=>String(x||'').trim().toLowerCase();
  C.open=(id,preset)=>{open0(id,preset);const r=(id&&DATA[k][id])||{},f=$(k+'Edit').querySelector('form'),st=f.elements.st,el=f.elements.lk,off=x=>x?'':'（還沒公開）';
    let L=k==='wish'?[...new Map(Object.values(RVS||{}).filter(x=>x&&x.id).sort((a,b)=>(!!b.pub-!!a.pub)||(b.at||0)-(a.at||0)).reverse().map(x=>[String(x.id),x])).values()].reverse()
        .map(x=>({v:String(x.id),t:(GN[x.id]||x.n||'Steam '+x.id)+off(x.pub===true),m:()=>String(f.elements.appid.value)===String(x.id)||nm(GN[x.id]||x.n)===nm(f.elements.n.value),o:x.at||0}))
      :Object.entries(SGS||{}).flatMap(([sid,s])=>[...new Set((s.perf||[]).map(p=>p&&p.d).filter(Boolean))].map(d=>({v:sid+'|'+d,t:d.replace(/-/g,'/')+' '+(s.t||'')+(s.a?' － '+s.a:'')+off(s.pub===true),m:()=>nm(s.t)===nm(f.elements.t.value)&&(!s.a||!f.elements.a.value||nm(s.a)===nm(f.elements.a.value)),o:d})))
        .sort((a,b)=>b.o.localeCompare(a.o));
    const fill=v=>{const A=L.filter(x=>x.m()),B=L.filter(x=>!A.includes(x)).slice(0,200),op=x=>`<option value="${esc(x.v)}">${esc(x.t)}</option>`;
      el.innerHTML='<option value="">不選（跟以前一樣，只顯示已完成）</option>'+(A.length?`<optgroup label="名稱一樣的">${A.map(op).join('')}</optgroup>`:'')+(B.length?`<optgroup label="其他">${B.map(op).join('')}</optgroup>`:'');
      if(v&&![...el.options].some(o=>o.value===v))el.insertAdjacentHTML('beforeend',`<option value="${esc(v)}">（原本選的，現在找不到了）</option>`);
      el.value=v||'';return A};
    // 第一次改成完成、還沒選過時，先帶入名稱一樣的那一筆（存檔前看得到，可以改掉）
    const show=first=>{const on=st.value===done;el.closest('label').hidden=!on;const A=fill(el.value||r.lk||'');if(on&&first&&!el.value&&r.lk===undefined&&A[0])el.value=A[0].v};
    st.addEventListener('change',()=>show(true));show(true)}}
