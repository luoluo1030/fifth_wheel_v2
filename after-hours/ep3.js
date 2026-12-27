(() => {
'use strict';
// Each cut has a title, an in-world cue, three feeds, two buses and the desired mix.
// Switcher codes: camera, main bus, return bus, optional spot FX marker (0 = none).
const S=(name,line,cast,prop,empty,mic,aux,code,fx='鈴響')=>({name,line,cast,prop,empty,mic,aux,code,fx});
const shows=[
 {title:'試音，聽得到嗎',room:'booth',who:'諾琳',note:'諾琳把麥克風上的小星星轉向了我。原來試音時，她也在等一句回話。',shots:[
 S('第一聲嗨','我要跟大家打招呼，先拍到我的臉。按下方的小畫面切到全景，再開始試播。','n','星麥','窗外','問候','數拍','A100'),
 S('星形麥','看見我新貼的星星了嗎？把麥克風推近一點，只拍它。','n','星麥','窗外','介紹','倒數','B100'),
 S('雨夜窗','雨下大了。借觀眾幾秒，看看主播身後沒人的窗景。','n','星麥','窗外','雨聲','翻稿','C100'),
 S('揮手','雨窗留給發呆的人。切回來，讓我對著鏡頭揮揮手。','n','星麥','窗外','晚安','耳語','A100')
 ],edit:'我要寄一段問候給還沒進場的人。從沒人的窗景開始，放大星星，再接我第一次說嗨。',order:'321'},
 {title:'兩支麥克風',room:'arcade',who:'珞珞',note:'兩支麥克風分開了。卡匣背面的紅紙套很舊，偏偏只摺了半面。',shots:[
 S('開箱','拍我拆封的全景。觀眾要聽包裝紙的聲音，別讓耳機裡的倒數跑出去。','l','卡匣','街機','拆封','倒數','A100'),
 S('紅紙套','只看卡匣，配上那段舊的開機聲。我甩掉的膠帶黏在麥克風上了！','l','卡匣','街機','撕膠帶','開機','B010'),
 S('握手把','我跟諾琳的臉都要有。她在我旁邊，第二支手把的音效藏在另一條線。兩個聲音都要送。','ln','手把','街機','兩人笑','接通','A110'),
 S('跳電','先黑掉兩路聲音！留一個沒人的街機空鏡，我把插頭壓回去。','l','手把','街機','咳嗽','電流','C000'),
 S('重開','給我一個手把按鍵的特寫。這次只讓觀眾聽到咔噠那聲。','l','手把','街機','咔噠','對講','B100')
 ],edit:'從紅紙套的近照起頭，中間接上兩個人的笑聲，最後只剩一聲咔噠。',order:'235'},
 {title:'只拍我的手',room:'post',who:'諾琳',note:'回條上那句「可以只拍我的手嗎」被剪進去了。人留在鏡頭外，心意留在畫面裡。',shots:[
 S('進門','有人剛剛進門。不拍訪客也不拍手裡的信，只聽推門的聲音。','v','回條','信箱','推門','姓名','C100'),
 S('翻面','這位朋友願意借我們拍手和信的背面。留下紙聲，名字要剪掉。','v','回條','信箱','姓名','翻紙','B010'),
 S('署名','糟糕！信翻到有署名的正面了。連畫面一起避開，只播我在內線補錄的旁白。','v','署名','信箱','私語','旁白','C010'),
 S('先收好','訪客走開了，拍我把信收進口袋的全景。別漏掉後面珞珞說的「謝謝」。','n','署名','信箱','諾琳','謝謝','A110'),
 S('空椅','把鏡頭留給空椅子。朋友在旁邊告訴我真名……嗯，讓這段完全安靜。','nv','署名','空椅','悄悄話','真名','C000'),
 S('拉椅','朋友又回來了，特寫那隻拉椅子的手。只讓觀眾聽見椅腳的聲音。','v','手心','空椅','椅腳','問路','B100')
 ],edit:'片尾想用門聲開頭，剪進沒有名字的信。等到畫面和聲音都靜了，才拉出椅子。',order:'1256'},
 {title:'雙人過橋',room:'arcade',who:'大梅',note:'少掉的兩秒補上了。大梅說，過橋那一刻，她第一次在遊戲裡看清珞珞的背影。',shots:[
 S('集合','一起拍我和珞珞，只送我們的對話。第三秒把預備鈴放進去，像在溪邊集合那樣。','dl','手把','街機','對話','試音','A103'),
 S('起步','先看手把，聽按鍵和遊戲兩路。集合鈴早兩秒就該是起步鈴了！','l','手把','街機','按鍵','遊戲','B111'),
 S('踩板','別拍玩家，我想看看遊戲機的全貌。只播機器裡的風聲。踩板音接在起步鈴後兩秒。','d','手把','街機','數拍','風聲','C013','木板'),
 S('斷橋','只留下我的臉和那聲「啊」。把踩板音和笑場都關掉，拜託。','d','手把','街機','驚呼','笑場','A100','木板'),
 S('補兩秒','重錄手把的近景，這回兩路都要。木板聲比剛才的第三秒再晚兩秒！','dl','手把','街機','按鍵','風聲','B115','木板'),
 S('登臺','兩人的表情加上過關音，先別讓大家聽見我在哭。最後一秒敲響登臺鈴。','dl','卡匣','街機','抽鼻子','過關','A017')
 ],edit:'這回想剪一段失敗到成功的紀錄。先掉下去，再回到只有機器的那一鏡。兩次手把只要後一次，終點一定要留。',order:'4356'},
 {title:'畫裡的座位',room:'atelier',who:'CC',note:'CC 把訪客藏在畫外。她畫了一張椅子，又擦掉旁邊那扇太高的窗。',shots:[
 S('速寫','我在畫誰先保密。只拍鉛筆下的草稿，留下筆尖的聲音。第四秒加上翻頁。','cv','草稿','畫室','筆尖','本名','B104','翻頁'),
 S('反光','紙上壓了玻璃，會反出朋友的臉。切回沒有人的畫室，只收諾琳的介紹，別加效果。','cv','倒影','畫室','笑聲','介紹','C010','翻頁'),
 S('揭幕','朋友退到簾後了。拍我站著揭幕的全景，留住笑聲和掌聲。拉簾聲比第一次翻頁晚一秒。','c','草稿','畫室','笑聲','掌聲','A115','拉簾'),
 S('窗框','牆上的玻璃有倒影了。只有近拍看得清窗戶，配上講解，翻頁時間和速寫那一鏡相同。','cv','窗框','倒影','有人喊','講解','B014','翻頁'),
 S('空白','把那張沒人的椅子放在畫面中央，我想留一個完全沒有聲音的跨頁。','c','窗框','空椅','擦拭','對講','C000','翻頁'),
 S('橡皮擦','我把窗戶擦掉了。拍草稿，只送橡皮擦的聲音。這次別翻頁，我想多看一眼。','c','草稿','畫室','擦拭','對講','B100','翻頁')
 ],edit:'我想把空白那一頁放在最後，緊接在擦掉窗戶之後。前兩格放同一秒翻頁的鏡頭，先看草稿，再看窗框。',order:'1465'},
 {title:'靜音的安可',room:'records',who:'諾琳',note:'四個人把唱機抬上臺。唱針還沒落下去，耳機裡卻多了一點不在節拍上的聲音。',shots:[
 S('收音頭','右邊的訊號線剛修好。讓我看見星星，只聽右路試音。把短鈴排在七格正中央。','n','星麥','唱片架','雜訊','試音','B014'),
 S('銅喇叭','大梅說要把唱機的大喇叭拍滿整格。兩路都靜音，只留一聲比短鈴早兩秒的針響。','d','唱機','唱片架','搬運','通話','B002','針響'),
 S('第一棒','拍珞珞，留住她和大梅的一問一答。先別落針，我怕嚇到人。','l','卡匣','唱片架','珞珞','大梅','A110','針響'),
 S('換手','把舞臺讓給大梅，只有她的聲音能出來。這次的針響和銅喇叭前後對稱，沿著第四格對折。','d','唱機','唱片架','大梅','拍手','A106','針響'),
 S('換片','CC 換片時想躲鏡頭。唱機會反光，連手也別拍。只送唱片的沙沙聲，別補音效。','c','倒影','唱片架','CC','沙沙聲','C010','針響'),
 S('窗邊','CC 說可以拍她了。只播她的解說。翻頁音放在換手那聲針響的前一秒。','c','窗框','唱片架','對講','解說','A015','翻頁'),
 S('就位','四個人都要在畫面裡，收下兩路笑聲。第三秒跟第七秒的正中間打鈴。','nldc','手把','空椅','近笑','遠笑','A115')
 ],edit:'把有加效果的五鏡，依效果從最早排到最晚。同秒時，讓翻頁聲先響。',order:'21674'},
 {title:'掌聲裡的敲門聲',room:'radio',who:'諾琳',note:'送出第七下掌聲，留下了門外的三聲敲門。那盞監聽燈，和「明天」卡匣裡的一模一樣。',shots:[
 S('開場鈴','開場拍四人的全景，留兩路問候。短鈴要等三秒完整過去，再放進下一格。','nldc','唱機','空椅','臺前','臺後','A114'),
 S('退一步','有位觀眾不想入鏡，信上也有本名。留空椅和我說的「沒問題」。第二秒輕輕拉簾。','nv','署名','空椅','真名','沒問題','C012','拉簾'),
 S('借手','對方只答應露手，拍遞回條的近景。紙聲留下，聊天先收起來。不用加效果。','v','回條','空椅','翻紙','聊天','B100','拉簾'),
 S('掌心','拍拉椅的那隻手。椅腳太吵，內線也私密。用開場鈴和拉簾之間的那一格，放一聲木板響。','v','手心','空椅','椅腳','問話','B003','木板'),
 S('落針','唱機特寫，兩路都要。離整段結束還剩一個完整格子的那一秒，放下唱針。','d','唱機','唱片架','慢轉','計拍','B116','針響'),
 S('謝幕','錄下四個人鞠躬的樣子。只留我說的道謝，把掌聲和全部效果先收起來。','nldc','星麥','空椅','掌聲','謝謝','A010'),
 S('第七下','鏡頭交給那張空椅子。臺上的掌聲送出去，門外的聲音留在耳機裡。別添任何效果。','nv','署名','空椅','掌聲','門外','C100')
 ],edit:'給今晚晚到的朋友。先挑兩路都有送出的畫面，照播出順序排好，中間插進只有木板聲的拉椅特寫。接著是鞠躬，最後留給觀眾鼓掌。',order:'14567'}
];
const letters='ABC';
const castName={l:'珞珞',d:'大梅',c:'CC',n:'諾琳',v:'訪客'};
const castArt={l:'luoluo',d:'damei',c:'cc',n:'noreen',v:'smile'};
const soundtrack={鈴響:'bell',翻頁:'fold',針響:'record',木板:'step',拉簾:'switch'};
const busNames=['臺上','內線'];
const pad=n=>String(n).padStart(2,'0');
const framename=(s,i)=>i===0?(s.cast.length>2?'四人':s.cast.split('').map(c=>castName[c]).join('・')):i===1?s.prop:s.empty;
const make=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');

// The detailed feed uses one of the hand-drawn cut-outs on the booth's presentation table.
function object(prop){
 const star='<path fill="#ffe582" stroke="#9a5038" stroke-width="2" d="M0 -12 4 -4 13 -3 6 3 8 12 0 8 -8 12 -6 3 -13 -3 -4 -4Z"/>';
 const glint=(x,y,a=1)=>'<g transform="translate('+x+' '+y+') scale('+a+')">'+star+'</g>';
 const hand='<path fill="#f8c993" d="M0 77V54L28 37H45L53 43 55 48 43 47 40 53H55L71 46 77 48 76 53 55 68 32 70 20 80Z"/><path fill="#b65c3e" stroke="none" d="M30 67H52L75 50 75 53 54 68Z"/><path fill="#c79351" d="M0 56L17 43 35 73 26 80H0Z"/>';
 const paper='<path fill="#f9d999" d="M17 15H87V63H17Z"/><path fill="#fff0c4" stroke="#ca965c" stroke-width="1" d="M22 19H83V58H22Z"/>';
 let content='';
 if(prop==='星麥'){
  content='<path fill="#dca64c" d="M45 61H55V77H72V82H28V77H45Z"/><path fill="#edc36f" d="M24 31H30V44Q30 58 50 58Q70 58 70 44V31H76V46Q74 64 50 64Q26 64 24 46Z"/><rect x="32" y="5" width="36" height="49" rx="16" fill="#aa583c"/><rect x="32" y="5" width="36" height="45" rx="16" fill="#ffd582"/><path stroke-width="3" d="M34 16H43M57 16H66M32 24H43M57 24H68M32 32H43M57 32H68M34 40H42M58 40H66"/><circle cx="50" cy="42" r="14" fill="#87383a"/>'+glint(50,42,.9);
 }else if(prop==='手把'){
  content='<path fill="#823942" d="M3 39 11 18H89L97 39 95 69H81L68 51H32L19 69H5Z"/><path fill="#e7c990" d="M3 34 12 15H88L97 34 95 64H81L68 46H32L19 64H5Z"/><path fill="#324355" d="M18 23H26V31H34V39H26V47H18V39H10V31H18Z"/><circle cx="73" cy="37" r="6" fill="#c85b3c"/><circle cx="85" cy="28" r="6" fill="#77d4b8"/><path d="M38 38H47 M53 38H62"/>'+glint(50,25,.57);
 }else if(prop==='卡匣'){
  content='<path fill="#8e4933" d="M16 9H81V16H85V68H15V14Z"/><path fill="#315773" d="M12 12H76V19H80V71H12Z"/><path fill="#141f36" d="M22 54H70V71H22Z"/><path stroke-width="2" stroke="#e5b66a" d="M27 60V69M33 60V69M39 60V69M45 60V69M51 60V69M57 60V69M63 60V69"/><path fill="#d15942" d="M15 15H70V50H15Z"/><path fill="#ffe68d" stroke="none" d="M23 40L36 29 45 37 57 23 66 42H23Z"/>'+glint(31,24,.65);
 }else if(prop==='回條'||prop==='署名'){
  content='<g transform="rotate(-11 50 40) translate(7 -2)">'+paper+'<path stroke="#b77f55" stroke-width="2" d="M32 40H73 M32 47H58"/>'+glint(50,29,.62)+(prop==='署名'?'<path fill="none" stroke="#a04348" d="M37 38L52 25 61 49 65 26 72 39"/>':'')+'</g>'+hand;
 }else if(prop==='手心'){
  content='<path fill="#9f5234" d="M52 30H84V77H74V49H64V80H52Z"/><path fill="#e7a95b" d="M35 27H90V42H35Z"/>'+hand+'<path fill="#f8c993" d="M23 46L35 25H59L61 37 54 39 51 35H44L43 42 35 48" />';
 }else if(prop==='唱機'){
  content='<path fill="#93503a" d="M12 54H90V72H12Z"/><path fill="#efab51" d="M9 51H94V57H9Z"/><ellipse cx="53" cy="48" rx="33" ry="5" fill="#24213d"/><ellipse cx="53" cy="47" rx="9" ry="2" fill="#dd8367"/><path fill="none" stroke="#dfa04f" stroke-width="6" d="M25 50V32Q25 26 42 31"/><path fill="#fcc965" d="M33 30L54 19 68 5 83 37 52 36 33 35Z"/><ellipse fill="#b85832" stroke="#ffdf7d" transform="rotate(-29 73 21)" cx="73" cy="21" rx="14" ry="20"/><ellipse fill="#5f2e37" stroke="none" transform="rotate(-29 71 22)" cx="71" cy="22" rx="6" ry="10"/>'+glint(52,64,.48);
 }else if(prop==='空椅'){
  content='<path fill="#a75839" d="M27 20H35V73H27ZM67 20H75V73H67ZM35 52H43V70H35ZM60 52H68V70H60Z"/><rect x="24" y="6" width="54" height="32" rx="12" fill="#c48c46"/><rect x="30" y="11" width="42" height="22" rx="10" fill="#377273"/><path fill="#ae743e" d="M21 44H81V55H21Z"/><path fill="#67ae91" d="M27 39H75L81 46H21Z"/>'+glint(51,22,.55);
 }else if(prop==='倒影'){
  content='<ellipse cx="50" cy="40" rx="34" ry="37" fill="#e7b95e"/><ellipse cx="50" cy="40" rx="30" ry="33" fill="#56688d"/><circle fill="#27223c" cx="50" cy="36" r="13"/><path fill="#27223c" d="M31 60Q50 38 69 60Q51 80 31 60Z"/><path stroke="#ecfaf9" stroke-width="3" d="M23 46L52 13 M26 53L54 20 M65 53L72 45"/>';
 }else{
  content=paper+'<path fill="#758cb2" stroke="#955f46" d="M38 54V37Q38 19 52 19Q66 19 66 37V54Z"/><path stroke="#955f46" stroke-width="2" d="M52 20V54 M38 38H66"/>'+glint(60,31,.55)+'<path fill="#e8ae42" d="M57 59L91 20 97 26 64 65 53 69Z"/>';
 }
 return '<svg class="st-prop" viewBox="0 0 100 80" aria-hidden="true"><g stroke="#371e29" stroke-width="2.6" stroke-linejoin="round">'+content+'</g></svg>';
}
function lens(show,s,camera){
 const bg=camera===2&&s.empty==='窗外'?'platform':show.room;
 let art='';
 if(camera===0)art=make(s.cast.length,i=>{
  const k=s.cast[i],x=50+(i-(s.cast.length-1)/2)*[0,0,26,23,20][s.cast.length];
  const h=(k==='d'?0.93:1)*[0,146,136,116,110][s.cast.length];
  return '<img class="st-talent" draggable="false" alt="" src="art/'+castArt[k]+'.webp" style="left:'+x+'%;height:'+h+'%;animation-delay:-'+(i*.52)+'s;'+(k==='v'?'filter:brightness(.12) blur(2px)':'')+'">';
 });
 else if(camera===1||s.empty==='空椅'||s.empty==='倒影')art=object(camera===1?s.prop:s.empty);
 return '<div class="st-feed st-cam'+camera+'" style="--room:url(art/'+bg+'.webp)"><div class="st-set"></div>'+art+'<i class="st-fog"></i></div>';
}
const one=(i,t)=>'<button type="button" data-k="'+i+'">'+t+'</button>';
const playerLabel=(s)=>[framename(s,letters.indexOf(s.code[0])),...['mic','aux'].filter((_,i)=>s.code[1+i]==='1').map(key=>s[key])].join(' · ');
const warn=(s,v)=>v[0]!==s.code[0]?'取景有誤。請再看一次要拍的對象。':
 v[1]!==s.code[1]?'臺上這路的「'+s.mic+'」'+(s.code[1]==='1'?'還沒送出。':'被播出去了。'):
 v[2]!==s.code[2]?'內線的「'+s.aux+'」'+(s.code[2]==='1'?'聽不見。':'漏進直播了。'):
 v[3]!==s.code[3]?(s.code[3]==='0'?'這一鏡多了一聲'+s.fx+'。':'「'+s.fx+'」的時機不對，請再對一次拍點。'):'';
const hintFor=s=>s.code[0]+' 機 · 臺上'+(s.code[1]==='1'?'開':'關')+' · 內線'+(s.code[2]==='1'?'開':'關')+' · '+(s.code[3]==='0'?'不加音效':s.fx+'第 '+s.code[3]+' 秒');
function mount(root,id,api,show=shows[id]){
 const shots=show.shots,max=shots.length,back=api.saved||{};
 const desk=document.createElement('div');desk.className='ep3';root.replaceChildren(desk);
 const $=s=>desk.querySelector(s),all=s=>desk.querySelectorAll(s);
 const sound=api.sound;
 let j=Number.isInteger(back.j)?Math.max(0,Math.min(max,back.j)):0;
 let mix=/^[ABC][01][01][0-7]$/.test(back.mix)?back.mix:(j?shots[j-1].code.slice(0,3)+'0':'C100');
 let picks=Array.isArray(back.picks)?back.picks.filter(i=>i>=1&&i<=max):[];
 let mode='ready',hint=false,seconds=0,camera=0,status='',type='',tick=0,animation,live=true,last=performance.now();
 let successDelay=0,finished=false,pending=-1,playedMark=0;
 function save(){api.save({j,mix,picks})}
 function clock(){return '20:'+pad(id*5+Math.floor(j*7/60))+':'+pad((j*7+Math.floor(seconds))%60)}
 const bar=(label=show.bonus?'加映'+(show.bonus===1?'上':'下'):'導播室')=>'<div class="st-rail"><span class="st-tag">'+label+'</span><span class="st-clock">'+clock()+'</span><span class="st-roll">'+(j<max?'第 '+(j+1)+' 鏡':'已錄完')+' / '+max+'</span><div class="st-stage">'+make(max,i=>'<b class="'+(i<j?'done':i===j?'now':'')+'"></b>')+'</div></div>';
 const transport=()=>'<div class="st-transport">'+one('play','開始試播')+one('take','立即送出')+one('help','提示')+'</div>';
 function information(text='',kind=''){
  status=text;type=kind;
  const msg=$('.st-msg');
  if(!msg)return;
  msg.className='st-msg '+kind;msg.textContent=hint?(j<max?hintFor(shots[j]):'下一格用第 '+show.order[correctLength()]+' 鏡。'):text;
 }
 function correctLength(){let count=0;while(count<picks.length&&String(picks[count])===show.order[count])count++;return count}
 function refreshHint(){
  const b=$('[data-k=help]');if(b){b.textContent=hint?'收起':'提示';b.setAttribute('aria-pressed',hint)}
  information(status,type)
 }
 function meter(){return '<span class="st-meter" aria-hidden="true">'+make(11,i=>'<i style="--i:'+i+'"></i>')+'</span>'}
 function tutorial(){
  if(show.bonus){
    if(!j)return show.bonus===1?'每場八鏡，剪兩個版本。今晚用兩場加映，把一首點播送到天亮。':'上場兩版都交好了。趁第一班車開走前，再幫珞珞和諾琳剪一場。';
    return '前鏡拍點　'+shots.slice(0,j).map(x=>x.name+' '+(x.code[3]==='0'?'無':x.code[3])).join(' ／ ');
  }
  if(id===0)return '切換機位。試播每七秒自動送出一鏡，可暫停，也能直接送出。';
  if(id<3)return '點機位選畫面，分別開關兩路聲音。綠燈會送出，暗燈只在耳機裡。';
  return '在七格中預排一次音效。再按同格可取消。聲音開關會延續到下一鏡。';
 }
 function main(){
  if(j>=max){edit();return}
  mode='ready';seconds=0;tick=0;playedMark=0;hint=false;camera=letters.indexOf(mix[0]);
  const s=shots[j];
  desk.innerHTML=bar()+'<div class="st-station"><div class="st-cues"><div class="st-scope"><span>'+(show.bonus?show.title:show.who+' 的耳語')+'</span><b>'+s.name+'</b></div><p>'+s.line+'</p></div>'+
   '<div class="st-monitor"><div class="st-screen"><div class="st-current">'+lens(show,s,camera)+'</div><span class="st-light"></span><span class="st-badge"></span><div class="st-guide"></div><span class="st-label"></span><span class="st-count">7.0</span><div class="st-feedback"></div></div>'+
   '<div class="st-cable"><span></span></div></div>'+
   '<div class="st-bank">'+make(3,i=>one(letters[i],'<span class="st-clip">'+lens(show,s,i)+'</span><span class="st-desc"><b>'+letters[i]+'</b> '+framename(s,i)+'</span>'))+'</div>'+
   '<div class="st-mixer">'+(id?'<div class="st-rowlabel"><b>聲音</b>　亮燈送出 ／ 暗燈監聽</div><div class="st-bus">'+make(2,i=>one('bus'+i,'<span>'+busNames[i]+'・'+(i?s.aux:s.mic)+'</span><b></b>'+meter()))+'</div>':'<div class="st-auto"><b>自動收音</b>　臺上・'+s.mic+'　'+meter()+'</div>')+
    (id>=3?'<div class="st-rowlabel"><b>'+s.fx+'</b>　選第幾秒播放</div><div class="st-punch">'+make(7,i=>one('time'+(i+1),i+1))+'</div>':'')+
    '</div><div class="st-guidebox"><div class="st-msg" role="status"></div>'+transport()+'</div></div>';
  information(tutorial());update();
 }
 function update(){
  if(j>=max)return;
  const s=shots[j];const cam=letters.indexOf(mix[0]);
  if(camera!==cam){camera=cam;$('.st-current').innerHTML=lens(show,s,cam)}
  desk.dataset.mode=mode;
  $('.st-badge').textContent='CAM '+mix[0];
  $('.st-light').textContent=({ready:'預備',run:'直播延遲',pause:'暫停',stop:'重錄',ok:'已送出'})[mode]||'';
  $('.st-label').textContent=framename(s,camera);
  $('.st-feedback').textContent=mode==='ok'?'收錄成功':mode==='stop'?'退回這一鏡':'';
  all('.st-bank button').forEach((b,i)=>{b.setAttribute('aria-pressed',cam===i)});
  all('.st-bus button').forEach((b,i)=>{const state=mix[1+i]==='1';b.setAttribute('aria-pressed',state);b.querySelector('b').textContent=state?'送出':'監聽'});
  all('.st-punch button').forEach((b,i)=>b.setAttribute('aria-pressed',i+1===+mix[3]));
  $('[data-k=play]').textContent=({ready:'開始試播',run:'暫停排程',pause:'繼續試播',stop:'重錄七秒',ok:'已送出'})[mode];
  all('.st-station button').forEach(b=>b.disabled=mode==='ok');
  updateClock()
 }
 function updateClock(){
  $('.st-clock').textContent=clock();
  $('.st-count').textContent=Math.max(0,7-seconds).toFixed(1)+' s';
  $('.st-cable span').style.transform='scaleX('+Math.max(0,1-seconds/7)+')';
  all('.st-punch button').forEach((b,i)=>b.classList.toggle('st-now',mode==='run'&&Math.floor(seconds)===i));
 }
 function change(k){
  let val=mix;
  if(k.length===1&&letters.includes(k))val=k+mix.slice(1);
  else if(k.startsWith('bus')&&id){
    const n=Number(k.at(-1))+1;val=mix.slice(0,n)+(mix[n]==='1'?0:1)+mix.slice(n+1)
  }else if(k.startsWith('time')&&id>=3){
    const n=k.at(-1);val=mix.slice(0,3)+(mix[3]===n?'0':n)
  }else return;
  mix=val;sound(mode!=='run'&&k.startsWith('time')&&mix[3]!=='0'?soundtrack[shots[j].fx]:'switch');save();update()
 }
 function take(){
  const s=shots[j];let problem=warn(s,mix);
  if(problem){
    mode='stop';seconds=0;playedMark=0;hint=false;
    information(problem+' 調整後可直接送出。','st-err');refreshHint();sound('no');update();return;
  }
  mode='ok';hint=false;seconds=7;
  information('這一鏡收好了。','st-green');sound(id>=3&&mix[3]!=='0'&&playedMark!==Number(mix[3])?soundtrack[s.fx]:'record');update();
  // A cut is committed before the next camera bank loads.
  api.save({j:j+1,mix:mix.slice(0,3)+'0',picks:[]});
  successDelay=.85;
 }
 function play(){
  if(mode==='run'){mode='pause';information('已停在這一鏡。排好機位和聲音，繼續倒數或直接送出。')}
  else{mode='run';last=performance.now();sound('click');information(show.bonus?tutorial():'七秒到就會送出。可暫停排程，失手只需重錄這一鏡。')}
  update()
 }

 let auto=false;
 function edit(){
  mode='edit';desk.dataset.mode=mode;hint=false;
  desk.innerHTML=bar(show.bonus?'加映'+(show.bonus===1?'上':'下'):'剪輯台')+
   '<div class="st-editor"><div class="st-cues"><div class="st-scope"><span>'+(show.bonus?show.title:show.who+' 的便箋')+'</span><b>'+(show.cut||'片尾短版')+'</b></div><p>'+show.edit+'</p></div>'+
   '<div class="st-film">'+make(max,i=>{
     const s=shots[i],camera=letters.indexOf(s.code[0]);
     return one('clip'+(i+1),'<span class="st-clip">'+lens(show,s,camera)+'<b class="st-num">'+(i+1)+'</b><em></em></span><strong>'+s.name+'</strong><small>'+(show.bonus?s.code[0]+' 機 · ':'')+playerLabel(s)+'</small>'+(show.bonus?'<small>'+({ '00':'兩路皆關','01':'只送內線','10':'只送臺上','11':'兩路皆送' })[s.code.slice(1,3)]+'</small>':'')+(id>=3?'<small class="st-fxlabel">'+(s.code[3]==='0'?'無效果':s.fx+' ／ 第 '+s.code[3]+' 秒')+'</small>':''))
    })+'</div>'+
   '<div class="st-strip"></div><div class="st-msg" role="status"></div><div class="st-transport">'+one('undo','退一鏡')+one('splice','放映短版')+one('help','提示')+'</div></div>';
   mark();information('照便箋順序點選 '+show.order.length+' 個鏡頭。再點一次就可以抽出。');
   if(desk.getBoundingClientRect?.().top<-80)desk.scrollIntoView({block:'center'})
 }
 function mark(){
  $('.st-strip').innerHTML=make(show.order.length,i=>one('slot'+i,picks[i]?('<span>'+picks[i]+'</span> '+shots[picks[i]-1].name):'第 '+(i+1)+' 格'));
  all('.st-strip button').forEach((b,i)=>b.disabled=picks[i]==null);
  all('.st-film button').forEach((b,i)=>{
    const order=picks.indexOf(i+1);
    b.setAttribute('aria-pressed',order!==-1);
    b.querySelector('em').textContent=order>=0?'第 '+(order+1)+' 格':'';
  });
  $('[data-k=undo]').disabled=!picks.length;
 }
 function editClick(k){
  if(k==='splice'){
   if(picks.join('')!==show.order){
    hint=false;
    if(picks.length<show.order.length)information('還少 '+(show.order.length-picks.length)+' 格。','st-err');
    else information('第 '+(correctLength()+1)+' 格和便箋不合。抽掉那格，從後面往前修。','st-err');
    sound('no');refreshHint();return
   }
   montage();return
  }
  if(k==='undo')picks.pop();
  else if(k.startsWith('slot'))picks.splice(+k.slice(4),1);
  else if(k.startsWith('clip')){
    const n=+k.slice(4),i=picks.indexOf(n);
    if(i!==-1)picks.splice(i,1);
    else if(picks.length<show.order.length)picks.push(n);
    else {hint=false;information('已經剪滿了。請先點一下想取出的畫面。','st-err');refreshHint();return}
  }else return;
  hint=false;sound('click');save();mark();information(picks.length===show.order.length?'影格已滿。試試看放映短版吧。':'還需要 '+(show.order.length-picks.length)+' 個鏡頭。');refreshHint();
 }
 function montage(){
  mode='montage';seconds=0;last=performance.now();pending=-1;
  desk.dataset.mode=mode;
  desk.innerHTML=bar('放映中')+'<div class="st-movie"><div class="st-screen"><div class="st-current"></div><span class="st-light">播出中</span><span class="st-badge"></span><div class="st-guide"></div><span class="st-label"></span></div><div class="st-applause" aria-live="polite"></div><div class="st-dots"></div></div>';
  movie()
 }
 function end(){
  if(finished)return;
  finished=true;mode='end';api.win(show.note)
 }
 function movie(){
  const first=Math.floor(seconds/1.18),finale=first>=picks.length;
  if(finale&&id!==6){end();return}
  const i=finale?picks.length+Math.floor((seconds-picks.length*1.18)/.56):first;
  if(i===pending)return;
  pending=i;
  if(!finale){
    const item=shots[picks[i]-1];$('.st-current').innerHTML=lens(show,item,letters.indexOf(item.code[0]));
    $('.st-badge').textContent='CAM '+item.code[0];
    $('.st-label').textContent=item.name;
    $('.st-applause').textContent=playerLabel(item);
    $('.st-dots').innerHTML=make(picks.length,n=>'<i class="'+(n<=i?'past':'')+'"></i>');
    sound(item.code[3]==='0'?'switch':soundtrack[item.fx])
  }else{
    const n=i-picks.length;
    if(n>=11){end();return}
    const isKnock=n>=7;
    $('.st-badge').textContent=isKnock?'監聽':'播出';
    $('.st-applause').textContent=n===10?'諾琳　「聽見了嗎？門外有人。」':(isKnock?'內線　敲門聲 × '+(n-6):'臺上　掌聲 × '+(n+1));
    if(n<10){
      $('.st-dots').innerHTML=make(isKnock?3:7,t=>'<i class="'+(t<=(isKnock?n-7:n)?(isKnock?'knock':'past'):'')+'"></i>');
      const x=$('.st-screen');x.classList.remove('st-flash','st-thump');void x.offsetWidth;x.classList.add(isKnock?'st-flash':'st-thump');
      sound(isKnock?'knock':'clap')
    }
  }
 }
 function act(k){
  if(!live||api.paused()||!api.active()||['ok','montage','end'].includes(mode))return;
  if(k==='help'){
   if(j>=max&&correctLength()===show.order.length){hint=false;information('順序吻合了，請按放映短版。');refreshHint();return}
   hint=!hint;sound('click');refreshHint();return
  }
  if(j>=max){editClick(k);return}
  if(k==='play'){play();return}
  if(k==='take'){auto=mode==='run';take();return}
  change(k)
 }
 function tap(e){
   const target=e.target.closest('button[data-k]');if(!target||target.disabled)return;
   const k=target.dataset.k,was=mode;act(k);
   if((was==='edit'&&mode==='montage'||mode==='stop'&&was!=='stop')&&desk.getBoundingClientRect?.().top<-125)desk.scrollIntoView({block:'center'});
 }
 function key(e){
  if(!live||!api.active()||api.paused()||e.altKey||e.shiftKey||e.metaKey||e.ctrlKey||e.repeat||e.target.closest?.('input,textarea,select,[contenteditable=true]'))return;
  if((e.code==='Space'||e.code==='Enter')&&e.target.closest?.('button'))return;
  const k=e.key.toLowerCase();
  let cmd=j>=max?({enter:'splice',backspace:'undo',h:'help'})[k]:({a:'A',b:'B',c:'C',d:'bus0',f:'bus1',' ':'play',enter:'take',h:'help'})[k];
  if((j>=max?/^[1-8]$/:/^[1-7]$/).test(k))cmd=j>=max?(Number(k)<=max?'clip'+k:''):'time'+k;
  if(cmd){e.preventDefault();act(cmd)}
 }
 function frame(now){
  if(!live||finished||!api.active())return;
  const dt=Math.max(0,Math.min(.20,(now-last)/1000));last=now;
  if(!api.paused()){
    if(mode==='run'){
      seconds+=dt;
      const mark=Number(mix[3]);
      if(mark>0&&playedMark!==mark&&seconds>=mark-.5){
        playedMark=mark;sound(soundtrack[shots[j].fx]);
      }
      if(seconds>=7){auto=true;take()}
      else if(Math.floor(seconds*20)!==tick){tick=Math.floor(seconds*20);updateClock()}
    }else if(mode==='ok'){
       successDelay-=dt;
       if(successDelay<=0){j++;mix=mix.slice(0,3)+'0';main();if(j<max&&auto)play()}
    }else if(mode==='montage'){seconds+=dt;movie()}
  }
  if(!finished&&live)animation=requestAnimationFrame(frame)
 }
 desk.addEventListener('click',tap);
 document.addEventListener('keydown',key);main();animation=requestAnimationFrame(frame);
 return ()=>{live=false;cancelAnimationFrame(animation);desk.removeEventListener('click',tap);document.removeEventListener('keydown',key)}
}
// Archive-room commissions. Each reel has two separate delivery briefs.
const overnights=[
 {title:'沒有名字的點播',room:'booth',who:'諾琳',note:'沒有名字的點播，寄到了。',shots:[
 S('晚風','有人塞了一張紙條，別讓臉或筆跡入鏡。只留晚風，等滿一秒就在下一格把簾子拉開。','v','署名','窗外','晚風','本名','C102','拉簾'),
 S('鉛筆字','只拍紙條背面的星星。對方想用我的口白代讀，真聲要藏好。翻頁和開簾兩個拍點加起來剛好是七。','v','回條','窗外','原聲','代讀','B015','翻頁'),
 S('找唱片','畫面給找唱片的兩個人，記得讓大家聽到一問一答。提示鈴和拉簾聲分別落在七格的倒數第二格、第二格。','nl','唱機','窗外','提問','回答','A116'),
 S('藏起來','訪客移到玻璃後面了。只有椅子拍不到倒影，管線的聲音也不能播。給我一片完整的寂靜。','v','倒影','空椅','對講','腳步','C000','拉簾'),
 S('唱針','特寫銅喇叭，訪客想聽的那段舊雨聲是從耳機接回來的，別讓今天的雨混進來。針響放在第四格之前的那一格。','n','唱機','窗外','今夜雨','舊雨','B013','針響'),
 S('合傘','拍珞珞和我合起傘的全景。傘骨收起和水珠滴落都要聽見。木板聲在唱針和翻頁的兩格正中間。','nl','星麥','窗外','傘骨','水滴','A114','木板'),
 S('讓路','有人準備離開。避開人和門牌上的字，只留腳步聲。第一步踩下去就拉簾，從第一格開始。','nv','署名','空椅','腳步','道別','C101','拉簾'),
 S('星光','謝幕前給星形麥克風一個特寫。兩路聲音都留給我們自己，等最後一格才打鈴。','n','星麥','窗外','嘆氣','謝謝','B007')
 ],jobs:[
 ['寄給訪客','先找出所有音效落在奇數秒的鏡頭，依拍點由早到晚排好。把這組最後一鏡移到最前，再用唯一沒加音效的畫面收尾。','87524'],
 ['館內存檔','這次先放只送內線的鏡頭，再放兩路都送出的鏡頭。各組都從音效較晚的排回較早的。用聽不見鈴聲的無聲空椅收尾。','25364']
 ]},
 {title:'換你說晚安',room:'dawn',who:'珞珞',note:'換你說晚安，天已經亮了。',shots:[
 S('趕末班','給回條背面的星星一個近照。剪掉列車的轟隆聲，聲音只留諾琳的旁白。讓翻頁聲響過後剛好還剩一秒。','n','回條','月台','列車','旁白','B016','翻頁'),
 S('試晚安','拍我跟諾琳第一次一起說晚安。兩人說完都笑了，兩個聲音都得留。這回別加任何音效。','ln','回條','月台','珞珞','諾琳','A110'),
 S('收音筒','只看唱機，今天的車聲和兩個人偷笑的聲音都不用。針響跟第一鏡的翻頁沿著第四格對折。','ln','唱機','月台','偷笑','列車','B002','針響'),
 S('送行','空鏡留給月台。別帶走我的名字，讓車輪一路響到最後。收尾一格讓車鈴蓋過去。','lv','署名','月台','車輪','姓名','C107'),
 S('歸還','拍交回那張零號票的手。不要人聲，只有翻動紙張的沙沙聲。比第一鏡的效果早一步換頁。','v','手心','月台','詢問','紙聲','B015','翻頁'),
 S('回線','透過玻璃會看見人，還好有個沒人的座位。把對講聲留在耳機裡，送出清晨第一聲鳥叫。窗簾要在第一秒打開。','v','倒影','空椅','對講','鳥鳴','C011','拉簾'),
 S('對調','再拍兩個人，這一次換我先說晚安，她要答我早安。木板聲和歸還票那一鏡的翻頁聲加起來八秒。','ln','星麥','月台','晚安','早安','A113','木板'),
 S('下一班','最後只拍沒有人的月台，留下車輪聲，別收進我們的呵欠。鈴響剛好排在七格的正中央。','ln','星麥','月台','車輪','呵欠','C104')
 ],jobs:[
 ['交班短版','三個空鏡（C 機）依效果由早到晚，第二個空鏡前面插進歸還車票的手部特寫，後面插進一個只有音效的特寫。','65834'],
 ['日出短版','挑四個奇數拍的音效鏡頭，分成兩對，每對的拍點和都是八。差距大的一對先播，組內晚拍先播。兩組中間插入唯一沒加效果的畫面。','46257']
 ]}
];
// The same switcher runs every cut. A saved version only advances after
// playback finishes, so leaving during a screening never loses the edit.
function extra3(root,api){
 const resume=api.saved||{};
 let page=resume.page===1?1:0;
 let versions=Array.isArray(resume.versions)?resume.versions.slice(0,3).filter((v,i)=>v===overnights[Math.floor(i/2)].jobs[i%2][2]):[];
 let responses=resume.responses||{j:0,mix:'C100',picks:[]};
 let release=null,dead=false,won=false;
 if(Math.floor(versions.length/2)!==page){page=0;versions=[];responses={j:0,mix:'C100',picks:[]}}
 const persist=()=>api.save({page,responses:{...responses,picks:[...(responses.picks||[])]},versions:[...versions]});
 function run(){
  if(dead||won)return;
  const source=overnights[page],vers=versions.length%2,job=source.jobs[vers];
  const show={...source,bonus:page+1,cut:job[0],edit:job[1],order:job[2]};
  release=mount(root,7+page,{
   saved:responses,sound:name=>api.sound(name),paused:()=>api.paused(),active:()=>!dead&&!won&&api.active(),
   save(x){responses=x;persist()},
   win(){
    if(dead||won)return;
    release();release=null;
    versions.push(job[2]);
    if(versions.length===4){
     won=true;
     api.win('兩場加映、四支短片全數交件。天亮時，珞珞說晚安，諾琳第一次回了早安。');
     return;
    }
    if(vers===0)responses={j:source.shots.length,mix:'C100',picks:[]};
    else{page++;responses={j:0,mix:'C100',picks:[]}}
    persist();api.sound('bell');run();
   }
  },show);
 }
 run();
 return ()=>{dead=true;if(release)release()}
}
window.extra3=extra3;


window.ep3={titles:shows.map(s=>s.title),mount};
})();
