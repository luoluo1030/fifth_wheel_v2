/* fw-schedlog（2026-12-31，外部精修 R08-12）：週表頁的「行車異動公告」。資料 schedlog.json 由 tools/phase6/gen_schedlog.py 比對週表產生。
   - 這週的週表和未來 30 天：改時間的保留原本的時間（刪除線），新來賓標「新加入」，加開、恢復也標出來
   - 公告：每一場的異動照先後列出來，最新的在最上面；停播、恢復也看得到前因後果 */
{const E=FWK.E,at=document.querySelector('#schedule .bf'),en=()=>FWK.lang()==='en';
  if(at){const M=Object.fromEntries(FWK.A(()=>MEMS).map(m=>[m.k,String(m.name||'').split('・')[0]||m.k]));M.w='伍輪全員';
    const mock=FWK.q.get('sldemo')==='1',tpe=FWK.tpe(),K={time:'改時間',cancel:'停駛',back:'恢復行駛',game:'換節目',guest:'新加入',add:'加開班次'};
    const box=document.createElement('div');box.className='sl-box';box.hidden=true;at.before(box);let L=[];
    const md=d=>`${+d.slice(5,7)}/${+d.slice(8,10)}（${'日一二三四五六'[new Date(d+'T00:00Z').getUTCDay()]}）`,tm=t=>t?`<span class="lat">${E(t)}</span>`:'<span>未定</span>';
    const line=x=>({time:()=>`<del>${tm(x.a)}</del> → <b>${tm(x.b)}</b>`,cancel:()=>`<span>這場停播</span>${x.a?` <del>${tm(x.a)}</del>`:''}`,back:()=>`<span>照常開台</span> <b>${tm(x.b)}</b>`,game:()=>`<del data-noi18n>${E(x.a||'—')}</del> → <b data-noi18n>${E(x.b||'—')}</b>`,guest:()=>`<b data-noi18n>${E(x.b)}</b>`,add:()=>`<b>${tm(x.b)}</b>`}[x.k]?.()||'');
    const draw=()=>{const G=new Map();for(const x of L){if(x.d<tpe||!K[x.k])continue;const k=x.d+'|'+x.who;G.set(k,[...(G.get(k)||[]),x])}
      box.hidden=!G.size;if(!G.size)return;
      box.innerHTML=`<h4>行車異動公告</h4><ul>${[...G].sort((a,b)=>b[1].at(-1).at.localeCompare(a[1].at(-1).at)).map(([k,X])=>{const z=X.at(-1);
        return `<li class="${z.k==='cancel'?'cx':z.k==='add'?'ad':''}"><p><b>${md(z.d)}</b> <span>${E(M[z.who]||'伍輪')}</span>　<span data-noi18n>${E(z.g||'')}</span></p><ol>${X.map(x=>`<li><time datetime="${x.at}:00+08:00">${+x.at.slice(5,7)}/${+x.at.slice(8,10)} ${x.at.slice(11)}</time><i>${K[x.k]}</i><span>${line(x)}</span></li>`).join('')}</ol></li>`}).join('')}</ul><p class="small">時間都是台北時間。訂閱行事曆的人不用重新訂閱，場次會自己更新。</p>`};
    // 週表和未來 30 天的每一列：data-sd＝日期|誰|時間
    const mark=()=>document.querySelectorAll('#week [data-sd],#sch30 [data-sd]').forEach(r=>{if(r.dataset.sl)return;r.dataset.sl=1;const [d,w,t]=r.dataset.sd.split('|'),X=L.filter(x=>x.d===d&&x.who===w);if(!X.length)return;
      const T=X.filter(x=>x.k==='time'||x.k==='back'),hit=T.findLast(x=>x.b===t),tt=r.querySelector('.t,.s30t'),b=r.querySelector('.w>b,.s30g');
      if(hit&&!/\bcx/.test(r.className)){let a=t;for(let i=T.indexOf(hit);i>=0;i--)if(T[i].b===a&&T[i].a!=null)a=T[i].a;if(a&&a!==t)tt?.insertAdjacentHTML('afterbegin',`<del class="sl-o">${E(a)}</del>`)}
      const tag=x=>b?.insertAdjacentHTML('afterbegin',`<span class="sl-t">${x}</span>`),z=X.at(-1);if(X.some(x=>x.k==='add'&&x.b===t)&&z.k!=='cancel')tag('加開');if(X.findLast(x=>/^(time|cancel|back|add)$/.test(x.k))?.k==='back')tag('恢復');
      const gs=X.filter(x=>x.k==='guest').map(x=>x.b),p=r.querySelector('.pp:last-of-type');if(gs.length&&b){const h=`<span class="sl-g"><i>新加入</i> <span data-noi18n>${gs.map(E).join('、')}</span></span>`;(p||r.querySelector('.w,.s30g')).insertAdjacentHTML(p?'afterend':'beforeend',h)}});
    const wk=document.getElementById('week');new MutationObserver(mark).observe(wk,{childList:true});
    let done=0;const load=async()=>{if(done||location.hash!=='#schedule')return;done=1;
      if(mock){const r=document.querySelector('#week [data-sd]')?.dataset.sd.split('|');if(r){const [d,who,t]=r,g='示範節目';L=[{at:'2026-12-30T12:00',d,who,k:'time',a:'19:00',b:'21:30',g},{at:'2026-12-30T15:00',d,who,k:'cancel',a:'21:30',g},{at:'2026-12-30T18:00',d,who,k:'back',a:'21:30',b:t,g},{at:'2026-12-30T18:05',d,who,k:'guest',b:'CC',g}]}}
      else try{const r=await fetch('schedlog.json',{cache:'no-cache'});if(!r.ok)throw 0;const o=await r.json();L=(Array.isArray(o.log)?o.log:[]).filter(x=>x&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&typeof x.at==='string')}catch(e){done=0;return}
      draw();mark()};
    addEventListener('hashchange',load);load();
    FWK.en({'行車異動公告':'Schedule changes','改時間':'New time','停駛':'Cancelled','恢復行駛':'Back on','換節目':'New show','新加入':'Just joined','加開班次':'Extra stream','這場停播':'This stream is off','照常開台':'Streaming as planned at','加開':'Extra','恢復':'Back on','時間都是台北時間。訂閱行事曆的人不用重新訂閱，場次會自己更新。':'All times are Taipei time. If you subscribe to the calendar, streams update by themselves.'})}
}
