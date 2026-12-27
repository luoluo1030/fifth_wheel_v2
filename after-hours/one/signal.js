'use strict';
(() => {
 const brass=(key,txt,lit=false,blocked=false)=>`<button type="button" class="sg-key${lit?' sg-on':''}" data-sg="${key}" ${blocked?'disabled':''}>${txt}</button>`;
 const note=m=>`<div class="sg-note" role="status">${m}</div>`;
 const same=(a,b)=>a.join('|')===b.join('|');
 const pad=n=>String(n).padStart(2,'0');
 // All moves are saved, including a half-filled postmark or an unfinished sequence.
 function bind(root, state, save, draw, move) {
  let warning='';
  function show(id){
   root.innerHTML=draw(warning);
   const buttons=root.querySelectorAll('[data-sg]');
   for(const b of buttons){
    const key=b.dataset.sg;
    b.onclick=()=>{
     warning=move(key);
     if(warning===true)return;
     save();
     show(key);
    };
    if(key===id&&!b.disabled)b.focus({preventScroll:true});
   }
  }
  show(null)
 }
 const trains=[['E21',34,13,3],['W31',36,8,2],['W17',39,8,1],['W23',42,9,4],['E07',43,4,1],['W09',47,3,2],['E05',48,0,4]];
 const tracks=['一','二','三','四'];
 P[0]={
  title:'末班車的去向',
  clues:[
   ['停擺的站鐘','車站跳電，站鐘停在 23:52。清掃員指著西邊說，「我目送那班車往西開走，整整五分鐘後，月台就黑了。」'],
   ['轉轍紀錄','今晚 23:40 後實際發車的班次，先對調第一與第三月台，再對調第三與第四月台。候車牌只寫了原訂的月台。']
  ],
  hints:['站鐘停的是跳電時間。往前倒推五分鐘，找出清掃員看到的實際發車時刻。','只查西行班次。把表定時間加上誤點，找出 23:47 出發的車。對調月台要做兩次，第二次要用第一次的結果。','西行 W17 的 23:39 加八分鐘是 23:47。原訂第一月台先換到第三，再換到第四。選 W17、四，按「取出票根」。'],
  mount(root,d,save,win){
   bind(root,d,save,msg=>`
    <div class="sg-game sg-rail">
     <div class="sg-lead">選出清掃員目送的班次，再指定實際發車月台。</div>
     <div class="sg-sign">
      <div class="sg-row sg-label"><span>車次</span><span>方向</span><span>表定</span><span>誤點</span><span>原月台</span></div>
      ${trains.map(([id,time,delay,platform])=>`<button type="button" data-sg="${id}" class="sg-row" aria-pressed="${id===d.id}"><b>${id}</b><span>${id[0]==='W'?'西行':'東行'}</span><b>23:${time}</b><b class="sg-late">${delay?'+'+pad(delay)+' 分':'準點'}</b><span>${tracks[platform-1]}</span></button>`).join('')}
     </div>
     <div class="sg-actions sg-platform"><span>實際月台</span>${tracks.map((n,i)=>`<button type="button" data-sg="${i+1}" aria-pressed="${d.track===i+1}" aria-label="第${n}月台">${n}</button>`).join('')}</div>
     <div class="sg-actions">${note(msg||('查票　'+(d.id||'–––')+'　／　'+(tracks[d.track-1]||'–')+' 月台'))}${brass('print','取出票根',true,!(d.id&&d.track))}</div>
    </div>`,
    key=>{
     if(key==='print'){
      if(d.id==='W17'&&d.track===4){win();return true}
      if(d.id[0]!=='W')return '清掃員看見的是往西開的車。';
      return '沒有相符的票根。核對誤點和兩次轉轍。';
     }
     if(key.length===1)d.track=+key;else d.id=key
    })
  }
 };
 const ink={
  傘:'M3 17a13 13 0 0 1 26 0Q26 13 23 17Q19 13 16 17Q13 13 9 17Q6 13 3 17ZM16 4V2M16 17v10q0 6-5 1',
  鈴:'M4 24h24l-3-4v-6a9 9 0 0 0-18 0v6ZM16 3V2m-3 25q3 5 6 0M11 12l2-2',
  信:'M3 6h26v20H3ZM4 7l12 12L28 7M4 25l9-9m6 0 9 9',
  燈:'M7 10h18l-6-5h-6ZM9 10l2 15h10l2-15M8 27h16M13 5q0-6 6 0M16 14l-2 4 2 3 2-3Z',
  車:'M6 21V8Q6 4 12 4h8q6 0 6 4v13q0 3-4 3H10q-4 0-4-3ZM7 15h18M16 5v10M11 19h1m8 0h1M11 24l-4 5m14-5 4 5M4 9h2m20 0h2',
  竹:'M9 29l4-25m7 25-3-25M8 22l5 1m-3-11 5 1m2 4 5-1M11 18Q2 17 3 8q7 4 8 10ZM19 11q2-7 10-8-2 8-10 8ZM21 21l8-6q1 6-8 6Z',
  杯:'M4 8h19v9c0 12-19 12-19 0ZM23 10q12-1 4 7l-4 1M3 28h24M9 2l1 3m6-3 1 3',
  鐘:'M29 16a13 13 0 1 1-26 0 13 13 0 1 1 26 0ZM16 4v2m11 10h-2M16 26v2M5 16h2M16 10v6l5 3'
 };
 function glyph(s){return `<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="${ink[s]}"/></svg>`}
 const windows=['月','星','羽','葉'], places=[0,7,9,13], corners=['左上','右上','右下','左下'];
 const icons=Array.from('竹車燈信杯傘鐘鈴燈竹信車鐘杯傘燈');
 const dots=[3,1,1,2,3,3,1,2,3,2,1,2,2,3,1,1];
 function cell(n,q){for(let k=0;k<q;k++)n=(n%4)*4+3-Math.floor(n/4);return n}
 P[1]={
  title:'四窗郵戳',
  clues:[
   ['郵袋封條','蓋第一枚時，銅框的紅角在左下。每蓋一枚，數數剛蓋下的印面圓點。每一點，讓銅框順時針轉 90°，再蓋下一枚。'],
   ['郵差的口訣','月、星、羽、葉四扇窗各用一次。月亮先過，葉緊跟星，羽不殿後。翻到背面，小字寫著「窗口的名字會跟著銅框轉」。']
  ],
  hints:['「月」先蓋，「星、葉」必須連著，又不能把「羽」留到最後。先排出四個窗名。','順序是月、羽、星、葉。紅角在左下時先點月窗，得到鐘印，兩個圓點就順轉兩次。下一枚請找羽窗。','從紅角左下蓋「月」鐘，順轉 2 次至右上蓋「羽」傘，順轉 3 次至左上蓋「星」鈴，順轉 2 次至右下蓋「葉」燈。按「驗印拆信」。'],
  mount(root,d,save,win){
   d.q=d.q??0;d.p=d.p||[];
   bind(root,d,save,msg=>{
    const exposed=places.map(n=>cell(n,d.q));
    return `<div class="sg-game">
    <div class="sg-lead">轉銅框，點有字的窗蓋印。每扇窗只能用一次。</div>
    <div class="sg-desk"><div class="sg-map">
      <i class="sg-corner" style="transform:rotate(${d.q*90}deg)"></i>
      ${icons.map((s,n)=>{
       const i=exposed.indexOf(n);
       if(i<0)return '<i class="sg-hatch"></i>';
       return `<button type="button" class="sg-window" data-sg="w${i}" aria-label="${windows[i]}窗，${s}印，${dots[n]}點" ${d.p.some(p=>p.w===i)?'disabled':''}><b>${windows[i]}</b>${glyph(s)}<i>${'●'.repeat(dots[n])}</i></button>`
      }).join('')}
     </div>
     <div class="sg-docket">
      <div class="sg-actions sg-turn">${brass('prev','逆轉 90°',false,d.p.length===4)}<span>紅角${corners[d.q]}</span>${brass('next','順轉 90°',false,d.p.length===4)}</div>
      <div class="sg-stamps">${Array.from({length:4},(_,i)=>{
       const p=d.p[i];
       if(!p)return '<div class="sg-blank">'+(i+1)+'</div>';
       const n=cell(places[p.w],p.q);
       return `<div class="sg-imprint"><b>${windows[p.w]}窗</b>${glyph(icons[n])}<i>${'●'.repeat(dots[n])}</i></div>`
      }).join('')}</div>
      ${note(msg||(d.p.length===4?'四枚印都蓋好了。':d.p.length?'照上一枚的點數轉框，再蓋下一枚。':'先看郵袋封條，找紅角的起點。'))}
      <div class="sg-actions">${brass('undo','撤回一枚',false,!d.p.length)}${brass('open','驗印拆信',true,d.p.length!==4)}</div>
     </div>
    </div></div>`
   }, key=>{
    if(key==='open'){
     const [a,b,c,e]=d.p;
     if(a.q!==3)return '第一枚的紅角對錯了。撤回再對準封條。';
     if(!same([a.w,b.w,c.w,e.w],[0,2,1,3]))return '窗名順序不符。留意「羽不殿後」。';
     for(let k=1;k<4;k++){
      const prev=d.p[k-1],count=dots[cell(places[prev.w],prev.q)];
      if((prev.q+count)%4!==d.p[k].q)return '第 '+(k+1)+' 枚錯位。撤回到前一枚，再數它的圓點。'
     }
     win();return true
    }
    if(key==='undo'){if(d.p.length)d.q=d.p.pop().q;return}
    if(key[0]==='w'){
     const w=+key[1];
     if(d.p.some(p=>p.w===w)||d.p.length>=4)return;
     d.p.push({w,q:d.q});return
    }
    d.q=(d.q+(key==='next'?1:3))%4;
   })
  }
 };
 const rack=Array.from('火金水木月'),order=Array.from('木金月火水'),starts=[2,3,4,1,5];
 const head=(i,txt)=>`<div class="sg-lead"><span class="sg-count">${i} / 3</span> ${txt}</div>`;
 function clockFace(symbol,pos){
  const active=pos===0;
  return `<svg aria-hidden="true" class="sg-dial" viewBox="0 0 100 100">
   <g fill="none" stroke="#c89a56">
    <circle cx="50" cy="50" r="45" stroke-width="7" stroke-dasharray="8.84 6.87"/>
    <circle cx="50" cy="50" r="41" stroke-width="4" fill="${active?'#144a4b':'#1e2632'}"/>
    <circle cx="50" cy="50" r="36" stroke="#e4c480" stroke-width="1"/>
    ${[0,1,2,3,4,5].map(n=>`<circle cx="50" cy="20" r="${n?3:5}" transform="rotate(${n*60} 50 50)" fill="${n?'#dfba73':'#88f8d8'}" stroke="none"/>`).join('')}
   </g>
   ${pos==null?`<text x="50" y="62" font-size="34" text-anchor="middle" fill="#ffe2ac">${symbol}</text>`:
   `<path fill="${active?'#88f8d8':'#ffce91'}" stroke="#332822" d="M50 15L56 48L54 62H46L44 48Z" transform="rotate(${60*pos} 50 50)"/><circle cx="50" cy="50" r="5" fill="#d29b4c"/>`}
  </svg>`
 }
 function positions(turns){
  let a=[...starts];
  for(const i of turns){
   a[i]=(a[i]+1)%6;
   if(i<4)a[i+1]=(a[i+1]+5)%6;
  }
  return a
 }
 const stageOne=(d,msg)=>head(1,'依裝配圖從左到右放入五輪，點已放的輪可取回。')+`
  <div class="sg-lathe">
   <div class="sg-gearset">${rack.map(name=>`<button type="button" aria-label="放入${name}輪" data-sg="pick${name}" ${d.gears.includes(name)?'disabled':''}>${clockFace(name,null)}</button>`).join('')}</div>
   <div class="sg-gearset sg-sockets">${rack.map((_,i)=>`<button type="button" aria-label="${d.gears[i]?'取回'+d.gears[i]+'輪':'輪座'+(i+1)}" data-sg="pull${i}" ${d.gears[i]?'':'disabled'}>${d.gears[i]?clockFace(d.gears[i],null):'<span>'+(i+1)+'</span>'}</button>`).join('')}</div>
  </div>
  <div class="sg-actions">${note(msg||'空座由左向右補齊。')}${brass('check','裝入機芯',true,d.gears.length!==5)}</div>`;
 const stageTwo=(d,msg)=>{
  const pos=positions(d.turns),left=13-d.turns.length;
  return head(2,'點輪順轉一格，讓所有長針同時朝上。')+`
   <div class="sg-lathe">
    <div class="sg-gearset">${pos.map((v,i)=>`<button type="button" aria-label="${order[i]}輪，順轉${(6-v)%6}格可朝上" data-sg="spin${i}" ${!left?'disabled':''}>
     ${clockFace(order[i],v)}<b>${order[i]}輪</b></button>`).join('')}</div>
    <div class="sg-spring">發條 ${left} / 13 <span>${Array.from({length:13},(_,i)=>'<i class="'+(i<left?'full':'')+'"></i>').join('')}</span></div>
   </div>
   ${note(msg||(left?'注意右側緊鄰的齒輪會倒轉一格。':'發條用盡。檢查各輪方向，再試著上鎖。'))}
   <div class="sg-actions">${brass('undo','退一格',false,!d.turns.length)}${brass('rewind','重上發條',false,!d.turns.length)}${brass('check','扣上鎖銷',true)}</div>`
 };
 const stageThree=(d,msg)=>head(3,'依票根在放映盤上依序打四個孔。')+`
  <div class="sg-desk">
   <div class="sg-drum">
    <div class="sg-plate"><span>伍輪站　西行</span><b>W17</b><span>第四月台</span></div>
    ${Array.from({length:13},(_,i)=>{
     const a=i*Math.PI*2/13,n=i+1,j=d.marks.indexOf(n);
     return `<button type="button" data-sg="hole${n}" aria-label="第${n}齒" ${j!==-1||d.marks.length===4?'disabled':''} class="${j!==-1?'sg-punched':''}" style="left:${50+41.2*Math.sin(a)}%;top:${50-41.2*Math.cos(a)}%">${n}</button>`
    }).join('')}
   </div>
   <div class="sg-docket">
    <div class="sg-rule">沿齒圈從一數到車次數字，超過十三就繞回一。<br>西行逆時針，東行順時針。每次走的格數等於月台號。先移動，再打孔。</div>
    <div class="sg-seq">${[0,1,2,3].map(i=>'<b>'+(d.marks[i]||'–')+'</b>').join('')}</div>
    ${msg?note(msg):''}
    <div class="sg-actions">${brass('undo','撤回一孔',false,!d.marks.length)}${brass('check','啟動放映',true,d.marks.length!==4)}</div>
   </div>
  </div>`;
 P[11]={
  title:'十三齒星鐘',
  clues:[
   ['館長的裝配圖','五輪排成一列，月在正中。火緊挨水的左邊，金在木的右邊。水輪不能碰到月輪。'],
   ['放映機發條','每輪有六格。順轉一格，只會帶動右邊緊鄰的一輪倒退一格。五根針須一同朝上，整盒發條剛好轉十三次。放映盤只能用那晚的西行車票打孔。']
  ],
  hints:[
   '火水必須並排。試著把這對輪放在月輪左邊，水是不是會碰到月？',
   '依序裝木、金、月、火、水。先處理最左端的木輪，右邊的動作不會再改變它。每轉完一輪，就重看下一輪的指針。',
   '發條階段按「重上發條」回到初始，再點木 4 次、金 1 次、月 3 次、火 2 次、水 3 次。扣上鎖銷。放映盤上 17 繞過 13 會停在第 4 齒。',
   '放映盤以 4 為起點，逆時針退 4 格，經過 3、2、1，第一孔落在 13。依序點 13、9、5、1，再啟動放映。'
  ],
  mount(root,d,save,win){
   d.stage=d.stage||1;d.gears=d.gears||[];d.turns=d.turns||[];d.marks=d.marks||[];
   bind(root,d,save,msg=>'<div class="sg-game">'+[null,stageOne,stageTwo,stageThree][d.stage](d,msg)+'</div>',key=>{
    if(d.stage===1){
     if(key==='check'){
      if(!same(d.gears,order))return '輪齒相撞。確認火水的左右關係，以及月輪的鄰座。';
      d.stage=2;return
     }
     if(key.startsWith('pull'))d.gears.splice(+key.slice(4),1);
     if(key.startsWith('pick')&&!d.gears.includes(key.slice(4)))d.gears.push(key.slice(4));
    }else if(d.stage===2){
     if(key==='check'){
      if(d.turns.length!==13||positions(d.turns).some(x=>x))return '鎖銷還沒對準。可以退一格，或重上發條。';
      d.stage=3;return
     }
     if(key==='undo')d.turns.pop();
     if(key==='rewind')d.turns=[];
     if(key.startsWith('spin')&&d.turns.length<13)d.turns.push(+key.slice(4));
    }else{
     if(key==='check'){
      if(!same(d.marks,[13,9,5,1]))return '底片卡住了。起點不打孔，先走，再打孔。';
      win();return true
     }
     if(key==='undo')d.marks.pop();
     if(key.startsWith('hole')&&d.marks.length<4&&!d.marks.includes(+key.slice(4)))d.marks.push(+key.slice(4));
    }
   })
  }
 };
})();
