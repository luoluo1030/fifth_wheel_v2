/* 伍輪館刊（2027-01-02，精修 R07-23）：資料在 gazette 集合（一個月一份，編號就是 2026-12 這種月份），網站 #gazette
   build_admin_gh.py 把這段放進後台主程式，所以可以直接用 db、save、esc、toast、twoStep、err。
   挑展品的清單直接讀網站現在的公開資料（../index.html 的資料行），所以挑得到的都是觀眾看得到的；剛存檔的展品要等網站更新（約 3 分鐘）才會出現在清單裡。
   預覽：草稿存在這台電腦（localStorage fw-gz-draft），再開網站 ?gzdraft=1#gazette，不用先存檔也不會公開。
   遊戲四象限的分界（cfg/quad）也在這支，放在「遊戲進度與評論」分頁。 */
let GZS={},GZP=null;
const GZK={VN:'黑膠',CD:'卡牌',OF:'穿搭',GR:'裝備',BK:'藏書',FM:'影集動畫',FA:'二創',TS:'公仔',PO:'海報',EA:'口袋店家',PETS:'小夥伴',TL:'年表',SG:'歌',PDI:'小夥伴日記',RV:'鑑定報告',HL:'精華'};
const GZG=[['live','本月大事',['TL','HL','RV'],'可以從年表、精華、鑑定報告挑，也可以不挑、自己寫日期和標題'],['arr','新進館藏',['VN','TS','FM','BK','FA','PO','GR','EA'],''],['juk','大狼點唱室',['SG','VN'],''],['pal','小夥伴近況',['PDI','PETS'],''],['wear','本月穿搭',['OF'],'']];
const gzName=(k,x)=>k==='RV'?gmName(x.id)+' 鑑定':k==='PDI'?(GZP.PETS.find(p=>p.id===x.pet)?.name||'小夥伴')+'：'+x.t:['VN','OF','TL','SG'].includes(k)?x.t:x.n||x.name||x.title||x.t;
const gzId=(k,x)=>k==='PDI'?x.pet+'|'+x.d:k==='HL'?x.url:String(x.id);
async function gzLoad(){const t=await (await fetch('../index.html',{cache:'no-store'})).text(),P={};
  for(const k of Object.keys(GZK)){const l=t.split('\n').find(l=>l.startsWith('const '+k+'=['));P[k]=l?JSON.parse(l.slice(k.length+7).replace(/;\s*$/,'')):[]}
  try{P.CD=await (await fetch('../cards/cd.json',{cache:'no-store'})).json()}catch(e){}
  GZP=P;P.pick={};P.lab={};
  for(const k of Object.keys(GZK)){if(k==='CD')continue;for(const x of P[k]){const r=k+':'+gzId(k,x),d=[x.d,x.got,x.ed].find(v=>/^\d{4}-\d\d/.test(v))||'';let n=`${GZK[k]}｜${gzName(k,x)||'未命名'}${d?'（'+d+'）':''}`;if(P.pick[n])n+=' #'+gzId(k,x);P.pick[n]=r;P.lab[r]=n}}
  return P}
const gzYm=s=>{const m=/^(\d{4})-(\d\d)$/.exec(s||'');return m?`${m[1]} 年 ${+m[2]} 月`:s};
function renderGz(){const A=Object.values(GZS).sort((a,b)=>String(b.id).localeCompare(String(a.id)));
  $('gzList').innerHTML=A.length?A.map(p=>`<button class="card petc" type="button" data-gze="${esc(p.id)}"><b>${esc(gzYm(p.id))}　${esc(p.no||'')}</b><span>${esc(p.t||'還沒有標題')}・${p.pub===true?'已公開':'草稿，還沒公開'}</span></button>`).join(''):'<p class="note">還沒有館刊，按「＋ 新增一期」開始。</p>'}
