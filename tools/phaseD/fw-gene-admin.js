/* 🧪 基因彩蛋（2026-12-24）：資料在 gene 集合，博物館 2F 實驗室的鍊金台（興趣基因圖譜）用
   build_admin_gh.py 把這段放進後台主程式（跟館長想入手同一層），所以可以直接用 db、save、esc、toast、twoStep、newId。
   a、b 兩個元素（順序照 GNE）t 標題 x 內容 who 誰寫的（可空）order pub。
   GNE 要跟 tools/phase6/gen_gene.py 的 ELS、資料 repo export_public.py 的 GENE_K 同一份。 */
let GENES={};
const GNE=[['game','🎮 遊戲'],['card','🃏 卡牌'],['vinyl','💿 黑膠'],['gear','🎙 裝備'],['wear','👗 穿搭'],['song','🎤 歌回'],['pet','🐾 小夥伴'],['kuso','💩 糞作'],['toy','🧸 公仔'],['book','📚 書'],['film','🎬 影視']];
const GNN=Object.fromEntries(GNE),GNI=Object.fromEntries(GNE.map(([k],i)=>[k,i])),GNW=[['','不署名'],['l','珞珞'],['n','諾琳']];
const gnName=k=>GNN[k]||'？',gnKey=(a,b)=>GNI[a]<=GNI[b]?a+'+'+b:b+'+'+a;
function renderGenes(){const A=Object.values(GENES).sort((a,b)=>(+a.order||0)-(+b.order||0)||String(a.t).localeCompare(String(b.t)));
  $('gnList').innerHTML=A.length?`<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:10px">${A.map(t=>`<button class="card" type="button" data-gn="${esc(t.id)}" style="text-align:left;cursor:pointer;font:inherit;color:inherit;display:grid;gap:4px;align-content:start"><span class="note" style="margin:0">${gnName(t.a)} ＋ ${gnName(t.b)}${t.pub===true?'':'・不公開'}</span><b>${esc(t.t||'未命名')}</b><span style="white-space:pre-line;font-size:14px">${esc(t.x||'')}</span></button>`).join('')}</div>`
    :'<p class="note">還沒有彩蛋，按「＋ 新增彩蛋」開始。</p>';
  const has=new Set(A.map(t=>gnKey(t.a,t.b))),E=[];GNE.forEach(([a],i)=>GNE.slice(i+1).forEach(([b])=>{if(!has.has(a+'+'+b))E.push([a,b])}));
  $('gnGap').innerHTML=E.length?`<details style="margin:0 0 14px"><summary style="cursor:pointer;font-weight:700">還沒有彩蛋的組合（${E.length} 種）</summary><p class="note">點一下就用那個組合新增。沒有彩蛋的組合，博物館會先找資料裡的自動配對，再沒有就冒煙。</p><div style="display:flex;flex-wrap:wrap;gap:6px">${E.map(([a,b])=>`<button class="btn" type="button" data-gnew="${a}+${b}">${gnName(a)} ＋ ${gnName(b)}</button>`).join('')}</div></details>`:''}
function geneForm(t){t={id:'',a:'game',b:'pet',pub:true,who:'',order:Object.values(GENES).reduce((m,x)=>Math.max(m,+x.order||0),0)+1,...t};
  const sel=(k,lab,L)=>`<label><span>${lab}</span><select name="${k}">${L.map(([v,n])=>`<option value="${v}"${(t[k]||'')===v?' selected':''}>${n}</option>`).join('')}</select></label>`;
  $('gnEdit').innerHTML=`<form class="card" id="gnF" data-id="${esc(t.id)}" style="margin-bottom:14px"><h3 style="margin:0 0 10px">${t.id?'編輯':'新增'}彩蛋</h3>
    <div class="grid2" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px">${sel('a','元素一',GNE)}${sel('b','元素二',GNE)}
      <label><span>標題</span><input name="t" maxlength="30" placeholder="合成出來的東西叫什麼" value="${esc(t.t||'')}"></label>${sel('who','誰寫的',GNW)}
      <label><span>排序（數字小的先出現）</span><input name="order" type="number" value="${esc(t.order??'')}"></label>
      <label class="full" style="grid-column:1/-1"><span>內容（300 字內，可以換行）</span><textarea name="x" maxlength="300" placeholder="訪客合成後會看到的小故事或吐槽">${esc(t.x||'')}</textarea></label>
      <label class="ck" style="display:flex;align-items:center;gap:8px"><input type="checkbox" style="width:22px;height:22px;flex:none;margin:0" name="pub"${t.pub===true?' checked':''}> 公開到博物館</label></div>
    <p class="note" id="gnMsg" role="status"></p><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn p" type="submit">存檔</button><button class="btn" type="button" id="gnX">取消</button>${t.id?'<button class="btn" type="button" id="gnDel">刪除</button>':''}</div></form>`;
  $('gnF').scrollIntoView({block:'start',behavior:'smooth'})}
function startGenes(){if(!$('gnList'))return;db.collection('gene').onSnapshot(s=>{GENES={};s.docs.forEach(d=>GENES[d.id]=d.data());renderGenes()},err);
  $('gnNew').addEventListener('click',()=>geneForm());
  $('gnList').addEventListener('click',e=>{const b=e.target.closest('[data-gn]');if(b)geneForm(GENES[b.dataset.gn])});
  $('gnGap').addEventListener('click',e=>{const b=e.target.closest('[data-gnew]');if(b){const [a,c]=b.dataset.gnew.split('+');geneForm({a,b:c})}});
  const msg=t=>{const m=$('gnMsg');if(m)m.textContent=t};
  $('gnEdit').addEventListener('click',async e=>{if(e.target.id==='gnX'){$('gnEdit').innerHTML='';return}
    if(e.target.id==='gnDel'){if(!twoStep(e.target,'確定刪除？'))return;
      try{const r=db.doc('gene/'+$('gnF').dataset.id);await FW.tm?.snap(r,'刪除');await r.delete();$('gnEdit').innerHTML='';toast('已刪除')}catch(x){toast('刪除失敗')}}});
  $('gnEdit').addEventListener('submit',async e=>{e.preventDefault();const F=new FormData(e.target),v=k=>String(F.get(k)||'').trim();
    let a=v('a'),b=v('b');if(a===b){msg('兩個元素要選不一樣的');return}if(GNI[a]>GNI[b])[a,b]=[b,a];
    const d={id:e.target.dataset.id||newId('ge'),a,b,t:v('t'),x:v('x'),who:v('who'),order:+F.get('order')||0,pub:F.has('pub')};
    if(!d.t||!d.x){msg('請填標題和內容');return}
    if(await save(db.doc('gene/'+d.id),d,'已存檔，約 5 分鐘後會更新到博物館'))$('gnEdit').innerHTML=''})}
