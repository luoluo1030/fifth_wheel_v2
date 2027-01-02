/* 🎮 遊戲進度與評論（2026-12-27）：原本兩個分頁合成一個。畫面跟網站的遊戲收藏館一樣是一面封面牆，
   點一款就同時打開進度（progress 集合）和評論（reviews 集合），按一次存檔兩邊一起存。資料格式沒有變。
   build_admin_gh.py 把這段放進後台主程式，所以可以直接用 GN、GL、RVS、GPS、openGp、openRv、gpSave、rvSave、esc、toast。
   遊戲清單讀 ../games-lib.json（gen_site.py 產生，公開資料）；讀不到就用後台內建的 GL，只是不分是誰的。 */
let GM={lib:{l:null,n:null},w:'',f:'',q:'',so:'last',n:48,id:'',who:'',sig:{},y:0,busy:false,list:[]};
const GMW={l:'🦍 珞珞',n:'🐺 諾琳',w:'🦍＋🐺 共同遊戲'};
const gmMine=()=>{const k=(PEOPLE[myId]||{}).k;return k==='n'?'n':'l'};
const gmHas=(k,id)=>!!GM.lib[k]?.has(String(id));
/* 某人這款的紀錄；只有「伍輪全員」那份時就用那份（網站也是這樣顯示） */
const gmRec=(S,id,w)=>{let own=null,all=null;for(const r of Object.values(S)){if(String(r.id)!==String(id))continue;if(r.who===w)own=r;else if(r.who==='w')all=r}return own||all};
const gmName=id=>GN[id]||Object.values(RVS).concat(Object.values(GPS)).find(r=>String(r.id)===String(id)&&r.n)?.n||('Steam '+id);
const gmInfo=(id,w)=>GM.lib[w==='w'?'l':w]?.get(String(id))||GM.lib.l?.get(String(id))||GM.lib.n?.get(String(id))||{};
const gmMin=m=>m>=60?Math.round(m/60)+' 小時':m>0?m+' 分鐘':'還沒玩過';
const gmCv=id=>`<span class="gmcv"><img src="../covers/${+id}_thumb_400w.webp" alt="" width="460" height="215" loading="lazy" decoding="async" onerror="this.remove()"></span>`;
function gmShelf(w){ // 這個人的遊戲庫，加上手動加進來（不在遊戲庫）的紀錄
  const own=GM.lib.l?(w==='w'?[...GM.lib.l.keys()].filter(id=>gmHas('n',id)):[...GM.lib[w].keys()]):GL.map(g=>String(g[0]));
  const s=new Set(own);for(const r of Object.values(RVS).concat(Object.values(GPS)))if(r.id&&!gmHas('l',r.id)&&!gmHas('n',r.id)&&(r.who===w||r.who==='w'))s.add(String(r.id));
  return[...s]}
const GMF={'':()=>true,todo:(g,p,r)=>!r&&(g.h>0||!!p),rv:(g,p,r)=>!!r};
const gmTest=(id,w,f)=>{const p=gmRec(GPS,id,w),r=gmRec(RVS,id,w);return GMF[f]?GMF[f](gmInfo(id,w),p,r):p?.st===f};
function gmList(){const w=GM.w,q=GM.q.trim().toLowerCase();let L=gmShelf(w);
  if(q){const hit=id=>gmName(id).toLowerCase().includes(q)||id===q||(gmInfo(id,w).t||[]).some(t=>t.toLowerCase().includes(q));
    const s=new Set(L);L=[...L,...Object.keys(GN).filter(id=>!s.has(id))].filter(hit)} // 打字搜尋時，別人架上的也找得到
  L=L.filter(id=>gmTest(id,w,GM.f));
  const at=id=>Math.max(gmRec(GPS,id,w)?.at||0,gmRec(RVS,id,w)?.at||0),G=id=>gmInfo(id,w);
  const K={last:(a,b)=>(G(b).w||0)-(G(a).w||0)||String(G(b).last||'').localeCompare(String(G(a).last||''))||(G(b).h||0)-(G(a).h||0),h:(a,b)=>(G(b).h||0)-(G(a).h||0),at:(a,b)=>at(b)-at(a),n:(a,b)=>gmName(a).localeCompare(gmName(b),'zh-Hant')};
  return L.sort(K[GM.so])}
