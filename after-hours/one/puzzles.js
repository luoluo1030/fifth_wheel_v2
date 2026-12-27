'use strict';
function puzzle(i,practice=false,local=null){
 const game=P[i], a=logbook.parts[i];
 let data=practice?(local||{}):a.data;
 const clues=game.clues.map(([title,desc])=>'<div><b>'+title+'</b>'+desc+'</div>').join('');
 const frame='<div class="deskbar"><button id="docket" aria-expanded="false">'+ico('book')+'兩張線索</button><button id="guide" aria-expanded="false"></button><button id="restore">重設</button></div><div class="tray" id="tray" hidden></div><div id="boardGame"></div>';
 dialog('work',game.title,frame,[],{over:(practice?'重玩':nth(chapterOf(i)))+'　／　'+rooms[locations[i]],pose:10});
 const deck=$('tray'),root=$('boardGame'),guide=$('guide');
 function updateLabel(){guide.textContent='提示　'+a.hint+' / '+game.hints.length}
 updateLabel();
 let open='';
 function tab(t,html){
  if(open===t)open='';else open=t;
  deck.hidden=!open;deck.innerHTML=open?html:'';
  for(const id of ['docket','guide','restore'])$(id).setAttribute('aria-expanded',String(id===open))
 }
 $('docket').onclick=()=>tab('docket','<div class="paperpair">'+clues+'</div>');
 $('restore').onclick=()=>{
  tab('restore','<div>只把這個機關回復到起點。證物、提示和其他進度都會保留。</div><button id="cancelRe">取消</button><button id="confirmRe">確認重設</button>');
  if(!open)return;
  $('cancelRe').onclick=()=>tab('restore');
  $('confirmRe').onclick=()=>{if(!practice){a.data={};save()}puzzle(i,practice)}
 };
 function showHints(){
  const last=a.hint===game.hints.length;
  deck.innerHTML=(a.hint?'<b>提示 '+a.hint+'　</b>'+game.hints[a.hint-1]:'<b>先想一想　</b>'+chapters[i].reason)+'<div>'+
   (a.hint>1?'<button id="history">回看前面提示</button>':'')+
   (last?'<button id="lend">請夥伴協助通關</button>':'<button id="more">'+(a.hint===game.hints.length-1?'顯示完整解法':a.hint?'下一個提示':'查看第一個提示')+'</button>')+'</div>';
  if($('history'))$('history').onclick=()=>{$('history').outerHTML='<div class="hintList">'+game.hints.slice(0,a.hint-1).map((v,j)=>'<div>'+(j+1)+'　'+v+'</div>').join('')+'</div>'};
  if(!last)$('more').onclick=()=>{a.hint++;save();updateLabel();showHints()};
  else $('lend').onclick=()=>{
   deck.innerHTML='交給夥伴後會直接取得證物，調查簿會註記協助通關。<div><button id="stay">再試試</button><button id="resolve">請夥伴解開</button></div>';
   $('stay').onclick=showHints;$('resolve').onclick=()=>{if(!practice)a.assist=true;finish()}
  }
 }
 guide.onclick=()=>{tab('guide','');if(open)showHints()};
 function finish(){
  if(!root.isConnected)return;
  if(!practice){a.done=true;a.data={};save();ring(i===3?knocks:chime);$('book').classList.add('new')}
  evidence(i)
 }
 game.mount(root,data,practice?()=>{}:save,finish)
}

