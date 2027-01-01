/* fw-lexicon：伍輪語錄辭典 #lexicon（2027-01-02，精修 R07-15）
   - 詞條 LX 來自後台「語錄辭典」（lexi 集合，勾公開才匯出）：{id,w 詞,al[別稱],d 意思,who[成員],fd 日期,fs 確定首出,ctx 使用情境,u 影片,dv 衍生版本}
   - 粉絲專區原本的「台內梗詞典」（FAN.memes）還沒搬進來的也一起列，同一個詞只列一次
   - 原詞、別稱、意思都找得到；首出日期沒勾「確定」就寫「目前最早找到的紀錄」。?lexicon=<編號> 直接到那一條；?lxdemo=1 示範 */
{const {E,A,q}=FWK,z=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/\s/g,''),sl=d=>String(d||'').replace(/-/g,'/');
  const demo=[{id:'d1',w:'示範詞',al:['示範別名','DEMO'],d:'示範意思',who:['珞珞'],fd:'2026-12-01',ctx:'示範情境',dv:'示範衍生'},{id:'d2',w:'示範詞二',d:'示範意思',fd:'2026-12-02',fs:true}];
  const X=q.get('lxdemo')==='1'?demo:A(()=>LX),has=new Set(X.flatMap(x=>[x.w,...(x.al||[])]).map(z));
  const L=[...X,...A(()=>FAN.memes).filter(m=>m&&m.w&&!has.has(z(m.w))).map(m=>({id:'m-'+m.w,w:m.w,d:m.d,u:m.c}))];
  const sec=L.length?FWK.page('lexicon','語錄辭典','<p class="lede">口頭禪、聊天室暗號和團內梗。看不懂大家在笑什麼，就來這裡查。</p><p class="lx-q"><label>找一句話 <input type="search" id="lxq" autocomplete="off"></label><span role="status" id="lxn"></span></p><div id="lxl"></div>'):null;
  if(sec){const $=i=>document.getElementById(i),T=s=>`<span data-noi18n>${E(s)}</span>`,row=(k,v)=>v?`<div><dt>${k}</dt><dd>${v}</dd></div>`:'';
    const draw=()=>{const k=z($('lxq').value),R=L.filter(x=>!k||[x.w,...(x.al||[]),x.d].some(s=>z(s).includes(k)));$('lxn').textContent=`${R.length} 條`;
      $('lxl').innerHTML=R.map(x=>`<article class="lx-i" data-lx="${E(x.id)}"><h3 data-noi18n>${E(x.w)}</h3>${x.al?.length?`<p class="lx-al"><span>也有人說</span> ${x.al.map(T).join('、')}</p>`:''}${x.d?`<p class="lx-d" data-noi18n>${E(x.d)}</p>`:''}<dl>${row('誰說的',x.who?.length&&x.who.map(E).join('、'))}${row(x.fs?'第一次出現':'目前最早找到的紀錄',x.fd&&sl(x.fd))}${row('什麼時候用',x.ctx&&T(x.ctx))}${row('衍生版本',x.dv&&T(x.dv))}</dl>${/^https:/.test(x.u||'')?`<a class="btn" href="${E(x.u)}" target="_blank" rel="noopener">看原始影片</a>`:''}</article>`).join('')||'<p>沒有這一條，換個說法找找看。</p>'};
    $('lxq').addEventListener('input',draw);draw();
    const go=id=>{$('lxq').value='';draw();location.hash='#lexicon';setTimeout(()=>{const e=[...document.querySelectorAll('[data-lx]')].find(e=>e.dataset.lx===id);if(!e)return;e.scrollIntoView({block:'center',behavior:'instant'});e.classList.add('fw-hit');setTimeout(()=>e.classList.remove('fw-hit'),4000)},200)};
    if(q.get('lexicon'))go(q.get('lexicon'));
    (window.FWSX=window.FWSX||[]).push(add=>L.forEach(x=>add('語錄',x.w,[...(x.al||[]),x.d].filter(Boolean).join('　'),()=>go(x.id))));
    document.querySelector('#shmeme h3')?.insertAdjacentHTML('afterend','<p><a href="#lexicon">打開完整的語錄辭典</a></p>');
  }
  FWK.en({'語錄辭典':'Inside jokes dictionary','口頭禪、聊天室暗號和團內梗。看不懂大家在笑什麼，就來這裡查。':'Catchphrases, chat codes and inside jokes. Look here when you do not get why everyone is laughing.','找一句話':'Find a phrase','也有人說':'Also said as','誰說的':'Who says it','第一次出現':'First heard','目前最早找到的紀錄':'Earliest record found so far','什麼時候用':'When to use it','衍生版本':'Variations','看原始影片':'Watch the original','沒有這一條，換個說法找找看。':'Not in here. Try another way to say it.','打開完整的語錄辭典':'Open the full dictionary'},[[/^(\d+) 條$/,'$1 entries']]);
}
