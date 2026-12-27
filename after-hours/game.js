'use strict';
const makeState=()=>({room:0,x:570,stamps:[false,false,false],letter:false,unlocked:false,reply:-1,ending:false,visited:false});
const rooms=['電車月台','博物館大廳','二樓郵務室'];
const markNames=['雨夜電車','遠行地球儀','飛信'];
const seals=['tram','globe','mail'];
let playing=false,busy=false,moving=false,facing=1,walked=0,state=makeState(),target=null,action=null,keys=new Set(),finger=0,lastSave=0;
const hot=(id,x,y,title,stand=x-45,box=null)=>({id,x,y,title,stand,box});
function scenery(){
 if(inAfter())return lateSpots();
 if(inNight())return nightSpots();
 switch(state.room){
 case 0:return [
  hot('board',255,340,'末班車時刻',298,[145,235,401,408]),
  hot('bench',606,366,'搜查長椅',557,[541,316,678,422]),
  hot('time',710,244,'查看站鐘',669,[678,183,752,407]),
  hot('entry',882,290,'進入博物館',844,[788,145,981,419])];
 case 1:return [
  hot('outside',42,228,'回到月台',87,[0,140,91,441]),
  hot('globe',148,342,'轉動地球儀',209,[98,307,196,437]),
  hot('letter',542,325,state.letter?'重讀來信':'查看來信',538,[430,280,600,451]),
  hot('host',663,208,'與館員交談',538,[600,182,779,444]),
  hot('lift',924,279,'搭乘電梯',866,[815,98,1000,450])];
 case 2:return [
  hot('down',117,269,'回到大廳',179,[28,112,217,449]),
  hot('desk',460,318,state.ending?'查看紀念票':state.unlocked?'撰寫回信':'調整郵戳機',358,[282,234,632,448]),
  hot('send',764,299,state.ending?'查收紀念票':'投遞回信',687,[690,215,817,452]),
  hot('pigeon',914,245,'翻找分信格',847,[825,167,1000,435])];
 }}
