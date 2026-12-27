'use strict';
const canvas=$('scene'),ctx=canvas.getContext('2d',{alpha:false}),images={};
const profiles=faces.map(name=>name+'-side');
const castSprites=[...faces,...profiles,...firstStaff.map(p=>p.sprite),'smile'];
const loaded=Promise.all(['cover','platform','empty','lobby','post','hero',...castSprites,...wings,'tree','cabin',...wingsLate,'tram','globe','mail'].map(name=>new Promise((resolve,reject)=>{
 const a=new Image();images[name]=a;a.onload=resolve;a.onerror=reject;a.src=(['tram','globe','mail'].includes(name)?name+'.svg':'../art/'+name+'.webp')+(castSprites.includes(name)?'?v=2.1':'')
})));
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t;
// Heights in the background's 1000 × 562.5 coordinate system, measured up from the soles.
const heroHeight=[204,246,236,236,236,236,236,218,236,236,236,236,236,236,204];
const guestHeight=[225,232,222,238],guestFloor=451;
const atriumX=[277,400,600,723],atriumHeight=216;
const ground=room=>room===0||room===endRoom?437:467;
const walkX=(x,room=state.room)=>{
 const margin=Math.ceil(heroHeight[room]*.325);
 return clamp(x,margin,1000-margin)
};
let W=0,H=0,dpr=1,ratio=1,scale=1,ox=0,oy=0,clock=0,timeLast=0,journey=0,instant=true;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function resize(){
 const bounds=canvas.getBoundingClientRect();W=bounds.width;H=bounds.height;ratio=W/H;dpr=Math.min(devicePixelRatio||1,2,1900/Math.max(W,H));canvas.width=Math.round(W*dpr);canvas.height=Math.round(H*dpr);instant=true
}
new ResizeObserver(resize).observe(canvas);resize();
function placeCamera(dt){
 const port=ratio<=1,talk=shown==='talk',room=state.room;
 const staff=firstStaff[current()];
 const base=Math.max(H/562.5,W/1000);
 const mag=talk&&!reduce?(port?1.12:1.32):(port?1.04:1.16);
 // Keep both faces in a narrow frame, and leave headroom on wide phones.
 const s=playing?Math.max(base,Math.min(base*mag,port?W/220:H/(talk?357:425))):(port?H/350:base);
 const viewport=W/s;
 let center=playing?state.x+facing*Math.min(42,viewport*.08):port?500:Math.max(500,650-viewport*.15);
 // Keep the full staff silhouette in shot as the traveller approaches on mobile.
 if(playing&&port&&!talk&&staff){
  const d=Math.abs(staff.at-state.x);
  center=mix(center,(staff.at+state.x)/2,clamp((136-d)/30,0,1))
 }
 if(talk&&focusX!==null){
  const guest=room>=3&&room<=6&&focusX===cast[room-3].at||room>=8&&room<endRoom&&focusX===afterStories[room-8].spot;
  const host=room===1&&focusX>500&&focusX<610;
  const subject=host?665:focusX;
  const pair=(guest||host||staff?.at===focusX)&&Math.abs(subject-state.x)<185;
  const mid=pair?(state.x+subject)*.5:subject;
  center=mid+(port?0:(veil.classList.contains('side')?-1:1)*viewport*.218);
 }
 let xx=clamp(center-viewport*.5,0,Math.max(0,1000-viewport));
 const baseY=playing?ground(room):port?490:443;
 const foot=playing?(port?(talk?.595:.752):talk?.827:.797):port?.712:.836;
 let yy=clamp(baseY-H/s*foot,0,Math.max(0,562.5-H/s+(port&&talk?140:0)));
 const k=instant||reduce?1:1-Math.exp(-dt*5.8);
 scale=mix(scale,s,k);ox=mix(ox,xx,k);oy=mix(oy,yy,k);
 if(W/scale>1000)ox=(1000-W/scale)/2;
 if(H/scale>562.5)oy=(562.5-H/scale)/2;
 instant=false
}
const lamps=[[[110,119,62],[414,113,66],[655,119,64],[790,229,47],[976,230,45],[881,252,139]],[[490,295,65],[832,169,51],[921,365,85]],[[25,178,58],[740,170,49],[388,290,68]]];
const particles=Array.from({length:510},(_,i)=>({x:Math.random()*1000,y:Math.random()*620,s:Math.random(),phase:i*2.31}));
const windowMask=[new Path2D('M0 56H750V413H0Z'),new Path2D('M0 27H130Q174 -13 215 27H369V355H0Z'),new Path2D('M265 80H382Q465 -47 552 80H684V325H265Z')];
lamps.push([[95,80,80],[780,77,84],[831,240,75],[275,107,38]],[[79,75,70],[395,298,55],[907,133,84]],[[154,180,47],[749,119,90]],[[215,276,55],[648,334,39],[552,154,66]],[[217,88,97],[780,88,91],[60,300,66],[516,107,151]]);
windowMask.push(new Path2D('M423 56Q497 -45 571 56L571 341H422Z M579 74H722V340H579Z'),new Path2D('M390 90Q505 -30 630 90H665V355H390Z'),new Path2D('M307 70Q473 -58 644 70V302H307Z'),new Path2D('M418 129H626V333H418Z'),new Path2D());
for(let i=0;i<6;i++){
 windowMask.push(new Path2D('M456 114H606V335H456Z'));
 lamps.push([[124,167,53],[540,138,91],...[
 [[220,291,47],[753,280,82]],[[155,281,63],[773,238,90]],[[197,271,75],[797,170,77]],
 [[314,105,97],[843,267,75]],[[316,88,73],[956,104,66],[918,206,57]],[[192,251,60],[772,300,63]]
 ][i]])
}
windowMask.push(new Path2D());
lamps.push([[454,169,151],[795,234,75],[231,260,80]]);
const trainMask = new Path2D('M-2 219 L29 218 33 204 72 204 73 199 119 199 119 204 136 204 136 211 154 212 165 211 166 204 202 204 205 199 243 199 245 204 280 204 278 199 257 179 303 151 319 147 313 144 317 143 344 140 360 148 358 151 339 146 302 164 269 180 303 204 307 210 347 210 355 218 419 219 422 224 447 220 473 226 476 249 484 253 485 264 478 266 478 342 486 343 486 370 478 370 478 390 489 410 452 411 444 397 432 409 374 403 313 414 295 412 278 405 141 404 123 414 106 414 92 405 32 405 27 410 0 409Z');
let tramLayer;
function drawPlatform(){
 if(!tramLayer){
  tramLayer=document.createElement("canvas");tramLayer.width=821;tramLayer.height=698;
  let temp=tramLayer.getContext('2d');temp.scale(1.672,1.672);temp.clip(trainMask);temp.drawImage(images.platform,0,0,1000,562.5);
 }
 ctx.drawImage(images.empty,0,0,1000,562.5);
 const p=playing?clamp((journey-.45)/4.7,0,1):0;
 if(p<1){
  const tr=reduce?0:505*p*p;
  ctx.save();ctx.globalAlpha=reduce?1-p:1;
  ctx.drawImage(tramLayer,-tr,0,491,417.46);ctx.restore();
  ctx.save();ctx.globalAlpha=(1-p)*.83;ctx.translate(-tr,0);
  for(let i=0;i<11;i++){const y=451+i*10;ctx.drawImage(images.platform,0,Math.floor(y*1.672),819,17,Math.sin(clock*4+i*2)*1.3,y,490,10.2)}ctx.restore()
 }
}
const glowMap={};
function glow(x,y,r,opacity,color='251,163,48'){
 let img=glowMap[color];if(!img){img=document.createElement('canvas');img.width=img.height=192;const c=img.getContext('2d');let g=c.createRadialGradient(96,96,0,96,96,96);g.addColorStop(0,'rgba('+color+',1)');g.addColorStop(.32,'rgba('+color+',.4)');g.addColorStop(1,'rgba('+color+',0)');c.fillStyle=g;c.fillRect(0,0,192,192);glowMap[color]=img}
 ctx.globalAlpha=clamp(opacity,0,1);ctx.drawImage(img,x-r,y-r,2*r,2*r);ctx.globalAlpha=1;
}
function effects(room){
 ctx.save();ctx.clip(windowMask[room]);
 ctx.strokeStyle=room?'#bbdfff86':'#dbecffaa';ctx.lineWidth=.58;
 for(let band=0;band<3;band++){
  ctx.beginPath();
  for(let i=band;i<particles.length;i+=3){let p=particles[i],y=(p.y+clock*(205+p.s*295))%472-15,x=p.x-y*.068;if(room===0&&journey<4&&x<493&&y>199&&x<490-505*Math.pow(Math.max(0,journey-.45)/4.7,2)) continue;
   ctx.moveTo(x,y);ctx.lineTo(x-.7-band*.27,y+4+p.s*12)}
  ctx.globalAlpha=reduce?0:(room?.42:.66)*(band+1)/3;ctx.stroke()
 }
 ctx.restore();
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,r] of lamps[room])glow(x,y,r,.26+Math.sin(clock*2+x)*.038+Math.sin(clock*6.6+y)*.024);
 if(room===0){
  glow(881,260,165,.11+.05*Math.sin(clock*2));
  if(!reduce){
   ctx.strokeStyle='#cde4ff';ctx.lineWidth=.62;ctx.beginPath();
   for(let i=0;i<52;i++){let p=particles[i],t=(clock*1.14+p.s*33)%1;ctx.moveTo(p.x+7*t,457+p.y*.15);ctx.ellipse(p.x,457+p.y*.15,7*t,1.85*t,0,0,Math.PI*2)}
   ctx.globalAlpha=.24;ctx.stroke();
   for(let i=0;i<175;i++){const p=particles[i],x=p.x,y=452+p.y*.17;ctx.fillStyle=i%3===0?'#ffb959':'#c1d9ff';ctx.globalAlpha=.09*(1+Math.sin(i+clock*2.4));ctx.fillRect(x+2*Math.sin(i+clock),y,p.s*16,.8)}
  }
 }else{
  for(let i=0;i<59;i++){const p=particles[i];let t=clock*.55+p.phase;ctx.fillStyle='#fff4b4';ctx.globalAlpha=(.48+.35*Math.sin(t))*p.s;ctx.fillRect(p.x+7*Math.sin(t),50+(p.y+clock*7*p.s)%395,.65+p.s,.7+p.s)}
 }
 ctx.restore()
}
function drawActor(room){
 const x=state.x,y=ground(room),h=heroHeight[room],dir=facing;
 const step=h*.106;
 let frame=(clock%4.34<.16||clock%7.6<.09)?9:8;
 if(playing&&moving)frame=Math.floor(walked/step)%8;
 else if(playing&&pose!==8)frame=pose;
 const sy=(h+(moving?0:Math.sin(clock*2.3)*1.45))/366,sx=h/366;
 function actor(flip){
  ctx.save();ctx.translate(x,y);ctx.scale(dir*sx,sy*(flip?-.77:1));ctx.drawImage(images.hero,(frame%4)*256,Math.floor(frame/4)*384,256,384,-128,-376,256,384);ctx.restore()
 }
 ctx.save();ctx.fillStyle='rgba(10,5,12,.48)';ctx.beginPath();ctx.ellipse(x,y-2,h*(moving?.25:.185),h*.036,0,0,Math.PI*2);ctx.fill();
 ctx.globalAlpha=room?.19:.24;actor(true);ctx.globalAlpha=1;
 ctx.imageSmoothingEnabled=true;actor(false);ctx.restore()
}
function foreground(room){
 ctx.save();
 const v=W/scale,b=oy+H/scale;
 ctx.translate(ox,0);
 if(room===0&&!reduce){
  ctx.strokeStyle='#d5ebff46';ctx.lineWidth=.9;ctx.beginPath();
  for(let i=0;i<46;i++){let p=particles[i],y=(p.y+clock*680)%605;let x=(p.x+1000-ox*1.24)%1000-y*.06;ctx.moveTo(x,y);ctx.lineTo(x-1,y+18*p.s)}ctx.stroke()
 }
 // Near brass stanchions pass in front of the player as the camera tracks.
 const parallax=ox*1.3;
 for(const worldX of (room===0?[42,791,1180]:[78,745,1110])){
  const x=worldX-parallax,y=b-45;if(x< -100||x>v+100)continue;
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#080917d9';ctx.fillRect(-4,8,8,48);ctx.fillRect(-7,9,14,6);
  const g=ctx.createRadialGradient(-3,-4,1,0,0,11);g.addColorStop(0,'#e4ad65');g.addColorStop(.46,'#734026');g.addColorStop(1,'#0b0b17');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,10,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#310e1a';ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(-126,53);ctx.quadraticCurveTo(-42,52,0,13);ctx.quadraticCurveTo(42,52,126,53);ctx.stroke();ctx.restore()
 }
 ctx.restore()
}
function tick(time){
 let dt=Math.min(.5,(time-timeLast)/1000||.016);timeLast=time;
 if(!document.hidden){
  if(shown&&shown!=='talk'&&shown!=='paper'&&!instant){requestAnimationFrame(tick);return}
  if(shown!=='pause'){clock+=dt;if(playing&&!shown&&!busy)journey+=dt}
  if(playing&&!shown&&!busy)updateWalk(Math.min(.09,dt));
  placeCamera(dt);ctx.setTransform(dpr*scale,0,0,dpr*scale,-ox*dpr*scale,-oy*dpr*scale);
  if(!playing){drawTitle();requestAnimationFrame(tick);return}
  const room=state.room;
  const backdrop=images[['empty','lobby','post',...wings,'tree',...wingsLate][room]];
  if(!room)drawPlatform();else ctx.drawImage(backdrop,0,0,1000,562.5);
  // Portrait conversations frame the actors above the text. Carry the floor
  // under the panel and into the side margins while the camera moves.
  if(oy+H/scale>562.5){
   ctx.save();ctx.translate(0,562);ctx.scale(1,-2);
   ctx.drawImage(backdrop,0,-562.5,1000,562.5);ctx.restore();
   const fade=ctx.createLinearGradient(0,527,0,666);
   fade.addColorStop(0,'#07132200');fade.addColorStop(1,'#071322');
   ctx.fillStyle=fade;ctx.fillRect(0,527,1000,190)
  }
  effects(room);
  const staff=firstStaff[current()];
  if(staff)drawStaff(staff);
  else if(room>=8)drawLate(room);
  else if(room>=3)drawFriends(room);
  if(playing)drawActor(room);
  if(room!==7&&room!==endRoom)foreground(room);
  if(playing&&!shown&&!busy)positionSpots()
 }
 requestAnimationFrame(tick)
}

