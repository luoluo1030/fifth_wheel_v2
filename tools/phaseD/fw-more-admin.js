/* 補充內容（2026-12-31，外部精修第二批）：網站上「填了才會出現」的欄位，各表單共用這一套。
   films.mo／gear.mo：珞珞和諾琳各寫各的（{l:{…},n:{…}}）；songs.nt：練歌筆記（on 勾了才公開）；hl.md 情緒標籤、hl.d 直播日期；
   eats.vis 到訪紀錄、pets.grow 尺寸、pets.fst 第一次：一列一筆。存檔時 moRead(表單) 回傳要併進文件的欄位，空的不存。 */
const MO5=[['','不填'],...[5,4.5,4,3.5,3,2.5,2,1.5,1,.5].map(r=>[String(r),`${r}／5`])];
const MOOD=['珞珞崩潰','諾琳爆笑','CC 語出驚人','大梅神操作','全員失控','意外感動','經典失誤','聊天室搞事'];
const MOD={
  films:{key:'mo',per:1,t:'兩個人的心得（只寫一個人也可以，另一欄會顯示「還沒寫」）',f:[{k:'rate',l:'個人評分',o:MO5},{k:'ch',l:'最喜歡的角色',m:60},{k:'re',l:'願意重看嗎',o:[['','不填'],['yes','願意'],['mood','看心情'],['no','一次就夠']]},{k:'x',l:'心得',a:800},{k:'spo',l:'心得有雷（網站先摺起來）',c:1}]},
  gear:{key:'mo',per:1,t:'使用心得（兩人各寫各的，填一欄就會顯示一欄）',f:[{k:'why',l:'入手理由',m:120},{k:'like',l:'最喜歡的地方',m:120},{k:'pain',l:'使用困擾',m:120},{k:'re',l:'會不會回購',o:[['','不填'],['yes','會'],['maybe','看價錢'],['no','不會']]},{k:'next',l:'下一步想升級',m:120}]},
  songs:{key:'nt',t:'練歌筆記（勾「公開」才會出現在網站，沒勾就是草稿）',f:[{k:'lv',l:'練習難度',o:[['','不填'],...[1,2,3,4,5].map(n=>[String(n),`${n}／5`])]},{k:'like',l:'最喜歡的段落',m:120},{k:'hard',l:'演唱難點',m:120},{k:'re',l:'重唱意願',o:[['','不填'],['yes','想再唱'],['mood','看心情'],['no','先放著']]},{k:'next',l:'下次想挑戰',m:120},{k:'on',l:'公開練歌筆記',c:1}]},
  hl:{flat:1,t:'名場面標籤（可以選好幾個；網站可以照情緒找影片）',f:[{k:'md',l:'情緒',g:MOOD},{k:'d',l:'直播日期（會連到那一場的節目單）',d:1},{k:'gm',l:'當天遊戲',m:80},{k:'bg',l:'背景：大家為什麼突然笑了',a:400},{k:'af',l:'後續發展',a:400},{k:'fu',l:'完整回放連結（可以帶時間，例如 ?t=1h2m3s）',m:300,p:'https://'},{k:'fgone',l:'完整回放已經下架（網站會拿掉連結，背景和後續留著）',c:1}]},
  songmood:{flat:1,t:'心情點唱機（網站會依心情挑歌，一首可以勾好幾個）',f:[{k:'jm',l:'心情',g:[['heal','今天想被療癒'],['sad','失戀了'],['up','需要一點精神'],['night','適合深夜']]}]},
  lexi:{flat:1,t:'詞條內容',f:[{k:'w',l:'原本的說法（必填）',m:60},{k:'al',l:'別稱或錯字（用「、」分開，都搜尋得到）',m:200},{k:'d',l:'意思',a:400},{k:'who',l:'誰說的',g:['珞珞','諾琳','CC','大梅','聊天室']},{k:'fd',l:'最早找到的日期',d:1},{k:'fs',l:'確定這就是第一次出現（沒勾會寫「目前最早找到的紀錄」）',c:1},{k:'ctx',l:'什麼時候用',a:300},{k:'dv',l:'衍生版本',a:300},{k:'u',l:'原始影片連結',m:300,p:'https://'}]},
  quip:{key:'qp',t:'成員一句短評（本人說過或確認過的才填，填幾位就顯示幾位）',f:[['l','珞珞'],['n','諾琳'],['c','CC'],['d','大梅']].map(([k,l])=>({k,l,m:80}))},
  vic:{key:'vic',t:'受害者名單（沒有紀錄的留空，網站就不寫）',f:[{k:'rec',l:'推薦人',m:40},{k:'rok',l:'推薦人同意公開名字（沒勾就顯示「匿名」）',c:1},{k:'who',l:'參與的成員',g:['珞珞','諾琳','CC','大梅']},{k:'out',l:'最先退出',m:40},{k:'last',l:'堅持到最後',m:40},{k:'hr',l:'撐了多久',m:30,p:'例如：2 小時 15 分'},{k:'re',l:'再挑戰意願',o:[['','不填'],['yes','願意'],['mood','看心情'],['no','不要再來了']]}]},
  eats:{rows:[{key:'vis',t:'到訪紀錄（一列是去一次；同一次點兩樣餐寫在同一列）',f:[{k:'d',l:'日期',d:1,q:1},{k:'o',l:'點了什麼',m:80,p:'例如：芋頭鮮奶、鹽酥雞'},{k:'x',l:'心得',m:200},{k:'lim',l:'季節限定',c:1}]}]},
  pets:{rows:[{key:'grow',t:'成長紀錄（體重或體長填一個就可以）',f:[{k:'d',l:'量測日期',d:1,q:1},{k:'w',l:'體重',n:1},{k:'wu',l:'體重單位',o:[['g','公克'],['kg','公斤']]},{k:'l',l:'體長（公分）',n:1}]},{key:'fst',t:'第一次（例如第一次脫皮、第一次上直播）',f:[{k:'d',l:'日期',d:1,q:1},{k:'t',l:'發生什麼事',m:120,q:1}]}]}};
