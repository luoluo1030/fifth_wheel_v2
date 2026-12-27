/* fw-fans5（2026-12-27）：粉絲互動其他五頁改成博物館的五個房間，樣式在 fw-fans5.css，圖在 assets/fans/。
   - #ask（fw-ask.js）、#thanks（fw-thanks.js）、#wrapped（phase5/fw5-glue.js）的內容各自畫；這裡只處理兩張表單頁：
     把原本的表單搬到紙上（欄位名稱和送出流程都不動，fw-wishq 的查詢碼照舊），再加上兩旁的獎盃、收件進度、點唱機
   - 座標都是房間圖 1536×1024 的像素 */
(()=>{
  const $=id=>document.getElementById(id),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
  const arr=x=>Array.isArray(x)?x:[];
  const at=(c,[x,y,w,h],html,tag='div')=>{const e=document.createElement(tag);e.className='at '+c;e.style.cssText=`--x:${x};--y:${y};--w:${w};--h:${h}`;e.innerHTML=html||'';return e};
  const room=(id,sign,title,btn,box,...side)=>{const pg=$(id),f=pg?.querySelector('form[data-form]');if(!f)return;
    const s=document.createElement('div');s.className='f5s';const h2=pg.querySelector('h2');h2.textContent=sign;const sg=at('f5sign',[512,92,512,58]);sg.append(h2);
    const p=at('f5p',box);f.classList.remove('fbox');const h=document.createElement('h3');h.textContent=title;f.prepend(h);
    const why=f.elements.why;why.rows=2;why.closest('label').classList.add('grow');
    f.querySelectorAll('.pk span').forEach(x=>x.textContent=x.textContent.replace(/^[^\p{L}]+/u,''));
    const row=document.createElement('div'),b=f.querySelector('button[type=submit]'),msg=f.querySelector('.fmsg');row.className='f5row';b.textContent=btn;b.removeAttribute('style');
    f.elements.nick.closest('label').after(row);row.append(f.elements.nick.closest('label'),b);row.after(msg);f.querySelector('.fact').remove();
    const ft=document.createElement('div');ft.className='f5f';ft.append(...f.querySelectorAll('.small'));f.append(ft);
    p.append(f);s.append(pg.querySelector('.fbk'),sg,p,...side);const w=document.createElement('div');w.className='f5w';w.append(s);pg.replaceChildren(w);pg.classList.add('f5')};

  // 本月糞作獎盃：這個月糞作指數最高的一款；這個月還沒有，就放今年最高的
  const kv=r=>r.sc&&r.sc.kuso!=null?+r.sc.kuso:r.f!=null?r.f*2:0,now=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
  const best=p=>arr(window.FWR).filter(r=>r&&String(r.d||'').startsWith(p)&&kv(r)>0).sort((a,b)=>kv(b)-kv(a))[0];
  const m=best(now.slice(0,7)),k=m||best(now.slice(0,4)),nm=k&&((FWG.G2||[]).concat(FWG.G||[]).find(g=>g.id===k.id)?.n||k.n);
  const cup=at('f5o f5cup',[64,217,270,288],nm?`<a class="f5tag" href="#kuso"><span>${m?'本月糞作獎盃':'今年糞作獎盃'}</span><b data-noi18n>${E(nm)}</b></a>`:'<p class="f5tag"><span>本月糞作獎盃</span><b>這個月還沒有得主</b></p>');
  // 收件進度：公開的許願，票數高的在前
  const W=arr(typeof WL!=='undefined'?WL:[]).filter(x=>x&&x.n&&x.st!=='不考慮').sort((a,b)=>(+b.v||0)-(+a.v||0)).slice(0,4);
  const pl=at('f5o f5plb',[1210,206,268,357],`<div class="f5pl" tabindex="0" role="group" aria-label="收件進度"><h3>收件進度</h3>${W.length?`<ol>${W.map(x=>`<li><b data-noi18n>${E(x.n)}</b><small><span>${E(x.st||'考慮中')}</span>${+x.v?`・${+x.v} 票`:''}</small></li>`).join('')}</ol>`:'<p>收件箱現在是空的，你寄的可能就是第一件。</p>'}<a href="#fans" data-f5wq>用查詢碼查我的投稿</a></div>`);
  room('wishform','糞作徵集收件處','捐一款糞作給伍輪','蓋章送件',[524,296,484,500],cup,pl);

  // 點唱機：大家點過的歌（匯出時已經照票數排好）
  const R=arr(typeof RQ!=='undefined'?RQ:[]).filter(x=>x&&x.t).slice(0,5);
  const jb=at('f5o f5jb',[1302,660,200,282],`<div class="f5sc"><ol${R.length?' tabindex="0" aria-label="大家點過的歌"':''}>${R.length?R.map(x=>`<li><span data-noi18n>${E(x.t)}</span>${x.a?`<small data-noi18n>${E(x.a)}</small>`:''}</li>`).join(''):'<li>等你來點第一首</li>'}</ol></div><p class="f5tag">大家點過的歌</p>`);
  const gm=at('f5o f5gm',[34,594,236,362],'<span class="f5tag">聽唱過的歌</span>','a');gm.href='#songs';
  room('songform','我想聽這首','點歌單','送上舞台',[622,234,392,436],gm,jb);

  // 「用查詢碼查我的投稿」：到紀念品店直接打開包裹單
  document.addEventListener('click',e=>{if(e.target.closest?.('[data-f5wq]'))setTimeout(()=>document.querySelector('#fans .sh-hot[data-go=wq]')?.click(),350)});
  // 蓋章送件：送出成功時在紙上蓋一個蠟印
  document.querySelectorAll('.f5 form[data-form] .fmsg').forEach(m=>new MutationObserver(()=>{const p=m.closest('.f5p');if(!/^收到了/.test(m.textContent)||p.querySelector('.f5seal'))return;
    const i=Object.assign(new Image(),{src:`assets/fans/${m.closest('form').dataset.form==='song'?'note':'poop'}.webp`,alt:'',className:'f5seal'});p.append(i);setTimeout(()=>i.remove(),4200)}).observe(m,{childList:true,characterData:true,subtree:true}));
})();