// Keep the feet fixed as an actor turns. Hair and tails extend beyond the centre.
const frontAnchor=[.496,.394,.439,.467], profileAnchor=[.475,.38,.40,.346];
function friend(g,i,x,y,h,dir=1,shimmer=0,side=false){
 const img=images[(side?profiles:faces)[i]];
 drawPerson(g,img,(side?profileAnchor:frontAnchor)[i],x,y,h,dir,shimmer,side)
}
function drawStaff(p){
 const breath=reduce?0:Math.sin(2.15*clock+1.9)*1.18;
 drawPerson(ctx,images[p.sprite],p.anchor,p.at,p.floor,p.height,state.x>p.at?-1:1,breath,true)
}
function drawPerson(g,img,anchor,x,y,h,dir,shimmer,side){
 const w=h*img.naturalWidth/img.naturalHeight,left=-w*anchor;
 g.save();g.translate(x,y);g.scale(dir,1);
 g.fillStyle='#110b19a8';g.beginPath();g.ellipse(0,-1,h*(side?.159:.19),h*.036,0,0,Math.PI*2);g.fill();
 g.save();g.scale(1,-.68);g.globalAlpha=.15;g.drawImage(img,left,-h+1,w,h);g.restore();
 g.save();g.shadowColor='#180e22a3';g.shadowBlur=6;g.shadowOffsetX=2;g.drawImage(img,left,-h+1-shimmer,w,h+shimmer);g.restore();g.restore()
}
function drawFriends(room){
 const pulse=i=>reduce?0:Math.sin(clock*2.2+i*1.55)*1.22;
 if(room!==7){
  const i=room-3,x=cast[i].at;
  friend(ctx,i,x,guestFloor,guestHeight[i],state.x>x? -1:1,pulse(i),true);
  if(logbook.parts[room-1].done){ctx.save();ctx.globalCompositeOperation='lighter';const p=cast[i].play;glow(p[0],p[1],76,.19+.045*pulse(2),'255,224,134');ctx.restore()}
  return
 }
 const v=W/scale,port=ratio<=1,cover=!playing;
 const cent=port?500:ox+v*.725,cy=cover?(port?446:451):450;
 const spacing=Math.min(port?88:115,v*(port?.229:.111));
 const height=cover?Math.min(spacing*2.54,H/scale*(port?.286:.526)):atriumHeight;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<95;i++){const p=particles[i],a=reduce?1:(1+Math.sin(clock*1.35+i*3))*.5;let x=192+p.x*.596+Math.sin(clock*.68+i)*12,y=30+p.y*.61+Math.cos(clock*.58+i)*11;
  glow(x,y,5+p.s*6,a*.46,'255,188,54');ctx.globalAlpha=a*.9;ctx.fillStyle='#ffeab0';ctx.fillRect(x-1,y,p.s*2+.8,2)
 }
 ctx.restore();
 for(const i of [0,3,1,2]){
  const x=cover?cent+(i-1.5)*spacing:atriumX[i];
  friend(ctx,i,x,cy+([0,8,10,2][i]),height*[.97,.99,.953,1.03][i],i<2?-1:1,pulse(i))
 }
}

