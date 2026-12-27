/* 紙套裡的加映卡匣。每一個驗票點都要同時核對兩條軌道。*/
(function(){
'use strict';
const g=(id,on,at,a,b,belt=false)=>({id,on,at,a,b,belt});
const reels=[
 {title:'潮水退了兩次',palette:6,n:23,stamps:[[12,2,7],[16,6,7]],
  g:[g('A',0,5,2,3),g('B',0,2,5,6,true),g('C',1,7,7,8),g('D',0,9,9,10)],
  task:'大梅先去 A 再退回 B，讓珞珞把唱機送過潮間帶。',
  line:'珞珞說「橋底下有人綁了兩張車票。潮水退了才看得見另一邊的孔。」',
  hints:['珞珞先在第 1 格等。大梅第 5 秒才踩到 A，等車離開橋面再折返。','第 12 秒之後，珞珞還要在第 7 格等大梅走完 C 橋，然後才輪到珞珞過 D。','1P 右五、停二、左三、停二、右七。2P 右一、停三、右三、停二、右三、停七、右四。'],
  note:'第一個孔裡，夾著一小片乾掉的海藻。'},
 {title:'絨布下的票根',palette:7,n:22,swap:6,both:true,stamps:[[8,5,5],[19,9,9]],
  g:[g('A',1,3,1,2),g('B',0,5,4,5),g('C',0,4,7,8),g('D',1,9,7,9,true)],
  task:'第 6 格交車。大梅退回 C，再請珞珞踩住 D。兩人都得抵達。',
  line:'大梅說「把手的絨布鬆了。妳看，裡面那張票，是小時候偷偷藏起來的！」',
  hints:['從上層的第一格就需要橋。先讓珞珞走三步，到第 6 秒都不要放開 A。','交車後，大梅要推著唱機往左走兩步。到第 14 秒，珞珞就能站上 D 等大梅。','1P 停二、右五、停二、右一、左二、停二、右七。2P 右三、停三、右三、停二、右三、停六、右二。'],
  note:'把手下的那張舊票，剛好能和第一張拼在一起。'},
 {title:'去程也是回程',palette:8,n:26,swap:6,lamp:9,both:true,stamps:[[12,9,5],[16,6,6],[23,9,9]],
  g:[g('A',0,1,2,3,true),g('B',1,4,3,5),g('C',1,5,7,8),g('D',0,9,7,9)],
  task:'大梅先取星燈再回第 6 格交車，同一座 C 橋得過三趟。兩人都得抵達。',
  line:'珞珞說「我懂了。這兩個孔，一個是來的時候剪的，一個是回來找我的時候剪的。」',
  hints:['大梅先在 A 等到第 4 秒，接著走到星星燈。珞珞離開 B 後，在 C 等大梅回來。','第 16 秒交車後，珞珞還得左移一格。等唱機到了第 9 格，再過最後的 D 橋。','1P 右一、停三、右八、左三、停一、右三、停五、右二。2P 右四、停五、右一、停五、右一、左一、停二、右六。'],
  note:'兩人的打孔車票｜把兩張票根貼在一起，光從孔裡透進來，剛好照在「同行」兩個字上。'}
];
window.nightBonus=function(root,num,api){
 if(Number(num)!==2)throw new RangeError('加映卡匣只適用於第 2 部。');
 const save=api.saved;
 let index=Number.isInteger(save?.reel)&&save.reel>=0&&save.reel<reels.length?save.reel:0;
 let detached=false,dispose=null;
 function start(resume){
  const reel=reels[index];
  const punch=reel.stamps.map(([t,a,b])=>'<span class="r2punch"><b>'+t+' 秒</b><i>1P '+a+' 號</i><em>2P '+b+' 號</em><strong>待驗</strong></span>').join('');
  root.innerHTML='<section class="r2extra"><div class="r2bonushead"><div><div class="r2btag">雙孔驗票　'+(index+1)+' / 3</div><strong>'+reel.title+'</strong></div><div class="r2tickets">'+punch+'</div></div><p>每次驗票時，兩人都要站在票上指定的位置。錄好兩軌，再按「合演」。</p></section><div class="r2board"></div>';
  const labels=Array.from(root.querySelectorAll('.r2punch'));
  function report(frames){
   reel.stamps.forEach(([t,a,b],j)=>{
    const ok=frames[t].p[0]===a&&frames[t].p[1]===b;
    labels[j].classList.toggle('pressed',ok);
    labels[j].querySelector('strong').textContent=ok?'對位':'待驗';
   });
  }
  const next={saved:resume,sound:k=>api.sound(k),active:()=>!detached&&api.active(),paused:()=>detached||api.paused(),
   save:board=>{if(!detached)api.save({reel:index,board});},
   win:note=>{
    if(detached)return;
    dispose(); dispose=null;
    if(index===reels.length-1){api.win(note);return;}
    ++index;
    api.save({reel:index,board:null});
    start(null);
    if(typeof api.toast==='function')api.toast(note);
    if(root.getBoundingClientRect().top<0)root.scrollIntoView({block:'start',behavior:'instant'});
   }
  };
  dispose=window.ep2.extra(root.querySelector('.r2board'),{...reel,report},next);
 }
 start(save?.board||null);
 return ()=>{detached=true;if(dispose)dispose();};
};
})();
