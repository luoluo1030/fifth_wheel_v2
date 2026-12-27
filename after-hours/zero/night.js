'use strict';
const faces=['luoluo','noreen','damei','cc'],wings=['arcade','radio','golf','atelier'];
// Align each portrait to the character's face, excluding the width of tails and sleeves.
const headCenters=[.51,.435,.467,.48];
const portraits=faces.map((name,i)=>'<img style="--head-center:-'+(100*headCenters[i])+'%" alt="" src="../art/'+name+'.webp?v=2.1">');
const cast=[
 {name:'珞珞',room:'怪遊戲寶庫',title:'等了好久的 2P',color:'#65987c',at:547,
  prop:[277,286,'打開寶箱怪'],play:[838,251,'啟動雙人街機'],extra:[260,136,'擦亮獎盃'],
  lines:[
  '先說，我沒當機。這台《寶箱怪通勤模擬器》我實況了三次，每次都卡在「等待第二位玩家」。',
  '我還把它選成年度最糞遊戲。結果昨天拆機才發現，第二支搖桿的線根本沒接。可惡，白罵它三年！',
  '那天有個人從開台等到收台，一直問「我也能玩嗎？」我以為他在鬧。你幫我看看左邊那隻寶箱怪，牠剛吞了第二枚代幣。'],
  clue:'寶箱怪打了個嗝，吐出一枚貼著膠帶的代幣。膠帶上寫著「給下一個來的人」。投幣口下方的小字還說，寶箱怪要吃飽三顆星，才有力氣走到另一個玩家身邊。',
  tool:'寶箱怪通勤模擬器',hint:'點相鄰的磚或用方向鍵走。吃完三顆星，再去找 1P。',
  won:'兩支搖桿同時亮了。畫面跳出一行字，「歡迎回來，第二位玩家。等待時間，三年零四分鐘。」',
  question:'欸，你剛剛過關的樣子，跟那天聊天室裡的小頭像一模一樣。那這枚代幣……你打算怎麼辦？',
  options:[['貼在第二支搖桿上','下次誰問能不能玩，我就把鏡頭轉過去。你看，這裡本來就有你的位置。','2P 的代幣','第二支搖桿，永遠幫你留著。'],['塞回寶箱怪嘴裡','好耶，每天開館都能再被牠嚇一次！下次換我投幣，你當第一個玩家。','寶箱怪的早餐','這次換我當你的第二位玩家。']],
  extraName:'黃金糞作獎',secret:'獎座背面有一張退貨單。理由欄寫著「意外很好玩」。珞珞用紅筆在下面補了一句「退貨失敗，只好又玩了八十小時」。'},
 {name:'諾琳',room:'緋紅錄音室',title:'開唱前的七秒',color:'#b56160',at:530,
  prop:[710,235,'檢查舊麥克風'],play:[263,254,'修復盤帶'],extra:[899,294,'推開混音器'],
  lines:[
  '先等一下。誰又把「上班好累」剪成開台音效了？我都已經從異世界來到這裡了，怎麼還是得打卡啊。',
  '我在找第一次開台的母帶。開唱前面多了七秒，當時我一直捨不得剪。今天只剩四截，連順序都亂了。',
  '右邊那支麥克風還留著當晚的場記。替我讀一下吧。我怕那七秒裡，其實只有我一個人。'],
  clue:'麥克風底座貼著一張請假單，背面記著「聽到末班車鈴，我衝進大雨。到門口敲了三下，裡面的人還在洗麻將。」四段聲音，全錄下來了。',
  tool:'把七秒接回去',hint:'照場記排好車鈴、雨聲、敲門、洗牌。靜音也能依照字幕完成。',
  won:'最後一張牌落桌。接著，錄音裡有人拖開一張椅子。「大狼回來了，先等她把外套脫了再開始。」',
  question:'原來那時候，我連一句「我回來了」都還沒講，他們就認得我敲門的聲音。重播的時候，這七秒要留在哪裡？',
  options:[['留在開場','那我每次上班回來，都能先聽見有人等我。好啦，外套掛好，今天也準時開台。','七秒的序幕','門一響，我們就知道是你。'],['留到散場後','片尾大家都走光了，還有這七秒送最後一個人回家。這安排我喜歡。','散場的回音','最後離開的人，也有聲音作伴。']],
  extraName:'加班靜音鍵',secret:'混音器最右邊有個寫著「主管」的推桿，已經被推到最低。諾琳瞄了你一眼。「那個，麻煩維持原狀。謝謝。」'},
 {name:'大梅',room:'彎月唱遊室',title:'沒進洞的那一桿',color:'#ba8871',at:471,
  prop:[228,273,'問問綿羊'],play:[749,278,'挑戰迷你高爾夫'],extra:[544,197,'轉動風車'],
  lines:[
  '噓，你有沒有聽到橋下面在咕嚕咕嚕？……啊，那是我的肚子。先不要跟別人說。',
  '以前我從難聊漁港出發，說好要一桿打進快樂森林。結果球掉進溪裡，後面排隊的人一個接一個跑過來。',
  '我以為大家在催我，連飯都忘了吃就跑掉了。那隻綿羊一直守著我的球，你可以幫我問牠，那天後來怎麼了嗎？'],
  clue:'綿羊把一顆白球推過來。球上有好多人的簽名，還畫了一張很小的地圖。有人在溪上搭了座木橋，橋的另一頭，就是快樂森林的紅旗。',
  tool:'彎月溪的第十八洞',hint:'點紅旗瞄準，讓白球越過木橋。落水也沒關係，可以再試。',
  won:'白球滾進洞裡，一張摺了好幾次的照片彈了出來。每個排隊的人手上都拿著一塊木板，綿羊在最前面扛著兩根釘子。',
  question:'原來他們全跑去幫我蓋橋了！那我要在橋頭放個東西，給下一個打到想跑掉的人。你覺得放什麼？',
  options:[['擺一碗熱白飯','一碗要怎麼夠？我去加煮一鍋。球可以慢慢撿，飯要趁熱吃。','橋頭的白飯','先吃飽，下一桿我們陪你打。'],['寫一塊休息中的牌子','好，背面我來寫。「休息多久都沒關係，回來不用重新排隊。」','木橋的告示牌','你回來的時候，還是輪到你。']],
  extraName:'風車便當',secret:'風車每轉一圈，就會送出一顆小飯糰。你正想數它能轉幾圈，大梅已經把便當盒放在出口等了。'},
 {name:'CC',room:'湖畔畫室',title:'毛球的第五扇窗',color:'#7299b4',at:533,
  prop:[276,298,'查看繪圖板'],play:[799,238,'修補湖畔畫布'],extra:[932,369,'摸摸貓抱枕'],
  lines:[
  '你進來得正好。你看，畫裡的毛球會跟著游標跑，眼睛也會眨。可是每次關掉直播，它就自己跑去湖邊了。',
  '我撿木頭、搬石頭，替大家蓋了一間屋子。我畫了四扇窗，每一扇都有人了。牠大概以為裡面滿了吧。',
  '剛才牠把畫拆成九塊。我在左邊的繪圖板看見一行很小的字，能幫我看看牠想改哪裡嗎？'],
  clue:'繪圖板最底下藏著名叫「不要合併」的圖層。一顆毛球用歪歪的線寫著「第五扇窗畫低一點，我就能自己看見裡面了」。旁邊沾著餅乾屑。',
  tool:'湖畔小屋拼圖',hint:'點兩塊畫布就能交換。月亮在左上，毛球在右下，湖面在最下排。',
  won:'最後一塊畫布歸位。屋子低處多了一格暖光，剛好映出一雙小小的眼睛。毛球沒有往屋裡跑，牠在等你走過來。',
  question:'我有個想法。這次讓毛球自己決定什麼時候回來。你想在牠的窗邊多畫一點什麼？',
  options:[['一盞整夜不熄的燈','那我把燈光分一層。等大家都關台了，這一層還是亮的。','窗邊的夜燈','就算關台，這盞燈也會亮著。'],['兩塊剛烤好的餅乾','兩塊啊。那一塊留給毛球，另一塊給你。別動，我把你們也一起畫進去。','兩塊手工餅乾','你也在我的畫裡，有發現嗎？']],
  extraName:'裝睡的毛球',secret:'抱枕下面有顆白色毛球打了個噴嚏。CC 在畫布角落畫了一條小毯子，下一秒，抱枕上就多了一團暖烘烘的隆起。'}
];
const newPart=()=>({stage:0,choice:-1,found:false,intro:0});
const night=(()=>{
 let n=read('.night2')||{};
 if(!Array.isArray(n.parts)||n.parts.length!==4||!n.parts.every(p=>p&&[0,1,2,3,4].includes(p.stage)&&(p.stage<4||[0,1].includes(p.choice))))return {parts:cast.map(newPart),room:-1,final:-1,x:375};
 return n
})();
function saveNight(){write('.night2',night)}
function inNight(){return playing&&state.room>=3&&state.room<=7}
function doneCount(){return night.parts.filter(n=>n.stage===4).length}
function finds(){return night.parts.filter(n=>n.found).length}
function castIndex(){return state.room-3}
function nightPlace(){return state.room===7?'晨光中庭':cast[castIndex()].room}
function nightTime(){return state.room===7?'04:59':['00:17','01:26','02:48','03:35'][Math.min(3,doneCount())]}
function inviteLabel(){
 const n=defaultStop();
 $('invitation').textContent='五夜導覽';
 $('startText').textContent=n===5?'回到月台':(n===0&&read('')||n===1&&night.room>=3||n>1&&roomPair(n).some(p=>p.step>0)?'繼續':'走進')+nightNumbers[n];
 $('stubs').disabled=false
}
function enterWing(i){
 if(busy||i===4&&doneCount()<4)return;
 save();const here=night.room===i+3;
 state={...makeState(),room:3+i,x:here&&Number.isFinite(night.x)?walkX(night.x,3+i):i===4?500:375};
 playing=true;stopWalk();facing=1;journey=10;instant=true;
 $('stage').className='';$('cover').hidden=true;
 $('route').hidden=$('book').hidden=$('pause').hidden=false;
 $('book').classList.remove('new');closeBox();soundStart();ring();
 $('fade').classList.add('up');busy=true;
 setTimeout(()=>{busy=false;$('fade').classList.remove('up');
  if(!storageOK)notice('目前無法儲存進度，請保持遊戲開啟');
  if(i===4&&night.final<0)startFinal();
  else if(i<4&&!night.parts[i].stage&&!night.parts[i].intro)go(getSpot('npc'))
 },335)
}
const filmStars=n=>[0,1,2,3].map(j=>'<i class="'+(j<n?'on':'')+'"></i>').join('');
function chapters(){
 if(busy)return;
 save();let n=doneCount();
 let body='<div class="synopsis">'+(n===4?'底片都顯影了。天亮前，在中庭見。':'四個人，五個位置。收齊四張底片，在天亮前赴一場約。')+'</div><div class="portraits">';
 cast.forEach((c,i)=>{
  let p=night.parts[i],label=p.stage===4?'已顯影':p.stage||p.intro?'繼續故事':'開始故事';
  body+='<button class="guest" style="--trim:'+c.color+';--wall:url(../art/'+wings[i]+'.webp)" aria-label="'+c.name+'，'+c.title+'，'+label+'"><span class="tabmark">'+(p.found?'✦　':'')+label+'</span>'+portraits[i]+'<span class="byline"><b>'+c.name+'</b><span>'+c.title+'</span></span></button>'
 });
 body+='</div><div class="filmline">'+filmStars(n)+'<span>底片　'+n+' / 4</span><em></em><span>彩蛋　'+finds()+' / 4</span></div>';
 let options=n===4?[[night.final>=0?'重返中庭':'前往中庭',()=>enterWing(4),true,'pin']]:[];
 if(night.final>=0)options.push(['查看合照',()=>showPrint(chapters),false,'book']);
 dialog('chapters','麻吉之夜',body,options,{over:'第二夜　／　AFTER HOURS'});
 panel.querySelectorAll('.guest').forEach((b,i)=>b.onclick=()=>enterWing(i))
}
function nightSpots(){
 if(state.room===7)return [hot('doors',77,303,'返回選角廳',133,[0,126,167,440]),hot('tree',500,ground(7)-heroHeight[7]-29,night.final<0?'中庭的約定':'再拍一張',500,[442,90,558,450]),hot('bench2',897,354,'查看長椅',834,[801,299,990,450])];
 const i=castIndex(),p=night.parts[i],c=cast[i];
 const spot=(id,point,start,taken,box)=>Object.assign(hot(id,...point,start,box),{taken});
 return [hot('doors',65,261,'返回選角廳',124,[0,135,125,453]),
 spot('extra',c.extra,clamp(c.extra[0]-55,85,910),p.found,[c.extra[0]-54,c.extra[1]-60,c.extra[0]+60,c.extra[1]+53]),
 spot('npc',[c.at,guestFloor-guestHeight[i]-29,'與'+c.name+'交談'],c.at-102,p.stage===4,[c.at-54,guestFloor-guestHeight[i],c.at+57,guestFloor+4]),
 spot('prop',c.prop,c.prop[0]+73,p.stage>=2,[c.prop[0]-80,c.prop[1]-75,c.prop[0]+83,c.prop[1]+100]),
 spot('play',c.play,c.play[0]+(i===1?85:-80),p.stage>=3,[c.play[0]-100,c.play[1]-98,c.play[0]+103,c.play[1]+145])]
}
function nightMission(){
 if(state.room===7)return ['tree',night.final>=0?'重拍中庭合照':'赴中庭之約'];
 const i=castIndex(),p=night.parts[i],c=cast[i];
 return [['npc','找'+c.name+'聊聊'],['prop',c.prop[2]],['play',c.play[2]],['npc','告訴'+c.name+'你的選擇'],['doors',doneCount()===4?'前往晨光中庭':'挑選下一段故事']][p.stage]
}
function approach(id){closeBox();go(getSpot(id))}
function track(){const [id]=nightMission();if(id==='doors'&&doneCount()===4)return enterWing(4);approach(id)}


