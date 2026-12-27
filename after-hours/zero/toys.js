'use strict';
let tape=null;
function stopTape(){if(tape){tape.pause();tape=null}}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTape()});
function mountArcade(root,win){
 // The cabinet has no timer. Every corridor can be retraced.
 const walls=[1,5,7,9,11,19,21,23],stars=[6,16,26],end=0;
 const base=[0,0,0];let x=24,mask=0,over=false;
 const nextTo=(a,b)=>Math.abs(a%6-b%6)+Math.abs(Math.floor(a/6)-Math.floor(b/6))===1;
 root.innerHTML='<div class="arc-screen"><div class="arc-top"><b>2P　✦</b><span id="score"></span><b>1P</b></div><div class="maze"></div></div><div class="toyline" role="status"></div><button class="minor">重新走一次</button>';
 const maze=root.querySelector('.maze'),status=root.querySelector('.toyline');
 const token='<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#9f3520" d="M4 5h24v23H4z"/><path fill="#ffb54e" d="M6 3h20v3H6zM4 8h24v6H4zM3 20h26v3H3zM6 26h20v3H6z"/><path fill="#281423" d="M4 13h24v7H4z"/><path fill="#fffed1" d="M6 13h3v4H6zm6 0h3v4h-3zm6 0h3v4h-3zm6 0h3v4h-3z"/><path fill="#ff695b" d="M13 17h7v8h-7z"/></svg>';
 const cells=Array.from({length:30},(_,j)=>{
  const b=document.createElement('button');maze.append(b);b.onclick=()=>step(j);return b
 });
 function draw(){
  cells.forEach((b,j)=>{
   const gem=stars.includes(j)&&!base[stars.indexOf(j)],wall=walls.includes(j),ok=nextTo(x,j)&&!wall;
   b.className=wall?'wall':j===x?'player':j===end?'end':ok?'next':'';
   b.innerHTML=wall?'':x===j?token:gem?'★':j===end?'1P':ok?'•':'';
   b.ariaLabel='第'+(Math.floor(j/6)+1)+'排第'+(j%6+1)+'格'+(gem?'星星':j===x?'寶箱怪':j===end?'另一位玩家':wall?'牆':'');
   b.disabled=wall;b.tabIndex=ok?0:-1
  });
  $('score').textContent='★'.repeat(mask)+'☆'.repeat(3-mask)
 }
 function reset(){base.fill(0);x=24;mask=0;status.textContent='點相鄰格子或按方向鍵。吃完三顆星，去找 1P。';draw()}
 function step(j){
  if(over)return;
  if(j<0||j>=30||walls.includes(j)||!nextTo(x,j)){status.textContent='一次只能走一格。試試發亮的相鄰格。';return}
  if(j===end&&mask!==3){status.textContent='寶箱怪還餓著，差 '+(3-mask)+' 顆星！';return}
  x=j;const k=stars.indexOf(x);if(k>=0&&!base[k]){base[k]=1;mask++;ring()}
  status.textContent=mask===3?'吃飽了！往左側的 1P 走。':'還有 '+(3-mask)+' 顆星。走過的路可以回頭。';draw();
  if(j===end){over=true;win()}
 }
 panel.onkeydown=e=>{const moves={ArrowUp:-6,ArrowDown:6,ArrowLeft:-1,ArrowRight:1,w:-6,a:-1,s:6,d:1};if(Object.hasOwn(moves,e.key)){e.preventDefault();step(x+moves[e.key])}};
 root.querySelector('.minor').onclick=reset;reset()
}
function mountTape(root,win){
 const clips=[['雨聲','rain'],['洗牌','tiles'],['車鈴','bell'],['敲門','knock']];
 const answer=[2,0,3,1],sequence=[];
 let hear=soundOn;
 root.innerHTML='<div class="recMemo">「聽到末班車鈴，我衝進大雨。到門口敲了三下，裡面的人還在洗麻將。」</div><div class="timeline"></div><div class="clips"></div><div class="toyline" role="status">照場記點選音軌。點上方片段可以取下。</div><div class="controls"><button class="monitor minor"></button><button class="minor undo">退一段</button><button class="act hot splice">接合盤帶</button></div>';
 const status=root.querySelector('.toyline'),clipsEl=root.querySelector('.clips'),line=root.querySelector('.timeline'),monitor=root.querySelector('.monitor');
 function preview(i){
  stopTape();if(!hear)return;
  const a=tape=new Audio('../art/'+clips[i][1]+'.mp3');a.volume=i===0?.62:.65;
  a.play().catch(()=>{});setTimeout(()=>{if(a===tape)stopTape()},1750)
 }
 function shownSlots(){
  line.replaceChildren();
  for(let j=0;j<4;j++){
   const i=sequence[j],b=document.createElement('button');b.textContent=i==null?'0'+(j+1):clips[i][0];
   b.disabled=i==null;b.ariaLabel=i==null?'空白音軌':'取下'+b.textContent;
   b.onclick=()=>{sequence.splice(j,1);shownSlots();status.textContent='已取下片段。';stopTape()};line.append(b)
  }
  [...clipsEl.children].forEach((b,i)=>{b.disabled=sequence.includes(i)});
  root.querySelector('.undo').disabled=sequence.length===0;
  monitor.innerHTML=ico(hear?'audio':'silent')+(hear?'試聽開':'試聽關')
 }
 clips.forEach(([s],i)=>{
  const b=document.createElement('button');b.innerHTML='<span class="wave">'+Array.from({length:19},(_,j)=>'<i style="height:'+(10+Math.round(86*Math.abs(Math.sin(i*3+j*1.1)*(Math.cos(j/(i+1))*.42+.58))))+'%"></i>').join('')+'</span>'+s;
  b.onclick=()=>{sequence.push(i);preview(i);shownSlots();status.textContent=sequence.length===4?'四段都放好了，試著接合看看。':'已放入「'+s+'」，接著是哪一段？'};clipsEl.append(b)
 });
 monitor.onclick=()=>{hear=!hear;stopTape();shownSlots();status.textContent=hear?'點音軌時會播放片段。':'已關閉片段試聽。'};
 root.querySelector('.undo').onclick=()=>{sequence.pop();shownSlots();stopTape();status.textContent='已取下最後一段。'};
 root.querySelector('.splice').onclick=()=>{
  if(sequence.length!==4){status.textContent='還有 '+(4-sequence.length)+' 段沒有放進去。';return}
  const pos=answer.findIndex((el,i)=>el!==sequence[i]);
  if(pos>=0){status.textContent='第 '+(pos+1)+' 段聽起來不太對。請從「'+clips[answer[pos]][0]+'」接下去。';sequence.splice(pos);shownSlots();return}
  stopTape();win()
 };
 shownSlots()
}
function mountArt(root,win){
 let picked=-1,order=[2,7,1,8,4,3,0,6,5],won=false;
 root.innerHTML='<div class="artPuzzle"><div class="paint"></div><div class="artAside"><img src="../art/cabin.webp" alt="原畫參考，月亮左上，毛球右下"><div class="toyline" role="status"></div><button class="minor">請 CC 幫一格</button></div></div>';
 const board=root.querySelector('.paint'),status=root.querySelector('.toyline');
 const cells=order.map((_,i)=>{const b=document.createElement('button');b.onclick=()=>{
  if(won)return;
  if(picked<0){picked=i;show();return}
  [order[picked],order[i]]=[order[i],order[picked]];picked=-1;show()
 };board.append(b);return b});
 function show(){
  cells.forEach((b,i)=>{
   const o=order[i];b.style.backgroundPosition=((o%3)*50)+'% '+(Math.floor(o/3)*50)+'%';
   b.className=picked===i?'picked':o===i?'correct':'';
   b.ariaLabel='畫格 '+(i+1)+'，'+['月亮','夜空','樹梢','山林','小屋','岸邊','碼頭','倒影','毛球'][o]+(o===i?'，已歸位':'');
   b.setAttribute('aria-pressed',picked===i)
  });
  const k=order.filter((x,i)=>x===i).length;
  status.innerHTML='<b>'+k+' / 9　已歸位</b><br>'+(picked<0?'選兩格交換位置。':'再選另一格交換。');
  if(k===9){won=true;win()}
 }
 root.querySelector('.minor').onclick=()=>{let i=order.findIndex((el,j)=>el!==j);if(i<0)return;let from=order.indexOf(i);order[from]=order[i];order[i]=i;picked=-1;show()};show()
}

