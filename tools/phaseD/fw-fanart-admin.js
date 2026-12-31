/* 🎨 異想創意館（2026-12-19）：資料在 fanart 集合，網站「博物館 → 異想創意館」（#fanart）
   build_admin_gh.py 把這段放進後台主程式（跟卡牌同一層），所以可以直接用 db、save、getAssets、blob、bg、esc、toast、twoStep、newId、err。
   k：fan 觀眾二創／com 委託作品／gift 贈圖。ar 作者署名、al 作者連結（不能叫 by，by 是後台編輯者）。
   上傳時在瀏覽器裡把圖縮到長邊 1200px，並把淺浮水印「© 作者・FIFTH WHEEL 伍輪」燒進圖裡，只上傳這張；原圖不會離開這台電腦。
   ok＝已取得作者同意展出，沒勾的不會上網站。priv 私人筆記（委託金額、聯絡方式）只留在後台，資料匯出不會放到網站。 */
let FANART={};
const FAK=[['fan','💌 二創'],['com','🖌 委託'],['gift','🎁 贈圖']];
const FAKN=Object.fromEntries(FAK);
const FAF=[{k:'n',label:'作品名稱（選填，沒填顯示「無題」）',max:80,ph:'例如：雪夜裡的伍輪'},
  {k:'ar',label:'作者署名（必填，會燒進浮水印）',max:60,ph:'例如：繪師小明'},
  {k:'al',label:'作者連結（https 開頭，選填）',max:300,ph:'例如作者的 X、IG 或作品集網址'},
  {k:'k',label:'類型',list:FAK},{k:'who',label:'畫的是誰',list:[['','請選擇'],['l','珞珞'],['n','諾琳'],['b','兩個人'],['x','沒有畫到我們']]},
  {k:'aid',label:'這位作者',list:[]},
  {k:'dt',label:'收到／完成日期',type:'date'},
  {k:'tags',label:'標籤（用「、」或空格隔開）',max:120,ph:'例如：生日、Q版、聖誕'},
  {k:'one',label:'作者的話（說明牌上會顯示）',type:'textarea',full:1,max:300,ph:'作者想說的話，或這張圖的故事'},
  {k:'note',label:'伍輪的感想（選填）',type:'textarea',full:1,max:1500,ph:'收到時的心情…'},
  {k:'priv',label:'🔒 私人筆記（委託金額、聯絡方式；不會上網站）',type:'textarea',full:1,max:2000},
  {k:'order',label:'排序（數字小的在前，0 就照日期）',type:'number'},
  {k:'ok',label:'✅ 已取得作者同意展出（沒勾不會上網站）',type:'check',def:false},
  {k:'pub',label:'公開到網站',type:'check'}];
const faSort=(a,b)=>(+a.order||0)-(+b.order||0)||String(b.dt||'').localeCompare(String(a.dt||''))||String(a.id).localeCompare(String(b.id));
/* 浮水印：pos=tile 斜向平鋪／br 右下角／c 置中；a=透明度 0.05～0.35 */
function faMark(ctx,W,H,text,a,pos){const fs=Math.max(14,Math.round(Math.min(W,H)*(pos==='tile'?.032:.04)));
  ctx.save();ctx.font=`700 ${fs}px system-ui,"Noto Sans TC","Microsoft JhengHei",sans-serif`;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=Math.max(2,fs/7);
  const put=(x,y,al)=>{ctx.textAlign=al||'center';ctx.strokeStyle=`rgba(0,0,0,${a*.55})`;ctx.strokeText(text,x,y);ctx.fillStyle=`rgba(255,255,255,${a})`;ctx.fillText(text,x,y)};
  if(pos==='tile'){const tw=ctx.measureText(text).width,gx=tw+fs*3,gy=fs*5.5,D=Math.hypot(W,H);ctx.translate(W/2,H/2);ctx.rotate(-Math.PI/7);
    for(let y=-D/2,r=0;y<D/2;y+=gy,r++)for(let x=-D/2-(r%2?gx/2:0);x<D/2;x+=gx)put(x,y)}
  else if(pos==='c')put(W/2,H/2);
  else put(W-fs*.8,H-fs*1.2,'right');
  ctx.restore()}
/* 選好圖後開預覽窗：可以在這裡填／改作者署名，調浮水印透明度和位置，按「套用並上傳」才把縮好、燒好浮水印的 jpg 交出去
   （2026-12-28：原本要先填作者才能選圖，提示寫在表單最下面看不到，像是「上傳了圖卻沒出現」，改成在預覽窗裡直接填） */