function gmDraw(){const box=$('gmGrid');if(!box||!ME)return;if(!GM.w)GM.w=gmMine();const w=GM.w;
  $('gmWho').innerHTML=Object.entries(GMW).map(([k,l])=>`<button type="button" data-gmw="${k}" aria-pressed="${k===w}">${l}</button>`).join('');
  const S=gmShelf(w),c=f=>S.filter(id=>gmTest(id,w,f)).length;
  $('gmF').innerHTML=[['','全部'],['todo','📝 還沒評論'],['rv','💬 已評論'],...GPST.map(x=>[x,GPI[x]+' '+x])].map(([f,l])=>{const n=c(f);return f&&!n&&GM.f!==f?'':`<button type="button" data-gmf="${f}" aria-pressed="${GM.f===f}">${l}（${n}）</button>`}).join('');
  const L=GM.list=gmList();$('gmN').textContent=`${L.length} 款`;
  box.innerHTML=L.slice(0,GM.n).map(id=>{const g=gmInfo(id,w),p=gmRec(GPS,id,w),r=gmRec(RVS,id,w),other=w!=='w'&&GM.lib.l&&!gmHas(w,id)&&gmHas(w==='l'?'n':'l',id);
    return `<button type="button" class="gmc" data-gm="${esc(id)}">${gmCv(id)}<b>${esc(gmName(id))}</b><small>${other?(w==='l'?'諾琳':'珞珞')+'的遊戲':gmMin(g.h||0)}</small>
      <span class="gms${p?' on':''}">${p?`${GPI[p.st]||'🎮'} ${esc(p.st)} ${p.pc|0}%${p.pub===false?'・不公開':''}`:'＋ 進度'}</span><span class="gms${r?' on':''}">${r?`⭐${r.r|0} 💩${r.f|0}${r.pub?'':'・草稿'}`:'＋ 評論'}</span></button>`}).join('')||'<p class="msg">這裡沒有符合的遊戲。</p>';
  $('gmMore').hidden=L.length<=GM.n;$('gmMore').textContent=`再顯示 48 款（還有 ${L.length-GM.n} 款）`}
function renderRv(){gmDraw()}
function renderGp(){gmDraw()}

/* ---------- 填寫畫面 ---------- */
// 短評、受害者名單這些欄位（fw-more-admin.js）沒有 name，FormData 讀不到，要另外算進來
const gmSig=f=>f?JSON.stringify([[...new FormData(f)],[...f.querySelectorAll('[data-mf],[data-mg]')].map(x=>x.type==='checkbox'?x.checked:x.value),[...f.querySelectorAll('.scr input')].map(x=>x.dataset.set),f.dataset.tg||'']):'';
const gmDirty=k=>{const f=$(k+'Form');return!!f&&gmSig(f)!==GM.sig[k]};
function gmGp(w){openGp(GM.id,w);const f=$('gpForm'),r=GPS[gpCur],who=GM.who;f.dataset.id=gpCur;f.classList.add('gmf');
  f.querySelector('.rvh').insertAdjacentHTML('afterbegin','<b class="gmh">🎮 遊戲進度</b>');f.querySelector('.btn.p').remove();f.querySelector('[data-cancel]').remove();
  if(!r){f.elements.st.insertAdjacentHTML('afterbegin','<option value="">（還沒記錄）</option>');f.elements.st.value=''}
  const s=f.elements.who,lab=s.closest('label');s.dataset.nodraft='';[...s.options].forEach(o=>{if(o.value!==who&&o.value!=='w')o.remove();else o.textContent=o.value==='w'?'伍輪全員（兩人共用）':'只有'+o.textContent});
  lab.firstChild.textContent='這份進度算誰的';if(who==='w')lab.hidden=true;f.querySelector('p.note').remove();GM.sig.gp=gmSig(f)}
