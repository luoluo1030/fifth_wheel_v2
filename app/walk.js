/* fw-walk（2026-12-31）：三分鐘參觀路線：認識成員 → 看一支精華 → 拜訪小夥伴 → 領紀念卡。
   從博物館大廳開始，畫面下方一條導覽列帶路；可以跳過、離開再接著走（進度存在這台裝置）。跳過的站不會寫進紀念卡。 */
{const FW=window.FW,K='fw-walk',at=document.querySelector('#museum .lb-way');
  if(at&&FW){const HLok=(()=>{try{return HL.some(c=>/^https:/.test(c?.url||''))}catch(e){return false}})();
    const S=[['認識成員','看看伍輪是誰','#crew',/^#(crew|m\/[ln]|m-[ln])/,'約 30 秒'],
      HLok?['看一支精華','挑一支短片來看','#clips',/^#clips/,'約 60 秒']:['看看週表','這週什麼時候開台','#schedule',/^#schedule/,'約 60 秒'],
      ['拜訪小夥伴','點一隻動物，看牠的檔案','#pets',/^#pets?(\/|$)/,'約 60 秒']];
    const tpe=()=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date());
    const get=()=>{try{const o=JSON.parse(localStorage.getItem(K));if(o&&o.i>=0&&o.i<=S.length&&Array.isArray(o.v))return o}catch(e){}return null};
    const set=o=>{try{o?localStorage.setItem(K,JSON.stringify(o)):localStorage.removeItem(K)}catch(e){}};
    let st=get(),bar=null,run=false;
    const btn=document.createElement('button');btn.type='button';btn.className='btn';btn.dataset.wk='go';at.append(btn);
    const lab=()=>{const n=st&&st.i<S.length?`接著走三分鐘路線（${st.i+1}／${S.length} 站）`:st?'領三分鐘路線的紀念卡':'三分鐘參觀路線';if(btn.textContent!==n)btn.textContent=n};
    const draw=()=>{lab();if(!run){bar?.remove();bar=null;return}if(!bar){bar=document.createElement('div');bar.id='fw-walk';bar.setAttribute('role','region');bar.setAttribute('aria-label','三分鐘參觀路線');document.body.append(bar)}
      const i=st.i,s=S[i];
      bar.innerHTML=s?`<p><small>第 ${i+1} 站，共 ${S.length} 站・${s[4]}</small><b>${s[0]}</b><span>${s[1]}</span></p><div>${s[3].test(location.hash)?'':'<button class="btn" type="button" data-wk="here">帶我去</button>'}<button class="btn p" type="button" data-wk="next">${i===S.length-1?'看完了，領紀念卡':'看完了，下一站'}</button><button class="btn" type="button" data-wk="skip">跳過</button><button class="btn" type="button" data-wk="bye">先離開</button></div>`
        :`<p><small>${st.v.length?`走過 ${st.v.length} 站`:'這次每一站都跳過了'}</small><b>${st.v.length?'謝謝參觀，這是你的紀念卡':'紀念卡要至少看一站才能領'}</b></p><div>${st.v.length?'<button class="btn p" type="button" data-wk="card">下載紀念卡</button>':''}<button class="btn" type="button" data-wk="again">重新走一次</button><button class="btn" type="button" data-wk="end">結束</button></div>`};
    const to=i=>{st.i=i;set(st);const s=S[i];if(s&&!s[3].test(location.hash))location.hash=s[2];draw();if(!s&&st.v.length)FW.confetti?.(1800)};
    FW.ren.walk=[async({d,id,v,n,pc})=>{const st={d,v},p={id},[c,x]=FW.cardBase(1080,1080,'伍輪參觀紀念卡');const cv=await FW.loadImg(`assets/shop/pc${pc}.webp`);
      x.font='900 64px "Noto Sans TC",sans-serif';x.fillText('三分鐘參觀路線',60,220);x.font='700 34px "Noto Sans TC",sans-serif';x.fillStyle='#5e5246';x.fillText(`${st.d.replace(/-/g,'/')}　護照 ${p.id}`,60,290);
      n.forEach((s,i)=>{const on=st.v.includes(i),Y=400+i*150;x.fillStyle=on?'#ffd23f':'#eee4d0';x.beginPath();x.arc(110,Y,44,0,7);x.fill();x.lineWidth=5;x.strokeStyle=on?'#1b1410':'#b9ab92';x.stroke();x.fillStyle=on?'#1b1410':'#8d8069';x.textAlign='center';x.font='900 40px "Noto Sans TC",sans-serif';x.fillText(on?'✓':'–',110,Y+3);x.textAlign='left';x.font='900 46px "Noto Sans TC",sans-serif';x.fillText(s,190,Y-14);x.font='700 28px "Noto Sans TC",sans-serif';x.fillText(on?'參觀過':'這次沒有去',190,Y+36)});
      if(cv){x.save();x.translate(840,560);x.rotate(.1);x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=24;x.shadowOffsetY=12;x.drawImage(cv,-144,-181,288,362);x.restore()}
      x.fillStyle='#1b1410';x.font='900 40px "Noto Sans TC",sans-serif';x.fillText(st.v.length===n.length?'全部走完，下次再來玩！':'下次再來看沒去過的地方！',60,900);x.font='700 26px "Noto Sans TC",sans-serif';x.fillText('luoluo1030.github.io/fifth_wheel_v2',60,980);
      return c}];
    const card=b=>{const p=FW.pass.get();return FW.give(b,'walk',st.d,'三分鐘參觀路線',{d:st.d,id:p.id,v:st.v,n:S.map(s=>s[0]),pc:FW.pass.coverAt(p)},FW.fname('參觀紀念卡',p.id))};
    const begin=()=>{st={i:0,v:[],d:tpe()};set(st)};
    document.addEventListener('click',e=>{const b=e.target.closest('[data-wk]');if(!b)return;const k=b.dataset.wk;
      if(k==='go'){if(!st)begin();run=true;to(st.i)}
      else if(k==='here')location.hash=S[st.i][2];
      else if(k==='next'){if(!S[st.i][3].test(location.hash)){location.hash=S[st.i][2];return}if(!st.v.includes(st.i))st.v.push(st.i);to(st.i+1)}
      else if(k==='skip')to(st.i+1);
      else if(k==='bye'){run=false;draw()}
      else if(k==='again'){begin();to(0)}
      else if(k==='end'){st=null;set(null);run=false;draw()}
      else if(k==='card')card(b)});
    addEventListener('hashchange',()=>{if(run)draw()});lab()}
}
