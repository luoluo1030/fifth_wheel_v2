// The windmill at Plum Creek. All coordinates use the native 360 × 150 cabinet.
function mountGolf(root,win){
  root.innerHTML=`<style>
#toy .mg{display:grid;gap:9px;justify-items:center;line-height:1.4}
#toy .mg canvas{display:block;width:100%;max-width:550px;aspect-ratio:12/5;image-rendering:pixelated;cursor:crosshair;touch-action:none;outline:1px solid #e8be7e99;border-radius:4px}
#toy .mgctrl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;align-items:center;gap:10px;width:100%}
#toy .mg label{display:block;font-size:14px;text-align:center;white-space:nowrap}
#toy .mg output{color:#ffd995;font-variant-numeric:tabular-nums}
#toy .mg input{display:block;width:100%;margin:0;cursor:pointer;height:30px;accent-color:#f6c77b;touch-action:none}
#toy .mg button{font-size:16px;background:#f4cc86;color:#472616;min-height:44px;border:1px solid #f9dfa6;box-shadow:inset 0 0 0 3px #e2b56e;padding:4px 13px;border-radius:4px}
#toy .mg button:disabled{cursor:default;opacity:.65}
#toy .mg .msg{color:#ffdfaa;font-size:15px;line-height:1.45}
#toy .mg .assist{font-size:14px;background:transparent;color:#ffdfaa;box-shadow:none;min-height:36px}
@media(max-height:530px){#toy .mg{gap:5px}#toy .mg canvas{max-width:min(100%,105vh)}#toy .mg .msg{font-size:14px}#toy .mg input{height:23px}#toy .mg button{min-height:36px}}
</style><div class="mg">
<canvas width="360" height="150" role="img" aria-label="溪谷迷你高爾夫。白球在左下方，木橋在中央，球洞在右上方。點球場瞄準，也可以調整下方滑桿。"></canvas>
<div class="msg" role="status" aria-live="polite">點紅旗瞄準，讓球滾過木橋吧！</div>
<div class="mgctrl"><label>角度 <output></output><input type="range" aria-label="擊球角度" min="-180" max="180" value="-4"></label>
<label>力道 <output></output><input type="range" aria-label="擊球力道" min="1" max="100" value="85"></label><button type="button">揮桿</button></div>
<button class="assist" type="button" hidden>請大梅幫忙打進洞</button></div>`;
  const el=root.querySelector('.mg'), canvas=el.querySelector('canvas'), c=canvas.getContext('2d'),
    [angle,power]=el.querySelectorAll('input'),[deg,pct]=el.querySelectorAll('output'),
    [hit,help]=el.querySelectorAll('button'),msg=el.querySelector('.msg');
  let x=55,y=106,shots=0,phase='ready',frame=0,elapsed=0,previous=0,
    vx=0,vy=0,fromX=x,fromY=y,lastStep=0;
  const hx=305,hy=54,tau=Math.PI*2,still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rect=(a,b,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(a),Math.round(b),w,h)};
  function dot(a,b,r,col){
    for(let k=-r;k<=r;k++){
      const w=Math.floor(Math.sqrt(r*r-k*k));
      rect(a-w,b+k,2*w+1,1,col)
    }
  }
  function line(a,b,u,v,size,col){
    const n=Math.ceil(Math.hypot(u-a,v-b))||1;
    for(let k=0;k<=n;k++)rect(a+(u-a)*k/n-size/2,b+(v-b)*k/n-size/2,size,size,col);
  }
  // Paint the static enamel cabinet and inlaid landscape once.
  let seed=589;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  rect(0,0,360,150,'#301d23');
  for(let i=2;i<150;i+=8){
    rect(2,i,356,7,'#804938');rect(2,i,356,1,'#af6947');
    for(let j=0;j<12;j++)rect(3+340*rnd(),i+2+rnd()*4,5+Math.round(9*rnd()),1,'#693728')
  }
  rect(5,5,350,140,'#efb760');rect(6,6,348,138,'#4d2a2a');rect(8,8,344,134,'#203936');
  for(let i=0;i<90;i++){
    const a=rnd()*360,b=i%2?11:138;
    dot(a,b,Math.floor(4+7*rnd()),'#163032');dot(a,b-2,5,i%3?'#386243':'#49734d');
    dot(a-2,b-4,2,'#85a050');
    if(i%4===0){dot(a+2,b-1,2,'#d4786f');rect(a+1,b-2,1,1,'#ffd38a')}
  }
  for(let a of [6,353])for(let b of [6,143]){dot(a,b,4,'#492824');dot(a,b,3,'#c18348');dot(a-1,b-1,1,'#ffdb88')}
  // Green and recessed walnut rails.
  rect(11,17,338,121,'#2c1823');rect(12,17,336,116,'#cf8851');rect(13,18,334,114,'#f8ca7e');
  rect(14,19,332,112,'#6b3928');rect(16,22,328,107,'#203a38');
  for(let j=0;j<10;j++)for(let i=0;i<30;i++)rect(18+11*i,24+11*j,Math.min(11,324-11*i),Math.min(11,103-11*j), (i+j)%2?'#53894e':'#588f52');
  for(let i=0;i<600;i++)rect(18+322*rnd(),25+101*rnd(),1+(i%2),1,i%3?'#487c4f':'#7ea651');
  rect(18,24,324,4,'#122b2c44');rect(18,125,324,2,'#92b553');
  for(let i=18;i<342;i+=18){
    rect(i,17,1,4,'#62312c');rect(i,129,1,4,'#693728');rect(i+2,129,2,1,'#fee5a9')
  }
  for(let k=0;k<=102;k++){
    const a=Math.floor(4*Math.cos(k*.094)+3*Math.sin(k*.16));
    rect(160+a,24+k,41,1,'#abac5d');rect(162+a,24+k,37,1,'#254d45');
    rect(163+a,24+k,34,1,'#24617a');rect(166+a,24+k,29,1,'#338696')
  }
  for(let i=0;i<28;i++){let a=165+25*rnd(),b=26+98*rnd();rect(a,b,4,1,'#82cfbf')}
  rect(150,45,60,63,'#13292788');rect(149,43,62,61,'#582b22');
  for(let i=0;i<10;i++){
    rect(150+i*6,44,5,59,i%2?'#c18148':'#b97342');
    rect(150+i*6,46,1,53,'#dda35c');rect(151+i*6,51,3,1,'#97503d');
    rect(152+i*6,64+12*rnd(),1,15,'#9f543c');
  }
  for(let b of [44,100]){
    rect(146,b-2,68,6,'#592b26');rect(147,b-2,66,3,'#bf7542');rect(147,b-2,66,1,'#ffda8c');
    for(let a of [148,179,211]){dot(a,b,4,'#442429');dot(a,b-1,3,'#c77939');dot(a,b-2,2,'#edb964');rect(a-1,b-3,2,1,'#fff0ae')}
  }
  // Windmill, stone foundation and tiny sheep with a bowl of rice.
  const cx=239,cy=35;
  rect(cx-13,cy+17,30,4,'#38513c');rect(cx-10,cy-1,21,20,'#723433');
  rect(cx-9,cy,18,17,'#ce8e5e');rect(cx-9,cy,13,17,'#f7d693');
  rect(cx-2,cy+9,5,10,'#6a392c');rect(cx-7,cy+3,3,4,'#25434c');rect(cx+4,cy+3,3,4,'#25434c');
  for(let k=0;k<15;k++){rect(cx-k,cy-17+k,k*2+1,1,'#893231');rect(cx-k+1,cy-17+k,k,1,'#de5f42')}
  rect(cx-14,cy-2,29,3,'#56242a');
  const sx=91,sy=40;
  rect(sx-12,sy+9,28,3,'#32583b');
  for(let a of [-7,5])rect(sx+a,sy+4,3,6,'#462936');
  for(let i=0;i<6;i++)dot(sx+Math.cos(i*tau/6)*6,sy+Math.sin(i*tau/6)*3,6,'#dbbca1');
  for(let i=0;i<6;i++)dot(sx+Math.cos(i*tau/6)*6,sy-2+Math.sin(i*tau/6)*3,6,'#fff2d1');
  dot(sx+10,sy,6,'#62403c');rect(sx+11,sy-2,2,2,'#fff7df');dot(sx+8,sy-6,3,'#ffcf7f');
  dot(sx+24,sy+5,6,'#9e4939');dot(sx+24,sy+3,5,'#ffedcf');rect(sx+17,sy+5,14,2,'#633e30');rect(sx+19,sy+7,10,2,'#df714c');
  const back=document.createElement('canvas');back.width=360;back.height=150;back.getContext('2d').drawImage(canvas,0,0);
  function draw(t){
    c.drawImage(back,0,0);
    for(let i=0;i<12;i++){
      let b=(i*31+t*23)%99+25;
      if(b<40||b>106)rect(170+(i*17)%14,b,4,1,'#9de1d9')
    }
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2+t*.82,dx=Math.cos(a),dy=Math.sin(a);
      line(cx,cy,cx+dx*25,cy+dy*25,2,'#573233');
      line(cx+dx*10,cy+dy*10,cx+dx*24,cy+dy*24,5,'#924531');
      line(cx+dx*10-dy,cy+dy*10+dx,cx+dx*24-dy,cy+dy*24+dx,3,'#ffe299');
    }
    dot(cx,cy,4,'#672f2b');dot(cx,cy,2,'#ffc66a');
    dot(hx,hy,9,'#c3b468');dot(hx,hy,8,'#315440');dot(hx,hy,6,'#142635');
    rect(hx,hy-37,2,37,'#fff0b4');dot(hx+1,hy-37,2,'#f7b850');
    for(let k=0;k<21;k++)rect(hx+2+k,hy-35+k*.32+Math.sin(t*3-k*.4),1,Math.ceil((21-k)*.62),k<3?'#8c272c':'#f24b39');
    if(phase==='ready'){
      let a=angle.value*Math.PI/180;
      for(let i=8;i<=power.value*3;i+=6){
        let u=x+Math.cos(a)*i,v=y+Math.sin(a)*i;
        if(u<21||u>338||v<28||v>122)break;
        rect(u-1,v-1,2,2,'#ffefab')
      }
      let u=x+Math.cos(a)*power.value*3,v=y+Math.sin(a)*power.value*3;
      if(u>=20&&u<340&&v>=26&&v<=125)for(let i=0;i<10;i++)rect(u+Math.sin(i*tau/10)*5,v+Math.cos(i*tau/10)*5,2,2,'#ffdc85')
    }
    if(phase==='wet'||phase==='won'){
      for(let i=0;i<14;i++){let r=elapsed*(i%3+1)*31;rect(x+Math.cos(i*2.4)*r,y-Math.abs(Math.sin(i*2.4))*r+elapsed*elapsed*38,2,2,phase==='wet'?'#b7f9ff':i%2?'#fff6cd':'#ffc951')}
    }else{
      rect(x-4,y+3,10,3,'#16242388');dot(x,y,5,'#3b3735');dot(x,y,4,'#bcbdad');dot(x-1,y-1,3,'#fff6d8');dot(x-2,y-2,1,'#ffffff');
    }
  }
  function label(){deg.textContent=angle.value+'°';pct.textContent=power.value+'%';draw(frame)}
  function aim(a,b){
    if(phase!=='ready')return;
    if(Math.hypot(a-hx,b-hy)<18||(a>=hx-5&&a<hx+28&&b>=hy-40&&b<hy)){a=hx;b=hy}
    angle.value=Math.round(Math.atan2(b-y,a-x)*180/Math.PI);
    power.value=Math.round(Math.hypot(b-y,a-x)/3);label()
  }
  function aimEvent(e){
    let r=canvas.getBoundingClientRect();
    aim((e.clientX-r.left)*360/r.width,(e.clientY-r.top)*150/r.height)
  }
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);aimEvent(e)};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))aimEvent(e)};
  angle.oninput=power.oninput=label;
  function enable(b){for(let item of [angle,power,help,hit])item.disabled=!b}
  function play(){
    if(phase!=='ready')return;
    enable(false);fromX=x;fromY=y;
    const a=angle.value*Math.PI/180,speed=Math.sqrt(2*420*power.value*3);
    vx=Math.cos(a)*speed;vy=Math.sin(a)*speed;phase='rolling';shots++;elapsed=0;
    msg.textContent='第 '+shots+' 桿，咻！';
  }
  hit.onclick=play;
  help.onclick=()=>{if(phase==='ready'){x=55;y=106;aim(hx,hy);play()}};
  function retry(){
    const wet=phase==='wet';
    if(wet){x=fromX;y=fromY}
    phase='ready';enable(true);help.hidden=shots<3;
    msg.textContent=wet?'噗通！球撈回來了。點紅旗再試一次。':x>209?'過橋了！輕輕推進洞吧。':'大梅幫你瞄好了，再揮一桿！';
    if(x<210&&x>150&&y>43&&y<101)aim(hx,hy);
    else if(x<150&&(y>109||y<47))aim(229,72);
    else aim(hx,hy);
  }
  function sim(dt){
    x+=vx*dt;y+=vy*dt;
    if(x<22||x>338){vx*=-.65;x=Math.max(22,Math.min(338,x))}
    if(y<28||y>122){vy*=-.65;y=Math.max(28,Math.min(122,y))}
    if(x>=163&&x<=197&&(y<47||y>98)){
      phase='wet';elapsed=0;return;
    }
    if(Math.hypot(hx-x,hy-y)<10){
      phase='won';elapsed=0;x=hx;y=hy;
      msg.textContent=shots===1?'一桿進洞！羊咩咩都看傻了。':'第 '+shots+' 桿，進洞了！大梅舉起了飯碗。';
      return
    }
    const s=Math.hypot(vx,vy);
    if(s<420*dt){retry();return}
    const d=1-420*dt/s;vx*=d;vy*=d
  }
  function tick(now){
    if(!el.isConnected||phase==='done')return;
    const dt=Math.min(.065,(now-previous)/1000);previous=now;elapsed+=dt;
    if(phase==='rolling'){
      lastStep+=dt;
      while(lastStep>=1/180&&phase==='rolling'){lastStep-=1/180;sim(1/180)}
      if(phase!=='rolling')lastStep=0
    }
    if(phase==='wet'&&elapsed>.5)retry();
    if(phase==='won'&&elapsed>.95){phase='done';win();return}
    if(!still)frame+=dt;
    draw(frame);requestAnimationFrame(tick)
  }
  label();requestAnimationFrame(tick)
}
