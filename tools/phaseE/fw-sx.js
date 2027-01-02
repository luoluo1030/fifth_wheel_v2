{/* 2026-12-21：全站搜尋（🔍／Ctrl+K）加入收藏庫：卡牌、盒玩、穿搭、藏書、放映室、裝備、二創、藏寶櫃、年表。點了直接打開那一件。
   各館的資料是頁面上的 const（CD、TS、OF…），打開的方法用各館掛在 window 上的 open。 */
  const A=n=>{try{const v=Function('return typeof '+n+'!=="undefined"?'+n+':[]')();return Array.isArray(v)?v:[]}catch(e){return []}};
  const go=(h,fn)=>()=>{if(location.hash!==h)location.hash=h;setTimeout(fn,150)};
  const J=(...a)=>a.filter(Boolean).join('・');
  const KIND={slab:'鑑定卡',pack:'卡包',frame:'卡框',promo:'特典'};
  (window.FWSX=window.FWSX||[]).push(add=>{
    // 卡牌資料改成用到才下載：第一次搜尋時先抓，抓完重建索引、重畫目前的結果（只試一次，避免失敗時一直重抓）
    if(!A('CD').length&&window.FWcardsLoad&&!window.FWsxCD){window.FWsxCD=1;window.FWcardsLoad().catch(()=>null).then(a=>{if(!a||!a.length){setTimeout(()=>window.FWsxCD=0,5000);return}window.FW?.palette?.build?.();const q=document.getElementById('fwkq');if(q?.value)q.dispatchEvent(new Event('input'))})}
    A('CD').forEach(c=>c&&add('卡牌',c.n,J(KIND[c.kind],c.set,c.no),Object.assign(go('#cards',()=>window.FWcards?.open(c.id)),{cid:c.id})));
    A('TS').forEach(t=>t&&add('盒玩',t.n,J(t.ser,t.br),go('#toys',()=>window.FWtoys?.open(t.id))));
    A('OF').forEach(o=>o&&add('穿搭',o.t||o.d,J(o.d!==o.t&&o.d,o.sub),go('#closet',()=>window.FWcloset?.open(o.id))));
    A('BK').forEach(b=>b&&add('藏書',b.n,J(b.au,b.k),go('#books',()=>window.FWbooks?.open(b.id))));
    A('FM').forEach(f=>f&&add('放映室',f.n,J(f.sea,f.on,f.yr),go('#films',()=>window.FWfilms?.open(f.id))));
    A('GR').forEach(g=>g&&add('裝備',g.n,J(g.mdl,g.cat),go('#gear',()=>window.FWgear?.open(g.id))));
    A('FA').forEach(a=>a&&add('二創',a.n,a.ar?'作者 '+a.ar:'',go('#fanart',()=>window.FWart?.open(a.id))));
    A('PO').forEach(p=>p&&add('海報',p.n,J(p.ser!==p.n&&p.ser,p.img2&&'正反兩面'),go('#posters',()=>window.FWposters?.open(p.id))));
    A('WT').forEach(w=>w&&add('想入手',w.n,w.why||'',go('#want',()=>window.FWwant?.open(w.id))));
    (window.FWtreasure?.list()||[]).forEach(x=>add('藏寶櫃',x.n,J(x.s!==x.n&&x.s,x.city),go('#treasure',()=>window.FWtreasure.open(x.id))));
    (window.FWstore?.list()||[]).forEach(x=>add('商品',x.n,x.st==='sold'?'已售出':'移動商店',go('#store',()=>window.FWstore.open(x.id))));
    A('TL').forEach(x=>x&&add('年表',x.t,x.d,go('#timeline',()=>window.FWtl?.open(x.id))));
  });
  // 第一次沒抓到（斷線）：隔 5 秒後再打字就重抓，不用重新整理
  document.addEventListener('input',e=>{if(e.target.id==='fwkq'&&!A('CD').length&&window.FWsxCD===0)window.FW?.palette?.build?.()},true);
  /* 同一個字（例如「伊布」）可能對到幾十張卡：卡牌只列前 6 張，後面放一列「到卡牌櫃看全部」，其他分類才不會被擠掉 */
  window.FWSXpost=(res,raw)=>{const C=res.filter(r=>r.k==='卡牌');if(C.length<=6)return res.slice(0,30);
    const keep=new Set(C.slice(0,6));const out=[];let put=false;
    res.forEach(r=>{if(r.k!=='卡牌'){out.push(r);return}if(keep.has(r))out.push(r);else if(!put){put=true;
      out.push({k:'卡牌',t:`看全部 ${C.length} 筆「${raw}」的卡牌`,sub:'到卡牌收藏櫃搜尋',go:go('#cards',()=>window.FWcards?.show(C.map(x=>x.go.cid),raw))})}});
    return out.slice(0,30)};
}