const gzIn=(n,v,l,max,o='')=>`<label>${l?`<span>${l}</span>`:''}<input name="${n}" value="${esc(v||'')}" maxlength="${max}" ${o}></label>`;
const gzRow=(g,r={})=>{const live=g==='live';return `<div class="gzr" data-gzr="${g}">${gzIn('r',r.r?GZP.lab[r.r]||r.r:'','',400,`list="gzl-${g}" placeholder="打字找展品" aria-label="展品" autocomplete="off"`)}${live?gzIn('d',r.d,'',10,'placeholder="2026-12-11" aria-label="日期（自己寫的才要填）"')+gzIn('t',r.t,'',80,'placeholder="標題（自己寫的才要填）" aria-label="標題"'):''}${gzIn('x',r.x,'',200,'placeholder="一句話（可以不填）" aria-label="一句話"')}<button class="btn" type="button" data-gzrm>移除</button></div>`};
const gzLet=(l={})=>`<div class="gzr" data-gzl>${gzIn('f',l.f,'',40,'placeholder="署名，不填就顯示不具名的讀者" aria-label="署名"')}<label><textarea name="x" maxlength="600" rows="2" placeholder="來信內容" aria-label="來信內容">${esc(l.x||'')}</textarea></label><label class="ck"><input type="checkbox" name="ok"${l.ok===true?' checked':''}> 對方同意刊登</label><button class="btn" type="button" data-gzrm>移除</button></div>`;
const gzSt=st=>st?.length?st.map(([k,n])=>`<span class="chip">${esc(GZK[k]||k)} ${(+n).toLocaleString('en-US')}</span>`).join(' '):'<span class="note">還沒數，這一欄不會出現</span>';
async function gzForm(p){const box=$('gzEdit');box.innerHTML='<p class="note">讀取網站目前的公開館藏…</p>';
  try{await gzLoad()}catch(x){console.warn(x);box.innerHTML='<p class="note">讀不到網站目前的資料，請重新整理後台再試一次。</p>';return}
  const now=new Date(Date.now()+288e5).toISOString().slice(0,7);p=p||{id:'',by:myId==='n'||(PEOPLE[myId]||{}).k==='n'?'n':'l',pub:false};
  const dl=(id,K)=>`<datalist id="gzl-${id}">${Object.entries(GZP.pick).filter(([,r])=>K.includes(r.slice(0,r.indexOf(':')))).map(([n])=>`<option value="${esc(n)}">`).join('')}</datalist>`;
  box.innerHTML=`<form class="card" id="gzF" data-id="${esc(p.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${p.id?gzYm(p.id)+'這一期':'新增一期'}</h3>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">
      <label><span>月份（必填，例如 2026-12）</span><input name="id" required pattern="\\d{4}-(0[1-9]|1[0-2])" maxlength="7" value="${esc(p.id||now)}"${p.id?' readonly':''}></label>${gzIn('no',p.no,'期號',20,'placeholder="例如：創刊號、第二期"')}${gzIn('t',p.t,'這一期的標題',60)}${gzIn('cov',p.cov?GZP.lab[p.cov]||p.cov:'','封面展品（打字找）',400,'list="gzl-cov" autocomplete="off"')}
      <label style="grid-column:1/-1"><span>館長的話（沒寫就不出現）</span><textarea name="word" maxlength="1500" rows="5">${esc(p.word||'')}</textarea></label>
      <label><span>館長的話署名</span><select name="by"><option value="l">珞珞</option><option value="n"${(p.sg||p.by)==='n'?' selected':''}>諾琳</option></select></label></div>
    <p style="margin:14px 0 0"><button class="btn" type="button" id="gzAuto">帶入這個月的公開資料</button> <span class="note">把有寫日期、剛好在這個月的年表、黑膠、影集動畫、小夥伴日記和穿搭加進來，已經有的不會重複。</span></p>
    ${GZG.map(([g,t,,h])=>`<fieldset class="gzs"><legend>${t}</legend>${h?`<p class="note" style="margin:0 0 6px">${h}</p>`:''}<div data-gzg="${g}">${(p[g]||[]).map(r=>gzRow(g,r)).join('')}</div><button class="btn" type="button" data-gzadd="${g}">＋ 加一列</button></fieldset>`).join('')}
    <fieldset class="gzs"><legend>月底館藏盤點</legend><p id="gzSt" style="margin:0 0 8px">${gzSt(p.st)}</p><button class="btn" type="button" id="gzCnt">數一下目前館藏</button> <button class="btn" type="button" id="gzCnt0">清掉</button> <span class="note">數的是按下去當時網站上公開的數量，入手日在這個月之後的不算；存檔後就固定，之後新增的不會改到這一期。</span></fieldset>
    <fieldset class="gzs"><legend>讀者來信</legend><p class="note" style="margin:0 0 6px">沒勾「對方同意刊登」的只留在後台，不會上網站。</p><div id="gzLet">${(p.let||[]).map(gzLet).join('')}</div><button class="btn" type="button" id="gzLadd">＋ 加一封</button></fieldset>
    <label style="display:block;margin-top:12px"><span>下期預告（沒寫就不出現）</span><textarea name="nxt" maxlength="600" rows="2">${esc(p.nxt||'')}</textarea></label>
    <label class="ck" style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" name="pub" style="width:22px;height:22px;flex:none;margin:0"${p.pub===true?' checked':''}> 公開到網站</label>
    ${GZG.map(([g,,K])=>dl(g,K)).join('')}${dl('cov',Object.keys(GZK))}
    <p class="note" id="gzMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="gzPv">預覽</button><button class="btn" type="button" id="gzX">取消</button>${p.id?'<button class="btn" type="button" id="gzDel">刪除</button>':''}</div></form>`;
  $('gzF')._st=p.st||[];$('gzF').scrollIntoView({block:'start',behavior:'smooth'})}
