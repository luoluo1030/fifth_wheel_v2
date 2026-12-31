/* fw-weather（2026-12-31，外部精修 R07-20）：館內天氣。每次來隨機一種，逛到哪一間都一樣（sessionStorage fw-wx）。
   sun 陽光浮塵、cloud 陰天、rain 雨天、fly 螢火蟲（只有 5～8 月的晚上）、fog 薄霧（只有 12～2 月）。
   圖層放在牆面上、內容後面，點不到也擋不到字；減少動態或省流量時只留不動的色調。網址加 ?wx=rain 可以指定來看 */
{const {q,tpe,calm}=FWK,N={sun:'陽光照進來，看得到空氣裡的灰塵。',cloud:'外面是陰天，館裡比平常安靜。',rain:'外面在下雨，適合待久一點。',fly:'有幾隻螢火蟲跑進來了。',fog:'天氣冷，走廊有一點薄霧。'};
  if(!q.has('obs')&&!q.has('ctl')){
    const m=+tpe().slice(5,7),per=()=>window.FWper?.()??0,can=k=>k==='fly'?m>=5&&m<=8&&per()===2:k==='fog'?m===12||m<3:k==='sun'?per()<2:!!N[k];
    let k=N[q.get('wx')]?q.get('wx'):'';if(!k){try{k=sessionStorage.getItem('fw-wx')||''}catch(e){}if(!N[k]||!can(k)){const L=Object.keys(N).filter(can);k=L[Math.floor(Math.random()*L.length)];try{sessionStorage.setItem('fw-wx',k)}catch(e){}}}
    const still=()=>calm()||window.FWP?.calm?.()||window.FWP?.save?.();
    const el=document.createElement('div');el.className='wx wx-'+k;el.setAttribute('aria-hidden','true');
    const dots=n=>Array.from({length:n},(_,i)=>`<i style="left:${(i*37+11)%97}%;top:${(i*53+7)%88}%;animation-delay:-${(i*1.7%9).toFixed(1)}s;animation-duration:${9+i%5*2}s"></i>`).join('');
    const fill=()=>{const s=still();el.classList.toggle('st',!!s);const h=!s&&(k==='sun'?dots(16):k==='fly'?dots(12):'');if(el.innerHTML!==(h||''))el.innerHTML=h||''};
    const put=()=>{const p=document.querySelector('.page.rm-room.on');if(!p){el.remove();return}if(el.parentNode!==p)p.prepend(el);fill()};
    const w=document.querySelector('#museum .lb-way');if(w){const t=document.createElement('p');t.className='wx-n small';t.textContent='今天館內：'+N[k];w.after(t)}
    addEventListener('hashchange',()=>setTimeout(put));for(const e of['fw-mo','fw-prefs'])document.addEventListener(e,fill);setTimeout(put)}
  FWK.en({'今天館內：陽光照進來，看得到空氣裡的灰塵。':'In the museum today: sunlight, with dust floating in it.','今天館內：外面是陰天，館裡比平常安靜。':'In the museum today: cloudy outside, quieter than usual in here.','今天館內：外面在下雨，適合待久一點。':'In the museum today: it is raining outside. A good day to stay longer.','今天館內：有幾隻螢火蟲跑進來了。':'In the museum today: a few fireflies got in.','今天館內：天氣冷，走廊有一點薄霧。':'In the museum today: cold weather, with a thin mist in the corridor.'});
}
