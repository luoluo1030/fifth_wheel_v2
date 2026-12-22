/* fw-tidy（2026-12-22）：
   1. 還沒有展品的展廳先從博物館選單拿掉，收進大廳的「籌備中」；資料匯出後有展品就自動回到選單，舊連結一直能開
   2. 打錯的網址（#不存在的頁）會說一聲，不再默默回到首頁 */
{
  if(!/[?&](mock=true|[a-z]*demo=1)\b/.test(location.search)){
    const len=n=>{try{return Function('return typeof '+n+'!=="undefined"&&Array.isArray('+n+')?'+n+'.length:0')()}catch(e){return 1}};
    const gone=[['gear','GR'],['books','BK'],['films','FM'],['fanart','FA'],['closet','OF'],['timeline','TL'],['toys','TS']].filter(([,n])=>!len(n)).map(([h])=>h);
    const links=[];
    gone.forEach(h=>document.querySelectorAll(`#ddm3 a[href="#${h}"],.ptabs a[href="#${h}"]`).forEach(a=>{if(a.closest('#ddm3'))links.push(a);a.remove()}));
    const tabs=document.querySelector('#museum .ptabs');
    if(links.length&&tabs){const p=document.createElement('p');p.className='mussoon';p.innerHTML='<b>🚧 籌備中</b>';links.forEach(a=>p.append(a));
      const s=document.createElement('span');s.textContent='有展品之後就會回到上面的選單。';s.style.marginLeft='10px';p.append(s);tabs.after(p)}
  }
  const known=h=>!h||h.startsWith('pet/')||FWG.PG.includes(h)||h in FWG.AL||!!document.getElementById(h);
  let tm;const check=()=>{let h=location.hash.slice(1);try{h=decodeURIComponent(h)}catch(e){}
    if(known(h))return;history.replaceState(null,'','#home');
    let b=document.querySelector('.fw-404');if(!b){b=document.createElement('div');b.className='fw-404';b.setAttribute('role','status');document.body.append(b)}
    b.textContent='找不到這一頁，先帶你回首頁。';clearTimeout(tm);tm=setTimeout(()=>b.remove(),6000)};
  addEventListener('hashchange',check);check();
}