/* 讀表單；挑的展品如果不在清單裡就回報哪一格，不會默默不見 */
function gzRead(){const F=$('gzF'),bad=[],v=(e,n)=>String(e.querySelector(`[name="${n}"]`)?.value||'').trim();
  const ref=t=>{if(!t)return'';const r=GZP.pick[t]||(/^[A-Z]{2,4}:/.test(t)?t:'');if(!r)bad.push(t);return r};
  const d={id:v(F,'id'),no:v(F,'no'),t:v(F,'t'),cov:ref(v(F,'cov')),word:v(F,'word'),by:v(F,'by'),sg:v(F,'by'),nxt:v(F,'nxt'),st:F._st,pub:F.querySelector('[name="pub"]').checked};
  for(const[g]of GZG)d[g]=[...F.querySelectorAll(`[data-gzr="${g}"]`)].map(e=>{const r=ref(v(e,'r')),o=r?{r}:g==='live'&&v(e,'t')?{d:v(e,'d').replace(/[/.]/g,'-'),t:v(e,'t')}:null;if(o&&v(e,'x'))o.x=v(e,'x');return o}).filter(Boolean);
  d.let=[...F.querySelectorAll('[data-gzl]')].map(e=>({f:v(e,'f'),x:v(e,'x'),ok:e.querySelector('[name="ok"]').checked})).filter(l=>l.x);
  const e=!/^\d{4}-(0[1-9]|1[0-2])$/.test(d.id)?'月份請寫成 2026-12 這種格式':bad.length?`找不到這個展品，請從清單裡挑：${bad[0]}`:d.live.some(x=>x.d&&!/^\d{4}-\d\d-\d\d$/.test(x.d))?'本月大事的日期請寫成 2026-12-11':!F.dataset.id&&GZS[d.id]?'這個月已經有一期了，請直接編輯那一期':'';
  return{d,e}}
