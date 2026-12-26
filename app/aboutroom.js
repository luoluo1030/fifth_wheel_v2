/* fw-aboutroom（2026-12-26）：關於與專案＝走進房間。樣式在 fw-aboutroom.css，圖在 assets/about/（ChatGPT 的原圖去背，man_*：每人 5 欄 2 列，凌晨、白天、傍晚、晚上、開台坐在電腦前，上下列輪流播；chair_*：人不在時的空椅子；s_*：螢幕裡的畫面）。
   - 介紹、暱稱、連結都還在原本的 .pc 卡片裡（後台「館員證」、成員頁、Media Kit 也讀那幾張），這裡只負責畫房間、切換要看哪一張
   - 依台北時間換白天 0／傍晚 1／夜晚 2／凌晨 3（6、16、19、0 點，和博物館一樣）
   - 座標都是房間原圖（1536×1024）的像素。scr：螢幕 [左,上,右,下,播什麼]，第一個是主螢幕，開台時放直播畫面；其他時候播 SHOW 裡的節目；at：五個姿勢的腳站在哪 [中間 x, 腳底 y]，順序同 man_* 的欄
   - 房間圖的窗玻璃和螢幕是透明的，後面墊風景和螢幕畫面 */
{const P=document.getElementById('crew'),bk=document.getElementById('abbook'),sc=document.getElementById('abscene'),bells=document.getElementById('abbells'),more=document.getElementById('abmore');
  const R=[
    {k:'l',ch:'luoluo1030',at:[[217,800],[235,878],[262,872],[290,884],[764,884]],scr:[[660,408,828,520,'run'],[526,416,652,524,'hall'],[836,416,962,524,'chat'],[1154,398,1261,486,'ufo']]},
    {k:'n',ch:'noreen_cani',at:[[217,800],[262,882],[240,874],[217,800],[764,884]],scr:[[604,418,762,520,'song'],[771,418,927,520,'tile']]},
    {k:'p',ch:'plumulq',at:[[211,800],[955,880],[245,874],[225,882],[760,884]],scr:[[518,396,736,512,'golf'],[745,396,957,512,'aim']]},
    {k:'k',ch:'kitoseshiria',at:[[211,800],[215,882],[255,872],[230,886],[760,884]],scr:[[582,346,725,437,'build'],[732,346,876,437,'chat'],[584,447,882,531,'draw']]},
    {k:'h',scr:[]}];
  // 切到英文時文字節點會被換掉，__zh 是原本的中文；讀原文，翻譯交給 fw-i18n
  const zh=e=>e?.firstChild?.__zh||e?.textContent||'';
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const card=r=>P.querySelector(`.pc[data-ch="${r.ch}"]`),box=([a,b,c,d])=>`--x:${a};--y:${b};--w:${c-a};--h:${d-b}`;
  for(const r of R)r.n=r.ch?zh(card(r).querySelector('h3')).split(/[．・·]/)[0].trim():'專案布告板';
  bells.innerHTML=R.map(r=>`<button type="button" data-k="${r.k}" aria-pressed="false"><i class="b" aria-hidden="true"></i><span>${esc(r.n)}</span><em hidden>直播中</em></button>`).join('');
  sc.querySelector('.ab-in').innerHTML='<i class="ab-far"></i>'+R.map(r=>`<div class="ab-room" data-k="${r.k}">${r.scr.map((b,i)=>`<canvas class="ab-scr" width="${(b[2]-b[0])*2}" height="${(b[3]-b[1])*2}" data-s="${b[4]}" style="${box(b)}"></canvas>`).join('')}<img class="bg" alt="" width="1536" height="1024">${r.at?`<img class="ab-chair" alt="" style="--x:${r.at[4][0]};--y:${r.at[4][1]}"><i class="ab-man"></i>`:''}${r.ch?`<a class="ab-go" href="https://www.twitch.tv/${r.ch}" target="_blank" rel="noopener" style="${box(r.scr[0])}" hidden><span>🔴 看直播</span></a>`:''}</div>`).join('');
  for(const r of R){r.el=sc.querySelector(`.ab-room[data-k="${r.k}"]`);r.b=bells.querySelector(`[data-k="${r.k}"]`)}
  const dir=document.getElementById('abdir');dir.innerHTML=R.filter(r=>r.ch).map(r=>`<button type="button" data-k="${r.k}"><img src="${card(r).querySelector('.pcav').src}" alt=""><span><b>${esc(r.n)}</b><small>${esc(zh(card(r).querySelector('.pcr')).trim())}</small></span></button>`).join('');
  let st={},cur;
  const load=r=>{if(r.ok)return;r.ok=1;r.el.querySelector('.bg').src=`assets/about/room_${r.k}.webp`;const c=r.el.querySelector('.ab-chair');if(c){c.src=`assets/about/chair_${r.k}.webp`;r.el.querySelector('.ab-man').style.backgroundImage=`url(assets/about/man_${r.k}.webp)`}};
  const lit=()=>{for(const r of R){if(!r.ch)continue;const on=!!st?.[r.ch];r.b.querySelector('em').hidden=!on;r.el.classList.toggle('live',on);const p=on?4:[1,2,3,0][+P.dataset.t||0],m=r.el.querySelector('.ab-man');r.x=r.at[p][0];m.style.cssText+=`;--p:${p};--x:${r.at[p][0]};--y:${r.at[p][1]}`;const g=r.el.querySelector('.ab-go');g.hidden=!on;g.setAttribute('aria-label','看'+r.n+'的直播');
      // 主螢幕換成直播畫面的縮圖，每 5 分鐘換一張；抓不到就繼續播小動畫
      const s=r.el.querySelector('.ab-scr');if(!on){s.classList.remove('tv');s.style.backgroundImage='';r.sh=''}else if(r.k===cur&&P.classList.contains('on')){const u=`https://static-cdn.jtvnw.net/previews-ttv/live_user_${r.ch}-640x360.jpg?t=${Math.floor(Date.now()/3e5)}`;if(r.sh!==u){r.sh=u;const im=new Image;im.onload=()=>{if(r.sh!==u)return;s.style.backgroundImage=`url(${u})`;s.classList.add('tv');s.width=s.width};im.src=u}}}};
  const pick=k=>{cur=k;P.dataset.k=k;for(const r of R){const on=r.k===k;if(on)load(r);r.el.classList.toggle('on',on);r.b.setAttribute('aria-pressed',on);if(r.ch)card(r).classList.toggle('ab-cur',on)}
    lit();if(matchMedia('(max-width:1180px)').matches)sc.scrollLeft=(k==='h'?581:Math.min(765,R.find(r=>r.k===k).x+165))/1536*sc.scrollWidth-sc.clientWidth/2}; // 手機一次看不到整間房，先停在人在的那一邊
  // 換螢幕或拉視窗時，有字的東西跟著房間一起放大縮小；太窄時最多縮到 0.9，字才看得清楚
  const mob=matchMedia('(max-width:1180px)');let pw=0;
  new ResizeObserver(()=>{const w=P.clientWidth;if(!w||w===pw)return;pw=w;P.style.setProperty('--z',mob.matches?1:Math.max(.9,w/1500).toFixed(3));if(mob.matches)pick(cur)}).observe(P);
  bk.classList.add('ab-js');
  P.addEventListener('click',e=>{const b=e.target.closest('[data-k]');if(!b||b===P||!(bells.contains(b)||dir.contains(b)))return;pick(b.dataset.k);if(dir.contains(b)){const h=card(R.find(r=>r.k===cur)).querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true})}});
  more.addEventListener('click',()=>{const o=P.classList.toggle('ab-open');more.setAttribute('aria-expanded',!o);more.firstChild.nodeValue=o?'打開介紹':'看整間房'});
  pick('l');
  // 從別頁連過來：#projects 到大廳、#buddies 到夥伴的房間；看完成員頁回來，停在剛剛那個人
  const route=()=>{const h=location.hash;if(h==='#m/l'||h==='#m/n')pick(h[3]);else if(h==='#projects'){pick('h');if(!matchMedia('(max-width:1180px)').matches)scrollTo(0,0)}else if(h==='#buddies'){if(cur!=='p'&&cur!=='k')pick('p');scrollTo(0,0)}else if(h==='#crew'&&cur==='h')pick('l')};
  addEventListener('hashchange',route);route();
  document.addEventListener('twitch',e=>{st=e.detail?.st||{};lit()});if(window.__tw){st=window.__tw.st||{};lit()}
  const time=()=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date());P.dataset.t=h<6?3:h<16?0:h<19?1:2;lit()};
  time();setInterval(time,60000);
  // 螢幕上的畫面：底圖 s_*.webp 加上會動的零件 s_bits.webp（6 欄×4 列，每格 128），一秒畫 15 次，只畫正在看的那間；要換節目改 scr 的最後一個字
  // 每個節目都是 (g 畫布, t 秒數, V 看得到的範圍)，座標一律用 768×512 的底圖；螢幕比例不同就裁掉多的邊，[左右, 上下] 靠哪邊寫在 FOCUS
  const IM={},im=n=>IM[n]||(IM[n]=Object.assign(new Image,{src:`assets/about/s_${n}.webp`})),up=n=>im(n).complete&&im(n).naturalWidth;
  const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},F=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const BG=(g,n,x=0,y=0)=>g.drawImage(im(n),x,y,768,512);
  // 零件：第幾格、中心、大小、轉幾度
  const B=(g,i,x,y,z,a=0)=>{g.save();g.translate(x,y);if(a)g.rotate(a);g.drawImage(im('bits'),i%6*128,(i/6|0)*128,128,128,-z/2,-z/2,z,z);g.restore()};
  const ease=p=>p<0?0:p>1?1:p*p*(3-2*p);
  const NEED={run:['run'],hall:['hall'],ufo:['ufo'],chat:['chat'],song:['song'],tile:['tile'],golf:['golf'],aim:['aim'],build:['b0','b1','b2','b3'],draw:['draw']},FOCUS={chat:[0,.5],golf:[.5,.8],aim:[.5,.75],hall:[.5,.5]};
  const SAY=['哈哈哈哈','晚安～','來了來了','好好笑','衝啊！','可愛','等等我','太強了吧','笑死','再一次！','好想睡','GG','咦？','好聽！','肚子餓了'];
  const SHOW={
    // 闖關遊戲：Q 版主角一路跑，跳過史萊姆和便便怪、吃金幣
    run(g,t){const x=-(t*95%768);BG(g,'run',x);BG(g,'run',x+767);const n=Math.floor(t/3.2),k=t%3.2/3.2,ox=880-k*1010,hx=250,d=(ox-hx)/330,j=Math.abs(d-.08)<.55?Math.cos((d-.08)/.55*Math.PI/2)*165:0;
      for(let i=-1;i<2;i++){const cx=ox+i*62,cy=190-(i?0:26)+Math.sin(t*4+i)*5;if(cx>hx+30)B(g,5,cx,cy,74)}
      const q=Math.sin(t*9)*4;B(g,n%2?4:3,ox,362-Math.abs(q)*1.5,n%2?150:140);B(g,j>24?2:t*8%2<1?0:1,hx,344-j,190)},
    // 恐怖遊戲：提著油燈往前走，走廊盡頭有東西
    hall(g,t,V){const c=t%10,z=1+c/10*.55,b=Math.sin(t*5)*3;g.save();g.translate(404,250+b);g.scale(z,z);g.translate(-404,-250);BG(g,'hall');if(c>4&&c<8.4&&!(c>6&&c<6.25)){const s=54+(c-4)*17;g.globalAlpha=Math.min(1,(c-4)*1.5);B(g,7,404+Math.sin(t*2)*7,262,s);g.globalAlpha=1}g.restore();
      F(g,`rgba(4,2,8,${.2+.1*Math.sin(t*13)*Math.sin(t*3.1)})`,0,0,768,512);if(c>8.6&&c<9.5)B(g,8,404+Math.sin(t*50)*9,265,300+(c-8.6)*330);
      const r=V.x+V.w,l=g.createRadialGradient(r-190,400,20,r-190,400,260);l.addColorStop(0,`rgba(255,180,80,${.36+.05*Math.sin(t*11)})`);l.addColorStop(1,'rgba(255,150,60,0)');F(g,l,0,0,768,512);B(g,6,r-104+Math.sin(t*2.5)*6,404+b*1.6,228);
      if(c>9.5)F(g,`rgba(2,1,4,${ease((c-9.5)/.3)})`,0,0,768,512);if(c<.6)F(g,`rgba(2,1,4,${1-c/.6})`,0,0,768,512)},
    // 街機：小太空船打章魚外星人
    ufo(g,t){BG(g,'ufo');const f=t*2%2<1,s=Math.sin(t*.9)*62,sx=384+Math.sin(t*1.35)*165,n=Math.floor(t/.7);for(let r=0;r<2;r++)for(let c=0;c<4;c++){const i=r*4+c;if(n%8===i&&t%.7>.45){g.strokeStyle='#ffd76a';g.lineWidth=7;const X=189+c*130+s,Y=110+r*112;for(let a=0;a<8;a++){const u=a*.785,v=16+(t%.7-.45)*130;g.beginPath();g.moveTo(X+Math.cos(u)*v,Y+Math.sin(u)*v);g.lineTo(X+Math.cos(u)*(v+15),Y+Math.sin(u)*(v+15));g.stroke()}}else if(n%8!==i||t%.7<=.45)B(g,f?10:11,189+c*130+s,110+r*112,122)}
      for(let i=0;i<2;i++){const y=360-(t*520+i*165)%330;F(g,'#ff9b3d',sx-5,y,10,34);F(g,'#fff1b8',sx-2,y+4,4,24)}F(g,t*12%2<1?'#ffb445':'#ff7a2e',sx-6,464,12,26);B(g,9,sx,410,148)},
    // 聊天室：一則一則往上推
    chat(g,t,V){BG(g,'chat');const S=1.7,n=Math.floor(t/S),k=1-ease(t%S/.3);g.save();g.beginPath();g.rect(0,50,768,430);g.clip();g.font='700 36px "Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif';g.textBaseline='middle';for(let i=0;i<6;i++){const m=n-5+i,y=83+i*71+k*71;const w=Math.floor(rnd(m*3.7+1)*3);B(g,21+w,57,y,66);g.fillStyle=['#ffd79a','#ffb287','#b9dc8c'][w];g.fillText(SAY[m*7%SAY.length],112,y+2)}g.restore()},
    // 錄音軟體：三軌音波、播放頭、等化器
    song(g,t){BG(g,'song');const C=['#e0683f','#e9b44c','#6fb39a'],p=t*.045%1;for(let r=0;r<3;r++){const y=105+r*95;for(let i=0;i<70;i++){const u=i+Math.floor(t/22.2)*70,e=.35+.65*Math.abs(Math.sin(u*.11+r*1.9)),v=4+32*e*rnd(u*1.3+r*9)*(r===1&&i%18<4?.15:1);g.globalAlpha=i/70<p?1:.42;F(g,C[r],154+i*8.1,y-v,5,v*2)}}g.globalAlpha=1;F(g,'#fff0c0',152+p*570,68,4,264);
      for(let i=0;i<19;i++){const v=Math.abs(Math.sin(t*3.1+i*1.7)*Math.sin(t*1.3+i*.6)),n=1+Math.round(v*7);for(let k=0;k<n;k++)F(g,k>6?'#e2563a':k>4?'#eeb443':'#86b765',59+i*34.95,443-k*10,21,7)}},
    // 麻將：摸一張、打一張
    tile(g,t){BG(g,'tile');const S=2.6,n=Math.floor(t/S),k=t%S/S,T=n%9,f=m=>rnd(m*2.3+.7)>.5?18:19,out=n%7,P=i=>[260+i%5*62,238+(i/5|0)*66];for(let i=0;i<T;i++){const[x,y]=P(i);B(g,f(n-T+i),x,y,84)}
      for(let i=0;i<8;i++){if(i===out&&k>.45)continue;B(g,f(i*5+(i<out?1:0)),122+i*68,430-(i===out&&k>.25?22:0),124)}
      if(k<.45||k>=.45)B(g,k<.18?20:f(n+90),702,k<.18?300+ease(k/.18)*130:430,124);if(k>.45){const e=ease((k-.45)/.25),[x,y]=P(T),a=122+out*68;B(g,f(n),a+(x-a)*e,408+(y-408)*e-Math.sin(e*Math.PI)*50,124-40*e)}},
    // 迷你高爾夫：風車轉、球滾進洞
    golf(g,t){BG(g,'golf');B(g,13,381,132,250,t*.9);const k=t%6.5,p=k<1?0:Math.min(1,(k-1)/2.6),q=1-(1-p)**2,a=300,b=470,c=560,d=375,x=(1-q)**2*a+2*q*(1-q)*c+q*q*667,y=(1-q)**2*b+2*q*(1-q)*d+q*q*290,z=88-34*q;
      if(k<2){const s=k<.7?-ease(k/.7)*.42:k<1.05?-.42+ease((k-.7)/.35)*.8:.38;g.save();g.translate(262,310);g.rotate(-s);B(g,14,0,78,215);g.restore()}
      if(k<3.7){g.fillStyle='#1c3a1677';g.beginPath();g.ellipse(x,y+z*.24,z*.25,z*.09,0,0,7);g.fill();B(g,12,x,y,z,t*0+q*14)}else if(k<5.6)for(let i=0;i<12;i++){const u=i*.5236,v=(k-3.7)*70*(1+rnd(i)*.6);F(g,['#ffe07a','#f08a5a','#fff6dc'][i%3],667+Math.cos(u)*v,255+Math.sin(u)*v+(k-3.7)**2*22,9,9)}},
    // 射擊遊戲：玩具槍打靶
    aim(g,t){BG(g,'aim');const S=1.9,n=Math.floor(t/S),k=t%S/S,P=i=>[[250,300,130],[560,290,120],[400,265,86],[320,330,170],[500,335,170],[440,280,100]][Math.floor(rnd(i*1.9+.3)*6)],[x,y,z]=P(n),[u,v]=P(n-1),e=ease(k/.5),X=u+(x-u)*e,Y=v+(y-v)*e-z*.07*e,hit=k>.62;
      if(!hit)B(g,15,x,y+z*.5*(1-ease(k/.12)),z*Math.max(.05,ease(k/.12)));else{const h=(k-.62)/.38;g.globalAlpha=1-h*h;B(g,16,x,y+h*h*60,z*(1+h*.35));g.globalAlpha=1}
      const f=k>.6&&k<.7,r=f?16:0,gx=Math.min(670,490+X*.32)+r,gy=430+r*.6+Math.sin(t*2.2)*4;if(f){g.strokeStyle='#ffb04a';g.lineWidth=9;g.beginPath();g.moveTo(gx-104,gy-66);g.lineTo(X,Y);g.stroke();g.strokeStyle='#fff3c4';g.lineWidth=4;g.stroke()}B(g,17,gx,gy,260);
      g.strokeStyle='#2a1a10';g.lineWidth=9;const c=()=>{g.beginPath();for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){g.moveTo(X+a*13,Y+b*13);g.lineTo(X+a*33,Y+b*33)}g.stroke()};c();g.strokeStyle='#fff2c8';g.lineWidth=4;c()},
    // 生存遊戲：早上到晚上，一步一步把小木屋蓋起來
    build(g,t){const S=4.2,n=Math.floor(t/S)%4,k=t%S;BG(g,'b'+n);if(k>S-.9){g.globalAlpha=ease((k-S+.9)/.9);BG(g,'b'+(n+1)%4);g.globalAlpha=1}
      if(n<3&&k<S-.9){for(let i=0;i<3;i++){const c=(t*2.4+i*.33)%1;for(let j=0;j<4;j++)F(g,['#f1cf8d','#fff3cf','#b98247'][j%3],300+i*95+(j-1.5)*c*46,250-c*46+c*c*80,8,8)}}
      if(n===3){const l=g.createRadialGradient(155,395,8,155,395,170);l.addColorStop(0,`rgba(255,170,60,${.3+.12*Math.sin(t*11)+.08*Math.sin(t*17)})`);l.addColorStop(1,'rgba(255,140,40,0)');F(g,l,0,200,400,312);for(let i=0;i<6;i++){const c=(t*.5+rnd(i))%1;g.globalAlpha=1-c;F(g,'#ffc45a',140+rnd(i+9)*34+Math.sin(t*3+i)*8,370-c*110,5,5)}g.globalAlpha=1}},
    // 繪圖平板：草稿、線稿、上色、完成，畫好換下一張。這張底圖是 2 欄×4 列，一格 3:1
    draw(g,t,V,w,h){const S=4.6,n=Math.floor(t/S),k=t%S/S,st=n%5,a=Math.floor(n/5)%2,I=im('draw'),W=w,H=w/3,y0=(h-H)*.6,D=(i,x=0,y=0,cw=W,ch=H)=>g.drawImage(I,a*576+3+x/W*570,i*192+2+y/H*188,cw/W*570,ch/H*188,x,y0+y,cw,ch);F(g,'#fdf1e1',0,0,w,h);if(st===4){D(3);for(let i=0;i<9;i++){const u=(t*.8+rnd(i+n))%1,z=Math.sin(u*Math.PI)*h*.06,x=w*(.25+rnd(i*3+n)*.7),y=h*(.1+rnd(i*5+n)*.8);g.fillStyle='#fff6c9';g.beginPath();g.moveTo(x,y-z);g.quadraticCurveTo(x,y,x+z,y);g.quadraticCurveTo(x,y,x,y+z);g.quadraticCurveTo(x,y,x-z,y);g.quadraticCurveTo(x,y,x,y-z);g.fill()}return}if(st)D(st-1);
      const N=14,q=k*1.12*N;for(let i=0;i<N;i++){const e=Math.min(1,Math.max(0,q-i));if(!e)break;const cw=W/N,x=i*cw,ch=H*e;if(ch>1)D(st,x,i%2?H-ch:0,cw+.5,ch)}
      const i=Math.min(N-1,q|0),e=Math.min(1,q-i),px=(i+.5)*W/N,py=y0+(i%2?1-e:e)*H,z=h/92;if(k<.89){g.lineCap='round';for(const[c,l,s]of[['#2b1a12',9,34],['#c8923c',5.5,33],['#6b2f22',5.5,22],['#2b1a12',3,5]]){g.strokeStyle=c;g.lineWidth=l*z;g.beginPath();g.moveTo(px+(s<10?0:4)*z,py-(s<10?0:5)*z);g.lineTo(px+s*.8*z,py-s*z);g.stroke()}}}};
  const still=matchMedia('(prefers-reduced-motion:reduce)');
  const play=()=>{if(document.hidden||!P.classList.contains('on'))return;const r=R.find(r=>r.k===cur);for(const c of r.el.querySelectorAll('canvas')){const n=c.dataset.s;if(c.classList.contains('tv')||still.matches&&c.done)continue;im('bits');if(![...NEED[n],'bits'].filter(x=>!up(x)).length){const g=c.g||(c.g=c.getContext('2d')),w=c.width,h=c.height,t=still.matches?21:performance.now()/1000+20;c.done=1;g.setTransform(1,0,0,1,0,0);
      if(n==='draw'){SHOW.draw(g,t,0,w,h);continue}const z=Math.max(w/768,h/512),f=FOCUS[n]||[.5,.5],V={w:w/z,h:h/z};V.x=(768-V.w)*f[0];V.y=(512-V.h)*f[1];g.setTransform(z,0,0,z,-V.x*z,-V.y*z);SHOW[n](g,t,V)}}};
  setInterval(play,66);
  // 打開這頁才下載明體，其他房間等第一間好了再慢慢載
  let once=0;const on=()=>{if(once||!P.classList.contains('on'))return;once=1;pick(cur);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l);
    const im=R.find(r=>r.k===cur).el.querySelector('.bg'),rest=()=>{if(!navigator.connection?.saveData)setTimeout(()=>R.forEach(load),1200)};im.complete?rest():im.addEventListener('load',rest,{once:true})};
  new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']});on();
}
