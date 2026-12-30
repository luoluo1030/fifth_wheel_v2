/* 📄 每日穿搭 PDF 匯入（2026-12-19）：讀 ChatGPT 產生的「每日穿搭 LUOLUO / STYLE JOURNAL」三頁 PDF，
   回傳穿搭欄位＋主圖、對照圖、美感練習示意圖（Blob），給後台穿搭表單自動填入。
   - 第 1 頁：日期、LOOK 編號、主題、副標、引言、配色練習（色名＋顏色＋說明）、妝髮搭配、3 個細節重點（從主圖裁切的位置）、AI 聲明
   - 第 2 頁：單品清單（類別、品牌、品名、顏色及尺寸、連結）、試穿筆記與身形（身高體重三圍，使用者 2026-12-19 同意公開）；價格、合計、運費優惠不匯入
   - 第 3 頁：對照標題與說明、左邊原圖、兩邊的說明與配色、美感練習（題目、選項、示意圖、答案）
   - 2026-12-26 起 ChatGPT 換了排版（妝髮與穿法、「試穿時，先看這三處」、選項寫成「A / …」＋下一行說明），新舊兩種都要能讀
   - 2026-12-28 起又換了一次：顏色和尺寸拆成上下兩行、折扣寫在品牌後面或自己一格、美感練習用一排色票或圖說（沒有 A/B 字母）
   pdf.js 從 jsdelivr 載入（只有按「匯入 PDF」時才載入）；測試時可設 window.FW_PDFJS 指到本機的 pdf.mjs。 */
