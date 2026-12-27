/* 初次回覆與交接。所有線索都可以在當晚找齊。 */
window.nightFinal=function(n,p,data,A){
 const {paper,save,sound,ico,active,paused,done}=A;
 const w=n===2?'arcade':n===3?'booth':'post';
 paper(w,'終幕',['','','紙套上的暗號','留在耳機的聲音','第零則留言'][n],'');
 const card=document.querySelector('.caseSheet'),head=card.querySelector('.filigree').outerHTML;
 const state=p.task??={q:0,beats:[],turn:[1,3,0,2],probe:[],knocks:0,side:0,x:0,y:0,fold:0};
 let playId,turn=0;
 const $=q=>card.querySelector(q),all=q=>Array.from(card.querySelectorAll(q)),bind=(k,f)=>{$(k).onclick=f},
 warn=t=>{$('.answer').textContent=t;sound('no')},
 soft=(id,s)=>'<button id="'+id+'" class="soft">'+s+'</button>',hot=s=>'<button id="act" class="hotkey">'+s+'</button>',
 row=ct=>'<div class="keyrow">'+ct+'</div>', feedback='<div class="answer" role="status"></div>';
 function page(title,body){
  clearInterval(playId);
  card.innerHTML=head+'<h2>'+title+'</h2>'+body;
  window.scrollTo(0,0)
 }
 function next(){sound('fold');state.q++;state.knocks=0;save();display()}
 function talk(bg,person,speech,caption,go='繼續'){
   let label=A.names[person]||'展廳';
   page(caption,'<div class="vignette" style="background-image:url(art/'+bg+'.webp)">'+(person?'<img alt="'+label+'" src="art/'+person+'.webp">':'')+'</div><p>'+(person?'<b>'+label+'　</b>':'')+speech+'</p>'+row(hot(go)));
   bind('#act',next)
 }
 function sleeve(){
   page('紙套上的暗號','<p>大梅拆開紙套，四枚輪章各壓著一個字。把上方刻度轉到正確的記號，讓紙套透光。</p><div class="brass" id="drums"></div><p class="riddle">按那晚發生的順序。<br>先把唱機推過橋，才看見月亮。<br>看到彎月以後才點星燈。車鈴比過橋更早。</p>'+feedback+row(soft('hint','看壓痕')+hot('對著光看')));
   const glyph=['車鈴','木橋','彎月','星燈'];
   const paint=()=>{$('#drums').innerHTML=state.turn.map((x,i)=>'<button aria-label="輪章 '+(i+1)+'，目前是'+glyph[x]+'"><small>◆</small><strong>'+glyph[x]+'</strong><span>'+['◉','═','☾','✦'][x]+'</span></button>').join('');all('#drums button').forEach((b,i)=>b.onclick=()=>{state.turn[i]=(state.turn[i]+1)%4;save();sound('switch');paint();$('.answer').textContent=''})};
   paint();bind('#act',()=>{if(state.turn.join('')==='0123')next();else warn('有一枚以上的輪章遮住了字。每個記號只用一次。')});
   bind('#hint',()=>{$('.answer').textContent='紙邊有四個印子。鈴、橋、月、星，從左至右。'})
 }
 function monitor(){
   const a=[4,2,4,3,4,2,3],b=[4,4,4,3,6,2,5];
   const bars=a.map((v,i)=>'<button data-beat="'+i+'" aria-label="第 '+(i+1)+' 拍，臺上 '+v+' 格，內線 '+b[i]+' 格" class="'+(state.beats.includes(i)?'marked':'')+'"><span><i style="height:'+v*15+'px"></i><i style="height:'+b[i]*15+'px"></i></span><b>'+(i+1)+'</b></button>').join('');
   page('留在耳機的聲音','<p>黑膠有七下掌聲。內線也收到了掌聲，還多了三聲敲門。請比對兩條音軌，標出敲門落在哪三拍。</p><div class="tracks"><span>臺上</span>　<b>門外內線</b></div><div id="wave">'+bars+'</div>'+feedback+row(soft('listen','重播兩軌')+hot('取出敲門聲')));
   let btns=all('#wave button');
   btns.forEach((b,i)=>b.onclick=()=>{let m=state.beats,where=m.indexOf(i);if(where!==-1)m.splice(where,1);else if(m.length<3)m.push(i);else return warn('已標記三拍，再點一次可以取消。');b.classList.toggle('marked',m.includes(i));$('.answer').textContent='已標記 '+m.length+' / 3 拍';sound(a[i]!==bval(i)?'knock':'clap');save()});
   function bval(i){return b[i]}
   bind('#listen',()=>{
     clearInterval(playId);turn=0;$('#listen').disabled=true;
     playId=setInterval(()=>{
      if(!active())return clearInterval(playId);if(paused())return;
      btns.forEach((bt,i)=>bt.classList.toggle('playing',turn===i));
      if(turn>=7){clearInterval(playId);$('#listen').disabled=false;return}
      sound('clap');let j=turn++;if(a[j]!==b[j])setTimeout(()=>{if(active()&&!paused())sound('knock')},125)
     },560)
   });
   bind('#act',()=>state.beats.slice().sort().join('')==='146'?next():warn('找金色比青色高的拍子。再點已選的一拍可取消。'))
 }
 function echo(final){
   if(state.knocks>=3)state.knocks=0;
   page(final?'門的另一邊':'三短聲','<div class="threshold '+(final?'inside':'')+'"><div class="slab"><i></i></div><div class="chair"><i></i></div></div><p>'+(final?'你站在櫃檯裡。門外有人敲了三下，停了很久。這次，手邊那個按鍵從「敲門」換成「回敲」。':'諾琳按下停止直播。只有門外的內線還亮著。你想起那晚的傘牌，諾琳也曾隔著門回敲三下。')+'</p><div class="lamps" aria-live="polite"></div>'+row(hot('回敲')));
   const refresh=()=>{$('.lamps').innerHTML=[0,1,2].map(i=>'<b class="'+(i<state.knocks?'lit':'')+'">◆</b>').join('')};
   refresh();
   bind('#act',()=>{
    if(state.knocks>=3)return;
    sound('knock');state.knocks++;refresh();let el=$('.threshold');el.classList.remove('tap');void el.offsetWidth;el.classList.add('tap');
    if(state.knocks!==3)save();if(state.knocks===3){$('#act').disabled=true;el.classList.add('opened');setTimeout(()=>{if(active())next()},1100)}
   })
 }
 function joinPaper(){
   page('不見的另一半','<p>兩張紙有同樣的金邊。把兩片各自轉正，讓撕痕相接，還有半顆星要拼成一顆。</p><div id="halves"><button aria-label="旋轉左半張"></button><button aria-label="旋轉右半張"></button></div>'+feedback+row(soft('hint','檢查星紋')+hot('攤開紙套')));
   state.pieces??=[3,2];
   function draw(){
    all('#halves button').forEach((b,i)=>{
     b.innerHTML='<span class="paperhalf '+(i?'rightside':'')+'" style="transform:rotate('+state.pieces[i]*90+'deg)"><span>'+(i?'聽得到嗎？<br>聽得到<br>聽得到':'測試，<br>聽得到<br>聽得到')+'</span>'+ico('star')+'</span>';b.onclick=()=>{state.pieces[i]++;save();sound('fold');$('.answer').textContent='';draw()}
    });
   }draw();bind('#hint',()=>{$('.answer').textContent='點紙張旋轉，讓兩邊的字都能正著讀。'});
   bind('#act',()=>state.pieces.every(x=>x%4===0)?next():warn('金邊還沒接上，試著點另一片。'))
 }
 function trace(){
  const m=state;
  page('第五扇窗','<p>把描圖紙移到舊值班單上。對齊三處星形壓痕，再選一條水平摺線，讓窗戶降到最下面一排。</p><div class="starSheet"><div id="marks"></div><div id="tissue"></div></div><div class="traceControls">'+soft('west','左移')+soft('east','右移')+soft('north','上移')+soft('south','下移')+'</div>'+feedback+row(soft('line','換摺線')+soft('hint','看提示')+hot('沿線翻折')));
  let stars=[[0,0],[2,0],[0,1]],marks=stars.map(([x,y])=>[x+2,y+1]);
  const stamp=(a,s)=>a.map(([x,y])=>'<i style="left:'+((x+.5)*100/6)+'%;top:'+((y+.5)*25)+'%">'+s+'</i>').join('');
  $('#marks').innerHTML=stamp(marks,'✦');
  function paint(){
   let tissue=$('#tissue');tissue.innerHTML=stamp(stars.map(([x,y])=>[x+m.x,y+m.y]),'◇')+'<em style="left:'+((m.x+1)*100/6)+'%;top:'+((m.y+1)*25)+'%"></em><hr style="top:'+(m.fold+1)*25+'%">';
   $('#line').textContent='摺線 '+(m.fold+1)+' / 3';let matches=stars.filter(([x,y])=>marks.some(([a,b])=>a===x+m.x&&b===y+m.y)).length;
   $('.answer').textContent='星紋重疊 '+matches+' / 3　·　窗在第 '+(m.y+2)+' 排';
   $('#east').disabled=m.x===3;$('#west').disabled=m.x===0;$('#north').disabled=m.y===0;$('#south').disabled=m.y===2;save()
  }
  for(const [id,x,y] of [['west',-1,0],['east',1,0],['north',0,-1],['south',0,1]])bind('#'+id,()=>{m.x+=x;m.y+=y;sound('switch');paint()});
  bind('#line',()=>{m.fold=(m.fold+1)%3;sound('fold');paint()});
  bind('#hint',()=>{$('.answer').textContent='從左上往右兩格、往下一格。窗在第三排，沿第三條線往下折。'});
  bind('#act',()=>{if(m.x!==2||m.y!==1)return warn('把三個菱形移到金色星星上。');if(m.fold!==2)return warn('虛線要剛好貼在窗下緣，翻過來才會到最底下。');next()});paint()
 }
 function display(){
  let q=state.q;
  if(n===2){
   if(q===0)return talk('arcade','damei','我們過了！剛剛幕後那盞燈是不是閃了三下？等一下，紙套裡有個扣環。','兩支手把都亮著','打開扣環');
   if(q===1)return sleeve();
   if(q===2)return talk('records','luoluo','「門外，頻道 07」。原來是半張值班單。剛才閃的那三下……會不會根本就不是遊戲的特效？','半張值班單');
   if(q===3)return talk('booth','noreen','星期日晚上八點，我們把這段播給大家看吧。你們兩個上臺，我去接那條線。導播的位置，就交給你了。','開播邀請','收下紙套');
  }
  if(n===3){
   if(q===0)return monitor();
   if(q===1)return echo(false);
   if(q===2)return talk('atelier','cc','燈亮了！窗框裡卡著一張描圖紙。怎麼跟我的書一樣？……等一下，我只畫了四扇窗。','多出來的那扇窗');
   if(q===3)return talk('stacks','noreen','下次你過來，我們先不開機。想坐哪裡，讓你自己慢慢選。','一條沒有播出的留言','收下描圖紙');
  }
  if(n===4){
   if(q===0)return joinPaper();
   if(q===1)return trace();
   if(q===2){
    page('星星燈背面','<div class="letterpiece"><small>伍輪奇物博物館　值班單</small><b>值夜館員・到職首日</b>測試，聽得到嗎？</div><p>紙縫裡露出一行字。那天，離伍輪第一次開台還有整整一年。</p>'+row(hot('把紙交給館員')));bind('#act',next);return
   }
   if(q===3)return talk('post','archivist','這個「聽」字的右邊少了一點。我一直都寫錯。原來你們還留著這張紙啊。','第一個提問的人');
   if(q===4)return talk('platform','archivist','報到那天，我在外面練習了好幾次「歡迎光臨」。等到真的站在門口，對講機壞了。我敲了三下，撕下半張表，把這句話塞了進去。','門口的新人');
   if(q===5)return talk('post','archivist','門底下跑出四個人的回信。你們都寫了「聽得到」。可是那時候我一句話都沒說。你們聽到什麼？','四種筆跡');
   if(q===6)return talk('tree','damei','妳敲了三下呀。','那時候，門的這一邊','翻到書的背面');
   if(q===7)return echo(true);
   if(q===8){
    page('第五種筆跡','<div class="letterpiece written"><b>測試，聽得到嗎？</b><div><i>聽得到</i><i>聽得到</i><i>聽得到</i><i>聽得到</i></div><strong>聽得到。</strong></div><p>這一次，最後一行是你的字。'+(data.choices.seat===0?'門口那盞燈，和你第一次點亮它的時候一樣暖。':'你把第五張椅子拉出來。椅腳在木頭地板上，發出很輕的一聲。')+'</p>'+row(hot('把門留給他推開')));bind('#act',next);return
   }
   if(q===9){page('留給下一位','<div class="threshold inside opened dawn"><div class="slab"><i></i></div><div class="chair"><i></i></div></div><p>風先進來，然後是腳步聲。聚光燈留在舞臺上，鏡頭停在那張還空著的椅子。</p>'+row(hot('闔上繪本')));bind('#act',next);return}
  }
  queueMicrotask(()=>{if(active())done()})
 }
 display();return ()=>clearInterval(playId)
};
