/* fw-item（2026-12-31，外部精修 R04-12、R06-19、R07-18、R08-17）：每一館的展品視窗共用的上下兩條。
   - 上面：博物館 › 館 ›（分類）› 展品。回到館＝關掉視窗，搜尋、排序和位置都留著；從別件展品跳過來時多一顆「回到〈…〉」
   - 下面：館藏編號（catno.json，gen_catno.py 產生，只加不改）和同一部作品在其他館的展品（works.json，作品表在 gen_catno.py）
   - 打開時的動畫：內容先放好才播，0.2～0.5 秒；減少動態不播
   - 全站搜尋打完整編號（FW-VN-0004、fwvn4 都可以）只列那一件
   各館打開展品時會叫 FWseen(館,id,名稱)；衣櫃、創意館、時光標本叫 FWitem(館,id,名稱) */
{const K=window.FWK,FW=window.FW,{E,A}=K;
  const HN=Object.fromEntries((window.FWG?.HALLS||[]).map(([h,n])=>[h,n.replace(/^[^\p{L}\p{N}]+/u,'')]));Object.assign(HN,{store:'移動商店'},HN);
  // 館：[全域物件, 編號代號, 分類按鈕的選擇器]
  const M={cards:['FWcards','CD',x=>`[data-sec="${['slab','pack','frame'].includes(x.kind)?x.kind:'card'}"]`],books:['FWbooks','BK'],films:['FWfilms','',x=>x.k&&`[data-ft="${x.k}"]`],gear:['FWgear','GR'],toys:['FWtoys','TY',x=>x.k&&`[data-tf=k][data-v="${x.k}"]`],
    treasure:['FWtreasure',''],store:['FWstore',''],closet:['FWcloset',''],fanart:['FWart','FA',x=>x.k&&`[data-ak="${x.k}"]`],posters:['FWposters','PO',x=>x.k&&`[data-pk="${x.k}"]`],timeline:['FWtl','',x=>x.k&&`[data-tc=k][data-v="${x.k}"]`],vinyl:['','VN'],pets:['','']};
  const NO={VN:'vinyl',CD:'cards',TY:'toys',GR:'gear',BK:'books',FA:'fanart',PO:'posters'};
  const list=h=>h==='vinyl'?A(()=>VN):h==='pets'?A(()=>PETS):h==='cards'?A(()=>CD):window[M[h]?.[0]]?.list?.()||[];
  const same=(x,id)=>String(x.id??x.t)===String(id),find=(h,id)=>list(h).find(x=>same(x,id));
  const shut=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const go=(h,id)=>{shut();if(h==='pets'){location.hash='#pet/'+encodeURIComponent(id);return}location.hash='#'+h;let n=0;
    const t=()=>{if(h==='vinyl'){const v=find(h,id);if(!v)return;window.FWvinylAt?.(v);/* 第一次進黑膠頁會自動攤開第一張，晚一點再確認一次 */setTimeout(()=>{if(location.hash==='#vinyl'&&(cur?.h!=='vinyl'||String(cur.id)!==String(id)))window.FWvinylAt?.(v)},600);return}const m=window[M[h][0]];if(m?.list?.().length)m.open(id);else if(n++<50)setTimeout(t,150)};setTimeout(t,150)};
  const J={},load=f=>J[f]??=fetch(f).then(r=>{if(!r.ok)throw 0;return r.json()}).catch(()=>{delete J[f];return null});
  let from=null,via=null,cur=null;
  const say=n=>String(n).length>24?String(n).slice(0,23)+'…':n;
  const bar=(o,cat)=>`<nav aria-label="你在這裡"><ol><li><button type="button" data-itb="museum">博物館</button></li><li class="it-m"><button type="button" data-itb="hall">${E(HN[o.h]||'')}</button></li>${cat?`<li class="it-m"><button type="button" data-itb="cat">${E(cat)}</button></li>`:''}<li aria-current="page" data-noi18n>${E(say(o.n))}</li></ol></nav>${via?`<button type="button" class="it-ret" data-itb="ret">回到〈<span data-noi18n>${E(say(via.n))}</span>〉</button>`:''}`;
  const catBtn=o=>{const x=find(o.h,o.id),s=x&&M[o.h]?.[2]?.(x);return s?document.querySelector(`#${o.h} ${s}`):null};
  const AN={books:[[{transform:'perspective(1400px) rotateY(-38deg)',transformOrigin:'0 50%',opacity:.4},{transform:'none',transformOrigin:'0 50%',opacity:1}],380],
    cards:[[{transform:'translateY(64px) rotate(1.2deg)',opacity:.3},{transform:'none',opacity:1}],320],films:[[{clipPath:'inset(0 50%)'},{clipPath:'inset(0 0)'}],450],fanart:[[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0 0 0)'}],420],
    posters:[[{transform:'translateY(-26px) rotate(-1deg)',opacity:.3},{transform:'none',opacity:1}],320],
    treasure:[[{clipPath:'inset(0 0 100%)',transform:'translateY(-18px)'},{clipPath:'inset(0 0 0)',transform:'none'}],480],timeline:[[{filter:'brightness(1.9) saturate(0) blur(2px)'},{filter:'none'}],500],pets:[[{filter:'brightness(1.9) saturate(0) blur(2px)'},{filter:'none'}],500],
    toys:[[{transform:'translateY(28px) scale(.97)',opacity:.3},{transform:'none',opacity:1}],320],gear:[[{transform:'translateX(-48px)',opacity:.3},{transform:'none',opacity:1}],280],closet:[[{transform:'translateX(56px)',opacity:.3},{transform:'none',opacity:1}],320]};
  const play=(h,e)=>{const a=AN[h];if(!a||!e?.animate||K.calm()||window.FWP?.calm?.())return;e.getAnimations?.().forEach(x=>x.id==='it'&&x.cancel());e.animate(a[0],{duration:a[1],easing:'cubic-bezier(.2,.7,.3,1)',id:'it'})};
  const more=async(o,box)=>{const [N,W]=await Promise.all([M[o.h]?.[1]?load('catno.json'):null,load('works.json')]);if(cur!==o||!box.isConnected)return;
    const c=M[o.h]?.[1],i=N?.[c]?.indexOf(String(o.id))??-1,x=find(o.h,o.id),t=x?[x.t,x.n,x.on,x.set,x.ser].filter(v=>typeof v==='string').join('\n'):'';
    // 電影和原聲帶本來就有自己的連結（data-fwf、data-fwv），不重複列
    const host=o.h==='vinyl'?document.getElementById('vdet'):box.parentElement,skip=o.h==='films'&&host?.querySelector('[data-fwv]')?'vinyl':o.h==='vinyl'&&host?.querySelector('[data-fwf]')?'films':'';
    const got=new Set([o.h+'|'+o.id]),R=[];for(const w of (Array.isArray(W)?W:[])){let ok;try{ok=new RegExp(w.re,'i').test(t)}catch(e){}if(!ok)continue;
      const li=[];for(const[h,v]of Object.entries(w.h)){if(h===skip||h===o.h)continue;for(const[id,n,img]of v.L){const k=h+'|'+id;if(got.has(k))continue;got.add(k);li.push(`<li><button type="button" data-itg="${E(h)}|${E(id)}">${img?`<img ${K.imgA(img,'64px')} alt="" loading="lazy" decoding="async">`:''}<b data-noi18n>${E(n)}</b><small>${E(HN[h]||'')}</small></button></li>`)}
        if(h==='cards'&&v.n>3)li.push(`<li><button type="button" data-ita="${E(w.q)}"><b>看全部 ${v.n} 張</b><small>${E(HN.cards||'')}</small></button></li>`)}
      if(li.length)R.push(`<h4>〈<span data-noi18n>${E(w.t)}</span>〉的其他館藏</h4><ul>${li.join('')}</ul>`)}
    box.innerHTML=(i>=0?`<p class="it-no">館藏編號 <b data-noi18n>FW-${c}-${String(i+1).padStart(4,'0')}</b></p>`:'')+R.join('');box.hidden=!box.innerHTML};
  const show=(h,id,n)=>{if(!M[h]||id==null)return;const o=cur={h,id,n};if(from){if(from.to===h+'|'+id)via=from;from=null}else if(via&&via.to!==h+'|'+id)via=null;
    // 各館是先叫 FWseen 才畫內容，等它畫完再加
    Promise.resolve().then(()=>{if(cur!==o)return;let host,main;
      if(h==='vinyl')main=document.getElementById('vdet');else if(h==='pets')main=document.getElementById('ptd');else host=[...document.querySelectorAll('dialog[open]')].pop();
      if(!host&&!main)return;const at=main||host;const sc=main?.parentElement||host;sc.querySelectorAll(':scope>.it-bar,:scope>.it-more').forEach(e=>e.remove());
      const b=document.createElement('div');b.className='it-bar';const cb=catBtn(o),cat=cb&&[...cb.childNodes].map(x=>x.nodeName==='SMALL'?'':x.textContent.trim()).find(t=>/\p{L}/u.test(t))?.replace(/^[^\p{L}]+/u,'').replace(/\s*[\d,]+\s*\S?$/,'');b.innerHTML=bar(o,cat);b.itc=cb;
      const m=document.createElement('div');m.className='it-more';m.hidden=true;
      if(main){main.before(b);main.after(m)}else{const x=host.querySelector(':scope>.fw-dx'),inn=host.querySelector('#earc,.mt-card');if(inn){b.classList.add('it-in');inn.prepend(b)}else x?x.after(b):host.prepend(b);if(!inn)host.append(m)}
      if(h!=='vinyl')play(h,main||[...host.children].find(e=>!e.matches('.fw-dx,.it-bar,.it-more,form')));more(o,m)})};
  const old=window.FWseen;window.FWseen=(h,id,n,img)=>{old?.(h,id,n,img);if(h!=='vinyl')show(h,id,n)};window.FWitem=show;
  if(window.FW4){const f=FW4.vinyl;FW4.vinyl=(v,d)=>{f?.(v,d);if(v)show('vinyl',v.id||v.t,v.t)}}
  const jump=(h,id)=>{from={...cur,to:h+'|'+id};go(h,id)};
  document.addEventListener('click',e=>{const b=e.target.closest?.('[data-itb]'),g=e.target.closest?.('[data-itg]'),a=e.target.closest?.('[data-ita]');
    if(b){const k=b.dataset.itb,cb=b.closest('.it-bar').itc,h=cur?.h;if(k==='ret'){const v=via;via=null;go(v.h,v.id);return}
      shut();if(k==='museum')location.hash='#museum';else if(h==='pets')location.hash='#pets';else if(h==='vinyl')document.getElementById('vinyl').querySelector('h3')?.scrollIntoView({block:'start',behavior:K.calm()?'auto':'smooth'});
      if(k==='cat'&&cb?.isConnected&&(cb.getAttribute('aria-pressed')??cb.getAttribute('aria-selected'))!=='true')cb.click();return}
    if(g){const i=g.dataset.itg.indexOf('|');jump(g.dataset.itg.slice(0,i),g.dataset.itg.slice(i+1));return}
    if(a){const q=a.dataset.ita;shut();location.hash='#cards';load('works.json').then(W=>window.FWcardsLoad().then(()=>{const w=W?.find(w=>w.q===q);if(!w)return;const r=new RegExp(w.re,'i');setTimeout(()=>window.FWcards?.show(A(()=>CD).filter(c=>r.test([c.n,c.set].join('\n'))).map(c=>c.id),q),150)}))}});
  // 電影 ↔ 原聲帶原本的連結也記得從哪裡來
  document.addEventListener('click',e=>{const f=e.target.closest?.('[data-fwf]'),v=e.target.closest?.('[data-fwv]');if(!cur||!f&&!v)return;const id=f?f.dataset.fwf:v.dataset.fwv;if(f)from={...cur,to:'films|'+id};else{const x=find('vinyl',id)||A(()=>VN)[+id];if(x)from={...cur,to:'vinyl|'+(x.id||x.t)}}},true);
  // 全站搜尋：完整的館藏編號只會對到一件
  const post=window.FWSXpost;let NN=null;
  window.FWSXpost=(res,raw)=>{const m=/^\s*FW[-\s]?(VN|CD|TY|GR|BK|FA|PO)[-\s]?0*(\d{1,5})\s*$/i.exec(raw||''),y=/^\s*FW-?\d{4}-?\d{2,4}\s*$/i.test(raw||'');
    if(y){const k=s=>String(s||'').toUpperCase().replace(/[-\s]/g,''),x=list('timeline').find(x=>k(x.no)===k(raw));return x?[{k:'館藏編號',t:x.t,sub:`${x.no}・${HN.timeline||''}`,go:()=>go('timeline',x.id)}]:[]}
    if(!m)return post(res,raw);
    if(!NN){load('catno.json').then(n=>{if(!n)return;NN=n;const q=document.getElementById('fwkq');if(q?.value===raw||q?.value.trim()===raw)q.dispatchEvent(new Event('input'))});return[]}
    const c=m[1].toUpperCase(),h=NO[c],id=NN[c]?.[m[2]-1];if(!id)return[];const no=`FW-${c}-${m[2].padStart(4,'0')}`;
    if(h==='cards'&&!list(h).length){window.FWcardsLoad?.();return[]}
    const x=find(h,id);return[x?{k:'館藏編號',t:x.n||x.t,sub:`${no}・${HN[h]||''}`,go:()=>go(h,id)}:{k:'館藏編號',t:`${no} 目前沒有展出`,sub:HN[h]||'',go:()=>{location.hash='#'+h}}]};
  K.en({'你在這裡':'You are here','館藏編號':'Catalogue no.'},[[/^看全部 ([\d,]+) 張$/,(m,n)=>`See all ${n} cards`],[/^(FW-\w\w-\d+) 目前沒有展出$/,(m,n)=>`${n} is not on display right now`]]);
}
