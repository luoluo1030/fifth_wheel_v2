'use strict';
const endRoom=14, afterIndex=()=>state.room-8, inAfter=()=>playing&&state.room>=8;
const later=(()=>{
 const saved=read('.return')||{};
 const parts=afterStories.map((_,i)=>{
  const p=saved.parts?.[i];
  return p&&Number.isInteger(p.step)&&p.step>=0&&p.step<=4&&(p.step!==4||[0,1].includes(p.choice))?
   {step:p.step,choice:p.choice,found:!!p.found}:{step:0,choice:-1,found:false};
 });
 return {parts,room:saved.room,x:saved.x,endings:finaleNames.map((_,i)=>!!saved.endings?.[i]),ending:saved.ending??-1};
})();
const oldTicket=()=>read('')||{}, allAfter=()=>later.parts.every(p=>p.step===4);
const fiveNights=()=>!!oldTicket().ending&&night.final>=0&&allAfter();
const extraCount=()=>later.parts.filter(p=>p.found).length;
const extrasTotal=()=>extraCount()+finds()+(oldTicket().stamps||[]).filter(Boolean).length;
const saveLater=()=>write('.return',later);
const lateNumber=i=>nightNumbers[2+Math.floor(i/2)];
const roomPair=n=>later.parts.slice((n-2)*2,(n-1)*2);
function nightFinished(n){
 if(n===0)return !!oldTicket().ending;
 if(n===1)return night.final>=0;
 return roomPair(n).every(p=>p.step===4)
}
function nightOf(room){return room<3?0:room<8?1:room===14?5:2+Math.floor((room-8)/2)}
function defaultStop(){
 let n=read('.place');
 if(!Number.isInteger(n)||n<0||n>5)n=later.room>=8?nightOf(later.room):night.room>=3?1:0;
 if(n===5)return allAfter()?5:2;
 if(!nightFinished(n))return n;
 for(let j=n+1;j<=4;j++)if(!nightFinished(j))return j;
 if(allAfter()&&!later.endings.some(Boolean))return 5;
 const left=nightTitles.findIndex((_,i)=>!nightFinished(i));
 return left<0?5:left
}
function stopLabel(n){
 if(n===0)return oldTicket().ending?'已寄出回信':oldTicket().letter?'已收到來信':'電車月台';
 if(n===1)return night.final>=0?'已留下合照':'底片　'+doneCount()+' / 4';
 return '紀念章　'+roomPair(n).filter(p=>p.step===4).length+' / 2'
}
function enterStop(n){
 if(n===0)return startGame();
 if(n===1)return chapters();
 if(n===5)return openDawn();
 const i=(n-2)*2;
 const last=later.room-8;
 if((last===i||last===i+1)&&later.parts[last].step<4)return enterLate(last);
 const next=roomPair(n).findIndex(p=>p.step!==4);
 if(next===-1)return afterPair(i);
 enterLate(i+next)
}
function wayfinder(){
 if(busy)return;
 save();
 const pics=['platform','tree','records','den','office'],focus=[.307,.5,.782,.79,.78];
 const route=['月台・大廳・郵務室','四人故事・晨光中庭','遊戲收藏館・黑膠唱片館','藏書閣・小夥伴起居室','實況房・館長辦公室'];
 const n=defaultStop();
 const cards=nightTitles.map((t,i)=>`<button class="stop ${i===n?'ongoing':''}" style="--art:url(../art/${pics[i]}.webp);--focus:${focus[i]*100}%" aria-label="${nightNumbers[i]}，${t}"><i></i><span class="roman">${nightNumbers[i]}</span><span class="stopName"><b>${t}</b><em>${route[i]}</em></span><span class="check">${nightFinished(i)?'✦　':''}${stopLabel(i)}</span></button>`).join('');
 const progress=nightTitles.filter((_,i)=>nightFinished(i)).length;
 dialog('map','五夜導覽','<p class="mapinfo">自由選擇起點　／　已走完 '+progress+' 夜</p><div class="maprail">'+cards+'</div>',[
 ['紀念冊',()=>album(wayfinder),false,'book'],[allAfter()?'終章・天亮以前':'終章線索',openDawn,true,'tram']
 ],{over:'伍輪奇物博物館　／　AFTER HOURS'});
 panel.querySelectorAll('.stop').forEach((el,i)=>el.onclick=()=>enterStop(i));
}
function openDawn(){
 if(allAfter())return enterLate(6);
 const missing=later.parts.findIndex(p=>p.step!==4);
 dialog('journal','天亮以前','<p>月台的鐘還沒走到清晨。去第三夜到第五夜找齊六枚紀念章，就能搭上回程電車。</p>'+markGrid(false)+'<p class="sm">五夜的故事都完成時，月台上還有第三個選擇。</p>',[['回到導覽',wayfinder],['前往'+afterStories[missing].room,()=>enterLate(missing),true]],{over:'終章　／　05:10',onClose:wayfinder})
}
function enterLate(i){
 if(busy||i<0||i>6||i===6&&!allAfter())return;
 save();const room=i+8,here=later.room===room&&Number.isFinite(later.x);
 const start=i===6?500:afterStories[i].spot-102;
 state={...makeState(),room,x:here?walkX(later.x,room):start};
 playing=true;stopWalk();facing=1;journey=10;instant=true;
 $('stage').className='';$('cover').hidden=true;
 $('route').hidden=$('book').hidden=$('pause').hidden=false;
 $('book').classList.remove('new');closeBox();soundStart();ring();
 $('fade').classList.add('up');busy=true;
 setTimeout(()=>{
  busy=false;$('fade').classList.remove('up');
  if(!storageOK)notice('目前無法儲存進度，請保持遊戲開啟');
  if(i===6){if(!here||later.ending===-1)go(getSpot('farewell'));return}
  const step=later.parts[i].step;
  if(!step||step===3)go(getSpot('friend'))
 },340)
}
function lateSpots(){
 const i=afterIndex();
 if(i===6)return [hot('train',255,243,'查看回程車票',207,[0,115,370,420]),hot('farewell',500,183,'赴最後的約定',500,[389,140,639,424]),hot('exits',870,252,'五夜導覽',829,[772,98,1000,434])];
 const a=afterStories[i],p=later.parts[i];
 const point=(id,arr,stand,w,h,used)=>Object.assign(hot(id,...arr,stand,[arr[0]-w,arr[1]-h,arr[0]+w,arr[1]+h]),{taken:used});
 return [hot('exits',58,262,'五夜導覽',118,[0,90,126,440]),
  point('hidden',a.extra,a.extra[0]-53,53,61,p.found),
  Object.assign(hot('friend',a.spot,guestFloor-guestHeight[a.who]-29,'與'+cast[a.who].name+'交談',a.spot-102,[a.spot-52,guestFloor-guestHeight[a.who],a.spot+57,456]),{taken:p.step===4}),
  point('hint',a.clue,a.clue[0]+69,91,100,p.step>=2),
  point('puzzle',a.play,a.play[0]-83,108,122,p.step>=3)]
}
function lateMission(){
 const i=afterIndex();
 if(i===6)return ['farewell',later.ending<0?'和大家道別':'重看月台結局'];
 const a=afterStories[i],s=later.parts[i].step,name=cast[a.who].name;
 return [['friend','找'+name+'聊聊'],['hint',a.clue[2]],['puzzle',a.play[2]],['friend','回去找'+name],['exits',nextLabel(i)]][s]
}
function nextLabel(i){
 if(allAfter())return '前往清晨月台';
 const j=nextRoom(i);return '前往'+afterStories[j].room;
}
function nextRoom(i){
 for(let n=1;n<=6;n++){let j=(i+n)%6;if(later.parts[j].step!==4)return j}
 return 6
}
function followLate(){
 const [id]=lateMission();
 if(id==='exits')return enterLate(nextRoom(afterIndex()));
 approach(id)
}
function lateEvent(id){
 const i=afterIndex();
 if(id==='exits')return wayfinder();
 if(id==='farewell')return finale();
 if(id==='train')return departureTicket();
 const a=afterStories[i],p=later.parts[i],actor=cast[a.who].name;
 const speak=(t,b)=>talk(actor,'「'+t.replaceAll('「','『').replaceAll('」','』')+'」',b,a.spot,{over:lateNumber(i)+'　／　'+a.title});
 if(id==='hidden')return extraPage(i,closeBox);
 if(id==='friend'){
  if(p.step===4)return speak(a.opts[p.choice][1],[[nextLabel(i),followLate,true],['換個回答',()=>chooseMemory(i)],['再玩一次',()=>playLate(i)]]);
  if(p.step===3)return chooseMemory(i);
  if(p.step>0)return speak(p.step===1?a.intro:a.hint,[[lateMission()[1],followLate,true],['待會再來',closeBox]]);
  const start=()=>{p.step=1;save();approach('hint')};
  const remembered=night.parts[a.who].stage===4;
  const lines=remembered?['還記得上次嗎？',()=>speak(a.echo,[[a.clue[2],start,true]])]:null;
  return speak(a.intro,[[a.clue[2],start,true],...(lines?[lines]:[])])
 }
 if(p.step===0)return talk(a.room,'窗邊有人朝你招手。先聽聽'+actor+'想說什麼。',[['走向'+actor,()=>approach('friend'),true]]);
 if(id==='hint'||p.step===1){
  if(id!=='hint')return talk(a.room,'還少一條線索。先找找'+actor+'提過的東西。',[[a.clue[2],()=>approach('hint'),true]]);
  if(p.step===1){p.step=2;save();ring()}
  return dialog('paper',a.clue[2],'<p>'+a.clueText+'</p>',[['先收好',closeBox],[a.play[2],()=>approach('puzzle'),true]],{over:a.room+'　／　線索',pose:11})
 }
 if(id==='puzzle')return playLate(i)
}
function playLate(i){
 const a=afterStories[i],p=later.parts[i];
 dialog('minigame',a.game,'<div id="toy"></div>',[],{over:lateNumber(i)+'　／　'+a.room,pose:10});
 const root=$('toy');
 window[a.mount](root,()=>{
  if(!root.isConnected)return;
  if(p.step===2){p.step=3;save();ring()}
  dialog('paper',a.title,'<p>'+a.win+'</p>',[[p.step===4?'回展間':'回去找'+cast[a.who].name,p.step===4?closeBox:()=>approach('friend'),true]],{over:a.room+'　／　解開了',pose:11})
 })
}
function chooseMemory(i){
 const a=afterStories[i],p=later.parts[i];
 talk(cast[a.who].name,'「'+a.ask+'」',a.opts.map(([t,r],k)=>[t,()=>{
  p.choice=k;p.step=4;save();ring();$('book').classList.add('new');
  talk(cast[a.who].name,'「'+r+'」',[['收下紀念章',()=>receipt(i),true,'book']],a.spot,{over:a.title})
 },k===(p.choice<0?0:p.choice)]),a.spot,{over:lateNumber(i)+'　／　'+a.title})
}
function receipt(i){
 const a=afterStories[i],p=later.parts[i],pair=i-i%2;
 const both=later.parts[pair].step===4&&later.parts[pair+1].step===4;
 dialog('journal',a.seal,'<div class="imprint">'+tripMark(i)+'</div><div class="noteline">'+a.room+'　／　'+a.opts[p.choice][2]+'</div><p class="sm">'+(both?['唱片封套裡掉出一張借書卡。卡上有人用鉛筆畫了一隻橘貓。','原來手把是第五個人的。電線另一頭，通往週日的實況房。','八點鐘響，博物館的燈一盞盞暗了。遠方傳來電車聲。'][pair/2]:'紀念章已收進五夜紀念冊。')+'</p>',[['留在這裡',closeBox],[nextLabel(i),followLate,true]],{over:lateNumber(i)+(both?'　／　完':'　／　紀念章')})
}
function extraPage(i,back){
 const a=afterStories[i],p=later.parts[i];
 if(!p.found){p.found=true;saveLater();ring();$('book').classList.add('new')}
 dialog('paper',a.secret,'<p>'+a.note.replace('\n','<br>')+'</p><div class="signature">展間彩蛋　'+extraCount()+' / 6</div>',[['收好',back,true]],{over:a.room+'　／　彩蛋',pose:11,onClose:back})
}
function afterPair(i){
 const j=i-i%2;
 dialog('pair',nightTitles[2+j/2],'<div class="duet">'+[j,j+1].map(k=>'<button data-chamber="'+k+'" style="--scene:url(../art/'+afterStories[k].art+'.webp)"><span>'+afterStories[k].room+'</span><b>'+afterStories[k].title+'</b></button>').join('')+'</div>',[['五夜導覽',wayfinder],[nextLabel(i),()=>enterLate(nextRoom(i)),true]],{over:lateNumber(j)+'　／　重遊',onClose:wayfinder});
 for(const el of panel.querySelectorAll('[data-chamber]'))el.onclick=()=>enterLate(+el.dataset.chamber)
}
function afterJournal(){
 const i=afterIndex();if(i===6)return album(closeBox);
 const a=afterStories[i],p=later.parts[i];
 const help=['和窗邊的'+cast[a.who].name+'說說話。',a.intro,a.hint,a.win,p.step===4?a.opts[p.choice][1]:''][p.step];
 const more=p.step===4?[['重玩謎題',()=>playLate(i)]]:[];
 dialog('journal',a.title,'<div class="noteline"><b>'+lateMission()[1]+'</b>'+help+'</div><button class="hatch">'+(p.found?'回看彩蛋　'+a.secret:'尋找彩蛋　'+a.extra[2])+'</button>',[['紀念冊',()=>album(afterJournal)],...more,[p.step===4?nextLabel(i):'走向目標',followLate,true]],{over:lateNumber(i)+'　／　'+a.room,pose:11});
 panel.querySelector('.hatch').onclick=()=>approach('hidden')
}
function afterPause(){
 dialog('pause','稍作停留','<p class="sm">'+$('place').textContent+'　·　'+(storageOK?'進度已存在這個瀏覽器':'目前無法儲存')+'</p>',[['繼續探索',closeBox,true,'play'],['五夜導覽',wayfinder],['紀念冊',()=>album(afterPause)],['遊玩方式',()=>help(afterPause)],['回到標題',menu]],{over:'AFTER HOURS',stack:true})
}


