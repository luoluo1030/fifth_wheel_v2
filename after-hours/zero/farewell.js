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
 text('伍 輪 奇 物 博 物 館　／　閉 館 之 後',169,524,13,253,accent);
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
  text('全彩蛋',0,11,20,68,'#fff0b5');
  for(let i=-2;i<=2;i++)star(10*i,31-i*i,3,'#ffde8b');
  g.restore()
 }
 return canvas
}