const getSpot=id=>spots.find(h=>h.id===id);
function mission(){
 if(inAfter())return lateMission();
 if(inNight())return nightMission();
 if(state.ending)return ['','查看紀念票與收集進度'];
 if(state.room===0)return ['entry',state.letter?'回館搭電梯到二樓':'走進右側的博物館'];
 if(state.room===1)return !state.letter?['letter','查看服務台的信']:['lift','搭電梯到二樓郵務室'];
 if(!state.unlocked)return ['desk','調整書桌上的郵戳機'];
 return state.reply<0?['desk','在書桌前寫封回信']:['send','把回信投入紅色郵筒']
}
let spots=[],nearby;
function save(){
 if(!playing)return;
 write('.place',nightOf(state.room));
 if(inAfter()){later.x=state.x;later.room=state.room;saveLater()}
 else if(inNight()){night.x=state.x;night.room=state.room;saveNight()}
 else write('',state)
}
function refresh(){
 const [id,task]=mission();$('place').textContent=rooms[state.room];$('objective').textContent=task;$('clock').textContent=state.ending?'00:00':state.room===2?'23:58':state.room===1?'23:05':'22:47';
 if(inNight()){$('place').textContent=nightPlace();$('clock').textContent=nightTime()}
 if(inAfter()){
  const a=afterStories[afterIndex()];$('place').textContent=a?a.room:'清晨月台';$('clock').textContent=a?a.time:'05:10'
 }
 rain.volume=state.room===endRoom?0:state.room===0?.4:state.room===1?.16:.1;
 $('points').replaceChildren();spots=scenery();nearby=null;
 $('movehint').classList.toggle('second',inNight()||inAfter());
 let stamp=['bench','globe','pigeon'][state.room];
 for(const h of spots){
  let b=document.createElement('button');h.el=b;
  b.className='spot'+(id===h.id?' main':'')+(h.taken||stamp===h.id&&state.stamps[state.room]?' done':'');
  b.innerHTML='<i></i><span><kbd>E</kbd>'+h.title+'</span>';b.ariaLabel=h.title;b.onclick=()=>go(h);$('points').append(b)
 }
 positionSpots();save();
}
function positionSpots(){
 let nearest=null,dist=104;
 for(const h of spots){const d=Math.abs(state.x-h.x);if(d<dist){nearest=h;dist=d}}
 nearby=nearest;
 const head=(ground(state.room)-heroHeight[state.room]-oy)*scale;
 const playerX=(state.x-ox)*scale;
 for(const h of spots){
  const x=(h.x-ox)*scale;
  let y=(h.y-oy)*scale;
  const dx=Math.abs(playerX-x),headSize=heroHeight[state.room]*scale*.25;
  // Keep the diamond off the traveller's face, and place the caption below
  // the object if it would cover the face or go behind the top controls.
  if(dx<headSize*.64+9&&y>head-16&&y<head+headSize+13)y=head-22;
  const high=ratio>1&&y<119;
  let labelX=clamp(x,94,W-94);
  if(high){
   // A compact caption fits between the objective and the tool buttons.
   labelX=clamp(x,Math.min(239,W*.45),Math.max(W*.45,W-302));
   y=Math.max(y,x<186||x>W-232?78:53);
  }
  const below=!high&&dx<95+headSize*.6&&y>head&&y<head+headSize+76;
  h.el.classList.toggle('high',high);
  h.el.classList.toggle('below',below);
  h.el.style.left=x+'px';h.el.style.top=y+'px';
  h.el.style.setProperty('--shift',(labelX-x)+'px');
  h.el.hidden=x<5||x>W-5||y<22||y>H-30;
  h.el.classList.toggle('near',!moving&&nearest===h&&!target);
  h.el.classList.toggle('sel',h===action);
 }
}
function stopWalk(){keys.clear();finger=0;moving=false;target=null;action=null}
function go(h){if(!h||busy||shown||!playing)return;stopWalk();target=walkX(h.stand);action=h}
function use(){if(busy||shown||!playing)return;if(action)return;const m=getSpot(mission()[0]);if(nearby)go(nearby);else if(m)go(m);else journal()}
function updateWalk(dt){
 let dir=finger||Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const old=state.x;
 const speed=dt*158;
 if(dir){target=null;action=null;state.x+=speed*dir}
 else if(target!==null){let delta=target-old;state.x+=clamp(delta,-speed,speed)}
 state.x=walkX(state.x);
 moving=Math.abs(state.x-old)>.001;
 if(moving){facing=state.x<old?-1:1;walked+=Math.abs(state.x-old);lastSave=clock}
 else if(lastSave&&clock-lastSave>.2){save();lastSave=0}
 if(target!==null&&Math.abs(state.x-target)<.05){
  const h=action;action=null;target=null;moving=false;
  if(h){facing=h.x<state.x?-1:1;interact(h.id)}
 }
}
function startGame(reset=false){
 if(inNight()||inAfter())save();
 let stored=read('');$('book').classList.remove('new');state=!reset&&stored&&[0,1,2].includes(stored.room)&&Number.isFinite(stored.x)&&Array.isArray(stored.stamps)?stored:makeState();
 state.x=walkX(state.x);stopWalk();playing=true;facing=1;journey=stored&&!reset?9:0;
 $('route').hidden=false;$('stage').className='';$('cover').hidden=true;$('hud').hidden=false;$('book').hidden=$('pause').hidden=false;
 closeBox();soundStart();if(journey===0)ring();else instant=true;
 if(!storageOK)notice('無法儲存進度，請保持此頁開啟')
}
function menu(){
 save();playing=false;stopWalk();closeBox();$('cover').hidden=false;$('stage').className='cover';$('book').hidden=$('pause').hidden=$('hud').hidden=true;
 $('route').hidden=true;$('startText').textContent=read('')?'繼續第一夜':'第一夜';rain.volume=.32;inviteLabel();instant=true
}
function switchRoom(room,x,dir=1){
 if(busy)return;closeBox();busy=true;stopWalk();$('fade').classList.add('up');
 if(room===2||state.room===2)ring();
 setTimeout(()=>{state.room=room;state.x=x;facing=dir;instant=true;journey=10;refresh();
  setTimeout(()=>{busy=false;$('fade').classList.remove('up');if(room===1&&!state.visited){state.visited=true;save();notice('「歡迎光臨，我一直在等你。」',2600)}},110)
 },310)
}
function talk(name,body,choices,x=state.x,opts={}){
 const l=state.room===1&&x>500;
 dialog('talk',name,'<p>'+body+'</p>',choices||[['繼續',closeBox,true]],{x,side:l||x>615,stack:!!choices&&choices.length>1,...opts})
}
function findStamp(i,body){
 const first=!state.stamps[i];state.stamps[i]=true;save();if(first){ring();$('book').classList.add('new')}
 dialog('paper',markNames[i],'<img class="earned" alt="" src="'+seals[i]+'.svg"><p>'+body+'</p><div class="signature">收藏印章　'+state.stamps.filter(Boolean).length+' / 3</div>',[['收進手冊',closeBox,true,'book']],{over:first?'NEW STAMP':'SOUVENIR',pose:10})
}
function readLetter(back=closeBox){
 state.letter=true;save();
 dialog('paper','明日的來信','<p>給今晚最後一位訪客：</p><p>我還記得第一次推開那扇門，卻快忘了，當時是什麼讓我決定留下。</p><p>能不能在午夜前，寄一小段今晚給我？二樓郵務室的郵戳機，只認得<strong>末班電車的發車時間</strong>。</p><div class="signature">明天的你　敬上</div>',[['收好信件',back,true,'letter']],{over:'POSTMARK　／　明日 00:00',pose:11,onClose:back})
}
function host(){
 if(state.ending)return talk('值夜館員','「收到回信了嗎？明天你再推開這扇門，我還是會這樣說。歡迎光臨。」',null,578);
 talk('值夜館員',state.letter?'「還剩一點時間。你有什麼想問的嗎？」':'「終於等到你了。末班車一響，這封信就出現在桌上。你瞧瞧郵戳。」',[
 [state.letter?'我想再讀一次信。':'我可以拆開嗎？',()=>readLetter(),true],
 ['這間博物館沒有打烊嗎？',()=>talk('值夜館員','「有啊。但珞珞交代過，只要窗外還有一盞車燈，就得給晚到的人留一盞燈。」',[['看看那封信',()=>readLetter(),true],['謝謝你',closeBox]],584)],
 ['末班車幾點開？',()=>talk('值夜館員','「晚上十點四十七分。車票上寫的是 22:47。樓上的機器也用二十四小時制。」',null,588)]
 ],570)
}
function interact(id){
 if(inAfter())return lateEvent(id);
 if(inNight())return nightEvent(id);
 switch(id){
 case 'board':case 'time':return talk('伍輪站 ‧ 時刻表','山城線往舊城方向，末班電車已於 <b>22:47</b> 駛離。下一班要等到清晨五點。',null,state.x);
 case 'bench':return findStamp(0,'長椅的縫裡卡著半張車票。背面蓋了一輛小電車，票根上還讀得到「伍輪站，末班 22:47」。');
 case 'entry':return switchRoom(1,285);
 case 'outside':return switchRoom(0,813,-1);
 case 'globe':return findStamp(1,'你輕輕轉動地球儀。海洋和陸地繞了一圈，最後停在一座小島。底座藏了一枚遠行章。');
 case 'host':return host();
 case 'letter':if(!state.letter)return host();return readLetter();
 case 'lift':if(!state.letter)return talk('值夜館員','「等一下！桌上那封信是留給你的。明天的郵戳，我也只見過這麼一次。」',[['走到服務台',()=>{closeBox();go(getSpot('letter'))},true],['再等等',closeBox]],848);
 return switchRoom(2,217);
 case 'down':return switchRoom(1,821,-1);
 case 'desk':if(state.ending)return ticket();return state.unlocked?compose():lock();
 case 'pigeon':return findStamp(2,'寫著「無人認領」的格子裡，躺著一枚長了翅膀的信封章。背面刻了一行小字：「寄給自己的信，永遠有人收。」');
 case 'send':if(state.ending)return ticket();
 if(state.reply<0)return talk('紅色郵筒','投信口裡傳來一聲很輕的咳嗽。你摸了摸口袋，還沒寫回信呢。',[['前往書桌',()=>{closeBox();go(getSpot('desk'))},true],['先看看別處',closeBox]],715);
 return confirmMail()
 }
}
let dialValues=[0,0,0,0];
function lock(){
 let html='<p>銅牌上刻著「請撥至末班電車的發車時間」。</p><div class="dial">';
 for(let i=0;i<4;i++){
  const n='第'+(i+1)+'位';if(i===2)html+='<b>:</b>';
  html+='<div class="wheel"><button aria-label="'+n+'加一">'+ico('up')+'</button><button class="num" aria-label="'+n+'數字">'+dialValues[i]+'</button><button aria-label="'+n+'減一">'+ico('down')+'</button></div>'
 }
 html+='</div><p id="response" aria-live="polite">點數字或上下調整，也可以直接輸入四位數。</p>';
 let index=0;
 dialog('lock','黃銅郵戳機',html,[['查看車票',()=>{$('response').textContent='票根印著「伍輪站　末班車　22:47」。'}],['壓下手柄',()=>{if(dialValues.join('')!=='2247'){$('response').textContent='齒輪卡住了。看看票根上的四位數。';return}ring();state.unlocked=true;save();compose()} ,true]],{over:'MUSEUM POST　／　02',pose:10});
 panel.querySelectorAll('.wheel').forEach((el,i)=>{
  el.querySelectorAll('button').forEach((b,j)=>b.onclick=()=>{index=i;dialValues[i]=(dialValues[i]+(j===2?9:1))%10;el.querySelector('.num').textContent=dialValues[i]})
 });
 
 panel.onkeydown=e=>{if(shown==='lock'&&/^[0-9]$/.test(e.key)){dialValues[index]=+e.key;panel.querySelectorAll('.num')[index].textContent=e.key;index=(index+1)%4}}
}
const memories=[
 ['雨裡的車鈴','雨聲太大，我差點沒聽見車鈴。司機卻一直等到我回過頭，才笑著朝我揮手。','以後下雨，我會記得抬頭看看。有人正在等我回頭。'],
 ['窗邊的燈火','整條街都暗了，只有一盞燈還亮著。那時我才知道，原來有人特地為我留了燈。','明天輪到我值夜了。這一次，換我為晚到的人留一盞燈。'],
 ['那句歡迎光臨','我剛想說對不起，來遲了。櫃台的人卻先說了歡迎光臨。於是我決定留下。','我把那句話記下來了。下次見面，換我先對你說，歡迎光臨。']
];
function compose(){
 dialog('paper','給明天的我','<p>郵戳機「喀噠」一聲，吐出一張空白明信片。你想把哪一刻寄給明天？</p>',memories.map(([s],i)=>[s,()=>{state.reply=i;save();inspectNote()},i===state.reply]),{over:'WRITE A POSTCARD',stack:true,pose:11})
}
function inspectNote(){
 dialog('paper','給明天的我','<p>'+memories[state.reply][1]+'</p><div class="signature">今晚的我　留</div>',[['換一句話',compose],['收好回信',closeBox,true]],{over:'POSTCARD　／　22:47',pose:11})
}
function confirmMail(){
 dialog('paper','投遞回信','<p>'+memories[state.reply][1]+'</p><p>把這段回憶寄往明天嗎？</p>',[['再想一下',closeBox],['投入郵筒',()=>{state.ending=true;save();ring();talk('午夜零點','掛鐘敲響，信封滑了下去。下一秒，郵筒裡落出一張還帶著餘溫的紀念車票。',[['翻到背面',()=>ticket(),true]],725,{pose:11})},true,'letter']],{over:'LAST COLLECTION',pose:10})
}

