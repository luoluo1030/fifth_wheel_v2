'use strict';
// The switches, focus and hint state belong to the current open panel.
function mountCartridge(root,win){
 const route=[4,0,1,5,9,10,6,2,3,7],goal=[6,12,6,12,9,5,5,3,0,3,9,0];
 const spin=m=>(m<<1&15)|(m>>3);
 const seed=goal.map((m,i)=>{
  const turns=[2,1,2,0,1,0,1,1,0,3,1,0][i];
  for(let j=turns;j<4;j++)m=spin(m);
  return m
 });
 const directions=['上','右','下','左'];
 const name=i=>'第'+(Math.floor(i/4)+1)+'排第'+(i%4+1)+'格';
 const label=m=>directions.filter((_,d)=>m&(1<<d)).join('、');
 const controller=n=>`<div class="p3-jack"><svg viewBox="0 0 32 25" shape-rendering="crispEdges" aria-hidden="true">
 <path fill="#061e25" d="M5 0h22v3h3v5h2v14h-2v3h-6v-3h-3v-4H11v4H8v3H2v-3H0V8h2V3h3z"/>
 <path fill="currentColor" d="M6 2h20v3h2v4h2v12h-4v-3h-3v-3H9v3H6v3H2V9h2V5h2z"/>
 <path fill="#fff0bb" d="M6 2h20v2H6zM4 5h2v4H4z"/>
 <path fill="#0e2d39" d="M8 6h3v3h3v3h-3v3H8v-3H5V9h3zM16 11h3v2h-3z"/>
 <path fill="#d64a47" d="M20 10h4v4h-4zM24 6h3v4h-3z"/></svg>
 <b>${n}P</b></div>`;
 root.innerHTML=`<div class="p3 p3-cart">
 <div class="p3-rule">點一下線路，順時針轉 90°。讓電流從 1P 走到 2P。</div>
 <div class="p3-pcb">${controller(1)}<div class="p3-grid"></div>${controller(2)}</div>
 <div class="p3-readout" role="status"></div>
 <div class="p3-actions"><button class="minor">提示一格</button><button class="minor">重新接線</button></div></div>`;
 const grid=root.querySelector('.p3-grid'),status=root.querySelector('.p3-readout');
 const [hint,reset]=root.querySelectorAll('.p3-actions button');
 let wires=seed.slice(),finished=false,advice=-1;
 const cells=goal.map((m,i)=>{
  if(!m){
   const cap=document.createElement('span');cap.className='p3-chip';cap.setAttribute('aria-hidden','true');
   cap.innerHTML='<svg viewBox="0 0 40 40" fill="none" stroke="#608f78" stroke-width="2"><path d="M12 7v26M17 7v26M22 7v26M27 7v26"/><rect x="7" y="11" width="26" height="18" fill="#09262e"/><path d="M13 16h4M13 22h14" stroke="#ebbf70"/></svg>';
   grid.append(cap);return null
  }
  const btn=document.createElement('button');btn.type='button';grid.append(btn);
  btn.onclick=()=>{
   if(finished||!root.isConnected)return;
   wires[i]=spin(wires[i]);advice=-1;paint()
  };
  btn.onkeydown=e=>{
   const next={ArrowLeft:i-1,ArrowRight:i+1,ArrowUp:i-4,ArrowDown:i+4}[e.key];
   if(next===undefined)return;
   e.preventDefault();
   if(Math.abs(next-i)===1&&Math.floor(next/4)!==Math.floor(i/4))return;
   cells[next]?.focus()
  };
  return btn
 });
 function paint(){
  const lit=new Set();
  // Follow electrically joined exits only. No power crosses a broken contact.
  let at=4,entry=8;
  while(at>=0&&at<12&&!lit.has(at)&&(wires[at]&entry)){
   lit.add(at);
   const out=wires[at]^entry;
   if(out===2&&at%4===3||out===8&&at%4===0)break;
   at+=({1:-4,2:1,4:4,8:-1})[out];entry=({1:4,2:8,4:1,8:2})[out]
  }
  const correct=route.every(i=>wires[i]===goal[i]);
  cells.forEach((b,i)=>{
   if(!b)return;
   const m=wires[i],on=lit.has(i);
   b.classList.toggle('p3-live',on);
   b.classList.toggle('p3-hint',i===advice);
   b.setAttribute('aria-label',name(i)+'，'+label(m)+(on?'，已通電':'，未通電'));
   let path='';
   ['M20 20V0','M20 20H40','M20 20V40','M20 20H0'].forEach((leg,d)=>{if(m&(1<<d))path+=leg});
   b.innerHTML=`<svg viewBox="0 0 40 40" aria-hidden="true" fill="none">
    <path stroke="#001b21" stroke-width="9" d="${path}"/><path stroke="currentColor" stroke-width="6" d="${path}"/>
    <path stroke="${on?'#e1fff4':'#f5cc86'}" stroke-width="2" d="${path}"/>
    <rect x="14" y="14" width="12" height="12" fill="currentColor" stroke="#14282c" stroke-width="2"/>
    <rect x="18" y="18" width="4" height="4" fill="${on?'white':'#684828'}"/>
    <path d="M4 5h3M33 35h3" stroke="#779188" stroke-width="2"/></svg>`
  });
  if(advice>=0){
   let m=wires[advice],n=0;
   while(m!==goal[advice]&&n<4){m=spin(m);n++}
   status.textContent=name(advice)+'再轉 '+n+' 次，接通'+label(goal[advice])+'。'
  }else status.textContent='通電 '+lit.size+' / 10　'+(correct?'兩支手把都亮了！':lit.size?'沿著亮線，找下一個接點。':'從左邊手把旁的彎角開始。');
  if(correct&&!finished&&root.isConnected){finished=true;win()}
 }
 hint.onclick=()=>{
  if(finished||!root.isConnected)return;
  advice=route.find(i=>wires[i]!==goal[i]);paint();cells[advice]?.focus({preventScroll:true})
 };
 reset.onclick=()=>{if(finished)return;wires=seed.slice();advice=-1;paint()};
 paint()
}

