function farewellCard(k,caption,words,complete){
 const canvas=document.createElement('canvas');
 canvas.width=2400;canvas.height=1560;
 const g=canvas.getContext('2d'),accent=['#803128','#155359','#483257'][k]||'#803128';
 const navy='#102039',gold='#e6b568',ink='#462a22',brass='#ac7342';
 g.scale(2.4,2.4);
 const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function text(s,x,y,sz,max,c=ink,align='center',latin=false){
  g.save();g.fillStyle=c;g.textAlign=align;g.textBaseline='middle';
  g.font=sz+'px '+(latin?'Georgia,serif':'Hall,"Noto Serif CJK TC","Songti TC",serif');
  g.fillText(String(s),x,y,max);g.restore()
 }
 function line(a,b,x,y,c,w=1){
  g.beginPath();g.moveTo(a,b);g.lineTo(x,y);g.lineWidth=w;g.strokeStyle=c;g.stroke()
 }
 function circle(x,y,r,c,w=0){
  g.beginPath();g.arc(x,y,r,0,Math.PI*2);
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke()}else{g.fillStyle=c;g.fill()}
 }
 function star(x,y,r,c){
  g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=c;g.fill(new Path2D('M0 -1L.25 -.25 1 0 .25 .25 0 1 -.25 .25 -1 0 -.25 -.25Z'));g.restore()
 }
 function foil(x,y,x2,y2,colors){
  const grad=g.createLinearGradient(x,y,x2,y2);colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad
 }
 function wheel(x,y,r,c){
  g.save();g.translate(x,y);
  circle(0,0,r,c,r*.055);circle(0,0,r*.83,c,r*.095);circle(0,0,r*.22,c,r*.09);
  for(let i=0;i<5;i++){
   line(0,-r*.24,0,-r*.84,c,r*.11);star(0,-r,r*.19,c);g.rotate(Math.PI*2/5)
  }g.restore()
 }
 const metal=foil(0,0,1000,480,['#996039','#fee69d','#cc9050','#ffe3a7','#ba844a','#e9bb7b']);
 fill(0,0,1000,650,navy);
 g.save();g.beginPath();g.rect(15,15,970,482);g.clip();g.translate(15,8);g.scale(.97,.97);
 g.drawImage(images.dawn,0,0,1000,562.5);
 // Keep a small window of sunrise between the two central silhouettes.
 fill(0,200,1000,305,foil(0,200,0,505,['#07091f00','#10172a30','#0d112640']));
 for(const i of [0,3,1,2]){
  const x=[209,345,653,792][i],y=[444,451,451,444][i],h=[292,304,286,308][i];
  friend(g,i,x,y,h,i<2?-1:1)
 }
 g.save();g.translate(508,463);
 g.fillStyle='#110d1b9c';g.beginPath();g.ellipse(0,-1,53,10,0,0,2*Math.PI);g.fill();
 const h=310,w=h*images.smile.naturalWidth/images.smile.naturalHeight;
 g.save();g.scale(1,-.68);g.globalAlpha=.16;g.drawImage(images.smile,-w*.49,1-h,w,h);g.restore();
 g.shadowColor='#2013259c';g.shadowBlur=7;g.shadowOffsetY=3;
 g.drawImage(images.smile,-w*.49,1-h,w,h);g.restore();
 g.restore();
 // The lower strip is a letterpress ticket with a separate boarding stub.
 fill(15,497,970,138,foil(12,490,981,650,['#e9bf81','#fff2cc','#ffe9bb','#f5d6a0','#fbe6b3']));
 fill(816,497,169,138,accent);
 for(let i=0;i<42;i++){
  const x=26+i*19;
  g.save();g.beginPath();g.rect(15,497,801,138);g.clip();g.beginPath();g.ellipse(x,563,63,110,-.63,0,Math.PI*2);
  g.lineWidth=.5;g.strokeStyle='#82543c12';g.stroke();g.restore()
 }
 fill(15,495,970,3,metal);fill(15,500,970,1,'#b78243');
 g.strokeStyle=metal;g.lineWidth=1.4;g.strokeRect(7,7,986,636);g.lineWidth=1;g.strokeRect(13,13,974,624);
 for(const [x,y,sx,sy] of [[7,7,1,1],[993,7,-1,1],[7,643,1,-1],[993,643,-1,-1]]){
  g.save();g.translate(x,y);g.scale(sx,sy);
  g.fillStyle=navy;g.fill(new Path2D('M0 0H39L0 39Z'));
  line(1,39,39,1,gold);line(0,0,47,0,gold);line(0,0,0,47,gold);star(11,11,8,'#fff0b9');g.restore()
 }
 text('伍 輪 奇 物 博 物 館　／　零 號 月 台',169,524,13,253,accent);
 text(caption,169,562,34,251,ink);
 line(48,603,94,603,brass);line(244,603,290,603,brass);star(95,603,4,brass);star(243,603,4,brass);
 text('終 章　 ·　 0'+(k+1)+'  /  03',169,603,15,134,accent);
 for(const x of [313,480,647]){
  line(x,517,x,617,'#af744884',.8);star(x,517,3,brass);star(x,617,3,brass)
 }
 const icons=[
  'M3 3H21V21H3ZM7 3V13H17V3M7 18H17',
  'M12 2A10 10 0 1 0 12 22A10 10 0 1 0 12 2ZM12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9ZM5 12Q5 7 10 5M19 12Q19 17 14 19',
  'M2 9L22 2 16 22 11 14 6 17 7 12 2 9M7 12L22 2 11 14',
  'M7 6H17Q21 6 22 15T16 16H8Q1 24 2 15T7 6ZM5 11H11M8 8V14M15 12H16M18 10H19',
  'M8 6A4 4 0 0 1 16 6V12A4 4 0 0 1 8 12ZM5 11V12A7 7 0 0 0 19 12V11M12 19V22M8 22H16',
  'M15 3A5 5 0 1 0 21 11A5 5 0 1 0 15 3ZM13 11L3 21M6 18L9 21M9 15L11 17'
 ];
 for(let j=0;j<3;j++){
  const cx=396+j*167;
  text(['第 三 夜','第 四 夜','第 五 夜'][j],cx,524,14,96,accent);
  line(cx-67,524,cx-41,524,brass,.75);line(cx+41,524,cx+67,524,brass,.75);
  for(let n=0;n<2;n++){
   const i=j*2+n,y=560+n*37;
   g.save();g.translate(cx-67,y-10);g.scale(.82,.82);g.lineWidth=1.8;g.lineJoin=g.lineCap='round';g.strokeStyle=accent;g.stroke(new Path2D(icons[i]));g.restore();
   text(words[i]||'—',cx-39,y,17,108,ink,'left')
  }
 }
 g.save();g.setLineDash([3,3]);line(813,499,813,636,brass,1);g.restore();
 circle(815,497,6,navy);circle(815,635,6,navy);
 wheel(900,525,14,'#ffda8f');line(839,525,875,525,gold,.8);line(925,525,961,525,gold,.8);
 text('05:10',900,567,47,135,'#fff0c8','center',true);
 text('伍 輪 站　首 班 車',900,608,13,134,'#ffe6b3');
 if(complete){
  g.save();g.translate(82,423);g.rotate(-.18);
  g.fillStyle='#8c3322';g.fill(new Path2D('M-36 17L-44 71 -23 62 -8 78 -2 28 4 28 14 78 26 60 46 70 39 18Z'));
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;circle(47*Math.cos(a),47*Math.sin(a),6,'#d68b44')
  }
  circle(0,0,49,'#882a24');circle(0,0,47,'#ffdf92',1.4);circle(0,0,42,'#ffdf92',.7);
  wheel(0,-17,12,'#ffde8b');
  text('零號席',0,11,20,68,'#fff0b5');
  for(let i=-2;i<=2;i++)star(10*i,31-i*i,3,'#ffde8b');
  g.restore()
 }
 return canvas
}
const endingNames=['十三分鐘的雨','一封給你的信','零號月台'];
const endings=[
 ['展廳暗了下來。銀幕一片黑。銀幕下，窗框滴下的雨正慢慢盛滿一個玻璃杯。有人起初以為螢幕壞了，後來也安靜地坐下。','放到第十二分鐘，一個人收好濕傘推門進來。最靠門的那排觀眾往裡挪了挪。他坐下的時候，杯裡正好落進最後一滴雨。','放映表上，原本的「缺片」兩個字被你改成了「中場休息」。'],
 ['你把紅傘撐在展廳門口，下面放一疊空白卡。第一張寫著「若你也有過不敢敲門的晚上，想留給門外的人一句什麼？」','第一個禮拜，信箱裡只有四張回信，一眼就認得出筆跡。第二週有八張。後來大梅每天開館，都得先去買一捆新繩子。','到了雨季，整間博物館的屋簷下都掛滿了紙船。'],
 ['你和四個人一起把一張長椅搬上月台。CC 用粉筆在地上畫了一個圈。諾琳把鏡頭轉向窗外。珞珞握著兩支手把，一支插好，一支留著。','午夜前，你收到一則沒有名字的留言。「去年拿紅傘的人，今天有來嗎？」你抬起頭。簷下有七八把紅傘，沒有人去數哪一把是第一把。','大梅把一碗沒有薑的湯遞給你。「你忙五個晚上了，換我們等。先坐一下，好不好？」這一次，零號坐的是你。']
];
function finalScene(page=0){
 const lines=[
 ['首班車抵達前','你把修復報告放在長椅上。封面寫著「缺失影像，零格」。背後傳來一聲很輕的笑。',500],
 ['珞珞','「填跳電的是我。那時候我以為，大家以為是意外，就不會再怪那個晚到的人。結果……我害他背了一整年。」',277],
 ['諾琳','「直播切掉前，聊天室有個人問，能不能只進來坐十三分鐘。我說，『好，聽見車鈴就過來』。」',400],
 ['大梅','「那是我第一次看到，有人把手擺在門把上那麼久。我隔著玻璃把手貼在門上。他也把手貼上來，過了一會兒，才輕輕敲了三下。」',600],
 ['CC','「你來的那天，也在門口站了一會兒。那時候我就想，我們應該把零號留在外面。這樣一個人不用先鼓起勇氣進來，才知道裡面有他的位子。」',723],
 ['展覽要開門了','你把工作單翻過來。背面的標題欄還空著。回顧展的最後十三分鐘，交給你了。',500]
 ];
 const [t,w,x]=lines[page];
 dialog('talk',t,'<p>'+w+'</p>',[[page===5?'安排放映':'繼續',()=>page===5?decision():finalScene(page+1),true],...(page===0&&logbook.endings.some(Boolean)?[['直接選擇',decision]]:[])],{over:'終章　／　伍輪站　05:10',x,side:x>600})
}
function decision(){
 const n=countHidden();
 dialog('paper','最後十三分鐘','<p>保留當晚的聲音，或者給那位來客留一個回音。你的決定會成為展覽的最後一件作品。</p><div class="noteline">幕後來信　'+n+' / 4　'+(logbook.unlocked?'傘架已開':'傘架上還有一把鎖。')+'</div>',[
 ['照原樣，放完那一場雨',()=>ending(0),true],['把螢幕換成一個信箱',()=>ending(1)],
 [logbook.unlocked?'把零號搬到月台上':'調查傘架的鎖',()=>logbook.unlocked?ending(2):secretLock(decision)]],{over:'展覽提案　／　可回來重選',stack:true})
}
function secretLock(back=decision){
 const n=countHidden();
 if(logbook.unlocked)return dialog('paper','不必進門的座位','<p>傘架裡藏著一張長椅的交貨單。送貨地址寫著「伍輪站，月台最靠近博物館的那一頭」。即使休館，也請留給人坐。</p>',[['放回去',back],['搬椅子去月台',()=>{if(!playing||state.room!==14)enter(14,false,()=>ending(2));else ending(2)},true]],{over:'零號月台　／　隱藏提案',onClose:back});
 if(n<4)return dialog('journal','缺少傘牌','<p>四枚銅牌才能把鎖喚醒。第二夜的四間展館裡，各有一個藍色菱形。可以從調查簿直接回訪，取完再回清晨月台。</p><div class="noteline">已找到　'+n+' / 4</div>',[['返回',back],['尋找傘牌',()=>journal(back,2),true]],{over:'幕後來信',onClose:back});
 const key=[];
 dialog('pause','被雨洗掉的刻度','<p>按當晚四件事發生的順序，掛上對應的傘牌。</p><div class="tagLine" id="sequence"></div><div class="keyPads">'+tags.map((t,i)=>'<button data-tag="'+i+'"><b>'+t[3]+'</b>'+t[2]+'</button>').join('')+'</div><div id="status" class="response" role="status">需要查時間時，翻開紀錄。</div>',
 [['查紀錄',()=>{$('status').textContent=[2,3,4,5].map(i=>chapters[i].title+' '+chapters[i].time).join('　')}],['取下',()=>{key.pop();render()}],['開鎖',()=>{
  if(key.join('')!=='1032'){$('status').textContent='鎖舌沒有鬆開。請核對四件事的時間。';return}
  logbook.unlocked=true;save();ring();secretLock(back)
 },true]],{over:'零號　／　傘架',onClose:back});
 function render(){
  $('sequence').textContent=Array.from({length:4},(_,i)=>tags[key[i]]?.[3]||'＿').join('　');
  for(const b of panel.querySelectorAll('[data-tag]'))b.disabled=key.includes(+b.dataset.tag)
 }
 panel.querySelectorAll('[data-tag]').forEach(b=>b.onclick=()=>{key.push(+b.dataset.tag);render()});render()
}
function ending(k,review=false,back=decision){
 if(!review){logbook.endings[k]=true;save();ring()}
 const memories=keepsakes.map((c,j)=>c.options[logbook.choices[j]]?.[2]).filter(Boolean);
 const display=memories.length?'<div class="kept"><b>開展那天，你留下的布置</b>'+memories.map(v=>'<div>'+v+'</div>').join('')+'</div>':'';
 dialog('paper',endingNames[k],endings[k].map(t=>'<p>'+t+'</p>').join('')+display,[['查看紀念票',()=>postcard(k,review,back),true,'letter']],{over:'零號月台　／　結局 0'+(k+1),onClose:()=>postcard(k,review,back)})
}
function postcard(k,review,back){
 const count=logbook.parts.reduce((s,p)=>s+p.hint,0);
 const words=['零號手把','雨聲母帶','畫外的信','紙船座位卡','備援訊號','十三齒星鐘'];
 const url=farewellCard(k,endingNames[k],words,logbook.unlocked).toDataURL('image/png');
 dialog('card',endingNames[k],'<img alt="五人清晨紀念票" src="'+url+'"><small class="sm">調查 '+elapsed()+'　·　自行通關 '+logbook.parts.filter(p=>!p.assist).length+' / 12　·　提示 '+count+' 則</small>',[[review?'回調查簿':'重選結局',back],['回到標題',toMenu],['儲存紀念票',()=>{},true,'download']],{over:'伍輪博物館　／　結案紀念',onClose:back});
 const btn=panel.querySelector('.act.hot'),link=document.createElement('a');link.className='act hot';link.innerHTML=btn.innerHTML;link.download='伍輪_零號月台_'+endingNames[k]+'.png';link.href=url;btn.replaceWith(link)
}
