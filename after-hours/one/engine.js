'use strict';
const blank=()=>({
 room:0,x:476,started:false,intros:[],reports:[],choices:[],hidden:[],endings:[],elapsed:0,records:[],
 parts:chapters.map(()=>({heard:false,proof:false,clues:[false,false],done:false,data:{},hint:0,assist:false}))
});
let logbook=read('.case')||blank();
let playing=false,busy=false,moving=false,facing=1,walked=0,state=logbook,target=null,action=null,keys=new Set(),finger=0,lastSave=0;
let spots=[],nearby,lastActive=Date.now();
const current=()=>locations.indexOf(state.room),session=()=>current()>=0?chapterOf(current()):Math.min(4,logbook.reports.length);
const done=i=>!!logbook.parts[i]?.done,solved=()=>logbook.parts.filter(p=>p.done).length;
const number=n=>String(n).padStart(2,'0');
const elapsed=()=>Math.floor(logbook.elapsed/60)+' 分 '+number(logbook.elapsed%60)+' 秒';
const countHidden=()=>logbook.hidden.filter(Boolean).length;
function save(){if(logbook.started)write('.case',logbook)}
function toMenu(){
 save();playing=false;stopWalk();closeBox();$('cover').hidden=false;$('stage').className='cover';$('route').hidden=$('book').hidden=$('pause').hidden=true;
 $('nightStart').disabled=$('start').disabled=$('stubs').disabled=false;
 $('invitation').textContent=!logbook.started?'開始調查':logbook.endings.some(Boolean)&&logbook.room===14?'重返月台':'繼續調查';
 $('stubs').textContent=logbook.started?'調查簿':'五夜地圖';
 $('start').textContent=logbook.started?'新遊戲':'案件提要';
 rain.volume=.32;instant=true
}
function startCase(){
 if(!logbook.started){logbook.started=true;logbook.room=0;logbook.x=476}
 enter(logbook.room,true)
}
function enter(room,resume=false,then=null){
 if(busy)return;
 const i=locations.indexOf(room);
 if(i>=0&&chapterOf(i)>logbook.reports.length||room===14&&logbook.reports.length<5)return;
 const prev=state.room;
 playing=true;stopWalk();facing=1;instant=true;
 state.room=room;state.x=walkX(resume?state.x:room===0?476:(i>=1?actorX(i)-102:500),room);
 if(resume&&firstStaff[i]&&Math.abs(state.x-actorX(i))<50)state.x=actorX(i)-102;
 journey=room===0&&!logbook.parts[0].heard?0:9;
 $('stage').className='';$('cover').hidden=true;
 $('route').hidden=$('book').hidden=$('pause').hidden=false;
 closeBox();soundStart();$('fade').classList.add('up');busy=true;save();
 setTimeout(()=>{
  busy=false;$('fade').classList.remove('up');
  if(!storageOK)notice('僅本次遊玩有效，請保持頁面開啟');
  if(then)return then();if(room===14){if(!logbook.endings.some(Boolean)||prev!==14)finalScene();return}
  const n=session();
  if(!logbook.intros[n])return intro(n);
  if(i>=0&&!logbook.parts[i].heard)go(getSpot('witness'))
 },290)
}
function intro(n,page=0,replay=false){
 const part=nights[n],last=page===part.intro.length-1;
 function exit(){
  if(replay)return journeyMap();
  logbook.intros[n]=true;save();closeBox();
  if(current()>=0)go(getSpot('witness'))
 }
 dialog('prologue',part.title,'<div class="filmstill" style="background-image:url(../art/'+part.art+'.webp)"></div><p>'+part.intro[page]+'</p>',[
  ...(page?[['上一頁',()=>intro(n,page-1,replay)]]:[]),[last?(replay?'回到地圖':'展開調查'):'繼續',last?exit:()=>intro(n,page+1,replay),true]
 ],{over:nth(n)+'　／　'+(page+1)+' of '+part.intro.length,onClose:exit});
}
function newCase(){
 if(!logbook.started)return brief();
 dialog('pause','另開新案？','<p>會清除《零號月台》在此瀏覽器的調查、提示與結局紀錄。原本《閉館之後》的存檔會保留。</p>',[['取消',closeBox],['清除並重新開始',()=>{logbook=state=blank();startCase()},true]],{over:'NEW GAME'})
}
function brief(){
 dialog('paper','遺失的十三分鐘','<p>去年的閉館實況從 23:47 黑到午夜。展覽工作單說，車站停電了。信封裡卻塞著一張沒用過的車票，和一把紅傘。</p><p>五夜之內，替回顧展找回這一段空白。你有十二件機關、四位證人，還有最後決定放映內容的權利。</p><div class="signature">預估 30–60 分鐘　可隨時續玩</div>',[['返回',closeBox],['開始調查',startCase,true]],{over:'伍輪奇物博物館　／　展前委託'})
}
function help(back=closeBox){
 dialog('help','遊玩方式','<div class="howgrid"><span>移動</span><span>點地面或按住左右鍵。鍵盤也能用 A、D。</span><span>調查</span><span>點發光的菱形，或靠近後按 E／空白鍵。左上目標可自動帶路。</span><span>破題</span><span>找齊兩張線索，再操作機關。可隨時回看線索或按順序拆開提示。進度會自動儲存。</span><span>查證</span><span>按書本翻調查簿，按電車去別間展館。每夜回到推理桌，選出兩件證物並下結論。</span><span>支線</span><span>在第二夜四間房裡找出四枚傘牌，可讀到私人留言、解開隱藏結局。</span></div><p class="sm">R 地圖　J 調查簿　M 聲音　Esc 返回</p>',[['知道了',back,true]],{over:'FIELD NOTES',onClose:back})
}
function pause(){
 if(!playing||busy)return;
 dialog('pause','稍作停留','<p class="sm">'+elapsed()+'　／　'+(storageOK?'存檔在這個瀏覽器':'暫時只能保留本次進度')+'</p>',[['繼續調查',closeBox,true,'play'],['展館地圖',journeyMap],['調查簿',()=>journal(pause)],['遊玩方式',()=>help(pause)],['回到標題',toMenu]],{over:'零號月台　／　PAUSE',stack:true})
}
function actorX(i){return i<2?firstStaff[i].at:i<6?cast[i-2].at:afterStories[i-6].spot}
const hot=(id,x,y,title,stand=x-45,box=null,taken=false)=>({id,x,y,title,stand,box,taken});
const getSpot=id=>spots.find(h=>h.id===id);
const currentReport=()=>logbook.reports.length;
const remaining=n=>nights[n].part.filter(j=>!done(j));
const sideSpots=[[148,147,'擦亮獎盃'],[416,340,'翻開歌本'],[769,126,'查看風車'],[116,253,'掀起畫布']];
function scenery(){
 const i=current(),r=state.room;
 if(r===14)return [hot('map',857,227,'展館地圖',798),hot('final',500,177,'決定如何放映',500),hot('secret',220,264,'傘架的鎖',276)];
 if(i<0)return [hot('map',130,300,'展館地圖',199),hot('report',r===1?543:500,268,'核對本夜推理',468),hot('journal',842,266,'調查簿',785)];
 const a=logbook.parts[i],x=actorX(i),staff=firstStaff[i];
 const feet=staff?.floor??guestFloor,top=feet-(staff?.height??guestHeight[witness(i)]);
 const s=[hot('map',62,246,'展館地圖',112),hot('witness',x,top-28,'與'+nameOf(i)+'交談',x-102,[x-42,top,x+42,feet],a.heard&&(!chapters[i].demand||a.proof))];
 for(let k=0;k<3;k++){
  const [px,py]=sites[i][k],title=k<2?P[i].clues[k][0]:taskNames[i];
  s.push(hot(k<2?'c'+k:'machine',px,py,title,px+(px<500?65:-70),[px-55,py-64,px+55,py+78],k===2?a.done:a.clues[k]))
 }
 if(i>=2&&i<=5){const [u,v,t]=sideSpots[i-2];s.push(hot('tag',u,v,t,u+44,[u-49,v-56,u+48,v+66],logbook.hidden[i-2]))}
 return s
}
function mission(){
 const i=current(),n=currentReport();
 if(state.room===14)return ['final','決定如何放映'];
 if(i===-1)return n===5?['next','回到清晨月台']:remaining(n).length?['next','前往'+nth(n)+'調查']:['report','核對本夜推理'];
 const a=logbook.parts[i];
 if(a.done){
  if(n===5)return ['next','回到清晨月台'];
  const j=remaining(n)[0];
  return ['next',j===undefined?'前往推理桌':n===1&&remaining(1).length>1?'選下一位證人':'前往'+rooms[locations[j]]]
 }
 if(!a.heard)return ['witness','找'+nameOf(i)+'談談'];
 if(chapters[i].demand&&!a.proof)return ['witness','向'+nameOf(i)+'出示證物'];
 const k=a.clues.indexOf(false);
 return k<0?['machine','操作'+taskNames[i]]:['c'+k,'找'+P[i].clues[k][0]]
}
function onward(){
 const n=currentReport();if(n>=5)return enter(14);
 const remain=remaining(n);
 if(!remain.length)return takeSeat();
 if(n===1&&remain.length>1)return journeyMap(1);
 enter(locations[remain[0]])
}
function takeSeat(){
 const n=currentReport();if(n>=5)return enter(14);
 if(remaining(n).length)return journeyMap(n);
 if(state.room===nights[n].hub&&playing)return board(n);
 enter(nights[n].hub);setTimeout(()=>{if(!busy&&playing&&!shown&&state.room===nights[n].hub)go(getSpot('report'))},380)
}
function follow(id){
 if(busy)return;
 if(shown)closeBox();
 if(!id)id=mission()[0];
 if(id==='next')return onward();
 go(getSpot(id))
}
function refresh(){
 const [id,task]=mission(),i=current();
 $('place').textContent=rooms[state.room];$('objective').textContent=task;
 $('clock').textContent=state.room===14?'終章':nth(session());
 rain.volume=state.room===14?0:state.room===0?.4:.12;
 $('points').replaceChildren();spots=scenery();nearby=null;
 for(const h of spots){
  const b=document.createElement('button');h.el=b;
  b.className='spot'+(id===h.id?' main':'')+(h.taken?' done':'')+(h.id==='tag'?' extra':'');
  b.innerHTML='<i></i><span><kbd>E</kbd>'+h.title+'</span>';b.ariaLabel=h.title;b.onclick=()=>go(h);$('points').append(b)
 }
 positionSpots();save()
}
function positionSpots(){
 let nearest=null,dist=104;
 for(const h of spots){const d=Math.abs(state.x-h.x);if(d<dist){nearest=h;dist=d}}
 const staff=firstStaff[current()];
 if(staff&&Math.abs(state.x-staff.at)<=104&&!logbook.parts[current()].heard)nearest=getSpot('witness');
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
function use(){if(busy||shown||!playing)return;if(action)return;const m=getSpot(mission()[0]);if(nearby)go(nearby);else if(m)go(m);else follow()}
function updateWalk(dt){
 let dir=finger||Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'));
 const old=state.x;
 const speed=dt*228;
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

function interact(id){
 const i=current();
 if(id==='map')return journeyMap();
 if(id==='journal')return journal();
 if(id==='final')return finalScene();
 if(id==='secret')return secretLock();
 if(id==='report')return board(currentReport());
 if(id==='tag')return readTag(i-2,closeBox,true);
 if(id==='witness')return introduce(i);
 if(id==='c0'||id==='c1')return clueCard(i,+id[1]);
 if(id==='machine'){
  if(!ready(i))return dialog('paper',taskNames[i],'<p>'+(!logbook.parts[i].heard?'先問問'+nameOf(i)+'，這件東西為什麼會在這裡。':chapters[i].demand&&!logbook.parts[i].proof?'對方還在等你拿出證據。':'還有線索留在房間裡。先收齊兩張再試。')+'</p>',[['繼續找',closeBox],[mission()[1],()=>follow(),true]],{over:'調查尚未完成'});
  return done(i)?evidence(i):puzzle(i)
 }
}
function ready(i){const a=logbook.parts[i];return a.heard&&(!chapters[i].demand||a.proof)&&a.clues.every(Boolean)}
function talk(i,words,actions,opts={}){
 const x=actorX(i);
 dialog('talk',nameOf(i),'<p>'+words+'</p>',actions,{x,side:x>615,over:nth(chapterOf(i))+'　／　'+rooms[locations[i]],...opts})
}
function introduce(i){
 const a=logbook.parts[i],c=chapters[i];
 if(a.done)return talk(i,c.after,[['查看證物',()=>evidence(i)],['重玩機關',()=>puzzle(i,true)],['繼續調查',onward,true]]);
 a.heard=true;save();
 if(c.demand&&!a.proof)return talk(i,c.line,[['先離開',closeBox],['出示證物',()=>prove(i),true]]);
 const k=a.clues.indexOf(false);
 talk(i,a.proof?c.reply:c.line,[['自由調查',closeBox],[k===-1?'操作'+taskNames[i]:'找'+P[i].clues[k][0],()=>follow(),true]])
}
function prove(i){
 const c=chapters[i],a=logbook.parts[i];
 const set=i===6?[3,1,5,2,4]:i===7?[4,3,2,6,0]:i===8?[6,4,3,2,5]:[2,5,4,8,1];
 let selected=-1;
 dialog('proof','出示證物','<p class="prompt">'+c.demand+'</p><div class="proofList">'+set.map(k=>'<button data-ev="'+k+'"><span>'+chapters[k].time+'</span>'+chapters[k].title+'</button>').join('')+'</div><div class="statement" id="compare" role="status">點一件證物查看內容，再交給'+nameOf(i)+'。</div>',
 [['回到對話',()=>introduce(i)],['交給'+nameOf(i),()=>{
  if(selected===c.proof){
   a.proof=true;save();ring();introduce(i)
  }else $('compare').textContent=selected===-1?'請先選擇一件證物。':['珞珞轉過兩隻手把。「有人在場，跟有人按下它，是兩件事喔。」','「你要找的東西聽得見，而且就在門邊。」','「有客人跟畫裡有他，是兩件事。找找反光的地方。」','「我要看的是廚房的字跡。送餐的時候有寫要送去哪。」'][i-6]
 },true]],{over:nameOf(i)+'　／　證詞比對',onClose:closeBox});
 for(const btn of panel.querySelectorAll('[data-ev]'))btn.onclick=()=>{selected=+btn.dataset.ev;for(const b of panel.querySelectorAll('[data-ev]'))b.setAttribute('aria-pressed',b===btn);$('compare').textContent=chapters[selected].fact}
}
function clueCard(i,k){
 const a=logbook.parts[i],item=P[i].clues[k];
 if(!a.clues[k]){a.clues[k]=true;ring();save()}
 const action=mission();
 dialog('paper',item[0],'<p>'+item[1]+'</p><div class="signature">已抄入調查簿　'+a.clues.filter(Boolean).length+' / 2</div>',
 [['收好',closeBox],...(done(i)?[]:[[action[1],()=>follow(action[0]),true]])],{over:rooms[state.room]+'　／　現場線索',pose:11})
}
function evidence(i,back){
 const c=chapters[i];
 const mark=i>=6?tripMark(i-6):'<img src="'+(i===0?'tram.svg':i===1?'mail.svg':'../art/'+faces[i-2]+'.webp')+'" alt="">';
 const actions=back?[['返回調查簿',back],['回看線索',()=>lookUp(i,()=>evidence(i,back))],['重訪現場',()=>enter(locations[i]),true]]:[['留在這裡',closeBox],[mission()[1],onward,true]];
 const k=keepsakes.findIndex(c=>c.pair.includes(i)&&c.pair.every(done));
 if(!back&&k!==-1&&logbook.choices[k]==null)actions[1]=['聽兩人聊聊',()=>encounter(k,()=>evidence(i),onward),true];
 dialog('paper',c.title,'<div class="paperhead"><i class="'+(i>=2&&i<=5?'portrait':'')+'">'+mark+'</i><div><strong>'+c.time+'</strong><small>'+rooms[locations[i]]+'　／　'+nameOf(i)+'</small></div></div><div class="noteline">'+c.fact+'</div><p>'+c.after+'</p>',actions,{over:'證物　'+number(i+1)+'　／　'+nth(chapterOf(i)),pose:11,onClose:back||closeBox})
}
$('route').onclick=()=>journeyMap();
$('goal').onclick=()=>follow();
$('book').onclick=()=>journal();
$('pause').onclick=pause;
$('nightStart').onclick=startCase;
$('start').onclick=newCase;
$('stubs').onclick=()=>logbook.started?journal():journeyMap(0);
$('how').onclick=()=>help();
$('use').onclick=use;
function active(){lastActive=Date.now()}
window.addEventListener('pointerdown',active);
window.addEventListener('keydown',e=>{
 active();if(e.ctrlKey||e.altKey||e.metaKey||busy)return;
 const k=e.key.toLowerCase();
 if(k==='escape'){if(!e.repeat){if(shown)closing();else if(playing)pause()}return}
 if(shown){
  if(k==='tab'){
   const bs=[...panel.querySelectorAll('button:not(:disabled),a,input,select')].filter(x=>x.getClientRects().length);
   const j=bs.indexOf(document.activeElement);
   if(bs.length){e.preventDefault();bs[(j+(e.shiftKey?-1:1)+bs.length)%bs.length].focus()}
  }
  if(['enter',' ','e'].includes(k)&&document.activeElement===panel){
   e.preventDefault();if(e.repeat)return;
   const bs=panel.querySelectorAll('.choices button');
   if(bs.length===1)bs[0].click();else if(bs.length)bs[0].focus()
  }
  return
 }
 if(!e.repeat&&k==='m')$('sound').click();
 if(!e.repeat&&k==='f')$('full').click();
 if(!e.repeat&&k==='r'&&playing)journeyMap();
 if(!e.repeat&&k==='j'&&playing)journal();
 if(k==='enter'&&document.activeElement.tagName==='BUTTON')return;
 if(!playing){
  if((k==='enter'||k===' ')&&!e.repeat&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();$('nightStart').click()}
  return
 }
 if(['arrowleft','arrowright','a','d'].includes(k)){keys.add(k);e.preventDefault()}
 if(['e',' ','enter'].includes(k)){e.preventDefault();if(!e.repeat)use()}
});
window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
window.addEventListener('blur',()=>{keys.clear();finger=0;save()});
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{stopWalk();save();soundUI()});
setInterval(()=>{if(playing&&!document.hidden&&shown!=='pause'&&Date.now()-lastActive<120000&&!logbook.endings.some(Boolean)){logbook.elapsed++;if(logbook.elapsed%15===0)save()}},1000);
loaded.then(()=>{toMenu();requestAnimationFrame(tick)},()=>{$('invitation').textContent='重新載入';$('nightStart').disabled=false;$('nightStart').onclick=()=>location.reload();notice('素材未能載入，請重新整理。',5500)});

