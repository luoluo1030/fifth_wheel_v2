/* 小夥伴起居室（2026-12-25）：會動的客廳。三隻貓依台北時間換位置和動作，圖是 assets/museum/pt_<貓><時段>.webp（橫排 4 格）。
   時段 3 清晨（0–6）、0 白天（6–16）、1 傍晚（16–19）、2 晚上（19–24），和 fw-room.js 一樣。
   新的動物夥伴沒有動畫也沒關係：只有卡片，不會出現在客廳裡。樣式在 fw-petsroom.css */
{const S=1254,ORD=[3,0,1,2],TN={3:'清晨',0:'白天',1:'傍晚',2:'晚上'};
  // 每個時段：[中心 x, 腳底 y, 格寬, 格高, 一輪秒數, 在做什麼, 影子]，座標是客廳圖（1254×1254）的位置
  const CATS={petmxjsm0fljzk4:['beast',{3:[938,1152,211,116,3.2,'在啃貓草',1],0:[600,588,237,121,1.8,'在窗邊甩尾巴',1],1:[988,726,142,139,4.4,'在壁爐前取暖',1],2:[1030,950,180,140,3.6,'在扶手椅上睡覺']}],
    petmxj7a0abm4x0:['orange',{3:[625,1128,218,159,3.2,'在伸懶腰',1],0:[632,1122,236,123,2.6,'在地毯上翻肚',1],1:[262,1160,219,131,2.4,'在吃飯',1],2:[229,944,244,96,3.8,'在沙發上打呼']}],
    petmxpyr0up7rmf:['doubao',{3:[722,580,138,162,2.4,'趴在窗台看外面'],0:[222,1048,150,104,4,'躲在沙發下偷看'],1:[196,316,175,118,3.4,'在貓跳台上探頭'],2:[640,1124,194,147,1.6,'在玩毛線球',1]}]};
  const P=(Array.isArray(PETS)?PETS:[]).filter(p=>p&&CATS[p.id]),rm=document.getElementById('lrrm'),tb=document.getElementById('lrtab');
  const hour=()=>{const h=+new Intl.DateTimeFormat('en-GB',{hour:'2-digit',hourCycle:'h23',timeZone:'Asia/Taipei'}).format(new Date());return h<6?3:h<16?0:h<19?1:2};
  let now=hour(),pick=null;const pc=v=>(v/S*100).toFixed(3)+'%';
  const spr=(k,t,s)=>`background-image:url(assets/museum/pt_${k}${t}.webp);animation-duration:${s}s`;
  rm.insertAdjacentHTML('beforeend',P.map(p=>`<a class="lr-cat" href="#pet/${encodeURIComponent(p.id)}" data-pet="${p.id}"><i aria-hidden="true"></i><span></span></a>`).join(''));
  rm.querySelectorAll('.lr-cat span').forEach((e,i)=>e.textContent=P[i].name);
  tb.innerHTML=ORD.map(t=>`<button type="button" data-p="${t}">${TN[t]}</button>`).join('');
  const draw=()=>{const t=pick??now;rm.dataset.p=t;
    rm.querySelectorAll('.lr-cat').forEach(a=>{const [k,v]=CATS[a.dataset.pet],[x,y,w0,h0,s,,sh]=v[t],z=/beast2|doubao[01]/.test(k+t)?1:1.14,w=w0*z,h=h0*z;a.style.cssText=`left:${pc(x-w/2)};top:${pc(y-h)};width:${pc(w)};aspect-ratio:${w}/${h}`;
      a.firstChild.style.cssText=spr(k,t,s);a.classList.toggle('sh',!!sh);a.dataset.at=k+t});
    tb.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===t));
    document.querySelectorAll('.ptnow').forEach(e=>{const c=CATS[e.dataset.pet],here=e.closest('#pets'),u=here?t:now;e.hidden=!c;if(!c)return;
      const v=c[1][u];e.innerHTML=(here?'':`<i class="lr-spr" aria-hidden="true" style="width:${v[2]}px;height:${v[3]}px;${spr(c[0],u,v[4])}"></i>`)+`<b>${u===now?'現在':TN[u]}</b><span>${v[5]}</span>`})};
  tb.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;pick=+b.dataset.p===now?null:+b.dataset.p;draw()});
  // 滑過卡片時，客廳裡的那隻也亮起來；反過來也一樣
  const on=(id,v)=>document.querySelectorAll('#pets [data-pet]').forEach(e=>{const x=e.closest('.ptc,.lr-cat');if(x)x.classList.toggle('hi',v&&e.dataset.pet===id)});
  const pet=e=>{const c=e.target.closest?.('.ptc,.lr-cat');return c&&(c.dataset.pet||c.querySelector('.ptnow')?.dataset.pet)};
  const sec=document.getElementById('pets');for(const[n,v]of[['pointerover',1],['pointerout',0],['focusin',1],['focusout',0]])sec.addEventListener(n,e=>{const id=pet(e);if(id)on(id,!!v)});
  window.FWpetnow=draw;draw();setInterval(()=>{const n=hour();if(n!==now){now=n;pick=null;draw()}},60000);
}