// The same floor, sight lines and sprite anchors continue through the new wings.
function drawLate(room){
 const i=room-8,breath=j=>reduce?0:Math.sin(clock*2.2+j*1.55)*1.22;
 if(room===endRoom){
  for(const j of [0,3,1,2])friend(ctx,j,atriumX[j],428+[0,4,6,1][j],202*[.97,.99,.953,1.03][j],j<2?-1:1,breath(j));
  ctx.save();ctx.globalCompositeOperation='lighter';
  for(let n=0;n<54;n++){
   const p=particles[n],t=reduce?0:(clock*(.04+.071*p.s));let v=(p.s+t)%1;
   glow((p.x+v*105)%1000,96+347*v,3+p.s*4,.63*Math.sin(v*Math.PI),'255,197,97')
  }
  ctx.restore();return
 }
 const a=afterStories[i],j=a.who,x=a.spot;
 friend(ctx,j,x,guestFloor,guestHeight[j],state.x>x?-1:1,breath(j),true);
 if(logbook.parts[i+6].done){
  ctx.save();ctx.globalCompositeOperation='lighter';glow(a.play[0],a.play[1],104,.22+breath(0)*.05,i===0?'76,244,255':'255,203,102');
  if(i===4){ctx.fillStyle='#ff986a';ctx.fillRect(797,218,4,3)}
  ctx.restore()
 }
 if(i===5&&!reduce){
  const t=Math.sin(clock*3.14);
  ctx.save();ctx.translate(773,234);ctx.rotate(.12*t);
  ctx.strokeStyle='#da9438';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,71);ctx.stroke();
  ctx.globalCompositeOperation='lighter';glow(0,75,18,.68);ctx.restore()
 }
}

