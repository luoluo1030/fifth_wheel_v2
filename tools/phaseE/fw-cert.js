/* fw-cert（2026-12-31）：糞作鑑定證書。等級稱號、五項雷達圖（至少三項有分數才畫）、可以下載的證書。
   鑑定資料從 main.js 的 FWkuso.row 拿；等級稱號 FWkuso.lv 也在 main.js。 */
{const K=window.FWkuso,FW=window.FW;if(K&&FW){const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const COL=['#8f2430','#1f5f8b'],pt=(i,v,R)=>{const a=-Math.PI/2+i*Math.PI*2/5;return [Math.cos(a)*R*v/10,Math.sin(a)*R*v/10]};
  // 多邊形只連有分數的項目；分數不到三項就不畫（回傳 false）
  const radar=(x,cx,cy,R,rows)=>{const V=rows.map(r=>K.D.map(([k])=>K.val(r,k))),ok=V.map(v=>v.filter(n=>n!=null).length>=3);if(!ok[0])return false;x.save();x.translate(cx,cy);x.strokeStyle='#b99a63';x.lineWidth=2;
    for(const n of[2,4,6,8,10]){x.beginPath();for(let i=0;i<5;i++)x[i?'lineTo':'moveTo'](...pt(i,n,R));x.closePath();x.stroke()}
    x.textAlign='center';x.font='700 26px "Noto Sans TC",sans-serif';x.fillStyle='#4a2b26';for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,0);x.lineTo(...pt(i,10,R));x.stroke();const[a,b]=pt(i,13,R);x.fillText(K.D[i][1],a,b)}
    V.forEach((v,j)=>{if(!ok[j])return;x.strokeStyle=COL[j];x.lineWidth=5;x.setLineDash(j?[14,9]:[]);x.beginPath();let s=0;v.forEach((n,i)=>{if(n!=null)x[s++?'lineTo':'moveTo'](...pt(i,n,R))});x.closePath();x.globalAlpha=.16;x.fillStyle=COL[j];x.fill();x.globalAlpha=1;x.stroke();x.setLineDash([]);x.fillStyle=COL[j];v.forEach((n,i)=>{if(n!=null){x.beginPath();x.arc(...pt(i,n,R),7,0,7);x.fill()}})});x.restore();return true};
  const lines=(x,t,w,m)=>{const o=[];let l='';for(const c of String(t)){if(x.measureText(l+c).width>w&&l){o.push(l);l=c}else l+=c}if(l)o.push(l);if(o.length>m){o.length=m;o[m-1]=o[m-1].slice(0,-1)+'…'}return o};
  const draw=async(c,r)=>{const W=1400,H=990;c.width=W;c.height=H;const x=c.getContext('2d'),n=K.name(r),mate=K.rows.find(o=>String(o.id)===String(r.id)&&o.who!==r.who),v=K.val(r,'kuso');
    const g=x.createRadialGradient(W/2,H/2,200,W/2,H/2,900);g.addColorStop(0,'#fff8e4');g.addColorStop(1,'#f0dbaa');x.fillStyle=g;x.fillRect(0,0,W,H);
    const gd=x.createLinearGradient(0,0,W,H);['#8a5d16','#f3d27a','#a9791f','#ffe9a8','#8a5d16'].forEach((q,i)=>gd.addColorStop(i/4,q));x.strokeStyle=gd;x.lineWidth=22;x.strokeRect(26,26,W-52,H-52);x.lineWidth=4;x.strokeRect(52,52,W-104,H-104);
    x.textBaseline='middle';x.fillStyle='#3a1d10';x.textAlign='center';x.font='900 72px "Noto Sans TC",sans-serif';x.fillText('糞作鑑定證書',W/2,130);x.font='700 24px "Noto Sans TC",sans-serif';x.fillText(`FIFTH WHEEL 伍輪糞作鑑定所　編號 ${K.no(r)}`,W/2,190);
    x.textAlign='left';x.font='900 50px "Noto Sans TC",sans-serif';let y=275;for(const t of lines(x,n,690,2)){x.fillText(t,100,y);y+=62}
    x.font='700 28px "Noto Sans TC",sans-serif';x.fillStyle='#6b4526';x.fillText(`鑑定人　${r.who||'伍輪'}`,100,y+6);x.fillText(`鑑定日期　${r.d?r.d.replace(/-/g,'/'):'沒有記錄'}${r.ver?`　${r.ver}`:''}`,100,y+50);y+=112;
    const lv=K.lv(v);x.fillStyle='#8f2430';x.font='900 40px "Noto Sans TC",sans-serif';x.fillText(lv?`鑑定等級：${lv}`:'鑑定等級：未評分',100,y);if(lv){x.font='700 20px "Noto Sans TC",sans-serif';x.fillStyle='#8d7350';x.fillText('伍輪自訂評級，純屬娛樂',100,y+38)}y+=92;
    x.fillStyle='#3a1d10';x.font='700 28px "Noto Sans TC",sans-serif';K.D.forEach(([k,l],i)=>{const X=100+(i%2)*350,Y=y+Math.floor(i/2)*48,s=K.val(r,k);x.fillText(l,X,Y);x.font='900 30px "Noto Sans TC",sans-serif';x.fillText(s==null?'未評分':`${s}／10`,X+150,Y);x.font='700 28px "Noto Sans TC",sans-serif'});y+=172;
    x.font='700 26px "Noto Sans TC",sans-serif';x.fillStyle='#4a2b26';x.fillText('鑑定結論',100,y);x.font='500 26px "Noto Sans TC",sans-serif';lines(x,r.s||'鑑定人還沒寫結論。',690,3).forEach((t,i)=>x.fillText(t,100,y+44+i*40));
    const two=mate&&K.D.filter(([k])=>K.val(mate,k)!=null).length>=3,R=radar(x,1080,462,165,two?[r,mate]:[r]);
    if(!R){const im=await FW.loadImg(K.pic(r));if(im){const w=440,h=w*im.height/im.width;x.drawImage(im,860,290,w,h);x.strokeStyle='#8a5d16';x.lineWidth=6;x.strokeRect(860,290,w,h)}x.textAlign='center';x.font='700 22px "Noto Sans TC",sans-serif';x.fillStyle='#8d7350';x.fillText(`只有 ${K.D.filter(([k])=>K.val(r,k)!=null).length} 項有評分，不畫五項圖`,1080,540)}
    else if(two){x.textAlign='center';x.font='700 24px "Noto Sans TC",sans-serif';x.fillStyle=COL[0];x.fillText(`實線　${r.who}`,980,690);x.fillStyle=COL[1];x.fillText(`虛線　${mate.who}`,1180,690)}
    const sl=await FW.loadImg('assets/museum/ks_poop.webp');x.save();x.translate(1130,786);x.rotate(-.18);if(sl){const h=190*sl.height/sl.width;x.drawImage(sl,-95,-h/2,190,h)}x.restore();x.textAlign='center';x.fillStyle='#8f2430';x.font='900 28px "Noto Sans TC",sans-serif';x.fillText('伍輪鑑定專用章',1130,898)};
  FW.ren.cert=[async({no})=>{const r=K.rows.flatMap(K.vers).find(r=>K.no(r)===no);if(!r)return null;const c=document.createElement('canvas');await draw(c,r);return c}];
  let d;const show=async r=>{if(!d){d=document.createElement('dialog');d.className='fw-dlg fw-cert';d.setAttribute('aria-label','糞作鑑定證書');document.body.append(d);
      d.addEventListener('click',async e=>{if(e.target===d||e.target.closest('[data-cx]'))return d.close();const b=e.target.closest('[data-cs]');if(b)FW.give(b,'cert',K.no(d.r),'鑑定證書：'+K.name(d.r),{no:K.no(d.r)},FW.fname('鑑定證書',K.name(d.r)))})}
    d.r=r;d.innerHTML=`<canvas role="img" aria-label="${E(`${K.name(r)} 的鑑定證書，鑑定人${r.who||'伍輪'}，${K.D.map(([k,l])=>l+(K.val(r,k)==null?'未評分':K.val(r,k)+' 分')).join('，')}`)}"></canvas><p class="fw-act"><button class="btn p" type="button" data-cs>下載證書</button><button class="btn" type="button" data-cx>關閉</button></p>`;
    await document.fonts?.ready;await draw(d.querySelector('canvas'),r);if(!d.open)d.showModal()};
  document.addEventListener('click',e=>{const b=e.target.closest('[data-kcert]');if(b){const r=K.vers(K.rows[+b.dataset.kcert]||{})[+b.dataset.kcv||0];if(r?.id)show(r)}})}}