function faStamp(file,ar){return new Promise(async(res,rej)=>{let bmp;try{bmp=await createImageBitmap(file,{imageOrientation:'from-image'})}catch(e){rej(new Error('讀不到這張圖'));return}
  const r=Math.min(1,1200/Math.max(bmp.width,bmp.height)),W=Math.round(bmp.width*r),H=Math.round(bmp.height*r);
  const P=JSON.parse(localStorage.getItem('fw-fa-wm')||'{}');let a=+P.a||.14,pos=['tile','br','c'].includes(P.pos)?P.pos:'tile';
  let who=String(ar||'').trim();const text=()=>`© ${who||'作者'}・FIFTH WHEEL 伍輪`;
  const c=document.createElement('canvas');c.width=W;c.height=H;const ctx=c.getContext('2d');
  const draw=()=>{ctx.drawImage(bmp,0,0,W,H);faMark(ctx,W,H,text(),a,pos)};
  const d=document.createElement('dialog');d.className='card';d.style.cssText='max-width:min(760px,96vw);width:100%;padding:16px;border:2px solid var(--line);border-radius:14px';
  d.innerHTML=`<h3 style="margin:0 0 8px">🎨 浮水印預覽</h3><p class="note" style="margin:0 0 10px">會縮到長邊 ${Math.max(W,H)}px，浮水印直接燒進圖裡；網站上只有這張，原圖不會上傳。</p>
    <div style="max-height:56vh;overflow:auto;text-align:center;background:var(--bg);border-radius:10px"></div>
    <div style="display:flex;gap:14px;flex-wrap:wrap;align-items:center;margin:12px 0">
      <label style="display:flex;gap:6px;align-items:center;flex:1 1 100%">作者署名<input data-wn maxlength="60" placeholder="必填，會燒進浮水印" style="flex:1"></label>
      <label style="display:flex;gap:6px;align-items:center">位置<select data-wp><option value="tile">斜向平鋪（最難去掉）</option><option value="br">右下角</option><option value="c">正中間</option></select></label>
      <label style="display:flex;gap:6px;align-items:center;flex:1 1 220px">深淺<input type="range" min="5" max="35" step="1" data-wa style="flex:1"><output></output></label></div>
    <div style="display:flex;gap:8px;justify-content:flex-end"><button class="btn" type="button" value="0">取消</button><button class="btn p" type="button" value="1">套用並上傳</button></div>`;
  d.querySelector('div').append(c);c.style.cssText='max-width:100%;height:auto;display:block;margin:auto';
  const sel=d.querySelector('[data-wp]'),rg=d.querySelector('[data-wa]'),out=d.querySelector('output');
  const wn=d.querySelector('[data-wn]'),ok=d.querySelector('[value="1"]');wn.value=who;
  const chk=()=>{ok.disabled=!who;ok.title=who?'':'先填作者署名'};chk();wn.oninput=()=>{who=wn.value.trim();chk();draw()};
  sel.value=pos;rg.value=Math.round(a*100);out.textContent=rg.value+'%';
  sel.onchange=()=>{pos=sel.value;draw()};rg.oninput=()=>{a=rg.value/100;out.textContent=rg.value+'%';draw()};
  const end=v=>{if(v&&!who){wn.focus();return}d.close();d.remove();if(!v){const e=new Error('已取消');e.fwCancel=true;rej(e);return}
    localStorage.setItem('fw-fa-wm',JSON.stringify({a,pos}));c.toBlob(b=>b?res({blob:b,w:W,h:H,ar:who}):rej(new Error('圖片轉檔失敗')),'image/jpeg',.9)};
  d.querySelector('[value="0"]').onclick=()=>end(false);d.querySelector('[value="1"]').onclick=()=>end(true);
  d.addEventListener('cancel',e=>{e.preventDefault();end(false)});
  document.body.append(d);d.showModal();draw();if(!who)wn.focus()})}
/* 作者識別碼 aid：同一位作者的作品共用一個，改名也認得；同名的不同作者各有一個。選「新作者」存檔時才產生 */
function faWho(){const M=new Map();Object.values(FANART).sort((a,b)=>String(a.dt||'').localeCompare(String(b.dt||''))).forEach(f=>{if(!f.aid)return;const o=M.get(f.aid)||{n:new Set(),c:0};o.n.delete(f.ar);o.n.add(f.ar);o.c++;M.set(f.aid,o)});
  return [['','新作者'],...[...M].map(([k,o])=>{const N=[...o.n].reverse();return [k,`${N[0]}${N.length>1?`（曾用 ${N.slice(1).join('、')}）`:''}・${o.c} 件`]})]}