// Continue at the last line reached if a conversation is closed halfway through.
function chat(i,text,buttons,opts={}){
 talk(cast[i].name,'「'+text.replaceAll('「','『').replaceAll('」','』')+'」',buttons,state.room===7?atriumX[i]:cast[i].at,{over:cast[i].title,...opts})
}
function introduce(i){
 const c=cast[i],p=night.parts[i],k=p.intro||0;
 const next=()=>{p.intro=k+1;if(p.intro===c.lines.length){p.stage=1;save();approach('prop')}else {save();introduce(i)}};
 chat(i,c.lines[k],[[k===2?c.prop[2]:'繼續',next,true]])
}
function nightEvent(id){
 if(id==='doors')return chapters();
 if(id==='tree')return startFinal();
 if(id==='bench2')return talk('長椅上的留言',finds()===4?'四張小紙條排在一起，剛好湊成一句話。「星期天、晚上八點、老地方、等你。」最後面畫了一顆睡到流口水的毛球。':'長椅下有四張小紙條，露出幾個字。找齊四間房裡的彩蛋，就能看懂上面的留言。',[['回到樹下',()=>approach('tree'),true],['角色篇章',chapters]],890);
 const i=castIndex(),c=cast[i],p=night.parts[i];
 if(id==='extra'){
  if(!p.found){p.found=true;ring();save();$('book').classList.add('new')}
  return dialog('paper',c.extraName,'<p>'+c.secret+'</p><div class="signature">房間彩蛋　'+finds()+' / 4</div>',[['收進手冊',closeBox,true,'book'],['角色篇章',chapters]],{over:c.name+'　／　通往長椅的紙條',pose:11})
 }
 if(!p.stage){
  if(id==='npc')return introduce(i);
  return talk(c.room,'窗邊的'+c.name+'朝你招了招手。',[['去找'+c.name,()=>approach('npc'),true]])
 }
 if(id==='prop'){
  if(p.stage===1){p.stage=2;save();ring()}
  return dialog('paper',c.prop[2],'<p>'+c.clue+'</p>',[['收好線索',closeBox],[c.play[2],()=>approach('play'),true]],{over:c.name+'　／　'+c.title,pose:11})
 }
 if(id==='play'&&p.stage>=2)return miniGame(i,p.stage>2);
 if(p.stage<3){
  return chat(i,p.stage===1?c.lines[2]:c.hint,[['一起去看看',track,true],['待會再來',closeBox]])
 }
 if(p.stage===3)return decide(i);
 return chat(i,c.options[p.choice][1],[['查看底片',()=>negative(i),true],['再玩一次',()=>miniGame(i,true)],['換個回答',()=>decide(i)]])
}
function miniGame(i,practice=false){
 const c=cast[i],p=night.parts[i];
 dialog('minigame',c.tool,'<div id="toy"></div>',[],{over:c.name+'　／　'+c.title,pose:10});
 const root=$('toy');
 const win=()=>{
  if(!root.isConnected)return;
  if(!practice){p.stage=3;save()}
  ring();
  if(i===3)return cabinReveal(i,practice);
  result(i,practice)
 };
 [mountArcade,mountTape,mountGolf,mountArt][i](root,win)
}
function cabinReveal(i,practice){
 dialog('card','第五扇窗','<img src="../art/cabin.webp" class="cabinArt" alt="月光下的湖畔小屋與毛球">',[['聽聽 CC 怎麼說',()=>result(i,practice),true]],{over:'CC　／　湖畔畫室'})
}
function result(i,practice){
 const c=cast[i];
 talk(c.title,c.won,[[practice?'回到房間':'回去找'+c.name,practice?closeBox:()=>approach('npc'),true]],c.play[0],{pose:11})
}
function decide(i){
 const c=cast[i],p=night.parts[i];
 chat(i,c.question,c.options.map(([label,answer],j)=>[label,()=>{
  p.stage=4;p.choice=j;save();$('book').classList.add('new');ring();
  chat(i,answer,[['收下底片',()=>negative(i),true,'letter']])
 },j===(p.choice<0?0:p.choice)]))
}
function strip(i){
 const c=cast[i],p=night.parts[i];
 return '<div class="negative" style="--wall:url(../art/'+wings[i]+'.webp)">'+portraits[i]+'<div><b>'+c.name+'</b>'+c.options[p.choice][2]+'</div></div>'
}
function negative(i){
 const c=cast[i],n=doneCount();
 dialog('album',c.title,strip(i)+'<p>「'+c.options[night.parts[i].choice][3]+'」</p><div class="filmline">'+filmStars(n)+'<span>已顯影　'+n+' / 4</span></div>',
 [['留在房間',closeBox],n===4?['前往中庭',()=>enterWing(4),true,'pin']:['選下一篇',chapters,true,'letter']],{over:'麻吉之夜　／　'+c.name,pose:11})
}
function nightBook(){
 $('book').classList.remove('new');
 if(state.room===7)return collection();
 const i=castIndex(),c=cast[i],p=night.parts[i];
 let detail=[c.name+'在窗邊等你。',c.lines[2],c.hint,c.won,p.choice>=0?c.options[p.choice][3]:''][p.stage];
 let inner=(p.stage===4?strip(i):'')+'<div class="noteline"><b>'+nightMission()[1]+'</b>'+detail+'</div><button class="hatch">✦　'+(p.found?'重讀彩蛋　'+c.extraName:'尋找彩蛋　'+c.extra[2])+'</button>';
 let options=[['底片冊',collection]];
 if(p.stage>=2&&p.stage<4)options.push(['重讀線索',()=>nightEvent('prop')]);
 if(p.stage===4)options.push(['換個回答',()=>decide(i)]);
 options.push([p.stage===4?nightMission()[1]:'走向目標',track,true]);
 dialog('journal',c.title,inner,options,{over:'旅人手冊　／　'+c.name,pose:11});panel.querySelector('.hatch').onclick=()=>approach('extra')
}
function collection(){
 const n=doneCount();
 let inner='<div class="reels">'+cast.map((c,i)=>{
  const p=night.parts[i];return '<button data-wing="'+i+'"><div>'+portraits[i]+'</div><span><b>'+c.name+'　'+(p.stage===4?c.options[p.choice][2]:'尚未顯影')+'</b><small>'+(p.found?'✦ '+c.extraName:'彩蛋提示　'+c.extra[2])+'</small></span></button>'
 }).join('')+'</div>';
 let btns=[['角色篇章',chapters]];
 if(n===4)btns.push(night.final>=0?['查看合照',()=>showPrint(collection),true]:['前往中庭',()=>enterWing(4),true]);
 dialog('album','底片冊',inner,btns,{over:'底片　'+n+' / 4　　彩蛋　'+finds()+' / 4'});
 panel.querySelectorAll('[data-wing]').forEach(b=>b.onclick=()=>enterWing(+b.dataset.wing))
}
function nightPause(){
 dialog('pause','稍作停留','<p class="sm">'+nightPlace()+'　·　'+(storageOK?'進度已存在這個瀏覽器':'此瀏覽器目前無法儲存')+'</p>',[
 ['繼續探索',closeBox,true,'play'],['角色篇章',chapters,false,'letter'],['遊玩方式',()=>help(nightPause),false,'pad'],['回到標題',menu],
 ...(state.room===7?[]:[['重玩這一篇',()=>{const i=castIndex();dialog('reset','重玩這一篇','<p>重新體驗'+cast[i].name+'的故事？這一篇的底片和選擇將重設。彩蛋、其他角色與第一夜的進度都會保留。收回底片後可以再拍合照。</p>',[['取消',nightPause],['確認重玩',()=>{night.parts[i]={...newPart(),found:night.parts[i].found};night.final=-1;state.x=375;save();enterWing(i)},true]],{onClose:nightPause})}]])
 ],{over:'第二夜　／　麻吉之夜',stack:true})
}
function startFinal(line=-1){
 const earlier=read('');
 if(line===-1)return talk('中庭的約定',earlier?.ending&&memories[earlier.reply]?'樹下的相機壓著第一夜那張「'+memories[earlier.reply][0]+'」的票根。相機背後有你的字跡。「這次也由我來拍吧。」':'長椅上放著一台老相機。前四張底片裡，每個人身旁都空了一個位置。你照習慣拿起相機，退到鏡頭後面。',[['舉起相機',()=>startFinal(0),true]],492);
 if(line<4){
  const c=cast[line],m=c.options[night.parts[line].choice];
  const words=['等一下，你怎麼又跑去拿相機啦？我剛剛說了，','腳架我架好了。你走過來就好。','再往中間一點！還記得橋邊寫的嗎？','第五個位置一直都是你的。'][line];
  return chat(line,words+m[3],[[line===3?'走進鏡頭':'繼續',()=>startFinal(line+1),true]],{over:'晨光中庭　／　04:59'})
 }
 talk('第五個位置','你終於走到他們之間。快門倒數，大家都望向你。要在這張照片背面寫下什麼？',
 [['下個星期天，老地方見。',()=>expose(0),true],['這一刻，留給晚到的人。',()=>expose(1)]],500)
}
function expose(k){
 night.final=k;save();ring();
 $('stage').classList.add('exposed');setTimeout(()=>$('stage').classList.remove('exposed'),680);
 const extra=finds()===4?'四張紙條也在晨光裡透了出來。「星期天，晚上八點，老地方，等你。」':'';
 talk('清晨五點', (k===0?'第一班電車的鈴響了。以前都是你喊一、二、三，這次，你笑得連眼睛都沒來得及睜開。':'有人在門口小聲說「我是不是來晚了？」五個人同時回頭。這次，換你先說「歡迎光臨」。')+extra,[['沖洗合照',()=>showPrint(),true]],500)
}


