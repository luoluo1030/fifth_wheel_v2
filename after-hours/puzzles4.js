'use strict';
// The six spines reveal consecutive windows onto one continuous night sky.
function mountStacks(root,win){
 const labels=['紙翼','浮雲','流星','山嵐','薄霧','彎月'];
 const leather=['#115657','#72313e','#624786','#265964','#98402e','#344885'];
 const start=[3,5,0,2,1,4];
 let order=start.slice(),picked=-1,finished=false;
 const trail='M19 91 Q42 72 64 60 T128 99 C153 142 171 49 192 43 S235 88 256 104 S296 71 320 78 Q347 83 361 53';
 const sky=Array.from({length:74},(_,i)=>{
  const x=(37*i+7)%384,y=30+((13*i*i+3*i)%86),s=i%7===0?2:1;
  return '<path fill="'+(i%4===0?'#ffd989':'#f8effc')+'" opacity="'+(i%3*.24+.4)+'" d="M'+x+' '+y+'h'+s+'v'+s+'h-'+s+'Z"/>'
 }).join('');
 const scene=`<path fill="#0d203e" d="M0 25h384v125H0z"/>
 <path fill="#1e3a5a" d="M0 64Q50 36 105 54T221 60T384 58v88H0z"/>
 <path fill="#516180" d="M0 88Q60 68 118 78T247 80T384 70v80H0z"/>
 <path fill="#b97a75" d="M0 115Q71 101 135 107T253 98T384 108v42H0z"/>
 <path fill="#ffdba1" d="M0 122L62 121L88 116L155 123L222 113L282 120L384 106V150H0z"/>
 <path fill="#5d5372" d="M0 122L40 95L62 111L90 104L117 127L168 105L179 113L211 80L248 118L281 117L329 95L347 108L384 86V152H0z"/>
 <path fill="#ffc99b" d="M192 100l19-20 16 17-14-8-4 9-2-8zM23 106l17-11 12 9-12-4zM314 102l15-7 10 7-11-3Z"/>
 <path fill="#233852" d="M0 109L20 118L61 111L106 131L134 127L161 131L213 102L250 124L285 108L310 119L364 106L384 119V150H0z"/>
 <path fill="#132235" d="M0 130L55 118L93 138L126 131L160 144L220 124L276 135L355 120L384 124V151H0z"/>
 ${Array.from({length:52},(_,i)=>{const x=i*7.6,y=142-Math.sin(i/6)*6,h=(i*i%13)+11;return '<path fill="#0d1b2c" d="M'+x+' '+y+'l6 -'+h+' 6 '+h+'Z"/>'}).join('')}
 ${sky}
 <g fill="#ffe8ad"><path d="M88 42l2 7 5 2-5 1-2 7-2-7-5-1 5-2zM278 45l2 5 4 1-4 1-2 6-2-6-4-1 4-1Z"/></g>
 <path d="M128 58l25-15-21 19z" fill="#ebc998"/><circle cx="129" cy="60" r="3" fill="#fff3cd"/>
 <path d="${trail}" fill="none" stroke="#713927" stroke-width="5" opacity=".74"/>
 <path d="${trail}" fill="none" stroke="#ffc35f" stroke-width="3.3"/>
 <path d="${trail}" fill="none" stroke="#fff2b5" stroke-width="1.8" stroke-dasharray="5 3"/>
 <path fill="#fff2c2" stroke="#995b46" stroke-width="1" d="M5 89l33-12-10 26-9-7-5 5 1-9z"/>
 <path d="M14 101l2-9 22-15-19 19z" fill="#df8a4d"/>
 <path d="M370 32a16 16 0 1 0 8 24 15 15 0 0 1-8-24" fill="#fff3b7"/>`;
 function spine(n){
  const x=64*n;
  return `<svg aria-hidden="true" viewBox="${x} 0 64 176">
   <rect x="${x}" width="64" height="176" rx="4" fill="${leather[n]}"/>${scene}
   <g transform="translate(${x})">
   <path fill="#000" opacity=".25" d="M0 0h3v176H0zM58 0h6v176h-6z"/>
   <path fill="#fff" opacity=".17" d="M4 1h4v172H4z"/>
   <path stroke="#f5c276" fill="none" d="M4 7h56M4 21h56M4 25h56M4 150h56M4 154h56M4 169h56M12 14h14m12 0h14M12 161h14m12 0h14"/>
   <path fill="#ffda91" d="M27 14l5-5 5 5-5 5zM27 161l5-5 5 5-5 5z"/></g></svg>`
 }
 root.innerHTML='<div class="p4-shelves"><div class="p4-row" role="group" aria-label="交換兩本書的位置"></div><div class="p4-rail"></div></div><div class="p4-say" role="status"></div><div class="p4-tools"><span class="p4-count"></span><button class="minor">看提示</button><button class="minor">重排書架</button></div>';
 const row=root.querySelector('.p4-row'),say=root.querySelector('.p4-say'),count=root.querySelector('.p4-count');
 const books=order.map((_,i)=>{
  const b=document.createElement('button');
  b.type='button';row.append(b);
  b.onclick=()=>{
   if(finished||!root.isConnected)return;
   if(picked===i){picked=-1;render('已放回原處。再點兩本書就能交換。');return}
   if(picked<0){picked=i;render('拿起了《'+labels[order[i]]+'》。要和哪一本交換？');return}
   [order[picked],order[i]]=[order[i],order[picked]];picked=-1;
   if(order.every((v,k)=>v===k)){finished=true;win();return}
   render('留意書縫兩側的金線。高度相同就能接上。')
  };
  return b
 });
 function render(msg){
  let links=0;
  books.forEach((b,i)=>{
   const id=order[i],connected=i>0&&order[i-1]+1===id;
   if(connected)links++;
   if(b.dataset.book!==labels[id]){b.dataset.book=labels[id];b.innerHTML=spine(id)}
   b.classList.toggle('p4-joined',connected);b.setAttribute('aria-pressed',picked===i);
   b.setAttribute('aria-label','第'+(i+1)+'本，'+labels[id]+(connected?'，與前一本相連':''))
  });
  count.textContent='已接上 '+links+' / 5';say.textContent=msg
 }
 const [hint,restart]=root.querySelectorAll('.p4-tools button');
 hint.onclick=()=>{
  if(finished)return;
  const i=order.findIndex((n,k)=>n!==k);
  picked=-1;render('把第 '+(order.indexOf(i)+1)+' 本《'+labels[i]+'》換到左起第 '+(i+1)+' 格。')
 };
 restart.onclick=()=>{if(!finished){order=start.slice();picked=-1;render('點兩本書交換位置，讓紙飛機沿金線飛向右邊的月亮。')}};
 restart.onclick()
}