function drawTitle(){
 const s=Math.max(W/1672,H/941), x=(W-1672*s)*(ratio<.84?.79:.55), y=(H-941*s)*.52;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.drawImage(images.cover,x,y,1672*s,941*s);
 if(reduce)return;
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [a,b,r] of [[1460,127,112],[1270,168,88],[892,202,76],[755,349,83]]){
  glow(x+a*s,y+b*s,r*s,.21+.05*Math.sin(clock*2.4+a))
 }
 ctx.beginPath();ctx.lineWidth=.85;ctx.strokeStyle='#cce9ff56';
 for(let i=0;i<236;i++){
  const v=particles[i],dy=(v.y/620*(H+80)+clock*(350+420*v.s))%(H+80)-40,dx=(v.x/1000*(W+160)-dy*.16);
  ctx.moveTo(dx,dy);ctx.lineTo(dx-3*v.s,dy+18*v.s);
 }
 ctx.stroke();
 ctx.strokeStyle='#ffce8b99';
 for(let i=0;i<48;i++){
  const v=particles[i],p=(2*clock+v.phase)%1;
  ctx.beginPath();ctx.globalAlpha=.55*(1-p);ctx.ellipse(v.x/1000*W,H*(.8+v.y/3100),p*15,p*2,0,0,Math.PI*2);ctx.stroke()
 }
 ctx.restore()
}

