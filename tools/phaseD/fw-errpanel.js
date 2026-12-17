/* 後台「總覽」最上面的「🩺 前台錯誤（最近 7 天）」：讀 fw-live Worker 的 /api/err（管理員；用 GitHub 登入憑證）。 */
(()=>{
  const FW=window.FW,ov=document.getElementById('p-ov');if(!FW||!ov||FW.mock)return;
  const API='https://fw-live.cheryl-hsieh-1030.workers.dev/api/err';
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const box=document.createElement('details');box.className='card';box.id='fwErr';box.style.marginBottom='16px';
  box.innerHTML='<summary><b>🩺 前台錯誤（最近 7 天）</b> <span class="note" style="margin:0">讀取中…</span></summary><div class="fwe"></div>';
  ov.prepend(box);
  const sum=box.querySelector('summary .note'),body=box.querySelector('.fwe');
  async function load(){
    let t='';try{t=await (FW.gh?.token?.()||'')}catch(e){}
    if(!t){sum.textContent='登入後才看得到';return}
    let d;try{const r=await fetch(API,{headers:{Authorization:'Bearer '+t},cache:'no-store'});if(r.status===404){sum.textContent='Worker 還是舊版，部署新版後就會有';return}if(!r.ok)throw new Error(r.status);d=await r.json()}
    catch(e){sum.textContent='暫時讀不到（'+esc(e.message)+'）';return}
    const tot=d.reduce((a,x)=>a+(x.total||0),0);const all={};
    d.forEach(x=>Object.entries(x.top||{}).forEach(([k,e])=>{const a=all[k]||(all[k]={...e,n:0,days:0});a.n+=e.n;a.days++;a.last=Math.max(a.last||0,e.last||0)}));
    const top=Object.values(all).sort((a,b)=>b.n-a.n).slice(0,8);
    sum.textContent=tot?`${tot} 次・${Object.keys(all).length} 種錯誤`:'沒有錯誤 🎉';
    body.innerHTML=`<p class="note" style="margin:6px 0">每天：${d.slice().reverse().map(x=>`${esc(x.d.slice(5).replace('-','/'))} ${x.total||0}`).join('・')}</p>`+
      (top.length?`<ol style="margin:6px 0;padding-left:1.4em">${top.map(e=>`<li style="margin:4px 0"><b>${esc(e.n)} 次</b>　<code style="word-break:break-word">${esc(e.m)}</code><br><span class="note" style="margin:0">${esc(e.s||'?')}:${esc(e.l)}・${Object.entries(e.p||{}).map(([p,n])=>esc(p)+'×'+n).join('、')}・${Object.entries(e.dev||{}).map(([p,n])=>({mobile:'手機',desktop:'電腦',tablet:'平板'}[p]||'其他')+'×'+n).join('、')}</span></li>`).join('')}</ol><p class="note" style="margin:0">看不懂沒關係，把這裡截圖給 Claude 就能查。</p>`:'')}
  box.addEventListener('toggle',()=>{if(box.open)load()},{once:false});
  setTimeout(load,4000);
})();