const moIn=(f,v,at)=>{const A=`data-mf="${f.k}" data-nodraft ${at||''}`;
  if(f.g)return`<div class="full" style="display:flex;flex-wrap:wrap;gap:6px 14px" role="group" aria-label="${f.l}">${f.g.map(y=>{const[x,n]=Array.isArray(y)?y:[y,y];return`<label class="chk"><input type="checkbox" data-mg="${f.k}" value="${esc(x)}"${(Array.isArray(v)?v:[]).includes(x)?' checked':''}> ${esc(n)}</label>`}).join('')}</div>`;
  if(f.c)return`<label class="chk"><input type="checkbox" ${A}${v===true?' checked':''}> ${f.l}</label>`;
  if(f.o)return`<label>${f.l}<select ${A}>${f.o.map(([k,n])=>`<option value="${k}"${String(v??'')===k?' selected':''}>${n}</option>`).join('')}</select></label>`;
  if(f.a)return`<label class="full" style="grid-column:1/-1">${f.l}<textarea ${A} maxlength="${f.a}" rows="3">${esc(v??'')}</textarea></label>`;
  return`<label>${f.l}<input ${A} type="${f.d?'date':f.n?'number':'text'}"${f.n?' min="0" step="any"':''}${f.m?` maxlength="${f.m}"`:''} placeholder="${esc(f.p||'')}" value="${esc(v??'')}"></label>`};