function gmRv(){openRv(GM.id,GM.who);const f=$('rvForm'),r=RVS[rvCur];f.dataset.id=rvCur;f.classList.add('gmf');
  f.querySelector('.rvh').insertAdjacentHTML('afterbegin','<b class="gmh">💬 遊戲評論</b>');f.querySelector('.btn.p').remove();f.querySelector('[data-cancel]').remove();
  if(!r){f.elements.r.insertAdjacentHTML('afterbegin','<option value="">（還沒評）</option>');f.elements.r.value=''}
  f.elements.who.dataset.nodraft='';f.elements.who.closest('label').hidden=true;f.querySelector('p.note').remove();GM.sig.rv=gmSig(f)}
function gmFill(){const id=GM.id,w=GM.who,g=gmInfo(id,w);
  $('gmHead').innerHTML=`${gmCv(id)}<div><h3>${esc(gmName(id))}</h3><p class="note">${gmMin(g.h||0)}${g.last?'・最近 '+esc(g.last):''}　<a href="https://store.steampowered.com/app/${+id}/" target="_blank" rel="noopener">Steam ↗</a></p>
    <div class="days" role="group" aria-label="填誰的">${[...MEM.filter(m=>m.k==='l'||m.k==='n').map(m=>[m.k,m.name]),['w','伍輪全員']].map(([k,n])=>`<button type="button" data-gmp="${esc(k)}" aria-pressed="${k===w}">${esc(n)}${gmOwn(RVS,id,k)||gmOwn(GPS,id,k)?' ✓':''}</button>`).join('')}</div></div>`;
  gmGp(gmOwn(GPS,id,w)?w:gmOwn(GPS,id,'w')?'w':w);gmRv();
  const i=GM.list.indexOf(id);$('gmNext').hidden=i<0||i>=GM.list.length-1}
// 刪掉其中一邊之後：另一邊還有沒存的內容就只重畫刪掉的那邊
function gmAfterDel(k){if(!GM.id)return;if(!gmDirty(k==='rv'?'gp':'rv'))return gmFill();if(k==='rv')gmRv();else gmGp(gmOwn(GPS,GM.id,GM.who)?GM.who:gmOwn(GPS,GM.id,'w')?'w':GM.who)}
const gmOwn=(S,id,k)=>Object.values(S).some(r=>String(r.id)===String(id)&&r.who===k);
function gmOpen(id,w,sec){id=String(id);if(!gmLeave())return false;if($('gmEd').hidden)GM.y=scrollY;
  GM.id=id;GM.who=w||(GM.w&&GM.w!=='w'?GM.w:gmMine());$('gmWall').hidden=true;$('gmEd').hidden=false;gmFill();
  const t=sec==='rv'&&innerWidth<1000?$('rvEdit'):$('gmEd');t.scrollIntoView({block:'start'});return true}
function gmClose(){GM.id='';$('gpEdit').innerHTML=$('rvEdit').innerHTML='';$('gmEd').hidden=true;$('gmWall').hidden=false;gmDraw();scrollTo(0,GM.y)}
/* 有沒存的內容：第一次按只提醒，4 秒內再按一次才放棄 */
function gmLeave(){if(!GM.id||!(gmDirty('gp')||gmDirty('rv')))return true;if(Date.now()-(GM.ask||0)<4000){GM.ask=0;return true}
  GM.ask=Date.now();toast('還有沒存檔的內容，再按一次就放棄修改');return false}
