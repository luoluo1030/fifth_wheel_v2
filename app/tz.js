/* fw-tz（2026-12-31）：週表時間換成自己所在的時區。
   主程式和未來 30 天時刻表把每一場的時間寫成 <time data-tz="2026-12-31T20:00">，這裡依選擇改寫。
   台灣時間（預設）／我的時間／兩個都看；用那一場當天的日期換算，所以日光節約時間不會差一小時；日期不同天會標出來 */
{const LK='fw-tz',MD=[['tw','台灣時間'],['me','我的時間'],['two','兩個都看']],my=Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Taipei';let m=FWK.get(LK,'tw');if(!MD.some(x=>x[0]===m))m='tw';
  const DN={Sun:'日',Mon:'一',Tue:'二',Wed:'三',Thu:'四',Fri:'五',Sat:'六'},loc=s=>{const d=new Date(s+':00+08:00');if(isNaN(d))return null;const o={};new Intl.DateTimeFormat('en-US',{timeZone:my,hour12:false,hourCycle:'h23',month:'numeric',day:'numeric',weekday:'short',hour:'2-digit',minute:'2-digit'}).formatToParts(d).forEach(p=>o[p.type]=p.value);
    const day=+s.slice(8,10);return{t:o.hour+':'+o.minute,d:+o.day===day?'':`${o.month}/${o.day}（${DN[o.weekday]}）`}};
  const put=()=>document.querySelectorAll('time[data-tz]').forEach(e=>{if(e.dataset.m===m)return;e.dataset.m=m;const s=e.dataset.tz,tw=s.slice(11),L=loc(s);if(m==='tw'||!L){e.textContent=tw;return}
    const a=`<span>${L.t}</span>${L.d?`<small>${L.d}</small>`:''}`;e.innerHTML=m==='me'?a:`<small>台灣</small><span>${tw}</span><small>你那邊</small>${a}`});
  const at=document.getElementById('wtabs');
  if(at){const b=document.createElement('div');b.className='tz-bar';b.innerHTML=`<div class="cdchips" role="group" aria-label="時間用哪裡的">${MD.map(([k,n])=>`<button type="button" class="chip" data-tzk="${k}" aria-pressed="${k===m}">${n}</button>`).join('')}</div><p class="small" role="status"></p>`;at.before(b);
    const say=()=>{const near=document.querySelector('#week time[data-tz]'),L=near&&loc(near.dataset.tz),same=L&&L.t===near.dataset.tz.slice(11)&&!L.d;b.querySelector('p').innerHTML=m==='tw'?'時間都是台灣時間（UTC+8）。':`你的時區是 <span data-noi18n>${FWK.E(my)}</span>${same?'，和台灣一樣。':'，跟這台裝置的設定一樣。'}`};
    b.addEventListener('click',e=>{const k=e.target.closest('[data-tzk]')?.dataset.tzk;if(!k)return;m=k;FWK.store(LK,m);b.querySelectorAll('[data-tzk]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.tzk===m));put();say()});say()}
  put();for(const id of['week','sch30','mw']){const e=document.getElementById(id);if(e)new MutationObserver(put).observe(e,{childList:true,subtree:true})}
  // 分類訂閱：換 Google／iPhone／複製三顆按鈕的網址
  {const s=document.querySelector('.sbs'),u=document.getElementById('icsu');if(s&&u){const B=u.textContent.trim(),C=[['','全部'],['luoluo','珞珞'],['noreen','諾琳'],['collab','多人聯動'],['songs','歌回'],['shows','固定節目']];
    s.insertAdjacentHTML('beforebegin',`<div class="ics-c"><label>要訂閱哪一種<select class="chip" id="icsk">${C.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><p class="small">珞珞和諾琳各自的，也包含去對方那邊作客的場次。</p></div>`);
    const L=[...s.querySelectorAll('a[href*="schedule.ics"]')].map(a=>[a,a.getAttribute('href')]);document.getElementById('icsk').addEventListener('change',e=>{const f='schedule'+(e.target.value?'-'+e.target.value:'')+'.ics';L.forEach(([a,h])=>a.setAttribute('href',h.replace('schedule.ics',f)));u.textContent=B.replace('schedule.ics',f)})}}
  FWK.en({'台灣時間':'Taiwan time','我的時間':'My time','兩個都看':'Both','時間用哪裡的':'Time zone','時間都是台灣時間（UTC+8）。':'All times are Taiwan time (UTC+8).','你的時區是':'Your time zone is','，和台灣一樣。':', same as Taiwan.','，跟這台裝置的設定一樣。':', taken from this device.','台灣':'Taiwan','你那邊':'You','要訂閱哪一種':'What to subscribe to','多人聯動':'Collabs','歌回':'Karaoke','固定節目':'Regular shows','珞珞和諾琳各自的，也包含去對方那邊作客的場次。':'Each personal calendar also includes guest appearances.'},[[/^(\d+\/\d+)（([日一二三四五六])）$/,(x,a,b)=>`${a} (${Object.keys(DN).find(k=>DN[k]===b)})`]]);
}
