// 零號月台・四件館藏。玩家移動的每一個零件都能在關閉後恢復。
(()=>{
 'use strict';
 const circles='①②③④⑤⑥⑦⑧';
 const range=n=>Array.from({length:n},(_,i)=>i);
 const button=(key,txt,label,cl='',active=false,off=false)=>
  `<button type="button" class="${cl}" data-vc="${key}" aria-label="${label}"${active?' aria-pressed="true"':''}${off?' disabled':''}>${txt}</button>`;
 function setup(root,d,save,view,handle){
  function paint(msg='',focus=''){
   root.innerHTML='<div class="vc-box">'+view()+'<div class="vc-msg" role="status">'+msg+'</div></div>';
   if(focus)root.querySelector('[data-vc="'+focus+'"]')?.focus({preventScroll:true});
  }
  root.onclick=e=>{
   const b=e.target.closest('[data-vc]');
   if(!b||b.disabled)return;
   const key=b.dataset.vc;
   const response=handle(key);
   if(response===true)return;
   save();
   paint(response||'',e.detail===0?key:'')
  };
  paint()
 }
 function controls(check,undo='',none=false){
  return '<div class="vc-ops">'+(undo?button('undo',undo,undo,'vc-undo',false,none):'')+
    button('check',check,check,'vc-submit')+'</div>';
 }
 const names=['月','花','雪','雲','日','星'];
 const shapes=[
  '<path d="M18 2C11 15 21 22 29 19A14 14 0 1 1 18 2Z" fill="currentColor"/>',
  '<g fill="currentColor">'+range(5).map(n=>`<ellipse cx="16" cy="8" rx="5" ry="6" transform="rotate(${n*72} 16 16)"/>`).join('')+'<circle cx="16" cy="16" r="3"/></g>',
  '<g stroke="currentColor" stroke-width="2.2" fill="none">'+range(6).map(n=>`<path d="M16 16V2M11 5L16 10L21 5" transform="rotate(${n*60} 16 16)"/>`).join('')+'</g>',
  '<path d="M8 25C-1 25 0 13 8 14C9 3 24 4 24 14C33 12 33 25 24 25Z" fill="currentColor"/>',
  '<circle cx="16" cy="16" r="7" fill="currentColor"/><g stroke="currentColor" stroke-width="3">'+range(8).map(n=>`<path d="M16 2V6" transform="rotate(${n*45} 16 16)"/>`).join('')+'</g>',
  '<path d="M16 1L21 10L31 12L24 19L25 30L16 25L7 30L8 19L1 12L11 10Z" fill="currentColor"/>'
 ];
 const em=i=>'<span class="vc-em vc-h'+i+'"><svg viewBox="0 0 32 32" aria-hidden="true">'+shapes[i]+'</svg>'+names[i]+'</span>';
 const history=[[1,4,3,5],[4,3,2,0],[4,0,2,3],[3,4,5,1],[4,2,0,5]],target=[5,1,3,0];
 function match(arr,test){
  const same=arr.filter((x,i)=>x===test[i]).length;
  return [same,arr.filter(x=>test.includes(x)).length-same]
 }
 const results=history.map(r=>match(r,target));
 const grade=(a,b)=>`<span class="vc-grade" aria-label="正位${a}，錯位${b}"><b>${'★'.repeat(a)}</b>${'☆'.repeat(b)}</span>`;
 P[6]={
  title:'雙星試機簿',
  clues:[
   ['試機員的口訣','實心星是卡對、槽位也對。空心星是卡對、槽位錯。星星只記數量，從來不對齊卡槽。'],
   ['卡槽背貼','六款卡匣各一片，選四片插滿。五次試機用的都是同一組通關設定。鉛筆寫著「先找出哪兩片沒用」。']
  ],
  hints:[
   '第二次試機有兩片卡對，所以沒放進去的花和星必定都需要。比對第一次和第五次的星數。',
   '第一次告訴你日、雲只取一片。第二次與第五次的星數一樣，差別只在雲換成了星。既然星一定要用，也要用雲，排除日。最後三次都沒有實心星，能一次刪掉好幾個槽位。',
   '從左到右依序選「星、花、雲、月」，再按「啟動主機」。五次紀錄都會吻合。'
  ],
  mount(root,d,save,win){
   d.row??=[];d.pos??=d.row.length;d.audit??=-1;
   const view=()=>{
    const logs=history.map((r,i)=>'<div class="vc-log'+(d.audit===i?' vc-error':'')+'"><small>'+circles[i]+'</small>'+r.map(em).join('')+grade(...results[i])+'</div>').join('');
    const row=range(4).map(i=>button('s'+i,d.row[i]==null?'槽 '+(i+1):em(d.row[i]),'第'+(i+1)+'槽，'+(names[d.row[i]]||'空'),'vc-slot',d.pos===i)).join('');
    const deck=names.map((n,i)=>button('c'+i,em(i),n,'vc-cart',d.row.includes(i))).join('');
    return '<div class="vc-note">比對五次試機，選出四片不同卡匣。點槽位可指定插入處。</div><div class="vc-machine"><div class="vc-led">試機簿　　★ 正位　☆ 錯位</div>'+logs+'</div><div class="vc-slots">'+row+'</div><div class="vc-deck">'+deck+'</div>'+controls('啟動主機','拔出全套',!d.row.some(v=>v!=null))
   };
   setup(root,d,save,view,k=>{
    const i=+k.slice(1);
    if(k==='check'){
     if(range(4).some(j=>d.row[j]==null))return '還有空的卡槽。';
     d.audit=history.findIndex((r,j)=>match(r,d.row).join()!==results[j].join());
     if(d.audit<0){win();return true}
     const [a,b]=match(history[d.audit],d.row);
     return '與第 '+(d.audit+1)+' 筆不符。這組會得到 '+a+' 顆實心星、'+b+' 顆空心星。'
    }
    d.audit=-1;
    if(k==='undo'){d.pos=0;d.row=[];return}
    if(k[0]==='s'){d.pos=i;return}
    const old=d.row.indexOf(i);
    if(old!==-1&&old!==d.pos)d.row[old]=d.row[d.pos]??null;
    d.row[d.pos]=i;
    const empty=range(4).find(j=>d.row[j]==null);
    d.pos=empty??((d.pos+1)%4);
   })
  }
 };
 // The two surfaces carry the same top notch. Cracked bands skip a count.
 const tracks=[['A',1,2],['B',-1,3],['B',1,4],['A',-1,3],['B',1,2]];
 const broken={A:[2,6],B:[4,7]};
 function trace(){
  let pos=0,last='A';
  return tracks.map(([side,dir,n])=>{
   if(last!==side)pos=(8-pos)%8;
   last=side;
   while(n>0){
    pos=(pos+dir+8)%8;
    if(!broken[side].includes(pos+1))n--
   }
   return side+(pos+1)
  })
 }
 const trail=trace();
 P[7]={
  title:'翻面的唱針',
  clues:[
   ['雙色唱針','白針順時針，黑針逆時針。每段從上一段的落點接著走。起點和打叉的裂槽都不計步，經過裂槽仍往前數。'],
   ['翻面示意圖','換面時沿十二點到六點的直線翻過去，落點跟著唱片左右鏡射，再開始計步。例：A 面的 3 會翻到 B 面的 7。翻到裂槽也能起步。']
  ],
  hints:[
   'A 面的 1 是起點。第一段白針兩步，跳過壞掉的 2，從 3 數到 4。點「A 面第 4 槽」。',
   '翻到 B 面後，4 的鏡像是 6。黑針三步經過 5、3、2。第三段不換面，從 B2 順時針數四個好槽。翻面時先算鏡像，再跳過裂槽。',
   '在 A 面點 4。換到 B 面依次點 2、8。換回 A 面點 7。最後到 B 面點 6，按「落針試播」。'
  ],
  mount(root,d,save,win){
   d.path??=[];d.side??='A';
   const view=()=>{
    const keys=range(8).map(i=>{
     const k=d.side+(i+1),fault=broken[d.side].includes(i+1);
     const theta=i*Math.PI/4;
     const pos='left:'+(50+Math.sin(theta)*37)+'%;top:'+(50-Math.cos(theta)*37)+'%';
     return '<span class="vc-track" style="'+pos+'">'+button('t'+(i+1),(i+1)+(fault?'<i></i>':''),d.side+' 面第 '+(i+1)+' 槽'+(fault?'，裂槽':''),'vc-trackkey',k===d.path[d.path.length-1],fault)+'</span>'
    }).join('');
    const score=tracks.map(([s,direction,n],i)=>'<div class="vc-strip'+(d.path.length===i?' vc-now':'')+'"><span>'+s+'</span><span class="vc-gem '+(direction===1?'white':'black')+'"></span>'+(direction===1?'白':'黑')+' '+n+' 步 <b>'+(d.path[i]||'··')+'</b></div>').join('');
    const tabs=['A','B'].map(a=>button(a,a+' 面',a+' 面','vc-flip',a===d.side)).join('');
    return '<div class="vc-note">從 A 面 1 出發。換面時先鏡射，每段只點落點，裂槽不計步。</div><div class="vc-player"><div class="vc-record"><div class="vc-axis"></div><div class="vc-label">'+d.side+'</div>'+keys+'</div><div class="vc-guide"><div class="vc-tabs">'+tabs+'</div>'+score+'<div class="vc-keyline">白順時針 · 黑逆時針</div></div></div>'+controls('落針試播','退一段',!d.path.length)
   };
   setup(root,d,save,view,k=>{
    if(k==='check'){
     if(d.path.length!==5)return '先在唱片上點出五個落點。';
     const bad=trail.findIndex((s,i)=>s!==d.path[i]);
     if(bad!==-1)return '第 '+(bad+1)+' 段開始有雜音。退回那一段再算一次。';
     win();return true
    }
    if(k==='undo'){d.path.pop();d.side=tracks[d.path.length][0];return}
    if(k==='A'||k==='B'){d.side=k;return}
    if(d.path.length>=5)return '五段都已記下，按試播或退一段。';
    if(tracks[d.path.length][0]!==d.side)return '先切換到標記的那一面。';
    d.path.push(d.side+k.slice(1))
   })
  }
 };
 const poem=['風輕推開門一寸','舟上有人喚小名','雨停在窗外等我','星河裡有一條路','月在門外學敲鐘','燈芯記住旅人影'];
 const slips=[[3,19,5,-1],[5,13,13,1],[0,10,5,1],[2,14,9,-1]];
 const letters=slips.slice().sort((a,b)=>a[1]+a[2]-b[1]-b[2]).map(([r,start,delay,dir])=>{
  const j=(start+delay)%10;
  return r*7+(dir===1?j-1:7-j)
 });
 P[8]={
  title:'借書卡的暗語',
  clues:[
   ['還書章','四張借書卡都在七月歸還。借書隔天算第一天，每張都在到期那天還。依歸還日從早到晚讀。'],
   ['閱讀記號','卡上的印字要對上詩句第一個字。借期滿那天，取日期個位數，正印從左數，反印從右數。兩端的字都算。']
  ],
  hints:[
   '把借書日期加上天數，別按借出的先後排列。譬如風字卡是 10 日借 5 天，歸還日為 15 日。',
   '從早到晚是風 15 日、雨 23 日、星 24 日、燈 26 日。詩中有相同的字，請選印字指定的那一句。',
   '點第一行左起第五個「門」、第三行右起第三個「外」、第四行右起第四個「有」、第六行左起第六個「人」。按「核對藏書章」。'
  ],
  mount(root,d,save,win){
   d.keys??=[];
   const flat=poem.join('');
   const view=()=>{
    const list=slips.map(([r,start,days,dir])=>'<div class="vc-slip"><b>'+poem[r][0]+'</b><span>'+start+' 日<br>借 '+days+' 天</span><em>'+(dir===1?'正':'反')+'</em></div>').join('');
    const sheet=poem.map((s,r)=>'<div>'+[...s].map((c,j)=>button('p'+(r*7+j),c,'第'+(r+1)+'行第'+(j+1)+'字，'+c,'vc-char',d.keys.includes(r*7+j))).join('')+'</div>').join('');
    const phrase=range(4).map(i=>'<i>'+(flat[d.keys[i]]||'·')+'</i>').join('');
    return '<div class="vc-note">讀四張七月借書卡，按還書順序點出詩中的四個原字。</div><div class="vc-cipher"><div class="vc-slips">'+list+'</div><div class="vc-paper">'+sheet+'</div></div><div class="vc-bottom"><div class="vc-extract">'+phrase+'</div>'+controls('核對藏書章','退一字',!d.keys.length)+'</div>'
   };
   setup(root,d,save,view,k=>{
    if(k==='undo'){d.keys.pop();return}
    if(k==='check'){
     if(d.keys.length!==4)return '有四張卡，每張對應一個字。';
     const bad=letters.findIndex((v,i)=>d.keys[i]!==v);
     if(bad!==-1)return '第 '+(bad+1)+' 個字的出處不符。確認歸還日和閱讀方向。';
     win();return true
    }
    if(d.keys.length===4)return '請先退一字，或核對藏書章。';
    const i=+k.slice(1);
    if(!d.keys.includes(i))d.keys.push(i);
    else return '同一個位置只能讀一次。'
   })
  }
 };
 const cats=['小橘','阿虎','阿墨','小白'],items=['手把','緞帶','紙船','鑰匙'],places=['門邊','沙發','桌下','窗前'];
 const rules=[
  ['紙船在最左或最右',([,,,,,,boat])=>boat===0||boat===3],
  ['手把和小白中間隔一格',([,,,snow,pad])=>Math.abs(snow-pad)===2],
  ['鑰匙緊貼在緞帶左邊',([,,,,,bow,,key])=>key+1===bow],
  ['阿墨守著鑰匙',([,,ink,,,,,key])=>ink===key],
  ['小橘與阿虎在相鄰兩格',([sun,tiger])=>Math.abs(sun-tiger)===1],
  ['小橘不在沙發',([sun])=>sun!==1]
 ];
 const catPic=i=>{
  const fur=['#ecae61','#c48d65','#34425c','#f4ecdd'][i],eye=i===2?'#f1cd7a':'#341e28';
  return '<svg viewBox="0 0 72 54" aria-hidden="true"><path d="M9 33L7 4Q16 4 26 14Q36 10 46 14Q56 4 65 4L63 33Q64 50 36 51Q8 50 9 33Z" fill="'+fur+'" stroke="#523432" stroke-width="2"/><path d="M12 10L20 16L13 20M60 10L52 16L59 20" fill="#de8f82"/>'+
  (i===1?'<path d="M27 13L30 23L33 12M36 12L38 24L42 12M45 14L46 22L50 13M10 28L22 32L9 33M62 28L50 32L63 33" fill="#5d3827"/>':'')+
  '<path d="M24 30V34M48 30V34" stroke="'+eye+'" stroke-width="4" stroke-linecap="round"/><path d="M33 35H39L36 38Z" fill="#d47877"/><path d="M36 38Q33 42 30 40M36 38Q39 42 42 40" fill="none" stroke="'+eye+'" stroke-width="1.5"/></svg>'
 };
 const itemPic=i=>'<svg viewBox="0 0 56 42" aria-hidden="true" fill="#e8c588" stroke="#49322b" stroke-width="1.5" stroke-linejoin="round">'+[
  '<path d="M11 12Q14 7 22 11H34Q43 6 46 13L52 31Q50 41 37 29H19Q5 42 5 31Z"/><path d="M17 14V24M12 19H22" stroke-width="3"/><circle cx="36" cy="21" r="2" fill="#123345"/><circle cx="41" cy="16" r="2" fill="#123345"/>',
  '<path fill="#e99d92" d="M26 19L11 38L22 36L28 23L36 38L46 38L30 17M28 16Q3-4 8 20Q5 30 28 21Q50 31 48 18Q52-4 28 16"/><circle cx="28" cy="19" r="6"/>',
  '<path fill="#f2dfb8" d="M6 24L50 24L40 34H16ZM28 5L14 24H42ZM7 24L25 34L19 24ZM48 24L31 34L37 24Z"/>',
  '<path fill-rule="evenodd" d="M7 19A11 11 0 1 1 28 24L48 30L46 37L41 36L42 33L38 32L36 36L32 34L33 31L26 28A11 11 0 0 1 7 19M12 19A6 6 0 1 0 24 19A6 6 0 1 0 12 19"/>'
 ][i]+'</svg>';
 P[9]={
  title:'貓咪值班表',
  clues:[
   ['值班巡查簿','從門邊、沙發、桌下到窗前，排成一列。紙船在兩端之一。手把和小白中間隔一格。鑰匙緊貼在緞帶左邊。'],
   ['大梅的便條','每格一隻貓、一件物品，各只出現一次。阿墨守著鑰匙。小橘與阿虎在相鄰兩格，但小橘不在沙發。']
  ],
  hints:[
   '先排物品。把鑰匙和緞帶綁成一對，一起移動，再把紙船放在還空著的一端。物品一共只有四種排法。',
   '阿墨跟著鑰匙。鑰匙若在門邊，手把只能在桌下，小白便和阿墨重疊。鑰匙若在沙發，兩種排法都會使貓重疊或讓小橘與阿虎無法相鄰。',
   '從左到右，貓排成小橘、阿虎、阿墨、小白，物品排成紙船、手把、鑰匙、緞帶。每次先點一格，再點同一排另一格交換。按「確認值班表」。'
  ],
  mount(root,d,save,win){
   d.order??=[[3,0,2,1],[3,2,1,0]];d.hold??='';d.marked??=[];
   const view=()=>{
    const grid=places.map(t=>'<span>'+t+'</span>').join('')+d.order.map((arr,r)=>arr.map((i,j)=>{
     const key='m'+r+j;
     const n=(r?items:cats)[i];
     return button(key,(r?itemPic:catPic)(i)+n,places[j]+'，'+n,'vc-cell',d.hold===key)
    }).join('')).join('');
    const notes=rules.map(([s],i)=>button('n'+i,s,'劃記「'+s+'」','vc-item',d.marked.includes(i))).join('');
    return '<div class="vc-note">點同一排的兩格互換位置。下方筆記可點選劃記。</div><div class="vc-cats">'+grid+'</div><div class="vc-list">'+notes+'</div>'+controls('確認值班表')
   };
   setup(root,d,save,view,k=>{
    if(k==='check'){
     d.hold='';
     const pos=d.order.flatMap(row=>range(4).map(i=>row.indexOf(i)));
     const bad=rules.filter(([,test])=>!test(pos));
     if(bad.length)return '還有 '+bad.length+' 條筆記對不上，再看看位置關係。';
     win();return true
    }
    if(k[0]==='n'){
     const i=+k[1],j=d.marked.indexOf(i);
     if(j===-1)d.marked.push(i);else d.marked.splice(j,1);
     return
    }
    if(!d.hold||d.hold[1]!==k[1]){d.hold=k;return}
    const a=+d.hold[2],b=+k[2],row=d.order[+k[1]];
    [row[a],row[b]]=[row[b],row[a]];
    d.hold=''
   })
  }
 };
})();