/* 只存有改過的那一邊；兩邊一起送，會合成同一次存檔 */
async function gmSave(next){if(GM.busy||!GM.id)return;const gf=$('gpForm'),rf=$('rvForm'),g=gmDirty('gp'),r=gmDirty('rv');
  if(!g&&!r){toast('沒有改到東西，不用存檔');return}
  if(g&&!gf.elements.st.value){toast('進度要先選「狀態」');gf.elements.st.focus();return}
  if(r&&!rf.elements.r.value){toast('評論要先選「推薦度」');rf.elements.r.focus();return}
  if(r&&rf.elements.v.value.trim()&&!/^https:\/\//.test(rf.elements.v.value.trim())){toast('連結要是 https:// 開頭');rf.elements.v.focus();return}
  if(!gf.reportValidity()||!rf.reportValidity())return;
  const id=GM.id,L=GM.list,i=L.indexOf(id),nx=next?L[i+1]:'',who=GM.who,B=document.querySelectorAll('#gmBar button');GM.busy=true;B.forEach(b=>b.disabled=true);const sg=gmSig(gf),sr=gmSig(rf);
  FW.gh?.editing?.(gf);let ok;try{ok=(await Promise.all([g?gpSave(gf):true,r?rvSave(rf):true])).every(Boolean)}finally{GM.busy=false;B.forEach(b=>b.disabled=false)}
  if(!ok||GM.id!==id)return;GM.sig={gp:sg,rv:sr};
  if(gmDirty('gp')||gmDirty('rv')){toast('剛才的內容已存檔；存檔時又改的地方還沒存，請再按一次存檔');return}
  if(nx)gmOpen(nx,who);else gmClose()}
function gmFind(name){const n=String(name||'').trim(),id=findGame(n)||Object.keys(GN).find(k=>GN[k].toLowerCase()===n.toLowerCase());
  if(id)return gmOpen(id,undefined,'rv');GM.q=n;$('gmQ').value=n;gmDraw();toast('架上找不到完全同名的遊戲，請從搜尋結果挑');return false}
function startGames(){
  $('gmQ').addEventListener('input',e=>{GM.q=e.target.value;GM.n=48;gmDraw()});
  $('gmSo').addEventListener('change',e=>{GM.so=e.target.value;gmDraw()});
  $('gmMore').addEventListener('click',()=>{GM.n+=48;gmDraw()});
  $('p-gp').addEventListener('click',e=>{const t=e.target,b=t.closest('button');if(!b)return;const d=b.dataset;
    if('gmw' in d){GM.w=d.gmw;GM.f='';GM.n=48;gmDraw()}
    else if('gmf' in d){GM.f=d.gmf;GM.n=48;gmDraw()}
    else if(d.gm)gmOpen(d.gm);
    else if(d.gmp){if(d.gmp!==GM.who&&gmLeave()){GM.who=d.gmp;gmFill()}}
    else if(b.id==='gmBack'){if(gmLeave())gmClose()}
    else if(b.id==='gmOk')gmSave();else if(b.id==='gmNext')gmSave(true)});
  // 換「這份進度算誰的」會重新載入那一份，有沒存的進度就先擋下來
  $('gpEdit').addEventListener('change',e=>{if(!e.target.matches('[data-gpwho]'))return;e.stopPropagation();const s=e.target,v=s.value,old=[...s.options].find(o=>o.defaultSelected)?.value;
    s.value=old;if(gmDirty('gp')){toast('這份進度還沒存檔，請先存檔再換');return}gmGp(v)},true);
  fetch('../games-lib.json').then(r=>r.ok?r.json():Promise.reject(r.status)).then(j=>{for(const k of['l','n'])GM.lib[k]=new Map(j[k].map(g=>[String(g.id),g]));
    for(const k of['l','n'])for(const g of j[k])if(!GN[g.id]){GN[g.id]=g.n;GL.push([g.id,g.n])}gmDraw()}).catch(e=>console.warn('讀不到遊戲清單，改用內建的',e))}
