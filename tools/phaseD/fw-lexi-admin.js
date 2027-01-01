/* 語錄辭典（2027-01-02，精修 R07-15）：lexi 集合 → 網站 #lexicon。build_admin_gh.py 放進後台主程式，直接用 db、save、esc、toast、twoStep、newId、moHtml、moRead */
let LXS={};
function renderLexi(){const A=Object.values(LXS).sort((a,b)=>String(a.w).localeCompare(String(b.w),'zh-Hant'));
  $('lxList').innerHTML=A.length?A.map(x=>`<button class="card petc" type="button" data-lxe="${esc(x.id)}"><b>${esc(x.w||'未命名')}</b><span>${esc(String(x.d||'還沒寫意思').slice(0,40))}${x.pub===true?'':'・不公開'}</span></button>`).join(''):'<p class="note">還沒有詞條，按「＋ 新增一條」開始。</p>'}
function lexiForm(x){x=x||{id:'',pub:true};$('lxEdit').innerHTML=`<form class="card" id="lxF" data-id="${esc(x.id)}" style="margin-bottom:14px"><h3 style="margin:0">${x.id?'編輯':'新增'}詞條</h3>${moHtml('lexi',{...x,al:(x.al||[]).join('、')})}
    <label class="ck" style="display:flex;align-items:center;gap:8px;margin-top:12px"><input type="checkbox" name="pub" style="width:22px;height:22px;flex:none;margin:0"${x.pub===true?' checked':''}> 公開到網站</label>
    <p class="note" id="lxMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="lxX">取消</button>${x.id?'<button class="btn" type="button" id="lxDel">刪除</button>':''}</div></form>`;$('lxF').scrollIntoView({block:'start',behavior:'smooth'})}
function startLexi(){if(!$('lxList'))return;db.collection('lexi').onSnapshot(s=>{LXS={};s.docs.forEach(d=>LXS[d.id]=d.data());renderLexi()},err);
  const box=$('lxEdit'),msg=t=>{$('lxMsg').textContent=t};$('lxNew').addEventListener('click',()=>lexiForm());
  $('lxList').addEventListener('click',e=>{const b=e.target.closest('[data-lxe]');if(b)lexiForm(LXS[b.dataset.lxe])});
  box.addEventListener('click',async e=>{if(e.target.id==='lxX'){box.innerHTML='';return}if(e.target.id!=='lxDel'||!twoStep(e.target,'確定刪除這一條？'))return;
    try{const r=db.doc('lexi/'+$('lxF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();box.innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}});
  box.addEventListener('submit',async e=>{e.preventDefault();const F=e.target,d=moClean({...moRead(F),id:F.dataset.id||newId('lx'),pub:F.elements.pub.checked}),z=s=>String(s).normalize('NFKC').toLowerCase().replace(/\s/g,'');
    if(!d.w){msg('請填原本的說法');return}if(d.u&&!/^https:\/\//.test(d.u)){msg('影片連結要是 https:// 開頭');return}
    d.al=String(d.al||'').split(/[、,，\n]/).map(x=>x.trim()).filter(Boolean).slice(0,12);
    const K=[d.w,...d.al].map(z),o=Object.values(LXS).find(x=>x.id!==d.id&&[x.w,...(x.al||[])].some(s=>K.includes(z(s))));if(o){msg(`「${o.w}」已經有同樣的說法，請直接編輯那一條`);return}
    if(await save(db.doc('lexi/'+d.id),d,d.pub?'詞條已存檔，約 3 分鐘後會更新到網站':'已存檔；沒勾公開，所以不會上網站'))box.innerHTML=''})}
