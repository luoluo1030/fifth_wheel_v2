'use strict';

// The five feeds form a line. A switch and its neighbours share a relay.
function mountStream(root,win){
 const names=['珞珞','諾琳','旅人','大梅','CC'];
 const art=['luoluo','noreen','smile','damei','cc'];
 const initial=0b01010;
 let feeds=initial,volume=1,frame=0,done=false;
 const glyph=(d)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const mic=glyph('M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0Z M5 10v1a7 7 0 0 0 14 0v-1M12 18v4M8 22h8');
 const camera=glyph('M2 6h13v13H2z M15 10l7-4v13l-7-5Z');
 const frameLabels=['近拍','雙人','全景'];
 const switchAt=i=>((7<<i)>>>1)&31;
 const count=mask=>mask.toString(2).split('1').length-1;
 function suggest(){
  // Search the 32 combinations so hints adapt to any route, including re-tries.
  let best=null;
  for(let keys=1;keys<=31;keys++){
   let mask=feeds;
   names.forEach((_,i)=>{if(keys&(1<<i))mask^=switchAt(i)});
   if(mask===31&&(best==null||count(keys)<count(best)))best=keys;
  }
  return names.find((_,i)=>best&(1<<i))
 }
 root.innerHTML='<div class="fw5 fw5-studio">'+
  '<div class="fw5-monitor"><div class="fw5-label"><span>伍輪　／　試播</span><b></b></div>'+
  '<div class="fw5-feeds">'+names.map((n,i)=>'<button aria-label="'+n+'" style="--face:'+[-51,-43.5,-49,-46.7,-48][i]+'%"><span><img alt="" src="../art/'+art[i]+'.webp?v=2.1"></span><b>'+n+'</b></button>').join('')+'</div></div>'+
  '<div class="fw5-mix" hidden><div class="fw5-control"><b>'+mic+'音量</b><button aria-label="音量減一">−</button><span class="fw5-vu">'+Array.from({length:5},()=>'<i></i>').join('')+'</span><button aria-label="音量加一">＋</button></div>'+
  '<div class="fw5-frames"><b>'+camera+'取景</b>'+frameLabels.map(v=>'<button>'+v+'</button>').join('')+'</div></div>'+
  '<div class="fw5-note" role="status" aria-live="polite"></div>'+
  '<div class="fw5-acts"><button class="minor">重設控台</button><button class="act hot"></button></div></div>';
 const get=s=>root.querySelector(s),list=s=>[...root.querySelectorAll(s)];
 const buttons=list('.fw5-feeds button'),meters=list('.fw5-vu i'),views=list('.fw5-frames button'),gains=list('.fw5-control button');
 const status=get('.fw5-note'),send=get('.fw5-acts .hot');
 function render(){
  const all=feeds===31;
  get('.fw5-label b').textContent=all?'連線 5 / 5　·　音量 '+volume+' 格':'連線 '+count(feeds)+' / 5';
  buttons.forEach((el,i)=>{
   const on=!!(feeds&(1<<i));
   el.setAttribute('aria-pressed',on);
   el.disabled=all;
   el.classList.toggle('fw5-out',all&&!(frame===2||frame===1&&(i===0||i===1)||frame===0&&i===2))
  });
  get('.fw5-mix').hidden=!all;
  views.forEach((e,i)=>e.setAttribute('aria-pressed',i===frame));
  gains[0].disabled=volume===0;gains[1].disabled=volume===5;
  meters.forEach((m,i)=>m.classList.toggle('fw5-lit',volume>i));
  send.textContent=all?'開始實況':'連線提示';
  if(!all)status.textContent='點頭像會切換自己和左右鄰座的訊號。讓五盞燈全亮。';
  else if(volume===3&&frame===2)status.textContent='五個人都入鏡了。珞珞倒數，三、二、一！';
  else status.textContent='諾琳提醒你，「音量三格剛剛好。記得把五個人都拍進去！」'
 }
 buttons.forEach((el,i)=>el.onclick=()=>{
  if(feeds===31||done)return;
  feeds^=switchAt(i);render();
  if(feeds===31)gains[1].focus({preventScroll:true})
 });
 views.forEach((el,i)=>el.onclick=()=>{frame=i;render()});
 gains.forEach((el,i)=>el.onclick=()=>{volume=Math.max(0,Math.min(5,volume+(i?1:-1)));render()});
 get('.fw5-acts .minor').onclick=()=>{feeds=initial;volume=1;frame=0;render()};
 send.onclick=()=>{
  if(done||!root.isConnected)return;
  if(feeds!==31)status.textContent='下一步點「'+suggest()+'」。卡住時可以再問一次。';
  else if(volume!==3)status.textContent='目前音量 '+volume+' 格。按「'+(volume>3?'−':'＋')+'」調到三格。';
  else if(frame!==2)status.textContent='還有人在畫面外。切換到「全景」試試。';
  else{done=true;win()}
 };
 render()
}