window.ofPdfImport=async function(file){
  const base=window.FW_PDFJS||'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs';
  const pdfjs=await import(base);pdfjs.GlobalWorkerOptions.workerSrc=base.replace(/pdf(\.min)?\.mjs$/,'pdf.worker$1.mjs');
  const doc=await pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer())}).promise;
  const OPS=pdfjs.OPS,out={items:[],colors:[],tips:[],fits:[],sopt:[]},blobs={};
  const ascii=s=>/[\x21-\x7e]$/.test(s),asciiS=s=>/^[\x21-\x7e]/.test(s);
  // 文字：同一行（y 差 2 以內）依 x 排，距離大於 14 就當成不同欄
  const read=async p=>{const tc=await p.getTextContent();return tc.items.filter(t=>t.str&&t.str.trim()).map(t=>({x:t.transform[4],y:t.transform[5],fs:Math.abs(t.transform[0])||Math.abs(t.transform[3]),w:t.width,s:t.str}))};
  const join=a=>{a=[...a].sort((p,q)=>p.x-q.x);let s='',end=null,last='';for(const t of a){const gap=end==null?0:t.x-end;if(s&&gap>t.fs*.18&&(ascii(last)||asciiS(t.s)))s+=' ';s+=t.s;end=t.x+t.w;last=t.s}return s.replace(/\s+/g,' ').trim()};
  const lines=(T,f=()=>true)=>{const L=[];for(const t of T.filter(f).sort((a,b)=>b.y-a.y||a.x-b.x)){let l=L.find(l=>Math.abs(l.y-t.y)<2);if(!l)L.push(l={y:t.y,t:[]});l.t.push(t)}
    for(const l of L){l.t.sort((a,b)=>a.x-b.x);l.cells=[];let c=null;for(const t of l.t){if(!c||t.x-c.end>14)l.cells.push(c={x:t.x,t:[],end:0});c.t.push(t);c.end=Math.max(c.end,t.x+t.w)}
      l.cells.forEach(c=>{c.s=join(c.t);c.fs=Math.max(...c.t.map(t=>t.fs))});l.s=join(l.t);l.x=l.t[0].x;l.fs=Math.max(...l.t.map(t=>t.fs))}return L};
  const sp=s=>s.replace(/\s+/g,'');
  // 圖：記錄每次畫圖時的裁切框與位置，以及圓點的填色
  const graphics=async p=>{const ops=await p.getOperatorList();const imgs=[],dots=[];let clip=null,ctm=[1,0,0,1,0,0],fill=null,st=[];
    const mul=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
    let lastRect=null;
    ops.fnArray.forEach((f,j)=>{const a=ops.argsArray[j];
      if(f===OPS.save)st.push([ctm,clip,fill]);else if(f===OPS.restore)[ctm,clip,fill]=st.pop()||[[1,0,0,1,0,0],null,null];
      else if(f===OPS.transform)ctm=mul(ctm,a);
      else if(f===OPS.setFillRGBColor){const c=typeof a==='string'?a:'#'+[0,1,2].map(i=>(+a[i]).toString(16).padStart(2,'0')).join('');fill=c}
      else if(f===OPS.constructPath){const [cmds,args]=a;if(cmds.length===1&&cmds[0]===OPS.rectangle){lastRect=[args[0]*ctm[0]+ctm[4],args[1]*ctm[3]+ctm[5],args[2]*ctm[0],args[3]*ctm[3]]}
        else{lastRect=null;if(cmds.length===5&&cmds[0]===OPS.moveTo){const xs=[],ys=[];for(let i=0;i<args.length;i+=2){xs.push(args[i]);ys.push(args[i+1])}
          const w=Math.max(...xs)-Math.min(...xs),h=Math.max(...ys)-Math.min(...ys);if(w>4&&w<20&&Math.abs(w-h)<1)dots.push({x:(Math.max(...xs)+Math.min(...xs))/2*ctm[0]+ctm[4],y:(Math.max(...ys)+Math.min(...ys))/2*ctm[3]+ctm[5],c:fill})}}}
      else if(f===OPS.clip||f===OPS.eoClip){if(lastRect)clip=lastRect}
      else if(f===OPS.paintImageXObject)imgs.push({name:a[0],w:a[1],h:a[2],m:ctm.slice(),clip})});
    return {imgs,dots}};
  // 把頁面上一塊區域（PDF 座標 x,y,w,h，y 往上）畫成圖片；寬度約 tw 像素
  const shot=async(pg,H,[x,y,w,h],tw,type='image/jpeg')=>{const sc=Math.min(6,Math.max(1,tw/w)),vp=pg.getViewport({scale:sc});const cv=document.createElement('canvas');cv.width=Math.ceil(vp.width);cv.height=Math.ceil(vp.height);
    await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;const c2=document.createElement('canvas');c2.width=Math.round(w*sc);c2.height=Math.round(h*sc);
    c2.getContext('2d').drawImage(cv,x*sc,(H-y-h)*sc,c2.width,c2.height,0,0,c2.width,c2.height);return new Promise(r=>c2.toBlob(r,type,.92))};
  const near=(dots,y,x0,x1)=>dots.filter(d=>Math.abs(d.y-y)<8&&d.x>=x0&&d.x<x1&&d.c).sort((a,b)=>a.x-b.x).map(d=>d.c);
  const P=[];for(let i=1;i<=doc.numPages;i++){const p=await doc.getPage(i);P.push({p,T:await read(p),G:await graphics(p),H:p.getViewport({scale:1}).height})}
  const all=P.map(x=>x.T.map(t=>t.s).join(''));
  // ---------- 第 1 頁：今日造型 ----------
  const p1=P[0],T1=p1.T,top=T1.filter(t=>t.y>p1.H-60);
  const dm=sp(join(top)).match(/(20\d\d)\/(\d{1,2})\/(\d{1,2})/);if(dm)out.d=`${dm[1]}-${dm[2].padStart(2,'0')}-${dm[3].padStart(2,'0')}`;
  const R=T1.filter(t=>t.x>=380&&t.y>150&&t.y<p1.H-60),big=R.reduce((a,t)=>t.fs>(a?.fs||0)?t:a,null);
  if(big&&/^\d+$/.test(sp(big.s)))out.no=sp(big.s);
  const RL=lines(R,t=>t!==big&&!/^L?O?O?K?$/.test(sp(t.s))||t.fs>12);
  const tl=RL.filter(l=>l.fs>=22&&l!==undefined&&!(big&&l.t.includes(big)));out.t=tl.map(l=>l.s).join('').slice(0,60);
  const hdr=k=>RL.find(l=>sp(l.s)===k);const hC=hdr('配色練習'),hH=RL.find(l=>/^妝髮/.test(sp(l.s))&&l.s.length<=8&&(!hC||l.y<hC.y));
  const afterT=RL.filter(l=>tl.length&&l.y<tl[tl.length-1].y&&(!hC||l.y>hC.y));
  if(afterT.length){out.sub=afterT[0].s.slice(0,60);out.note=afterT.slice(1).map(l=>l.s).join('').slice(0,600)}
  if(hC){const CL=RL.filter(l=>l.y<hC.y&&(!hH||l.y>hH.y)),nx=Math.min(...CL.map(l=>l.x)),dx=Math.min(...CL.flatMap(l=>l.t.map(t=>t.x)).filter(x=>x>nx+25));
    for(const l of CL){const c=near(p1.G.dots,l.y+3,380,l.x);out.colors.push({n:join(l.t.filter(t=>t.x<dx-2)).slice(0,12),x:join(l.t.filter(t=>t.x>=dx-2)).slice(0,60),h:c[0]||''})}}
  if(hH)out.hair=RL.filter(l=>l.y<hH.y).map(l=>l.s).join('').slice(0,300);
  // 細節重點：兩位數編號＋標題，下一行說明；裁切框來自同一 x 的主圖裁切
  const imgs1=p1.G.imgs.filter(m=>m.clip),main=imgs1.reduce((a,m)=>m.clip[2]*m.clip[3]>(a?a.clip[2]*a.clip[3]:0)?m:a,null);
  const nums=T1.filter(t=>/^\d{2}$/.test(sp(t.s))&&t.fs>=12&&t.y<200&&t.y>70).sort((a,b)=>a.x-b.x);
  for(const n of nums){const tt=join(T1.filter(t=>Math.abs(t.y-n.y)<2&&t.x>n.x&&t.x<n.x+175&&t!==n));const dx=lines(T1,t=>t.y<n.y-4&&t.y>n.y-45&&t.x>=n.x-2&&t.x<n.x+180).map(l=>l.s).join('');
    const im=imgs1.find(m=>m!==main&&m.name===main?.name&&Math.abs(m.clip[0]-n.x)<6);let cr=null;
    if(im){const [cx,cy,cw,ch]=im.clip,[W,,,Hh,E,F]=im.m;cr={x:+((cx-E)/W).toFixed(4),y:+((F+Hh-(cy+ch))/Hh).toFixed(4),w:+(cw/W).toFixed(4),h:+(ch/Hh).toFixed(4)}}
    out.tips.push({t:tt.slice(0,30),x:dx.slice(0,120),...(cr?{cr}:{})})}
  const disc=lines(T1,t=>t.y<90&&t.y>40).find(l=>/AI|示意|合成/.test(l.s));if(disc)out.disc=disc.cells[0].s.slice(0,200);
  if(main)blobs.img=await shot(p1.p,p1.H,main.clip,main.w||1024);
  // ---------- 第 2 頁：單品與尺寸 ----------
  const p2=P.find((x,i)=>i>0&&x.T.some(t=>sp(t.s)==='類別'));
  if(p2){const T=p2.T,h=T.find(t=>sp(t.s)==='類別'),tot=T.find(t=>/合計/.test(t.s)),fitH=T.find(t=>/試穿筆記/.test(t.s))||T.find(t=>/試穿/.test(t.s)&&t.fs>=14);
    const ann=(await p2.p.getAnnotations()).filter(a=>a.url);const HR=T.filter(t=>Math.abs(t.y-h.y)<4),xName=(HR.find(t=>/品牌/.test(t.s))||{x:100}).x,xVar=(HR.find(t=>/顏色|尺寸/.test(t.s))||{x:330}).x,xPr=(HR.find(t=>/價格/.test(t.s))||{x:510}).x; // 只看表頭那一排，副標也可能出現「顏色」
    // 顏色及尺寸：舊排版和類別同一行；新排版分成上下兩行（上面顏色、下面尺寸）。只收從這一欄開頭寫起的字，隔開的「7 折」「少量」和「剩 1 件」不收
    const variant=c=>{const L=lines(T,t=>t.x>=xVar-2&&t.x<xPr-8&&Math.abs(t.y-c.y)<16).filter(l=>l.cells[0].x<xVar+30).map(l=>({y:l.y,s:l.cells[0].s.replace(/\s*\d+(\.\d+)?\s*折$/,'')})).filter(l=>l.s&&!/^(僅?剩|僅餘|少量|庫存|有貨)/.test(l.s));
      const one=L.find(l=>Math.abs(l.y-c.y)<3);if(one)return one.s;
      const [a,...b]=L.map(l=>l.s.replace(/\s*[\/／]\s*/g,' / ').replace(/\s*×\s*/g,' × '));if(!a)return '';if(!b.length)return a;
      return a.includes(' / ')?[a,...b].join('，'):a+' / '+b.join('，').replace(/ \/ /g,'，')};
    const low=tot?tot.y+8:(fitH?fitH.y+20:0);
    for(const c of T.filter(t=>t.x<xName-4&&t.y<h.y-4&&t.y>low).sort((a,b)=>b.y-a.y)){
      const nm=join(T.filter(t=>t.x>=xName-2&&t.x<xVar-4&&t.y<c.y+1&&t.y>c.y-12&&t.fs>=10.5)),br=join(T.filter(t=>t.x>=xName-2&&t.x<xVar-4&&t.y>c.y+1&&t.y<c.y+16&&t.fs<10.5));
      const v=variant(c);
      const a=ann.find(a=>c.y>=a.rect[1]-2&&c.y<=a.rect[3]+2);
      if(nm)out.items.push({cl:sp(c.s).slice(0,10),b:br.replace(/\s*[\/／]?\s*\d+(\.\d+)?\s*折.*$/,'').slice(0,60),n:nm.slice(0,80),v:v.slice(0,80),u:a&&/^https:\/\//.test(a.url)?a.url:''})}
    if(fitH){const bd=join(T.filter(t=>Math.abs(t.y-fitH.y)<4&&t.x>fitH.x+130&&t.fs<fitH.fs)).replace(/\s+/g,' ').trim();if(/\d/.test(bd))out.bd=bd.slice(0,80);
      const L=lines(T,t=>t.y<fitH.y-4&&t.y>40);let prev=fitH.y,kf=null;
      for(const l of L){if(prev-l.y>40)break;const k=l.t.filter(t=>t.x<70),r=l.t.filter(t=>t.x>=70);if(!r.length)break;
        if(!k.length){const f=out.fits[out.fits.length-1];if(!f||prev-l.y>24)break;prev=l.y;f.x=(f.x+join(r)).slice(0,200);continue}
        if(kf==null)kf=k[0].fs;else if(Math.abs(k[0].fs-kf)>.6)break;prev=l.y;out.fits.push({k:join(k).slice(0,10),x:join(r).slice(0,200)})}
      // 新排版標題旁沒有身形，從「試穿基準為身高…體重…」和「妳肩寬…胸圍…腰…臀…」組成同一種寫法
      if(!out.bd){const all=lines(T,t=>t.y<fitH.y-4&&t.y>40).map(l=>l.s).join(''),me=out.fits.map(f=>(f.x.match(/^(?:妳|肩寬?\s*\d|胸圍?\s*\d|腰圍?\s*\d|臀圍?\s*\d)[^。]*/)||[''])[0]).join('、'),g=(t,re)=>(t.match(re)||[])[1];
        const hw=[g(all,/身高\s*(\d+(?:\.\d+)?)\s*cm/),g(all,/體重\s*(\d+(?:\.\d+)?)\s*kg/)],m4=[['肩',/肩寬?\s*(\d+(?:\.\d+)?)/],['胸',/胸圍?\s*(\d+(?:\.\d+)?)/],['腰',/腰圍?\s*(\d+(?:\.\d+)?)/],['臀',/臀圍?\s*(\d+(?:\.\d+)?)/]].map(([k,re])=>[k,g(me,re)]).filter(x=>x[1]);
        out.bd=[[hw[0]&&hw[0]+' cm',hw[1]&&hw[1]+' kg'].filter(Boolean).join(' / '),m4.length?m4.map(x=>x.join(' ')).join(' ')+' cm':''].filter(Boolean).join(' ').slice(0,80)}}}
  // ---------- 第 3 頁：兩套造型對照＋美感練習 ----------
  const p3=P.find((x,i)=>i>0&&x.T.some(t=>/美感練習/.test(t.s)));
  if(p3){const T=p3.T,L=lines(T,t=>t.y<p3.H-60&&t.y>40);const hd=L[0];if(hd&&hd.fs>=18){out.st=hd.cells[0].s.slice(0,60);const nx=L[1];if(nx&&nx.fs<13)out.stx=nx.s.slice(0,200)}
    const pics=p3.G.imgs.filter(m=>m.clip).sort((a,b)=>a.clip[0]-b.clip[0]);
    const capN=T.filter(t=>/^\d{2}$/.test(sp(t.s))&&t.fs>=15).sort((a,b)=>a.x-b.x);
    const cap=n=>{const ti=join(T.filter(t=>Math.abs(t.y-n.y)<2&&t.x>n.x&&t.x<n.x+250&&t!==n&&t.fs<n.fs));const ds=lines(T,t=>t.y<n.y-4&&t.y>n.y-90&&t.x>=n.x-2&&t.x<n.x+265&&t.fs<n.fs).filter(l=>l.fs<13);
      const stop=ds.findIndex((l,i)=>i&&ds[i-1].y-l.y>26);return {t:(n.s.trim()+' '+ti).slice(0,40),x:(stop>0?ds.slice(0,stop):ds).map(l=>l.s).join('').slice(0,200),c:near(p3.G.dots,n.y+5,n.x+100,n.x+300).slice(0,6)}};
    if(capN.length>=2){const a=cap(capN[0]),b=cap(capN[1]);out.rt=a.t;out.rd=a.x;out.rc=a.c;out.lt=b.t;out.ld=b.x;out.lc=b.c}
    if(pics.length>=2)blobs.ref=await shot(p3.p,p3.H,pics[0].clip,pics[0].w||1024); // 左邊是原圖
    const sh=L.find(l=>/美感練習/.test(l.s));if(sh){const q=sh.s.split(/[\/／]/);out.sq=(q.length>1?q.slice(1).join('/'):q[0].replace('美感練習','')).trim().slice(0,40);
      const slash=o=>T.find(t=>/^[\/／]/.test(t.s.trim())&&Math.abs(t.y-o.y)<3&&t.x>o.x&&t.x<o.x+25); // 新排版：「A / 露出 2 cm」
      const B=L.filter(l=>l.y<sh.y&&!/合成示意|以賣場為準/.test(l.s)); // 頁尾的 AI 聲明不算練習內容
      const opts=T.filter(t=>/^[A-D]$/.test(sp(t.s))&&t.y<sh.y&&(t.fs>=13||slash(t))).sort((a,b)=>a.x-b.x);let subY=null;const oy=opts.length?opts[0].y:null;
      // 沒有 A/B 字母：題目下面一排色票名稱（3 個以上短字）或兩三張小圖的圖說，那一排以下是答案／說明
      const ri=oy==null?B.findIndex(l=>l.cells.length>1&&l.cells.every(c=>c.s.length<=24)):-1,row=ri>=0?B[ri].cells.map(c=>c.s):[],sw=row.length>2&&row.every(s=>s.length<=8);
      out.sqd=B.filter((l,i)=>oy!=null?l.y>oy+25:ri<0||i<ri).map(l=>l.s).join('').slice(0,200);
      if(sw){if(/選|哪一?[雙種色件條個款]/.test(out.sqd))out.sqd+='（'+row.join('／')+'）'} // 題目要從色票裡選才附上，單純的配色條不收
      else row.forEach((s,i)=>out.sopt.push({k:'ABCD'[i],n:s.slice(0,20)}));
      opts.forEach(o=>{const sl=o.fs<13&&slash(o);if(!sl)return out.sopt.push({k:sp(o.s),n:join(T.filter(t=>Math.abs(t.y-o.y)<3&&t.x>o.x&&t.x<o.x+150&&t.fs<o.fs)).slice(0,20)});
        const x1=Math.min(o.x+260,...opts.filter(q=>q.x>o.x).map(q=>q.x-10)),n=join(T.filter(t=>Math.abs(t.y-o.y)<3&&t.x>o.x&&t.x<x1)).replace(/^[\/／]\s*/,'');
        const d=lines(T,t=>t.y<o.y-3&&t.y>o.y-24&&t.x>=o.x-2&&t.x<x1)[0];if(d)subY=Math.min(subY??d.y,d.y);
        out.sopt.push({k:sp(o.s),n:(d&&(n+'，'+d.s).length<=20?n+'，'+d.s:n).slice(0,20)})});
      const ansL=B.filter((l,i)=>oy!=null?l.y<(subY??oy)-12:ri>=0&&i>ri);out.sax=ansL.map(l=>l.s).join('').slice(0,300);const am=sp(out.sax).match(/我選([A-D])/);if(am)out.sans=am[1];
      // 示意圖：把選項那一排（含小圖）畫成圖片
      if(oy!=null){const qd=B.filter(l=>l.y>oy+25).pop(),y1=qd?qd.y-6:oy+50,y0=ansL[0]?ansL[0].y+14:oy-25,W=p3.p.getViewport({scale:1}).width;
        blobs.abc=await shot(p3.p,p3.H,[24,y0,W-48,y1-y0],1200)}}}
  if(!out.d&&!out.t&&!out.items.length)throw new Error('看不懂這份 PDF（不是「每日穿搭」格式？）');
  return {o:out,blobs}};
