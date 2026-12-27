'use strict';
(()=>{
const all=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const btn=(text,func,label='',cl='')=>'<button type="button" class="fr-b '+cl+'" data-fn="'+func+'"'+(label?' aria-label="'+label+'"':'')+'>'+text+'</button>';
const svg=(shape,box='0 0 32 32')=>'<svg aria-hidden="true" viewBox="'+box+'">'+shape+'</svg>';
const frame=(root,kind,contents)=>{root.innerHTML='<div class="fr-main fr-'+kind+'">'+contents+'</div>';return (s)=>root.querySelector(s)};
const status='<div role="status" class="fr-status"></div>';
const bind=(root,fn)=>root.querySelectorAll('[data-fn]').forEach(b=>b.onclick=()=>fn(b.dataset.fn));
const arrows=['上','右','下','左'];
const dirs=[[0,-1],[1,0],[0,1],[-1,0]];

// An obstruction changes the relative positions of the two players.
P[2]={
 title:'一枚幣，兩個人',
 clues:[['搖桿背貼','機板背面，左右兩根線交叉焊過，垂直的線沒有動。綠色是主機。你向右推，粉紅色那隻就往左走。'],['珞珞的攻略紙','「撞牆的那一邊會等你。拿到星星就能折返，最後兩隻要一起站在旗子上。」紙角寫著最佳紀錄，十八步。']],
 hints:['粉紅星星被一排磚擋在上面。先讓兩邊都爬上倒數第二排，再找一處能讓粉紅原地等候的牆。','先走「上、右、下、右、右、右、上」拿兩顆星。原路退回底部時，把綠色送進從左數第二條直道，兩隻就能重新對齊。','從頭走「上右下、右右右、上下、左左左、上上、右上、右右上」。每一字都是綠色角色的一次指令。'],
 mount(root,data,save,win){
 const walls=[[1,3,10,13,14,17],[2,8,10,20,21,23]],stars=[19,15],flags=[4,0];
 const budget=22,steps=data.steps||(data.steps=[]);
 const robot=svg('<g shape-rendering="crispEdges"><path fill="currentColor" d="M13 1h6v4h-2v3h9v5h4v10h-4v5h-4v3h-5v-4h-2v4h-5v-3H6v-5H2V13h4V8h9V5h-2Z"/><path fill="#10323c" d="M8 12h16v9H8z"/><path fill="#fff" d="M10 14h3v5h-3zm9 0h3v5h-3Z"/></g>');
 const flag=svg('<path d="M9 5v22m-5 0h12M9 6h16l-4 5 4 6H9" fill="none" stroke="currentColor" stroke-width="2.6"/><path fill="currentColor" d="M11 8h9v7h-9Z"/>');
 const star=svg('<path fill="#ffdc73" stroke="#d7954d" d="m16 1 5 10 10 1-8 7 2 11-9-6-9 6 2-11-8-7 10-1Z"/>');
 const get=frame(root,'arcade','<div class="fr-boards">'+all(2,j=>'<div><div class="fr-caption"></div><div class="fr-maze" role="img"></div></div>')+'</div><div class="fr-flex"><div class="fr-pad">'+all(4,i=>btn(svg('<path transform="rotate('+(90*i)+' 16 16)" d="M5 16L16 5l11 11H20v11h-8V16Z" fill="currentColor"/>'),String(i),'向'+arrows[i]))+'</div><div class="fr-report"><b class="fr-count"></b>'+status+'</div>'+btn('退一步','undo')+'</div>');
 const grids=[...root.querySelectorAll('.fr-maze')],tags=[...root.querySelectorAll('.fr-caption')];
 let xy,got;
 function advance(d){
 const stuck=[];
 xy=xy.map((p,j)=>{
 const [u,v]=dirs[d],x=p%5+u*(j?-1:1),y=Math.floor(p/5)+v,k=y*5+x;
 if(x<0||x>4||y<0||y>4||walls[j].includes(k)){stuck.push(j);return p}
 if(k===stars[j])got[j]=true;return k
 });
 return stuck
 }
 function draw(msg){
 grids.forEach((el,j)=>{
 el.innerHTML=all(25,i=>'<i'+(walls[j].includes(i)?' class="fr-wall"':i===flags[j]?' class="fr-exit"':'')+'>'+(xy[j]===i?robot:i===stars[j]&&!got[j]?star:i===flags[j]?flag:'')+'</i>');
 el.ariaLabel=(j?'粉紅':'綠色')+'角色位於第'+(1+Math.floor(xy[j]/5))+'排第'+(xy[j]%5+1)+'格，'+(got[j]?'已取得星星':'還沒拿到星星');
 tags[j].innerHTML=(j?'2P　左右反向':'1P　主機')+'<b>'+(got[j]?'★':'☆')+'</b>';
 });
 get('.fr-count').textContent='步數　'+steps.length+' / '+budget;
 get('[data-fn="undo"]').disabled=!steps.length;
 get('.fr-status').textContent=steps.length===budget?'電力耗盡。可退步，或重設試走另一條路。':msg||'各拿一顆星，再同時站上旗子。只有左右相反，碰牆的一方會停下。'
 }
 function replay(){
 xy=[20,24];got=[false,false];steps.forEach(advance);draw()
 }
 function move(n){
 if(n==='undo'){steps.pop();replay();save();return}
 if(steps.length>=budget)return;
 const stuck=advance(+n);
 if(stuck.length===2){draw('兩邊都被擋住了，這次不計步。');return}
 steps.push(+n);
 if(xy.every((v,j)=>v===flags[j]&&got[j])){win();return}
 save();
 const info=got.every(Boolean)?'兩顆都亮了，一起到旗子！':(got.some(Boolean)?'星星還差一顆。':'兩邊都要拿星星。');
 draw((stuck.length?(stuck[0]?'粉紅':'綠色')+'撞牆停住。':'')+info)
 }
 bind(root,move);
 get('.fr-main').onkeydown=e=>{
 const d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);
 if(d<0)return;e.preventDefault();e.stopPropagation();if(!e.repeat)move(String(d))
 };
 replay()
 }
};

// Two tracks are cut at distinct levels. The note resolves the branch at repeated levels.
P[3]={
 title:'無聲的接縫',
 clues:[['剪接表','看每段波形左右兩端的數字。金色接金色，藍色接藍色，兩排都要吻合。帶頭是上 1 下 1，帶尾是上 3 下 2。倒轉只會調換左右兩端。'],['諾琳的場記','「那聲車鈴響完，我才聽見走廊上的腳步。再晚一點，才有人來敲門。」七片盤帶混進了一片試音，只有六片是當晚的。']],
 hints:['第一步先找「上 1 下 1」，若出現在右端，將那一段左右倒轉。尾端同理。','雨聲和風聲分別在頭尾。車鈴與喀噠的接點相同，把車鈴放到腳步之前。敲門必須比腳步晚。','從頭依序選雨聲、車鈴、腳步、敲門、喀噠、風聲。再點上面的第 1、3、6 段，各自倒轉一次，最後接合。'],
 mount(root,data,save,win){
 const pieces=[['腳步',23,12],['風聲',32,12],['雨聲',31,11],['喀噠',31,12],['車鈴',31,12],['敲門',23,31],['封箱',31,23]];
 const slots=data.slots||(data.slots=Array(6).fill(0));
 const get=frame(root,'sound','<div class="fr-line"><b>頭 1・1</b><span>取六段，金、藍兩軌分別對齊</span><b>尾 3・2</b></div><div class="fr-reel"></div><div class="fr-bank"></div><div class="fr-foot">'+status+btn('接合盤帶','splice','','fr-hot')+'</div>');
 function ends(k){let [,l,r]=pieces[Math.abs(k)-1];return k>0?[l,r]:[r,l]}
 function wave(k){
 const [l,r]=ends(k);
 const rows=[10,1].map((div,i)=>{
 const a=Math.floor(l/div)%10,b=Math.floor(r/div)%10;
 const bars=all(19,j=>{
 const u=k>0?j:18-j;
 const h=1+Math.round(6*Math.abs(Math.sin((u+5)*k*2.52)*Math.cos(k*5+u*.34)));
 return '<path d="M'+(j*4+3)+' '+(8-h)+'v'+2*h+'" stroke="currentColor" stroke-width="2.6"/>'
 });
 return '<span>'+a+svg(bars,'0 0 78 16')+b+'</span>'
 });
 return '<span class="fr-wave">'+rows.join('')+'</span>'
 }
 const name=k=>pieces[Math.abs(k)-1][0];
 function show(msg){
 get('.fr-reel').innerHTML=slots.map((k,i)=>{
 const label='第'+(i+1)+'段';
 if(!k)return '<div class="fr-empty">'+label+'</div>';
 return btn('<b>'+(i+1)+'　'+name(k)+(k<0?' 逆':' 正')+'</b>'+wave(k),'turn'+i,label+'，'+name(k)+(k<0?'倒轉':'正放')+'，點選反轉','fr-piece')
 }).join('');
 get('.fr-bank').innerHTML=pieces.map(([title],i)=>{
 const at=slots.findIndex(k=>Math.abs(k)===i+1);
 return btn('<b>'+title+(at>=0?' · '+(at+1):'')+'</b>'+wave(i+1),'take'+i,(at>=0?'取下':'放入')+title,'fr-piece'+(at>=0?' fr-used':''))
 }).join('');
 get('.fr-status').textContent=msg||'從下排取放，點上排倒轉。車鈴先於腳步，之後才敲門。';
 bind(root,act)
 }
 function act(key){
 if(key==='splice'){
 if(slots.includes(0)){show('有空格。從下方選一段補進去。');return}
 let prev=11;
 for(let i=0;i<6;i++){
 const [a,b]=ends(slots[i]);
 if(a!==prev){
 const failed=(Math.floor(a/10)!==Math.floor(prev/10)?'金':'')+(a%10!==prev%10?'藍':'');
 show((i?'第 '+i+'、'+(i+1)+' 段之間':'帶頭與第一段之間')+'的'+failed+'軌沒接好。點上排倒轉。');return
 }
 prev=b
 }
 if(prev!==32){show('卷尾不符，最後一段右端應為上 3 下 2。');return}
 const at=k=>slots.findIndex(v=>Math.abs(v)===k);
 if(at(5)<0||at(1)<0||at(6)<0||!(at(5)<at(1)&&at(1)<at(6))){
 show('接縫完整，但場記不合。先車鈴，再腳步，最後才敲門。');return
 }
 win();return
 }
 const i=+key.slice(4);
 if(key.startsWith('turn'))slots[i]*=-1;
 else{
 const j=slots.findIndex(v=>Math.abs(v)===i+1);
 if(j>=0)slots[j]=0;
 else if(slots.includes(0))slots[slots.indexOf(0)]=i+1;
 else{show('盤帶已滿。再點一次下方已用的片段就能取下。');return}
 }
 save();show()
 }
 show()
 }
};

// Every board deflects the incoming vector by a right angle. Re-entering a tile
// from the same direction implies a loop, so there is no arbitrary shot timeout.
P[4]={
 title:'一桿過三橋',
 clues:[['球道告示','白球從 A7 水平往右滾。依序通過 1、2、3 號橋各一次，最後到 G1 紅旗。只要出界、落水或漏了一座橋都得重打。'],['大梅的試打圖','六片反彈板，只能裝在黃銅底座。向右撞上「／」就轉上，撞上「＼」就轉下。從反方向走，還是同一條線！']],
 hints:['由旗子往回看，想往右進洞，最後一片板得在第一排。再對照第三座橋在哪一欄。','用 F7、F3 讓白球走過第一橋後往左。第二橋必須從上往下穿過，再轉回 D 欄，才有機會從下往上穿過第三橋。','放六片板，位置和方向為 F7 ／、F3 ＼、B3 ／、B5 ＼、D5 ／、D1 ／。其他位置留空，按「揮桿」。'],
 mount(root,data,save,win){
 const sockets=[47,19,15,29,31,3,44,5,18,24,34,8],bridges=[26,22,10],pond=[0,7,11,20,32,35,41];
 const letters='ABCDEFG',address=i=>letters[i%7]+(1+Math.floor(i/7));
 const pieces=data.boards||(data.boards={});
 const flag=svg('<ellipse cx="13" cy="27" rx="10" ry="4" fill="#06201e"/><path d="M13 27V3" stroke="#ffefcc" stroke-width="2.5"/><path fill="#ff8c73" d="M14 3 31 9 14 15Z"/>');
 const get=frame(root,'golf','<div class="fr-fairway"><div class="fr-course">'+all(49,i=>{
 const label=address(i);
 if(sockets.includes(i))return btn('','plate'+i,label,'fr-socket');
 return '<span class="'+(pond.includes(i)?'fr-pond':bridges.includes(i)?'fr-bridge':'')+'">'+(bridges.includes(i)?1+bridges.indexOf(i):i===6?flag:i===42?'<b class="fr-ball"></b>':'')+'</span>'
 })+'</div><div class="fr-trace"></div><div class="fr-cols">'+all(7,i=>'<span>'+letters[i]+'</span>')+'</div><div class="fr-rows">'+all(7,i=>'<span>'+(i+1)+'</span>')+'</div></div><div class="fr-target"><b class="fr-count"></b><div>白球向右出發，依序過 1、2、3 號橋，再到紅旗。點底座輪換 ／、＼、空白。</div>'+status+btn('揮桿','shoot','','fr-hot')+'</div>');
 const count=()=>Object.values(pieces).filter(Boolean).length;
 function draw(msg){
 for(const i of sockets){
 const b=get('[data-fn="plate'+i+'"]');
 b.classList.toggle('fr-fixed',!!pieces[i]);
 b.innerHTML=pieces[i]?'<i style="transform:rotate('+(pieces[i]===1?'-45':'45')+'deg)"></i>':'';
 b.ariaLabel=address(i)+(pieces[i]===1?' 右上斜板':pieces[i]===2?' 右下斜板':' 空底座')
 }
 get('.fr-count').textContent='反彈板　'+count()+' / 6';
 get('.fr-trace').innerHTML='';
 get('.fr-status').textContent=msg||'球會直行直到撞板。先試一桿，白線會標出路徑。'
 }
 function shoot(){
 let x=0,y=6,u=1,v=0,pass=0,fail='',ok=false;
 const seen=new Set(),line=['5,65'];
 for(;;){
 x+=u;y+=v;
 const i=y*7+x,step=i+','+u+','+v;
 line.push((5+x*10)+','+(5+y*10));
 if(x<0||x>6||y<0||y>6){fail='白球滾出球場了。';break}
 if(seen.has(step)){fail='白球打轉，改一下回程的板子。';break}
 seen.add(step);
 if(pond.includes(i)){fail='在 '+address(i)+' 落水了。';break}
 if(bridges.includes(i)){
 if(i!==bridges[pass]){fail='不該在這時上 '+(bridges.indexOf(i)+1)+' 號橋。';break}
 pass++
 }
 if(i===6){if(pass===3)ok=true;else fail='太早進洞，還漏了橋。';break}
 if(pieces[i]===1)[u,v]=[-v,-u];
 else if(pieces[i]===2)[u,v]=[v,u]
 }
 get('.fr-status').textContent=ok?'三座橋都過了，漂亮的一桿！':'通過 '+pass+' 座。'+fail;
 get('.fr-trace').innerHTML=svg('<polyline points="'+line.join(' ')+'" fill="none" stroke="#061c2988" stroke-width="1.1"/><polyline points="'+line.join(' ')+'" pathLength="100" fill="none" stroke="'+(ok?'#fffec2':'#ffeab4')+'" stroke-width=".55"/>','0 0 70 70');
 if(ok){win();return}
 }
 bind(root,key=>{
 if(key==='shoot'){shoot();return}
 const i=+key.slice(5);
 if(!pieces[i]&&count()===6){draw('六片都用上了。點已有的板子，輪換到空白就能回收。');return}
 pieces[i]=((pieces[i]||0)+1)%3;
 save();draw(address(i)+'　'+['已回收反彈板。','右上斜板 ／','右下斜板 ＼'][pieces[i]])
 });
 draw()
 }
};

// The fixed sheet breaks rotational symmetry. Painting and reflection use the
// same composite, so the code is read off the player's own solved picture.
P[5]={
 title:'湖面的第二幅畫',
 clues:[['CC 的分層稿','底稿上的白點固定。轉動三張透明畫片，兩筆以上重疊就會亮。橫看、直看，每排每欄都只能有一顆亮星。最上排正中央是唯一的三筆星。'],['倒映的題字','「畫的下緣就是水線。從水線往湖心，看見哪一欄的星星，就替我點那一欄。」倒影顛倒了上下，左右卻和原畫相同。']],
 hints:['亮星必須每排每欄恰好各一顆。先讓上排正中央疊出三筆，其中一筆是固定的白色圓點。','把金片轉到 90°，桃片轉到 270°。接著看青片如何補滿五列。完成後，水面最靠近畫的那一顆就是原圖最下排的星。','金、桃、青三片分別轉到 90°、270°、180°。按「顯影」，再依序按第 4、5、2、1、3 欄。'],
 mount(root,data,save,win){
 const layers=[[2,3,18,20,23],[7,9,17,21,22],[3,9,11,14,21],[2,5,9,13,22]],names=['白','金','桃','青'];
 const turns=data.turns||(data.turns=[0,0,0,0]),code=data.code||(data.code=[]);
 const get=frame(root,'art','<div class="fr-photo"><div class="fr-paint"></div><div class="fr-water">水　線</div></div><div class="fr-target"><div class="fr-text"></div><div class="fr-dials"></div>'+status+'<div class="fr-develop"></div></div>');
 const glyphs=['●','▲','◆','■'];
 function draw(msg){
 const marks=Array.from({length:25},()=>[]);
 layers.forEach((values,j)=>values.forEach(k=>{
 for(let t=0;t<turns[j];t++)k=k%5*5+4-Math.floor(k/5);
 marks[k].push(j)
 }));
 const stars=marks.map((m,i)=>m.length>=2?i:-1).filter(i=>i>=0);
 const isMatch=fn=>new Set(stars.map(fn)).size===5;
 const canPrint=stars.length===5&&isMatch(k=>k%5)&&isMatch(k=>Math.floor(k/5))&&marks[2].length===3&&stars.every(i=>i===2||marks[i].length===2);
 const exposed=!!data.printed;
 get('.fr-paint').innerHTML=all(5,i=>'<b>'+(i+1)+'</b>')+marks.map((m,i)=>'<span aria-label="第'+(1+Math.floor(i/5))+'排第'+(i%5+1)+'欄，'+m.length+'筆" class="'+(m.length>=2?'fr-lit':'')+(i===2?' fr-topstar':'')+'">'+(m.length>=2?'<strong>✦</strong>':'')+'<span>'+m.map(k=>'<i class="fr-tone'+k+'">'+glyphs[k]+'</i>').join('')+'</span></span>').join('');
 if(!exposed){
 get('.fr-text').textContent='轉動畫片，重疊兩筆以上會亮。每排、每欄各一顆亮星。頂排正中要疊三筆，其餘兩筆。';
 get('.fr-dials').innerHTML=all(3,i=>btn('<i class="fr-tone'+(i+1)+'">'+glyphs[i+1]+'</i>'+names[i+1]+'片　'+90*turns[i+1]+'°','rot'+(i+1),'旋轉'+names[i+1]+'片'));
 get('.fr-status').textContent=msg||'亮星 '+stars.length+' / 5　頂排正中 '+marks[2].length+' / 3 筆';
 get('.fr-develop').innerHTML=btn('顯影','print','','fr-hot')
 }else{
 get('.fr-text').textContent='由水線往湖心讀取倒影。從上到下，依序輸入倒影中五顆亮星的欄號。';
 get('.fr-dials').innerHTML='<div class="fr-watercode">'+all(5,i=>'<b>'+(code[i]||'·')+'</b>')+'</div><div class="fr-codes">'+all(5,i=>btn(String(i+1),'key'+(i+1),'第'+(i+1)+'欄'))+'</div>';
 get('.fr-status').textContent=msg||'這裡顯示原畫。想想看，倒影中哪一顆最靠近水線？';
 get('.fr-develop').innerHTML=btn('退一格','undo')+btn('落款','sign','','fr-hot')
 }
 bind(root,key=>{
 if(key.startsWith('rot')){const j=+key.slice(-1);turns[j]=(turns[j]+1)%4}
 else if(key==='print'){
 if(!canPrint){draw(marks[2].length!==3?'頂排正中還沒疊出三筆。':stars.length!==5?'畫上有 '+stars.length+' 顆亮星，應該只有五顆。':'檢查每排和每欄，不能漏掉或重複。');return}
 data.printed=true
 }else if(key.startsWith('key')){
 if(code.length>=5){draw('已填滿五格，可退一格或落款。');return}
 code.push(+key.slice(-1))
 }else if(key==='undo')code.pop();
 else if(key==='sign'){
 if(code.length<5){draw('還有空格。每排輸入一顆亮星的位置。');return}
 if(code.every((col,i)=>col===stars[4-i]%5+1)){win();return}
 code.splice(0);save();draw('倒影散開了。從原畫的最底排開始，欄號照舊。');return
 }
 save();draw()
 })
 }
 draw()
 }
};
})();
