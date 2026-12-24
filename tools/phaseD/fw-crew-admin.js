/* 🪪 館員證（2026-12-25）：crew 集合，文件 id 固定是 l（珞珞）和 n（諾琳）。
   網站「關於伍輪」介紹卡、成員頁（#m/l、#m/n）和博物館的工作證共用這一份；等級、常玩類型、收藏數由網站的 gen_crew.py 自動算。
   build_admin_gh.py 把這段放進後台主程式（跟基因彩蛋同一層），所以可以直接用 db、save、shrink、getAssets、blob、bg、esc、toast。
   欄位要跟資料 repo export_public.py 的 cr() 一致；沒有私人欄位，填的都會公開。 */
let CREWS={};
const CWW=[['l','珞珞'],['n','諾琳']];
const CWG=[['基本資料',[{k:'n',label:'名字',max:30,req:1},{k:'en',label:'英文名',max:40},{k:'no',label:'工號',max:20,ph:'FW-001'},{k:'r',label:'職稱',max:30},{k:'color',label:'代表色',type:'color'},{k:'aka',label:'暱稱（用頓號隔開，最多 6 個）',max:100},
    {k:'intro',label:'自介（介紹卡上的長版本）',max:600,area:7}]],
  ['工作證',[{k:'job',label:'職業',max:30},{k:'sk',label:'擅長技能（用頓號隔開，最多 4 個）',max:80},{k:'hp',label:'HP 文案',max:40},{k:'hpv',label:'HP 剩多少（0～100）',type:'number'},{k:'mp',label:'MP 文案',max:40},{k:'mpv',label:'MP 剩多少（0～100）',type:'number'},
    {k:'now',label:'近期沉迷（空白＝自動用最近玩的遊戲）',max:60},{k:'line',label:'一句話簡介（背面）',max:120}]],
  ['連結',[['tw','Twitch'],['yt','YouTube'],['x','X'],['ig','Instagram'],['dc','Dcard']].map(([k,label])=>({k,label,max:300,url:1,ph:'https://'}))]];
const CWF=CWG.flatMap(g=>g[1]);
function renderCrews(){$('cwList').innerHTML=`<div class="pphg">${CWW.map(([k,n])=>{const t=CREWS[k]||{};return `<button class="card petc" type="button" data-cw="${k}"><div class="ph" ${bg(t.img)} style="aspect-ratio:1;background-color:${/^#[0-9a-f]{6}$/i.test(t.color||'')?t.color:'#eee'}">${t.img?'':'🪪'}</div><b>${esc(t.n||n)}</b><span>${esc(t.r||'還沒填')}${t.pub===true?'':'・不公開'}</span></button>`}).join('')}</div>`}
function crewForm(k){const t={pub:true,color:k==='l'?'#b7b8ff':'#ffb0b0',n:CWW.find(x=>x[0]===k)[1],...CREWS[k]};
  const fld=f=>{const v=t[f.k]??'',a=`name="${f.k}"${f.max?` maxlength="${f.max}"`:''}${f.ph?` placeholder="${f.ph}"`:''}`;
    if(f.area)return `<label class="full" style="grid-column:1/-1"><span>${f.label}</span><textarea ${a} rows="${f.area}">${esc(v)}</textarea></label>`;
    return `<label><span>${f.label}</span><input ${a} type="${f.type||'text'}"${f.type==='number'?' min="0" max="100"':''}${f.type==='color'?' style="height:44px;padding:4px"':''} value="${esc(v)}"></label>`};
  $('cwEdit').innerHTML=`<form class="card" id="cwF" data-id="${k}" novalidate style="margin-bottom:14px"><h3 style="margin:0 0 10px">編輯${esc(t.n)}的館員證</h3>
    <div style="display:flex;gap:14px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:140px"><div class="ph" style="aspect-ratio:5/6;border:2px solid var(--line);border-radius:10px;background:var(--bg) center/cover no-repeat;display:grid;place-items:center"></div><span class="note" style="margin:0">工作證照片（直式）</span><input type="file" accept="image/*" data-cwimg hidden></label><button class="btn" type="button" id="cwImgX">改回博物館的角色圖</button><input type="hidden" name="img" value="${esc(t.img||'')}"></div>
    ${CWG.map(([h,L])=>`<h4 style="margin:16px 0 8px">${h}</h4><div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${L.map(fld).join('')}</div>`).join('')}
    <label class="ck" style="display:flex;align-items:center;gap:8px;margin-top:14px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="pub"${t.pub===true?' checked':''}> 公開（取消勾選就不顯示工作證，介紹卡會回到網頁裡原本寫好的內容）</label>
    <p class="note" id="cwMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="cwX">取消</button></div></form>`;
  crewImg(t.img||'');$('cwF').scrollIntoView({block:'start',behavior:'smooth'})}
function crewImg(id){const f=$('cwF'),ph=f.querySelector('.ph');f.querySelector('[name="img"]').value=id;ph.style.backgroundImage=id?`url('${blob(id)}')`:'none';ph.textContent=id?'':'角色圖';$('cwImgX').style.display=id?'':'none'}
function startCrews(){if(!$('cwList'))return;db.collection('crew').onSnapshot(s=>{CREWS={};s.docs.forEach(d=>CREWS[d.id]=d.data());renderCrews()},err);
  const msg=t=>{const m=$('cwMsg');if(m)m.textContent=t};
  $('cwList').addEventListener('click',e=>{const b=e.target.closest('[data-cw]');if(b)crewForm(b.dataset.cw)});
  $('cwEdit').addEventListener('click',e=>{if(e.target.id==='cwX')$('cwEdit').innerHTML='';if(e.target.id==='cwImgX'){crewImg('');msg('已改回角色圖，記得按存檔')}});
  $('cwEdit').addEventListener('change',async e=>{if(!e.target.matches('[data-cwimg]')||!e.target.files?.[0])return;
    const form=$('cwF'),A=await getAssets();if(!A){toast('這個帳號不能上傳（需要編輯權限）');return}
    const G=FW.up(form,'img');try{msg('上傳中…');const b=await shrink(e.target.files[0],{max:800});const up=await A.upload(FW.fileOf(b,'crew'));if(!G.ok())return;crewImg(up.id);msg('已上傳，記得按存檔')}
    catch(x){if(!G.ok())return;console.warn(x);msg(x&&x.fwCancel?'已取消':'上傳失敗：'+(x&&x.message||''))}finally{G.end()}e.target.value=''});
  $('cwEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),id=e.target.dataset.id,d={id,img:String(F.get('img')||''),pub:F.has('pub')};
    for(const f of CWF){const v=String(F.get(f.k)||'').trim();d[f.k]=f.type==='number'?(v===''?null:Math.max(0,Math.min(100,Math.round(+v)||0))):v;
      if(f.req&&!v){msg('請填'+f.label);return}if(f.url&&v&&!/^https:\/\//.test(v)){msg(f.label+' 連結要是 https:// 開頭的網址');return}}
    if(await save(db.doc('crew/'+id),d,'已存檔，約 5 分鐘後會更新到網站和博物館'))$('cwEdit').innerHTML=''})}
