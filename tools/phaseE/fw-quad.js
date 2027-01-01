/* fw-quad：糞作鑑定所「好玩和節目效果」四象限（2027-01-02，精修 R10-14）
   - 橫的是好玩 sc.fun、直的是節目效果 sc.show，都是最新一次鑑定的分數；分數等於分界算「高」，所以每款遊戲只會落在一格
   - 分界由後台「糞作鑑定 → 四象限分界」決定（THEME.quad=[好玩,節目效果]），沒設定時兩個都是 6
   - 兩項缺一項就列在下面的「待補資料」，不猜分數。點圖或名字打開那次鑑定
   - ?qdemo=1 用示範分數（自動測試用） */
{const K=window.FWkuso,at=document.getElementById('ksr'),{E,imgA,q}=FWK;
  if(K&&at){
    const B=(typeof THEME!=='undefined'&&THEME&&Array.isArray(THEME.quad)?THEME.quad:[6,6]).map(v=>v>=1&&v<=10?+v:6);
    const QS=[['ld','痛苦但有流量','不好玩，但畫面很好看'],['rd','直播神作','好玩，節目效果也好'],['lu','請立即退款','兩邊都沒有'],['ru','適合私下慢慢玩','好玩，但不太適合開台']];
    const ok=v=>typeof v==='number'&&v>=0&&v<=10;
    const SRC=q.get('qdemo')==='1'?[[1,9,9],[2,9,9],[3,6,6],[4,5,6],[5,6,5],[6,2,2],[7,8,null],[8,10,3]].map(([i,f,s])=>({id:i,n:'示範遊戲 '+i,sc:{fun:f,...(s==null?{}:{show:s})}})):K.rows;
    const nm=r=>K.name(r),where=r=>(r.sc.fun>=B[0]?'r':'l')+(r.sc.show>=B[1]?'d':'u');
    const IN=SRC.filter(r=>ok(r.sc?.fun)&&ok(r.sc?.show)),OUT=SRC.filter(r=>!IN.includes(r));
    if(SRC.length){
      // 同分的排成一小排，不會疊在一起看不到
      const seen={},dot=r=>{const k=r.sc.fun+'|'+r.sc.show,i=seen[k]=(seen[k]??-1)+1,c=K.pic(r);
        return `<button type="button" class="qd-dot" data-qid="${E(r.id)}" style="--x:${r.sc.fun*10};--y:${r.sc.show*10};--i:${i}" aria-label="${E(nm(r))}，好玩 ${r.sc.fun} 分，節目效果 ${r.sc.show} 分">${c?`<img ${imgA(c,'64px')} alt="" loading="lazy" decoding="async">`:`<b aria-hidden="true">${E(nm(r).slice(0,1))}</b>`}</button>`};
      const box=document.createElement('div');box.id='ksq';
      box.innerHTML=`<h3 class="rm-s">好玩和節目效果</h3><p class="qd-p">好玩和好看是兩件事。越右邊越好玩，越上面節目效果越好；好玩 ${B[0]} 分、節目效果 ${B[1]} 分以上算高。</p>
        <div class="qd"><div class="qd-map" style="--bx:${B[0]*10};--by:${B[1]*10}"><i class="qd-v" aria-hidden="true"></i><i class="qd-h" aria-hidden="true"></i>
          ${QS.map(([k,t])=>`<span class="qd-t ${k}" aria-hidden="true">${t}</span>`).join('')}<span class="qd-ax x" aria-hidden="true">好玩 →</span><span class="qd-ax y" aria-hidden="true">節目效果 ↑</span>${IN.map(dot).join('')}</div></div>
        <div class="qd-l">${['rd','ru','ld','lu'].map(k=>{const Q=QS.find(x=>x[0]===k),L=IN.filter(r=>where(r)===k);return `<section class="${k}"><h4>${Q[1]}<small>${Q[2]}</small></h4>${L.length?`<ul>${L.map(r=>`<li><button type="button" data-qid="${E(r.id)}"><span class="qd-n">${E(nm(r))}</span><small>好玩 ${r.sc.fun}・節目效果 ${r.sc.show}</small></button></li>`).join('')}</ul>`:'<p>目前沒有</p>'}</section>`}).join('')}</div>
        ${OUT.length?`<p class="qd-w"><b>待補資料</b>${OUT.map(r=>`<button type="button" data-qid="${E(r.id)}">${E(nm(r))}</button>`).join('')}<small>還沒打完這兩項分數，先不放進圖裡。</small></p>`:''}`;
      at.after(box);window.FWa11y?.(box);
      box.addEventListener('click',e=>{const b=e.target.closest('[data-qid]');if(b)K.open(b.dataset.qid)});
      const hi=(id,on)=>box.querySelectorAll('.qd-dot').forEach(d=>d.classList.toggle('on',on&&d.dataset.qid===id));
      for(const[a,z]of[['pointerover',1],['pointerout',0],['focusin',1],['focusout',0]])box.addEventListener(a,e=>{const b=e.target.closest('[data-qid]');if(b)hi(b.dataset.qid,z)});
      window.FWquad={where:id=>{const r=IN.find(r=>String(r.id)===String(id));return r?where(r):''},B};
    }
    FWK.en({'好玩和節目效果':'Fun and show value','痛苦但有流量':'Painful, but great viewing','直播神作':'Made for streaming','請立即退款':'Refund it now','適合私下慢慢玩':'Better off stream',
      '不好玩，但畫面很好看':'Not fun to play, fun to watch','好玩，節目效果也好':'Fun to play and to watch','兩邊都沒有':'Neither','好玩，但不太適合開台':'Fun, but not much of a show','好玩 →':'Fun →','節目效果 ↑':'Show value ↑','目前沒有':'None yet','待補資料':'Scores missing','還沒打完這兩項分數，先不放進圖裡。':'These two scores are not in yet, so the game is not on the chart.'},
      [[/^好玩和好看是兩件事。越右邊越好玩，越上面節目效果越好；好玩 (\d+) 分、節目效果 (\d+) 分以上算高。$/,'Fun to play and fun to watch are different things. Further right is more fun, further up is a better show. $1 or more for fun and $2 or more for show value count as high.'],[/^好玩 (\d+)・節目效果 (\d+)$/,'Fun $1 · Show $2']]);
  }
}
