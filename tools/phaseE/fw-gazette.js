/* fw-gazette：伍輪博物館館刊 #gazette（2027-01-02，精修 R07-23）
   - 資料 GZ：後台「館刊」分頁勾了公開才匯出，新的月份在前。一期＝{id:'2026-12', no 期號, t 標題, cov 封面展品, word 館長的話, by 誰寫的,
     live[{d,t,x,r}] 本月大事, arr[{r,x}] 新進館藏, st[[種類,件數]] 館藏盤點, juk[{r,x}] 點唱室, pal[{r,x}] 小夥伴, wear[{r,x}] 穿搭, let[{f,x}] 讀者來信, nxt 下期預告}
     r 是「種類:編號」，指到網站上的展品（VN:vn…），展品下架了那一格就不出現；沒有內容的欄目整塊省略
   - 讀者來信只有後台勾了「對方同意刊登」的才會匯出
   - ?issue=2026-12 直接打開那一期；?gzdraft=1 讀這台電腦後台剛存的草稿（localStorage fw-gz-draft），只有自己看得到；?gzdemo=1 示範資料 */
{const {E,A,q,imgA}=FWK;
  const KN={VN:['黑膠唱片','vinyl'],CD:['卡牌','cards'],OF:['穿搭','closet'],GR:['裝備','gear'],BK:['藏書','books'],FM:['影集和動畫','films'],FA:['二創作品','fanart'],TS:['公仔','toys'],PO:['海報','posters'],EA:['口袋店家','treasure'],PETS:['小夥伴','pets'],TL:['年表','timeline'],SG:['歌','songs'],PDI:['小夥伴日記','pets'],RV:['鑑定報告','kuso'],HL:['精華','clips']};
  const SRC={VN:()=>VN,OF:()=>OF,GR:()=>GR,BK:()=>BK,FM:()=>FM,FA:()=>FA,TS:()=>TS,PO:()=>PO,EA:()=>EA,PETS:()=>PETS,TL:()=>TL,SG:()=>SG,PDI:()=>PDI,RV:()=>RV,HL:()=>HL};
  const OPEN={OF:id=>FWcloset.open(id),GR:id=>FWgear.open(id),BK:id=>FWbooks.open(id),FM:id=>FWfilms.open(id),FA:id=>FWart.open(id),TS:id=>FWtoys.open(id),PO:id=>FWposters.open(id),EA:id=>FWtreasure.open(id),TL:id=>FWtl.open(id),SG:id=>FWsongs.open(id),RV:id=>FWkuso.open(id),
    VN:(id,x)=>[...document.querySelectorAll('#vinyl [data-i][aria-label]')].find(e=>e.getAttribute('aria-label').includes(x.t))?.click()};
  const idOf=(k,x)=>k==='PDI'?x.pet+'|'+x.d:k==='HL'?x.url:String(x.id);
  const find=r=>{const i=String(r||'').indexOf(':'),k=String(r).slice(0,i),id=String(r).slice(i+1);if(!SRC[k])return null;const x=A(SRC[k]).find(x=>idOf(k,x)===id);if(!x)return null;
    const pet=k==='PDI'&&A(()=>PETS).find(p=>p.id===x.pet);
    return{k,id,x,n:k==='RV'?window.FWkuso?.name(x):k==='PDI'?`${pet?.name||'小夥伴'}：${x.t}`:x.t&&['VN','OF','TL','SG'].includes(k)?x.t:x.n||x.name||x.title||x.t,img:k==='RV'?window.FWkuso?.pic(x):k==='PDI'?pet?.cover:x.f||x.img||x.cover||'',
      sub:k==='VN'?x.a:k==='OF'?x.d.replace(/-/g,'/'):k==='FA'?x.ar:k==='SG'?x.a:k==='PETS'?x.sp||x.kd:k==='BK'?x.au:k==='TL'?'':k==='PDI'?x.d.replace(/-/g,'/'):'',h:k==='PETS'?'pet/'+encodeURIComponent(id):KN[k][1]}};
  const go=r=>{const o=find(r);if(!o)return;location.hash='#'+o.h;setTimeout(()=>{try{OPEN[o.k]?.(o.id,o.x)}catch(x){}},200)};
  const ym=s=>{const m=/^(\d{4})-(0[1-9]|1[0-2])$/.exec(s||'');return m?`${m[1]} 年 ${+m[2]} 月`:''},sl=d=>String(d||'').replace(/-/g,'/');
  const demo=[{id:'2027-01',no:'第二期',t:'示範：新年第一期',word:'這裡是示範文字。',by:'l',nxt:'示範預告'},{id:'2026-12',no:'創刊號',t:'示範：開館的那個月',word:'這裡是示範文字。',by:'l',live:[{d:'2026-12-11',t:'示範大事'}],arr:A(()=>VN).slice(0,1).map(v=>({r:'VN:'+v.id,x:'示範短評'})),st:[['VN',17]],wear:A(()=>OF).slice(0,1).map(v=>({r:'OF:'+v.id})),let:[{f:'示範讀者',x:'示範來信'}]}];
  let draft=null;if(q.get('gzdraft')==='1')try{draft=JSON.parse(localStorage.getItem('fw-gz-draft'))}catch(e){}
  const D=(draft&&ym(draft.id)?[draft,...A(()=>GZ).filter(x=>x.id!==draft.id)]:q.get('gzdemo')==='1'?demo:A(()=>GZ)).filter(x=>ym(x.id)).sort((a,b)=>b.id.localeCompare(a.id));
  const sec=FWK.page('gazette','伍輪館刊',`<p class="lede">博物館每個月一份的小報：這個月發生什麼事、誰搬進館裡、大家在聽什麼。</p><div id="gzbox"></div>`),box=sec?.querySelector('#gzbox');
  if(sec){
    const pic=(o,s)=>o.img?`<img ${imgA(o.img,s)} alt="" loading="lazy" decoding="async">`:'';
    const card=(r,c='')=>{const o=find(r.r);return o?`<li class="${c}"><button type="button" data-gz="${E(r.r)}">${pic(o,'(max-width:640px) 44vw, 220px')}<small>${KN[o.k][0]}</small><b data-noi18n>${E(o.n)}</b>${o.sub?`<small data-noi18n>${E(o.sub)}</small>`:''}</button>${r.x?`<p data-noi18n>${E(r.x)}</p>`:''}</li>`:''};
    const grid=(t,L,c)=>{const h=(L||[]).map(r=>card(r)).join('');return h?`<section class="gz-s ${c}"><h4>${t}</h4><ul class="gz-g">${h}</ul></section>`:''};
    const issue=p=>{const cov=find(p.cov),live=(p.live||[]).map(r=>{const o=r.r&&find(r.r),t=o?o.n:r.t,d=o?o.x.d:r.d;return t?`<li>${d?`<time>${sl(String(d).slice(5))}</time>`:''}<div>${o?`<button type="button" data-gz="${E(r.r)}" data-noi18n>${E(t)}</button>`:`<b data-noi18n>${E(t)}</b>`}${r.x?`<p data-noi18n>${E(r.x)}</p>`:''}</div></li>`:''}).join('');
      const st=(p.st||[]).filter(([k,n])=>KN[k]&&n>0),letr=(p.let||[]).filter(l=>l.x);
      return `<article class="gz-p" aria-label="${ym(p.id)}館刊"><header><p class="gz-no"><span>${E(p.no||'')}</span><span>${ym(p.id)}</span></p><h3>伍輪博物館館刊</h3><p class="gz-en" aria-hidden="true">THE FIFTH WHEEL GAZETTE</p></header>
        <div class="gz-top${cov?'':' nc'}">${cov?`<figure><button type="button" data-gz="${E(p.cov)}" aria-label="${E(cov.n)}">${pic(cov,'(max-width:760px) 92vw, 460px')}</button><figcaption data-noi18n>${E(cov.n)}${cov.sub?'，'+E(cov.sub):''}</figcaption></figure>`:''}<div>${p.t?`<h4 class="gz-h" data-noi18n>${E(p.t)}</h4>`:''}${p.word?`<section class="gz-w"><h5>館長的話</h5>${String(p.word).split(/\n+/).filter(Boolean).map(x=>`<p data-noi18n>${E(x)}</p>`).join('')}<p class="gz-by">${window.FWmo?.sign(p.by)||''}</p></section>`:''}
          ${st.length?`<section class="gz-st"><h5>月底館藏盤點</h5><dl>${st.map(([k,n])=>`<div><dt>${KN[k][0]}</dt><dd>${(+n).toLocaleString('en-US')}</dd></div>`).join('')}</dl></section>`:''}</div></div>
        ${live?`<section class="gz-s gz-live"><h4>本月大事</h4><ol>${live}</ol></section>`:''}${grid('新進館藏',p.arr,'a')}
        ${grid('大狼點唱室',p.juk,'j')}${grid('小夥伴近況',p.pal,'p')}${grid('本月穿搭',p.wear,'w')}
        ${letr.length?`<section class="gz-s gz-let"><h4>讀者來信</h4>${letr.map(l=>`<blockquote><p data-noi18n>${E(l.x)}</p><footer data-noi18n>${E(l.f||'不具名的讀者')}</footer></blockquote>`).join('')}</section>`:''}
        ${p.nxt?`<section class="gz-s gz-nx"><h4>下期預告</h4><p data-noi18n>${E(p.nxt)}</p></section>`:''}</article>`};
    let cur=D.find(p=>p.id===q.get('issue'))||draft&&D.find(p=>p.id===draft.id)||D[0];
    const draw=()=>{box.innerHTML=cur?`${draft?'<p class="gz-dr">草稿預覽，只有這台電腦看得到。回後台勾「公開」再存檔才會刊出。</p>':''}${D.length>1?`<nav class="gz-nav" aria-label="期數">${D.map(p=>`<button type="button" class="chip" data-gi="${p.id}" aria-pressed="${p===cur}">${ym(p.id)}</button>`).join('')}</nav>`:''}${issue(cur)}`:'<p class="small">創刊號還在編輯桌上，出刊後會放在這裡。</p>'};
    draw();
    box.addEventListener('click',e=>{const i=e.target.closest('[data-gi]'),b=e.target.closest('[data-gz]');
      if(i){cur=D.find(p=>p.id===i.dataset.gi);draw();const u=new URL(location.href);u.searchParams.set('issue',cur.id);history.replaceState(history.state,'',u);box.querySelector(`[data-gi="${cur.id}"]`)?.focus();return}
      if(b)go(b.dataset.gz)});
    if(D.length&&!draft){document.querySelector('#museum .lb-way')?.insertAdjacentHTML('beforeend',`<a class="btn" href="#gazette">看館刊</a>`);
      (window.FWSX=window.FWSX||[]).push(add=>D.forEach(p=>add('館刊',`${ym(p.id)}館刊`,p.t||p.no||'',()=>{location.hash='#gazette';const b=box.querySelector(`[data-gi="${p.id}"]`);b?.click()})))}
    window.FWgazette={list:()=>D.slice(),find,go};
  }
  FWK.en({'伍輪館刊':'Museum gazette','伍輪博物館館刊':'Fifth Wheel Museum Gazette','博物館每個月一份的小報：這個月發生什麼事、誰搬進館裡、大家在聽什麼。':'A monthly paper from the museum: what happened, what moved in and what we have been playing.','館長的話':'From the curator','月底館藏盤點':'Collection at month end','本月大事':'This month','新進館藏':'New in the museum','大狼點唱室':"Wolf's jukebox",'小夥伴近況':'Pet news','本月穿搭':'Outfits','讀者來信':'Letters','下期預告':'Next issue','看館刊':'Read the gazette','創刊號':'First issue','創刊號還在編輯桌上，出刊後會放在這裡。':'The first issue is still on the desk. It will appear here once it is out.',
    '黑膠唱片':'Records','裝備':'Gear','穿搭':'Outfits','影集和動畫':'Shows and anime','二創作品':'Fan art','公仔':'Figures','口袋店家':'Food finds','小夥伴':'Pets','小夥伴日記':'Pet diary','鑑定報告':'Reviews'},
    [[/^(\d{4}) 年 (\d+) 月$/,(m,y,a)=>new Date(Date.UTC(+y,a-1)).toLocaleDateString('en-US',{timeZone:'UTC',month:'long',year:'numeric'})]]);
}
