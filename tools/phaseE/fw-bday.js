/* fw-bday（2026-12-31，外部精修 R06-11）：小夥伴生日派對。台灣日期和生日同月同日的那一天，起居室掛彩旗、壽星戴生日帽，
   多一塊派對看板：幾歲、歷年照片（每年一張，只有一年就只放現有的）、寫祝福（帶到匿名提問箱）、當日紀念章（一隻一年一枚，不重複）。
   平常只有一行「下一位壽星」。有回到星星的日子（rip）的不辦派對。?bday=MM-DD 可以預覽別天（預覽不發紀念章） */
{const {E,A,q,tpe,imgA}=FWK,PV=/^\d\d-\d\d$/.test(q.get('bday')||'')?q.get('bday'):'';
  const P=A(()=>PETS).filter(p=>/^\d{4}-\d\d-\d\d$/.test(p.bday||'')&&!p.rip),PH=A(()=>PPH),leap=y=>y%4===0&&y%100!==0||y%400===0;
  // 2/29 出生的，平年在 2/28 慶生
  const day=(p,y)=>{const m=p.bday.slice(5);return m==='02-29'&&!leap(y)?'02-28':m};
  const T=()=>{const t=tpe();return PV?t.slice(0,5)+PV:t},stars=(t=T())=>P.filter(p=>day(p,+t.slice(0,4))===t.slice(5)&&p.bday<=t);
  const age=(p,t=T())=>+t.slice(0,4)-+p.bday.slice(0,4),say=n=>n?`滿 ${n} 歲`:'今天出生';
  const years=p=>{const o={};for(const x of PH)if(x.pet===p.id&&x.src&&/^\d{4}/.test(x.d||'')){const y=x.d.slice(0,4);if(!o[y]||x.d>o[y].d)o[y]=x}return Object.values(o).sort((a,b)=>a.d.localeCompare(b.d))};
  const next=()=>{const t=T(),y=+t.slice(0,4),L=P.flatMap(p=>[y,y+1].map(Y=>[p,`${Y}-${day(p,Y)}`])).filter(([p,d])=>d>t&&d>p.bday).sort((a,b)=>a[1].localeCompare(b[1])),d=L[0]?.[1];return d?{d,n:Math.round((Date.parse(d)-Date.parse(t))/864e5),L:L.filter(x=>x[1]===d).map(x=>x[0])}:null};
  FW.ren.bday=[async({i,y,n,a})=>{const [c,x]=FW.cardBase(1080,1080,'小夥伴生日紀念章'),p=A(()=>PETS).find(p=>p.id===i),im=p?.cover&&await FW.loadImg(p.cover),F=(w,s)=>{x.font=`${w} ${s}px "Noto Sans TC",sans-serif`};
    x.save();x.translate(540,520);x.textAlign='center';x.fillStyle='#8f2430';x.beginPath();for(let k=0;k<48;k++){const r=k%2?322:300,b=k*Math.PI/24;x[k?'lineTo':'moveTo'](Math.cos(b)*r,Math.sin(b)*r)}x.closePath();x.fill();x.strokeStyle='#ffd97a';x.lineWidth=10;x.beginPath();x.arc(0,0,276,0,7);x.stroke();
    x.beginPath();x.arc(0,0,262,0,7);x.clip();x.fillStyle='#fdf3dd';x.fillRect(-270,-270,540,540);if(im){const s=Math.max(524/im.naturalWidth,524/im.naturalHeight);x.drawImage(im,-im.naturalWidth*s/2,-im.naturalHeight*s/2,im.naturalWidth*s,im.naturalHeight*s)}x.restore();
    x.textAlign='center';x.fillStyle='#1b1410';F(900,60);x.fillText(FW.fitText(x,`${n} 生日快樂`,960),540,920);F(700,34);x.fillStyle='#5e5246';x.fillText(`${a?`滿 ${a} 歲・`:''}${y} 年`,540,980);return c}];
  const pets=document.getElementById('pets'),box=document.createElement('section');box.className='bd-box';box.setAttribute('aria-label','小夥伴生日');pets?.querySelector('.lede')?.after(box);
  const has=(p,y)=>!!FW.pass.get().kp.s[`bday:${p.id}-${y}`];
  const draw=()=>{const t=T(),y=t.slice(0,4),S=stars(t),N=next();
    document.querySelectorAll('.bd-hat').forEach(e=>e.classList.remove('bd-hat'));pets?.classList.toggle('bd-on',!!S.length);
    for(const p of S)document.querySelectorAll(`#pets :is(.lr-cat,.rp-t)[data-pet="${CSS.escape(p.id)}"]`).forEach(e=>e.classList.add('bd-hat'));
    box.innerHTML=S.length?`<i class="bd-fl" aria-hidden="true"></i><div class="bd-p"><h3>${S.length>1?`今天有 ${S.length} 位壽星`:'今天是生日派對'}</h3>${S.map(p=>{const Y=years(p);return`<article data-bd="${E(p.id)}"><div class="bd-ph">${Y.length>1?Y.slice(-4).map(x=>`<figure><img ${imgA(x.src,'180px')} alt="${E(p.name)}，${x.d.slice(0,4)} 年"><figcaption>${x.d.slice(0,4)}</figcaption></figure>`).join(''):p.cover?`<figure><img ${imgA(p.cover,'180px')} alt="${E(p.name)}"></figure>`:''}</div>
      <div><h4><span data-noi18n>${E(p.name)}</span> <small>${say(age(p,t))}</small></h4><p class="fw-act"><button type="button" class="btn p" data-bdw>寫一句生日祝福</button><button type="button" class="btn" data-bds${PV?' disabled':''}>${has(p,y)?'再下載一次紀念章':'領今天的紀念章'}</button><a class="btn" href="#pet/${encodeURIComponent(p.id)}">看牠的檔案</a></p></div></article>`}).join('')}<p class="small">祝福會寄到匿名提問箱，開台時可能會唸出來。紀念章收在紀念品櫃，一年一枚。</p></div>`
      :N?`<p class="bd-n"><b>下一位壽星</b> <span data-noi18n>${N.L.map(p=>E(p.name)).join('、')}</span>　<span>${+N.d.slice(5,7)}/${+N.d.slice(8)}，還有 ${N.n} 天</span></p>`:'';pet()};
  const pet=()=>{document.querySelector('#petp .bd-n')?.remove();const h=location.hash;if(!h.startsWith('#pet/'))return;const id=decodeURIComponent(h.slice(5)),p=stars().find(p=>p.id===id);if(p)document.querySelector('#petp .pthero')?.insertAdjacentHTML('beforebegin',`<p class="bd-n"><b>今天是牠的生日</b> <span>${say(age(p))}</span>　<a href="#pets">去小夥伴之家的派對</a></p>`)};
  box.addEventListener('click',async e=>{const p=P.find(p=>p.id===e.target.closest('[data-bd]')?.dataset.bd),b=e.target.closest('button');if(!p||!b)return;const y=T().slice(0,4);
    if('bdw' in b.dataset){FW.ask?.pre(`給${p.name}的生日祝福：`);location.hash='#ask'}
    if('bds' in b.dataset){const r=await FW.give(b,'bday',p.id+'-'+y,`${p.name} ${y} 生日紀念章`,{i:p.id,y,n:p.name,a:age(p)},FW.fname('生日紀念章',p.name,y));if(r==='shared'||r==='saved')setTimeout(()=>{b.textContent='再下載一次紀念章'},2600)}});
  let d0=T();if(P.length){draw();addEventListener('hashchange',()=>{if(d0!==T()){d0=T();draw()}else setTimeout(pet)});setInterval(()=>{if(d0!==T()){d0=T();draw()}},6e4)}
  window.FWbday={stars,next,years};
  FWK.en({'小夥伴生日':'Pet birthdays','今天是生日派對':"It's party day",'今天出生':'Born today','寫一句生日祝福':'Send a birthday wish','領今天的紀念章':"Get today's stamp",'再下載一次紀念章':'Download the stamp again','看牠的檔案':'See profile','祝福會寄到匿名提問箱，開台時可能會唸出來。紀念章收在紀念品櫃，一年一枚。':'Wishes go to the anonymous question box and may be read on stream. The stamp is kept in your cabinet, one per year.','下一位壽星':'Next birthday','今天是牠的生日':'Happy birthday today','去小夥伴之家的派對':'Join the party in the Pets\' Home'},
    [[/^今天有 (\d+) 位壽星$/,(m,a)=>`${a} birthdays today`],[/^滿 (\d+) 歲$/,(m,a)=>`turns ${a}`],[/^(\d+\/\d+)，還有 (\d+) 天$/,(m,a,b)=>`${a}, in ${b} day${b==='1'?'':'s'}`]])}
