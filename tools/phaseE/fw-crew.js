/* fw-crew：「關於伍輪」兩位主播的介紹卡改讀後台「🪪 館員證」（CR，crew 集合）。
   網頁裡寫好的內容是底稿：後台沒填或不公開的時候就維持底稿。成員頁、Media Kit 都是讀這兩張卡，會一起更新。要放在 fw-member.js 前面。 */
(()=>{
  const CH={l:'luoluo1030',n:'noreen_cani'},LK=[['tw','s-twitch'],['yt','s-yt'],['x','s-x'],['ig','s-ig'],['dc','s-dc']];
  const crew=document.getElementById('crew');if(!crew||!Array.isArray(CR))return;
  const icon={};crew.querySelectorAll('.pcs a').forEach(a=>{icon[a.className]??=a.cloneNode(true)});
  for(const d of CR){const c=crew.querySelector(`.pc[data-ch="${CH[d.k]}"]`);if(!c)continue;
    const set=(s,v)=>{const n=c.querySelector(s);if(n&&v)n.textContent=v};
    set('h3',d.n);set('.enm',d.en);set('.pcr',d.r);set('.intro',d.intro);if(d.color)c.style.setProperty('--c',d.color);
    const nm=c.querySelector('.names');if(nm&&d.aka?.length)nm.replaceChildren(...d.aka.map(t=>{const s=document.createElement('span');s.textContent=t;return s}));
    const L=LK.filter(([k,cls])=>/^https:\/\//.test(d[k]||'')&&icon[cls]).map(([k,cls])=>{const a=icon[cls].cloneNode(true);a.href=d[k];return a});
    if(L.length)c.querySelector('.pcs')?.replaceChildren(...L)}
})();
