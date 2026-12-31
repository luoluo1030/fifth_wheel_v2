/* fw-tlday（2026-12-31）：時光標本室「那年的今天」。找出台北時間同月同日的里程碑，做成復古車票。
   同一天有好幾年就可以切換；點日期回到那個標本；當天沒有紀錄整塊不出現。?tlday=MM-DD 可以預覽別天 */
{const {E,q,tpe}=FWK,at=document.getElementById('tlroom');
  const md=/^\d{2}-\d{2}$/.test(q.get('tlday')||'')?q.get('tlday'):tpe().slice(5),yr=+tpe().slice(0,4);
  const L=(window.FWtl?.list()||[]).filter(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.d)&&x.d.slice(5)===md&&+x.d.slice(0,4)<=yr).reverse();
  const ago=x=>x.y-+x.d.slice(0,4),say=x=>ago(x)?`${ago(x)} 年前的今天`:'就是今天',ticket=async x=>{const c=document.createElement('canvas');c.width=1500;c.height=720;const g=c.getContext('2d'),S='"Noto Serif TC","Noto Sans TC",serif',F='"Noto Sans TC",sans-serif';try{await document.fonts.load('900 60px '+S,x.t)}catch(e){}
    g.fillStyle='#5b2a22';g.fillRect(0,0,1500,720);g.fillStyle='#f3e2bd';g.fillRect(40,40,1420,640);
    g.fillStyle='#5b2a22';for(const y of[40,680])for(let a=40;a<1470;a+=40){g.beginPath();g.arc(a,y,11,0,7);g.fill()}
    g.strokeStyle='#8f2430';g.lineWidth=5;g.strokeRect(80,84,1340,552);g.setLineDash([12,12]);g.lineWidth=4;g.beginPath();g.moveTo(1040,84);g.lineTo(1040,636);g.stroke();g.setLineDash([]);
    g.textBaseline='alphabetic';g.fillStyle='#8f2430';g.font='900 38px '+S;g.fillText('伍輪時光列車',124,156);g.fillStyle='#3a1d10';g.font='900 70px '+S;const n=FWK.text(g,x.t,124,262,860,88,2);
    if(x.x){g.font='500 34px '+F;g.fillStyle='#5b3727';FWK.text(g,x.x,124,262+n*88,860,52,4)}
    g.textAlign='center';g.fillStyle='#8f2430';g.font='900 42px '+S;g.fillText(say(x),1230,176);g.fillStyle='#3a1d10';g.font='900 130px '+S;g.fillText(x.d.slice(0,4),1230,330);g.font='900 84px '+S;g.fillText(x.d.slice(5).split('-').map(Number).join('/'),1230,430);
    g.font='700 30px '+F;g.fillStyle='#5b3727';g.fillText(x.no,1230,505);g.fillText('FIFTH WHEEL 伍輪',1230,585);return c};
  FW.ren.tl=[ticket];
  if(at&&L.length){let i=0;const box=document.createElement('section');box.className='td-box';box.setAttribute('aria-label','那年的今天');at.before(box);
    const day=x=>x.d.split('-').map(Number).join('/');
    const draw=()=>{const x=L[i];box.innerHTML=`<h3 class="rm-s">那年的今天</h3>${L.length>1?`<div class="cdchips" role="group" aria-label="選一個里程碑">${L.map((y,n)=>`<button type="button" class="chip" data-tdi="${n}" aria-pressed="${n===i}">${y.d.slice(0,4)}${L.filter(z=>z.d===y.d).length>1?`・${E(y.t)}`:''}</button>`).join('')}</div>`:''}
      <div class="td-tk"><div class="td-l"><small>伍輪時光列車</small><b>${E(x.t)}</b>${x.x?`<p>${E(x.x)}</p>`:''}</div><div class="td-r"><small>${say({...x,y:yr})}</small><button type="button" data-tdgo aria-label="看這個標本：${day(x)}">${day(x)}</button><span>${E(x.no)}</span></div></div>
      <p class="fw-act"><button type="button" class="btn p" data-tdsave>下載這張車票</button></p>`};
    box.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.tdi!=null){i=+b.dataset.tdi;draw();box.querySelector(`[data-tdi="${i}"]`).focus()}
      if('tdgo' in b.dataset)FWtl.open(L[i].id);if('tdsave' in b.dataset){const x=L[i];FW.give(b,'tl',x.no+'-'+yr,x.t,{t:x.t,x:x.x||'',d:x.d,no:x.no,y:yr},FW.fname('那年的今天',x.d,x.t))}});
    draw();window.__fwtd={ticket:x=>ticket({...x,y:yr}),L}}
  FWK.en({'那年的今天':'On this day','選一個里程碑':'Pick a milestone','伍輪時光列車':'Fifth Wheel time train','就是今天':'Today','下載這張車票':'Save this ticket'},[[/^(\d+) 年前的今天$/,(m,a)=>`${a} year${a==='1'?'':'s'} ago today`]]);
}
