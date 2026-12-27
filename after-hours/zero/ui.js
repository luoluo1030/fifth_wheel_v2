'use strict';
const $=id=>document.getElementById(id);
const symbols={
tram:'<rect x="4" y="3" width="16" height="16" rx="4"/><path d="M9 1h6M12 1v2M4 12h16M12 6v6M4 7h16M8 19l-3 3m11-3 3 3M8 16h1m6 0h1"/>',
play:'<path fill="currentColor" d="M6 4l13 8-13 8Z"/>',
pad:'<path d="M9 6h6c3-2 5.5 0 6.3 4.5l1 6c.3 4-3 5-5 2l-2.5-3H9l-2 3c-2 3-5.8 2-5.3-2l1-6C3.5 6 6 4 9 6zM5 11h5M7.5 8.5v5M15 12h.4m2-2h.4"/>',
pin:'<path d="M19.5 10c0 5.4-7.5 12-7.5 12S4.5 15.4 4.5 10a7.5 7.5 0 1 1 15 0Z"/><circle cx="12" cy="10" r="2.5"/>',
book:'<path d="M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15M17 4v8l-2-1.6-2 1.6"/>',
audio:'<path d="M11 4 6 9H2v6h4l5 5zM15 8a5 5 0 0 1 0 8M18 4a10 10 0 0 1 0 16"/>',
silent:'<path d="M11 4 6 9H2v6h4l5 5zM16 9l6 6m0-6-6 6"/>',
full:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/>',
exit:'<path d="M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5"/>',
pause:'<path stroke-width="3" d="M8 5v14m8-14v14"/>',close:'<path d="M6 6l12 12M18 6 6 18"/>',
left:'<path stroke-width="2.5" d="M15 5l-7 7 7 7"/>',right:'<path stroke-width="2.5" d="M9 5l7 7-7 7"/>',
up:'<path d="M5 15l7-7 7 7"/>',down:'<path d="M5 9l7 7 7-7"/>',
hand:'<path d="M7.5 12.5V4a1.75 1.75 0 1 1 3.5 0v7-2a1.75 1.75 0 1 1 3.5 0v2-1a1.75 1.75 0 1 1 3.5 0v2a1.75 1.75 0 1 1 3.5 0v3c0 4-3 7-7 7h-2.4c-2 0-4.1-1-5.1-2.4l-4.5-6.1a1.9 1.9 0 0 1 2.8-2.4L7.5 14z"/>',
download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
letter:'<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m3 6 9 7 9-7"/>'
};
const ico=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+symbols[n]+'</svg>';
document.querySelectorAll('[data-ic]').forEach(el=>el.innerHTML=ico(el.dataset.ic));
if(!document.documentElement.requestFullscreen)$('full').hidden=true;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{notice('這個瀏覽器未開放全螢幕')}};
document.addEventListener('fullscreenchange',()=>{$('full').innerHTML=ico(document.fullscreenElement?'exit':'full');$('full').ariaLabel=document.fullscreenElement?'離開全螢幕':'全螢幕';});
let messageTimer;
function notice(t,ms=2400){clearTimeout(messageTimer);$('flash').textContent=t;$('flash').hidden=false;messageTimer=setTimeout(()=>$('flash').hidden=true,ms)}
const storageKey='fifth-wheel.after-hours.episode01.v1';
let storageOK=true;
const sessionCopy=new Map();
function read(key){
 if(sessionCopy.has(key))return JSON.parse(sessionCopy.get(key));
 try{return JSON.parse(localStorage.getItem(storageKey+key))}catch{return null}
}
function write(key,value){
 const data=JSON.stringify(value);
 try{localStorage.setItem(storageKey+key,data);sessionCopy.delete(key)}
 catch{storageOK=false;sessionCopy.set(key,data)}
}
let soundOn=read('.sound')!==false,startedAudio=false;
const rain=new Audio('../art/rain.mp3'),chime=new Audio('../art/bell.mp3');
rain.loop=true;rain.volume=.35;chime.volume=.43;
function soundUI(){
 $('sound').innerHTML=ico(soundOn?'audio':'silent');
 $('sound').ariaLabel=soundOn?'靜音':'開啟聲音';$('sound').title=$('sound').ariaLabel+' (M)';
 if(!soundOn||document.hidden){rain.pause();chime.pause()}else if(startedAudio)rain.play().catch(()=>{});
}
function soundStart(){startedAudio=true;soundUI()}
function ring(){if(soundOn&&!document.hidden){chime.currentTime=0;chime.play().catch(()=>{})}}
$('sound').onclick=()=>{soundOn=!soundOn;write('.sound',soundOn);soundStart()};
soundUI();
let shown='',closing=null,prevFocus,focusX=null,pose=8;
const panel=$('panel'),veil=$('veil');
function dialog(type,title,inner,buttons=[],opts={}){
 if(!shown)prevFocus=document.activeElement;
 stopWalk();stopTape();panel.onkeydown=null;$('flash').hidden=true;
 shown=type;focusX=opts.x??null;pose=opts.pose||8;
 closing=opts.onClose||closeBox;
 veil.hidden=false;veil.className=type+(opts.side?' side':'');panel.className=type;panel.ariaLabel=title;
 $('hud').hidden=true;$('tools').hidden=true;$('cover').inert=true;
 panel.innerHTML='<button class="close" aria-label="關閉">'+ico('close')+'</button>'+(opts.over?'<div class="over">'+opts.over+'</div>':'')+'<h2>'+title+'</h2>'+inner+'<div class="choices'+(opts.stack?' stack':'')+'"></div>';
 panel.querySelector('.close').onclick=closing;
 for(const [label,fn,hot,icon] of buttons){let b=document.createElement('button');b.className='act'+(hot?' hot':'');b.innerHTML=(icon?ico(icon):'')+label;b.onclick=fn;panel.lastElementChild.appendChild(b)}
 panel.scrollTop=0;panel.focus({preventScroll:true});
}
function closeBox(){
 stopTape();panel.onkeydown=null;
 shown='';pose=8;focusX=null;veil.hidden=true;panel.innerHTML='';$('cover').inert=false;$('tools').hidden=false;$('hud').hidden=!playing;
 if(playing)refresh();else if(prevFocus?.isConnected)prevFocus.focus({preventScroll:true});
}
function help(back=closeBox){
 dialog('help','遊玩方式','<div class="howgrid"><span>夜遊</span><span>從第一夜的電車出發，也能自由選夜。第二夜收齊四張底片去中庭合照。第三到五夜收齊六枚紀念章，回月台看結局。</span><span>移動</span><span>點地面或按住左右鍵。鍵盤可用 A、D 或方向鍵。</span><span>調查</span><span>點發光的菱形會自動走近。靠近後也能按 E、空白鍵或手掌。</span><span>找線索</span><span>點左上方的目標，就能走向下一處。手冊會記下故事線索與收藏。</span></div><p class="sm">R 五夜導覽　J 手冊　M 聲音　Esc 返回</p>',[['知道了',back,true]],{over:'FIELD GUIDE',onClose:back})
}
$('how').onclick=()=>help();

