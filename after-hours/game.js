(()=>{
'use strict';
const $=q=>document.querySelector(q),root=$('#game'),dlg=$('#folio'),base='fw.leaveaseat.v1',read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},
data=read(base)||{parts:{},choices:{},last:2,sound:true,played:false},
titles=['閉館之後','零號月台','明天的 2P','第七下掌聲','等一下就回來'],photos=['platform','cover','arcade','booth','atelier'],
type=['夜間探索','證物推理','單人接力','實況導播','立體繪本'],epLabel=n=>n?'第 '+n+' 部':'第 0 部',
names={luoluo:'珞珞',cc:'CC',noreen:'諾琳',damei:'大梅',archivist:'值夜館員',smile:'你',conductor:'列車長',note:'館藏紀錄'},
icons={play:'<path d="M5 3 21 12 5 21Z" fill="currentColor" stroke="none"/>',star:'<path d="M12 0Q13 11 24 12Q13 13 12 24Q11 13 0 12Q11 11 12 0" fill="currentColor" stroke="none"/>',full:'<path d="M3 9V3h6M15 3h6v6M21 15v6h-6M9 21H3v-6"/>',small:'<path d="M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6"/>',book:'<path d="M12 6C9 4 5 4 2 5v14q5-2 10 1 5-3 10-1V5q-6-1-10 1v14M6 9h2m8 0h2"/>',on:'<path d="M2 9h4l6-5v16l-6-5H2zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',off:'<path d="M2 9h4l6-5v16l-6-5H2zM16 9l6 6m0-6-6 6"/>',house:'<path d="M2 11 12 3l10 8M5 9v12h5v-6h4v6h5V9"/>',close:'<path d="m5 5 14 14M19 5 5 19"/>',moon:'<path d="M20.5 14.2A8.8 8.8 0 0 1 9.6 3.5 9 9 0 1 0 20.5 14.2Z"/><path d="m17 1 1 4 4 1-4 1-1 4-1-4-4-1 4-1z" fill="currentColor" stroke="none"/>',train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M12 3v8M8 14h.3M16 14h.3M8 18l-3 4m11-4 3 4M8 20h8"/>',control:'<path d="M8 6h8q4.5 0 5.6 11Q21 21 16 16H8q-5 5-5.6 1Q3.5 6 8 6ZM8 9v4m-2-2h4m5 1h.3m2.1-2h.3"/>',mic:'<rect x="8.5" y="2" width="7" height="13" rx="3.5"/><path d="M5 10v1a7 7 0 1 0 14 0v-1m-7 8v4m-4 0h8"/>',reset:'<path d="M4 5v6h6M4 10a8 8 0 1 1 1 7"/>',check:'<path d="m4 12 5 5L20 6"/>'},
ico=k=>'<svg class="ink" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+icons[k]+'</svg>',
button=(k,label,action)=>'<button class="disc" data-act="'+action+'" title="'+label+'" aria-label="'+label+'">'+ico(k)+'</button>',
tools=()=>'<div class="tools">'+button('book','夜間手帳','book')+button(data.sound?'on':'off',data.sound?'關閉聲音':'開啟聲音','sound')+button(document.fullscreenElement?'small':'full','切換全螢幕','full')+'</div>',
trim=title=>'<i class="edge"></i><b>'+title+'</b><i class="edge"></i>',
dots=(n=56)=>'<div class="fly" aria-hidden="true">'+Array.from({length:n},(_,i)=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*92+'%;--s:'+(i%3+1)+'px;--t:-'+Math.random()*14+'s;--d:'+(3+Math.random()*7)+'s"></i>').join('')+'</div>';
let page='home',num=Math.max(2,data.last||2),stage=0,cleanup,seq=0,timer,again,modalReturn,localOK=true;
const tick=()=>{if(document.hidden||dlg.open||num<2||!['film','board','desk'].includes(page))return;let p=part();p.seconds++;if(p.seconds%5===0)save()};
setInterval(tick,1000);
function toast(str){let t=$('#tip');t.innerText=str;t.classList.add('open');clearTimeout(timer);timer=setTimeout(()=>t.classList.remove('open'),2800)}
function save(){try{localStorage.setItem(base,JSON.stringify(data))}catch{if(localOK){localOK=false;toast('瀏覽器未開放儲存，這次進度只保留到關閉頁面。')}}}
function part(n=num){return data.parts[n]??={stage:0,saves:{},notes:{},letters:{},seconds:0}}
const ep=(n=num)=>window['ep'+n],seqN=(n=num)=>ep(n).titles.length;
let ctx;
const bgm=new Audio('art/night.mp3'),rain=new Audio('art/rain.mp3');
for(const a of [bgm,rain]){a.loop=true;a.preload='none'}
function music(){
 const quiet=page==='board';
 bgm.volume=quiet?.095:.27;rain.volume=page==='home'?.11:.055;
 for(let a of [rain,bgm]){
  if(document.hidden||page==='old'||!data.sound||quiet&&(a===rain||num===3))a.pause();
  else if(a.paused)a.play().catch(()=>{});
 }
}
function init(){if(!data.sound||page==='old')return;try{ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume()}catch{}music()}
document.addEventListener('pointerdown',init,{passive:true});
document.addEventListener('visibilitychange',()=>{save();music()});window.addEventListener('pagehide',save);
function sound(k='click'){
 if(!data.sound||document.hidden||page==='old')return;
 if(!ctx)init();if(!ctx)return;
 const t=ctx.currentTime;
 function hit(f,tail,d,vol,dt=0,noise=false){
   let a,g=ctx.createGain();let out=g;
   if(noise){let b=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*d),ctx.sampleRate),v=b.getChannelData(0);for(let j=0;j<v.length;j++)v[j]=Math.random()*2-1;a=ctx.createBufferSource();a.buffer=b;let filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.value=f;filter.Q.value=tail;a.connect(filter);filter.connect(g)}
   else{a=ctx.createOscillator();a.frequency.value=f;a.frequency.exponentialRampToValueAtTime(tail,t+dt+d);a.connect(g)}
   g.gain.setValueAtTime(vol,t+dt);g.gain.exponentialRampToValueAtTime(.0001,t+dt+d);g.connect(ctx.destination);a.start(t+dt);a.stop(t+dt+d+.01)
 }
 if(k==='knock'){hit(210,104,.18,.32);hit(610,2,.1,.32,0,true);hit(1800,1,.042,.23,0,true)}
 else if(k==='clap'){for(let i=0;i<3;i++)hit(1350+i*400,1,.17,.35,i*.013,true)}
 else if(k==='fold')hit(3200,.8,.29,.1,0,true);
 else if(k==='win'||k==='bell'){hit(1070,1068,.88,.09);hit(2112,2111,.58,.04)}
 else if(k==='no')hit(185,73,.22,.105);
 else if(k==='step')hit(350,.6,.07,.13,0,true);
 else if(k==='record')hit(842,850,.13,.055);
 else {hit(611,320,.064,.08);hit(2200,2,.073,.12,0,true)}
}
function stop(){let fn=cleanup;cleanup=null;fn?.();seq++;if(dlg.open)dlg.close();window.scrollTo(0,0);$('#tip').classList.remove('open');again=null}
function show(k,markup){stop();page=k;root.className=k;root.innerHTML=markup;music();document.title=(page==='home'?'留給下一位':titles[num])+' · 伍輪奇物博物館'}
function hud(what){return '<header class="hud">'+button('house','返回選篇','home')+'<div class="place"><small>'+epLabel(num)+'　'+titles[num]+'</small><strong>'+what+'</strong></div>'+tools()+'</header>'}
function home(){
 // 第一次來從第 0 部開始；已經看過前作結局的人往後接
 const over0=read('fifth-wheel.after-hours.episode01.v1.return')?.endings?.some(Boolean),over1=read('fifthwheel.platform-zero.v1.case')?.endings?.some(Boolean);
 let lead=data.played?data.last:over1?2:over0?1:0;
 let cards=photos.map((pic,i)=>{
   const p=data.parts[i],saved=i===0?read('fifth-wheel.after-hours.episode01.v1.place'):i===1?read('fifthwheel.platform-zero.v1.case'):p;
   const caption=(i>1&&p?.done)||(i===0&&read('fifth-wheel.after-hours.episode01.v1.return')?.endings?.some(Boolean))||(i===1&&saved?.endings?.some(Boolean))?'已通關':i<2?saved!=null?'續玩':'':p?.opened?'續玩':'';
   return '<button class="chap '+(i===lead?'last':'')+'" data-ep="'+i+'" aria-label="'+epLabel(i)+' '+titles[i]+'　'+type[i]+'"><span class="still" style="background-image:url(art/'+pic+'.webp)"></span><span class="epnum">'+epLabel(i)+'</span>'+(caption?'<span class="stamp">'+caption+'</span>':'')+'<span class="btitle">'+titles[i]+ico(['moon','train','control','mic','book'][i])+'</span></button>'
 }).join('');
 show('home','<div id="foyer"><div class="nsky"></div><div class="nfloor"></div>'+dots()+'<header><a id="backSite" href="../index.html#museum">‹ 回伍輪網站</a><div class="mmark"><img src="art/wheel.svg" alt=""><div>伍輪奇物博物館<small>FIFTH WHEEL MUSEUM</small></div></div>'+tools()+'</header><div class="splash"><div class="filigree">'+trim('夜間五部曲')+'</div><h1>留給下一位</h1><div class="skyline">'+ico('star')+'FOR THE NEXT VISITOR'+ico('star')+'</div><button class="begin" data-ep="'+lead+'">'+ico('play')+(data.played?'繼續':'開始')+'第 '+lead+' 部</button></div><nav class="library" aria-label="章節"><div class="sublabel">'+trim('選擇篇章')+'</div><div class="shelves">'+cards+'</div></nav></div>');
 root.querySelectorAll('[data-ep]').forEach(b=>b.onclick=()=>{sound('bell');go(+b.dataset.ep)});
}
function go(n){
 num=n;data.last=n;data.played=true;
 if(n<2){
  save();show('old','<div class="legacy"><div class="oldbar"><button data-act="home">'+ico('house')+' 選篇</button><span>'+titles[n]+'</span><a href="'+(n?'one':'zero')+'/index.html" target="_blank" rel="noopener">單獨開啟</a></div><iframe title="'+titles[n]+'" src="'+(n?'one':'zero')+'/index.html" allow="fullscreen"></iframe></div>');return;
 }
 const p=part(n);p.opened=true;save();stage=p.stage;resume()
}
function resume(){
 let p=part();stage=p.stage;
 if(p.done&&p.phase==='end')return certificate();
 if(p.phase==='bonus')return board(true);if(stage<0)return overture();
 if(stage>=seqN())return special();
 if(p.phase==='game')return board();
 if(p.phase==='after')return success(p.notes[stage]);
 if(!p.intro)return overture();
 film()
}
function dialog(title,body,cb){
 modalReturn=document.activeElement;
 dlg.innerHTML='<header><h2>'+title+'</h2>'+button('close','關閉','close')+'</header><section>'+body+'</section>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;cb?.()
}
dlg.onclose=()=>{dlg.innerHTML='';if(modalReturn?.isConnected)modalReturn.focus({preventScroll:true})};
dlg.onclick=e=>{if(e.target===dlg){let r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close()}};
function full(){
 let target=document.documentElement;
 try{if(document.fullscreenElement)document.exitFullscreen();else if(target.requestFullscreen)target.requestFullscreen().catch(()=>toast('這個視窗不支援全螢幕'));else if(target.webkitRequestFullscreen)target.webkitRequestFullscreen();else toast('這部裝置可橫放遊玩，或將網頁加入主畫面。')}catch{toast('目前無法開啟全螢幕')}
}
document.addEventListener('fullscreenchange',()=>{let b=$('[data-act=full]');if(b)b.innerHTML=ico(document.fullscreenElement?'small':'full')});
function mute(){data.sound=!data.sound;save();let b=$('[data-act=sound]');if(b){b.innerHTML=ico(data.sound?'on':'off');b.title=data.sound?'關閉聲音':'開啟聲音';b.setAttribute('aria-label',b.title)}if(data.sound){init();sound('bell')}music()}
document.addEventListener('click',e=>{
 let k=e.target.closest('[data-act]')?.dataset.act;if(!k)return;
 ({sound:mute,book:()=>journal(num),full,home:()=>{save();home()},close:()=>dlg.close()})[k]?.()
});
document.addEventListener('keydown',e=>{
 if(dlg.open||e.ctrlKey||e.metaKey||e.altKey||e.repeat||page==='old')return;
 if(e.key==='Escape'){e.preventDefault();journal(num);return}
 if(page==='board')return;
 if(e.key==='m'||e.key==='M')mute();
 if(e.key==='f'||e.key==='F')full();
 if(e.target.closest('button,input,textarea,a'))return;
 if(page==='film'&&(e.key===' '||e.key==='Enter'||e.key==='ArrowRight')){e.preventDefault();$('.lineNext')?.click()}
 if(page==='home'&&e.key==='Enter')$('.begin').click()
});