function mountRecord(root,win){
 const labels=['外圈','中圈','內圈'],seed=[6,7,3],arcs=[2,3,-1];
 let turns=seed.slice(),finished=false;
 root.innerHTML=`<div class="p3 p3-vinyl">
 <div class="p3-rule">從十二點鐘的唱針出發，沿著金線接到圓心。</div>
 <div class="p3-deck">
 <svg class="p3-record" viewBox="0 0 336 272" aria-label="唱盤，唱針位於十二點鐘">
 <defs>
 <linearGradient id="p3-shell" x2="0.7" y2="1"><stop stop-color="#d69456"/><stop offset=".1" stop-color="#70372e"/><stop offset=".5" stop-color="#522732"/><stop offset="1" stop-color="#2c1e2b"/></linearGradient>
 <radialGradient id="p3-disk"><stop stop-color="#120f24"/><stop offset=".58" stop-color="#263049"/><stop offset="1" stop-color="#101221"/></radialGradient>
 </defs>
 <rect x="2" y="2" rx="10" width="332" height="268" fill="url(#p3-shell)" stroke="#e3b779" stroke-width="2"/>
 <rect x="8" y="8" rx="6" width="320" height="256" fill="none" stroke="#edb56c" opacity=".57"/>
 <path stroke="#281521" stroke-width="4" d="M284 173h30m-30 8h30m-30 8h30m-30 8h30m-30 8h30m-30 8h30"/>
 <g fill="#c28f59" stroke="#37242a" stroke-width="2"><circle cx="20" cy="20" r="5"/><circle cx="316" cy="20" r="5"/><circle cx="20" cy="252" r="5"/><circle cx="316" cy="252" r="5"/></g>
 <g transform="translate(143 138)">
 <circle r="127" fill="#0c1021" stroke="#ac784f" stroke-width="3"/>
 <circle r="121" fill="url(#p3-disk)" stroke="#e0ba80"/>
 ${Array.from({length:27},(_,i)=>'<circle r="'+(32+i*3.35)+'" stroke="#a9bada" stroke-width=".7" fill="none" opacity="'+(i%3===0?'.3':'.13')+'"/>').join('')}
 <path fill="#c2d5ff" opacity=".09" d="M0 0L-92 -77Q-78 -95 -59 -104ZM0 0L92 77Q78 95 59 104Z"/>
 <circle r="29" fill="#994040" stroke="#efcb92" stroke-width="2"/><circle r="23" stroke="#f3cb897d" fill="none"/>
 <text x="0" y="9" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="27" fill="#ffe1ad">B</text>
 <g class="p3-tracks"></g></g>
 <path d="M291 62L228 17H149" fill="none" stroke="#271524" stroke-width="10"/>
 <path d="M291 60L228 15H149" fill="none" stroke="#dfba86" stroke-width="6"/>
 <circle cx="291" cy="60" r="17" fill="#343445" stroke="#d7a06a" stroke-width="3"/><circle cx="291" cy="60" r="9" fill="#d2b792"/>
 <path fill="#fbdf9d" stroke="#5c3633" stroke-width="2" d="M133 7h23v11h-7l-6 7-5-7h-5z"/>
 <path fill="#ff8256" d="M138 10h12v5h-12z"/>
 </svg></div>
 <div class="p3-dials">${labels.map(s=>'<button type="button"><span>'+s+'</span><small></small></button>').join('')}</div>
 <div class="p3-readout" role="status"></div>
 <div class="p3-actions"><button class="minor">看提示</button><button class="minor">唱盤歸位</button></div></div>`;
 const tracks=root.querySelector('.p3-tracks'),status=root.querySelector('.p3-readout');
 const [hint,reset]=root.querySelectorAll('.p3-actions button');
 const buttons=[...root.querySelectorAll('.p3-dials button')];
 const rims=labels.map((label,i)=>{
  const r=105-30*i,a=arcs[i]*Math.PI/4;
  const pt=radius=>[Math.sin(a)*radius,-Math.cos(a)*radius].join(' ');
  const path='M0 '+(-r-15)+'V'+(-r)+' A'+r+' '+r+' 0 0 '+(a>0?1:0)+' '+pt(r)+' L'+pt(r-15);
  const g=document.createElementNS('http://www.w3.org/2000/svg','g');
  g.innerHTML=`<circle r="${r+15}" stroke="#b9976c" fill="none" stroke-width="1.2"/>
   <path d="${path}" stroke="#07091a" stroke-width="10" fill="none"/>
   <path d="${path}" stroke="currentColor" stroke-width="5" fill="none"/>
   <circle cy="-${r}" r="5" fill="currentColor" stroke="#101221" stroke-width="1.5"/>
   <circle r="${r}" stroke="transparent" stroke-width="30" fill="none" pointer-events="stroke" style="cursor:pointer"/>`;
  g.onclick=buttons[i].onclick=()=>{if(finished||!root.isConnected)return;turns[i]++;paint()};
  tracks.append(g);return g
 });
 function paint(help=false){
  let anchor=0,lit=0;
  rims.forEach((g,i)=>{
   const on=lit===i&&turns[i]%8===anchor;
   if(on){lit++;anchor=(anchor+8+arcs[i])%8}
   g.style.transform='rotate('+turns[i]*45+'deg)';
   g.classList.toggle('p3-aligned',on);buttons[i].classList.toggle('p3-aligned',on);
   buttons[i].querySelector('small').textContent=on?'接通':'+45°';
   buttons[i].setAttribute('aria-label',labels[i]+'順時針轉 45 度，目前 '+turns[i]%8*45+' 度'+(on?'，已接通':''))
  });
  status.textContent=lit===3?'金線接通了，B 面開始轉動。':help?labels[lit]+'再轉 '+((anchor-turns[lit]%8+8)%8)+' 次，就能接上金線。':'已接通 '+lit+' / 3 圈　點唱片或按鍵轉動。';
  if(lit===3&&!finished&&root.isConnected){finished=true;win()}
 }
 hint.onclick=()=>{if(!finished)paint(true)};
 reset.onclick=()=>{if(finished)return;turns=seed.slice();paint()};
 paint()
}