// Each newly exposed prop stays clickable until it has served its purpose.
function mountCouch(root,win){
 const art={
 pillow:`<path fill="#732d32" stroke="#341c28" stroke-width="3" d="M9 3q43 10 93 1l-6 20 4 45 6 18Q58 77 4 88l6-33z"/>
 <path fill="#b54e47" stroke="#e8a666" stroke-width="2" d="M16 10q39 8 78 1-7 32 3 67-43-7-85 1 7-31 4-69z"/>
 <path fill="none" stroke="#ffd795" stroke-width="2" stroke-dasharray="3 3" d="M22 16q33 8 66 1-7 24 2 54-36-5-71 2 5-20 3-57z"/>
 <path fill="#f9c37e" d="M34 44q15-19 30-5l10-8v26l-10-8q-16 15-30-5z"/><circle cx="43" cy="43" r="2.5" fill="#6c2931"/>`,
 bell:`<ellipse cx="43" cy="70" rx="25" ry="6" fill="#132331" opacity=".65"/><path fill="none" stroke="#ffca63" stroke-width="5" d="M35 26q-19-28 8-16 20 11 1 16"/>
 <path fill="#b44328" stroke="#431e23" stroke-width="2" d="M35 20L12 7 8 25l22 1-13 11 20-5 15 6-6-11 21 2-2-21-22 12z"/>
 <circle cx="42" cy="48" r="23" fill="#b15b26" stroke="#4c2623" stroke-width="3"/><circle cx="40" cy="45" r="20" fill="#ffc451"/>
 <path fill="#fff3b8" d="M22 44q4-17 19-17l-4 6-8 4-3 8zM69 30l3-7 2 7 7 3-7 2-2 8-3-8-6-2z"/>
 <path stroke="#73302a" stroke-width="4" d="M20 49h45m-22 0v18"/><circle cx="43" cy="52" r="6" fill="#5e2e25"/>`,
 blanket:`<path fill="#582d36" stroke="#311c29" stroke-width="3" d="M5 4L173 2l11 28 3 71-157 5-7-66Z"/>
 <path fill="#b7553e" d="M7 6l157-1 14 33 4 55-147 8-10-62Z"/>
 <path fill="#823440" d="M28 5l13 32 8 62 15-1-6-64L46 5zM82 4l10 30 6 63 16-1-4-62-12-30zM137 5l14 31 3 58 11-1-2-58-11-30z"/>
 <path fill="none" stroke="#ffc67e" stroke-width="3" d="M13 16l155-2M31 49l145-6M35 84l146-7M58 4l11 31 7 62M122 4l11 31 4 59"/>
 <path stroke="#743344" stroke-width="7" d="M26 35l151-8M32 66l147-8"/>
 <path stroke="#ffcd8f" stroke-width="4" stroke-dasharray="4 4" d="M25 35l150-8M32 66l147-8"/>
 ${Array.from({length:19},(_,i)=>'<path stroke="#e9a969" stroke-width="4" d="M'+(34+i*8)+' '+(99-i*.38)+'l2 10"/>').join('')}`,
 cat:`<ellipse cx="71" cy="81" rx="66" ry="9" fill="#281421" opacity=".4"/>
 <path fill="#ce6825" stroke="#39212b" stroke-width="3" d="M22 76C15 12 115 3 128 53Q144 87 81 83H42z"/>
 <path fill="#f7993d" d="M26 63Q45 5 107 33l15 13q-26-22-52 0L62 65z"/>
 <path fill="#934425" d="M71 27l10 19 2-20zm20-2 4 15 9-10zm20 10 4 11 5-3z"/>
 <path d="M121 47c31 27-15 44-39 31" stroke="#51262a" fill="none" stroke-width="15" stroke-linecap="round"/>
 <path d="M121 47c31 27-15 44-39 31" stroke="#fda449" fill="none" stroke-width="10" stroke-linecap="round"/>
 <path d="M126 62l10-3m-17 16 5 8m-19-6v8" stroke="#ad5329" stroke-width="6"/>
 <path d="M15 42L14 13l18 16q13-6 26-1L76 10l-2 31Q93 80 44 81 0 83 9 53z" fill="#ffaf50" stroke="#41212c" stroke-width="3"/>
 <path fill="#df7356" d="M19 25l1 14 9-7zM69 22l-10 9 10 5z"/>
 <path fill="#ad4e28" d="M33 29l6 11 2-13zm11-2 3 18 5-18zm11 2-2 12 8-11zM12 50l10 4-10 4zm64-1-9 5 11 3z"/>
 <path fill="#ffe9ba" d="M18 69q5-11 16-10L45 54l10 6q9-3 15 9-25 18-52 0z"/>
 <path fill="none" stroke="#462333" stroke-linecap="round" stroke-width="2.8" d="M25 51q5 5 11-1m16 0q6 7 11 0M42 59h4l-2 2zm-8 5q6 5 10-2 3 6 9 1M4 61h17m-19 7 16-4m49-3 19-4m-16 7 16 3"/>
 <path fill="#fff2c7" stroke="#61342a" stroke-width="2" d="M23 84q-3-15 14-11l5 11zm31 0q-1-14 14-10l6 10z"/>`,
 cable:`<path d="M5 38c35 0 42 5 58-11C83 6 120 7 107 28S82 4 129 22L151 31" fill="none" stroke="#17132a" stroke-width="9" stroke-linecap="round"/>
 <path d="M5 37c35 0 42 5 58-11C83 6 120 7 107 28S82 4 129 22L151 31" fill="none" stroke="#b58255" stroke-width="2"/>
 <path fill="#282237" stroke="#ffda99" stroke-width="2" d="M137 19h26v23h-26z"/><path fill="#face8f" d="M163 23h14v15h-14z"/>`,
 pad:`<path d="M14 26Q22 3 42 9l18 7h53l18-7q20-4 27 17l11 50c-5 22-22 19-45-7H47C24 95 2 99 3 76z" fill="#ae8a68" stroke="#201a2a" stroke-width="5"/>
 <path d="M16 29Q22 4 44 14l15 7h52l20-7q19-4 24 17l10 40c-8 14-17 8-39-9H44C23 84 4 85 8 71Z" fill="#ffe1ae"/>
 <path fill="#412e3a" d="M34 24h14v12h12v13H48v12H34V49H22V36h12zM70 46h12v6H70zm19 0h12v6H89z"/>
 <circle cx="125" cy="49" r="10" fill="#9b433e"/><circle cx="144" cy="33" r="10" fill="#cf712f"/><path d="M76 27h18v8H76z" fill="#24856d"/>`
 };
 root.innerHTML=`<div class="p4-room" role="group" aria-label="沙發尋物">
 <svg class="p4-bg" viewBox="0 0 512 256" aria-hidden="true">
 <path fill="#492332" d="M0 0h512v256H0z"/>
 ${Array.from({length:16},(_,i)=>'<path fill="#673840" stroke="#381b2b" stroke-width="3" d="M'+(i*32)+' -6h32v212h-32z"/>').join('')}
 <path fill="#9a5336" d="M0 188h512v68H0z"/>
 <path fill="none" stroke="#5b2929" stroke-width="3" d="M0 191h512M0 213h512M0 241h512M110 214v26M380 214v26M298 242v14"/>
 <ellipse cx="251" cy="225" rx="246" ry="26" fill="#77313c" stroke="#ffc373" stroke-width="5"/>
 <ellipse cx="251" cy="225" rx="228" ry="19" fill="#441f30" stroke="#ca7954" stroke-width="5" stroke-dasharray="5 4"/>
 <path fill="#2a1b2b" d="M48 186h29l-5 39H53zM433 186h28l-4 39h-19z"/>
 <rect x="41" y="15" width="430" height="165" rx="44" fill="#204953" stroke="#2a192a" stroke-width="5"/>
 <rect x="48" y="21" width="416" height="140" rx="38" fill="#357473" stroke="#ecad65" stroke-width="2"/>
 ${Array.from({length:9},(_,i)=>'<path d="M'+(47+i*52)+' 81l48-48 48 48-48 47z" stroke="#316264" stroke-width="3" fill="none"/><circle cx="'+(95+i*46)+'" cy="81" r="5" fill="#21444e" stroke="#6ea69a" stroke-width="2"/>').join('')}
 <rect x="31" y="136" width="450" height="72" rx="15" fill="#204453" stroke="#271c2d" stroke-width="4"/>
 <rect x="49" y="127" width="414" height="44" rx="16" fill="#4e9587" stroke="#152e41" stroke-width="4"/>
 <path d="M49 148H463V161L453 170H58L49 163z" fill="#337273"/><path d="M57 164h392m-193-34v39" stroke="#da965a" stroke-width="2"/>
 <path d="M50 193h413" stroke="#ffc57d" stroke-width="5" stroke-dasharray="4 7"/>
 ${[0,421].map(x=>'<g transform="translate('+x+')"><rect x="13" y="100" width="64" height="108" rx="14" fill="#2d6465" stroke="#1b2030" stroke-width="5"/><circle cx="45" cy="109" r="38" fill="#447e75" stroke="#1b2030" stroke-width="5"/><circle cx="45" cy="109" r="30" fill="#347074" stroke="#efb572" stroke-width="2"/><circle cx="45" cy="109" r="8" fill="#e3a65d" stroke="#613733" stroke-width="3"/></g>').join('')}
 </svg></div>
 <div class="p4-say" role="status"></div><div class="p4-tools"><span class="p4-count"></span><button class="minor">看提示</button><button class="minor">重新找</button></div>`;
 const room=root.querySelector('.p4-room'),say=root.querySelector('.p4-say'),count=root.querySelector('.p4-count');
 const props=[
  ['pillow','移開靠枕','110 92',82,53,120,104],
  ['bell','搖鈴鐺','84 84',103,96,82,82],
  ['blanket','掀開毛毯','190 115',189,110,222,130],
  ['cable','拉出手把線','180 60',220,96,192,90],
  ['pad','拿起舊手把','174 96',209,79,193,108],
  ['cat','摸摸小橘','143 98',208,45,175,115]
 ];
 let stage=0,finished=false;
 const notes=[
  '點沙發上的物品找手把。小橘正趴在毯子上打呼。',
  '叮！一顆綁著紅緞帶的小鈴鐺滾了出來。',
  '小橘追著鈴聲跳到左邊了。毯子底下鼓鼓的。',
  '坐墊縫裡露出一截線，另一頭沉甸甸的。',
  '是舊手把！背面好像貼著一張紙條。'
 ];
 const hints=['先移開左邊繡著魚的紅靠枕。','搖搖左邊的金鈴鐺，引小橘過來。','掀開右邊的格紋毛毯。','抓住黑線，把它拉出來。','點一下露出來的手把，把它收好。'];
 const replies=['呼嚕……小橘翻了個身，把毯子壓得更緊了。','小橘的耳朵朝鈴鐺轉了一下。','小橘蹭了蹭你的手，滿足地瞇起眼睛。'];
 const items=props.map(([key,label,view,x,y,w,h],i)=>{
  const b=document.createElement('button');b.type='button';b.className='p4-prop p4-'+key;
  b.setAttribute('aria-label',label);b.style.cssText='left:'+x/5.12+'%;top:'+y/2.56+'%;width:'+w/5.12+'%;height:'+h/2.56+'%';
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+view+'">'+art[key]+'</svg>';
  room.append(b);
  b.onclick=e=>{
   if(finished||!root.isConnected)return;
   if(i===5){say.textContent=replies[Math.min(stage,2)];return}
   if(i!==stage){say.textContent=stage===0?'小橘抓著毯子不放。哪裡有牠的玩具？':'一拉毛毯，小橘就抱得更緊。試試那顆鈴鐺。';return}
   if(stage===4){finished=true;win();return}
   stage++;draw();if(e.detail===0)items[stage].focus({preventScroll:true})
  };
  return b
 });
 function draw(){
  room.classList.toggle('p4-awake',stage>=2);
  items.forEach((b,i)=>{b.hidden=b.disabled=!(i===stage||i===5||i===2&&stage<2)});
  count.textContent='線索 '+Math.min(stage,4)+' / 4';say.textContent=notes[stage]
 }
 const [hint,restart]=root.querySelectorAll('.p4-tools button');
 hint.onclick=()=>{if(!finished)say.textContent=hints[stage]};
 restart.onclick=()=>{if(!finished){stage=0;draw()}};
 draw()
}