function journal(tab=num){
 tab=Math.max(2,tab);let p=data.parts[tab]||{},n=seqN(tab),lines=nightScript[tab];
 const detail=lines.map((row,i)=>{
 const done=p.notes?.[i],reached=!!p.opened&&(i<=p.stage||done||p.notes?.[i+1]||i<=(p.far??0));
 return '<details class="leaf"><summary>'+String(i+1).padStart(2,'0')+'　'+(reached?ep(tab).titles[i]:'尚未抵達')+' <small>'+(done?'已過關':reached?'已開啟':'')+'</small></summary>'+(reached?'<p>'+row[1]+'</p>'+row[2].map(([a,b])=>'<p><b>'+names[a]+'</b>　'+b+'</p>').join('')+(done?'<p class="keep">'+done+'</p>':'')+(p.letters?.[i]?'<h3>'+row[3]+'</h3><p>'+row[4]+'</p>':'<p>在對話場景中找找發光的星星。</p>')+'<button class="soft" data-back="'+i+'">重看這一幕</button>':'<p>先完成前一關的故事。</p>')+'</details>'
 }).join('');
 dialog('夜間手帳','<div class="journalTabs">'+[2,3,4].map(i=>'<button data-tab="'+i+'" class="'+(i===tab?'sel':'')+'">'+epLabel(i)+'</button>').join('')+'</div><h3>'+titles[tab]+'　·　'+type[tab]+'</h3><p>片段 '+Object.keys(p.notes||{}).length+' / '+n+'　遺落物 '+Object.keys(p.letters||{}).length+' / '+n+'　遊玩 '+Math.floor((p.seconds||0)/60)+' 分鐘</p>'+detail+(p.done?'<p class="keep">'+souvenir[tab]+'</p><button class="soft" id="rerun">再看結局</button> <button class="soft" id="plus">加映挑戰</button> <button class="soft" id="memory">紀念票</button>':'')+(p.gift?'<p class="keep">'+p.gift+'</p>':'')+'<details class="leaf"><summary>怎麼玩與存檔</summary><p>點選任一篇章即可開始。第 0、1 部有自己的存檔，在上方按「單獨開啟」可以放大到整個視窗，進度是同一份。</p><p>第 2 至 4 部可隨時回選篇，進度記在這台裝置的瀏覽器。手帳開啟時遊戲暫停。重看一幕會回到該關劇情，保留其他關卡的進度與通關紀錄。</p><p>鍵盤可按 Esc 開手帳，在故事中按空白鍵翻頁。畫面上的按鈕與謎題也可直接觸碰。</p></details>',()=>{
 dlg.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>journal(+b.dataset.tab));
 const move=(i,phase)=>{dlg.close();num=tab;stage=i;data.last=num;data.played=true;Object.assign(part(),{stage:i,line:0,phase});save();if(phase==='finale'){part().task=null;part().phase='special';save();special()}else if(phase==='end')certificate();else if(phase==='bonus')board(true);else film()};
 dlg.querySelectorAll('[data-back]').forEach(b=>b.onclick=()=>move(+b.dataset.back,'story'));
 if(p.done){$('#memory').onclick=()=>ticket(tab);$('#rerun').onclick=()=>{part(tab).cs=0;move(n,'finale')};$('#plus').onclick=()=>move(n,'bonus')}
 });
}
const ids={2:'seat',3:'applause',4:'door'},
opening={
 2:['post','零號的回條','我在這裡坐過一次。這回，可以換我替別人留位嗎？','郵袋裡有一把鑰匙，還有一張沒有署名的零號票。今天你比大家都早到。',['點亮門口的燈','拉開第五張椅子']],
 3:['records','沒有署名的 B 面','請播到最後一個人走。','唱機終於送到實況房。諾琳把黑膠交到你手上，輕輕比了個七。那七下掌聲，你想放在哪裡？',['接到下一次開場','留在歌的結尾']],
 4:['atelier','等一下就回來','我把最後一頁，留給不知道該怎麼進門的人。','畫室的門沒上鎖。玻璃背後有一隻毛球，牠舉起爪，敲了三下。',['敲門']]
};
function paper(room,sub,title,body){show('desk','<div class="haze" style="--wall:url(art/'+room+'.webp)"></div>'+hud(sub)+'<section class="station"><div class="caseSheet"><div class="filigree">'+trim(titles[num])+'</div><h2>'+title+'</h2>'+body+'</div></section>')}
function overture(){
 const p=part(),[wall,title,msg,intro,opts]=opening[num];
 const prior=read('fifth-wheel.after-hours.episode01.v1.return')?.parts?.[num===2?5:num===3?1:2];
 let old=prior?.step===4?[[],[],['點亮門口的燈','把第五張椅子拉開'],['把掌聲留在歌的結尾','讓掌聲接到下一次開場'],['畫一扇沒關的門','畫一條回家的路']][num][prior.choice]:'';
 paper(wall,'序幕',title,(old?'<p class="keep">你上次在《閉館之後》選了「'+old+'」。</p>':'')+'<div class="parcel"><img src="art/wheel.svg" alt="">'+msg+'</div><p>'+intro+'</p><div class="keyrow">'+opts.map((o,i)=>'<button data-opt="'+i+'" class="'+(i?'soft':'hotkey')+'">'+o+'</button>').join('')+'</div>'+(num===4?'<div id="echo" aria-live="polite">回應毛球　◇ ◇ ◇</div>':''));
 let taps=0;
 root.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{
   if(num===4){sound('knock');taps++;$('#echo').textContent='回應毛球　'+'◆ '.repeat(taps)+'◇ '.repeat(3-taps);if(taps<3)return;b.disabled=true}
   data.choices[ids[num]]=Number(b.dataset.opt);p.intro=true;p.phase='story';p.stage=stage=0;p.line=0;save();
   if(num===4){let guard=seq;setTimeout(()=>{if(seq===guard)film()},370)}else {sound('fold');film()}
 })
}
function extraLines(){
 let c=data.choices;
 let ends=read('fifthwheel.platform-zero.v1.case')?.endings||[];
 if(num===2&&stage===1&&ends.some(Boolean))return [['smile',ends[2]?'回顧展結束後，月台上的長椅仍留在原地。這張拍著橋的照片，就夾在椅背和扶手中間。':ends[1]?'上次你替回顧展架起的信箱，今天收到一張彎月溪的照片。':'展廳裡還放著那一場雨。玻璃後面，今天多了一張彎月溪的照片。']];
 if(num===2&&stage===0)return [['smile',c.seat===1?'你把椅子拉開。椅腳碰到一個小鐵盒，裡面裝著寫有「明天」的卡匣。':'燈一亮，櫃檯反光照出藏在門後的卡匣。標籤上只寫著「明天」。']];
 if(num===3&&stage===0)return [['smile',c.applause===0?'開場響起七下掌聲。第一個進聊天室的人問，「剛剛是在歡迎我嗎？」':'你在散場的黑膠封套貼了一顆星星。諾琳點點頭。「到時候我一定會說謝謝。」']];
 if(num===3&&stage===3&&c.seat!==undefined)return [['luoluo',c.seat===1?'你上次拉開的那張椅子，大梅每天都擦。今天連你放手把的習慣都幫你留著。':'看到門口那盞燈嗎？你上回把它打開以後，我就一直讓它亮著。']];
 if(num===3&&stage===6)return [['noreen',c.applause===1?'你答應過我，把那七下掌聲放在歌的結尾。今天終於可以把那句謝謝說完了。':'開場我們播過七下掌聲。現在，有人想在安可時拍七下，回給當初留下來的人。']];
 if(num===4&&stage===3&&data.parts[2]?.done)return [['smile','你從口袋取出過橋那晚攤開的卡匣紙套。紙上「門外」兩個字，也映到了牆上。']];
 return []
}
function film(){
 const p=part();if(stage>=seqN())return special();
 const [bg,where,rows,find,note]=nightScript[num][stage],lines=[...extraLines(),...rows];
 let a=Math.min(lines.length-1,p.line||0),bodies=[...new Set(lines.map(l=>l[0]))],cast=bodies.filter(s=>s!=='smile');
 if(cast.length<2)cast.unshift('smile');
 let spot=[[88,31],[10,39],[86,27],[12,43],[81,25],[9,35],[89,42]][stage];
 show('film','<div class="pan" style="background-image:url(art/'+bg+'.webp)"></div>'+dots(25)+hud((stage+1)+' / '+seqN()+'　'+ep().titles[stage])+'<div class="where">'+ico('moon')+where+'</div><div id="cast">'+cast.map(x=>'<img alt="'+names[x]+'" src="art/'+x+'.webp" data-cast="'+x+'">').join('')+'</div><button id="glint" style="left:'+spot[0]+'%;top:'+spot[1]+'%" aria-label="拾起遺落物">'+ico('star')+'</button><section class="talk"><div class="voice"><strong></strong><span></span></div><p id="sentence" aria-live="polite"></p><footer><button id="back">前一句</button><button id="skip">直接遊玩</button><button class="lineNext hotkey"></button></footer></section>');
 p.phase='story';p.far=Math.max(stage,p.far||0);
 const gl=$('#glint');gl.classList.toggle('kept',!!p.letters[stage]);
 gl.onclick=()=>{p.letters[stage]=true;gl.classList.add('kept');save();sound('bell');dialog(find,'<div class="filigree">'+trim('遺落物')+'</div><p>'+note+'</p><button class="soft" data-act="close">收進手帳</button>')};
 function render(){
   let [who,line]=lines[a];
   root.querySelectorAll('[data-cast]').forEach(el=>el.classList.toggle('wait',who!=='smile'&&el.dataset.cast!==who));
   $('.voice strong').innerText=names[who];$('.voice span').textContent=(a+1)+' / '+lines.length;
   $('#sentence').textContent=line;$('#back').disabled=a===0;$('#skip').hidden=a===lines.length-1;
   $('.lineNext').textContent=a<lines.length-1?'繼續':['','','接手遊戲','坐上導播台','翻開繪本'][num];
   p.line=a;save()
 }
 function enter(){sound('fold');p.phase='game';save();board()}
 $('#skip').onclick=enter;$('#back').onclick=()=>{if(a>0){a--;sound();render()}};
 $('.lineNext').onclick=()=>{if(a+1>=lines.length)return enter();a++;sound();render()};
 $('#sentence').onclick=()=>$('.lineNext').click();render()
}
function board(bonus=false){
 const p=part(),slot=bonus?'extra':stage;
 show('board','<div class="haze" style="--wall:url(art/'+photos[num]+'.webp)"></div>'+hud(bonus?'加映挑戰':(stage+1)+' / '+seqN()+'　'+ep().titles[stage])+'<div id="puzzle"></div>');
 let id=seq,ended=false;
 const api={active:()=>id===seq&&!ended,paused:()=>dlg.open||document.hidden||id!==seq,sound,choices:data.choices,saved:p.saves[slot]||null,save:o=>{if(!api.active())return;p.saves[slot]=o;save()},toast,win:note=>{
  if(!api.active())return;ended=true;delete p.saves[slot];sound('win');
  if(bonus){p.gift=note;p.phase='end';save();queueMicrotask(()=>{if(id===seq)certificate()});return}
  p.notes[stage]=note;p.phase='after';save();queueMicrotask(()=>{if(id===seq)success(note)})
 }};
 cleanup=bonus?(num===2?window.nightBonus($('#puzzle'),2,api):window['extra'+num]($('#puzzle'),api)):ep().mount($('#puzzle'),stage,api)
}
function success(note){
 const p=part(),last=stage+1===seqN();
 paper(nightScript[num][stage][0],'收進手帳',ep().titles[stage],'<div class="medal">'+ico('check')+'</div><p>'+note+'</p><div class="keyrow"><button class="soft" id="retake">重玩本關</button><button class="hotkey" id="onward">'+(last?['','','展開紙套','重聽內線','拼起紙條'][num]:'下一幕')+'</button></div>');
 $('#retake').onclick=()=>{p.phase='game';save();board()};
 $('#onward').onclick=()=>{p.stage=++stage;p.phase=last?'special':'story';p.line=0;p.cs=0;p.task=null;save();sound('fold');last?special():film()}
}
function special(){
 const p=part();
 if(p.phase==='bonus')return board(true);
 if(p.phase==='end'&&p.done)return certificate();
 const back=seq;let cancel=false;
 const dispose=nightFinal(num,p,data,{paper,toast,save,sound,ico,trim,hud,show,root,dots,names,active:()=>!cancel,paused:()=>dlg.open||document.hidden,done:()=>{if(cancel)return;p.done=true;p.phase='end';save();sound('win');certificate()}});
 cleanup=()=>{cancel=true;dispose?.()}
}
const souvenir={2:'卡匣紙套收好了。下次到實況房，記得讓諾琳看看「門外」那條線。',3:'描圖紙交給了 CC。燈下的第五扇窗，正等著有人把它翻開。',4:'你把寫著「聽得到」的紙條放回星星燈。以後有人先到，也輪得到他來開門。'};
function ticket(k){
 const p=part(k),line=['','','這次，我等你過橋。','有些聲音，只要讓你聽見。','下一位，這裡有位子。'][k];
 dialog('散場紀念票','<div id="stub"><p>館員正在蓋印……</p></div><div class="keyrow"><button class="soft" data-act="close">收好</button></div>');
 const target=$('#stub');
 function load(f){return new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src='art/'+f+'.webp'})}
 const cast=k===2?['damei','smile','luoluo']:k===3?['luoluo','noreen','smile','damei','cc']:['archivist','luoluo','noreen','smile','damei','cc'];
 Promise.all([load(k===4?'dawn':k===2?'arcade':'booth'),...cast.map(load),document.fonts.ready]).then(([sc,...pics])=>{
   pics.pop();if(!target.isConnected)return;
   const cv=document.createElement('canvas');cv.width=1200;cv.height=780;cv.style.width='100%';cv.style.height='auto';
   const g=cv.getContext('2d'),ink='#07182d',gold='#f2c577';
   function fill(c,x,y,w,h){g.fillStyle=c;g.fillRect(x,y,w,h)}
   function text(t,x,y,size,col='#fff0c8',align='center'){g.fillStyle=col;g.textAlign=align;g.font=size+'px Hall,serif';g.fillText(t,x,y)}
   function frame(x,y,w,h,l){g.strokeStyle=gold;g.lineWidth=l;g.strokeRect(x,y,w,h)}
   fill(ink,0,0,1200,780);frame(16,16,1168,748,3);frame(24,24,1152,732,1);
   text('伍輪奇物博物館　・　留給下一位',59,82,33,gold,'left');text('夜間通行證　0'+k,1141,82,32,gold,'right');
   g.drawImage(sc,0,sc.height*.145,sc.width,sc.height*.729,47,116,1106,452);fill('#0b122940',47,116,1106,452);
   pics.forEach((i,j)=>{let h=386+(cast[j]==='smile'?8:0),w=i.width*h/i.height,x=600+(j-(pics.length-1)*.5)*161;g.shadowColor='#140d1ba0';g.shadowBlur=14;g.drawImage(i,x-w/2,545-h,w,h);g.shadowBlur=0});
   frame(47,116,1106,452,2);
   text(titles[k],54,659,60,undefined,'left');text(line,1142,657,36,undefined,'right');
   text('遺落物　'+Object.keys(p.letters).length+' / '+seqN(k),55,721,27,gold,'left');text(p.gift?'加映紀念　✦　挑戰完成':'星星燈　✦　正篇完成',1144,721,27,gold,'right');
   let a=document.createElement('a');a.textContent='儲存紀念票';a.className='hotkey';a.download='伍輪_'+titles[k]+'.png';
   try{a.href=cv.toDataURL('image/png');let photo=document.createElement('img');photo.src=a.href;photo.alt='伍輪 '+titles[k]+' 紀念票';photo.style.width='100%';target.replaceChildren(photo);target.nextElementSibling.append(a)}catch{target.replaceChildren(cv);let tip=document.createElement('p');tip.textContent='離線模式如無法下載，請截圖留念。';target.append(tip)}
 }).catch(()=>{target.innerText='紀念票暫時未能沖印，請關閉後重開。'})
}
function certificate(){
 const p=part(),k=num;
 show('credits','<div class="pan" style="background-image:url(art/'+(k===4?'dawn':k===2?'arcade':'booth')+'.webp)"></div>'+dots()+hud('散場紀念')+'<section class="station"><article class="caseSheet"><div class="filigree">'+trim(epLabel(k)+'　完')+'</div><h2>'+titles[k]+'</h2><div class="family">'+['luoluo','noreen','smile','damei','cc'].map(c=>'<img src="art/'+c+'.webp" alt="'+names[c]+'">').join('')+'</div><p>'+souvenir[k]+'</p>'+(p.gift?'<p class="keep">'+p.gift+'</p>':'')+'<div class="keyrow"><button class="soft" id="ticket">紀念票</button><button class="soft" id="again">重新走一遍</button><button class="soft" id="bonus">'+(p.gift?'重玩加映':'加映挑戰')+'</button><button class="hotkey" id="onward">'+(k===4?'回到選篇':'進入第 '+(k+1)+' 部')+'</button></div></article></section>');
 $('#ticket').onclick=()=>ticket(k);
 $('#again').onclick=()=>{Object.assign(p,{stage:0,phase:'intro',intro:false,line:0,cs:0,saves:{...p.saves},task:null});stage=0;save();overture()};
 $('#bonus').onclick=()=>{p.phase='bonus';save();board(true)};
 $('#onward').onclick=()=>k===4?home():go(k+1)
}
home();
})();