function renderFanart(){const A=Object.values(FANART).sort(faSort);
  const tile=f=>`<button class="card petc" type="button" data-fa="${esc(f.id)}"><div class="ph" ${bg(f.img)} style="aspect-ratio:${f.w&&f.h?f.w+'/'+f.h:'4/5'};background-size:contain">${f.img?'':'🎨'}</div><b>${esc(f.n||'無題')}</b><span>${esc([f.ar&&'© '+f.ar,(FAKN[f.k]||'').replace(/^\S+ /,''),f.dt||''].filter(Boolean).join('・'))}${f.ok!==true?'・⚠️ 未勾作者同意':''}${f.pub===false?'・不公開':''}${f.who?'':'・⚠️ 沒填主角'}</span></button>`;
  $('faList').innerHTML=FAK.map(([k,n])=>{const L=A.filter(f=>(FAKN[f.k]?f.k:'fan')===k);return `<h3 style="margin:16px 0 8px">${n} <small class="note">${L.length} 件</small></h3><div class="pphg">${L.map(tile).join('')||'<p class="note">還沒有作品，按「＋ 新增作品」開始。</p>'}</div>`}).join('')}
function fanartForm(f){f=f||{id:'',pub:true,k:'fan',ok:false};
  const fld=x=>{let val=f[x.k]??'';if(x.k==='tags'&&Array.isArray(val))val=val.join('、');const lab=`<span>${esc(x.label)}</span>`;
    if(x.type==='check'){const on=x.def===false?val===true:val!==false;return `<label class="ck"><input type="checkbox" name="${x.k}"${on?' checked':''}> ${esc(x.label)}</label>`}
    if(x.type==='textarea')return `<label class="full">${lab}<textarea name="${x.k}" maxlength="${x.max}"${x.ph?` placeholder="${esc(x.ph)}"`:''}>${esc(val)}</textarea></label>`;
    if(x.k==='aid')return `<label>${lab}<select name="aid">${faWho().map(([k,n])=>`<option value="${esc(k)}"${k===(f.aid||'')?' selected':''}>${esc(n)}</option>`).join('')}</select><small class="note">作者改名後，選原本那位，舊作才會掛在同一面牆</small></label>`;
    if(x.list)return `<label>${lab}<select name="${x.k}">${x.list.map(([k,n])=>`<option value="${k}"${String(val)===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
    return `<label${x.full?' class="full"':''}>${lab}<input name="${x.k}" type="${x.type||'text'}"${x.max?` maxlength="${x.max}"`:''}${x.ph?` placeholder="${esc(x.ph)}"`:''} value="${esc(val)}"></label>`};
  $('faEdit').innerHTML=`<form class="card" id="faF" data-id="${esc(f.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${f.id?'編輯':'新增'}作品</h3>
    <div style="display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap;margin-bottom:12px"><label class="pthumb" style="display:grid;gap:6px;cursor:pointer;width:160px"><div class="ph" ${bg(f.img)} style="aspect-ratio:${f.w&&f.h?f.w+'/'+f.h:'4/5'};max-height:220px;border:2px solid var(--line);border-radius:8px;background:var(--bg) center/contain no-repeat;display:grid;place-items:center">${f.img?'':'🎨'}</div><span class="note" style="margin:0">作品圖（會燒進浮水印）</span><span class="note" data-fast style="margin:0;font-weight:700" aria-live="polite"></span><input type="file" accept="image/*" data-faimg hidden></label>
    <input type="hidden" name="img" value="${esc(f.img||'')}"><input type="hidden" name="w" value="${esc(f.w||'')}"><input type="hidden" name="h" value="${esc(f.h||'')}">
    <p class="note" style="margin:0;flex:1;min-width:200px">選圖後會跳出浮水印預覽，作者署名可以在那裡填：浮水印會寫「© 作者・FIFTH WHEEL 伍輪」。換了作者名字要重新上傳圖，浮水印才會跟著改。<br>網頁沒辦法真的防止下載（截圖一定擋得了），所以網站只放這張縮小、有浮水印的版本，再加上禁止右鍵和拖曳來嚇阻。<br>一定要先問過作者、勾「已取得作者同意展出」才會上網站。🔒 欄位只存在後台。</p></div>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px">${FAF.map(fld).join('')}</div>
    <p class="note" id="faMsg"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="faX">取消</button>${f.id?'<button class="btn" type="button" id="faDel">刪除</button>':''}</div></form>`;
  $('faF').scrollIntoView({block:'start',behavior:'smooth'})}
function startFanart(){if(!$('faList'))return;db.collection('fanart').onSnapshot(s=>{FANART={};s.docs.forEach(d=>FANART[d.id]=d.data());renderFanart()},err);
  $('faNew').addEventListener('click',()=>fanartForm());
  $('faList').addEventListener('click',e=>{const b=e.target.closest('[data-fa]');if(b)fanartForm(FANART[b.dataset.fa])});
  $('faEdit').addEventListener('change',async e=>{
    if(!e.target.matches('[data-faimg]')||!e.target.files[0])return;const F=$('faF'),file=e.target.files[0];e.target.value='';
    // 狀態寫在圖下面和表單最下面，失敗時也跳提示，不會只改到看不到的地方
    const say=(t,pop)=>{$('faMsg').textContent=t;const n=F.querySelector('[data-fast]');if(n)n.textContent=t;if(pop)toast(t)};
    const arI=F.querySelector('[name="ar"]');
    const A=await getAssets();if(!A){say('這個帳號不能上傳照片（需要編輯權限，請重新登入後台）',1);return}
    const G=FW.up(F,'img');try{say('準備浮水印預覽…');const r=await faStamp(file,arI.value);if(!G.ok())return;arI.value=r.ar;say('上傳中…');
      const up=await A.upload(FW.fileOf(r.blob,'fanart'));if(!G.ok())return;
      F.querySelector('[name="img"]').value=up.id;F.querySelector('[name="w"]').value=r.w;F.querySelector('[name="h"]').value=r.h;
      // 預覽直接用剛做好的圖，不等 ./_blob/ 從私人 repo 讀回來
      const ph=F.querySelector('.pthumb .ph');ph.style.backgroundImage=`url('${URL.createObjectURL(r.blob)}')`;ph.style.aspectRatio=r.w+'/'+r.h;ph.textContent='';say('已上傳（含浮水印），記得按存檔')}
    catch(x){if(!G.ok())return;console.warn(x);if(x&&x.fwCancel)say('已取消');else say('上傳失敗：'+(x&&x.message||'不明原因')+(/讀不到/.test(x&&x.message||'')?'（iPhone 的 HEIC 請先轉成 JPG 或 PNG）':''),1)}finally{G.end()}});
  $('faEdit').addEventListener('click',async e=>{if(e.target.id==='faX'){$('faEdit').innerHTML='';return}
    if(e.target.id==='faDel'){if(!twoStep(e.target,'確定刪除這件作品？'))return;
      try{const r=db.doc('fanart/'+$('faF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('faEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('faEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target);const d={id:e.target.dataset.id||newId('fa')};
    for(const x of FAF){if(x.type==='check')d[x.k]=F.has(x.k);else if(x.type==='number')d[x.k]=+F.get(x.k)||0;else d[x.k]=String(F.get(x.k)||'').trim()}
    d.img=String(F.get('img')||'');d.w=Math.round(+F.get('w')||0);d.h=Math.round(+F.get('h')||0);d.tags=d.tags.split(/[、，,#\s]+/).map(t=>t.trim()).filter(Boolean).slice(0,8);
    if(!d.ar){$('faMsg').textContent='請填作者署名';return}
    if(!d.img){$('faMsg').textContent='請上傳作品圖';return}
    if(!d.who){$('faMsg').textContent='請選畫的是誰（沒有畫到你們就選「沒有畫到我們」）';return}
    if(!d.aid){const same=Object.values(FANART).find(f=>f.id!==d.id&&f.aid&&f.ar===d.ar);if(same&&e.target.dataset.nw!==d.ar){e.target.dataset.nw=d.ar;$('faMsg').textContent=`已經有一位叫「${d.ar}」的作者。是同一位就在「這位作者」選他；確定是不同人，再按一次存檔`;return}d.aid=newId('ar')}
    if(d.al&&!/^https:\/\//.test(d.al)){$('faMsg').textContent='作者連結請用 https:// 開頭';return}
    const old=FANART[d.id],stale=old&&old.img===d.img&&old.ar&&old.ar!==d.ar;
    if(await save(db.doc('fanart/'+d.id),d,stale?'已存檔，但圖上的浮水印還是舊的作者名字，請重新上傳圖':d.ok?'作品已存檔，約 3 分鐘後會更新到網站':'已存檔；還沒勾作者同意，所以不會上網站'))$('faEdit').innerHTML=''})}
