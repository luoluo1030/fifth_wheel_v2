/* fw-tomb：遊戲收藏館「🪦 棄坑墓園」（#games-tomb，2026-12-31）
   - 資料：進度（GP）裡狀態是「棄坑」的，加上曾經棄坑、後來復活的（rvd）。只有成員在後台自己標的才會進來，不會自動判定。
     tomb 死因　rev 復活機率　td 棄坑日　rvd 復活日　who 誰的
   - 時數、最後遊玩日從 Steam 遊戲庫（FWG.GC）拿，諾琳的最後遊玩日沒公開就不寫
   - 一筆都沒有時整頁和分頁鈕都不出現。?tombdemo=1 用示範資料；樣式在 fw-tombroom.css */
(()=>{
  const at=document.getElementById('games'),SRC=window.FWG;if(!at||!SRC)return;
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const D=/[?&]tombdemo=1\b/.test(location.search)?[{id:(SRC.G.find(g=>g.h>60&&g.h<600)||SRC.G[1]).id,st:'棄坑',who:'珞珞',tomb:'連教學都還沒看完就想睡了。',rev:'除非聊天室強烈要求',td:'2023-07-10'},{id:SRC.G[3].id,st:'棄坑',who:'伍輪全員',tomb:'買了才發現兩個人都不敢自己走進去。',rev:'0%'},{id:SRC.G2[4].id,st:'遊玩中',who:'諾琳',tomb:'方向鍵一直按錯。',td:'2025-03-02',rvd:'2026-11-20'}]:(typeof GP!=='undefined'&&Array.isArray(GP)?GP:[]);
  const fd=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')?d.split('-').map(Number).join('/'):'';
  const L=D.filter(r=>r&&(r.st==='棄坑'||r.rvd)).map((r,i)=>{const g=SRC.GC.find(g=>String(g.id)===String(r.id));if(!g)return null;
    const n=r.who==='諾琳',all=/^伍輪/.test(r.who||''),h=all?g.h:n?g.hn:g.hl;return{...r,g,i,h:h||0,last:n?'':g.last,alive:r.st!=='棄坑'}}).filter(Boolean).sort((a,b)=>a.alive-b.alive||a.i-b.i);
  if(!L.length)return;
  const HR=m=>m>=60?Math.floor(m/60).toLocaleString('en-US')+' 小時'+(m<6000&&m%60?` ${m%60} 分`:''):m>0?m+' 分鐘':'還沒開過';
  const P=(n,c='')=>`<i class="tb-p ${c}" aria-hidden="true" style="--p:${n}"></i>`; // tb_props 的第幾格
  const sec=document.createElement('section');sec.className='band page rm-room';sec.id='games-tomb';
  const dead=L.filter(x=>!x.alive).length;
  sec.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap"><h2>博物館</h2><hr class="mdiv">${at.querySelector('.ptabs')?.outerHTML||''}
  <h3 class="rm-t">棄坑墓園</h3>
  <p class="lede">玩到一半就放棄的遊戲都葬在這裡，偶爾也有從土裡爬出來的。</p>
  <div class="tb-yard"><div class="tb-in"><ul class="tb-list">${L.map((x,i)=>`<li><button type="button" class="tb-st k${i%6}${x.alive?' alive':''}" style="--k:${i%6}" data-tb="${i}" aria-haspopup="dialog"><span class="tb-tx"><b data-noi18n>${E(x.g.n)}</b>${x.alive?'':`<small>享壽 ${HR(x.h).replace(/ \d+ 分$/,'')}</small>`}</span>${x.alive?'<span class="tb-rb">已復活</span>':''}</button>${P(x.alive?12:[0,2,5,6,3,1][i%6])}</li>`).join('')}</ul>
  <div class="tb-deco" aria-hidden="true">${P(4)+P(8,'fl')+P(11)+P(10,'fl')+P(7)}</div></div></div>
  <p class="tb-sum">長眠 ${dead} 款${L.length>dead?`・復活 ${L.length-dead} 款`:''}</p>
  </div><div class="wrap rm-go"><h3 class="rm-s">去別間逛逛</h3><nav class="rm-halls" aria-label="所有展間"></nav></div><div class="rm-floor" aria-hidden="true"></div>`;
  at.after(sec);
  document.querySelectorAll('nav.ptabs').forEach(n=>{if(n.querySelector('a[href="#games-done"]')&&!n.querySelector('a[href="#games-tomb"]'))n.insertAdjacentHTML('beforeend','<a href="#games-tomb">🪦 棄坑墓園</a>')});
  SRC.PG?.push('games-tomb');
  const dlg=document.createElement('dialog');dlg.className='tb-d';dlg.setAttribute('aria-labelledby','tbdt');sec.append(dlg);
  const open=i=>{const x=L[i];if(!x)return;
    const dl=[['誰放棄的',x.who],['享壽',HR(x.h)],['最後遊玩',fd(x.last)],['入土日',fd(x.td)],['停在哪裡',x.where],['死因',x.tomb],[x.alive?'當時的復活機率':'復活機率',x.rev],['復活日',fd(x.rvd)]].filter(d=>d[1]);
    dlg.innerHTML=`${SRC.cover(x.g)}<div class="tb-c">${P(x.alive?14:9)}<p class="tb-k">${x.alive?'墓誌・已復活':'墓誌'}</p><h3 id="tbdt" data-noi18n>${E(x.g.n)}</h3><dl>${dl.map(([k,v])=>`<div><dt>${k}</dt><dd>${E(v)}</dd></div>`).join('')}</dl><div class="tb-b"><button type="button" class="btn" data-x>關閉</button><button type="button" class="btn" data-g>到遊戲架上看</button></div></div>`;
    dlg.showModal();dlg.scrollTop=0;dlg.querySelector('[data-g]').onclick=()=>{dlg.close();location.hash='#games';setTimeout(()=>SRC.find(x.id),150)}};
  sec.addEventListener('click',e=>{const b=e.target.closest('[data-tb]');if(b)open(+b.dataset.tb);else if(e.target===dlg||e.target.closest('[data-x]'))dlg.close()});
  window.FWtomb={list:()=>L,open};
  // 這一頁是載入後才加上的，網址直接是 #games-tomb 時重新觸發一次換頁
  if(location.hash==='#games-tomb')dispatchEvent(new HashChangeEvent('hashchange'));
})();