const moGrid='display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:10px;align-items:end';
const moRow=(R,o)=>`<div data-mrow style="${moGrid};padding:10px;margin:0 0 8px;border:2px solid var(--line);border-radius:8px">${R.f.map(f=>moIn(f,o[f.k])).join('')}<button class="btn" type="button" data-mdel>刪掉這列</button></div>`;
const moHtml=(c,r)=>{const M=MOD[c];r=r||{};if(!M)return'';const box=(t,h,at)=>`<fieldset class="full" ${at} style="grid-column:1/-1;min-width:0;margin:10px 0 0;padding:12px;border:2px dashed var(--line);border-radius:10px"><legend>${t}</legend>${h}</fieldset>`;
  if(M.rows)return M.rows.map(R=>box(R.t,`<div data-mrows>${(Array.isArray(r[R.key])?r[R.key]:[]).map(o=>moRow(R,o||{})).join('')}</div><button class="btn" type="button" data-madd="${c}|${R.key}">＋ 加一列</button>`,`data-mo="${c}|${R.key}"`)).join('');
  const v=M.flat?r:r[M.key]||{};
  return box(M.t,M.per?`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px">${[['l','珞珞'],['n','諾琳']].map(([p,n])=>`<div data-mp="${p}"><b>${n}</b><div style="${moGrid};margin-top:6px">${M.f.map(f=>moIn(f,(v[p]||{})[f.k])).join('')}</div></div>`).join('')}</div>`:`<div style="${moGrid}">${M.f.map(f=>moIn(f,v[f.k])).join('')}</div>`,`data-mo="${c}|"`)};
const moGet=(el,F)=>{const o={};for(const f of F){if(f.g){const L=[...el.querySelectorAll(`[data-mg="${f.k}"]:checked`)].map(x=>x.value);if(L.length)o[f.k]=L;continue}
  const x=el.querySelector(`[data-mf="${f.k}"]`);if(!x)continue;if(f.c){if(x.checked)o[f.k]=true;continue}const v=x.value.trim();if(!v)continue;if(f.n){if(+v>0)o[f.k]=+v}else o[f.k]=v}return o};
/* 回傳要併進文件的欄位；整組都空的回傳 undefined（存檔時不會留下空欄位）。每一列沒填必填（日期、事情）的不存，並提醒 */
function moRead(form){const o={};let miss=0;form.querySelectorAll('[data-mo]').forEach(b=>{const[c,k]=b.dataset.mo.split('|'),M=MOD[c];
    if(k){const R=M.rows.find(r=>r.key===k);const L=[...b.querySelectorAll('[data-mrow]')].map(r=>moGet(r,R.f)).filter(x=>{const n=Object.keys(x).filter(y=>y!=='wu').length;if(!n)return false;const ok=R.f.every(f=>!f.q||x[f.k])&&(k!=='grow'||x.w||x.l);if(!ok)miss++;return ok}).map(x=>{if(!x.w)delete x.wu;return x}).sort((a,z)=>z.d.localeCompare(a.d)).slice(0,100);o[k]=L.length?L:undefined}
    else if(M.flat){const v=moGet(b,M.f);for(const f of M.f)o[f.k]=v[f.k]}
    else if(M.per){const v={};b.querySelectorAll('[data-mp]').forEach(p=>{const x=moGet(p,M.f);if(x.spo&&!x.x)delete x.spo;if(Object.keys(x).length)v[p.dataset.mp]=x});o[M.key]=Object.keys(v).length?v:undefined}
    else{const v=moGet(b,M.f);o[M.key]=Object.keys(v).some(x=>x!=='on')?v:undefined}});
  if(miss)toast(`有 ${miss} 列沒填日期或內容，那幾列沒有存`);return o}
const moClean=d=>{for(const k in d)if(d[k]===undefined)delete d[k];return d};
document.addEventListener('click',e=>{const a=e.target.closest('[data-madd]'),x=e.target.closest('[data-mdel]');
  if(a){const[c,k]=a.dataset.madd.split('|'),b=a.closest('[data-mo]').querySelector('[data-mrows]');b.insertAdjacentHTML('afterbegin',moRow(MOD[c].rows.find(r=>r.key===k),{d:todayTpe()}));b.querySelector('input:not([type=date])')?.focus()}
  else if(x)x.closest('[data-mrow]').remove()});
