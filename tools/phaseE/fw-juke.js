/* fw-juke：歌回典藏廳的心情點唱機（2027-01-02，精修 R07-09）
   - 心情 jm 由成員在後台「歌回圖鑑」勾；一首可以有好幾個。還沒有任何一首標心情時，只留「隨便來一首」
   - 抽到的歌可以打開那首的演唱紀錄；同一個心情連按會換別首，只有一首時直接說明
   - 點唱機圖用黑膠收藏間的手機版機台（assets/museum/jukebox_s.webp）。?jkdemo=1 示範（自動測試用） */
{const {E,A,q}=FWK,at=document.querySelector('#songs .sgtools'),L=A(()=>SG);
  const MD=[['heal','今天想被療癒'],['sad','失戀了'],['up','需要一點精神'],['night','適合深夜']];
  const S=q.get('jkdemo')==='1'?L.map((s,i)=>({...s,jm:i===0?['heal','night']:i===1?['heal']:[]})):L,any=S.some(s=>(s.jm||[]).length);
  if(at&&S.length){const box=document.createElement('section');box.id='jkbox';let last='';
    box.innerHTML=`<div class="jb-m"><div class="jb-w" aria-live="polite"><p>${any?'選一個心情':'按一下，隨便來一首'}</p></div></div><div class="jb-b"><h3>心情點唱機</h3><p>${any?'告訴機台今天的心情，它會從唱過的歌裡挑一首。':'不知道聽什麼，就讓機台從唱過的歌裡挑。'}</p><div role="group" aria-label="心情">${any?MD.map(([k,n])=>`<button type="button" class="btn" data-jm="${k}">${n}</button>`).join(''):''}<button type="button" class="btn p" data-jm="">隨便來一首</button></div></div>`;
    at.before(box);const w=box.querySelector('.jb-w');
    box.addEventListener('click',e=>{const g=e.target.closest('[data-jgo]'),b=e.target.closest('[data-jm]');if(g){const s=S.find(s=>s.id===g.dataset.jgo);window.FWsongs?.open(s.id,s.p?.[0]?.d);return}if(!b)return;
      const k=b.dataset.jm,P=S.filter(s=>!k||(s.jm||[]).includes(k)),R=P.length>1?P.filter(s=>s.id!==last):P,s=R[Math.floor(Math.random()*R.length)];box.querySelectorAll('[data-jm]').forEach(x=>x.setAttribute('aria-pressed',x===b));
      if(!s){w.innerHTML='<p>這個心情還沒有歌，換一個心情試試。</p>';return}last=s.id;
      w.innerHTML=`<p class="jb-t" data-noi18n>${E(s.t)}</p><p data-noi18n>${E(s.a)}</p><small>${E(s.who||'')}${s.p?.[0]?.d?`，${s.p[0].d.replace(/-/g,'/')} 唱過`:''}</small><button type="button" class="btn" data-jgo="${E(s.id)}">看演唱紀錄</button>${P.length===1&&k?'<small>這個心情目前只有這一首</small>':''}`});
    window.FWa11y?.(box)}
  FWK.en({'心情點唱機':'Mood jukebox','選一個心情':'Pick a mood','按一下，隨便來一首':'Press for a random song','告訴機台今天的心情，它會從唱過的歌裡挑一首。':'Tell the jukebox how you feel and it picks a song we have sung.','不知道聽什麼，就讓機台從唱過的歌裡挑。':'Not sure what to play? Let the jukebox choose.','今天想被療癒':'I need comfort','失戀了':'Heartbroken','需要一點精神':'I need energy','適合深夜':'Late at night','隨便來一首':'Surprise me','這個心情還沒有歌，換一個心情試試。':'No songs for this mood yet. Try another one.','看演唱紀錄':'See when we sang it','這個心情目前只有這一首':'This is the only song for this mood so far'},[[/^(.+)，([\d/]+) 唱過$/,'$1, sung on $2']]);
}