function makeTicket(data=state){
 const c=document.createElement('canvas');c.width=1440;c.height=760;const g=c.getContext('2d'),reply=data.reply;
 g.fillStyle='#f8e7be';g.fillRect(0,0,c.width,c.height);
 g.drawImage([images.platform,images.lobby,images.post][reply],0,0,1672,681,0,0,1060,432);
 const shade=g.createLinearGradient(0,0,0,432);shade.addColorStop(0,'#06091d66');shade.addColorStop(.33,'#07172a00');shade.addColorStop(1,'#030916ee');g.fillStyle=shade;g.fillRect(0,0,1060,432);
 g.strokeStyle='#a67d48';g.lineWidth=3;g.strokeRect(15,15,1410,730);
 function print(txt,x,y,size,col='#46291e',sans=false){g.fillStyle=col;g.font=size+'px '+(sans?'Georgia,serif':'Hall,serif');g.fillText(txt,x,y)}
 print('伍 輪 奇 物 博 物 館',58,65,27,'#ffedc3');
 print('閉館之後',53,345,85,'#fff2cf');print('A F T E R   H O U R S    /    2 2 : 4 7',62,398,24,'#ffdaa0',true);
 print('第 一 夜   ‧   明 日 的 來 信',58,508,34,'#83321e');
 let line='',y=587;g.font='34px Hall,serif';
 for(let letter of memories[reply][2]){if(g.measureText(line+letter).width>928){print(line,58,y,34);y+=52;line=''}line+=letter}
 print(line,58,y,34);print('FIFTH WHEEL    /    NIGHT PASS                                      NO.  00'+(reply+1)+' – 2247',58,703,23,'#835237',true);
 g.setLineDash([7,9]);g.beginPath();g.moveTo(1060,0);g.lineTo(1060,760);g.stroke();g.setLineDash([]);
 g.textAlign='center';print('夜 間 紀 念 票',1244,77,31);
 for(let i=0;i<3;i++){g.save();g.translate(1244,193+189*i);g.rotate([-.12,.12,-.08][i]);g.globalAlpha=data.stamps[i]?.97:.12;g.drawImage(images[seals[i]],-84,-84,168,168);g.restore()}
 print('印章　'+data.stamps.filter(Boolean).length+' / 3',1244,708,27);
 return c
}
function ticket(){
 const picture=makeTicket(); const url=picture.toDataURL('image/png');
 dialog('card','明天的回音','<img alt="夜間紀念票，'+memories[state.reply][0]+'" src="'+url+'"><p>'+memories[state.reply][2]+'</p>',[
 ['繼續探索',closeBox],['第二夜',chapters],['下載紀念票',()=>{},true,'download']
 ],{over:'第一夜　／　完',pose:11});
 attachDownload(url,'伍輪_閉館之後_'+memories[state.reply][0]);
 const note=document.createElement('small');note.className="sm";note.textContent="也可以長按或右鍵點選票面，儲存圖片。";panel.append(note);
}
function journal(){
 if(inAfter())return afterJournal();
 if(inNight())return nightBook();
 $('book').classList.remove('new');
 const count=state.stamps.filter(Boolean).length;
 const hints=['月台長椅','大廳窗邊','郵務室信格'];
 const details=state.ending?'信已送達。可以回各樓層尋找印章，紀念票會一併更新。':!state.letter?'值夜館員在一樓服務台，桌上放著一封等你拆開的信。':!state.unlocked?'末班車在 22:47 發車。用這個時間打開二樓書桌上的郵戳機。':state.reply<0?'用郵務室書桌上的明信片，留下一段今晚的回憶。':'回信已寫好。送進郵筒前，還能在書桌修改。';
 let html='<div class="noteline"><b>第一夜　明日的來信</b>'+details+'</div><h3>旅人印章　'+count+' / 3</h3><div class="stampList">';
 for(let i=0;i<3;i++)html+='<div class="seal'+(state.stamps[i]?'':' missing')+'"><img src="'+seals[i]+'.svg" alt="">'+(state.stamps[i]?markNames[i]:hints[i])+'</div>';
 html+='</div>';let opts=[];
 if(state.letter)opts.push(['重讀來信',()=>readLetter(journal),false,'letter']);
 if(state.ending)opts.push(['紀念票',()=>ticket(),true]);else opts.push(['走向目標',()=>{closeBox();go(getSpot(mission()[0]))},true]);
 dialog('journal','旅人手冊',html,opts,{over:'FIELD NOTES',pose:11})
}
function pauseGame(){
 if(inAfter())return afterPause();
 if(inNight())return nightPause();
 dialog('pause','稍作停留','<p class="sm">'+rooms[state.room]+'　·　'+(storageOK?'進度已存在這個瀏覽器':'此瀏覽器目前無法儲存')+'</p>',[
 ['繼續探索',closeBox,true,'play'],['遊玩方式',()=>help(pauseGame),false,'pad'],['回到標題',menu],['重新開始',()=>dialog('reset','重新開始','<p>要清除這一夜的進度與印章嗎？原版博物館的存檔會保留。</p>',[['取消',pauseGame],['重新開始',()=>{dialValues=[0,0,0,0];startGame(true)},true]],{onClose:pauseGame})]
 ],{over:'AFTER HOURS',stack:true})
}
$('book').onclick=journal;$('pause').onclick=pauseGame;
$('goal').onclick=()=>{if(inAfter())return followLate();if(inNight())return track();if(state.ending)journal();else go(getSpot(mission()[0]))};
$('start').onclick=()=>enterStop(defaultStop());$('route').onclick=$('nightStart').onclick=wayfinder;
$('stubs').onclick=()=>album(closeBox);
$('use').onclick=use;
for(const [id,dir] of [['left',-1],['right',1]]){
 const el=$(id);el.onpointerdown=e=>{if(!playing||shown||busy)return;el.setPointerCapture(e.pointerId);stopWalk();finger=dir};
 el.onlostpointercapture=el.onpointercancel=el.onpointerup=()=>{if(finger===dir)finger=0}
}
canvas.addEventListener('pointerdown',e=>{
 if(!playing||busy||shown||e.button>0)return;
 const x=e.clientX/scale+ox,y=e.clientY/scale+oy;
 const h=spots.find(({box:b})=>b&&x>=b[0]&&x<=b[2]&&y>=b[1]&&y<=b[3]);
 if(h){go(h);return}
 stopWalk();target=walkX(x)
});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||busy)return;
 let k=e.key.toLowerCase();
 if(k==='tab'&&shown){
  const b=Array.from(panel.querySelectorAll('button:not(:disabled),a,input'));let j=b.indexOf(document.activeElement);e.preventDefault();b[(j+(e.shiftKey?-1:1)+b.length)%b.length].focus();return
 }
 if(k==='escape'){if(!e.repeat){if(shown)closing();else if(playing)pauseGame()}return}
 if(k==='m'&&!shown){if(!e.repeat)$('sound').click();return}
 if(k==='f'&&!shown){if(!e.repeat&&!$('full').hidden)$('full').click();return}
 if(k==='r'&&playing&&!e.repeat&&!shown){wayfinder();return}
 if(k==='j'&&playing&&!e.repeat){if(shown==='journal')closeBox();else if(!shown)journal();return}
 if(shown){
  if((k==='enter'||k===' '||k==='e')&&(document.activeElement===panel||k==='e')){
   e.preventDefault();if(e.repeat)return;const bs=panel.querySelectorAll('.choices button');if(bs.length===1)bs[0].click();else if(shown==='lock'&&k==='enter')bs[1].click();else if(bs.length)bs[0].focus()
  }return
 }
 if(k==='enter'&&document.activeElement.tagName==='BUTTON')return;
 if(!playing){if((k==='enter'||k===' ')&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('nightStart').click()}return}
 if(['arrowleft','arrowright','a','d'].includes(k)){e.preventDefault();keys.add(k)}
 if(['e',' ','enter'].includes(k)){e.preventDefault();if(!e.repeat)use()}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();finger=0;save()});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{stopWalk();save();soundUI()});
loaded.then(()=>{menu();$('nightStart').disabled=false;$('start').disabled=false;requestAnimationFrame(tick)}).catch(()=>{$('invitation').textContent='重新載入';$('nightStart').disabled=false;$('nightStart').onclick=()=>location.reload();$('startText').textContent='重新載入';$('start').disabled=false;$('start').onclick=()=>location.reload();notice('部分素材載入失敗，請重新載入。',6000)});

