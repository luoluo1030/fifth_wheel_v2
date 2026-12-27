/* 明天的 2P — two editable input tapes, one simultaneous simulation. */
(function(){
'use strict';
const gap=(id,on,at,a,b,belt=false)=>({id,on,at,a,b,belt});
const levels=[
 {title:'少了兩秒的橋',n:14,initial:'>>>>....<<<',g:[gap('A',0,4,4,9)],
  task:'大梅踩住 A，讓珞珞推唱機到右端的旗子。',
  line:'大梅說「這是大家一起蓋的橋。你看，第三塊板上有我的小羊！」',
  hints:['上排是大梅的舊錄影。切到珞珞，連走 11 步，合演看看。記住木橋第一次變暗的時刻。','第 4 秒上橋，第 10 秒才離開橋面。大梅得站在 A 上整整七秒。','點 1P 的第 9 格，連按兩次「停留」，替換兩步左移。其餘動作不用重錄。'],
  note:'舊錄影只等了五秒。我多站了兩秒，珞珞推著唱機到了對岸。'},
 {title:'兩座橋之間',n:15,g:[gap('A',0,3,3,4),gap('B',0,8,8,9)],
  task:'依序放下 A、B 兩座橋，送唱機到右岸。',
  line:'珞珞說「我知道怎麼把車停在島上。輪子底下墊這塊木頭，就能慢慢等妳了。」',
  hints:['橋頭到橋尾都得有支撐。最後一步離開橋時也要踩住。','大梅從 A 走到 B 要五秒。珞珞可以在兩座橋中間多等一下。','1P 在第 3～5 秒踩 A，再右移五步。2P 先走到第 5 塊木板，等兩秒再走完。'],
  note:'我在兩座橋中間停好車。大梅走到下一塊踏板，橋底下的魚也游回來了。'},
 {title:'逆行的行李帶',n:16,g:[gap('A',0,2,2,5,true),gap('B',1,7,4,5),gap('C',0,6,8,9)],
  task:'先踩 A 煞住輸送帶，再讓珞珞踩 B，最後開 C 送車。',
  line:'大梅說「這條帶子一直往昨天跑。等我踩住煞車，你就能往明天走了。」',
  hints:['逆向帶在煞車放開時會把人往左送。連跨出帶子的那步也得踩住 A。','珞珞到 B 要停一下，讓大梅走到上排的 C。','1P 右走兩格，等到第 6 秒，再右走四格。2P 走七格，在 B 等到第 10 秒再出發。'],
  note:'珞珞從輸送帶走下來，回頭替大梅踩住橋。原來推車的人也能帶路。'},
 {title:'換我接住你',n:15,swap:6,g:[gap('A',0,3,3,4),gap('B',1,6,4,5),gap('C',1,8,8,10)],
  task:'兩人同時到白色菱形交車，再由大梅送上層。',
  line:'珞珞說「這回換妳推。把手底下貼了塊絨布，這樣手就不痛了。」',
  hints:['白色菱形是升降梯。珞珞站在 B 等，大梅會從上面接走唱機。','先讓珞珞過 A，再讓大梅走過 B。兩人在第 6 格碰面後，珞珞還要踩 C。','1P 走三格，等兩秒，接著一路往右。2P 走六格，等兩秒，再走兩格就停。'],
  note:'升降梯在半空停了一拍。那塊藏在把手下的絨布，剛好是我的手掌那麼大。'},
 {title:'倒著走的月光',n:23,lamp:9,g:[gap('A',1,2,7,8),gap('B',0,6,3,4),gap('C',0,2,7,9,true)],
  task:'大梅過 A 取星燈，折返 B、C。珞珞推車到旗子。',
  line:'大梅說「那盞星星燈，閉館以後還有人來看。我想讓它也坐一趟車。」',
  hints:['出發時先讓珞珞在 A 等待。大梅拿完燈離開橋面，珞珞才能走。','取燈後走回第 6 格踩 B，等珞珞過橋。再走回第 2 格煞住逆向帶。','1P 右九、左三、停三、左四。2P 右二、停十、右四、停二、右五。'],
  note:'大梅把燈從遠處提回來。我們沿著原路走，第一次看見橋的背面也刻著名字。'},
 {title:'最後一格留白',n:22,swap:6,both:true,g:[gap('A',0,2,2,4),gap('B',1,5,3,4),gap('C',1,9,7,8,true),gap('D',1,7,10,10)],
  task:'在第 6 格交車後，珞珞先踩 C 再回 D。兩人都要到旗子。',
  line:'珞珞說「以前這裡只能存一個人。我們在最後面多留一格給下一位，好不好？」',
  hints:['先讓珞珞過 A、踩 B，等大梅過來。兩人要在第 6 格同時碰面。','交車後先走到 C，等大梅離開輸送帶，再折回 D。大梅過了 D，珞珞也別忘了到終點。','第 9 秒兩人在第 6 格。1P 等到第 11 秒再走三步，停一秒再走到底。2P 去 C 等兩秒，左移兩格踩 D，等一秒再走到底。'],
  note:'我們把唱機推上了舞臺。最後一格沒有人移動。簾子後面，卻有一盞燈閃了三次。'}
];
const clamp=(a,x,b)=>Math.min(b,Math.max(a,x));
const who=['大梅','珞珞'], sym=['‹','·','›'], verb=['左移','停留','右移'], hues=['#8eefd5','#ffcd6f','#ddaeff','#ffaa94'];
function run(l,tape){
 const frames=[{p:[0,0],carry:1,lit:false,ok:false,on:l.g.map(()=>false),err:null,ghost:[false,false]}];
 for(let t=0;t<l.n;t++){
  const f=frames[t], p=f.p.map((x,r)=>clamp(0,x+(tape[r][t]||0),11));
  const touching=g=>Math.max(f.p[1-g.on],p[1-g.on])>=g.a&&Math.min(f.p[1-g.on],p[1-g.on])<=g.b;
  let err=null, ghost=[false,false], drag=null;
  for(const g of l.g) if(g.belt&&touching(g)&&p[g.on]!==g.at){
   let r=1-g.on;
   p[r]=Math.max(g.a-1,f.p[r]-1);
   drag=who[r]+' 被送回來了，'+who[g.on]+' 得踩著 '+g.id+' 煞車。';
  }
  const on=l.g.map(g=>p[g.on]===g.at);
  for(const [k,g] of l.g.entries())if(!g.belt&&touching(g)&&!on[k]){
   ghost[1-g.on]=true;
   if(!err) err={r:g.on,msg:who[1-g.on]+'過不了 '+g.id+' 橋。讓'+who[g.on]+'踩住 '+g.id+'，直到另一人離開橋面。'};
  }
  const carry=l.swap&&p[0]===l.swap&&p[1]===l.swap?0:f.carry;
  const lit=f.lit||p[0]===l.lamp;
  if(l.stamps){
   const check=l.stamps.find(c=>c[0]===t+1);
   if(!err&&check&&(p[0]!==check[1]||p[1]!==check[2])){
    const r=p[0]!==check[1]?0:1;
    err={r,msg:'驗票時，大梅要在 '+check[1]+' 號，珞珞要在 '+check[2]+' 號。'+who[r]+'還在 '+p[r]+' 號。'};
   }
  }
  const ok=(!l.stamps||t+1>=l.stamps[l.stamps.length-1][0])&&(!l.swap||carry===0)&&(!l.lamp||lit)&&p[carry]===11&&(!l.both||p[1]===11);
  frames.push({p,on,carry,lit,drag,ghost,ok,err});
 }
 return frames;
}
function result(l,frames){
 for(let t=1;t<=l.n;t++){
  const f=frames[t];
  if(f.err)return {t,...f.err};
  if(f.ok)return {t,win:true};
 }
 const f=frames[l.n];
 if(l.swap&&f.carry===1)return {t:l.n,msg:'唱機還在下層。兩人要在同一秒抵達第 6 格才能交車。'};
 if(l.lamp&&!f.lit)return {t:l.n,msg:'還少了星星燈。讓大梅走到上排第 9 格。'};
 const r=l.both&&f.p[0]===11?1:f.carry;
 return {t:l.n,msg:who[r]+' 離旗子還差 '+(11-f.p[r])+' 格。回到空白格，再錄幾步吧。'};
}
const x=i=>66+75*i, y=r=>r?365:159;
const block=(left,top,w,h,fill)=>'<rect x="'+left+'" y="'+top+'" width="'+w+'" height="'+h+'" fill="'+fill+'"/>';
const path=(d,fill)=>'<path d="'+d+'" fill="'+fill+'"/>';
const txt=(x,y,s,fill='#ffedc1',fs=21)=>'<text x="'+x+'" y="'+y+'" font-size="'+fs+'" fill="'+fill+'" text-anchor="middle" font-weight="bold">'+s+'</text>';
const shift=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
function scenery(i){
 let seed=512*(i+1)+159;
 const rand=n=>(seed=seed*16807%2147483647)%n;
 const [deep,mid,stop,far]=[['#081938','#22598d','#f9a474','#223f72'],['#19163e','#53406e','#ff9993','#4b336a'],['#062435','#296574','#8fd7c4','#164458'],['#172156','#524291','#e88991','#252456'],['#090f31','#174772','#8199d8','#1f335f'],['#381b45','#b44f68','#ffd38a','#953758'],['#131c30','#127771','#f7d4af','#103a44'],['#1f1636','#9c4771','#fcb777','#4e3154'],['#2d194c','#3c52a2','#ff93a5','#43225b']][i];
 let s='<defs><linearGradient id="p2sky" x2="0" y2="1"><stop stop-color="'+deep+'"/><stop offset=".55" stop-color="'+mid+'"/><stop offset=".77" stop-color="'+stop+'"/><stop offset=".78" stop-color="'+mid+'"/><stop offset="1" stop-color="'+deep+'"/></linearGradient><radialGradient id="p2lit"><stop stop-color="#ffdc83" stop-opacity=".63"/><stop offset="1" stop-color="#ffe8a8" stop-opacity="0"/></radialGradient></defs>'+block(0,0,960,422,'url(#p2sky)');
 for(let k=0;k<130;k++){
  let a=rand(960),b=rand(253);
  s+=block(a,b,rand(3)+1,2,'#f8e7b1');
  if(k%11===0)s+=shift(a,b,'<g class="r2tw" style="animation-delay:-'+rand(6)+'s">'+path('M0 -7H2V-1H8V1H2V7H0V1H-6V-1H0Z','#fffbd5')+'</g>');
 }
 const sun=[752,270,619,437,706,513,677,305,522][i];
 s+=shift(sun,74,'<circle r="120" fill="url(#p2lit)"/>'+path('M-16 -37H16V-33H24V-27H30V-20H35V-12H39V12H35V21H30V28H24V33H16V37H-16V33H-24V28H-30V21H-35V12H-39V-12H-35V-20H-30V-27H-24V-33H-16Z','#ffebaa')+block(5,-17,13,7,'#f7cc8d')+block(-22,4,18,9,'#f7cc8d')+block(-13,10,17,6,'#f7cc8d'));
 s+='<g opacity=".3">';
 for(let k=0;k<9;k++){
  let cx=rand(1080)-100,cy=rand(122)+60;
  for(let j=0;j<12;j++)s+=block(cx+rand(130),cy+rand(6)*4,rand(77)+6,4,'#ffdcac');
 }
 s+='</g>';
 for(let j=0;j<2;j++){
  let h=185+j*52;
  for(let a=0;a<960;a+=12){h=clamp(142+j*60,h+(rand(7)-3)*5,238+j*41);s+=block(a,h,12,330-h,j?deep:far)}
 }
 for(let a=-10;a<960;a+=38+rand(41)){
  const h=30+rand(70),c=rand(2)?'#382c4a':'#261f39';
  s+=shift(a,332-h,block(0,0,52,h,c)+path('M-6 0L26 -24L58 0Z','#171630')+block(36,-24,8,19,'#1a1a37')+block(0,0,52,4,'#512d4d'));
  for(let b=344-h;b<329;b+=19) for(let j=0;j<3;j++){
   let gold=rand(5)<3;
   s+=block(a+5+16*j,b,8,11,gold?'#fec374':'#514464');
   if(gold)s+=block(a+5+16*j,b+4,8,2,'#744331');
  }
 }
 s+=block(0,331,960,4,'#181732');
 for(let j=0;j<68;j++)s+=block(rand(960),336+rand(79),rand(52),2,rand(2)?'#b18576':'#9287a1');
 for(let k of [0,1]){
  s+='<g transform="translate('+(k*960)+' 0) scale('+(k?-1:1)+' 1)">';
  s+=block(0,0,20,420,'#20162c')+block(10,0,7,420,'#674153')+block(0,0,180,6,'#2b1830');
  for(let a=0;a<135;a+=9)s+=block(a,0,9,rand(4)*6+3+(a<40?18:0),'#161932');
  s+=block(27,8,2,42,'#191327')+block(18,46,20,27,'#4a2232')+block(21,50,14,18,'#ffd576')+block(16,45,24,5,'#8c4b39')+block(25,73,6,7,'#dca04b')+'<circle cx="28" cy="62" r="45" fill="url(#p2lit)"/>';
  s+='</g>';
 }
 if(i===5)for(let k=0;k<3;k++)s+='<circle cx="'+(420+60*k)+'" cy="42" r="20" fill="#381e32" stroke="#de9f5d" stroke-width="5"/><circle class="r2-bulb" cx="'+(420+60*k)+'" cy="42" r="14" fill="#8d503f"/>';
 return s;
}
function rail(l,r){
 let s='';
 for(let i=0;i<=11;i++){
  let g=l.g.find(k=>k.on!==r&&i>=k.a&&i<=k.b);
  if(g)continue;
  let p=block(-38,0,76,48,'#29172a')+block(-36,3,72,6,'#ffcc78')+block(-36,9,72,7,'#ab6341')+block(-36,19,72,25,'#67333a')+block(-29,21,58,21,'#392338')+block(-36,45,72,2,'#ac5c40');
  for(const h of [-33,29])p+=block(h,26,4,6,'#edac63');
  const pad=l.g.find(k=>k.on===r&&i===k.at);
  if(!pad)p+=txt(0,40,i,'#ffdb9c',22);
  s+=shift(x(i),y(r),p);
 }
 if(l.both||r===(l.swap?0:1))s+=shift(x(11),y(r),block(20,-120,6,120,'#331e2d')+block(21,-120,2,120,'#fdc056')+path('M19 -118H-39L-25 -98L-39 -78H19Z','#f05950')+path('M-8 -115L-3 -104L8 -102L0 -94L2 -83L-8 -90L-18 -83L-16 -94L-24 -102L-13 -104Z','#fff5aa'));
 if(l.swap)s+=shift(x(6),y(r),path('M-36 -12H36V4H-36Z','#d6faff')+path('M0 15L16 30L0 45L-16 30Z','#efffff')+path('M0 22L9 30L0 38L-9 30Z','#475d86'));
 return s;
}
function bridge(g,k,on){
 const c=hues[k], px=x(g.at),py=y(g.on);
 let s=shift(px,py,block(-35,on?-5:-15,70,on?8:18,'#2a1b31')+block(-31,on?-5:-11,62,on?8:9,c)+block(-30,14,60,30,on?c:'#281e36')+txt(0,39,g.id,on?'#221732':c,29));
 const w=(g.b-g.a+1)*75, bx=x(g.a)-37.5,by=y(1-g.on);
 s+='<g transform="translate('+bx+' '+by+')">';
 if(g.belt){
  s+=block(0,0,w,45,'#191939')+block(0,1,w,5,c)+block(0,42,w,3,c);
  for(let j=0;j<w;j+=25)s+=shift(j,0,path('M17 12H23L14 24L23 36H17L7 24Z',on?'#6c6682':'#f69475'));
 }else{
  s+=block(0,0,w,45,on?'#3b2838':'#181832ba');
  for(let j=0;j<w;j+=15){
   if(on)s+=block(j+1,0,13,40,'#a46643')+block(j+1,0,13,6,c)+block(j+5,11,5,4,'#e9c28c')+block(j+2,39,12,4,c);
   else s+=block(j,2,9,4,c)+block(j,41,9,3,c);
  }
 }
 s+=block(w/2-19,8,38,33,on?c:'#181833')+txt(w/2,35,g.id,on?'#27223b':c,27)+'</g>';
 return s;
}
const cart=block(-23,-33,46,27,'#2c1726')+block(-20,-31,40,19,'#de8f3f')+block(-17,-28,33,13,'#96462c')+block(-6,-24,12,5,'#ffda71')+block(-27,-38,54,5,'#ffbd55')+block(-15,-42,24,4,'#241731')+path('M7 -40V-52H-8V-60H16V-40Z','#ffc35e')+path('M-4 -57L-31 -82L-36 -43Z','#dc822e')+path('M-30 -81H-40L-48 -60L-42 -40H-33L-24 -58Z','#ffda79')+path('M-32 -76H-39L-44 -60L-40 -44H-35L-29 -59Z','#71342f')+[-15,15].map(a=>block(a-7,-13,14,14,'#302233')+block(a-3,-10,6,7,'#f1b861')).join('');
function actor(r){
 return '<g id="r2p'+r+'" class="r2mover">'+block(-26,-5,52,5,'#20162a')+'<image href="art/'+(r?'luoluo':'damei')+'.webp" x="-28" y="-126" width="56" height="124" preserveAspectRatio="xMidYMax meet"/>'+block(-26,-155,52,26,r?'#ffcb7c':'#9cedd5')+txt(0,-135,(r+1)+'P','#211d39',23)+'</g>';
}

function mount(root,index,api,custom){
 const l=custom||levels[index], n=l.n;
 const blank=()=>Array.from({length:2},(_,r)=>Array.from({length:n},(_,t)=>r===0&&l.initial&&l.initial[t]?'<.>'.indexOf(l.initial[t])-1:null));
 let tape=blank(), t=0, row=index===0?1:0, hints=0, mode='edit', playing=false, speed=1;
 let dead=false, frameId=0, hold=0, replayMark=0, tick=0, confirm=0, winTime=0, flashed=-1;
 let history=[], frames, route, note='',lastActive=null;
 const state=api.saved;
 if(state&&state.version===1&&Array.isArray(state.tape)&&state.tape.length===2&&state.tape.every(a=>Array.isArray(a)&&a.length===n&&a.every(x=>[null,-1,0,1].includes(x)))){
  tape=state.tape.map(a=>a.slice()); t=clamp(0,state.t|0,n);row=state.row===1?1:0;hints=clamp(0,state.hints|0,3);
 }
 function commit(){if(!dead)api.save({version:1,tape:tape.map(a=>a.slice()),t,row,hints});}
 const layers=l.swap?'<path d="M490 194V365 M542 194V365" stroke="#d1efff" stroke-width="3" stroke-dasharray="8 7"/>':'';
 const star=l.lamp?shift(x(l.lamp),y(0),'<g class="r2star"><circle cy="-49" r="74" fill="url(#p2lit)"/><path d="M0 -88 9 -61 37 -61 15 -43 22 -16 0 -32 -22 -16 -15 -43 -37 -61 -9 -61Z" fill="#ffdf79" stroke="#84402e" stroke-width="4"/></g>'):'';
 const legend=l.g.map((g,k)=>'<span style="--chip:'+hues[k]+'"><b>'+g.id+'</b> '+(g.on+1)+'P 踩 '+g.at+' 號'+(g.belt?'煞車':'板')+'</span>').join('');
 const labels=who.map((name,r)=>'<button type="button" data-row="'+r+'"><b>'+(r+1)+'P</b> '+name+'</button>').join('');
 const track=who.map((name,r)=>'<div class="r2track" data-track="'+r+'">'+Array.from({length:n},(_,i)=>'<button type="button" data-cell="'+r+','+i+'"></button>').join('')+'</div>').join('');
 const times=Array.from({length:n},(_,i)=>'<span>'+(i+1)+'</span>').join('');
 const icon=(d)=>'<svg width="19" height="19" viewBox="0 0 20 20" aria-hidden="true"><path fill="currentColor" d="'+d+'"/></svg>';
 const playIcon=icon('M3 2 18 10 3 18Z'),stop=icon('M3 2H8V18H3ZM12 2H17V18H12Z');
 const back=icon('M16 1V19L3 10Z'),right=icon('M4 1V19L17 10Z'),holdIcon=icon('M3 5H17V17H3Z');
 const stepLabels=[back+'左移',holdIcon+'停留',right+'右移'];
 root.innerHTML='<section class="ep2" style="--beats:'+n+'">'+
 '<div class="r2top"><div class="r2scene"><svg class="r2view" viewBox="0 0 960 420" role="img" aria-label="雙層木橋。上排大梅，下排珞珞。踏板與橋面標有相同字母。" xmlns="http://www.w3.org/2000/svg">'+
 '<g shape-rendering="crispEdges">'+scenery(index)+layers+rail(l,0)+rail(l,1)+'<g class="r2bridges"></g>'+star+'</g>'+
 actor(0)+actor(1)+'<g id="r2cart" class="r2mover">'+cart+'</g></svg></div>'+
 '<div class="r2guide"><div class="r2tag"><span>本關任務</span><button type="button" data-do="tip">看提示</button></div>'+
 '<p class="r2goal">'+l.task+'</p><div class="r2rules">'+legend+'</div><p class="r2small"></p><div class="r2help" hidden></div></div></div>'+
 '<div class="r2desk"><div class="r2meta"><strong class="r2stamp"></strong><span class="r2say" role="status"></span></div>'+
 '<div class="r2editor"><div class="r2names"><span>錄音軌</span>'+labels+'</div><div class="r2scroll"><div class="r2grid"><div class="r2times">'+times+'</div>'+track+'</div></div></div>'+
 '<div class="r2controls">'+
 '<div class="r2moves">'+stepLabels.map((s,j)=>'<button type="button" data-step="'+(j-1)+'">'+s+'</button>').join('')+'</div>'+
 '<div class="r2tool"><button type="button" data-do="undo">復原</button><button type="button" data-do="reset">重置</button><button type="button" data-do="speed" title="合演播放速度">1×</button></div>'+
 '<button type="button" data-do="play">'+playIcon+'合演</button></div>'+
 '<div class="r2footer"><span>點格子改錄一秒，按住連走。空格原地等。</span><span>鍵盤 1 / 2 換人　A S D 錄製　空白鍵合演</span></div></div></section>';
 const $=s=>root.querySelector(s), $$=s=>Array.from(root.querySelectorAll(s)), action=s=>$('[data-do="'+s+'"]');
 const shell=$('.ep2'), scroll=$('.r2scroll'),stage=$('.r2view'),names=$$('[data-row]'),tracks=$$('.r2track'),cells=tracks.map(a=>Array.from(a.children)),timeslots=$$('.r2times').map(a=>Array.from(a.children))[0];
 const actors=who.map((_,r)=>$('#r2p'+r)),cartEl=$('#r2cart'),bridges=$('.r2bridges'),status=$('.r2say'),help=$('.r2help');
 const bulbs=$$('.r2-bulb');
 function calc(){frames=run(l,tape);route=result(l,frames);if(l.report)l.report(frames);}
 function initialPrompt(){
  if(index===0){
   if(!tape[1].some(v=>v!==null))return '1P 已有舊錄影。按住右移，先錄珞珞的 11 步。';
   if(frames[n].p[1]===11&&!route.win)return '轉暗的橋撐不到對岸。按「合演」找出斷橋那一秒。';
  }
  return '選 1P 或 2P，逐秒錄下腳步。踩住踏板才會放下同字母的橋。';
 }
 function renderTape(){
  for(let r=0;r<2;r++){
   const last=frames[n].p[r];
   names[r].setAttribute('aria-pressed',String(r===row));names[r].title='切到'+who[r]+'。終點位置 '+last;
   tracks[r].classList.toggle('r2focus',r===row);
   for(let j=0;j<n;j++){
    const value=tape[r][j],cell=cells[r][j],f=frames[j+1];
    const error=f.err&&f.err.r===r;
    const active=f.on.some((on,i)=>on&&l.g[i].on===r);
    cell.className=(error?'r2bad ':active?'r2foot ':'')+(value===null?'r2blank':'');
    cell.textContent=value===null?'':sym[value+1];
    cell.title=who[r]+'　第 '+(j+1)+' 秒　'+(value===null?'空白':verb[value+1])+' • 第 '+f.p[r]+' 格'+(error?' 踏板未踩住':'');
    cell.setAttribute('aria-label',cell.title);
   }
  }
 }
 function draw(){
  if(dead)return;
  const f=frames[t];
  for(const [r,a] of actors.entries()){
   a.style.transform='translate('+x(f.p[r])+'px,'+y(r)+'px)';
   a.style.opacity=f.ghost[r]?'.68':'1';
  }
  const pos=f.p[f.carry];
  cartEl.style.transform='translate('+(x(pos)+(pos>=10?-48:51))+'px,'+(y(f.carry)-3)+'px)';
  bridges.innerHTML=l.g.map((g,k)=>bridge(g,k,f.on[k])).join('');
  if(l.lamp) $('.r2star').style.display=f.lit?'none':'';
  stage.setAttribute('aria-label','大梅在第 '+f.p[0]+' 格，珞珞在第 '+f.p[1]+' 格。唱機由'+who[f.carry]+'推。'+f.on.map((on,k)=>on?l.g[k].id+' 踏板已踩住。':'').join(''));
  const cursor=playing?Math.max(0,t-1):Math.min(n-1,t);
  for(let j=0;j<n;j++){
   timeslots[j].classList.toggle('r2here',j===cursor);
   for(let r=0;r<2;r++){
    const cell=cells[r][j];
    cell.classList.toggle('r2current',(t<n||playing)&&j===cursor&&(r===row||playing));
    cell.classList.toggle('r2past',j<t);
   }
  }
  const active=cells[row][cursor];
  if(active!==lastActive){
   const rect=active.getBoundingClientRect(),bar=scroll.getBoundingClientRect();
   if(rect.right>bar.right-5||rect.left<bar.left+5)scroll.scrollLeft+=rect.left-bar.left-bar.width*.27;
   lastActive=active;
  }
  shell.dataset.mode=mode;
  shell.dataset.player=String(row);
  shell.classList.toggle('r2busy',playing||mode==='win');
  $('.r2stamp').textContent=mode==='win'?'送達':(playing?'合演  '+t:t===n?'錄滿 '+n:(row+1)+'P  第 '+(t+1))+' 秒';
  const playback=f.drag||(l.swap&&f.carry===0?'已交車。':'')+'大梅在 '+f.p[0]+' 號，珞珞在 '+f.p[1]+' 號。';
  status.textContent=note||(playing?playback:route.win?'路線接通了。按「合演」把唱機送上舞臺。':t===n?'這一軌錄滿了。點另一人的名字或任一格改錄。':f.drag||(f.err?'紅格需要補錄。可先錄完這段，再切換到另一人。':initialPrompt()));
  action('play').innerHTML=playing?stop+'暫停':playIcon+(mode==='pause'?'繼續':'合演');
  action('undo').disabled=!history.length||playing;
  action('reset').textContent=confirm?'確定？':'重置';
  action('speed').textContent=speed+'×';
  $('.r2small').textContent=playing?playback:l.line;
  $$('.r2moves button').forEach(b=>b.disabled=playing||t===n||mode==='win');
 }
 function refresh(){calc();renderTape();draw();commit();}
 function release(){if(hold){clearTimeout(hold);hold=0;}}
 function edit(){
  playing=false;mode='edit';note='';replayMark=0;
  if(confirm){clearTimeout(confirm);confirm=0;}
 }
 function remember(){
  history.push({row,t,tape:tape.map(a=>a.slice())});
  if(history.length>96)history.shift();
 }
 function step(d){
  if(playing||mode==='win'||t>=n||dead||api.paused()){release();return;}
  edit();remember();
  const old=frames[t];
  tape[row][t++]=d;
  refresh();
  const f=frames[t];
  if(f.carry!==old.carry||f.lit!==old.lit){
   note=f.lit!==old.lit?'拿到星星燈了，讓大梅往左折返。':'交車成功。現在由大梅推唱機。';draw();
   api.sound('bell');
  }else api.sound(f.on.some((a,i)=>a&&!old.on[i])?'switch':d?'step':'click');
  if(t===n)release();
 }
 function select(r,j){
  release();edit();row=r;t=j;
  if(j<n)note=who[r]+' 現在站在 '+frames[j].p[r]+' 號。下一步將'+(tape[r][j]===null?'錄在':'改寫')+'第 '+(j+1)+' 秒。';
  api.sound('click');renderTape();draw();commit();
 }
 function assist(){
  const open=!help.hidden;
  if(!open) hints=Math.max(1,hints);
  else if(hints<3) hints++;
  else {help.hidden=true;action('tip').textContent='看提示';return;}
  help.hidden=false;
  action('tip').textContent=hints<3?'再提醒我':'收起';
  help.innerHTML='<div><b>提示 '+hints+' / 3</b><button type="button" data-do="close">收起</button></div><p>'+l.hints[hints-1]+'</p><div>'+(hints>1?'<button type="button" data-do="prevTip">上一則</button>':'')+(hints<3?'<button type="button" data-do="tip">再提醒我</button>':'')+'</div>';
  commit();api.sound('fold');
 }
 function play(){
  release();
  if(playing){
   playing=false;mode='pause';note='合演暫停。繼續播放，或點錄音軌改錄。';draw();return;
  }
  if(mode!=='pause'){edit();t=0;}else if(confirm){clearTimeout(confirm);confirm=0;}
  playing=true;mode='play';note='';tick=0;replayMark=0;
  api.sound('record');draw();
 }
 function complete(){
  playing=false;release();
  if(route.win){
   mode='win';note=index===5?'簾子後面的燈亮了。':'唱機安全送達。';api.sound('bell');winTime=0;
  }else{
   mode='oops';note=route.msg;
   if(route.r!==undefined){row=route.r;t=route.t-1;note='第 '+route.t+' 秒，'+note;}
   else {
    row=l.swap&&frames[n].carry===1?0:frames[n].carry;
    const start=tape[row].indexOf(null);t=start<0?0:start;
   }
   api.sound('no');commit();
  }
  renderTape();draw();
 }
 function loop(now){
  if(dead)return;
  const dt=replayMark===0?0:Math.min(100,now-replayMark);
  replayMark=now;
  if(!api.paused()&&api.active()){
   if(playing){
    tick+=dt*speed;
    if(tick>=410){
     tick-=410;
     if(t>=route.t)complete();else{
      ++t;
      const f=frames[t],prev=frames[t-1];
      if(f.carry!==prev.carry||f.lit!==prev.lit)api.sound('bell');
      else if(f.on.some((a,i)=>a&&!prev.on[i]))api.sound('switch');
      else if(tape.some(a=>a[t-1]))api.sound('step');
      draw();
     }
    }
   }else if(mode==='win'){
    winTime+=dt;
    if(index===5){
     const k=Math.floor(winTime/560);
     if(k<3&&k!==flashed){api.sound('knock');flashed=k;}
     bulbs.forEach((b,i)=>b.setAttribute('fill',i===k&&winTime%560<335?'#fffedd':'#8d503f'));
    }
    if(winTime>(index===5?1820:460)){
     mode='done';api.win(l.note);return;
    }
   }
  }
  frameId=requestAnimationFrame(loop);
 }
 function locked(){return dead||api.paused()||!api.active()||mode==='done'||mode==='win';}
 function onClick(e){
  if(locked())return;
  const b=e.target.closest('button');
  if(!b||b.disabled)return;
  if(b.dataset.step!==undefined){
   if(e.detail===0)step(+b.dataset.step);
   return;
  }
  if(b.dataset.cell){select(...b.dataset.cell.split(',').map(Number));return;}
  if(b.dataset.row!==undefined){select(+b.dataset.row,0);return;}
  switch(b.dataset.do){
   case 'tip':assist();return;
   case 'prevTip':hints=Math.max(0,hints-2);assist();return;
   case 'close':help.hidden=true;action('tip').textContent='看提示';return;
   case 'speed':speed=speed===1?2:speed===2?0.5:1;draw();return;
   case 'play':play();return;
   case 'undo':{
    if(!history.length||playing)return;
    const p=history.pop();edit();row=p.row;t=p.t;tape=p.tape;refresh();api.sound('fold');return;
   }
   case 'reset':{
    release();
    if(!confirm){
     if(playing){playing=false;mode='pause';}
     note='再按一次，恢復這關最初的錄影。';
     confirm=setTimeout(()=>{confirm=0;note='';draw();},3300);draw();return;
    }
    edit();remember();t=0;row=index===0?1:0;tape=blank();api.sound('fold');refresh();return;
   }
  }
 }
 function onDown(e){
  const b=e.target.closest('[data-step]');
  if(!b||b.disabled||locked()||e.button!==0)return;
  if(e.cancelable)e.preventDefault();
  if(b.setPointerCapture&&e.pointerId!=null)b.setPointerCapture(e.pointerId);
  release();
  const d=+b.dataset.step;
  const pulse=()=>{
   if(locked()||t>=n){release();return;}
   step(d);hold=setTimeout(pulse,218);
  };
  step(d);hold=setTimeout(pulse,480);
 }
 function key(e){
  if(locked()||e.altKey||e.metaKey||e.ctrlKey||e.target.closest('input,select,textarea,[contenteditable]'))return;
  const k=e.key.toLowerCase();
  if((k===' '||k==='enter')&&e.target.closest('button'))return;
  if(['arrowleft','arrowright','arrowdown','a','s','d','1','2',' '].includes(k)){
   e.preventDefault();
   if(k===' '){if(!e.repeat)play();}
   else if(k==='1'||k==='2')select(+k-1,0);
   else step(({arrowleft:-1,arrowright:1,arrowdown:0,a:-1,s:0,d:1})[k]);
  }
 }
 function rememberOnBlur(){release();if(!playing&&mode!=='win'&&mode!=='done')commit();}
 shell.addEventListener('pointerdown',onDown);shell.addEventListener('lostpointercapture',release);
 shell.addEventListener('click',onClick);
 document.addEventListener('keydown',key);
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 window.addEventListener('blur',rememberOnBlur);
 calc();renderTape();draw();
 frameId=requestAnimationFrame(loop);
 return ()=>{
  dead=true;release();clearTimeout(confirm);cancelAnimationFrame(frameId);
  shell.removeEventListener('pointerdown',onDown);shell.removeEventListener('lostpointercapture',release);shell.removeEventListener('click',onClick);
  document.removeEventListener('keydown',key);
  window.removeEventListener('pointerup',release);
  window.removeEventListener('pointercancel',release);
  window.removeEventListener('blur',rememberOnBlur);
 };
}
window.ep2={titles:levels.map(l=>l.title),mount,extra(root,level,api){return mount(root,level.palette,api,level);}};
})();