function mountClock(root,win){
 const days='日一二三四五六',week=7*96,start=6*96+94;
 let time=start,done=false;
 const marks=Array.from({length:60},(_,i)=>'<path d="M100 17v'+(i%5?4:8)+'" stroke="'+(i%5?'#c1955b':'#ffde88')+'" stroke-width="'+(i%5?1:2.6)+'" transform="rotate('+6*i+' 100 100)"/>').join('');
 const digits=Array.from({length:12},(_,i)=>'<text x="'+(100+Math.sin(i*Math.PI/6)*66)+'" y="'+(105-Math.cos(i*Math.PI/6)*66)+'">'+(i||12)+'</text>').join('');
 const directions=['星期','小時','刻鐘'];
 root.innerHTML='<div class="fw5 fw5-clock"><div class="fw5-inscription">「星期天，晚上八點。老地方見。」</div>'+
 '<div class="fw5-mechanism"><svg class="fw5-dial" aria-hidden="true" viewBox="0 0 200 200">'+
 '<defs><linearGradient id="fw5-rim" x1="0" x2=".8" y1="0" y2="1"><stop stop-color="#ffefa4"/><stop offset=".26" stop-color="#b67b39"/><stop offset=".48" stop-color="#fff1b2"/><stop offset=".78" stop-color="#955827"/><stop offset="1" stop-color="#f2c474"/></linearGradient></defs>'+
 '<circle cx="100" cy="100" r="98" fill="url(#fw5-rim)"/><circle cx="100" cy="100" r="93" fill="#301f21" stroke="#6b3f22" stroke-width="2"/>'+
 '<circle cx="100" cy="100" r="87" fill="#0f1e37" stroke="url(#fw5-rim)" stroke-width="3"/>'+
 '<circle cx="100" cy="100" r="52" fill="#23324c" stroke="#87633e"/><circle cx="100" cy="100" r="49" fill="none" stroke="#c49859" stroke-dasharray="1 3"/>'+
 '<path d="M100 54l8 38 38 8-38 8-8 38-8-38-38-8 38-8Z" fill="#48506a"/>'+marks+
 '<g text-anchor="middle" font-family="Georgia,serif" font-size="15" fill="#ffe4a4">'+digits+'</g>'+
 '<g class="fw5-moon" fill="#ffdb83"><path d="M105 60a12 12 0 1 0 8 16A13 13 0 0 1 105 60"/><path d="M81 71l1 3 3 1-3 1-1 3-1-3-3-1 3-1zM118 63v5m-2-2h5" stroke="#ffe4b1"/></g>'+
 '<g class="fw5-sun" fill="#ffbe60" stroke="#ffce6f"><circle cx="100" cy="73" r="8"/><circle cx="100" cy="73" r="13" fill="none" stroke-dasharray="1 6" stroke-width="4"/></g>'+
 '<path d="M94 122a6 6 0 1 1 9 5l2 9H95l2-9q-3-2-3-5" fill="#071427" stroke="#d8a457"/>'+
 '<path class="fw5-hour" d="M100 47l6 17-4 6v39h-4V70l-4-6Z" fill="url(#fw5-rim)" stroke="#653c25"/>'+
 '<path class="fw5-minute" d="M100 24l4 15-2 3v71h-4V42l-2-3Z" fill="#ffedd0" stroke="#724121"/>'+
 '<circle cx="100" cy="100" r="7" stroke="#543528" fill="url(#fw5-rim)"/><circle cx="100" cy="100" r="3" fill="#922f25"/></svg>'+
 '<div class="fw5-date"><div class="fw5-readout"></div>'+directions.map(n=>'<div class="fw5-cog"><button aria-label="'+n+'減一">−</button><span>'+n+'</span><button aria-label="'+n+'加一">＋</button></div>').join('')+'</div></div>'+
 '<div class="fw5-note" role="status" aria-live="polite"></div><div class="fw5-acts"><button class="minor">重設時鐘</button><button class="act hot">轉動鑰匙</button></div></div>';
 const get=s=>root.querySelector(s),note=get('.fw5-note');
 function render(){
  const hr=Math.floor(time/4)%24,mins=time%4*15,day=Math.floor(time/96);
  const clock='星期'+days[day]+'　'+String(hr).padStart(2,'0')+':'+String(mins).padStart(2,'0');
  get('.fw5-readout').textContent=clock;
  get('.fw5-hour').setAttribute('transform','rotate('+(hr*30+mins*.5)+' 100 100)');
  get('.fw5-minute').setAttribute('transform','rotate('+(mins*6)+' 100 100)');
  const night=hr<6||hr>=18;
  get('.fw5-moon').style.display=night?'':'none';
  get('.fw5-sun').style.display=night?'none':'';
  note.textContent=time===80?'鎖孔裡透出金光。現在轉動鑰匙。':'一刻鐘走十五分鐘。跨過午夜，星期也會跟著轉。';
  get('.fw5-clock').classList.toggle('fw5-open',time===80)
 }
 [...root.querySelectorAll('.fw5-cog button')].forEach((btn,i)=>btn.onclick=()=>{
  time=(week+time+[96,4,1][Math.floor(i/2)]*(i%2?1:-1))%week;
  render()
 });
 get('.fw5-acts .minor').onclick=()=>{time=start;render()};
 get('.fw5-acts .hot').onclick=()=>{
  if(done||!root.isConnected)return;
  if(time%4)note.textContent='長針要回到十二。把刻鐘轉到整點。';
  else if(time%96!==80)note.textContent='館員敲敲月亮。晚上八點是 20:00。';
  else if(time!==80)note.textContent='時間對了，最後把星期調到星期日。';
  else{done=true;win()}
 };
 render()
}
