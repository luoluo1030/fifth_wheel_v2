/* fw-aboutroom（2026-12-26）：關於與專案＝走進房間。樣式在 fw-aboutroom.css，圖在 assets/about/（ChatGPT 的原圖去背，chair_* 是等正式圖來之前的暫代椅子）。
   - 介紹、暱稱、連結都還在原本的 .pc 卡片裡（後台「館員證」、成員頁、Media Kit 也讀那幾張），這裡只負責畫房間、切換要看哪一張
   - 依台北時間換白天 0／傍晚 1／夜晚 2／凌晨 3（6、16、19、0 點，和博物館一樣）
   - 座標都是房間原圖（1536×1024）的像素。scr：螢幕 [左,上,右,下,播什麼]，第一個是主螢幕，開台時放直播畫面；其他時候播 SHOW 裡的像素小動畫；chair：椅子左上角 x
   - 房間圖的窗玻璃和螢幕是透明的，後面墊風景和螢幕畫面 */
{const P=document.getElementById('crew'),bk=document.getElementById('abbook'),sc=document.getElementById('abscene'),bells=document.getElementById('abbells'),more=document.getElementById('abmore');
  const R=[
    {k:'l',ch:'luoluo1030',chair:644,sofa:'luo',scr:[[660,408,828,520,'run'],[526,416,652,524,'maze'],[836,416,962,524,'chat'],[1154,398,1261,486,'ufo']]},
    {k:'n',ch:'noreen_cani',chair:644,sofa:'nor',scr:[[604,418,762,520,'song'],[771,418,927,520,'tile']]},
    {k:'p',ch:'plumulq',chair:640,scr:[[518,396,736,512,'golf'],[745,396,957,512,'aim']]},
    {k:'k',ch:'kitoseshiria',chair:640,scr:[[582,346,725,437,'build'],[732,346,876,437,'chat'],[584,447,882,531,'draw']]},
    {k:'h',scr:[]}];
  // 切到英文時文字節點會被換掉，__zh 是原本的中文；讀原文，翻譯交給 fw-i18n
  const zh=e=>e?.firstChild?.__zh||e?.textContent||'';
  const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const card=r=>P.querySelector(`.pc[data-ch="${r.ch}"]`),box=([a,b,c,d])=>`--x:${a};--y:${b};--w:${c-a};--h:${d-b}`;
  for(const r of R)r.n=r.ch?zh(card(r).querySelector('h3')).split(/[．・·]/)[0].trim():'專案布告板';
  bells.innerHTML=R.map(r=>`<button type="button" data-k="${r.k}" aria-pressed="false"><i class="b" aria-hidden="true"></i><span>${esc(r.n)}</span><em hidden>直播中</em></button>`).join('');
  sc.querySelector('.ab-in').innerHTML='<i class="ab-far"></i>'+R.map(r=>`<div class="ab-room" data-k="${r.k}">${r.scr.map((b,i)=>`<canvas class="ab-scr" width="${(b[2]-b[0])>>1}" height="${(b[3]-b[1])>>1}" data-s="${b[4]}" style="${box(b)}"></canvas>`).join('')}<img class="bg" alt="" width="1536" height="1024">${r.sofa?`<i class="ab-sofa ${r.sofa}"></i>`:''}${r.chair?`<img class="ab-chair" alt="" style="--x:${r.chair}">`:''}${r.ch?`<a class="ab-go" href="https://www.twitch.tv/${r.ch}" target="_blank" rel="noopener" style="${box(r.scr[0])}" hidden><span>🔴 看直播</span></a>`:''}</div>`).join('');
  for(const r of R){r.el=sc.querySelector(`.ab-room[data-k="${r.k}"]`);r.b=bells.querySelector(`[data-k="${r.k}"]`)}
  const dir=document.getElementById('abdir');dir.innerHTML=R.filter(r=>r.ch).map(r=>`<button type="button" data-k="${r.k}"><img src="${card(r).querySelector('.pcav').src}" alt=""><span><b>${esc(r.n)}</b><small>${esc(zh(card(r).querySelector('.pcr')).trim())}</small></span></button>`).join('');
  let st={},cur;
  const load=r=>{if(r.ok)return;r.ok=1;r.el.querySelector('.bg').src=`assets/about/room_${r.k}.webp`;const c=r.el.querySelector('.ab-chair');if(c)c.src=`assets/about/chair_${r.k}.webp`};
  const lit=()=>{for(const r of R){if(!r.ch)continue;const on=!!st?.[r.ch];r.b.querySelector('em').hidden=!on;r.el.classList.toggle('live',on);const g=r.el.querySelector('.ab-go');g.hidden=!on;g.setAttribute('aria-label','看'+r.n+'的直播');
      // 主螢幕換成直播畫面的縮圖，每 5 分鐘換一張；抓不到就繼續播小動畫
      const s=r.el.querySelector('.ab-scr');if(!on){s.classList.remove('tv');s.style.backgroundImage='';r.sh=''}else if(r.k===cur&&P.classList.contains('on')){const u=`https://static-cdn.jtvnw.net/previews-ttv/live_user_${r.ch}-640x360.jpg?t=${Math.floor(Date.now()/3e5)}`;if(r.sh!==u){r.sh=u;const im=new Image;im.onload=()=>{if(r.sh!==u)return;s.style.backgroundImage=`url(${u})`;s.classList.add('tv');s.width=s.width};im.src=u}}}};
  const pick=k=>{cur=k;P.dataset.k=k;for(const r of R){const on=r.k===k;if(on)load(r);r.el.classList.toggle('on',on);r.b.setAttribute('aria-pressed',on);if(r.ch)card(r).classList.toggle('ab-cur',on)}
    lit();if(matchMedia('(max-width:1180px)').matches)sc.scrollLeft=(k==='h'?581:765)/1536*sc.scrollWidth-sc.clientWidth/2};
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
  // 螢幕上的像素小動畫：每個都是 (g 畫布, w 寬, h 高, t 第幾格)，一秒 10 格，只畫正在看的那間；要換節目改 scr 的最後一個字
  const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)},F=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0)};
  const SHOW={
    // 橫向捲軸遊戲：小人跳過水管、吃金幣
    run(g,w,h,t){F(g,'#6fb7d9',0,0,w,h);F(g,'#f5e6a8',w-16,6,8,8);for(let i=0;i<4;i++)F(g,'#dff0f2',(i*31-t*.4%124+248)%124-14,8+i%2*8,14,3);for(let i=0;i<5;i++){const x=(i*28-t*.8%140+280)%140-24;F(g,'#4f9a72',x,h-22-i%2*5,24,20)}
      F(g,'#8a5430',0,h-8,w,8);F(g,'#5fae4a',0,h-10,w,3);for(let x=-(t*2%8);x<w;x+=8)F(g,'#6e3f22',x,h-5,3,2);
      const p=(w+10-t*2%(w+30)),j=p>6&&p<42?Math.sin((42-p)/36*Math.PI)*20:0;F(g,'#2f8a45',p,h-20,9,10);F(g,'#46b45f',p-1,h-22,11,4);
      const cx=p+4;if(cx>24)F(g,t%4<2?'#ffd84a':'#f0b020',cx-1,h-38,t%4<2?5:3,6);const y=h-21-j;F(g,'#6a3b22',20,y,8,4);F(g,'#e9b48a',21,y+3,7,3);F(g,'#38343c',20,y+6,8,4);F(g,'#4d7fb0',j?19:t%2?20:22,y+9,3,2);F(g,'#4d7fb0',j?27:t%2?26:24,y+9,3,2);
      F(g,'#fff',4,4,20,2);F(g,'#ffd84a',4,8,(t>>3)%20+2,2)},
    // 恐怖遊戲：往前走的石頭走廊，偶爾有眼睛
    maze(g,w,h,t){F(g,'#07060a',0,0,w,h);const z=t*.05%1;for(let i=7;i>=0;i--){const k=1/(i+1-z);if(k<=0||k>3)continue;const a=w*.62*k,b=h*.62*k,c=Math.min(90,k*70);g.strokeStyle=`rgb(${c+22},${c*.72+8},${c*.55+10})`;g.lineWidth=Math.max(1,k*3);g.strokeRect(w/2-a|0,h/2-b|0,a*2|0,b*2|0)}
      g.strokeStyle='#2c1f1d';g.lineWidth=1;for(const[x,y]of[[0,0],[w,0],[0,h],[w,h]]){g.beginPath();g.moveTo(x,y);g.lineTo(w/2,h/2);g.stroke()}const e=t%70;if(e>38&&e<62&&e!==50){F(g,'#ff4a2e',w/2-5,h/2-2,3,2);F(g,'#ff4a2e',w/2+3,h/2-2,3,2)}F(g,'#d9b25a',w/2-1+Math.sin(t*.4)*3,h-9,4,9);F(g,t%3?'#ffd98a':'#ff9a3c',w/2+Math.sin(t*.4)*3,h-13,3,4)},
    // 聊天室一直往上跑
    chat(g,w,h,t){F(g,'#171a20',0,0,w,h);F(g,'#7a3b34',0,0,w,6);F(g,'#f7e8c4',3,2,16,2);const C=['#e7a24a','#6fc0b4','#d97a8a','#a6c46a','#c9a7e0'],o=t%12<4?t%12*2:8,n=Math.floor(t/12);g.save();g.beginPath();g.rect(0,7,w,h);g.clip();for(let i=0;i<9;i++){const k=n-i,y=h-2-o-i*8;F(g,C[Math.floor(rnd(k)*5)],3,y,4,4);F(g,C[Math.floor(rnd(k)*5)],9,y,6+rnd(k+.3)*6,2);F(g,'#d8d3c4',20,y,8+rnd(k+.6)*(w-34),2);if(rnd(k+.9)>.6)F(g,'#8d8a80',9,y+3,8+rnd(k+.7)*(w-24),1)}g.restore()},
    // 街機：打外星人
    ufo(g,w,h,t){F(g,'#080a1c',0,0,w,h);for(let i=0;i<14;i++)F(g,'#6d78a8',rnd(i)*w,(rnd(i+50)*h+t*(1+i%2)*.5)%h,1,1);const s=Math.abs(t%32-16)-8,f=t%6<3,x0=w/2+Math.sin(t*.15)*14;for(let r=0;r<2;r++)for(let c=0;c<4;c++){if((c+r*4+Math.floor(t/20))%5===0)continue;const x=6+c*11+s*.5,y=6+r*8;F(g,r?'#6fe07a':'#f08ad0',x,y,6,4);F(g,'#080a1c',x+1,y+1,1,1);F(g,'#080a1c',x+4,y+1,1,1);F(g,r?'#6fe07a':'#f08ad0',f?x-1:x,y+4,2,1);F(g,r?'#6fe07a':'#f08ad0',f?x+5:x+4,y+4,2,1)}F(g,'#ffe27a',x0,h-10-t*4%30,1,4);F(g,'#7fd0f0',x0-3,h-6,7,3);F(g,'#7fd0f0',x0-1,h-8,3,2)},
    // 錄音軟體：音軌、播放頭和跳動的音量條
    song(g,w,h,t){F(g,'#1d1416',0,0,w,h);const C=['#c9544f','#d9a24a','#5f9f8f'];for(let r=0;r<3;r++){const y=4+r*10;F(g,'#2b1f21',2,y,w-4,8);for(let x=2;x<w-3;x++){const v=Math.abs(Math.sin((x+t*.7)*.5+r*2)*Math.sin((x+t*.7)*.13+r))*4;F(g,C[r],x,y+4-v,1,v*2+1)}}F(g,'#fff3cf',w*.55,2,1,31);const n=Math.floor((w-4)/5);for(let i=0;i<n;i++){const v=Math.abs(Math.sin(t*.35+i*1.3)*Math.sin(t*.13+i*.5))*(h-38);for(let k=0;k<v;k+=2)F(g,k>10?'#e0605a':k>6?'#e6b84f':'#7fbf8a',2+i*5,h-3-k,4,1)}},
    // 麻將：摸牌、打牌
    tile(g,w,h,t){F(g,'#1f5a43',0,0,w,h);F(g,'#17463a',w/2-12,h/2-9,24,13);const c=Math.floor(t/18),k=t%18,T=(x,y,n,back)=>{F(g,'#0d2f26',x+1,y+1,6,9);F(g,back?'#d0a24a':'#f6efdc',x,y,6,9);if(!back){F(g,['#b5312f','#2f7a4a','#2f5a9a'][n%3],x+2,y+2,2,2);if(n%2)F(g,['#b5312f','#2f7a4a','#2f5a9a'][(n+1)%3],x+2,y+5,2,2)}};
      const n=Math.min(9,Math.floor((w-14)/7));for(let i=0;i<n;i++){T(6+i*7,2,0,1);T(4+i*7,h-(i===c%n&&k>8&&k<14?15:11),i+(i===c%n&&k>=14?c+1:0))}T(w-10,h-11-(k<4?4-k:0),c);for(let i=0;i<c%6+1;i++)T(w/2-20+i*7,h/2-(i===c%6&&k<3?1:4),i+c-c%6)},
    // 迷你高爾夫：球滾進洞
    golf(g,w,h,t){F(g,'#8fcbe0',0,0,w,h);F(g,'#d8eef0',(t*.3)%(w+20)-20,5,18,4);F(g,'#d8eef0',(t*.3+60)%(w+20)-20,11,12,3);F(g,'#5e9e52',0,20,w,h);F(g,'#76bb5f',6,26,w-12,h-32);for(let i=0;i<w;i+=12)F(g,'#6cb057',6+i,26,6,h-32);const hx=w-26,hy=h-20;F(g,'#1f3a22',hx-3,hy,7,3);F(g,'#f4ecd6',hx,hy-20,1,21);F(g,'#d23c3c',hx+1,hy-20,t%6<3?9:7,6);F(g,'#7a4a2a',46,h-18,5,7);F(g,'#f4ecd6',44,h-28,9,10);const a=t*.12;g.strokeStyle='#b5312f';g.lineWidth=2;for(let i=0;i<4;i++){g.beginPath();g.moveTo(48,h-24);g.lineTo(48+Math.cos(a+i*1.571)*10,h-24+Math.sin(a+i*1.571)*10);g.stroke()}
      const k=t%60,p=k<10?0:Math.min(1,(k-10)/34),q=1-(1-p)**2;if(k<48){F(g,'#3d6d38',14+q*(hx-14),h-11-q*7+3,4,1);F(g,'#fff',14+q*(hx-14),h-11-q*7,3,3)}else if(k%4<2){F(g,'#ffe27a',hx-7,hy-7,2,2);F(g,'#ffe27a',hx+7,hy-9,2,2);F(g,'#ffe27a',hx+3,hy-26,2,2)}},
    // 射擊遊戲：準心追標靶
    aim(g,w,h,t){F(g,'#c79a63',0,0,w,h);F(g,'#e3c48e',0,0,w,h*.42);F(g,'#9a6c42',10,8,18,h*.5);F(g,'#7d5433',14,14,6,8);F(g,'#9a6c42',w-34,12,26,h*.42);F(g,'#7d5433',w-26,18,7,9);const k=Math.floor(t/22),s=t%22,P=i=>[18+rnd(i)*(w-40),h*.34+rnd(i+.5)*9],[x,y]=P(k),[a,b]=P(k-1),m=Math.min(1,s/12),X=a+(x-a)*m,Y=b+(y-b)*m,hit=s>14;if(!hit||s%2){F(g,'#efe2c4',x-4,y-5,9,9);F(g,'#b5312f',x-2,y-3,5,5);F(g,'#efe2c4',x,y-1,1,1);F(g,'#5c3a22',x,y+4,1,8)}
      const f=s===14||s===15;const r=f?2:0;F(g,'#3a3431',w*.62,h-13+r,9,14);F(g,'#5a514c',w*.62-2,h-17+r,6,9);F(g,'#7a5230',w*.62+4,h-9+r,12,9);if(f){F(g,'#fff0a8',w*.62-4,h-22,9,5);F(g,'#ff9d3c',w*.62-2,h-24,5,3)}F(g,'#eaffea',X-5,Y,4,1);F(g,'#eaffea',X+2,Y,4,1);F(g,'#eaffea',X,Y-5,1,4);F(g,'#eaffea',X,Y+2,1,4);F(g,'#2a221c',3,h-7,24,4);F(g,'#7fc46a',4,h-6,22-k%5*3,2)},
    // 生存建築遊戲：一塊一塊把小屋蓋起來，天色跟著變
    build(g,w,h,t){const d=(Math.sin(t*.02)+1)/2;F(g,`rgb(${40+d*90|0},${60+d*120|0},${100+d*110|0})`,0,0,w,h);F(g,d>.5?'#fff0b0':'#e6e9f2',w-14,5,6,6);F(g,'#5b8f47',0,h-11,w,3);F(g,'#7a5536',0,h-8,w,8);for(let x=0;x<w;x+=5)F(g,'#684628',x,h-5+x%2*2,3,2);F(g,'#5d3d22',8,h-20,3,9);F(g,'#3f7f3d',3,h-29,13,11);const B=[];for(let r=0;r<4;r++)for(let c=0;c<6;c++)if(!((c===2||c===3)&&r<2))B.push([c,r,'#b9824a']);for(let r=0;r<3;r++)for(let c=r;c<8-r;c++)B.push([c-1,4+r,'#8d3b30']);
      const n=Math.min(B.length,Math.floor(t%150/3));for(let i=0;i<n;i++){const[c,r,k]=B[i],x=24+c*5,y=h-16-r*5;F(g,k,x,y,5,5);F(g,'#0003',x,y+4,5,1);F(g,'#fff3',x,y,5,1)}if(n<B.length){const[c,r]=B[n];g.strokeStyle='#fff';g.lineWidth=1;g.strokeRect(24.5+c*5,h-15.5-r*5,4,4)}else if(t%6<3)F(g,'#ffd977',34,h-20,4,4)},
    // 繪圖平板：線稿一筆一筆長出來，再上色
    draw(g,w,h,t){F(g,'#f3ead6',0,0,w,h);for(let i=0;i<6;i++)F(g,['#c9544f','#e0a24a','#7fae62','#5a93a8','#7a62a0','#3a2d28'][i],24,5+i*5,6,4);const k=t%170,L=[],A=(x,y,rx,ry,a,b)=>{const m=Math.ceil(Math.max(rx,ry)*Math.abs(b-a));for(let i=0;i<=m;i++)L.push([x+Math.cos(a+(b-a)*i/m)*rx,y+Math.sin(a+(b-a)*i/m)*ry])};const x=w*.55,y=h*.52;
      if(k>95)F(g,'#d9d2e6',x-15,y-12,30,Math.min(22,(k-95)));if(k>105)F(g,'#f6dcc6',x-9,y-6,18,Math.min(13,k-105));if(k>120)F(g,'#6a5a8c',x-13,y+9,26,Math.min(9,k-120));A(x,y,10,10,.2,2.94);A(x,y-2,15,13,3.0,6.4);A(x-15,y+4,4,12,4.6,1.7);A(x+15,y+4,4,12,4.8,7.7);A(x-9,y-14,4,5,2.6,5.6);A(x+9,y-14,4,5,3.8,6.8);A(x-4,y+1,2,2,3.1,6.3);A(x+4,y+1,2,2,3.1,6.3);A(x,y+5,3,2,.3,2.8);const n=Math.min(L.length,Math.floor(k*L.length/90));g.fillStyle='#3a2a3c';for(let i=0;i<n;i++)g.fillRect(L[i][0]|0,L[i][1]|0,1,1);const e=L[Math.max(0,n-1)],q=k<92?e:[x-14+k*7%28,y-8+(k-92)*.25];for(let i=0;i<7;i++)F(g,i<2?'#2a2024':'#b8924a',q[0]+i,q[1]-i-1,2,2)}};
  let tick=0;const still=matchMedia('(prefers-reduced-motion:reduce)');
  const play=()=>{if(document.hidden||!P.classList.contains('on'))return;const r=R.find(r=>r.k===cur);if(still.matches&&r.drawn)return;r.drawn=1;tick++;for(const c of r.el.querySelectorAll('canvas')){if(c.classList.contains('tv'))continue;const g=c.g||(c.g=c.getContext('2d'));SHOW[c.dataset.s](g,c.width,c.height,still.matches?120:tick)}};
  setInterval(play,100);
  // 打開這頁才下載明體，其他房間等第一間好了再慢慢載
  let once=0;const on=()=>{if(once||!P.classList.contains('on'))return;once=1;pick(cur);const l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l);
    const im=R.find(r=>r.k===cur).el.querySelector('.bg'),rest=()=>{if(!navigator.connection?.saveData)setTimeout(()=>R.forEach(load),1200)};im.complete?rest():im.addEventListener('load',rest,{once:true})};
  new MutationObserver(on).observe(P,{attributes:true,attributeFilter:['class']});on();
}
