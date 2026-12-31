/* fw-eatmap（2026-12-31）：私房藏寶庫的「美食地圖」。22 縣市排成格子地圖，篩類型、價位、推薦人。
   - 一樣東西在好幾個縣市都有，每個縣市都找得到；切回全台只列一次。「全台都有」的在每個縣市都算
   - 只有縣市（和有填的行政區）；沒有分店地址，所以不標店的位置
   - 小圖示跟甜點櫃同一張（ea_food.webp） */
{const {E}=FWK,at=document.getElementById('trroom'),T=window.FWtreasure,ALL=T?.list()||[];
  // 縣市：[名稱, 欄, 列]，照地圖上的相對位置排
  const M=[['連江縣',1,1],['金門縣',1,4],['澎湖縣',1,6],['基隆市',6,1],['台北市',5,1],['新北市',5,2],['桃園市',4,2],['新竹市',3,3],['新竹縣',4,3],['苗栗縣',3,4],['台中市',3,5],['彰化縣',2,6],['南投縣',4,6],['雲林縣',2,7],['嘉義市',3,8],['嘉義縣',2,8],['台南市',2,9],['高雄市',3,10],['屏東縣',4,11],['宜蘭縣',6,3],['花蓮縣',5,6],['台東縣',5,9]];
  if(at&&ALL.length){const KN={drink:'飲料',food:'美食',rest:'餐廳'},WN={l:'珞珞',n:'諾琳',b:'珞珞＆諾琳'};
    const cs=x=>String(x.city||'').replace(/臺/g,'台').split(/[、，,\s]+/).filter(Boolean),inC=(x,c)=>{const L=cs(x);return !c||L.includes(c)||L.includes('全台')};
    const F={c:'',k:'',lv:'',who:''},sec=document.createElement('section');sec.className='em-box';sec.setAttribute('aria-label','美食地圖');at.after(sec);
    const has=(k,v)=>ALL.some(x=>String(x[k]||'')===String(v)||k==='who'&&x.who==='b');
    const pick=(x,no)=>(no==='k'||!F.k||x.k===F.k)&&(!F.lv||+x.lv===+F.lv)&&(!F.who||x.who===F.who||x.who==='b');
    const sel=(k,n,o)=>`<label>${n}<select class="chip" data-em="${k}"><option value="">全部</option>${o.filter(([v])=>has(k,v)).map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label>`;
    sec.innerHTML=`<h3 class="rm-s">美食地圖</h3><div class="em-bar">${sel('k','類型',Object.entries(KN))}${sel('lv','價位',[[1,'$'],[2,'$$'],[3,'$$$']])}${sel('who','誰推薦',[['l','珞珞'],['n','諾琳']])}<button type="button" class="chip" data-emc="" aria-pressed="true">全台</button></div>
      <div class="em-g"><div class="em-map" role="group" aria-label="選一個縣市">${M.map(([c,x,y])=>`<button type="button" data-emc="${c}" style="grid-area:${y}/${x}"><b>${c.replace(/[縣市]$/,/嘉義|新竹/.test(c)?'$&':'')}</b><small></small></button>`).join('')}</div><div class="em-ls" aria-live="polite"></div></div>`;
    const ls=sec.querySelector('.em-ls');
    const draw=()=>{const P=ALL.filter(x=>pick(x)),L=P.filter(x=>inC(x,F.c));
      sec.querySelectorAll('[data-emc]').forEach(b=>{const c=b.dataset.emc;b.setAttribute('aria-pressed',c===F.c);if(!c)return;const n=P.filter(x=>inC(x,c)).length;b.classList.toggle('z',!n);b.querySelector('small').textContent=n||'';b.setAttribute('aria-label',`${c}，${n} 樣`)});
      ls.innerHTML=`<p class="em-n"><b>${F.c||'全台'}</b><span>${L.length} 樣推薦</span></p>${L.length?`<ul>${L.map(x=>`<li><button type="button" data-emo="${E(x.id)}"><i class="em-i ${x.k}" aria-hidden="true"></i><span><b data-noi18n>${E(x.n)}</b><small>${KN[x.k]}${x.s&&x.s!==x.n?`・<span data-noi18n>${E(x.s)}</span>`:''}${+x.lv?'・'+'$'.repeat(x.lv):''}</small><small>${E(cs(x).join('、')||'縣市還沒登記')}${x.who?`・${WN[x.who]}推薦`:''}</small></span></button></li>`).join('')}</ul>`:'<p class="em-0">這裡還沒有推薦，換個縣市或條件看看。</p>'}<p class="small">地圖只標到縣市，沒有登記分店地址。</p>`};
    sec.addEventListener('click',e=>{const b=e.target.closest('[data-emc]'),o=e.target.closest('[data-emo]');if(b){F.c=F.c===b.dataset.emc?'':b.dataset.emc;draw()}if(o)T.open(o.dataset.emo)});
    sec.addEventListener('change',e=>{const k=e.target.dataset.em;if(k){F[k]=e.target.value;draw()}});draw()}
  const C={'連江':'Lienchiang','金門':'Kinmen','澎湖':'Penghu','基隆':'Keelung','台北':'Taipei','新北':'New Taipei','桃園':'Taoyuan','新竹市':'Hsinchu City','新竹縣':'Hsinchu Co.','苗栗':'Miaoli','台中':'Taichung','彰化':'Changhua','南投':'Nantou','雲林':'Yunlin','嘉義市':'Chiayi City','嘉義縣':'Chiayi Co.','台南':'Tainan','高雄':'Kaohsiung','屏東':'Pingtung','宜蘭':'Yilan','花蓮':'Hualien','台東':'Taitung'};
  const cn=c=>C[c]||C[c.replace(/[縣市]$/,'')]||(c==='全台'?'All Taiwan':c),cl=s=>s.split('、').map(cn).join(', ');
  FWK.en({...C,...Object.fromEntries(M.map(([c])=>[c,cn(c)])),'美食地圖':'Food map','誰推薦':'Picked by','價位':'Price','全台':'All Taiwan','飲料':'Drinks','美食':'Food','餐廳':'Restaurants','選一個縣市':'Pick a city','這裡還沒有推薦，換個縣市或條件看看。':'Nothing here yet. Try another city or filter.','地圖只標到縣市，沒有登記分店地址。':'The map only shows cities. Branch addresses are not listed.','縣市還沒登記':'City not listed'},
    [[/^(\d+) 樣推薦$/,(m,a)=>`${a} pick${a==='1'?'':'s'}`],[/^(.+[縣市])，(\d+) 樣$/,(m,a,b)=>`${cn(a)}, ${b}`],[/^((?:[^、・]{2,3}[縣市]|全台)(?:、[^、・]{2,3}[縣市])*)・(.+)推薦$/,(m,a,w)=>`${cl(a)} · picked by ${({珞珞:'LuoLuo',諾琳:'Noreen'})[w]||'both'}`],[/^(飲料|美食|餐廳)・(\$*)$/,(m,a,b)=>`${({飲料:'Drink',美食:'Food',餐廳:'Restaurant'})[a]} · ${b}`]]);
}