function startGazette(){if(!$('gzList'))return;db.collection('gazette').onSnapshot(s=>{GZS={};s.docs.forEach(d=>GZS[d.id]=d.data());renderGz()},err);
  const box=$('gzEdit'),msg=t=>{const m=$('gzMsg');if(m)m.textContent=t};
  $('gzNew').addEventListener('click',()=>gzForm());
  $('gzList').addEventListener('click',e=>{const b=e.target.closest('[data-gze]');if(b)gzForm(GZS[b.dataset.gze])});
  box.addEventListener('click',async e=>{const t=e.target,F=$('gzF');if(!F)return;
    if(t.dataset.gzadd){const g=F.querySelector(`[data-gzg="${t.dataset.gzadd}"]`);g.insertAdjacentHTML('beforeend',gzRow(t.dataset.gzadd));g.lastElementChild.querySelector('input').focus();return}
    if('gzrm'in t.dataset){t.closest('.gzr').remove();return}
    if(t.id==='gzLadd'){$('gzLet').insertAdjacentHTML('beforeend',gzLet());$('gzLet').lastElementChild.querySelector('textarea').focus();return}
    if(t.id==='gzCnt'||t.id==='gzCnt0'){F._st=t.id==='gzCnt0'?[]:['CD','GR','BK','PO','VN','OF','TS','PETS','FM','FA','EA'].map(k=>[k,GZP[k].filter(x=>!/^\d{4}-\d\d/.test(x.got||'')||x.got.slice(0,7)<=(F.elements.id.value.trim()||'9999')).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);$('gzSt').innerHTML=gzSt(F._st);return}
    if(t.id==='gzAuto'){const m=F.elements.id.value.trim();if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(m)){msg('請先填月份');return}let n=0;
      const has=new Set([...F.querySelectorAll('.gzr [name="r"]')].map(i=>GZP.pick[i.value.trim()]||i.value.trim()));
      for(const[g,k,f]of[['live','TL','d'],['arr','VN','got'],['arr','FM','ed'],['pal','PDI','d'],['wear','OF','d']])GZP[k].filter(x=>String(x[f]||'').startsWith(m)).sort((a,b)=>String(a[f]).localeCompare(String(b[f]))).forEach(x=>{const r=k+':'+gzId(k,x);if(has.has(r))return;has.add(r);F.querySelector(`[data-gzg="${g}"]`).insertAdjacentHTML('beforeend',gzRow(g,{r}));n++});
      msg(n?`加了 ${n} 列，不要的可以移除`:'這個月沒有新的可以加');return}
    if(t.id==='gzPv'){const{d,e:x}=gzRead();if(x){msg(x);return}try{localStorage.setItem('fw-gz-draft',JSON.stringify({...d,let:d.let.filter(l=>l.ok)}))}catch(y){msg('這個瀏覽器不能存草稿，請先存檔');return}window.open('../?gzdraft=1#gazette','fwgz');msg('已開新分頁預覽，還沒有公開');return}
    if(t.id==='gzX'){box.innerHTML='';return}
    if(t.id==='gzDel'){if(!twoStep(t,'確定刪除這一期？'))return;
      try{const r=db.doc('gazette/'+F.dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();box.innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  box.addEventListener('submit',async e=>{e.preventDefault();const{d,e:x}=gzRead();if(x){msg(x);return}
    if(await save(db.doc('gazette/'+d.id),d,d.pub?'館刊已存檔，約 3 分鐘後會更新到網站':'草稿已存檔；沒勾公開，所以不會上網站')){try{localStorage.removeItem('fw-gz-draft')}catch(y){}box.innerHTML=''}});
  /* 遊戲四象限的分界 */
  const Q=$('gmQuad');if(Q){const o=Array.from({length:10},(_,i)=>`<option>${i+1}</option>`).join('');for(const k of['f','s'])Q.elements[k].innerHTML=o;Q.elements.f.value=Q.elements.s.value='6';
    db.doc('cfg/quad').onSnapshot(s=>{const d=s.exists?s.data():{};for(const k of['f','s'])Q.elements[k].value=String(d[k]>=1&&d[k]<=10?d[k]:6)},err);
    Q.addEventListener('submit',e=>{e.preventDefault();save(db.doc('cfg/quad'),{f:+Q.elements.f.value,s:+Q.elements.s.value},'分界已存檔，約 3 分鐘後會更新到網站')})}}
