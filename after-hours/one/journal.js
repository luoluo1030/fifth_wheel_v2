'use strict';
const panels=[
 {
  prompt:'「車站一停電，整個畫面就黑了。」要核對這句話，哪兩份紀錄能直接比較兩件事的發生時間？',
  list:[['館員打卡紙','值夜人員午夜才離館。'],1,['剪票紀錄','西行末班車有一張票未使用。'],0,['雨量計','23:40 到午夜持續降雨。']],
  pair:[0,1],quiz:'把兩份紀錄放在一起，能確定什麼？',
  answers:['停電五分鐘後，實況才開始黑屏。','實況先黑屏，車站五分鐘後才跳電。','站鐘時間就是實況切掉的那一刻。'],ok:1,
  why:'23:47 的畫面，不可能被 23:52 的車站跳電切斷。有人在工作單上填了錯的原因。',help:'需要一張寫著黑畫面開始時刻的單子，以及能還原站鐘停擺時刻的車票。'
 },
 {
  prompt:'先不管誰敲門。你能同時證明「畫室有第五個人」和「有人特地替額外的客人準備餐點」嗎？',
  list:[3,5,0,2,4,1],pair:[4,5],quiz:'你打算在展覽初稿寫下哪句話？',
  answers:['多點的那碗湯，證明有人冒用了別人的帳號。','紅傘客就是工作單的填表人。','四人在場時還有第五個人，身分暫時不明。'],ok:2,
  why:'畫中四人都在，倒影多了一雙鞋。第五碗湯還特別註明要避開鏡頭。這是一位有人等著的客人。',help:'聲音只到門外為止。找能看見四個人以外那雙鞋的畫，再核對餐單。'
 },
 {
  prompt:'諾琳說：「就算人不入鏡，也能繼續開台。」找出能解釋入鏡規則的證物，再找出傳輸沒有中斷的實證。',
  list:[2,7,3,5,6,1],pair:[6,7],quiz:'為什麼復原軟體一直找不到接縫？',
  answers:['時間碼連續，直播持續傳送另一組聲音和畫面。','錄音機沒斷電，所以觀眾一定看得到畫面。','整場都沒有真的開播。'],ok:0,
  why:'原始訊號仍然連續。諾琳操作的是訊號來源，剪接軟體找不到被剪掉的片段。',help:'一件物證寫著空心圓的規則。另一件物證記的是觀眾實際收到了什麼。'
 },
 {
  prompt:'「零號」是某人的代稱，還是可以交還的座位？找一份由客人寫的請求，再找寫明使用後怎麼處理的規定。',
  list:[5,9,8,6,2,4],pair:[8,9],quiz:'第五張椅子應該怎麼登錄？',
  answers:['第五位固定團員的專屬座位。','留給希望不上鏡的訪客，用完可以交給下一個人。','當年請假未能入場的那位觀眾。'],ok:1,
  why:'零號是一個約定。你不必先交出名字或肖像，才能在這裡坐下。',help:'CC 保管的書頁留下請求。大梅從小橘那裡找回的東西，寫著歸還方法。'
 },
 {
  prompt:'只差最後一個疑點。有人說客人敲了門，諾琳才把直播切掉。哪兩件有時間的證物，可以驗證先後順序？',
  list:[7,3,11,4,10,9],pair:[3,10],quiz:'門邊的喀噠聲，真是切掉畫面的按鈕嗎？',
  answers:['是，敲門先發生，畫面後切。','無從得知，兩邊都沒有標準時間。','不可能。畫面先切了，隔一分鐘才有人敲門。'],ok:2,
  why:'23:47 切換雨幕，23:48 才敲門。喀噠一聲，是開門的門閂。四個人早就替遲到的人留好了沒有鏡頭的十三分鐘。',help:'選門口當時獨立錄下的聲音，和導播台用標準時間寫下的動作。'
 }
];
function board(n){
 if(n>=5)return enter(14);
 if(remaining(n).length)return journeyMap(n);
 let r=logbook.records[n]||(logbook.records[n]={select:[],phase:0,hint:0});
 const f=panels[n];
 const pairOk=()=>r.select.length===2&&f.pair.every(j=>r.select.some(k=>f.list[k]===j));
 function view(){
  const options=f.list.map((item,j)=>{
   const t=typeof item==='number'?chapters[item]:{title:item[0],fact:item[1]};
   return '<button data-paper="'+j+'" aria-pressed="'+r.select.includes(j)+'"><b>'+t.title+'</b><span>'+t.fact+'</span></button>'
  }).join('');
  let html='<p class="prompt">'+(r.phase?f.quiz:f.prompt)+'</p>';
  if(r.phase)html+='<div class="paperpair">'+f.pair.map(i=>'<div><b>'+chapters[i].title+'</b>'+chapters[i].fact+'</div>').join('')+'</div>';
  else html+='<div class="exhibits">'+options+'</div>';
  html+='<div class="response" id="response" role="status"></div>';
  dialog('detect',r.phase?'寫下推論':'交叉比對',html,r.phase?f.answers.map((v,j)=>[v,()=>{
   if(j!==f.ok){$('response').textContent='這個結論和證物對不起來。試著只留能從兩份紀錄直接得到的事實。';return}
   logbook.reports.push(n);save();ring();conclusion(n)
  }]):[['想法',()=>{r.hint++;save();$('response').textContent=f.help}],['核對證物',()=>{
    if(!pairOk()){$('response').textContent=r.select.length!==2?'要同時選兩份，才能交叉比對。':'還有一個條件沒對上。點選中的卡片能把它放回去。';return}
    r.phase=1;save();view()
  },true]],{over:nth(n)+'　／　推理桌',stack:!!r.phase});
  const update=()=>{
   panel.querySelectorAll('[data-paper]').forEach(b=>b.setAttribute('aria-pressed',r.select.includes(+b.dataset.paper)));
   $('response').textContent='已選 '+r.select.length+' / 2　'+(r.select.length===2?'再按一下可放回':'挑出兩件證物')
  };
  if(!r.phase){
   update();
   for(const b of panel.querySelectorAll('[data-paper]'))b.onclick=()=>{
    const k=+b.dataset.paper;
    if(r.select.includes(k))r.select=r.select.filter(j=>j!==k);else{if(r.select.length===2)r.select.shift();r.select.push(k)}
    save();update()
   }
  }
 }
 view()
}
function conclusion(n,review=false){
 const next=()=>n===4?enter(14):n===0?journeyMap(1):enter(locations[nights[n+1].part[0]]);
 dialog('paper',nights[n].title,'<div class="noteline">'+panels[n].why+'</div><p>'+nights[n].close+'</p>',review?[['回到調查簿',()=>journal(),true]]:[['調查簿',()=>journal(()=>conclusion(n))],[n===4?'前往清晨月台':n===0?'選擇第二夜的證人':'走進'+nth(n+1),next,true]],{over:nth(n)+'　／　查證完畢',onClose:review?()=>journal():()=>journeyMap(Math.min(n+1,4))})
}
function journeyMap(n=Math.min(currentReport(),4)){
 if(busy)return;
 const now=currentReport(),part=nights[n],past=n<now;
 let html='<nav class="chronicle">'+nights.map((_,j)=>'<button data-night="'+j+'" '+(j>now?'disabled':'')+' aria-pressed="'+(j===n)+'">'+(j<now?'✦ ':'')+nth(j)+'</button>').join('')+'</nav>'+
  '<div class="riddle">'+part.question+'</div><div class="wings '+(part.part.length===4?'fours':'')+'">';
 for(const i of part.part){
  const a=logbook.parts[i],haveTag=i>=2&&i<=5&&logbook.hidden[i-2];
  const open=i===part.part[0]||n===1||done(i-1);
  html+='<button data-room="'+i+'" '+(open?'':'disabled')+' style="--pic:url(../art/'+roomArt[locations[i]]+'.webp)"><span>'+(open?(a.done?'✦ 已查證':a.heard?'繼續調查':'尚未調查'):'待解鎖')+(haveTag?'　◆':'')+'</span><img alt="" src="../art/'+(firstStaff[i]?.sprite??faces[witness(i)])+'.webp"><b>'+rooms[locations[i]]+'<small>'+(open?nameOf(i)+'・'+P[i].title:'先解開前一間機關')+'</small></b></button>'
 }
 html+='</div>';
 const opts=[['調查簿',()=>journal(()=>journeyMap(n)),false,'book']];
 if(now===5)opts.push(['清晨月台',()=>enter(14),true,'tram']);
 else if(past)opts.push(['返回'+nth(now),()=>journeyMap(now),true]);
 else if(!remaining(n).length)opts.push(['前往推理桌',takeSeat,true]);
 else if(!logbook.started)opts.push(['開始調查',startCase,true]);
 else if(!logbook.intros[n])opts.push(['走進'+nth(n),()=>enter(locations[remaining(n)[0]]),true]);
 else opts.push(['本夜序言',()=>intro(n,0,true)]);
 dialog('map',part.title,html,opts,{over:'伍輪奇物博物館　／　展館地圖'});
 panel.querySelectorAll('[data-night]').forEach(b=>b.onclick=()=>journeyMap(+b.dataset.night));
 panel.querySelectorAll('[data-room]').forEach(b=>b.onclick=()=>logbook.started?enter(locations[+b.dataset.room]):startCase())
}
const tags=[
 ['珞珞','末班車開走了，我才發現我根本不想回家。你問我，能不能幫你測試一台永遠缺一個玩家的機器。那一局，我記得我贏了。','雙人確認','７'],
 ['諾琳','我在外面敲了三下。妳也回了三下，讓我知道門裡有人在聽。那顆喀噠作響的門閂，後來換掉了嗎？','敲門','２'],
 ['大梅','湯裡沒有薑絲。我記得只在聊天室講過一次，不喜歡薑的味道。原來有人會記得這種小事。','熱湯','６'],
 ['CC','紅傘滴濕了妳的素描本。妳說正好，畫雨用得到。我不敢抬頭看鏡頭的時候，就一直看著妳怎麼擦那塊水漬。','紅傘','４']
];
function readTag(j,back=closeBox,find=false){
 if(find&&!logbook.hidden[j]){logbook.hidden[j]=true;save();ring();$('book').classList.add('new')}
 const t=tags[j];
 dialog('paper','給'+t[0]+'的紙條','<p>'+t[1]+'</p><div class="noteline"><b>銅製傘牌　／　'+t[2]+'</b>刻號　'+t[3]+'</div><p class="sm">幕後來信　'+countHidden()+' / 4　·　收齊可開清晨月台傘架</p>',[['收進調查簿',back,true]],{over:'零號留下的東西',onClose:back})
}
function lookUp(j,back){
 const cards=P[j].clues.map(([t,d],k)=>logbook.parts[j].clues[k]?'<div class="noteline"><b>'+t+'</b>'+d+'</div>':'<p class="sm">另一張線索還在現場。</p>').join('');
 dialog('paper',taskNames[j],cards,[['返回',back],['重訪現場',()=>enter(locations[j]),true]],{over:rooms[locations[j]]+'　／　現場線索',onClose:back})
}
function journal(back=closeBox,tab=0){
 $('book').classList.remove('new');
 const n=currentReport(),i=current();
 const here=()=>journal(back,tab);
 let html='<nav class="chronicle">'+['證物 '+solved()+'/12','推論 '+n+'/5','傘牌 '+countHidden()+'/4','結局 '+logbook.endings.filter(Boolean).length+'/3'].map((t,k)=>'<button data-t="'+k+'" aria-pressed="'+(k===tab)+'">'+t+'</button>').join('')+'</nav>';
 let list=[];
 function row(top,t,sub,go,stamp=''){
  const j=list.push(go)-1;
  html+='<button class="fileRow" data-log="'+j+'" '+(!go?'disabled':'')+'><span>'+top+'</span><div><b>'+t+'</b><small>'+sub+'</small></div>'+stamp+'</button>'
 }
 if(tab===0){
  logbook.parts.forEach((a,j)=>{
   if(!a.done&&a.clues.some(Boolean))row('線索 '+a.clues.filter(Boolean).length+'/2',rooms[locations[j]],P[j].clues.filter((_,k)=>a.clues[k]).map(c=>c[0]).join('・'),()=>lookUp(j,here))
  });
  if(!solved()&&!list.length)html+='<p class="sm">解開機關後，物證就會收進這一頁。</p>';
  for(let j=0;j<12;j++){
   if(!done(j))continue;
   const c=chapters[j];row(c.time,c.title,rooms[locations[j]]+'・'+(logbook.parts[j].assist?'夥伴協助':nameOf(j)),()=>evidence(j,here),j>=6?tripMark(j-6):'')
  }
 }
 if(tab===1){
  for(let j=0;j<n;j++)row(nth(j),nights[j].title,panels[j].why,()=>conclusion(j,true));
  if(n<5)row(nth(n),nights[n].question,'調查中　／　'+(nights[n].part.length-remaining(n).length)+' 件已查證',()=>journeyMap(n))
  if(keepsakes.some(c=>c.pair.every(done)))html+='<div class="riddle">布展筆記　／　'+logbook.choices.filter(v=>v!=null).length+' 份</div>';
  keepsakes.forEach((c,k)=>{
   if(c.pair.every(done))row(nth(chapterOf(c.pair[0])),c.name,c.options[logbook.choices[k]]?.[0]||'聽'+c.cast.map(i=>people[i]).join('和')+'聊聊',()=>encounter(k,here))
  });
 }
 if(tab===2){
  html+='<p class="sm">第二夜四間展館各藏一封信。尋找藍色菱形，或從這裡回訪。</p>';
  for(let j=0;j<4;j++){
   const t=tags[j],got=logbook.hidden[j];
   row(got?t[3]:'◇',t[0]+'　／　'+(got?t[2]:sideSpots[j][2]),rooms[3+j],n<1?null:got?()=>readTag(j,here):()=>enter(3+j))
  }
  if(n===5)row('終章','清晨月台的傘架',logbook.unlocked?'已開鎖':'用傘牌復原密碼',()=>secretLock(here))
 }
 if(tab===3){
  for(let j=0;j<3;j++)row('0'+(j+1),logbook.endings[j]?endingNames[j]:'未收錄',logbook.endings[j]?'回看結局與紀念票':j===2?'開啟清晨月台的傘架':'完成五夜的推理',logbook.endings[j]?()=>ending(j,true,here):n===5?()=>enter(14):null)
 }
 const buttons=[['展館地圖',()=>journeyMap(),false,'tram']];
 if(playing&&i>=0&&!done(i))buttons.push(['走向目標',()=>follow(),true,'pin']);
 else if(!playing)buttons.push([logbook.started?'繼續調查':'開始調查',startCase,true]);
 dialog('archive','調查簿',html,buttons,{over:'調查時間　'+elapsed()+'　／　已看 '+logbook.parts.reduce((s,a)=>s+a.hint,0)+' 則提示',onClose:back});
 panel.querySelectorAll('[data-log]').forEach(b=>b.onclick=list[+b.dataset.log]);
 panel.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>journal(back,+b.dataset.t))
}


function encounter(k,back,next=back){
 const c=keepsakes[k];
 if(!c||!c.pair.every(done))return back();
 const facesRow='<div class="duet">'+c.cast.map(j=>'<div><img alt="" src="../art/'+faces[j]+'.webp"><b>'+people[j]+'</b></div>').join('<i>✦</i>')+'</div>';
 const opts={over:nth(chapterOf(c.pair[0]))+'　／　布展筆記',onClose:back,stack:true};
 function reply(){
  const a=c.options[logbook.choices[k]];
  dialog('paper',c.name,facesRow+'<p>'+a[1]+'</p><div class="noteline">'+a[2]+'</div>',[['更改布置',ask],[next===back?'返回':'繼續調查',next,true]],opts)
 }
 function ask(){
  dialog('paper',c.name,facesRow+'<p>'+c.story+'</p><p>'+c.ask+'</p>',c.options.map(([name],j)=>[name,()=>{
   logbook.choices[k]=j;save();reply()
  }]),opts)
 }
 if(logbook.choices[k]!=null)reply();else ask()
}
