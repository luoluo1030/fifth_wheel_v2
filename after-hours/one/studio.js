'use strict';
(() => {
 const events=['敲門','雙人確認','紅傘','送湯'];
 const locations=['門口錄音機','雙人街機','畫室','廚房'];
 const actual=[48,50,51,55];
 const recorded=[53,54,52,55];
 const offset=[2,-1,4,5];
 const feeds=['A','B','C','D','雨'];
 const colors=['#7cdfc2','#f4c564','#eca7b4','#b7b4ff','#91caff'];
 const correct=recorded.map((t,i)=>actual.indexOf(t-offset[i]));
 const labels=events.map((_,i)=>correct.indexOf(i));
 const wanted=[labels[0],labels[1],4,labels[2],labels[3]];
 const outs=['備份一','備份二','直播','備份三','備份四'];
 const key=(action,label,on=false,disabled=false)=>`<button type="button" class="mx-key ${on?'mx-gold':''}" data-mx="${action}" ${disabled?'disabled':''}>${label}</button>`;
 const status=text=>`<div class="mx-status" role="status">${text}</div>`;
 const evidence=()=>`<div class="mx-evidence">${events.map((name,i)=>`<div><b>23:${actual[i]}</b><span>${name}</span><small>${locations[i]}</small></div>`).join('')}</div>`;
 const tag=(i)=>`<b class="mx-tag" style="--c:${colors[i]}">${feeds[i]}</b>`;
 const eq=(i)=>'<span aria-hidden="true" class="mx-bars">'+Array.from({length:10},(_,k)=>`<i style="height:${3+Math.round(12*Math.abs(Math.sin((i+2)*.7*(k+1))))}px"></i>`).join('')+'</span>';
 function mixing(d,msg){
  return `<div class="mx-title"><span>1 / 2</span>校正各台的機內時鐘，替四段訊號標記事件。</div>
    ${evidence()}
    <div class="mx-box">
    <div class="mx-matrix mx-top"><span>機內時間</span>${events.map(e=>'<span>'+e+'</span>').join('')}</div>
    ${recorded.map((minute,i)=>`<div class="mx-matrix">
     <span class="mx-track">${tag(i)}<strong>23:${minute}</strong>${eq(i)}</span>
     ${events.map((name,j)=>`<button type="button" data-mx="p${i}${j}" style="--c:${colors[i]}" aria-label="${feeds[i]} 軌，${name}" aria-pressed="${d.mark[i]===j}"><i></i></button>`).join('')}
    </div>`).join('')}</div>
    ${status(msg||'上方是證物記錄的實際時間。下方每列、每欄各選一格。')}
    <div class="mx-actions">${key('erase','清除標記')}${key('check','核對訊號',true,d.mark.includes(-1))}</div>`
 }
 // Four alternating banks of two analogue crossover relays. The readout below
 // the last bank follows the wires, so the puzzle doesn't depend on colour.
 function wiring(d,msg){
  let order=[0,1,2,3,4];
  let board='';
  for(let row=0;row<4;row++){
   let line='',next=order.slice(),pair=0;
   for(let p=0;p<5;p++){
    const first=order[p],second=order[p+1],k=2*row+pair;
    if(row%2===0&&p===0||row%2===1&&p===4){
     line+=`<i class="mx-single" style="--c:${colors[first]}"></i>`;
     continue
    }
    const cross=!!d.flip[k];
    const x=cross?75:25,y=cross?25:75;
    line+=`<button type="button" class="mx-patch" data-mx="relay${k+1}" aria-label="接點 ${k+1}，${feeds[first]} 和 ${feeds[second]}，${cross?'交叉':'直通'}" aria-pressed="${cross}">
     <svg aria-hidden="true" viewBox="0 0 100 50" preserveAspectRatio="none">
      <path d="M25 0V6L${x} 44V50" stroke="${colors[first]}"/><path d="M75 0V6L${y} 44V50" stroke="${colors[second]}"/>
     </svg><b>${k+1}</b>
     </button>`;
    if(cross){next[p]=second;next[p+1]=first}
    pair++;p++;
   }
   board+='<div class="mx-lane">'+line+'</div>';
   order=next;
  }
  const labels=[0,1,2,3,4].map(i=>`<span>${tag(i)}<small>${i===4?'雨幕':events[d.mark[i]]}</small></span>`).join('');
  const outputs=order.map((i,j)=>`<span>${tag(i)}<small>${outs[j]}</small></span>`).join('');
  const body=`<div class="mx-title"><span>2 / 2</span>訊號由上往下。點編號切換直通或交叉。</div>
   <div class="mx-board">
    <div class="mx-lane mx-sources">${labels}</div>
    ${board}
    <div class="mx-lane mx-ports">${outputs}</div>
   </div>
   ${status(msg||'備份按時間先後排列。直播口只能接雨幕。')}
   <div class="mx-actions">${key('files',d.info?'收起證物':'查看證物')}${key('undo','復原',false,!d.trail.length)}${key('send','試送訊號',true)}</div>
   ${d.info?evidence():''}`;
  return {order,body}
 }
 P[10]={
  title:'雨幕導播台',
  clues:[
   ['同步器檢修單','A 比標準時間快兩分鐘。B 比 A 慢三分鐘，C 比 B 快五分鐘，D 比 C 快一分鐘。這四台機器還沒校時，訊號標籤也脫落了。'],
   ['備份作業單','把四個事件按實際先後送入備份一到四。中央的直播口只能接雨幕。檢查通過前一律不送出訊號。']
  ],
  hints:[
   '先找每台機器與標準時間的差。A 快兩分鐘，B 又比 A 慢三分鐘，所以 B 比標準慢一分鐘。機內時間若偏快，就要扣除多出的分鐘。',
   'A 快 2 分、B 慢 1 分、C 快 4 分、D 快 5 分。校正後依序是 A 紅傘、B 送湯、C 敲門、D 雙人確認。核對後，將四個字母按事件先後排列。',
   '底端從左到右需要 C、D、雨、A、B。C 要從第三條線往左兩次到第一條線，雨要從第五條線往左兩次到中間。先考慮哪些開關讓 C 提前往左。',
   '從所有線都直通開始，交叉接點 1、3、4、5、6、8，讓 2 和 7 維持直通。底端確認為 C、D、雨、A、B，按「試送訊號」。'
  ],
  mount(root,d,save,win){
   d.mark=d.mark||[-1,-1,-1,-1];
   d.flip=d.flip||Array(8).fill(false);
   d.trail=d.trail||[];
   function draw(msg,focus){
    const net=d.routed?wiring(d,msg):null;
    root.innerHTML='<div class="mx-game">'+(net?net.body:mixing(d,msg))+'</div>';
    for(const b of root.querySelectorAll('[data-mx]')){
     const act=b.dataset.mx;
     if(focus===act&&!b.disabled)b.focus({preventScroll:true});
     b.onclick=()=>{
      let feedback='';
      if(act[0]==='p'){
       const i=+act[1],j=+act[2],prev=d.mark[i],other=d.mark.indexOf(j);
       if(other!==-1&&other!==i)d.mark[other]=prev;
       d.mark[i]=prev===j?-1:j
      }
      if(act==='erase')d.mark.fill(-1);
      if(act==='check'){
       if(d.mark.every((n,i)=>n===correct[i]))d.routed=true;
       else feedback='時間對不上。同步器寫的是相鄰機器的差距，請先換算成標準時間。'
      }
      if(act.startsWith('relay')){
       const pos=+act[5]-1;
       d.flip[pos]=!d.flip[pos];d.trail.push(pos);
       if(d.trail.length>80)d.trail.shift()
      }
      if(act==='undo'&&d.trail.length){const pos=d.trail.pop();d.flip[pos]=!d.flip[pos]}
      if(act==='files')d.info=!d.info;
      if(act==='send'){
       if(net.order[2]!==4)feedback='安全鎖已攔下畫面。先讓雨幕接到中央的直播口。';
       else if(!net.order.every((n,i)=>n===wanted[i]))feedback='直播口安全，但備份的事件順序不對。請查看證物。';
       else{win();return}
      }
      save();draw(feedback,act)
     }
    }
   }
   draw()
  }
 }
})();