function markGrid(click=true){
 return '<div class="stampRail">'+later.parts.map((p,i)=>{
  const won=p.step===4,tag=click?'button':'div';
  return '<'+tag+' class="stampStop'+(won?' inked':'')+'" data-trip="'+i+'">'+tripMark(i)+'<span>'+(won?afterStories[i].seal:afterStories[i].room)+'</span></'+tag+'>'
 }).join('')+'</div>'
}
function album(back=closeBox){
 const count=extrasTotal(),a=oldTicket(),paper=a.ending,photo=night.final>=0;
 const section='<div class="postbox"><button id="early" style="--art:url(../art/platform.webp)"><b>第一夜</b>'+(paper?'查看紀念票':'前往寄信')+'</button><button id="second" style="--art:url(../art/tree.webp)"><b>第二夜</b>'+(photo?'查看合照':'前往蒐集底片')+'</button></div>';
 const endings=later.endings.map((ok,j)=>'<button class="archiveRow" data-last="'+j+'"><span>0'+(j+1)+'</span>'+(ok?finaleNames[j]:j===2&&!fiveNights()?'走完五夜後解鎖':'前往月台探索')+'<b>'+(ok?'回看':'未收錄')+'</b></button>').join('');
 dialog('shelf','五夜紀念冊',section+'<h3>展間紀念章　'+later.parts.filter(p=>p.step===4).length+' / 6</h3>'+markGrid()+'<button class="hatch" id="secrets">尋寶筆記　'+count+' / 13'+(extraCount()===6?'　✦ 附隱藏短篇':'')+'</button><h3>月台結局　'+later.endings.filter(Boolean).length+' / 3</h3>'+endings,[['五夜導覽',wayfinder,true,'book']],{over:'伍輪典藏　／　SOUVENIRS',onClose:back});
 const reset=()=>album(back);
 $('early').onclick=()=>{if(!paper)return startGame();showOldTicket(reset)};
 $('second').onclick=()=>photo?showPrint(reset):chapters();
 $('secrets').onclick=()=>treasure(reset);
 panel.querySelectorAll('[data-trip]').forEach((el,i)=>el.onclick=()=>{const p=later.parts[i],a=afterStories[i];if(p.step!==4)return enterLate(i);
  dialog('journal',a.seal,'<div class="imprint">'+tripMark(i)+'</div><div class="noteline"><b>'+a.opts[p.choice][0]+'</b>'+cast[a.who].name+'「'+a.opts[p.choice][1]+'」</div>',[['紀念冊',reset],['重遊展間',()=>enterLate(i),true]],{over:lateNumber(i)+'　／　'+a.room,onClose:reset})
 });
 panel.querySelectorAll('[data-last]').forEach((el,j)=>el.onclick=()=>later.endings[j]?lastCard(j,reset):openDawn())
}
function showOldTicket(back){
 const data=oldTicket(),url=makeTicket(data).toDataURL('image/png');
 dialog('card','明天的回音','<img alt="第一夜的紀念票" src="'+url+'">',[['紀念冊',back],['儲存紀念票',()=>{},true,'download']],{over:'第一夜　／　完',onClose:back});
 attachDownload(url,'伍輪_閉館之後_第一夜')
}
function treasure(back){
 const a=oldTicket();
 const one=['月台長椅','窗邊地球儀','郵務室信格'].map((t,i)=>(a.stamps?.[i]?'✦ ':'◇ ')+t).join('　');
 const two=cast.map((c,i)=>(night.parts[i].found?'✦ '+c.extraName:'◇ '+c.extra[2])).join('　');
 const list=afterStories.map((c,i)=>'<button class="archiveRow" data-note="'+i+'"><span>'+(later.parts[i].found?'✦':'◇')+'</span>'+(later.parts[i].found?c.secret:c.extra[2])+'<b>'+c.room+'</b></button>').join('');
 dialog('shelf','尋寶筆記','<div class="earlyHints"><button id="st1"><b>第一夜</b>'+one+'</button><button id="st2"><b>第二夜</b>'+two+'</button></div>'+list+'<button id="extraStory" class="hatch" '+(extraCount()!==6?'disabled':'')+'>'+(extraCount()===6?'隱藏短篇　／　第三個標題':'展間彩蛋 '+extraCount()+' / 6　集齊解鎖短篇')+'</button><p class="sm">'+(extrasTotal()===13?'終章明信片已加蓋全彩蛋章。':'集齊十三項，終章明信片會多一枚全彩蛋章。')+'</p>',[['回紀念冊',back,true]],{over:'印章與彩蛋　／　'+extrasTotal()+' OF 13',onClose:back});
 $('st1').onclick=()=>startGame();$('st2').onclick=chapters;
 const again=()=>treasure(back);
 panel.querySelectorAll('[data-note]').forEach((el,i)=>el.onclick=()=>later.parts[i].found?extraPage(i,again):enterLate(i));
 $('extraStory').onclick=()=>dialog('paper','第三個標題','<p>六張小紙條湊成鑰匙。黑歷史檔案室裡，第三張企劃案封面寫著《拜託有人陪我玩一下啦》。</p><p>「那是暫名！」珞珞想把紙收回去。大梅翻到背面，諾琳和 CC 已經在上面簽過名。</p><p>你把自己的名字也寫了上去。最底下一欄，預定發售日被劃掉，改成了「每個星期日」。</p>',[['替大家收好',again,true]],{over:'黑歷史檔案室　／　番外',onClose:again})
}
function departureTicket(){
 dialog('paper','首班車票','<p>從伍輪站出發，清晨五點十分。目的地那一欄留白，取而代之的是六個小小的輪印。</p>'+markGrid(false),[['回到月台',closeBox],['去長椅赴約',()=>approach('farewell'),true]],{over:'ONE WAY　／　05:10'})
}
function finale(line=0){
 const a=oldTicket(),replies=later.parts.map((p,i)=>afterStories[i].opts[p.choice][2]);
 const story=[
 ['清晨的月台',a.ending?'長椅上放著一封信。拆開來，是你第一夜寫的那句話。「'+memories[a.reply][1]+'」紙的另一面多了四行字。':'有人在長椅上留下了一封聯名信。信封上寫著「給那個總是最後一個走的人」。',500],
 ['珞珞','「存檔還叫『'+replies[0]+'』。這次我先把兩支手把都插好了，不許你又用沒位置當藉口。」',277],
 ['諾琳','「那七下掌聲，我照約定放在'+replies[1]+'了。你聽，最後一下，還有我的手拍上去的聲音。」',400],
 ['大梅','「我在『'+replies[3]+'』旁邊留了一個飯糰。喔，那是第二個。第一個被我吃了。」',600],
 ['CC',night.final>=0?'「我在我們那張五人合照背後，畫了'+replies[2]+'。下次想回來，照著畫走就好。」':'「這是我畫的'+replies[2]+'。你把它收好，走遠了也找得到這裡。」',723],
 ['第五個位置','你讀完最後一行。站鐘下，他們四個真的都來了。電車響了兩聲，掌心裡的鑰匙還有一點溫度。',500]
 ];
 if(line<story.length){
  const [name,words,x]=story[line];
  return talk(name,words,[[line===story.length-1?'握緊鑰匙':'繼續',()=>finale(line+1),true],...(line===0&&later.endings.some(Boolean)?[['直接選擇',()=>finale(story.length)]]:[])],x,{over:'終章　／　天亮以前'})
 }
 const paths=[['留下，替下一位旅人開門',()=>finishTrip(0),true],['上車，把車票寄回來',()=>finishTrip(1)]];
 if(fiveNights())paths.push(['把鑰匙插進票根的輪印',()=>finishTrip(2)]);
 dialog('paper','電車要開了','<p>站牌的倒影裡，有人正往這裡跑。你看了看手上的鑰匙。</p>'+(fiveNights()?'<p>第一夜的票根，和第二夜合照背面的輪印，合成了第五個鎖孔。</p>':'<div class="signature">完成五夜，這裡還會有第三個選擇。</div>'),paths,{over:'伍輪站　／　05:10',stack:true})
}
function finishTrip(k){
 later.ending=k;later.endings[k]=true;saveLater();ring();
 const lamp=later.parts[5].choice===0,hello=later.parts[4].choice===0?'歡迎回來！':'還有位子喔。';
 const stories=[
 ['你目送電車駛遠，轉身走回博物館。'+(lamp?'你拉了一下燈繩。玻璃門上立刻映出一張氣喘吁吁的臉。':'你把第五張椅子往後拉，給那個一路跑來的人坐。'),'「我是不是來遲了？」你搖搖頭，把門完全推開。「'+hello+'」'],
 ['你把車票折成一架紙飛機，從半開的車窗送了出去。它繞過站鐘，落在剛跑上月台的那雙手裡。','下一站的玻璃窗起了霧。你在上面寫下「週日八點」。車子一開，博物館方向閃了兩下燈。'],
 ['鑰匙在紙上轉了一圈。票根變成一扇小門，你在門的另一頭看見自己，正淋著雨，猶豫要不要走進第一夜的大廳。','你終於知道那封信是誰寄的。你把合照夾進信封，寫下「'+hello+'」門那頭，年輕一點的你笑了。這一次，五個人一起上了車。']
 ];
 dialog('paper',finaleNames[k],stories[k].map(t=>'<p>'+t+'</p>').join('')+'<div class="signature">閉館之後　／　完</div>',[['收下明信片',()=>lastCard(k,wayfinder),true,'letter']],{over:'ENDING　／　0'+(k+1),onClose:()=>lastCard(k,wayfinder)})
}
function lastCard(k,back){
 const words=later.parts.map((p,i)=>afterStories[i].opts[p.choice][2]);
 const url=farewellCard(k,finaleNames[k],words,extrasTotal()===13).toDataURL('image/png');
 dialog('card',finaleNames[k],'<img alt="五人清晨月台明信片" src="'+url+'"><small class="sm">五夜的最後一張明信片　·　可長按儲存</small>',[['紀念冊',()=>album(wayfinder)],['再選一次',()=>finale(6)],['儲存明信片',()=>{},true,'download']],{over:'伍輪奇物博物館　／　終章',onClose:back});
 attachDownload(url,'伍輪_閉館之後_'+finaleNames[k])
}

