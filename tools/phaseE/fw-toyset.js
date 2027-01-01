/* fw-toyset：微奢收藏櫃「整套收藏完成度」（2027-01-02，精修 R06-17）
   - 一層一個系列（fw-toys.js 的 data-ser），名牌下面寫「3／6 款、共 4 件、完成度 50%」，還沒收到的用剪影站在同一層最後面
   - 總款數：後台展品的「這個系列全部幾款」（tot）優先；沒填就看下面 SETS（查得到出處的才列）。都沒有就只寫幾款幾件，不算百分比
   - 同名的算同一款，重複入手（qty）只加件數；款名查得到的寫出名字，查不到的寫「還沒收到」；隱藏款還沒有的一律是問號，不爆雷
   - 篩選收藏人時不算完成度（那不是整套）。?tsdemo=1 搭配 ?tdemo=1 給示範系列一個總款數（自動測試用） */
{const T=window.FWtoys,body=document.getElementById('tsbody'),{E,q}=FWK;
  /* 出處（2027-01-02 查）：toy-people.com ?p=31188（全套一共五款）、?p=32145（全套一共五種，含款名）、?p=32468（第 4 彈六款動物，含款名）、?p=28414（第 3 彈六種）、?p=40247（第 5 彈六款）。
     d：[款名, 剪影, 認得出這一款的字] */
  const SETS=[
    {m:/^アフター5の動物たち 2軒目/,n:5},
    {m:/^動物会社員の1日/,n:5,d:[['8 點的金吉拉','🐈','金吉拉|チンチラ'],['11 點的兔子','🐇','兔|ウサ'],['11 點的烏龜','🐢','龜|カメ'],['17 點的馬來熊','🐻','熊|グマ'],['23 點的吉娃娃','🐕','吉娃娃|チワワ']]},
    {m:/^ZooZooZoo 第 3 彈/,n:6,d:[['拳師狗','🐕','拳師|ボクサー'],['刺蝟','🦔','刺蝟|ハリネズミ'],['貓','🐈','貓|ネコ'],['紅毛猩猩','🦧','猩猩|オランウータン'],['棕熊','🐻','棕熊|ヒグマ'],['大象','🐘','象|ゾウ']]},
    {m:/^ZooZooZoo 第 5 彈/,n:6,d:[['狗','🐕','狗|犬|イヌ'],['獼猴','🐒','猴|サル'],['貓','🐈','貓(?!熊)|ネコ'],['熊貓','🐼','熊貓|貓熊|パンダ'],['無尾熊','🐨','無尾熊|コアラ'],['樹懶','🦥','樹懶|ナマケモノ']]},
    {m:/^ZooZooZoo 第 4 彈/,n:6,d:[['貓','🐈','貓|ネコ'],['兔子','🐇','兔|ウサギ'],['柴犬','🐕','柴犬|シバ'],['袋鼠','🦘','袋鼠|カンガルー'],['老虎','🐅','老虎|トラ'],['犀牛','🦏','犀牛|サイ']]}];
  if(q.get('tsdemo')==='1')SETS.push({m:/^森林小動物$/,n:6,h:2},{m:/^迷你食物$/,n:3});
  if(T&&body){
    const ALL=T.list(),key=t=>String(t.n).replace(/\s*[（(][^（）()]*[）)]/g,'').trim(),int=v=>Number.isInteger(v)&&v>0?v:0;
    const stat=ser=>{const L=ALL.filter(t=>(t.ser||'')===ser),kinds=new Set(L.map(key)),S=SETS.find(s=>s.m.test(ser)),n=Math.max(0,...L.map(t=>int(t.tot)))||S?.n||0,
        h=Math.max(0,...L.map(t=>int(t.hid)))||S?.h||0,pcs=L.reduce((a,t)=>a+(int(t.qty)||1),0),own=kinds.size,secs=new Set(L.filter(t=>t.sec).map(key)).size;
      if(!n||own>n)return{own,pcs,n:0,miss:[]};   // 比總款數還多，代表總款數填錯了，寧可不算
      const left=n-own,hm=Math.min(left,Math.max(0,h-secs)),named=(S?.n===n&&S.d||[]).filter(d=>!L.some(t=>new RegExp(d[2]).test(t.n)));
      const miss=[];for(let i=0;i<left-hm;i++)miss.push(named.length===left?{n:named[i][0],e:named[i][1]}:{n:'還沒收到',e:L[0].k==='gacha'?'🥚':'🎁'});for(let i=0;i<hm;i++)miss.push({n:'隱藏款',h:1});
      return{own,pcs,n,miss}};
    const paint=()=>{const who=document.querySelector('#toys [data-tf="who"][aria-pressed="true"]')?.dataset.v;
      body.querySelectorAll('.ts-shelf[data-ser]:not([data-set])').forEach(s=>{s.dataset.set='1';const ser=s.dataset.ser;if(!ser||who)return;const x=stat(ser),h=s.querySelector('h4'),pc=Math.round(x.own/x.n*100);
        if(!x.n){if(x.pcs>x.own)h.insertAdjacentHTML('beforeend',`<small class="ts-set">${x.own} 款、共 ${x.pcs} 件</small>`);return}
        const c=h.lastElementChild;if(/^\d+ 件$/.test(c?.textContent||''))c.remove(); // 下面那行已經有「共幾件」
        h.insertAdjacentHTML('beforeend',`<small class="ts-set${x.own===x.n?' full':''}"><span>${x.own}／${x.n} 款、共 ${x.pcs} 件、完成度 ${pc}%</span><i aria-hidden="true"><u style="width:${pc}%"></u></i></small>`);
        if(!x.miss.length)return;s.classList.remove('one');
        s.querySelector('.ts-row').insertAdjacentHTML('beforeend',x.miss.map(m=>`<span class="ts-it ts-gh${m.h?' q':''}" role="img" aria-label="${m.h?'還沒收到的隱藏款':m.n==='還沒收到'?'還沒收到的一款':'還沒收到：'+E(m.n)}"><span class="ts-ph"><span class="ts-ic" aria-hidden="true">${m.h?'？':m.e}</span></span><span class="ts-pd" aria-hidden="true"></span><span class="ts-pl" aria-hidden="true">${E(m.n)}</span></span>`).join(''));
        s.querySelector('.ts-row').dispatchEvent(new Event('scroll'))});
      // 單件系列原本兩個並排；旁邊的變成整排之後，落單的那個也改成整排，才不會空半邊
      if(body.querySelector('.ts-gh'))for(const e of body.querySelectorAll('.ts-shelf.one'))if(!e.previousElementSibling?.matches('.one')&&!e.nextElementSibling?.matches('.one'))e.classList.remove('one')};
    paint();new MutationObserver(paint).observe(body,{childList:true});
    window.FWtoyset={stat};
  }
  FWK.en({'還沒收到':'Not yet','還沒收到的一款':'One we do not have yet','還沒收到的隱藏款':'A secret figure we do not have yet','隱藏款':'Secret','8 點的金吉拉':"8 o'clock Chinchilla cat",'11 點的兔子':"11 o'clock rabbit",'11 點的烏龜':"11 o'clock turtle",'17 點的馬來熊':"5 pm sun bear",'23 點的吉娃娃':'11 pm Chihuahua','兔子':'Rabbit','袋鼠':'Kangaroo','老虎':'Tiger','犀牛':'Rhino','拳師狗':'Boxer dog','刺蝟':'Hedgehog','紅毛猩猩':'Orangutan','棕熊':'Brown bear','大象':'Elephant','獼猴':'Macaque','熊貓':'Panda','無尾熊':'Koala','樹懶':'Sloth'},
    [[/^(\d+)／(\d+) 款、共 (\d+) 件、完成度 (\d+)%$/,'$1 of $2 designs, $3 pieces, $4% complete'],[/^(\d+) 款、共 (\d+) 件$/,'$1 designs, $2 pieces']]);
}