function groupPrint(){
 const photo=document.createElement('canvas');photo.width=1600;photo.height=1250;
 const g=photo.getContext('2d');
 function print(text,x,y,size,col='#48291a',normal=false){
  g.font=size+'px '+(normal?'Georgia':'Hall')+',serif';g.fillStyle=col;g.fillText(text,x,y)
 }
 g.fillStyle='#ffecc6';g.fillRect(0,0,1600,1250);
 g.save();g.translate(32,32);g.scale(1.536,1.536);g.beginPath();g.rect(0,0,1000,546);g.clip();g.drawImage(images.tree,0,0,1000,562.5);
 for(const i of [0,3,1,2])friend(g,i,[218,354,651,787][i],469+(i===1||i===2?6:0),[249,252,241,259][i],i<2?-1:1);
 g.save();g.translate(505,488);g.fillStyle='#16081399';g.beginPath();g.ellipse(0,-1,47,9,0,0,2*Math.PI);g.fill();
 const height=262,width=height*images.smile.naturalWidth/images.smile.naturalHeight;
 g.drawImage(images.smile,-width*.49,-height+1,width,height);g.restore();
 const shade=g.createLinearGradient(0,470,0,546);shade.addColorStop(0,'#06112800');shade.addColorStop(1,'#061128d6');g.fillStyle=shade;g.fillRect(0,470,1000,76);
 print('伍 輪 奇 物 博 物 館　　／　　晨 光 中 庭',26,525,14,'#fff0cd');print('S U N    ·    0 5 : 0 0',843,525,13,'#fff0cd',true);
 if(finds()===4){g.save();g.translate(908,89);g.rotate(.15);g.strokeStyle='#ffe29c';g.lineWidth=2;g.beginPath();g.arc(0,0,59,0,2*Math.PI);g.arc(0,0,53,0,2*Math.PI);g.stroke();g.textAlign='center';print('全 彩 蛋',0,-3,16,'#fff3c7');print('✦  4 / 4  ✦',0,20,15,'#fff3c7');g.restore()}
 g.restore();
 print('麻吉之夜',63,957,61);print(night.final===0?'下個星期天，老地方見。':'這一刻，留給晚到的人。',360,949,33,'#813a2b');print('AFTER HOURS   /   II',1250,947,27,'#925b3a',true);
 g.strokeStyle='#b88559';g.lineWidth=2;g.beginPath();g.moveTo(65,989);g.lineTo(1535,989);g.stroke();
 for(let j=0;j<4;j++){
  const x=65+j%2*762,y=1060+Math.floor(j/2)*99,p=night.parts[j],c=cast[j];
  print(c.name,x,y,33,'#823127');print(c.options[p.choice][3],x+110,y,28)
 }
 return photo
}
function attachDownload(url,filename){
 // The link must be ready as soon as it appears, even on the first touch.
 const bytes=Uint8Array.from(atob(url.split(',')[1]),ch=>ch.charCodeAt(0));
 const path=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
 const btn=panel.querySelector('.act.hot'),a=document.createElement('a');a.className='act hot';a.innerHTML=btn.innerHTML;
 a.download=filename+'.png';a.href=path;btn.replaceWith(a);
 const observer=new MutationObserver(()=>{if(!a.isConnected){URL.revokeObjectURL(path);observer.disconnect()}});
 observer.observe(panel,{childList:true})
}
function showPrint(back=closeBox){
 const photo=groupPrint(),url=photo.toDataURL('image/png');
 dialog('card','第五個位置','<img alt="珞珞、諾琳、旅人、大梅與 CC 在中庭的合照" src="'+url+'"><small class="sm">'+(finds()===4?'全彩蛋紀念章已蓋好。':'集齊彩蛋能再蓋一枚章。')+'也可長按合照存圖。</small>',[['角色篇章',chapters],['第三夜',()=>enterStop(2)],['儲存合照',()=>{},true,'download']],{over:'第二夜　／　完',onClose:back});
 attachDownload(url,'伍輪_麻吉之夜_'+(night.final?'留給晚到的人':'星期天見'))
}
