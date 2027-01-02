/* 冒煙測試：每個 PR 自動打開前台、後台（mock 假資料）、HUD（假資料庫）、OBS 頁，逐一點後台分頁，
   出現任何 JavaScript 錯誤（pageerror）就失敗。外部網路一律擋掉，結果只看本 repo 的檔案；只有導覽列寬度那幾項會載入 Google 字型（沒有真的字型量不準）。
   用法：node tools/phase6/smoke.js [只跑名稱含這個字的項目]（需要 playwright；CI 會自動安裝） */
const {chromium,devices}=require('playwright');
const path=require('path');const ROOT=path.resolve(__dirname,'..','..');
const url=(p,q='')=>'file://'+path.join(ROOT,p)+q;
const IGNORE=[/Failed to fetch/i,/NetworkError/i,/Load failed/i,/ERR_FAILED/i,/net::/i,/AbortError/i];
(async()=>{
  const px=process.env.HTTPS_PROXY;const LO=px?{proxy:{server:px,bypass:'localhost'}}:{},br=await chromium.launch(LO);const bad=[];let checked=0;
  async function page(name,p,q,fn,ctxOpt={}){
    if(process.argv[2]&&!name.includes(process.argv[2]))return;
    // files：要讀回畫布內容的測試另外開一個瀏覽器，file:// 的圖片畫上去才讀得到；其他測試照舊
    const {fonts,files,...co}=ctxOpt;const b=files?await chromium.launch({...LO,args:['--allow-file-access-from-files']}):br;const c=await b.newContext({...co,...(fonts&&px?{ignoreHTTPSErrors:true}:{})});const pg=await c.newPage();const errs=[];
    pg.on('pageerror',e=>{if(!IGNORE.some(r=>r.test(e.message)))errs.push(e.message)});
    pg.on('dialog',d=>d.dismiss().catch(()=>{}));
    await pg.route(/^(https?|wss?):\/\//,r=>ctxOpt.fonts&&/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url())?r.continue():r.abort());
    try{await pg.goto(url(p,q),{waitUntil:'load'});await pg.waitForTimeout(1500);if(fn)await fn(pg)}catch(e){errs.push('測試本身失敗：'+e.message)}
    await pg.waitForTimeout(300);checked++;
    if(errs.length){bad.push([name,errs]);console.log('❌',name);errs.slice(0,5).forEach(e=>console.log('   ',e))}else console.log('✅',name);
    await c.close();if(files)await b.close()}
  const scrollAll=async pg=>{await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}})};
  for(const [n,o] of [['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]]){
    await page(`前台（${n}）`,'index.html','',async pg=>{await scrollAll(pg);
      await pg.evaluate(()=>{document.querySelectorAll('.ddm5 > button, nav button[aria-haspopup], .fw-langdd button').forEach(b=>{try{b.click();b.click()}catch(e){}})})},o);
    await page(`前台英文（${n}）`,'index.html','?lang=en',scrollAll,o);
  }
  // 全站搜尋：只有諾琳有的遊戲、已經套了篩選時，點結果都要看得到那一款
  await page('搜尋遊戲','index.html','',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),out=[];const pick=o=>FWG.GC.find(g=>g.own===o);
      for(const g of [pick('n'),pick('b'),pick('l')]){document.querySelectorAll('#chips .chip')[6].click();FW.palette.open();const i=document.getElementById('fwkq');i.value=g.n;i.dispatchEvent(new Event('input'));
        [...document.querySelectorAll('#fwkl [data-k]')].find(l=>l.querySelector('b').textContent===g.n&&l.textContent.includes('遊戲')).click();await W(300);if(!document.querySelector(`#grid [data-id="${g.id}"]`))out.push(g.own+' '+g.n)}return out});
    if(r.length)throw new Error('搜尋點進去看不到遊戲：'+r.join('、'))});
  // 全站搜尋：輸入法選字按的 Enter 不能跳頁，選完字再按才跳
  await page('輸入法選字','index.html','',async pg=>{const r=await pg.evaluate(()=>{FW.palette.open();const i=document.getElementById('fwkq'),d=document.getElementById('fwk'),k=o=>i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true,...o})),out=[];
      i.value='黑膠';i.dispatchEvent(new Event('input'));k({isComposing:true});out.push(d.open);k({keyCode:229});out.push(d.open);k({});out.push(d.open);return out.join()});
    if(r!=='true,true,false')throw new Error('輸入法的 Enter 處理不對：'+r)});
  // 只有大梅或 CC 開台：首頁主視覺（珞珞、諾琳兩張）還是要剛好露出一張，不能整片空白
  for(const c of ['plumulq','kitoseshiria'])await page('夥伴開台首頁 '+c,'index.html','',async pg=>{await pg.route(/decapi\.me\/twitch\/uptime\//,r=>r.fulfill({body:r.request().url().endsWith(c)?'2 hours, 3 minutes':'offline',headers:{'access-control-allow-origin':'*'}}));
    await pg.reload();await pg.waitForFunction(c=>window.__tw?.st[c],c,{timeout:9000});const n=await pg.evaluate(()=>document.querySelectorAll('#home .slide.on').length);if(n!==1)throw Error('主視覺露出 '+n+' 張')});
  // 開台狀態：連續三次查不到就收起「正在直播」，查到還在開就留著；查詢服務回錯誤文字也算查不到
  await page('開台查詢失敗','index.html','',async pg=>{let m='live';await pg.route(/decapi\.me\/twitch\/uptime\/luoluo1030/,r=>m==='live'?r.fulfill({body:'2 hours, 3 minutes',headers:{'access-control-allow-origin':'*'}}):m==='err'?r.fulfill({body:'Error from Twitch API: 503',headers:{'access-control-allow-origin':'*'}}):r.abort());
    await pg.clock.install();await pg.reload();await pg.waitForTimeout(800);const on=()=>pg.evaluate(()=>!!window.__tw?.st.luoluo1030&&!!document.querySelector('#sl0 .is-live')),out=[await on()];
    for(const x of ['err','down','live','err','down','down']){m=x;await pg.clock.runFor(60000);await pg.waitForTimeout(300);out.push(await on())}
    if(out.join()!=='true,true,true,true,true,true,false')throw new Error('開台狀態不對：'+out)});
  // 卡牌檢視窗：按一次方向鍵只換一張
  await page('卡牌方向鍵','index.html','?mock=true#cards',async pg=>{await pg.waitForSelector('#cdroom .cdcell');const n=await pg.$$eval('#cdroom .cdcell .cdcap b',L=>L.slice(0,3).map(b=>b.textContent.replace(/ ×\d+$/,'')));await pg.click('#cdroom .cdcell');
    const at=()=>pg.$eval('dialog[open] .cdinfo h3',e=>e.textContent),seen=[await at()];for(const k of ['ArrowRight','ArrowRight','ArrowLeft']){await pg.keyboard.press(k);await pg.waitForTimeout(150);seen.push(await at())}
    if(seen.join('|')!==[n[0],n[1],n[2],n[1]].join('|'))throw new Error('方向鍵換卡不對：'+seen.join(' → ')+'；清單是 '+n.join('、'))});
  // 裝備庫：預設兩人比較，切到一個人只剩那個人的裝備，手機不能左右捲
  // 微奢收藏櫃：每件都在展示櫃的玻璃罩裡、同一排層板對齊、篩選有效、展示台的順序是 多角度→3D→照片，手機不能左右捲
  for(const [n,o] of [['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`微奢收藏櫃（${n}）`,'index.html','#toys',async pg=>{const r=await pg.evaluate(()=>{const q=s=>[...document.querySelectorAll('#toyroom '+s)],J=q('.ts-case .ts-it:not(.ts-gh)'),all=FWtoys.list();if(!all.length)return null;
      const o={n:J.length,all:all.length,pd:q('.ts-it:not(.ts-gh) .ts-pd').length,ov:document.documentElement.scrollWidth-innerWidth},rows={};
      q('.ts-shelf').forEach(s=>{const k=Math.round(s.getBoundingClientRect().top);(rows[k]=rows[k]||new Set()).add(Math.round(s.querySelector('.ts-board').getBoundingClientRect().top))});o.board=Object.values(rows).every(x=>x.size===1);
      const t=all.find(x=>x.spin.length>1&&x.glb)||all[0];FWtoys.open(t.id);const m=q('#tsdlg[open] [data-tm]').map(b=>b.dataset.tm),K=['spin','3d','ph'];o.order=m.every((x,i)=>!i||K.indexOf(m[i-1])<K.indexOf(x));o.title=document.querySelector('#tsdlg[open] h3')?.textContent===t.n;const np=document.querySelector('#tsdlg[open] .ts-np');o.plate=!!np?.textContent&&t.n.startsWith(np.textContent)&&np.scrollWidth<=np.clientWidth+1;document.querySelector('#tsdlg [data-tx]').click();
      const f=q('[data-tf=k][data-v]:not([data-v=""])')[0];if(f){f.click();o.f=q('.ts-it:not(.ts-gh)').length===all.filter(x=>x.k===f.dataset.v).length}else o.f=true;return o});
    if(r&&(r.n!==r.all||r.pd!==r.n||r.ov>0||!r.board||!r.order||!r.title||!r.plate||!r.f))throw new Error('微奢收藏櫃不對：'+JSON.stringify(r))},o);
  // 移動商店：三節車廂、翻頁、篩選、商品卡的購買鈕只連到外部賣場、已售出和還沒開賣的沒有購買鈕、手機一次一節而且不能左右捲
  for(const [n,o] of [['桌機',{viewport:{width:1440,height:900}}],['iPhone',devices['iPhone 13']]])await page(`移動商店（${n}）`,'index.html','?storedemo=1#store',async pg=>{const r=await pg.evaluate(async()=>{const q=s=>[...document.querySelectorAll('#store '+s)],vis=s=>q(s).filter(e=>e.getClientRects().length),out=[],ok=(c,m)=>{if(!c)out.push(m)},A=FWstore.list(),wide=innerWidth>1100;
      ok(vis('.mt-car').length===(wide?3:1),'車廂數');ok(vis('.mt-row').length===(wide?0:A.filter(x=>x.k==='goods').length),'商品列');ok(q('[data-car=goods] .mt-it').length===6,'一次擺 6 件');
      const nx=q('[data-car=goods] [data-mpg="1"]')[0];nx.click();ok(q('[data-car=goods] .mt-it').length===1&&nx.disabled,'翻頁');q('[data-car=goods] [data-mpg="-1"]')[0].click();
      q('[data-mf=sold]')[0].click();ok(q('.mt-it').length===1&&q('.mt-it.sold').length===1,'只看已售出');q('[data-mf=""]')[0].click();
      const card=id=>{FWstore.open(id);const b=q('.mt-buy')[0];return[q('dialog[open] h3')[0]?.textContent,b?.href,b?.target,b?.rel].join('|')};
      ok(card('s1')==='示範壓克力立牌|https://example.com/1|_blank|noopener noreferrer','購買鈕：'+card('s1'));ok(q('.mt-k')[0].textContent==='自製周邊','商品種類');q('[data-mph="1"]')[0].click();ok(q('.mt-big img')[0].src.includes('pc3'),'換照片');
      ok(!card('u3').includes('http'),'已售出還有購買鈕');ok(!card('s4').includes('http'),'沒有連結還有購買鈕');q('.mt-x')[0].click();ok(!q('dialog[open]').length,'商品卡關不掉');
      if(!wide){q('[data-mcar=dl]')[0].click();ok(vis('.mt-car').length===1&&vis('[data-car=dl]').length===1,'換車廂')}
      ok(document.documentElement.scrollWidth<=innerWidth,'可以左右捲');ok(document.querySelector('.nav a[href="#store"]'),'選單沒有移動商店');return out});if(r.length)throw new Error(r.join('；'))},o);
  await page('移動商店沒有商品時','index.html','#store',async pg=>{const r=await pg.evaluate(()=>[FWstore.list().length,!!document.querySelector('.nav a[href="#store"]'),document.querySelectorAll('#store .mt-none:not([hidden])').length]);if(!r[0]&&(r[1]||r[2]!==3))throw new Error(r.join())});
  // 關於與專案（走進房間）：五個鈴、按鈴只剩那個人的卡片、螢幕一直有東西在跑、開台時鈴和房間會亮、專案在大廳、#buddies 到夥伴的房間，手機不能左右捲
  for(const [n,o] of [['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`關於與專案（${n}）`,'index.html','#crew',async pg=>{const r=await pg.evaluate(async()=>{const q=s=>[...document.querySelectorAll('#crew '+s)],W=t=>new Promise(r=>setTimeout(r,t)),vis=()=>q('.pc').filter(c=>c.offsetHeight).map(c=>c.dataset.ch).join(),B=q('.ab-bells button'),o={n:B.length,first:vis()},shot=()=>q('.ab-room.on canvas').map(c=>c.toDataURL());
      o.pick=[];o.run=1;for(const b of B){b.click();o.pick.push(vis());for(let i=0;i<30&&q('.ab-room.on canvas').some(c=>!c.done);i++)await W(100);const a=shot();await W(1900);const z=shot();if(a.some((x,i)=>x===z[i]))o.run=0}o.pick=o.pick.join('|');o.press=q('.ab-bells [aria-pressed=true]').length;o.go=q('.pc .mbgo').length;
      o.pj=q('#pjs .card h3').filter(e=>e.getClientRects().length).length;
      const tw=window.__tw;document.dispatchEvent(new CustomEvent('twitch',{detail:{st:{kitoseshiria:'x'}}}));o.live=q('.ab-bells em:not([hidden])').length+q('.ab-room.live').length+q('.ab-room.live .ab-man').filter(m=>m.style.getPropertyValue('--p')==='4').length;document.dispatchEvent(new CustomEvent('twitch',{detail:tw||{st:{}}}));
      B[0].click();location.hash='#buddies';await W(500);o.bud=vis();o.ov=document.documentElement.scrollWidth-innerWidth;return o});
    if(r.n!==5||r.first!=='luoluo1030'||r.pick!=='luoluo1030|noreen_cani|plumulq|kitoseshiria|'||!r.run||r.press!==1||r.go!==2||r.live!==3||!r.pj||r.bud!=='plumulq'||r.ov>0)throw new Error('關於與專案不對：'+JSON.stringify(r))},{...o,files:true});
  // 粉絲專區（紀念品店）：八樣東西點了會在店裡攤開對應的那一張、按 Esc 收起來、店員會換台詞、測驗能考完、九宮格放進金框、查詢碼查得到，手機不能左右捲
  for(const [n,o,q] of [['桌機',{viewport:{width:1400,height:900}},''],['iPhone',devices['iPhone 13'],''],['英文',{viewport:{width:1100,height:800}},'?lang=en']])await page(`粉絲專區（${n}）`,'index.html',q+'#fans',async pg=>{const r=await pg.evaluate(async()=>{const q=s=>[...document.querySelectorAll('#fans '+s)],W=t=>new Promise(r=>setTimeout(r,t)),o={};
      o.hot=q('.sh-hot').length;o.miss=q('[data-go]').filter(b=>!document.getElementById(b.dataset.go)).length+q('.sh a').filter(a=>!document.querySelector(a.getAttribute('href'))).length;
      o.hid=q('.sh-hot,.sh-ck.at,.sh-bell,.sh-pc').filter(b=>{const c=b.getBoundingClientRect();scrollTo({top:c.top+scrollY-300,behavior:'instant'});const d=b.getBoundingClientRect(),e=document.elementFromPoint(d.x+d.width/2,d.y+d.height/2);return !e||!b.contains(e)}).map(b=>b.textContent||b.className);
      const p=q('.sh-bub p')[0],a=p.textContent;q('.sh-bell')[0].click();await W(30);o.say=p.textContent!==a;
      o.go=[];for(const b of q('[data-go]')){b.scrollIntoView({block:'nearest',behavior:'instant'});b.click();await W(700);const r=q('.sh-st')[0].getBoundingClientRect(),t=document.getElementById(b.dataset.go).getBoundingClientRect();if(!t.width||r.top<0||r.bottom>innerHeight||r.left<0||r.right>innerWidth+1)o.go.push(b.dataset.go);document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}));if(!q('.sh-pan')[0].hidden)o.go.push('關不掉 '+b.dataset.go)}
      q('.sh-hot[data-say=quiz]')[0].click();await W(300);
      q('[data-q=start]')[0].click();for(let i=0;i<10&&q('[data-qo]')[0];i++){q('[data-qo]')[0].click();await W(60);if(!q('.fw-qr p')[0]?.textContent)o.go.push('答完沒有解說');q('[data-qn]')[0].click()}o.quiz=!!q('.fw-qs')[0]?.getClientRects().length;
      for(let i=0;i<3;i++)FW.gpick.toggle({k:'g',id:'t'+i,n:'測試'+i,img:'assets/shop/front.webp'});o.nine=q('.sh-fr i b').length+q('.sh-nine i b').length;o.dl=!q('[data-gd=make]')[0].disabled;FW.gpick.clear();
      const f=q('#wq form')[0];f.querySelector('input').value='ABCDEF';f.requestSubmit();await W(300);o.wq=q('#wq .wqi').length;o.ov=document.documentElement.scrollWidth-innerWidth;return o});
    if(r.hot!==8||r.miss||r.hid.length||!r.say||r.go.length||!r.quiz||r.nine!==6||!r.dl||!r.wq||r.ov>0)throw new Error('粉絲專區不對：'+JSON.stringify(r))},o);
  // 粉絲互動其他五頁（五個房間）：信件格打開回信、回去寫信草稿還在、換信箱；表單欄位齊、送出後有回應；五張海報都畫好；找名字會亮；手機不能左右捲、每個按鈕都點得到
  for(const [n,o,q] of [['桌機',{viewport:{width:1400,height:900}},''],['小桌機',{viewport:{width:1190,height:760}},''],['iPhone',devices['iPhone 13'],''],['英文',{viewport:{width:1200,height:800}},'&lang=en']])await page(`粉絲互動五間房（${n}）`,'index.html','?mock=true'+q+'#ask',async pg=>{const r=await pg.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),o={bad:[]},$=s=>document.querySelector('.page.on '+s),A=s=>[...document.querySelectorAll('.page.on '+s)];
      const go=async h=>{location.hash='#'+h;await W(700);if(document.documentElement.scrollWidth>innerWidth)o.bad.push(h+' 左右捲');
        for(const b of A('.f5w :is(button,a,input,textarea,select):not([name=website],[name=to])')){b.scrollIntoView({block:'center',inline:'center',behavior:'instant'});const c=b.getBoundingClientRect(),e=document.elementFromPoint(c.x+c.width/2,c.y+c.height/2);if(!c.width||!e||!(b.contains(e)||e.closest('label')?.contains(b)))o.bad.push(h+' 點不到 '+(b.textContent||b.name||b.className).slice(0,20))}};
      await go('ask');$('[name=t]').value='草稿';$('[data-askr="0"]').click();o.read=!!$('.f5read .a')?.offsetWidth&&!$('#askf').offsetWidth;$('.f5read [data-askr="-1"]').click();o.keep=$('[name=t]').value;A('[data-askb]')[1].click();o.keep+=$('[name=t]').value;$('[name=t]').value='😀'.repeat(505);$('[name=t]').dispatchEvent(new Event('input',{bubbles:true}));o.keep+=[...$('[name=t]').value].length;A('[data-askb]')[0].click();o.keep+=$('[name=t]').value;$('#askf').requestSubmit();await W(200);o.sent=/✅/.test($('.fmsg').textContent);A('[data-askb]')[2].click();o.shut=!$('#askf')&&!!$('.lvo');
      for(const h of ['wishform','songform']){await go(h);const f=$('form');o[h]=['nick','why',...(h==='wishform'?['n','u','to']:['t','a'])].every(k=>f.elements[k])&&!!f.querySelector('.fwpv a');f.requestSubmit();o[h+'M']=f.querySelector('.fmsg').textContent.length>0}
      await go('wrapped');for(let i=0;i<20&&A('.fw5wr canvas').length<5;i++)await W(200);o.cv=A('.fw5wr canvas').length;await go('thanks');const i=$('.ty-q input');i.value='小籠包';$('.ty-q').requestSubmit();await W(200);const t=$('.ty-roll li.hit')?.getBoundingClientRect(),s=$('.ty-screen').getBoundingClientRect();o.hit=!!t&&t.top>=s.top&&t.bottom<=s.bottom;$('[data-ty=flat]').click();o.flat=$('.ty-screen').scrollHeight>$('.ty-screen').clientHeight;return o});
    if(r.bad.length||!r.read||r.keep!=='草稿500草稿'||!r.sent||!r.shut||!r.wishform||!r.songform||!r.wishformM||!r.songformM||r.cv!==5||!r.hit||!r.flat)throw new Error('五間房不對：'+JSON.stringify(r))},o);
  // 2026-12-31 第三、四輪精修：動畫↔原聲帶來回、歌名找得到黑膠、季數搜尋、投票平票與零票、繪師展牆認得改名、過去直播分批和月份
  await page('跨館連結與搜尋','index.html','?adem=1#films',async pg=>{const W=t=>pg.waitForTimeout(t);
    const f=await pg.evaluate(()=>{const f=FWfilms.list().find(f=>FWrel.forFilm(f));if(f)FWfilms.open(f.id);return f?.n});
    if(f){await pg.click('#films dialog[open] [data-fwv]');await W(900);if(!await pg.$('#vdet [data-fwf]'))throw new Error('原聲帶頁沒有連回動畫');await pg.goBack();await W(500);if(!await pg.$('#films dialog[open]'))throw new Error('回放映室沒有打開原本那部')}
    const r=await pg.evaluate(()=>{const s=(typeof FM!=='undefined'?FM:[]).find(f=>/^第二季/.test(f.sea||''));if(!s)return'';const i=document.querySelector('#films input[type=search]'),n=q=>{document.querySelector('#films dialog[open]')?.close();i.value=q;i.dispatchEvent(new Event('input',{bubbles:true}));return document.querySelector('#films').textContent.includes(s.n)};return n('第 2 季')&&n('第二季')?'':'季數搜尋找不到 '+s.n});if(r)throw new Error(r);
    const v=await pg.evaluate(()=>{const v=VN.find(v=>(v.tr||[]).length>2);if(!v)return'';const t=v.tr[1].replace(/^[A-Z]\d+\s*/,'');FW.palette.open();const i=document.getElementById('fwkq');i.value=t;i.dispatchEvent(new Event('input'));return document.getElementById('fwkl').textContent.includes(v.t)?'':'搜歌名找不到 '+t});if(v)throw new Error(v);
    const a=await pg.evaluate(()=>{FWart.artist('dm2');return document.querySelector('#faaview').textContent});if(!/曾用署名：綠綠/.test(a)||!/2 件作品/.test(a))throw new Error('繪師展牆不對：'+a.slice(0,80))});
  await page('投票平票','index.html','?mock=true#vote',async pg=>{const t=await pg.$eval('.vh',x=>x.textContent);if(!/I Am Bread.*Surgeon Simulator.*2 款並列/.test(t)||!/本期無人投票/.test(t))throw new Error('歷屆結果不對：'+t)});
  await page('過去直播分批','index.html','#live',async pg=>{const r=await pg.evaluate(async()=>{const o=window.fetch,L=[...Array(65)].map((_,i)=>({c:i%2?'noreen_cani':'luoluo1030',start:new Date(Date.UTC(2026,11,30)-i*864e5).toISOString(),title:'T'+i,min:60}));window.fetch=(u,x)=>/streams\.json/.test(u)?Promise.resolve(new Response(JSON.stringify({list:L}))):o(u,x);
      const w=()=>new Promise(r=>setTimeout(r,200)),s=document.getElementById('pastlive'),n=()=>s.querySelectorAll('li').length;s.querySelector('[data-plre]')?.click();await w();const a=[n()];s.querySelector('[data-plmore]').click();a.push(n());const m=s.querySelector('[data-plm]');m.value='2026-11';m.dispatchEvent(new Event('change',{bubbles:true}));a.push(n());s.querySelector('[data-pw=noreen_cani]').click();a.push(n(),m.value);return a.join()});if(r!=='30,60,30,15,2026-11')throw new Error('分批或月份不對：'+r)});
  // 伍輪編年表：標本瓶都在時鐘櫃裡、指針是台北時間、點瓶子開標本卡，手機不能左右捲
  await page('伍輪編年表','index.html','#timeline',async pg=>{const r=await pg.evaluate(()=>{const c=document.querySelector('#tlroom .tl-case'),J=[...c.querySelectorAll('.tl-jar')],f=c.querySelector('.tl-face').style,d=new Date(Date.now()+288e5),m=d.getUTCHours()*60+d.getUTCMinutes(),
      off=(a,b,n)=>{const x=Math.abs(parseFloat(a)-b)%n;return Math.min(x,n-x)};J[0].click();const title=document.querySelector('#tldlg[open] h3')?.textContent||'';
      const o={n:J.length,all:FWtl.list().length,h:off(f.getPropertyValue('--h'),m%720/2,360),m:off(f.getPropertyValue('--m'),m%60*6,360),t:title.includes(J[0].querySelector('b').textContent),ov:document.documentElement.scrollWidth-innerWidth};
      document.querySelector('#tldlg [data-tx]').click();document.querySelector('#tlroom [data-tc=who][data-v=n]').click();o.f=document.querySelectorAll('#tlroom .tl-jar').length;return o});
    if(!r.n||r.n!==r.all||r.h>1||r.m>6||!r.t||r.ov>0||!(r.f<r.n))throw new Error('伍輪編年表不對：'+JSON.stringify(r))},devices['iPhone 13']);
  // 裝備庫：主機在電腦螢幕、零件在報表紙、實況裝備在控制台，有人開台 ON AIR 才亮
  await page('裝備庫比較','index.html','#gear',async pg=>{const r=await pg.evaluate(()=>{const q=s=>[...document.querySelectorAll('#gearroom '+s)],by=w=>{document.querySelector(`#gearroom [data-gc=who][data-v="${w}"]`).click();return q('#grbody [data-g]').map(e=>FWgear.list().find(g=>g.id===e.dataset.g))};
      const n=FWgear.list().filter(g=>g.st==='on').length,cmp=q('#grbody [data-g]').length,ov=document.documentElement.scrollWidth-innerWidth;
      const L=e=>!!FWgear.list().find(g=>g.id===e.dataset.g)?.pc,bad=q('.gr-paper [data-g]').filter(e=>!L(e)).length+q('.gr-con [data-g]').filter(L).length+(q('.gr-crt .gr-pch').length!==FWgear.list().filter(g=>g.t==='pc'&&g.st==='on').length);
      const tw=window.__tw,air=st=>{window.__tw={st};document.dispatchEvent(new CustomEvent('twitch',{detail:window.__tw}));return document.getElementById('gearroom').classList.contains('air')},on=air({a:'',b:'x'}),off=air({a:'',b:''});window.__tw=tw;
      return {bad,air:on&&!off,n,cmp,ov,l:by('l').some(g=>g.who==='n'),nn:by('n').some(g=>g.who==='l')}});
    if(r.bad||!r.air||r.cmp!==r.n||r.ov>0||r.l||r.nn)throw new Error('裝備庫比較不對：'+JSON.stringify(r))},devices['iPhone 13']);
  // 深色模式：每一頁的字和背景對比：一般字 4.5、大字（24px 以上，或 18.66px 以上的粗體）3 以上（只算底色是純色的字；2026-12-22 離線標籤、伍輪編年表篩選曾經是黑底黑字）
  // 早上和晚上的展間配色不同，要各測一次：時間固定，不受跑測試的時段影響（2026-12-31 晚上才發現按鈕看不到字）
  for(const [cs,tn,at] of [['dark','早上','2026-12-31T02:00:00Z'],['light','早上','2026-12-31T02:00:00Z'],['dark','晚上','2026-12-31T12:00:00Z'],['light','晚上','2026-12-31T12:00:00Z']])await page(`文字對比（${cs==='dark'?'深色':'淺色'}模式，${tn}）`,'index.html','',async pg=>{const bad=[];await pg.clock.setFixedTime(new Date(at));await pg.reload({waitUntil:'load'});await pg.waitForTimeout(600);
    for(const h of await pg.evaluate(()=>FWG.PG)){await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(250);
      bad.push(...(await pg.evaluate(()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
        const px=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return [...cv.getImageData(0,0,1,1).data]};
        const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
        const out=new Set();document.querySelectorAll('.page.on *,.page-home.on *').forEach(e=>{
          if(!e.offsetWidth||e.closest('dialog,[hidden]')||![...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()))return;
          let n=e,bg=null;while(n&&!bg){const s=getComputedStyle(n);if(s.backgroundImage!=='none')return;const c=px(s.backgroundColor);if(c[3]>250)bg=c;else if(c[3]>5)return;n=n.parentElement}
          if(!bg)return;const a=lum(px(getComputedStyle(e).color)),b=lum(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
          const S=getComputedStyle(e),z=parseFloat(S.fontSize),need=z>=24||(z>=18.66&&+S.fontWeight>=700)?3:4.5;if(r<need-.005)out.add(`${e.tagName.toLowerCase()}.${e.className}「${e.textContent.trim().slice(0,12)}」對比 ${r.toFixed(1)}`)});return [...out]})).map(x=>`#${h} ${x}`))}
    if(bad.length)throw new Error('看不清楚的字：\n      '+bad.slice(0,40).join('\n      '))},{viewport:{width:1300,height:900},colorScheme:cs});
  // 導覽列在小手機要維持一行，不能蓋住標題；歌回小唱片不能蓋到歌名
  // 一定要用真的網路字型量：2026-12-23 發現沒載入字型時 375px 永遠是一行，實際手機卻折成兩行
  const nav=async pg=>{const f=()=>pg.evaluate(async()=>{const e=[document.querySelector('.nav .logo'),document.querySelector('.nav .navt')];
      const ok=await Promise.all(e.map(async x=>{const c=getComputedStyle(x);return(await document.fonts.load(`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,x.textContent.trim()||'伍輪')).length>0}));await document.fonts.ready;return ok.some(Boolean)});
    let ok=false;for(let i=0;i<3&&!ok;i++){ok=await f().catch(()=>false);if(!ok){await pg.reload({waitUntil:'load'});await pg.waitForTimeout(1500)}}
    if(!ok)throw new Error('Google 字型載入失敗，量不準。重跑一次這個檢查就好');
    const h=await pg.evaluate(()=>document.querySelector('header.nav').offsetHeight);if(h>72)throw new Error('導覽列高 '+h+'px，折成兩行了')};
  for(const w of [320,360,375,389,390,414])for(const q of ['','?lang=en'])await page(`導覽列一行（${w}px${q?'，英文':''}）`,'index.html',q,nav,{viewport:{width:w,height:780},fonts:true});
  await page('歌回詳情視窗','index.html','',async pg=>{const w=await pg.evaluate(()=>{location.hash='#songs';return new Promise(r=>setTimeout(()=>{const b=document.querySelector('#sgg [data-sg]');if(!b)return r(null);b.click();setTimeout(()=>{const d=document.getElementById('sgd');r({open:d.open,w:d.offsetWidth,sw:d.scrollWidth-d.clientWidth})},400)},500))});if(w&&(!w.open||w.w<250||w.sw>1))throw new Error('歌曲詳情視窗沒有正常打開：'+JSON.stringify(w))});
  // 歌回歌單櫃：每張譜都在小劇場裡、按鈕不被蓋住，搜尋找得到也清得掉
  await page('歌回歌單櫃','index.html','#songs',async pg=>{await pg.waitForTimeout(600);const n=await pg.$$eval('.thea #sgg .sc',x=>x.length);if(!n)return;
    const hit=await pg.evaluate(()=>[...document.querySelectorAll('#sgg .sc:first-child :is(.fw-pick,h4 button,.tg button,.scm a)')].filter(e=>{e.scrollIntoView({block:'center',behavior:'instant'});const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return!(t&&(e===t||e.contains(t)))}).map(e=>e.textContent));if(hit.length)throw new Error('按不到：'+hit);
    const t=await pg.$eval('#sgg h4',e=>e.textContent.trim());await pg.fill('#sgq2',t);const m=await pg.$$eval('#sgg .sc h4',x=>x.map(e=>e.textContent.trim()));if(!m.includes(t))throw new Error('搜尋找不到：'+t);
    await pg.fill('#sgq2','');if(await pg.$$eval('#sgg .sc',x=>x.length)!==n)throw new Error('清空搜尋後數量不對');
    const g=await pg.evaluate(()=>{const a=document.querySelector('#sgg').getBoundingClientRect().bottom,i=[...document.querySelectorAll('#songs .thea .rm-stage i')].map(e=>e.getBoundingClientRect());return[i.length,Math.min(...i.map(r=>r.top))-a]});if(g[0]!==4||g[1]<-1)throw new Error('舞台少了樂器或蓋到樂譜：'+g)},{viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  // 卡牌櫃佈景：五個分頁都點得到、檢視窗打得開；長頁面的小卡和牆面不能用濾鏡或混色（iPhone 記憶體）；卡冊翻開後背景維持透明
  await page('卡牌櫃佈景','index.html','#cards',async pg=>{await pg.waitForSelector('#cdgrid .cdcell',{timeout:15000}).catch(()=>{});if(!await pg.$('#cdgrid .cdcell'))return;
    const r=await pg.evaluate(()=>{const c=(q,k)=>[...document.querySelectorAll(q)].some(e=>getComputedStyle(e)[k]!==(k==='filter'?'none':'normal'));return[c('#cdgrid .cdcell,#cdgrid .cdk,#cdgrid img,#cards .cdcab','filter'),c('#cdgrid .cdcell,#cdgrid .cdk,#cards','backgroundBlendMode'),document.querySelectorAll('#cards .rm-halls a').length>0]});
    if(r[0]||r[1]||!r[2])throw new Error('佈景不對：'+JSON.stringify(r));
    const g=await pg.evaluate(()=>{const a=document.querySelector('#cards .rm-halls').getBoundingClientRect().bottom,i=[...document.querySelectorAll('#cards .rm-props i')].map(e=>e.getBoundingClientRect());return[i.length,Math.min(...i.map(r=>r.top))-a]});if(g[0]!==5||g[1]<0)throw new Error('地板擺設不對：'+g);
    await pg.click('#cdgrid .cdcell');if(!await pg.$eval('#cddlg',d=>d.open))throw new Error('檢視窗打不開');await pg.keyboard.press('Escape');
    for(const t of await pg.$$('#cards .cdtab')){await t.click();if(await t.getAttribute('aria-selected')!=='true')throw new Error('分頁點不到')}
    const b=await pg.$eval('#cards .cbdlg',d=>getComputedStyle(d).backgroundColor).catch(()=>'rgba(0, 0, 0, 0)');if(b!=='rgba(0, 0, 0, 0)')throw new Error('卡冊視窗有底色：'+b)});
  // 卡牌分批：捲到底不會自己變長，按「再顯示」才多 48 張
  await page('卡牌再顯示','index.html','#cards',async pg=>{await pg.waitForSelector('#cdgrid .cdcell',{timeout:15000}).catch(()=>{});if(!await pg.$('#cards [data-more]'))return;
    const n=()=>pg.$$eval('#cdgrid .cdcell',x=>x.length),a=await n();await pg.evaluate(()=>scrollTo(0,document.body.scrollHeight));await pg.waitForTimeout(500);if(await n()!==a)throw new Error('捲到底就自己載入了');
    await pg.click('#cards [data-more]');if(await n()<=a)throw new Error('按再顯示沒有多出卡片')});
  // 大衣櫃佈景：今日穿搭掛在雙開門衣櫃裡、每一天掛在衣桿上、地板有五件擺設；找單品篩得到也清得掉；檢視窗打得開、換得了天
  await page('大衣櫃佈景','index.html?ofdemo=1','#closet',async pg=>{const n=await pg.$$eval('#closet .ofrail #ofgrid .ofcell',x=>x.length);if(!n)return;
    if(!await pg.$('#closet .ofward .ofhang .ofpic')||await pg.$$eval('#closet .rm-props i',x=>x.length)!==5)throw new Error('今日穿搭不在衣櫃裡，或地板擺設少了');
    await pg.fill('#closet [data-of=q]','zzzz');if(await pg.$('#ofgrid .ofcell'))throw new Error('找單品沒有篩選');await pg.fill('#closet [data-of=q]','');if(await pg.$$eval('#ofgrid .ofcell',x=>x.length)!==n)throw new Error('清空後數量不對');
    await pg.click('#ofgrid .ofcell');const a=await pg.textContent('#ofview .oflab');if(n>1){await pg.click('[data-ov=prev]');if(await pg.textContent('#ofview .oflab')===a)throw new Error('前一天沒有換')}
    if(n>1){await pg.click('[data-ov=cmp]');const c=await pg.evaluate(()=>[document.querySelector('#ofcdlg').open,document.querySelectorAll('#ofcview .ofch button').length,/未標註|直播|外出|約會|日常/.test(document.querySelector('.ofcr').textContent)]);if(!c[0]||c[1]!==2||!c[2])throw new Error('穿搭比較不對：'+c);await pg.click('#ofcview [data-cx]');await pg.click('#ofgrid .ofcell')}
    await pg.click('[data-ov=x]');if(await pg.$eval('#ofdlg',d=>d.open))throw new Error('檢視窗關不掉')});
  // 2026-12-30 精修提案：關閉鈕不蓋住搜尋文字、藏寶櫃搜得到；「全部一起看」改關鍵字仍找全部；共同遊戲庫標題和成就；矮螢幕選單捲得到最後一項；護照徽章帶路
  await page('精修提案','index.html','?eatdemo=1',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),out=[],$=q=>document.querySelector(q),type=(i,v)=>{i.value=v;i.dispatchEvent(new Event('input',{bubbles:true}))};
      FW.palette.open();const x=document.querySelectorAll('#fwk .fw-dx');if(x.length!==1||x[0].getBoundingClientRect().bottom>$('#fwkq').getBoundingClientRect().top)out.push('關閉鈕蓋住搜尋框');
      const e=FWtreasure.list()[0];type($('#fwkq'),e.n);if(![...document.querySelectorAll('#fwkl li')].some(l=>l.textContent.includes('藏寶櫃')))out.push('藏寶櫃搜不到');x[0].click();if($('#fwk').open)out.push('搜尋關不掉');
      location.hash='#games';await W(100);$('#gwho [data-w="2"]').click();const T=['b','l','n'].map(k=>{$(`#gco [data-cm="${k}"]`).click();return $('#grt').textContent});if(new Set(T).size!==3)out.push('遊戲庫標題沒有換：'+T);if(!FWG.GC.some(g=>g.own==='b'&&g.al&&g.an))out.push('共同遊戲庫沒有成就');
      $('#ddm3').classList.add('on');const s=$('#ddm3');s.scrollTop=9999;if(s.lastElementChild.getBoundingClientRect().bottom>innerHeight)out.push('博物館選單最後一項被切掉');s.classList.remove('on');
      const mb=$('#mainnav [aria-controls=ddm3]');mb.click();if(new Set([...s.children].map(a=>Math.round(a.getBoundingClientRect().left))).size!==2)out.push('博物館選單不是兩欄');if(s.scrollHeight>s.clientHeight+1&&innerHeight>=620)out.push('博物館選單還要捲');$('#mainnav a[href="#fans"]').click();if(s.classList.contains('on'))out.push('點上方大項，選單沒有收起');
      // 網站只放 webp：直接用原圖網址的圖載不到時，自動換成 webp
      {const i=new Image();document.body.append(i);i.src='cards/cb-pcg-collection-file-cover.jpg';const k=await FW.loadImg('cards/cb-pcg-collection-file-cover.jpg');for(let t=0;t<20&&!i.naturalWidth;t++)await W(100);if(!i.naturalWidth||!k?.naturalWidth)out.push('原圖載不到時沒有換成 webp');i.remove()}
      location.hash='#fans';await W(300);$('[data-k="pass"]').click();$('[data-pg="quiz"]').click();if($('.sh-st').dataset.p!=='quiz')out.push('徽章沒有帶到測驗');return out});if(r.length)throw new Error(r.join('；'))},{viewport:{width:1366,height:620}});
  // 2026-12-31 精修報告第五、六輪：時數門檻、共同庫合計和個人、近兩週有幾款列幾款、沒量過的體長、模型記住展示方式、裝備比較與複製、今日推薦只算有標記的
  await page('精修報告五六','index.html','?eatdemo=1',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),out=[],$=q=>document.querySelector(q),ok=(c,m)=>{if(!c)out.push(m)};
      const chip=t=>[...document.querySelectorAll('#chips .chip')].find(c=>c.textContent===t),n=()=>+$('#count').textContent.split('/')[0];
      location.hash='#games';await W(100);ok(chip('兩人合計滿 100 小時').hidden,'個人遊戲庫出現共同篩選');
      const G=[FWG.G,FWG.G2][1];$('#gwho [data-w="1"]').click();chip('10 小時以下').click();ok(n()===G.filter(g=>g.h>0&&g.h<=600).length,'10 小時以下的數量');
      const w=G.filter(g=>g.w>0).length;ok(document.querySelectorAll('#recent .rc').length===(w?Math.min(3,w):3),'近兩週款數');
      $('#gwho [data-w="2"]').click();ok(chip('10 小時以下').hidden&&n()===FWG.GC.filter(g=>g.own==='b').length,'換到共同庫沒有回到全部');
      const B=FWG.GC.filter(g=>g.own==='b'),f=a=>a&&a[1]&&a[0]===a[1];chip('任一人滿 100 小時').click();ok(n()===B.filter(g=>g.hl>=6000||g.hn>=6000).length,'任一人滿 100');chip('兩人合計滿 100 小時').click();ok(n()===B.filter(g=>g.hl+g.hn>=6000).length,'合計滿 100');
      chip('兩人都全成就').click();ok(n()===B.filter(g=>f(g.al)&&f(g.an)).length,'兩人都全成就');
      ok(!/[?？]{3}/.test($('#ptg').textContent),'小夥伴還有問號');ok(FWown('珞珞 & 諾琳')==='珞珞與諾琳共同飼養'&&FWown('珞珞')==='珞珞','共同飼養');
      location.hash='#treasure';await W(100);const H=FWtreasure.list().filter(x=>x.hot&&x.k==='drink').length;ok($('.ea-chalk').textContent.includes(H+' 杯飲料'),'今日推薦');
      location.hash='#gear';await W(100);let cp=null;Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{cp=t;return Promise.resolve()}},configurable:true});
      const gc=(k,v)=>$(`#gear [data-gc="${k}"][data-v="${v}"]`);if(gc('eq','same')){gc('tab','pc').click();gc('eq','same').click();if(!$('#grbody .gr-cmp')){ok($('[data-gall]'),'沒有說明為什麼只剩主機');$('[data-gcopy]').click();await W(50);ok(cp===null,'空清單還是複製了');$('[data-gall]')?.click();ok($('#grbody .gr-cmp'),'看全部配備沒反應')}
        gc('tab','rack').click();gc('eq','same').click();$('[data-gcopy]').click();await W(50);ok(cp&&!/🖥/.test(cp),'同款清單有空標題')}
      return out});if(r.length)throw new Error(r.join('；'))});
  // 第五、六輪新體驗：點餐小票拆甜度冰量；申請單和館藏互相跳；墓園只收棄坑的，直接開網址也看得到；迎接一天一次
  await page('點餐小票','index.html','?eatdemo=1#treasure',async pg=>{const r=await pg.evaluate(async()=>{const h=t=>JSON.stringify(FWtreasure.how(t)),c=await FWtreasure.ticket(FWtreasure.list()[0]);return[h('無糖去冰'),h('半糖、熱'),h('不切、加辣'),c.width,c.height>600]});
    if(JSON.stringify(r)!==JSON.stringify(['{"sugar":"無糖","ice":"去冰"}','{"sugar":"半糖","ice":"熱"}','{"how":"不切、加辣"}',1080,true]))throw new Error(JSON.stringify(r))});
  await page('申請單和館藏互相跳','index.html','?wtdemo=1#want',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),o=[document.querySelectorAll('.wt-dr li').length,document.querySelector('.wt-head p').textContent];const b=document.querySelector('[data-wcol]');if(!b)return[...o,'沒有館藏'];b.click();for(let i=0;i<50&&!document.querySelector('dialog[open] [data-wask]');i++)await W(100);o.push(location.hash,!!document.querySelector('dialog[open] [data-wask]'));document.querySelector('[data-wask]').click();for(let i=0;i<50&&document.activeElement.id!=='want-w5';i++)await W(100);await W(300);return[...o,location.hash,document.activeElement.id]});
    if(r[2]!=='沒有館藏'&&r.join('|')!=='1|還想要 2 件・已入手 2 件|#toys|true|#want|want-w5')throw new Error(r.join('|'))});
  for(const[n,o]of[['桌機',{viewport:{width:1300,height:900}}],['iPhone',devices['iPhone 13']]])await page(`棄坑墓園（${n}）`,'index.html','?tombdemo=1#games-tomb',async pg=>{const r=await pg.evaluate(()=>{const s=document.querySelector('#games-tomb'),o=[s.classList.contains('on'),FWtomb.list().length,s.querySelectorAll('.tb-st.alive').length,document.documentElement.scrollWidth<=innerWidth];s.querySelector('.alive').click();o.push(/復活日/.test(s.querySelector('dialog[open]')?.innerText));return o});
    if(r.join()!=='true,3,1,true,true')throw new Error(r.join())},o);
  await page('迎接小夥伴一天一次','index.html','?hello=1',async pg=>{await pg.waitForSelector('.fw-hello.on');const h=await pg.evaluate(()=>{const d=document.querySelector('.fw-hello'),a=d.querySelector('a').getAttribute('href');d.querySelector('button').click();return a});if(!h.startsWith('#pet/'))throw new Error('連結不對：'+h);
    await pg.goto(url('index.html'));await pg.waitForTimeout(2200);if(await pg.$('.fw-hello'))throw new Error('同一天又出現')});
  await page('卡牌全部一起看','index.html','?mock=true#cards',async pg=>{await pg.waitForSelector('#cdroom .cdcell');const r=await pg.evaluate(()=>{const A=FWcards.list(),i=document.querySelector('[data-cq]');FWcards.show(A.map(c=>c.id),A[0].n);i.value=A[0].n.slice(0,1);i.dispatchEvent(new Event('input'));return document.querySelector('.cdsum').textContent});if(!r.includes('所有分頁'))throw new Error('改關鍵字後範圍被重設：'+r)});
  // 2026-12-31 精修報告第二輪：單卡網址離開就拿掉、留言上限、搜尋和展桌的分享網址能重現、空卡冊看封面
  await page('單卡網址不搶頁','index.html','?mock=true&card=cd1#cards',async pg=>{await pg.waitForSelector('#cddlg[open]');const u=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n));document.querySelector('#cddlg').close();await W(300);location.hash='#schedule';await W(300);return location.href});
      if(/card=/.test(u))throw new Error('離開卡牌櫃後網址還留著單卡：'+u);await pg.reload({waitUntil:'load'});await pg.waitForTimeout(900);if(await pg.evaluate(()=>location.hash!=='#schedule'||!!document.querySelector('dialog[open]')))throw new Error('重新整理又跳回單卡')});
  await page('分享搜尋與展桌','index.html','?mock=true&csec=slab&cq=%E7%A4%BA%E7%AF%84&cf_gco=BGS&csort=name#cards',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),$=q=>document.querySelector(q),out=[],n=()=>document.querySelectorAll('.cdcell').length;
      if(n()!==1||$('[data-cq]').value!=='示範'||$('[data-cf=gco]').value!=='BGS')out.push('搜尋網址沒有還原：'+n());const u=new URL(FWcards.share()).searchParams;if(u.get('csec')!=='slab'||u.get('cf_gco')!=='BGS'||u.get('csort')!=='name')out.push('分享網址少了條件：'+u);
      $('[data-call]').click();if(!/call=1/.test(FWcards.share()))out.push('全部一起看沒有帶進網址');
      $('[data-cbtab]').click();await W(100);$('.cd-cover[data-b="0"]').click();return out});if(r.length)throw new Error(r.join('；'))});
  await page('朋友的展桌','index.html','?mock=true&desk=cd2,cd1&dn=TEST&dt=1#cards',async pg=>{await pg.waitForSelector('.cd-desk[open]');const r=await pg.evaluate(async()=>{const d=document.querySelector('.cd-desk'),n=d.querySelectorAll('.cd-order li').length,t=d.querySelector('input').value,b=d.querySelectorAll('.cd-order button').length;d.close();await new Promise(k=>setTimeout(k,300));
      return[n,t,b,document.querySelector('[data-count]').textContent,localStorage.getItem('fw.cards.exhibit.v1')]});if(r.join()!=='2,TEST,0,0/3,')throw new Error('朋友的展桌不對：'+JSON.stringify(r))});
  // 2026-12-31 館長公告欄：排在週表和「來伍輪玩」中間、第一次來不標「新增」、隔天再來會標、點過蓋已閱；沒有新內容就不出現
  for(const [n,o] of [['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`館長公告欄（${n}）`,'index.html','?nwdemo=1',async pg=>{const at=()=>pg.evaluate(()=>{const e=document.getElementById('nwblk'),q=s=>e.querySelectorAll(s).length;
      return[!e.hidden,e.previousElementSibling.id,e.nextElementSibling.id,q('li'),q('.nw-new'),q('.nw-st'),document.documentElement.scrollWidth<=innerWidth].join()});const a=await at();
    await pg.evaluate(()=>{const s=JSON.parse(localStorage.getItem('fw-nw'));sessionStorage.x=1;addEventListener('pagehide',()=>localStorage.setItem('fw-nw',JSON.stringify({...s,v:Date.now()-30*864e5})))});await pg.reload();await pg.waitForTimeout(1200);const b=await at();
    await pg.click('#nwblk [data-nw="0"]');await pg.waitForTimeout(600);const h=new URL(pg.url()).hash;await pg.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close());location.hash='#home'});await pg.waitForTimeout(400);const c=await at();
    if(a!=='true,wkblk,fanblk,3,0,0,true'||b!=='true,wkblk,fanblk,3,3,0,true'||c!=='true,wkblk,fanblk,3,2,1,true'||h!=='#songs')throw new Error('公告欄不對：'+[a,b,c,h].join(' / '))},o);
  await page('館長公告欄（沒有新東西）','index.html','',async pg=>{const r=await pg.evaluate(()=>{const e=document.getElementById('nwblk');return[e.hidden,e.querySelectorAll('li').length,e.offsetHeight]});if(r[0]?r[2]:!r[1]||!r[2])throw new Error('空的公告欄露出來了：'+r)});
  // 投稿完成後直達：有影片就連影片，沒有就打開那首歌；鑑定跳到那一份；後台沒選的照舊
  await page('投稿直達','index.html','#fans',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(k=>setTimeout(k,n)),h=async c=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode('fw|'+c)))].slice(0,6).map(x=>x.toString(16).padStart(2,'0')).join('');
      SG.push({id:'t1',t:'測試歌',a:'',l:'中文',g:[],who:'諾琳',p:[{d:'2026-01-02',c:'https://youtu.be/aaaaaaaaaaa'},{d:'2026-01-01'}]});const v=RV[0].id;
      Object.assign(WQ,{[await h('AAAAA2')]:['s','已唱',['t1','2026-01-02']],[await h('AAAAA3')]:['s','已唱',[SG[0].id,'1999-01-01']],[await h('AAAAA4')]:['w','已受苦',v],[await h('AAAAA5')]:['s','已唱'],[await h('AAAAA6')]:['w','已受苦']});
      for(const c of ['AAAAA2','AAAAA3','AAAAA4','AAAAA5','AAAAA6']){const f=document.querySelector('#wq form');f.querySelector('input').value=c;f.requestSubmit();await W(150)}
      const o=[...document.querySelectorAll('#wq .wqi')].reverse().map(e=>{const a=e.querySelector('.wqgo,a');return a.getAttribute('href')||a.textContent});
      document.querySelector('#wq [data-s]').click();await W(600);o.push(location.hash,document.getElementById('sgd').open&&document.getElementById('sgdt').textContent===SG[0].t);document.getElementById('sgd').close();await W(300);
      location.hash='#fans';await W(300);document.querySelector('#wq [data-k]').click();await W(600);o.push(location.hash,document.querySelector('.fw-hit')?.dataset.rid===String(v));return o});
    if(r.join('|')!=='https://youtu.be/aaaaaaaaaaa|看這首歌的紀錄|看這份鑑定|#songs|#kuso|#songs|true|#kuso|true')throw new Error('投稿直達不對：'+r.join('|'))});
  await page('留言上限','index.html','#songform',async pg=>{const r=await pg.evaluate(()=>[...document.querySelectorAll('form[data-form]')].map(f=>{const t=f.elements.why0||f.elements.why;if(!t||t.type==='hidden')return'';t.value='字'.repeat(t.maxLength);t.dispatchEvent(new Event('input',{bubbles:true}));
      if(f.elements.hrs)f.elements.hrs.selectedIndex=4;const n=t.closest('label').querySelector('.wq-n')?.textContent;let sent='';const o=f.elements.why;f.addEventListener('submit',e=>{sent=o.value;e.stopImmediatePropagation();e.preventDefault()},{once:true});f.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
      return sent.length<=300&&sent.endsWith('字'.repeat(t.maxLength))&&/ 0 /.test(n)?'':f.dataset.form+' '+sent.length+' '+n}).filter(Boolean));if(r.length)throw new Error('留言會被截掉：'+r)});
  await page('歌回唱片大小','index.html','',async pg=>{const w=await pg.evaluate(()=>{location.hash='#songs';return new Promise(r=>setTimeout(()=>r(document.querySelector('.sgrec')?.offsetWidth||0),500))});if(w>80)throw new Error('唱片寬 '+w+'px，會蓋住歌名')});
  // 2026-12-25 健檢：3D 載入中切到照片，晚到的 3D 不能蓋上去；過去直播篩選後沒有紀錄要說清楚；舊的 40 字卡片連結還認得
  await page('展示台切換與篩選','index.html','#live',async pg=>{
    const f=await pg.evaluate(async()=>{const o=window.fetch;window.fetch=(u,x)=>/streams\.json/.test(u)?Promise.resolve(new Response(JSON.stringify({list:[{c:'luoluo1030',start:'2026-12-20T12:00:00Z',title:'T',min:60}]}))):o(u,x);
      const w=()=>new Promise(r=>setTimeout(r,200)),box=document.querySelector('[data-pl]');document.querySelector('[data-plre]')?.click();await w();document.querySelector('[data-pw=noreen_cani]').click();const a=box.textContent;box.querySelector('[data-plall]')?.click();return[a,box.querySelectorAll('li').length]});
    if(!/目前沒有諾琳的紀錄/.test(f[0])||f[1]!==1)throw new Error('過去直播篩選不對：'+JSON.stringify(f));
    if(await pg.evaluate(()=>{const id='a'.repeat(42);return fwCardId([{id}],id.slice(0,40))!==id||fwCardId([{id:'x'}],'x')!=='x'}))throw new Error('舊的 40 字卡片連結認不得');
    let go;const gate=new Promise(r=>go=r);await pg.route(/model-viewer/,async r=>{await gate;r.fulfill({contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:"customElements.define('model-viewer',class extends HTMLElement{})"})});
    const id=await pg.evaluate(()=>FWtoys.list().find(t=>t.glb)?.id);if(!id)return;
    await pg.evaluate(id=>{location.hash='#toys';FWtoys.open(id);document.querySelector('[data-tm="3d"]').click();document.querySelector('[data-tm="spin"],[data-tm="ph"]').click()},id);go();await pg.waitForTimeout(600);
    if(await pg.evaluate(()=>!!document.querySelector('.ts-in model-viewer')||document.querySelector('[data-tm="spin"],[data-tm="ph"]').getAttribute('aria-pressed')!=='true'))throw new Error('切到照片後又被 3D 蓋掉')});
  // 3D 要能轉到公仔底部：拖曳上限放到正下方，並有「看底部」按鈕（手機上下滑是捲頁面）
  await page('3D 看底部','index.html','#toys',async pg=>{await pg.route('**/model-viewer.min.js',r=>r.fulfill({contentType:'text/javascript',body:"customElements.define('model-viewer',class extends HTMLElement{getCameraOrbit(){return{theta:0,phi:1.36}}})"}));
    const r=await pg.evaluate(async()=>{const t=FWtoys.list().find(t=>t.glb);if(!t)return null;FWtoys.open(t.id);document.querySelector('[data-tm="3d"]').click();for(let i=0;i<40&&!document.querySelector('model-viewer');i++)await new Promise(r=>setTimeout(r,50));
      const m=document.querySelector('model-viewer'),b=document.querySelector('.ts-bot'),o=[parseInt(m.getAttribute('max-camera-orbit').split(' ')[1])>=165,b.disabled];m.dispatchEvent(new Event('load'));b.click();o.push(m.cameraOrbit,b.textContent);b.click();o.push(m.cameraOrbit,b.textContent);return o.join('|')});
    if(r&&r!=='true|true|0deg 165deg auto|回正面|0deg 78deg auto|看底部')throw new Error(r)});
  // 跨年（2026-12-25 健檢）：一月的年度回顧先顯示去年，不要一打開全部是 0；「今年玩過」跟著年份走
  await page('跨年','index.html','#wrapped',async pg=>{await pg.clock.setFixedTime(new Date('2027-01-01T04:00:00Z'));await pg.reload({waitUntil:'load'});await pg.waitForTimeout(800);
    const r=await pg.evaluate(()=>{const y=document.getElementById('fw5wy');[...document.querySelectorAll('#chips .chip')].find(b=>b.textContent==='今年玩過').click();
      return{y:y.value,all:[...y.options].map(o=>o.value),n:parseInt(document.getElementById('count').textContent),want:FWG.G.filter(g=>g.last>='2027').length}});
    if(r.y!=='2026'||r.n!==r.want)throw new Error('跨年後不對：'+JSON.stringify(r))});
  // 手機：「珞珞／諾琳」這排按鈕的字不能折成直排
  await page('手機按鈕不直排','index.html','#games-roll',async pg=>{const bad=[];for(const h of ['games-roll','games']){await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(500);
      bad.push(...await pg.evaluate(()=>[...document.querySelectorAll('.page.on .gwho .chip')].filter(b=>(b.querySelector('b')||b).offsetHeight>56||(b.querySelector('b')&&b.querySelector('b').offsetHeight>30)||b.getBoundingClientRect().right>innerWidth).map(b=>b.textContent+' '+b.offsetWidth+'x'+b.offsetHeight)))}
    if(bad.length)throw new Error(bad.join('、'))},{viewport:{width:360,height:780}});
  // 遊戲分頁按鈕（2027-01-02）：每顆都有圖示、名稱和數量，沒有表情符號；數量跟著選的遊戲庫換，和書架的數字一致
  for(const [n,w] of [['桌機',1400],['iPad',820],['手機',360]])await page(`遊戲分頁按鈕（${n}）`,'index.html','?tombdemo=1#games',async pg=>{const bad=await pg.evaluate(async()=>{const W=t=>new Promise(k=>setTimeout(k,t)),q=s=>document.querySelector(s),o=[],c=()=>[...q('#count').textContent.matchAll(/\d+/g)].map(Number),tab=h=>parseInt(q(`#games .gm-tabs a[href="#${h}"] small`).textContent.replace(/,/g,''));
      for(const s of ['[data-w="0"]','[data-w="1"]','[data-w="2"]']){q('#gwho '+s).click();await W(60);if(tab('games')!==c().at(-1))o.push(s+' 全部 '+tab('games')+'≠'+c())}
      q('#gwho [data-w="0"]').click();location.hash='#games-done';await W(600);if(tab('games-done')!==c()[0])o.push('通關神作 '+tab('games-done')+'≠'+c());
      for(const h of ['games','kuso','games-roll','games-tomb']){location.hash='#'+h;await W(600);const A=[...document.querySelectorAll('.page.on .gm-tabs a')];if(A.length!==5)o.push(h+' 分頁 '+A.length);
        for(const a of A){const b=a.querySelector('b'),r=a.getBoundingClientRect(),t=b.getBoundingClientRect();if(!a.querySelector('.gm-i')||!a.querySelector('small').textContent||/\p{Extended_Pictographic}/u.test(a.textContent)||t.right>r.right||t.left<r.left||r.right>innerWidth)o.push(h+' '+a.textContent)}}
      return o});if(bad.length)throw new Error(bad.join('、'))},{viewport:{width:w,height:800}});
  // 其他展間的名牌按鈕（2027-01-02）：每顆有圖示、沒有表情符號、字不超出；分類的數量和按下去看到的清單一致；會重畫的兩排切換後還是名牌；每一館的館名有圖示
  for(const [n,w] of [['桌機',1400],['iPad',820],['手機',360]])await page(`展間名牌按鈕（${n}）`,'index.html','#toys',async pg=>{const bad=await pg.evaluate(async()=>{const W=t=>new Promise(k=>setTimeout(k,t)),$=s=>[...document.querySelectorAll(s)],o=[];
      const look=h=>{const A=$('.page.on :is(.gm-tabs,.gm-who)>button').filter(x=>x.offsetWidth);if(!A.length)o.push(h+' 沒有名牌');for(const a of A){const r=a.getBoundingClientRect(),t=a.querySelector('b')?.getBoundingClientRect();
        if(!a.querySelector('.gm-i')||!t||/\p{Extended_Pictographic}/u.test(a.textContent)||t.right>r.right||t.left<r.left||r.right>innerWidth)o.push(h+' '+a.textContent)}};
      const go=async h=>{location.hash='#'+h;await W(600)};
      for(const [h,k,q,L] of [['toys','v','[data-tf=k]','FWtoys'],['posters','pk','[data-pk]','FWposters'],['fanart','ak','[data-ak]','FWart'],['timeline','v','[data-tc=k]','FWtl'],['films','ft','[data-ft]','FWfilms']]){await go(h);const B=$(`#${h} ${q}`);if(!B.length)continue;look(h);
        for(const b of B){const v=b.dataset[k],c=window[L].list().filter(x=>!v||x.k===v).length;if(parseInt(b.querySelector('small').textContent)!==c)o.push(h+' 數量不對 '+b.textContent)}
        const b=B.at(-1);b.click();await W(60);if(!b.matches('[aria-pressed=true],[aria-selected=true]')||!b.querySelector('.gm-i'))o.push(h+' 按了沒反應');look(h+' 切換後')}
      await go('gear');look('gear');$('#gear [data-dk]').at(-1)?.click();await W(60);look('gear 換桌子');await go('keep');look('keep');$('#keep [data-kt="2"]')[0].click();await W(60);look('keep 換分頁');
      for(const h of 'museum,songs,vinyl,closet,gear,books,films,fanart,timeline,toys,want,pets,treasure,posters,keep,games,kuso'.split(','))if(!document.querySelector(`#${h} .rm-t>.gm-i`))o.push(h+' 館名沒有圖示');
      return o});if(bad.length)throw new Error([...new Set(bad)].join('、'))},{viewport:{width:w,height:800}});
  // 遊戲架：架上只有封面和名牌，點開的介紹卡要有原本的資料；卡上的標籤能篩選書架；共同遊戲庫也點得開
  await page('遊戲架介紹卡','index.html','#games',async pg=>{const n=()=>pg.evaluate(()=>parseInt(document.getElementById('count').textContent)),all=await n();
    await pg.click('#grid .g .cv');const r=await pg.evaluate(()=>{const d=document.querySelector('.rm-d'),q=s=>!!d.querySelector(s);return d.open&&q('h3')&&q('.hrs')&&q('.fw-gpb')&&q('a[href*="steampowered"]')&&!q('.rm-lab')});if(!r)throw new Error('介紹卡少了東西');
    const t=await pg.evaluate(()=>{const g=FWG.G.find(g=>(g.t||[]).length);document.querySelector('.rm-d').close();return g&&g.t[0]});
    if(t){await pg.evaluate(t=>{const c=[...document.querySelectorAll('#grid .tg button')].find(b=>b.dataset.t);c.closest('.g').querySelector('.rm-lab').click()},t);await pg.click('.rm-d .tg button');
      if(await pg.evaluate(()=>document.querySelector('.rm-d').open||!document.getElementById('tag').value)||await n()>=all)throw new Error('標籤沒有篩選')}
    await pg.click('#gwho [data-w="2"]');await pg.click('#recent .rm-lab');if(!await pg.evaluate(()=>!!document.querySelector('.rm-d[open] .coh')))throw new Error('共同遊戲庫打不開')});
  // 黑膠唱片櫃：第一張在正中間，下一張、翻面、換 B 面都要有作用，唱片資料要在說明紙裡
  await page('黑膠唱片櫃','index.html','#vinyl',async pg=>{await pg.waitForTimeout(1500);const at=()=>pg.evaluate(()=>{const s=document.getElementById('vsh').getBoundingClientRect(),m=s.x+s.width/2;return[...document.querySelectorAll('.vc')].map(c=>[Math.abs(c.getBoundingClientRect().x+c.getBoundingClientRect().width/2-m),c.querySelector('b').firstChild.textContent]).sort((a,b)=>a[0]-b[0])[0]});
    const a=await at();if(a[0]>6)throw new Error('第一張沒有置中：'+a);await pg.click('[data-v=next]');await pg.waitForTimeout(1500);const b=await at(),t=await pg.evaluate(()=>document.querySelector('#vdet .rm-paper h3')?.textContent);if(b[1]===a[1]||t!==b[1])throw new Error('下一張不對：'+b+'／'+t);
    const pr=await pg.evaluate(()=>{const s=document.querySelector('#vdet .vstage').getBoundingClientRect();return[...document.querySelectorAll('#vdet .rm-ledge i')].filter(e=>{const r=e.getBoundingClientRect();return r.width>40&&(r.right<=s.left||r.left>=s.right)}).length});if(pr!==4)throw new Error('層板擺設應有 4 樣且不擋到唱片，現在 '+pr);
    const jk=await pg.evaluate(()=>{const R=q=>document.querySelector(q).getBoundingClientRect(),j=R('#vinyl .jk'),w=R('#vinyl .jk .rm-rack'),c=R('#vinyl .jk .vctl'),v=R('.vc .fc');return c.top>w.bottom&&c.bottom<j.bottom&&v.top>w.top&&v.bottom<w.bottom});if(!jk)throw new Error('封套要在點唱機的玻璃窗裡、按鈕要在窗下的木面板上');
    await pg.click('[data-v=flip]');await pg.click('[data-side]');await pg.waitForTimeout(1900);if(!await pg.evaluate(()=>document.querySelectorAll('.slv.flip').length===1&&!!document.querySelector('.dsk.fl')))throw new Error('翻面沒有作用')},{viewport:{width:1300,height:900}});
  // 黑膠頭尾相連：往回轉超過一圈，每一站都要轉到正確那張、左右兩側都有唱片
  for(const[nm,o]of[['電腦',{viewport:{width:1300,height:900}}],['手機',{viewport:{width:390,height:844},isMobile:true,hasTouch:true}]])await page('黑膠頭尾相連 '+nm,'index.html','#vinyl',async pg=>{await pg.waitForTimeout(1200);
    const e=await pg.evaluate(async()=>{const s=document.getElementById('vsh'),C=[...document.querySelectorAll('#vinyl .vc')],n=C.length,w=t=>new Promise(r=>setTimeout(r,t)),o=[];let at=0;
      const ck=()=>{const b=s.getBoundingClientRect(),m=b.x+b.width/2,x=C.map((c,i)=>{const r=c.getBoundingClientRect();return[i,r.x+r.width/2-m]}).sort((a,b)=>Math.abs(a[1])-Math.abs(b[1]));
        if(x[0][0]!==at||Math.abs(x[0][1])>6)o.push(`應該是第 ${at} 張，現在第 ${x[0][0]} 張偏 ${Math.round(x[0][1])}`);for(const d of[-1,1])if(!x.slice(1,3).some(y=>y[0]===(at+d+n)%n&&y[1]*d>0))o.push(`第 ${at} 張的${d<0?'左':'右'}邊是空的`)};
      ck();for(let k=0;k<n+2;k++){s.parentNode.parentNode.querySelector('[data-v=prev]').click();at=(at-1+n)%n;const c=C[at],b=s.getBoundingClientRect();for(let t=0;t<66;t++){await w(60);const r=c.getBoundingClientRect();if(Math.abs(r.x+r.width/2-b.x-b.width/2)<1.5)break}ck()}return o});
    if(e.length)throw new Error(e.slice(0,4).join('；'))},o);
  // 手機：黑膠唱片轉動時，頁面不能被撐寬（2026-12-25 會左右晃 7px）
  await page('黑膠間聆聽設備','index.html','?hfdemo=1#vinyl',async pg=>{const e=await pg.evaluate(()=>{const o=[],q=s=>document.querySelector(s),D=FWhifi.list();
    if(document.querySelectorAll('#hfroom [data-hf]').length!==D.length)o.push('件數不對');if(!q('#vinyl .hf-go .btn'))o.push('上面沒有前往按鈕');
    q('#hfroom [data-hf]').click();if(!q('#hfdlg').open||!q('#hfdt').textContent)o.push('點了打不開');q('#hfdlg').close();
    if(window.FWgear?.list().some(g=>D.some(x=>x.id===g.id)))o.push('聆聽設備混進裝備庫');return o});if(e.length)throw new Error(e.join('；'))});
  await page('手機黑膠頁不左右晃','index.html','#vinyl',async pg=>{const w=await pg.evaluate(async()=>{let m=0;for(let i=0;i<60;i++){m=Math.max(m,document.documentElement.scrollWidth-innerWidth);await new Promise(r=>setTimeout(r,80))}return m});
    if(w>0)throw new Error('超出 '+w+'px')},{viewport:{width:360,height:780},isMobile:true,hasTouch:true});
  // 鍵盤：第一個 Tab 是「跳到主要內容」；換頁後焦點在新頁面的大標；每一頁都剛好一個第一層標題
  await page('鍵盤與大標','index.html','',async pg=>{const at=()=>pg.evaluate(()=>{const a=document.activeElement;return a.className+'|'+a.textContent.trim().slice(0,20)});
    await pg.keyboard.press('Tab');if(!(await at()).startsWith('fwskip'))throw new Error('第一個 Tab 不是跳到主要內容：'+await at());
    await pg.keyboard.press('Enter');if(!await pg.evaluate(()=>!!document.activeElement.closest('main')&&!location.hash))throw new Error('跳到主要內容沒有作用');
    const bad=[];for(const h of await pg.evaluate(()=>FWG.PG)){if(h==='petp')continue;await pg.evaluate(h=>{document.activeElement.blur();location.hash='#'+h},h);await pg.waitForFunction(h=>document.querySelector('.page.on').id===h&&document.activeElement!==document.body,h,{timeout:8000}).catch(()=>{});
      const r=await pg.evaluate(h=>{const v=e=>e.getClientRects().length>0,H=[...document.querySelectorAll('main h1,main [role=heading][aria-level="1"]')].filter(e=>v(e)&&!(e.tagName==='H1'&&e.hasAttribute('aria-level'))),a=document.activeElement;
        return{n:H.length,f:h==='home'||(H[0]===a&&!!a.closest('#'+CSS.escape(h))),m:(H[0]?.getAttribute('aria-label')||H[0]?.textContent||'').trim()==='博物館',a:a.tagName+' '+a.textContent.trim().slice(0,12)}},h);if(r.m)bad.push(`#${h}：大標念成「博物館」，不是館名`);if(r.n!==1||!r.f)bad.push(`#${h}：第一層標題 ${r.n} 個，焦點在 ${r.a}`)}
    if(bad.length)throw new Error(bad.join('\n      '))},{viewport:{width:1300,height:900}});
  // 慢的網路：程式還沒跑完時，整頁不能先內縮再彈回（載入標記和元件樣式撞名過）；手機的年份不能黏在一起
  await page('載入時不跳動','index.html','#timeline',async pg=>{const r=await pg.evaluate(()=>{const c=document.documentElement.classList;c.add('fw-boot');const b=document.body.getBoundingClientRect(),o=[b.x,b.y];c.remove('fw-boot');
      const g=[...document.querySelectorAll('#timeline .tl-gauge a')].map(e=>{const k=document.createRange();k.selectNodeContents(e.querySelector('span'));return k.getBoundingClientRect()});return{o,boot:document.documentElement.outerHTML.includes('c.add("fw-boot")'),hit:g.filter((x,i)=>i&&Math.abs(x.top-g[i-1].top)<4&&x.left-g[i-1].right<4).length,n:g.length}});
    if(r.o.some(x=>x)||!r.boot||r.hit||r.n<2)throw new Error('載入時跳動或年份黏在一起：'+JSON.stringify(r))},devices['iPhone 13']);
  // 首頁瘦身：離線也能開（Service Worker 要連 app/ 的程式一起存）；程式沒換版時直接用快取，不再下載
  if(!process.argv[2]||'離線與快取'.includes(process.argv[2])){const http=require('http'),fs=require('fs');const hit=[];let down=false;
    const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.png':'image/png','.webmanifest':'application/json'};
    const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');hit.push(u.pathname);if(down)return q.socket.destroy();const f=path.join(ROOT,u.pathname==='/'?'index.html':decodeURIComponent(u.pathname));
      if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(f).pipe(r)});
    await new Promise(k=>srv.listen(0,'127.0.0.1',k));const B=`http://localhost:${srv.address().port}/`;const c=await br.newContext();const pg=await c.newPage();const errs=[];pg.on('pageerror',e=>{if(!IGNORE.some(r=>r.test(e.message)))errs.push(e.message)});
    await c.route(u=>!u.href.startsWith(B),r=>r.abort());
    try{await pg.goto(B);await pg.evaluate(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>navigator.serviceWorker.controller||new Promise(k=>navigator.serviceWorker.addEventListener('controllerchange',k,{once:true}))));
      hit.length=0;await pg.reload();await pg.waitForTimeout(500);const re=hit.filter(x=>x.startsWith('/app/'));if(re.length)errs.push('回訪又下載了 '+re.length+' 個程式：'+re[0]);
      // 看過的圖：再打開時直接用快取，不能一開頁就全部重抓（會把慢的網路塞滿）；過一會才在背景更新
      await pg.waitForTimeout(1500);hit.length=0;await pg.reload();await pg.waitForTimeout(1500);const im=()=>hit.filter(x=>/^\/assets\/.*webp$/.test(x)).length,i0=im();await pg.waitForTimeout(7500);if(i0>3||im()<10)errs.push(`圖片更新的時機不對：一開頁抓 ${i0} 張，之後 ${im()} 張`);
      down=true;await pg.reload();await pg.waitForTimeout(500);const n=await pg.evaluate(()=>[window.FWG&&FWG.PG.length>20,getComputedStyle(document.querySelector('.nav .logo')).fontSize,typeof FW.i18n]);if(!n[0]||n[2]==='undefined')errs.push('離線打不開：'+n)}
    catch(e){errs.push('測試本身失敗：'+e.message)}
    checked++;if(errs.length){bad.push(['離線與快取',errs]);console.log('❌ 離線與快取');errs.slice(0,5).forEach(e=>console.log('   ',e))}else console.log('✅ 離線與快取');await c.close();srv.close()}
  // 播放器點了才載入；結構化資料要能解析，成員和帳號都在
  await page('播放器與結構化資料','index.html','#live',async pg=>{const n=s=>pg.evaluate(s=>document.querySelectorAll(s).length,s);
    const g=await pg.evaluate(()=>JSON.parse(document.getElementById('fw-ld').textContent)['@graph'].map(x=>x['@type']+':'+(x.sameAs||[]).length));
    if(g.join()!=='Organization:2,Person:5,Person:3,WebSite:0')throw new Error('結構化資料不對：'+g);
    await pg.evaluate(()=>document.dispatchEvent(new CustomEvent('twitch',{detail:{st:{luoluo1030:'5 分',noreen_cani:'5 分'},ok:true}})));
    if(await n('#lvg iframe')||await n('#lvg [data-lvplay]')!==2)throw new Error('還沒點就載入了 Twitch');
    await pg.click('[data-lvplay=luoluo1030]');if(await n('#lvg iframe')!==1||await n('#lvg [data-lvplay]')!==1)throw new Error('點了沒有播放器');
    await pg.goto(url('index.html','?v='+await pg.evaluate(()=>document.documentElement.innerHTML.match(/const VN=\[\{"id":"([\w-]+)"/)[1])+'#vinyl'));await pg.waitForTimeout(1200);
    if(await n('iframe.vsp')||await n('[data-spplay]')!==1)throw new Error('黑膠頁的 Spotify 按鈕不對');
    await pg.click('[data-spplay]');if(await n('iframe.vsp')!==1)throw new Error('點了沒有 Spotify 播放器')},{viewport:{width:1300,height:900}});
  // 主選單：滑鼠或手指停在「目前這一頁」上時，字和底色仍要分得清楚（iPad 點過會停在 hover）；下拉選單和語言選單也一樣
  await page('選單目前頁停留時看得清','index.html','#spotify',async pg=>{const bad=[],cur=async(sel,n)=>{await pg.hover(sel);await pg.waitForTimeout(300);
      const c=await pg.evaluate(sel=>{const e=document.querySelector(sel),x=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),L=()=>{const f=[...x.getImageData(0,0,1,1).data].slice(0,3).map(v=>(v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*f[0]+.7152*f[1]+.0722*f[2]},put=c=>{x.fillStyle=c;x.fillRect(0,0,1,1)};
        if(!e.matches(':hover'))return 0;put('#3b2112');const P=[];for(let p=e;!p.matches('header.nav');p=p.parentElement)P.unshift(getComputedStyle(p).backgroundColor);P.forEach(put);const a=L();put(getComputedStyle(e).color);const b=L();return(Math.max(a,b)+.05)/(Math.min(a,b)+.05)},sel);if(c<4.5)bad.push(n+' '+c.toFixed(2))};
    await cur('#mainnav>a[href="#spotify"]','音樂動態');
    await pg.evaluate(()=>{location.hash='#games'});await pg.waitForSelector('#games.on');await pg.click('#mainnav [aria-controls=ddm3]');await cur('#ddm3 a[href="#games"]','遊戲收藏館');
    await pg.click('.fw-tools .fw-langdd>button');await cur('.fw-tools .fw-langdd .sub [aria-current=true]','中文');
    if(bad.length)throw new Error('看不清楚：'+bad)},{viewport:{width:1194,height:834}});
  // 展廳上一間／下一間：一路按下一間能走完每一間再繞回來；籌備中的展間也要有導覽；3D 載不到要換成照片
  await page('展廳上一間下一間','index.html','#games',async pg=>{const seen=[];for(let i=0;i<20;i++){const h=await pg.evaluate(()=>location.hash.slice(1));if(seen.includes(h))break;seen.push(h);
      await pg.click(`#${h} .hallnav a:last-child`);await pg.waitForFunction(h=>!document.getElementById(h).classList.contains('on'),h);await pg.waitForTimeout(500)}
    const n=await pg.evaluate(()=>document.querySelectorAll('#ddm3 a:not([href="#lost"])').length-1)/* 失物招領處不是展廳，不在上一間下一間裡 */;if(seen.length!==n)throw new Error(`走了 ${seen.length} 間，選單有 ${n} 間`);
    const no=await pg.evaluate(()=>['kuso','games-roll',...FWG.HALLS.map(x=>x[0])].filter(h=>h!=='museum'&&!document.querySelector(`#${h} .hallnav a.hall0[href="#museum"]`)));if(no.length)throw new Error('沒有導覽：'+no)},{viewport:{width:1300,height:900}});
  // 館員工作證：翻面後看不到的那一面不能被鍵盤或朗讀讀到；手機不能左右捲
  await page('館員工作證','index.html','#m/l',async pg=>{const r=await pg.evaluate(()=>{const b=FWBadge.make({k:'l',n:'<b>測試</b>',job:'職業',hp:'文案',hpv:140,lv:3,sk:['技能'],bars:[['合作','🤝',30]],cnt:[['遊戲',1234,'款']],tw:'https://example.com/',x:'javascript:1',spr:'og.png'});
      document.querySelector('#m-l [data-mb]').prepend(b);const [A,B]=b.querySelectorAll('.fwb-f'),s0=[A.inert,B.inert];b.querySelector('.fwb-a .fwb-x').click();
      return {s0,s1:[A.inert,B.inert],name:b.querySelector('h3').textContent,w:b.querySelector('.fwb-t i').style.width,a:b.querySelectorAll('a').length,wide:document.documentElement.scrollWidth-innerWidth}});
    if(JSON.stringify(r)!==JSON.stringify({s0:[false,true],s1:[true,false],name:'<b>測試</b>',w:'100%',a:1,wide:0}))throw new Error(JSON.stringify(r))},devices['iPhone 13']);
  // 個人頁和糞作輪盤的新佈景、手機底部選單：關於那幾頁不能亮「首頁」；展間最後一排不能只剩一間
  await page('個人頁、輪盤佈景與手機選單','index.html','#m/n',async pg=>{const e=[];
    for(const [h,id,tab] of [['#m/n','m-n',''],['#crew','crew',''],['#games-roll','games-roll','dex'],['#home','home','home']]){await pg.evaluate(h=>{location.hash=h},h);await pg.waitForTimeout(500);
      const r=await pg.evaluate(id=>{const P=document.getElementById(id),a=[...P.querySelectorAll('.rm-halls a')],y=a.map(x=>x.offsetTop);return{tab:document.querySelector('#fwtab [aria-current]')?.dataset.tab||'',room:!P.matches('.rm-room')||a.length>9&&P.dataset.t!=='',last:y.filter(v=>v===y.at(-1)).length,wide:document.documentElement.scrollWidth-innerWidth}},id);
      if(r.tab!==tab||!r.room||r.last===1||r.wide>0)e.push(h+JSON.stringify(r))}
    if(e.length)throw new Error(e.join('、'))},devices['iPhone 13']);
  // 館長想入手：每張申請單都在書桌裡，印章不蓋到文字，不能左右捲
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`館長想入手清單（${n}）`,'index.html','?wtdemo=1#want',async pg=>{const r=await pg.evaluate(()=>({n:FWwant.list().length,rows:document.querySelectorAll('.wt-row').length,on:document.getElementById('want').offsetHeight>0,nav:!!document.querySelector('#ddm3 a[href="#want"]'),wide:document.documentElement.scrollWidth-innerWidth,desk:(d=>[...document.querySelectorAll('.wt-row')].every(e=>{const b=e.getBoundingClientRect(),t=e.querySelector('.wt-st').getBoundingClientRect(),x=e.querySelector('.wt-tx>:last-child').getBoundingClientRect();return b.left>=d.left&&b.right<=d.right&&b.bottom<=d.bottom&&t.top>=x.bottom-12}))(document.querySelector('.wt-desk').getBoundingClientRect())}));
    if(!r.n||r.rows!==r.n||!r.on||!r.nav||r.wide>0||!r.desk)throw new Error('清單沒有正常顯示：'+JSON.stringify(r))},o);
  // 光影放映室：銀幕投最近看完的一部、每部追劇中各一台電視、篩選和雷文摺疊照常，沒有片單時銀幕照樣亮著
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`光影放映室（${n}）`,'index.html','?fdemo=1#films',async pg=>{const r=await pg.evaluate(()=>{const $=(q)=>[...document.querySelectorAll('#films '+q)],L=FWfilms.list(),W=L.filter(f=>f.st==='watching'),D=L.filter(f=>f.st==='done'&&f.ed).sort((a,b)=>b.ed<a.ed?-1:1),scr=$('.fm-scr')[0].getBoundingClientRect(),t=$('.fm-now-t')[0].getBoundingClientRect();
      const o={now:$('.fm-now')[0].dataset.f===D[0].id,tv:$('.fm-tv').length===W.length,all:$('.fm-fr').length===L.length,inside:t.left>scr.left&&t.right<scr.right&&t.bottom<scr.bottom,wide:document.documentElement.scrollWidth-innerWidth<=0};
      $('[data-ft]')[1].click();o.filter=$('.fm-fr').length<L.length&&$('.fm-fr').length>0;const s=L.find(f=>f.spo&&f.note);if(s){FWfilms.open(s.id);const p=$('.fm-spo .fm-note')[0];o.spo=p.hidden;$('[data-fspo]')[0].click();o.spo2=!p.hidden}return o});
    if(Object.values(r).includes(false))throw new Error(JSON.stringify(r))},o);
  await page('光影放映室還沒有片單','index.html','#films',async pg=>{const r=await pg.evaluate(()=>window.FWfilms?.list().length||(document.querySelector('#films .fm-scr .fm-soon')&&document.querySelector('#films .fm-proj')&&document.documentElement.scrollWidth<=innerWidth));if(!r)throw new Error('沒有片單時銀幕不見了')},devices['iPhone 13']);
  // 萬象藏書閣：每本書都在自己的位置（在讀＝閱讀架、想讀＝推車、讀完＝書牆），篩選三區一起動，還沒有書時書牆照樣在
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`萬象藏書閣（${n}）`,'index.html','?bdemo=1#books',async pg=>{const r=await pg.evaluate(()=>{const N=q=>document.querySelectorAll('#books '+q).length,L=FWbooks.list(),c=(s,w)=>L.filter(b=>b.st===s&&(!w||!b.who||b.who===w||b.who==='b')).length,
      ok=w=>N('button.bk-r')===c('reading',w)&&N('.bk-w')===c('want',w)&&N('.bk-book')===c('done',w),W=document.querySelector('.bk-wall').getBoundingClientRect();
      const o={all:ok(),inside:[...document.querySelectorAll('.bk-book')].every(e=>{const b=e.getBoundingClientRect();return b.left>W.left&&b.right<W.right&&b.bottom<W.bottom}),wide:document.documentElement.scrollWidth-innerWidth<=0};
      document.querySelector('[data-bc=who][data-v=n]').click();o.who=ok('n');document.querySelector('.bk-book').click();o.dlg=document.getElementById('bkdlg').open&&!!document.querySelector('#bkview h3').textContent;return o});
    if(Object.values(r).includes(false))throw new Error(JSON.stringify(r))},o);
  // 書封照原圖比例，不裁切：放一張方形和一張瘦長的圖，書的外形要跟著變，而且不超出原本的位子
  await page('萬象藏書閣書封比例','index.html','?bdemo=1#books',async pg=>{const r=await pg.evaluate(async()=>{const L=[...document.querySelectorAll('#books .bk-book .bk-cv')].slice(0,2),out=[];
      for(const[i,[w,h]]of[[400,400],[300,620]].entries()){const c=document.createElement('canvas');c.width=w;c.height=h;const im=new Image();L[i].replaceChildren(im);im.src=c.toDataURL();await im.decode();await new Promise(f=>setTimeout(f,100));
        const e=L[i],p=e.parentElement;out.push(Math.abs(e.offsetWidth/e.offsetHeight-w/h)<.02&&e.offsetWidth<=p.offsetWidth&&e.offsetHeight<=p.offsetHeight+1)}return out});if(r.length!==2||r.includes(false))throw new Error('書封沒有照原圖比例：'+JSON.stringify(r))});
  // 長書名：每個寬度書名欄都要放得下最長的英文字，不能被家具擠成直條（iPad 直放、橫放都中過）；一本和兩本在讀都測
  await page('萬象藏書閣長書名','index.html','?bdemo=1#books',async pg=>{const bad=[];
    await pg.evaluate(()=>{document.querySelector('#books .bk-ri b').textContent='New Playful Data: Graphic Design and Illustration for Infographics'});
    for(const many of[0,1]){if(many)await pg.evaluate(()=>{const r=document.querySelector('#books .bk-r');r.after(r.cloneNode(true));document.querySelector('#books .bk-scene').classList.add('many')});
      for(const w of[375,641,744,834,1024,1081,1194,1280,1440]){await pg.setViewportSize({width:w,height:834});
        const r=await pg.evaluate(()=>{const b=document.querySelector('#books .bk-ri b'),c=document.createElement('canvas').getContext('2d');c.font=getComputedStyle(b).font;
          return[b.parentElement.clientWidth,Math.ceil(c.measureText('Infographics').width),document.documentElement.scrollWidth-innerWidth]});if(r[0]<r[1]||r[2]>0)bad.push([many+1+' 本',w,...r])}}
    if(bad.length)throw new Error('書名欄太窄或頁面超寬：'+JSON.stringify(bad))});
  // iPad 版面：歌名不擠成直條、書牆一排三本以上、短頁面的地板貼到頁尾、勾選框和字在同一行
  for(const[n,w,h]of[['直放',744,1133],['橫放',1133,744]])await page(`iPad 版面（${n}）`,'index.html','#songs',async pg=>{const go=async k=>{await pg.evaluate(k=>{location.hash=k},k);await pg.waitForTimeout(600)},e=[];
      const t=await pg.evaluate(()=>[...document.querySelectorAll('#songs .sc h4')].filter(x=>x.getBoundingClientRect().height>parseFloat(getComputedStyle(x).lineHeight)*2.2).map(x=>x.textContent));if(t.length)e.push('歌名被擠：'+t);
      await go('books');const c=await pg.evaluate(()=>getComputedStyle(document.querySelector('#books .bk-case')).gridTemplateColumns.split(' ').length);if(c<3)e.push('書牆一排只有 '+c+' 本');
      for(const k of['awards','gazette','lexicon']){await go(k);const g=await pg.evaluate(k=>document.querySelector('main').getBoundingClientRect().bottom-document.querySelector(`#${k} .rm-floor`).getBoundingClientRect().bottom,k);if(Math.abs(g)>2)e.push(`${k} 下面露白 ${g}`)}
      await go('draw-live');const d=await pg.evaluate(()=>[...document.querySelectorAll('#draw-live .rr-k label')].map(l=>{const i=l.querySelector('input').getBoundingClientRect(),r=l.getBoundingClientRect();return Math.abs(i.y+i.height/2-r.y-r.height/2)}));if(!d.length||Math.max(...d)>3)e.push('勾選框和字不同行');
      if(e.length)throw new Error(e.join('；'))},{viewport:{width:w,height:h}});
  await page('萬象藏書閣還沒有書','index.html','#books',async pg=>{const r=await pg.evaluate(()=>FWbooks.list().length||(/整理中/.test(document.querySelector('.bk-sign')?.textContent)&&document.querySelector('.bk-wall').offsetHeight>200&&document.documentElement.scrollWidth<=innerWidth));if(!r)throw new Error('沒有書時佈景不見了')},devices['iPhone 13']);
  // 異想創意館：最新一件在畫架上、其他都掛在牆上，二創木框、委託金框；點畫架打開說明牌；還沒有作品時畫室照樣在
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`異想創意館（${n}）`,'index.html','?adem=1#fanart',async pg=>{const r=await pg.evaluate(()=>{const N=q=>document.querySelectorAll('#fanart '+q).length,L=FWart.list(),c=k=>L.filter(a=>a.k===k).length,e=[];
      const newest=[...L].sort((a,b)=>b.dt.localeCompare(a.dt))[0],hero=document.querySelector('#fanart .fa-hero');
      if(hero?.dataset.a!==newest.id)e.push('畫架上不是最新的作品');if(N('.fa-pc')!==L.length-1)e.push('牆上件數不對');
      for(const f of document.querySelectorAll('#fanart .fa-frame')){const k=L.find(a=>a.id===f.dataset.a).k;if((k==='com')!==/fa-f-(gold|oval)/.test(f.className))e.push('畫框和類別對不上');const a=f.querySelector('.fa-art').getBoundingClientRect(),b=f.getBoundingClientRect();if(Math.abs((a.left-b.left)-(b.right-a.right))>2)e.push('畫沒有對齊畫框')}
      document.querySelector('#fanart [data-ak=com]').click();if(N('.fa-pc')+N('button.fa-hero')!==c('com'))e.push('篩選後件數不對');document.querySelector('#fanart [data-ak=""]').click();
      if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');document.querySelector('#fanart .fa-hero').click();if(!document.querySelector('#fadlg').open)e.push('點畫架沒有打開說明牌');return e});if(r.length)throw new Error([...new Set(r)].join('、'))},o);
  await page('異想創意館還沒有作品','index.html','#fanart',async pg=>{const r=await pg.evaluate(()=>window.FWart||(/佈展中/.test(document.querySelector('.fa-canvas')?.textContent)&&document.querySelector('.fa-window').offsetHeight>150&&document.documentElement.scrollWidth<=innerWidth));if(!r)throw new Error('沒有作品時佈景不見了')},devices['iPhone 13']);
  // 精修（2027-01-02）：四象限每款只在一格、分界算高、缺分不進圖；收藏完成度；館刊各欄、草稿、換期；三位簽名
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]]){
    await page(`四象限（${n}）`,'index.html','?qdemo=1#kuso',async pg=>{const e=await pg.evaluate(()=>{const e=[],W=window.FWquad?.where,b=document.getElementById('ksq');if(!b)return['沒有四象限'];
      for(const[i,w]of[[1,'rd'],[3,'rd'],[4,'ld'],[5,'ru'],[6,'lu'],[7,''],[8,'ru']])if(W(i)!==w)e.push(`第 ${i} 款分到 ${W(i)}`);
      if(b.querySelectorAll('.qd-dot').length!==7||b.querySelectorAll('.qd-l li').length!==7)e.push('每款應該只出現一次');if(!/待補資料.*示範遊戲 7/.test(b.querySelector('.qd-w')?.textContent))e.push('缺分的沒列出來');
      const p=q=>b.querySelector(`.qd-dot[data-qid="${q}"]`).getBoundingClientRect();if(Math.abs(p(1).left-p(2).left)<10)e.push('同分的疊在一起');if(document.documentElement.scrollWidth>innerWidth)e.push('可以左右捲');return e});if(e.length)throw new Error(e.join('；'))},o);
    await page(`館刊（${n}）`,'index.html','?gzdemo=1#gazette',async pg=>{const e=await pg.evaluate(async()=>{const e=[],$=q=>document.querySelector('#gazette '+q);if(!/2027 年 1 月/.test($('.gz-no')?.textContent))e.push('沒有先放最新一期');if($('.gz-live'))e.push('沒內容的欄目還在');if(!$('.gz-by .mo-sg'))e.push('館長的話沒有簽名');
      $('[data-gi="2026-12"]').click();await new Promise(r=>setTimeout(r,200));for(const q of['.gz-live','.gz-st','.gz-let','.w'])if(!$(q))e.push('上一期少了 '+q);if(!/issue=2026-12/.test(location.search))e.push('網址沒有跟著換期');if(!document.querySelector('#museum .lb-way a[href="#gazette"]'))e.push('大廳沒有入口');if(document.documentElement.scrollWidth>innerWidth)e.push('可以左右捲');return e});if(e.length)throw new Error(e.join('；'))},o)}
  await page('館刊（草稿預覽）','index.html','?gzdraft=1#gazette',async pg=>{await pg.evaluate(()=>localStorage.setItem('fw-gz-draft',JSON.stringify({id:'2026-12',t:'草稿標題',arr:[{r:'VN:沒有這張'}]})));await pg.reload();await pg.waitForTimeout(900);
    const e=await pg.evaluate(()=>{const e=[],g=document.getElementById('gazette');if(!/草稿預覽/.test(g.textContent)||!/草稿標題/.test(g.textContent))e.push('看不到草稿');if(/新進館藏/.test(g.textContent))e.push('下架的展品還留著欄目');if(document.querySelector('#museum .lb-way a[href="#gazette"]'))e.push('草稿不該出現在大廳');return e});if(e.length)throw new Error(e.join('；'))});
  // 精修第二批（2027-01-02）：心情點唱機、語錄辭典、年度大賞、前因後果、成員短評和受害者名單
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]]){
    await page(`心情點唱機（${n}）`,'index.html','?jkdemo=1#songs',async pg=>{const e=await pg.evaluate(async()=>{const e=[],b=document.getElementById('jkbox');if(!b)return['沒有點唱機'];const T=()=>b.querySelector('.jb-w').textContent,c=k=>b.querySelector(`[data-jm="${k}"]`).click();
      c('sad');if(!/換一個心情/.test(T()))e.push('沒有歌的心情沒提示');c('night');if(!/目前只有這一首/.test(T()))e.push('只有一首沒說明');c('');const a=b.querySelector('.jb-t')?.textContent;c('');if(!a||b.querySelector('.jb-t').textContent===a)e.push('再按沒有換一首');
      const w=b.querySelector('.jb-w');if(w.scrollHeight>w.clientHeight+2)e.push('字超出點唱機畫面');b.querySelector('[data-jgo]').click();await new Promise(r=>setTimeout(r,400));if(!document.querySelector('dialog[open]'))e.push('打不開演唱紀錄');if(document.documentElement.scrollWidth>innerWidth)e.push('可以左右捲');return e});if(e.length)throw new Error(e.join('；'))},o);
    await page(`語錄辭典（${n}）`,'index.html','?lxdemo=1#lexicon',async pg=>{const e=await pg.evaluate(()=>{const e=[],q=document.getElementById('lxq'),L=()=>[...document.querySelectorAll('#lxl [data-lx]')].map(x=>x.dataset.lx),s=v=>{q.value=v;q.dispatchEvent(new Event('input'));return L().join()};
      if(s('ｄｅｍｏ')!=='d1'||s('示範別名')!=='d1')e.push('用別稱找不到');if(s('沒有這句')||!/換個說法/.test(document.getElementById('lxl').textContent))e.push('找不到時沒提示');s('');const t=i=>document.querySelector(`[data-lx="${i}"]`).textContent;if(!/目前最早找到的紀錄/.test(t('d1'))||!/第一次出現/.test(t('d2')))e.push('首出標示不對');if(document.documentElement.scrollWidth>innerWidth)e.push('可以左右捲');return e});if(e.length)throw new Error(e.join('；'))},o);
    await page(`年度大賞（${n}）`,'index.html','?awdemo=1#awards',async pg=>{const e=await pg.evaluate(async()=>{const e=[],B=document.getElementById('awbox'),w=()=>new Promise(r=>setTimeout(r,120)),b=k=>B.querySelector(`[data-awv="live|${k}"]`);if(B.querySelectorAll('[data-awv]').length!==4)e.push('沒有先放投票中的那一屆');
      b('c0').click();await w();b('c1').click();await w();if(b('c1').getAttribute('aria-pressed')!=='true'||b('c0').getAttribute('aria-pressed')==='true'||!/已改票/.test(B.textContent)||!/^1 票/.test(b('c1').nextElementSibling.textContent)||!/^0 票/.test(b('c0').nextElementSibling.textContent))e.push('改票不對');
      B.querySelector('[data-awy="2026-gold"]').click();await w();if(B.querySelectorAll('.aw-w li').length!==3||!/同票並列/.test(B.textContent)||B.querySelectorAll('.aw-v').length!==6)e.push('並列或從缺不對');if(B.querySelector('[data-awv]'))e.push('結束了還能投');
      const s=document.getElementById('awc');s.value='gold|best';s.dispatchEvent(new Event('change',{bubbles:true}));if(B.querySelectorAll('.aw-c').length!==1)e.push('依獎項查不對');if(!document.querySelector('#museum .lb-way a[href="#awards"]'))e.push('大廳沒有入口');if(document.documentElement.scrollWidth>innerWidth)e.push('可以左右捲');return e});if(e.length)throw new Error(e.join('；'))},o)}
  await page('前因後果、成員短評、受害者名單','index.html','?x=1#kuso',async pg=>{const e=await pg.evaluate(()=>{const e=[],M=window.FWmo,d=document.createElement('div');d.innerHTML=M.clip({bg:'背<景',fu:'https://example.com/a',fgone:true})+M.rv({qp:{l:'一句',d:'大梅一句'},vic:{rec:'匿名',who:['諾琳'],re:'no'}});
      if(d.querySelector('a')||!/完整回放已經下架/.test(d.textContent)||!/背<景/.test(d.textContent))e.push('下架的回放還有連結');if(d.querySelectorAll('.mo-qp li').length!==2||d.querySelectorAll('.mo-qp .mo-sg').length!==1||d.querySelector('.mo-vc').open)e.push('短評或受害者名單不對');if(M.clip({})||M.rv({}))e.push('沒填也出現');
      const r=window.FWR?.find(r=>r.sc?.kuso);if(r){r.qp={n:'測試短評'};document.querySelector('#kuso [data-km=kuso]').click();if(!/測試短評/.test(document.getElementById('kuso').textContent))e.push('鑑定所沒有接上短評')}return e});if(e.length)throw new Error(e.join('；'))});
  await page('收藏完成度和簽名','index.html','?x=1#toys',async pg=>{const e=await pg.evaluate(()=>{const e=[],S=[...document.querySelectorAll('#toys .ts-shelf')].filter(s=>s.querySelector('.ts-set i'));if(!S.length)e.push('沒有任何系列有完成度');
      for(const s of S){const m=/(\d+)／(\d+) 款、共 (\d+) 件、完成度 (\d+)%/.exec(s.querySelector('.ts-set').textContent),gh=s.querySelectorAll('.ts-gh').length;if(!m||+m[2]-m[1]!==gh||Math.round(m[1]/m[2]*100)!==+m[4])e.push('完成度算錯 '+s.dataset.ser)}
      const c=document.querySelectorAll('#crew .pc .mo-sg');if(c.length!==3)e.push('關於伍輪的簽名應該有 3 個，現在 '+c.length);return e});if(e.length)throw new Error(e.join('；'))});
  // 定格海報牆：全部貼上牆、不超出畫面；雙面的能翻面、單面的沒有翻面按鈕；上一張下一張、分類、分享連結都能用；沒有海報時磚牆照樣在
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPad',{viewport:{width:820,height:1180}}],['iPhone',devices['iPhone 13']]])await page(`定格海報牆（${n}）`,'index.html','?podemo=1&poster=p2#posters',async pg=>{const r=await pg.evaluate(async()=>{const e=[],$=q=>document.querySelector('#posters '+q),N=q=>document.querySelectorAll('#posters '+q).length,W=n=>new Promise(k=>setTimeout(k,n)),L=FWposters.list();
      // 動畫進行時鎖住同一張的翻頁鈕，每一幀的紙面都留在檢視框中；結束時才切換標示。
      const planes=()=>[...document.querySelectorAll('#posters .paper-panel,#posters .paper-strip')].filter(x=>x.style.display==='block');
      const bounds=t=>{const s=$('.po-stage').getBoundingClientRect();if(planes().some(x=>{const r=x.getBoundingClientRect();return r.left<s.left-2||r.right>s.right+2||r.top<s.top-2||r.bottom>s.bottom+2}))e.push(t+'超出外框')};
      const go=async(b,t)=>{b.click();let moving=false,mesh=false;for(let i=0;i<120&&b.disabled;i++){if($('.paper-view')?.dataset.motion==='moving'){moving=true;mesh||=planes().some(x=>x.classList.contains('paper-strip'));bounds(t)}await W(35)}
        if(b.disabled||$('.po-side').textContent!==t)e.push('沒有完成：'+t);if(!moving||!mesh)e.push('沒有紙張彎曲動態：'+t);if($('.paper-view')?.dataset.motion!=='rest')e.push('沒有停止：'+t)};
      const check=(n,total,t)=>{const q=planes(),r=q.map(x=>x.getBoundingClientRect()),w=(Math.max(...r.map(x=>x.right))-Math.min(...r.map(x=>x.left)))/r[0]?.width;
        if(q.length!==total||Math.abs(w-n)>.15||q.some(x=>!x.classList.contains('paper-panel')))e.push(t+'紙面寬度或張數不對 '+w.toFixed(2));
        if(q.some(x=>Math.abs(x.getBoundingClientRect().width/x.offsetWidth-1)>.025))e.push(t+'紙面停止後仍被縮放');bounds(t);if($('.po-side').textContent!==t)e.push('摺頁標示不對：'+t)};
      if(!$('#podlg').open||!$('.po-card h3').textContent.includes('星空列車'))e.push('分享連結沒有打開那一張');if($('[data-pflip]'))e.push('只有正面卻有翻面按鈕');
      $('[data-pn="-1"]').click();if(!$('[data-pflip]'))e.push('雙面的沒有翻面按鈕');await W(300);check(1,1,'正面');await go($('[data-pflip]'),'背面');check(1,1,'背面');
      if($('.paper-view').dataset.side!=='back'||!$('.paper-view').getAttribute('aria-label').includes('背面'))e.push('沒有翻到背面');
      await go($('[data-pflip]'),'正面');check(1,1,'正面');$('[data-px]').click();if($('#podlg').open)e.push('關不掉');
      // 背面只有一段話：翻過去看得到字，不超出牛皮紙
      {await W(60);FWposters.open('p9');$('[data-pflip]').click();await W(750);const q=$('.po-bt p'),d=$('.po-bt>div');if(!q||$('.po-side').textContent!=='背面'||$('.po-bt').getAttribute('aria-hidden')!=='false'||q.scrollHeight>q.clientHeight+1||d.getBoundingClientRect().width<80)e.push('背面的一段話不對');$('#podlg').close()}
      // 雷射海報：保留原有的指標、陀螺儀與保護圖層。
      {await W(60);FWposters.open('p8');const h=$('.po-holo'),S=$('.po-stage').getBoundingClientRect();await W(300);const r=h.getBoundingClientRect();h.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:r.right-4,clientY:r.top+r.height/2}));await W(900);
        if(!(+h.style.getPropertyValue('--x')>.3)||!$('.po-keep')||getComputedStyle($('.po-foil')).mixBlendMode!=='hue')e.push('雷射海報沒有跟著轉');const b=h.getBoundingClientRect();if(b.width<80||b.left<S.left-1||b.right>S.right+1||b.bottom>S.bottom+1)e.push('雷射海報超出外框');$('#podlg').close()}
      // 三折：兩次依序展開，再翻到完整外側、翻回來、依序收合。
      {await W(60);FWposters.open('p7');const b=$('[data-pleaf]');await W(400);check(1,3,'封面');await go(b,'打開封面');check(2,3,'打開封面');await go(b,'內側攤開');check(3,3,'內側攤開');
        await go($('[data-pflip]'),'背面');check(3,3,'背面');if(!b.hidden)e.push('背面不該有打開按鈕');await go($('[data-pflip]'),'內側攤開');await go(b,'封面');check(1,3,'封面');if(!$('.po-full').href.includes(encodeURIComponent('外側')))e.push('看大圖不是封面那一面');$('[data-px]').click()}
      // 對折：封面、兩頁內側、兩頁外側、收回封面。
      {await W(60);FWposters.open('p10');const b=$('[data-pleaf]');await W(400);check(1,2,'封面');await go(b,'內側攤開');check(2,2,'內側攤開');if(b.textContent!=='合起來')e.push('對折打開後沒有停好');
        await go($('[data-pflip]'),'背面');check(2,2,'背面');await go($('[data-pflip]'),'內側攤開');await go(b,'封面');check(1,2,'封面');$('[data-px]').click()}
      if(N('.po-it')!==L.length||N('.po-two')!==L.filter(p=>p.img2||p.holo||p.bt).length)e.push('牆上張數不對');
      for(const id of['p7','p10']){const i=$(`[data-po=${id}]`),m=i.querySelector('img');if(i.offsetWidth>=i.offsetHeight||!getComputedStyle(m).objectPosition.startsWith('100%'))e.push('摺頁在牆上沒有只露出封面 '+id)}
      for(const i of document.querySelectorAll('#posters .po-it')){const b=i.getBoundingClientRect();if(b.left<0||b.right>innerWidth)e.push('海報超出畫面');if(!(+i.style.getPropertyValue('--s')>0))e.push('海報大小算錯 '+i.dataset.po)}
      $('[data-pk=live]').click();if(N('.po-it')!==L.filter(p=>p.k==='live').length)e.push('分類不對');if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');return e});if(r.length)throw new Error([...new Set(r)].join('、'))},o);
  await page('定格海報牆還沒有海報','index.html','#posters',async pg=>{const r=await pg.evaluate(()=>window.FWposters||(document.querySelector('.po-none')?.offsetHeight>20&&document.querySelector('.po-street').offsetHeight>300&&document.documentElement.scrollWidth<=innerWidth));if(!r)throw new Error('沒有海報時佈景不見了')},devices['iPhone 13']);
  // 博物館大廳：遊戲裝在展示箱裡（沒有變小、手機是方形），每間展間一扇門，選單裡沒有的門關著；全螢幕時遊戲蓋得過導覽列
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`博物館大廳（${n}）`,'index.html','#museum',async pg=>{
    // 直接開檔案時讀不到框架裡面，改用假網址（檔案還是本 repo 的）
    await pg.route('http://fw.test/**',r=>r.fulfill({path:path.join(ROOT,decodeURIComponent(new URL(r.request().url()).pathname))}).catch(()=>r.abort()));await pg.goto('http://fw.test/index.html#museum');
    await pg.waitForFunction(()=>document.querySelector('#musif').contentDocument?.getElementById('fw-case'));await pg.waitForTimeout(400);
    const r=await pg.evaluate(()=>{const e=[],D=[...document.querySelectorAll('#museum .lb-halls a')],H=FWG.HALLS.filter(x=>x[0]!=='museum');if(D.length!==H.length)e.push(`門有 ${D.length} 扇，展間有 ${H.length} 間`);
      for(const a of D)if(a.classList.contains('shut')===!!document.querySelector(`#ddm3 a[href="${a.getAttribute('href')}"]`))e.push('門的開關不對：'+a.textContent);
      const f=document.querySelector('#musif'),s=f.contentDocument.querySelector('#stage').getBoundingClientRect(),w=document.querySelector('#museum .wrap').clientWidth;if(s.width<w-10)e.push(`遊戲變小了：${s.width}/${w}`);if(innerWidth<760&&Math.abs(s.width-s.height)>4)e.push('手機的遊戲畫面不是方形');
      if(f.offsetHeight<f.contentDocument.documentElement.scrollHeight)e.push('展示箱被切掉');if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');
      f.style.cssText='position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483000';scrollTo(0,0);if(document.elementFromPoint(innerWidth/2,20)!==f)e.push('全螢幕被導覽列蓋住');f.style.cssText='';return e});if(r.length)throw new Error(r.join('、'))},o);
  // 小夥伴之家：四個時段三隻貓都在客廳裡、位置和圖都不一樣（FWpetnow(t) 只給測試用，頁面照台北時間換）；點貓能進牠的頁面
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`小夥伴之家（${n}）`,'index.html','#pets',async pg=>{
    await pg.waitForSelector('#lrrm .lr-cat');const seen={},bad=[];
    for(const t of[3,0,1,2]){await pg.evaluate(t=>FWpetnow(t),t);
      const r=await pg.evaluate(()=>{const R=document.getElementById('lrrm').getBoundingClientRect();return[...document.querySelectorAll('#lrrm .lr-cat')].map(a=>{const b=a.getBoundingClientRect(),g=a.querySelector('span').getBoundingClientRect(),i=getComputedStyle(a.firstChild).backgroundImage;return{id:a.dataset.pet,k:i+Math.round(b.x)+','+Math.round(b.y),inn:b.left>=R.left-1&&b.right<=R.right+1&&b.top>=R.top&&b.bottom<=R.bottom&&g.left>=R.left&&g.right<=R.right,w:b.width}})});
      for(const c of r){if(!c.inn||c.w<30)bad.push(c.id+t);(seen[c.id]??=new Set).add(c.k)}}
    if(!Object.keys(seen).length||Object.values(seen).some(s=>s.size!==4))bad.push('四個時段沒有都不一樣');
    // 爬蟲層架：四個家都在、牠們各在自己的家裡、四個時段動作不同，卡片都在層架旁邊
    if(await pg.$('#rpsec:not([hidden])')){const rs={};for(const t of[3,0,1,2]){await pg.evaluate(t=>FWpetnow(t),t);
        for(const c of await pg.evaluate(()=>[...document.querySelectorAll('#rprm a.rp-t')].map(a=>{const R=a.getBoundingClientRect(),b=a.querySelector('b').getBoundingClientRect();return{id:a.dataset.pet,k:a.dataset.at+Math.round(b.x-R.x),inn:b.width>15&&b.left>=R.left-2&&b.right<=R.right+2&&b.top>=R.top-2&&b.bottom<=R.bottom+2,card:!!document.querySelector(`#ptg2 .ptnow[data-pet="${a.dataset.pet}"]:not([hidden])`)}}))){if(!c.inn)bad.push('爬蟲跑出自己的家：'+c.k);if(!c.card)bad.push('爬蟲卡片不見了');(rs[c.id]??=new Set).add(c.k)}}
      if(await pg.locator('#rprm .rp-t').count()!==4||Object.values(rs).some(s=>s.size!==4))bad.push('爬蟲層架不完整')}
    // 魚缸：每條魚不管游到哪裡都在缸裡，四個時段的位置不同，每種魚都有卡片
    if(await pg.$('#fssec:not([hidden])')){const fs=new Set();for(const t of[3,0,1,2]){await pg.evaluate(t=>FWpetnow(t),t);
        const r=await pg.evaluate(()=>{const R=document.getElementById('fstk').getBoundingClientRect(),F=[...document.querySelectorAll('.fs-f')],e=[];for(const k of[0,.25,.48])for(const f of F){for(const a of f.getAnimations())a.currentTime=a.effect.getTiming().duration*k;const b=f.getBoundingClientRect();if(b.width<10||b.left<R.left||b.right>R.right||b.top<R.top||b.bottom>R.bottom)e.push('魚游出魚缸：'+f.dataset.pet);if(!document.querySelector(`#ptg3 .ptnow[data-pet="${f.dataset.pet}"]:not([hidden])`))e.push('魚的卡片不見了')}
          return{e,k:F.map(f=>f.style.left+f.style.top).join()}});bad.push(...r.e);fs.add(r.k)}if(fs.size!==4)bad.push('魚的四個時段沒有都不一樣')}
    if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad.push('橫向溢出');
    const id=await pg.getAttribute('#lrrm .lr-cat','data-pet');await pg.click('#lrrm .lr-cat i');await pg.waitForFunction(i=>location.hash==='#pet/'+i&&document.querySelector('#petp.on .ptnow:not([hidden]) .lr-spr'),id,{timeout:8000}).catch(()=>bad.push('點貓沒有進到牠的頁面'));
    if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))bad.push('貓咪頁橫向溢出');
    // 今日狀態：魚和爬蟲用自己的句子，不會出現貓的
    bad.push(...await pg.evaluate(()=>{const cat=/罐罐|鍵盤|洗完澡|給摸|看鳥|滿屋子/,e=[];for(let i=0;i<60;i++)for(const kd of['肥尾守宮','侏儒鬆獅蜥','櫻桃燈','斑馬魚'])if(cat.test(FW.petToday({id:'t'+i,kd})))e.push(kd+'出現貓的狀態');return[...new Set(e)]}));
    if(bad.length)throw new Error(bad.join('；'))},o);
  // 補做四（2026-12-31）：首頁影片卡、節目頁、小夥伴生日、歌曲時間軸、重新鑑定、送驗檔案、素材包單檔下載
  for(const[n,o]of[['桌機',{viewport:{width:1300,height:900}}],['iPhone',devices['iPhone 13']]])await page(`補做四：節目、生日、鑑定版本（${n}）`,'index.html','#home',async pg=>{
    const L=[{id:'2026-12-27-l',d:'2026-12-27',who:'l',t:'20:00',g:'週日麻吉之夜',p:['珞珞','諾琳'],at:'x'},{id:'2026-12-20-l',d:'2026-12-20',who:'l',t:'20:00',g:'週日麻吉之夜',st:'cancel',at:'x'},{id:'2027-08-01-l',d:'2027-08-01',who:'l',t:'20:00',g:'週日麻吉之夜',p:['珞珞'],at:'x'},...['20:00','22:00'].map((t,i)=>({id:'2027-07-01-n'+(i?'-2':''),d:'2027-07-01',who:'n',t,g:'週日麻吉之夜',at:'x'}))];
    await pg.route('http://fw.test/**',r=>{const u=new URL(r.request().url()).pathname,J=j=>r.fulfill({contentType:'application/json',body:JSON.stringify(j)});if(u==='/shows.json')return J({list:L});if(u==='/streams.json')return J({list:[{c:'noreen_cani',start:'2027-07-01T12:01:00Z',title:'T',min:60}]});
      if(u==='/index.html')return r.fulfill({contentType:'text/html; charset=utf-8',body:require('fs').readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/const SG=\[.*?\];\n/,()=>'const SG='+JSON.stringify([{id:'t1',t:'測試歌',a:'測',l:'中文',g:[],who:'諾琳',p:[{d:'2026-05-01',u:'https://www.twitch.tv/videos/1'},{d:'2024-08-02'},{d:'2023-07-06'}]},{id:'t2',t:'唯一',a:'測',l:'中文',g:[],who:'諾琳',p:[{d:'2023-07-03'}]}])+';\n')});
      return r.fulfill({path:path.join(ROOT,decodeURIComponent(u))}).catch(()=>r.abort())});
    await pg.route('**/api/ask',r=>r.fulfill({headers:{'access-control-allow-origin':'*'},contentType:'application/json',body:JSON.stringify({boxes:[{id:'ask',title:'提問箱',desc:'',ph:'',open:true,from:'',to:''}],wall:{}})}));
    await pg.addInitScript(()=>{window.FWkdemo=[{id:900000001,n:'改版測試',who:'珞珞',d:'2025-06-01',ver:'正式上市',s:'新評語',sc:{kuso:4},vs:[{ver:'搶先體驗',d:'2025-01-01',s:'舊評語',sc:{kuso:9}}]}]});
    await pg.clock.install({time:new Date('2027-07-24T06:00:00Z')});await pg.goto('http://fw.test/index.html?labdemo=1#home');await pg.waitForTimeout(1200);const e=[],go=async h=>{await pg.evaluate(h=>location.hash=h,h);await pg.waitForTimeout(700);if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))e.push(h+' 橫向溢出');return(await pg.textContent('.page.on')).replace(/\s+/g,' ')};
    if(!await pg.evaluate(()=>[...document.querySelectorAll('[data-cl]')].some(e=>e.checkVisibility()&&e.getBoundingClientRect().top<innerHeight)))e.push('首頁看不到影片按鈕');
    if(!/麻吉之夜/.test(await go('#show/2027-08-01-l')))e.push('節目頁沒有節目名稱');if(!/停播|取消/.test(await go('#show/2026-12-20-l')))e.push('停播的場次沒有寫明');{const t=await go('#show/maji');if(!/麻吉之夜/.test(t))e.push('固定節目檔案是空的');if(!/已播集數 ?1 集/.test(t))e.push('同一天兩場，一段直播算成兩集：'+(t.match(/已播集數.{8}/)||''))}
    if(!/今天是生日派對.*小野獸/.test(await go('#pets'))||await pg.locator('.bd-hat').count()<1)e.push('生日當天沒有派對');
    await pg.click('[data-bdw]');await pg.waitForTimeout(900);if(await pg.inputValue('#askf [name=t]')!=='給小野獸的生日祝福：')e.push('祝福沒有帶進提問箱');
    await go('#songs');await pg.click('#songs [data-sg="0"]');await pg.waitForTimeout(300);let t=await pg.textContent('#sgd');if(!/2023\/7\/6有紀錄的第一次.*2024\/8\/2.*2026\/5\/1最近一次/.test(t.replace(/\s+/g,'')))e.push('時間軸順序不對：'+t.slice(0,200));await pg.evaluate(()=>document.getElementById('sgd').close());await pg.waitForTimeout(500);
    await pg.click('#songs [data-sg="1"]');await pg.waitForTimeout(300);t=await pg.textContent('#sgd');if(!/目前有一次演唱紀錄/.test(t)||/最近一次|第一次/.test(t))e.push('只唱過一次的寫錯');await pg.evaluate(()=>document.getElementById('sgd').close());await pg.waitForTimeout(500);
    await go('#kuso');const V=pg.locator('.ks-vs button');if(await V.count()!==2||!/新評語/.test(await pg.textContent('#kuso')))e.push('沒有版本切換');else{await V.nth(1).click();await pg.waitForTimeout(200);t=await pg.textContent('#kuso');if(!/舊評語/.test(t)||/新評語/.test(t)||!/榜單用最新版本/.test(t))e.push('切換版本沒有換評語')}
    if(await pg.locator('.lab article').count()!==4||!/示範：票選中/.test(await pg.textContent('.lab'))||await pg.locator('.lab-s li.n').count()!==4)e.push('送驗檔案不對');
    await go('#mediakit');await pg.locator('#mediakit .pkl summary').click();await pg.waitForTimeout(500);if(await pg.locator('#mediakit .pkf').count()<10)e.push('素材包沒有單檔下載');
    if(e.length)throw new Error(e.join('；'))},o);
  // 補做五（2026-12-31）：後台填了才出現的補充內容（fw-more.js）；真資料上直接改幾筆來測，沒填的不能多出空位
  for(const[n,o]of[['桌機',{viewport:{width:1300,height:900}}],['iPhone',devices['iPhone 13']]])await page(`補做五：補充內容（${n}）`,'index.html','#home',async pg=>{
    const V={FM:[{id:'f1',n:'測試片',k:'movie',st:'done',who:'b',mo:{n:{rate:3.5,x:'有雷',spo:true}}},{id:'f2',n:'沒填',k:'movie',st:'done'}],BK:[{id:'b1',n:'讀完的書',st:'done',who:'l',fav:'第七章',tags:[]},{id:'b2',n:'在讀的書',st:'reading',tags:[]}],
      GR:[{id:'g1',t:'item',cat:'mic',n:'新麥克風',st:'on',who:'l',yr:'2026',pv:'g2',mo:{l:{like:'清楚'},n:{pain:'太重'}}},{id:'g2',t:'item',cat:'mic',n:'舊麥克風',st:'off',who:'l'}],EA:[{id:'e1',k:'food',n:'測試餐',who:'l',tags:[],vis:[{d:'2026-12-01',o:'雞排'},{d:'2026-08-01'},{d:'2026-01-05'}]}],
      SG:[{id:'s1',t:'測試歌',l:'中文',g:[],who:'諾琳',p:[{d:'2023-07-03'}],nt:{hard:'換氣'}},{id:'s2',t:'沒筆記',l:'中文',g:[],who:'諾琳',p:[]}],BIZ:{cap:null,faq:[],gear:[],spec:{tw:'依個案確認'}},
      HL:[{url:'https://youtu.be/7oZ3dSw0QUQ',title:'甲',ch:'珞珞',p:['珞珞'],md:['珞珞崩潰']},{url:'https://youtu.be/7oZ3dSw0QUQ',title:'乙',ch:'諾琳',p:['諾琳'],md:['意外感動']}]};
    await pg.route('http://fw.test/**',r=>{const u=new URL(r.request().url()).pathname;if(u==='/index.html'){let s=require('fs').readFileSync(path.join(ROOT,'index.html'),'utf8');for(const k in V)s=s.replace(new RegExp(`^const ${k}=.*;$`,'m'),()=>`const ${k}=${JSON.stringify(V[k])};`);return r.fulfill({contentType:'text/html; charset=utf-8',body:s})}return r.fulfill({path:path.join(ROOT,decodeURIComponent(u))}).catch(()=>r.abort())});
    await pg.goto('http://fw.test/index.html#home');await pg.waitForTimeout(1000);const e=[],T=async s=>(await pg.locator(s).first().innerText()).replace(/\s+/g,''),go=async(h,f)=>{await pg.evaluate(h=>{document.querySelectorAll('dialog[open]').forEach(d=>d.close())},h);await pg.waitForTimeout(500);await pg.evaluate(h=>location.hash=h,h);await pg.waitForTimeout(400);if(f){await pg.evaluate(f);await pg.waitForTimeout(400)}if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))e.push(h+' 橫向溢出')},has=async(s,rx,m)=>{const t=await T(s);if(!rx.test(t))e.push(m+'：'+t.slice(0,160))},none=async(s,m)=>{if(await pg.locator(s).count())e.push(m)};
    await go('#films',"FWfilms.open('f1')");await has('.fm-dlg .mo',/珞珞還沒寫諾琳個人評分3\.5／5心得有雷/,'雙人票根不對');if(await pg.locator('.fm-dlg .mo details[open]').count())e.push('有雷的心得沒有收起來');await go('#films',"FWfilms.open('f2')");await none('.fm-dlg .mo','兩人都沒寫還是出現票根');
    await go('#books',"FWbooks.open('b1')");await has('.bk-dlg .mo',/珞珞藏書最喜歡的段落第七章/,'藏書章不對');if(/讀完的日子/.test(await T('.bk-dlg .mo')))e.push('沒填日期卻寫了讀完的日子');await go('#books',"FWbooks.open('b2')");if(!await pg.locator('.bk-dlg .mo-rb').count()||await pg.locator('.bk-dlg .mo').count())e.push('在讀的書應該是書籤');
    await go('#gear',"FWgear.open('g1')");await has('.gr-dlg .mo-gr',/珞珞最喜歡的地方清楚諾琳用起來的困擾太重$/,'裝備心得不對');await has('.gr-dlg .mo-ev',/舊麥克風入手年份未知，已退役新麥克風2026入手，使用中/,'歷代不對');await pg.evaluate(()=>document.querySelector('.gr-dlg [data-mog]').click());await pg.waitForTimeout(200);await has('.gr-dlg h3',/舊麥克風/,'點歷代沒有換到那一件');await has('#grev',/2026升級新麥克風換掉舊麥克風.*年份未知退役舊麥克風/,'演進史不對');
    await go('#treasure',"document.querySelector('#treasure .ea-sh button').click()");await has('#treasure .mo-vis',/到訪3次，回訪2次2026\/12\/01雞排.*2026\/01\/05第一次來/,'到訪次數不對');
    await go('#songs',"FWsongs.open('s1')");await has('#sgdb .mo',/^諾琳的練歌筆記演唱難點換氣$/,'練歌筆記不對');await go('#songs',"FWsongs.open('s2')");await none('#sgdb .mo','沒筆記還是出現');
    await go('#clips',"document.querySelector('#clm [data-cm=珞珞崩潰]').click();document.querySelector('#clf [data-cw=諾琳]').click()");await has('#clg',/這個組合還沒有精華/,'交叉篩選不對');await pg.evaluate(()=>document.querySelector('#clm [data-cm=""]').click());if(await pg.locator('#clg .clc').count()!==1||await pg.getAttribute('#clf [data-cw=諾琳]','aria-pressed')!=='true')e.push('清掉情緒時成員也被清掉');
    await go('#biz',"document.querySelector('[data-mosp=tw]').click()");if(await pg.locator('[data-mosp]').count()!==1||!/合作形式：Twitch 遊戲實況\n直播時長：待確認/.test(await pg.inputValue('#fw5out')))e.push('規格沒有帶進詢問信');
    if(e.length)throw new Error(e.join('；'))},o);
  // 糞作鑑定所：每個榜的第一名都在鑑定儀上，玻璃管高度等於分數，其他名次是報告；沒有紀錄的年份也不會壞
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]])await page(`糞作鑑定所（${n}）`,'index.html','#games',async pg=>{
    await pg.addInitScript(()=>{window.FWkdemo=[0,1,2,3].map(i=>({id:900000000+i,n:'測試糞作'+i,who:'珞珞',d:`2025-01-0${i+1}`,s:i?'測試':'很長的評論'.repeat(30),sc:{kuso:9-i,fun:i*3,show:5,pol:i?null:8,buy:i*2}}))});
    await pg.reload();await pg.evaluate(()=>location.hash='#kuso');await pg.waitForTimeout(1300);
    const r=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector('#kuso '+s),Q=s=>[...document.querySelectorAll('#kuso '+s)];const y=q('#ky');y.value='2025';y.dispatchEvent(new Event('change'));
      if(!/測試糞作0/.test(q('#ksc h3').textContent))e.push('第一名沒有上鑑定儀');if(Q('.kc').length!==3)e.push('報告張數不對：'+Q('.kc').length);if(Q('.ks-t strong').map(b=>b.textContent).join()!=='9,0,5,8,0')e.push('玻璃管分數不對');
      q('[data-km=fun]').click();if(!/測試糞作3/.test(q('#ksc h3').textContent)||q('.ks-t.fun').style.getPropertyValue('--v')!=='9')e.push('按鈕沒有換榜');if(q('.ks-t.pol strong').textContent!=='—')e.push('沒評分的要是空管');
      if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');for(const x of Q('.ks-body>*,.kc,#kusoform')){const b=x.getBoundingClientRect();if(b.left<0||b.right>innerWidth)e.push('超出畫面：'+(x.id||x.className))}
      const f=q('#kusoform').elements;if(!['n','u','hrs','why0','nick','to','why','website'].every(k=>f[k]))e.push('送驗單少了欄位');return e});if(r.length)throw new Error(r.join('、'))},o);
  await page('3D 載不到換成照片','index.html','?tsdemo=1#toys',async pg=>{const id=await pg.evaluate(()=>FWtoys.list().find(t=>t.glb)?.id);if(!id)return;await pg.evaluate(id=>{FWtoys.open(id);const b=[...document.querySelectorAll('[data-tm]')].map(b=>b.dataset.tm),w=['spin','3d','ph'].filter(k=>b.includes(k));if(b.join()!==w.join())throw new Error('展示方式順序不對：'+b);document.querySelector('[data-tm="3d"]')?.click();if(!/ChatGPT 生成，僅供參考/.test(document.querySelector('.ts-ai')?.textContent))throw new Error('3D 沒有寫上生成說明')},id);await pg.waitForSelector('.ts-no3d',{timeout:5000});if(!await pg.$('.ts-in img'))throw new Error('沒有換成照片')});
  // 第七～十輪：護照封面和收藏成就、最近看過、三分鐘路線、找不到、鑑定證書、OBS 總控台、換日、輪盤
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]]){
    await page(`護照封面與收藏成就（${n}）`,'index.html','#fans',async pg=>{const r=await pg.evaluate(async()=>{const e=[],P=FW.pass,W=t=>new Promise(r=>setTimeout(r,t)),o=P.get();
      o.days=Array.from({length:100},(_,i)=>new Date(Date.UTC(2026,0,1+i)).toISOString().slice(0,10));o.ex.books=Array.from({length:10},(_,i)=>'b'+i);P.save(o);document.querySelector('[data-go][data-say=pass]').click();await W(300);
      if(P.badges().find(b=>b.k==='c-books')?.on!==true)e.push('看滿 10 本沒有拿到成就');if(P.badges().some(b=>b.need&&!b.on&&FW.have[b.c]<b.need()))e.push('拿不到的成就不該出現');
      document.querySelector('[data-ptab="2"]').click();const c=i=>document.querySelector(`[data-cvp="${i}"]`);if(c(3).disabled||!c(4).disabled)e.push('封面門檻不對');c(3).click();if(P.get().cv!==3||!/pc3/.test(document.querySelector('[data-pcv]').src))e.push('封面沒有換');
      const code=P.exp();if(P.peek(code).merge(P.get().id).cv!==3||P.peek('FW1.xx')!==null)e.push('匯出匯入不對');if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');return e});if(r.length)throw new Error(r.join('、'))},o);
    await page(`最近看過與三分鐘路線（${n}）`,'index.html','#museum',async pg=>{const r=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),W=t=>new Promise(r=>setTimeout(r,t));localStorage.removeItem('fw-walk');
      for(let i=0;i<11;i++)FWseen('books','x'+i,'書'+i);FWseen('books','x5','書5');const L=FW.seen.get().L;if(L.length!==10||L[0].id!=='x5'||L.filter(x=>x.id==='x5').length!==1)e.push('最近看過沒有去重或超過 10 件');
      q('[data-sn=clr]').click();if(FW.seen.get().L.length||!q('.fw-seen').hidden)e.push('清除沒有用');
      q('[data-wk=go]').click();await W(200);if(location.hash!=='#crew')e.push('第一站不是成員');q('[data-wk=next]').click();await W(200);q('[data-wk=skip]').click();await W(200);if(location.hash!=='#pets')e.push('沒有到小夥伴');q('[data-wk=next]').click();await W(100);
      if(JSON.parse(localStorage.getItem('fw-walk')).v.join()!=='0,2')e.push('跳過的站被記成去過');if(!q('[data-wk=card]'))e.push('沒有紀念卡');if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');q('[data-wk=end]').click();return e});if(r.length)throw new Error(r.join('、'))},o);
    await page(`OBS 總控台（${n}）`,'index.html','#obs-tools',async pg=>{const r=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector('#obs-tools '+s);const n=document.querySelectorAll('#obs-tools [data-ob]').length;for(let i=0;i<n;i++){q(`[data-ob="${i}"]`).click();const u=q('.ob-u code').textContent;if(/mock/.test(u))e.push('複製的網址帶了範例');if(!q('iframe'))e.push('沒有預覽')}
      if(document.documentElement.scrollWidth>innerWidth)e.push('左右超出畫面');return e});if(r.length)throw new Error(r.join('、'))},o)}
  await page('找不到、鑑定證書、輪盤','index.html','#games',async pg=>{
    await pg.fill('#q','zzzqqq');if(!await pg.$('#games .fw-none'))throw new Error('沒有找不到的畫面');await pg.click('#games [data-nclr]');if(await pg.inputValue('#q')||!await pg.$('#grid .g'))throw new Error('清除篩選沒有用');
    const r=await pg.evaluate(()=>{const e=[],K=FWkuso,g=[[0,'意外地正常'],[2,'略有異味'],[4,'開始不對勁'],[6,'精神耐力測試'],[8,'人類文明的考驗'],[10,'伍輪國家級指定糞作']];for(const[v,t]of g)if(K.lv(v)!==t)e.push('等級不對：'+v);if(K.lv(null))e.push('沒評分不該有等級');
      {const a={id:900000009,n:'同款',who:'珞珞',d:'2026-01-02'},b={...a,who:'諾琳'},c={...a,id:900000008,ver:'新',vs:[{ver:'舊',d:'2026-01-02'}]};K.rows.push(a,b,c);const N=[a,b,...K.vers(c)].map(K.no);K.rows.splice(-3);if(new Set(N).size!==4||N[0]!=='FW-KS-20260102-900000009')e.push('同一天兩人鑑定的證書編號重複：'+N)}
      const p=document.querySelector('[data-rpool]'),t=document.querySelector('[data-rtag]'),n=()=>+document.querySelector('[data-rn]').textContent.match(/\d+/)[0],a=FWG.G.filter(g=>(g.t||[]).length).slice(0,2);localStorage.setItem('fw-roll-pick',JSON.stringify(a.map(g=>g.id)));p.value='pick';p.dispatchEvent(new Event('change',{bubbles:true}));if(n()!==2)e.push('候選清單款數不對：'+n());
      t.value=a[0].t[0];t.dispatchEvent(new Event('change',{bubbles:true}));const w=a.filter(g=>g.t.includes(a[0].t[0])).length;if(n()!==w)e.push('標籤沒有套到候選清單');
      t.value='';t.dispatchEvent(new Event('change',{bubbles:true}));localStorage.setItem('fw-roll-hist',JSON.stringify([{id:a[0].id,n:a[0].n,at:Date.now(),k:'pick'}]));const C=document.querySelector('[data-rr=cd]');C.value='7';C.dispatchEvent(new Event('change',{bubbles:true}));if(n()!==1)e.push('抽過的沒有跳過');
      // 排除條件和紀錄（R10-18、R10-20）：剛滿期限不算、資料不夠要說、全部排除可以放寬、紀錄留候選名單
      const R=FWROLL,D=864e5,ha=(id,d)=>localStorage.setItem('fw-roll-hist',JSON.stringify([{id,n:'x',at:Date.now()-d*D,k:'all'}]));ha(a[0].id,7);if(R.sift(a,{cd:7}).out.cd)e.push('剛滿 7 天還在排除');ha(a[0].id,6.9);if(R.sift(a,{cd:7}).out.cd!==1)e.push('6.9 天沒有排除');
      if(!R.sift(R.list('a'),{dn:1}).un)e.push('破關沒有「無法判定」');if(R.sift(R.list('a'),{dn:1,un:1}).un)e.push('選了也排除，還留著無法判定的');
      R.FL.set(a[1].id,'rf');const z=R.sift([a[1]],{rf:1});if(z.R.length||z.out.rf!==1||!/rroff|放寬/.test(R.relax(z,'rr')))e.push('退款的沒有排除或不能放寬');R.FL.set(a[1].id,'');
      localStorage.removeItem('fw-roll-hist');R.log(a[0],'all',{w:'a',t:'',r:{cd:7},L:a});R.log(a[1],'all',{w:'a',t:'',r:{},L:a});const H=R.hist();if(H[0].N!==a.length||H[0].c[0][1]!==a[0].n||!H[0].re||H[1].re)e.push('紀錄沒有候選名單或重抽');return e});if(r.length)throw new Error(r.join('、'));
    await pg.evaluate(()=>location.hash='#kuso');if(await pg.$('#ksc [data-kcert]')){await pg.click('#ksc [data-kcert]');await pg.waitForSelector('.fw-cert[open] canvas',{timeout:5000})}});
  // 2026-12-31 精修清單補做第一批
  for(const[n,o]of[['桌機',{viewport:{width:1400,height:900},timezoneId:'America/New_York'}],['iPhone',{...devices['iPhone 13'],timezoneId:'America/New_York'}]]){
    const wide=pg=>pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    await page(`補做一：那年的今天、地圖、關係圖（${n}）`,'index.html','?tlday=12-19#timeline',async pg=>{await pg.evaluate(S=>{const f=window.fetch;window.fetch=(u,...a)=>/em_shape\.json/.test(u)?Promise.resolve(new Response(S)):f(u,...a)},require('fs').readFileSync(path.join(ROOT,'assets/museum/em_shape.json'),'utf8')); // file:// 抓不到 json，縣市外框直接餵進去
      const e=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),Q=s=>[...document.querySelectorAll(s)],W=t=>new Promise(r=>setTimeout(r,t));
      const td=q('.td-box');if(!td||Q('[data-tdi]').length!==FWtl.list().filter(x=>x.d.slice(5)==='12-19').length)e.push('同一天的里程碑數量不對');else{Q('[data-tdi]')[1].click();const no=q('.td-r span').textContent;q('[data-tdgo]').click();if(!q('#timeline dialog[open]')?.textContent.includes(no))e.push('日期沒有打開同一個標本');q('#timeline dialog[open]')?.close()}
      if((await __fwtd.ticket(__fwtd.L[0])).width!==1500)e.push('車票畫不出來');
      location.hash='#treasure';await W(300);const N=()=>Q('.em-ls li').length,x=FWtreasure.list().find(x=>/、/.test(x.city||''));if(x){for(const c of x.city.split('、')){q(`button[data-emc="${c}"]`).click();if(!q('.em-ls').textContent.includes(x.n))e.push('地圖找不到：'+c)}q('.em-bar [data-emc=""]').click();if(N()!==FWtreasure.list().length)e.push('全台有重複')}q('.em-map').scrollIntoView();await W(900);if(Q('.em-sh path').length!==22)e.push('地圖縣市外框不是 22 個');else{q('.em-sh [data-emc="花蓮縣"]').dispatchEvent(new MouseEvent('click',{bubbles:true}));if(!q('.em-n').textContent.includes('花蓮')||!q('.em-sh .on'))e.push('點地圖上的縣市沒反應');q('.em-bar [data-emc=""]').click()}
      location.hash='#pets';await W(300);if(!Q('.pm-r button').length)e.push('關係圖沒有關係');Q('.pm-r button')[0]?.click();if(q('.pm-r p').hidden||!q('.pm-a path.on'))e.push('關係點不開');
      for(const r of Q('.pm-r li'))if(!r.querySelector('a')&&!r.querySelector('p').hidden)e.push('關係沒有連到檔案');return e});if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做一：想入手投票、人格卡、邀請名單（${n}）`,'index.html','?mock=true#want',async pg=>{const e=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),Q=s=>[...document.querySelectorAll(s)],W=t=>new Promise(r=>setTimeout(r,t));await W(300);
      const v=()=>Q('.wq')[0]?[...Q('.wq')[0].querySelectorAll('em')].map(x=>+x.textContent).join():'';if(!v())e.push('沒有投票');else{q('[data-wv=buy]').click();await W(50);if(v()!=='1,0,0')e.push('投票沒加：'+v());q('[data-wv=calm]').click();await W(50);if(v()!=='0,0,1')e.push('改票多一票：'+v())}
      location.hash='#games';await W(300);const D=__fwduo;q('.du-box').open=true;if(D.W[1][2].top.slice(0,10).length!==Q('.du-w section')[1].querySelectorAll('li').length)e.push('前十款不對');if((await D.card()).height!==1350)e.push('人格卡畫不出來');
      if(D.both.some(g=>g.own!=='b'))e.push('列到只有一個人有的遊戲');
      const f=q('#fw5q'),w=()=>Q('#fw5q [name=who]').filter(x=>x.checked).length,k=s=>{const x=f.querySelector(s);x.click()};k('[data-q5w=duo]');if(w()!==2)e.push('雙人不對');k('[data-q5w=all]');if(w()!==4||!/伍輪全員（珞珞、諾琳、CC、大梅）（實際出席/.test(q('#fw5out').value))e.push('全員不對');k('[value=CC]');if(f.querySelector('[data-q5w=all]').checked||!/邀請意向：珞珞、諾琳、大梅（/.test(q('#fw5out').value))e.push('少一人全員沒解除');return e});if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做一：尺寸和攝影棚（${n}）`,'index.html','#toys',async pg=>{await pg.route('https://luoluo1030.github.io/fifth_wheel_v2/**',r=>r.fulfill({path:path.join(ROOT,new URL(r.request().url()).pathname.replace('/fifth_wheel_v2/','')),headers:{'Access-Control-Allow-Origin':'*'}}));await pg.reload();const e=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),W=t=>new Promise(r=>setTimeout(r,t));for(let i=0;i<40&&!__fwlab.ready();i++)await W(100);const L=__fwlab,P=()=>L.cv.toDataURL();if(!L.ready())return['圖沒有載入'];
      const H=[...document.querySelectorAll('.tl-p canvas')].map(c=>c.getBoundingClientRect().height),C=[...document.querySelectorAll('.tl-p')].map(c=>+c.style.getPropertyValue('--c'));if(H.length>1&&Math.abs(H[0]/H.at(-1)-C[0]/C.at(-1))>.02)e.push('大小比例不對');
      for(const c of document.querySelectorAll('.tl-p canvas')){const b=c.getBoundingClientRect(),p=c.parentNode.getBoundingClientRect();if(Math.abs(b.width/b.height/(c.width/c.height)-1)>.02)e.push('圖被壓扁：'+c.parentNode.dataset.tlp);if(b.width>p.width+1)e.push('圖超出自己的格子：'+c.parentNode.dataset.tlp)}
      {const u=q('.tl-size ul'),T=new Set([...u.children].map(l=>Math.round(l.getBoundingClientRect().top))),x=q('.tl-ru').getBoundingClientRect().left;if(T.size!==1)e.push('不是一排');if(u.scrollHeight>u.clientHeight+1)e.push('這一排會上下捲');if(u.scrollWidth>u.clientWidth+2){u.scrollLeft=9999;await W(80);if(!(u.scrollLeft>0)||q('.tl-size').classList.contains('mr'))e.push('拖不到最後一件');if(q('.tl-ru').getBoundingClientRect().left!==x)e.push('尺規跟著跑');u.scrollLeft=0}}
      const a=P();q('[data-tli="1"]').click();const r=q('[data-tlr=r]');r.value=20;r.dispatchEvent(new Event('input',{bubbles:true}));if(L.S.a[0].r!==0||L.S.a[1].r!==20||P()===a)e.push('兩件沒有分開轉');q('[data-tlk=reset]').click();if(P()!==a)e.push('重設沒有回到原樣');for(const k of['st','bg'])for(const v of[...q(`[data-tls=${k}]`).options].map(x=>x.value)){const s=q(`[data-tls=${k}]`);s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}));for(let i=0;i<40&&!L.ready();i++)await W(50);if(!L.ready()||v!=='none'&&!L.pic(`sb_${k}_${v}`)?.width)e.push('素材沒載到：'+v)}return e});if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},{...o,files:true});
    await page(`補做一：私人特展（${n}）`,'index.html','#myshow',async pg=>{const e=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),Q=s=>[...document.querySelectorAll(s)],W=t=>new Promise(r=>setTimeout(r,t));if(!q('#myshow.on'))return['直接連結打不開'];
        for(const h of['vinyl','pets','toys']){const s=q('[data-mss]');s.value=h;s.dispatchEvent(new Event('change',{bubbles:true}));q('[data-msa]').click()}const t=q('[data-mst]');t.value='<img src=x onerror=alert(1)>';t.dispatchEvent(new Event('input',{bubbles:true}));
        Q('.ms-ls li')[2].querySelector('[data-msm="-1"]').click();if(JSON.parse(localStorage.getItem('fw-myshow')).x.map(x=>x[0]).join()!=='vinyl,toys,pets')e.push('排序不對');if(q('.ms-wall h4 img'))e.push('展名沒有跳脫');
        const S=__fwshow;if(S.dec('!!!')||S.dec('e30'))e.push('壞網址沒有擋');return e});
      const u=await pg.evaluate(()=>{const d=JSON.parse(localStorage.getItem('fw-myshow'));d.x.push(['books','not-exist']);d.i='第一行\n第二行';localStorage.clear();return __fwshow.enc(d)});
      await pg.goto('about:blank');await pg.goto(url('index.html','?show='+u+'#myshow'));await pg.waitForSelector('.ms-wall');const r=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),W=t=>new Promise(r=>setTimeout(r,t)),b=[...document.querySelectorAll('.ms-wall li')];if(b.length!==4||!/暫停展出/.test(b[3].textContent)||q('.ms-ed'))e.push('別人看到的不一樣');
        b[2].querySelector('button').click();await W(400);if(!location.hash.startsWith('#pet/')||q('#fw-msb').hidden)e.push('沒有去原展館');q('#fw-msb').click();await W(200);if(location.hash!=='#myshow'||document.querySelectorAll('.ms-wall li').length!==4)e.push('回不到特展');q('[data-msk=fork]').click();if(JSON.parse(localStorage.getItem('fw-myshow')).x.length!==4||/show=/.test(location.search))e.push('複製成自己的沒有用');return e});
      e.push(...r);if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做一：時區、訂閱、公告、壞圖（${n}）`,'index.html','#schedule',async pg=>{const e=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),Q=s=>[...document.querySelectorAll(s)],W=t=>new Promise(r=>setTimeout(r,t));
        const w=q('#week'),x=document.createElement('li');x.innerHTML='<time data-tz="2026-12-31T10:00">10:00</time><time data-tz="2026-07-01T20:00">20:00</time>';w.append(x);q('[data-tzk=me]').click();await W(50);const T=[...x.children].map(t=>t.textContent);if(T[0]!=='21:0012/30（三）'||T[1]!=='08:00')e.push('換算不對：'+T);q('[data-tzk=tw]').click();if(x.textContent!=='10:0020:00')e.push('換不回台灣時間');x.remove();
        const s=q('#icsk');s.value='collab';s.dispatchEvent(new Event('change',{bubbles:true}));if(!/schedule-collab\.ics$/.test(q('#icsu').textContent)||!Q('.sbs a[href*=".ics"]').every(a=>/schedule-collab\.ics$/.test(a.getAttribute('href'))))e.push('訂閱網址沒有換');
        location.hash='#museum';await W(200);__fwrepair({notice:[{t:'測試公告',x:'x',ok:[['首頁','#home'],['壞','javascript:1']],up:'2026-12-31'}],log:[{d:'2026-12-19',t:'測試',tl:FWtl.list()[0].id,up:'2026-12-20',fix:'改字'},{d:'2026-12-31',t:'計畫',st:'plan'}]});if(Q('#museum .rp-no a').length!==1||Q('.rp-log ol').length!==2)e.push('公告或日誌不對');q('.rp-log').open=true;q('[data-rptl]').click();await W(500);if(!q('#timeline dialog[open] .rp-bk'))e.push('標本沒有連回日誌');q('#timeline dialog[open]')?.close();
        const p=q('#timeline .wrap'),i=new Image();i.style.width='200px';i.src='nope-x.png';p.prepend(i);await W(600);if(!i.classList.contains('fw-imx')||q('#fw-imr').hidden)e.push('壞圖沒有提示');const y=scrollY;q('#fw-imr').click();if(!/nope-x\.png/.test(i.src)||Math.abs(scrollY-y)>2)e.push('重試不對');return e});if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o)
    const at=async(pg,d)=>{await pg.clock.setFixedTime(new Date(d+'T04:00:00Z'));await pg.reload();await pg.waitForFunction(()=>window.__fwkeep)};
    await page(`補做二：館友紀錄、信箱（${n}）`,'index.html','#keep',async pg=>{const e=[];await pg.clock.install({time:new Date('2027-03-01T04:00:00Z')});await pg.evaluate(()=>localStorage.clear());await at(pg,'2027-03-01');await at(pg,'2027-03-08');
      e.push(...await pg.evaluate(()=>{const e=[],K=__fwkeep,P=FW.pass,s=K.stat('');if(s.came!==2||s.met!==7)e.push('隔一週再來不是 2 天／相遇 7 天：'+s.came+'/'+s.met);if(Object.keys(P.get().kp.l).join()!=='first')e.push('初次見面的信不對');
        // 換手機：另一台有更早的紀錄、同一封信、已刪掉的紀念日
        const o=JSON.parse(localStorage.getItem('fw-pass-v1'));o.id='FW-OLD111';o.days=['2026-02-10',...o.days];o.kp.l.first={at:'2026-02-10',w:0,r:1};o.kp.c={old:{at:'2026-02-10',o:'2027-06-01',m:'給未來的我：秘密',u:5}};
        const r=P.peek('FW1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))));if(!r||!P.imp(r,false))return[...e,'匯入失敗'];const n=P.get();if(K.stat('').first!=='2026-02-10'||n.kp.l.first.at!=='2026-02-10'||n.kp.c.old?.m!=='給未來的我：秘密')e.push('合併後起始日、信或膠囊不對');
        if(P.peek(P.exp()).inc.kp.c.old.m!=='給未來的我：秘密')e.push('備份沒帶到膠囊');return e}));
      await pg.reload();await pg.click('[data-kt="1"]');if(await pg.evaluate(()=>document.querySelector('#keep').textContent.includes('秘密')))e.push('膠囊還沒到就看得到內容');
      const N=await pg.locator('[data-kml]').count();await at(pg,'2027-03-08');if(await pg.evaluate(()=>{document.querySelector('[data-kt="1"]').click();return document.querySelectorAll('[data-kml]').length})!==N)e.push('信重寄了');
      await pg.click('[data-kt="0"]');const add=async(k,m,d)=>{await pg.selectOption('[data-kaf] [name=k]',k);await pg.selectOption('[data-kaf] [name=m]',m);await pg.selectOption('[data-kaf] [name=d]',d);await pg.click('[data-kaf] .btn.p')};
      await add('4','02','30');if(!/2 月沒有 30 日/.test(await pg.textContent('.kp-msg')))e.push('2/30 沒擋');await add('4','03','10');const L=()=>pg.evaluate(()=>FW.pass.get().kp.l),D=async()=>Object.keys(await L()).filter(k=>k.startsWith('day:')).length;if(await D())e.push('生日還沒到就寄卡');
      await at(pg,'2027-03-12');if(await D()!==1)e.push('晚兩天沒有補卡');await at(pg,'2027-03-13');if(await D()!==1)e.push('同一年重複寄卡');
      await pg.click('[data-kae]');await add('4','03','13');if(await D()!==1)e.push('改日期多寄一張');await at(pg,'2028-03-13');if(await D()!==2)e.push('隔年沒有寄卡');
      await pg.click('[data-kad]');await pg.click('[data-kad]');if(await pg.locator('[data-kad]').count()||await D()!==2)e.push('刪掉紀念日不對');await at(pg,'2029-03-13');if(await D()!==2)e.push('刪掉還在寄');
      await pg.click('[data-kt="1"]');await pg.click('[data-kml="cap:old"]');if(!/秘密/.test(await pg.textContent('.kp-tx')))e.push('到期打不開膠囊');
      await pg.fill('[data-kcf] textarea','<img src=x onerror=alert(1)>下一封');await pg.click('[data-kcf] .btn');if(!/封好了/.test(await pg.textContent('.kp-msg'))||/下一封/.test(await pg.textContent('#keep')))e.push('膠囊封起來不對');
      if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做二：委託、尋寶（${n}）`,'index.html','#keep',async pg=>{const e=[];await pg.clock.install({time:new Date('2026-12-30T04:00:00Z')});await pg.evaluate(()=>localStorage.clear());await at(pg,'2026-12-30');
      e.push(...await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),W=t=>new Promise(r=>setTimeout(r,t)),K=__fwkeep,P=FW.pass,go=async h=>{location.hash='#'+h;await W(150)};q('[data-kt="2"]').click();
        q('[data-khs]').click();const H=K.places(K.mon());if(H.length!==5||new Set(H).size!==5)e.push('藏的地方不是五間');for(const h of H){await go(h);const b=q('#'+h+' button.kp-pc');if(!b){e.push(h+' 沒有碎片');continue}b.click();await go('home');await go(h);if(q('#'+h+' button.kp-pc'))e.push(h+' 撿過還在')}
        if(P.get().kp.f[K.mon()].g.length!==5||!P.get().kp.s['hunt:'+K.mon()])e.push('拼圖沒完成');
        // 合併護照後五片齊了、獎品還沒發：下次換頁補發
        P.keep(k=>{delete k.s['hunt:'+K.mon()]});await go('home');if(!P.get().kp.s['hunt:'+K.mon()])e.push('五片齊了沒有補發拼圖');
        // 存不進去時不能說完成
        P.keep(k=>{delete k.s['hunt:'+K.mon()];k.f[K.mon()].g.pop()});{const o=Storage.prototype.setItem;await go(H[0]);const miss=P.get().kp.f[K.mon()],i=miss.h.findIndex((_,i)=>!miss.g.includes(i));await go(miss.h[i]);Storage.prototype.setItem=()=>{throw new Error('滿了')};q('#'+miss.h[i]+' button.kp-pc').click();Storage.prototype.setItem=o;const b=q('#'+miss.h[i]+' button.kp-pc');if(!b||!/沒有存到/.test(b.textContent))e.push('存不進去還說撿到了');b?.click();if(!P.get().kp.s['hunt:'+K.mon()])e.push('再按一次沒有完成')}
        for(const i of['c1','c2','c2','c3'])FWseen('cards',i,'卡 '+i);if(P.get().kp.q[K.week()].v.length!==3)e.push('看過同一張重複算');return e}));
      await at(pg,'2026-12-31');await pg.goto(url('index.html','#keep'));await pg.click('[data-kt="2"]');for(const c of await pg.locator('.kp-pk input').all())await c.check();await pg.click('[data-kqf] .btn.p:not(a)');
      e.push(...await pg.evaluate(async()=>{const e=[],K=__fwkeep,P=FW.pass,s=()=>P.get().kp.s;if(!s()['quest:2026-12-28'])return['委託沒有存成明信片'];const n=Object.keys(s()).length;FW.keep('quest','2026-12-28','重領',{});if(Object.keys(s()).length!==n||s()['quest:2026-12-28'].t==='重領')e.push('重領多算或蓋掉');
        for(let i=0;i<5;i++)if(!K.task(K.plus('2026-12-28',0)&&new Date(Date.parse('2026-12-28')+i*6048e5).toISOString().slice(0,10)).q)e.push('第 '+i+' 週沒有委託');if(!document.querySelector('#keep [data-kit^=quest]'))e.push('看不到明信片');return e}));
      await at(pg,'2027-01-26');await pg.click('[data-kt="2"]');const w=await pg.evaluate(()=>__fwkeep.lit(__fwkeep.week()));const no=await pg.evaluate(w=>[...document.querySelectorAll('[data-kqf] option')].map(o=>o.value).find(v=>v!==w),w);await pg.selectOption('[data-kqf] [name=v]',no);await pg.click('[data-kqf] .btn');if(!/燈是關著的/.test(await pg.textContent('.kp-msg')))e.push('猜錯燈沒說');await pg.selectOption('[data-kqf] [name=v]',w);await pg.click('[data-kqf] .btn');
      const q=await pg.evaluate(()=>Object.keys(FW.pass.get().kp.s).filter(k=>k.startsWith('quest:')).length);if(q!==2)e.push('跨週後明信片數量不對：'+q);if(await wide(pg))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做二：紀念品、紀念圖（${n}）`,'index.html','#keep',async pg=>{await pg.route('https://luoluo1030.github.io/fifth_wheel_v2/**',r=>r.fulfill({path:path.join(ROOT,new URL(r.request().url()).pathname.replace('/fifth_wheel_v2/','')),headers:{'Access-Control-Allow-Origin':'*'}}));const r=await pg.evaluate(async()=>{const e=[],q=s=>document.querySelector(s),K=__fwkeep,P=FW.pass;
        const T=[],ft=CanvasRenderingContext2D.prototype.fillText;CanvasRenderingContext2D.prototype.fillText=function(t,x,y,m){const w=this.measureText(t).width,a=this.textAlign,l=a==='center'?x-w/2:a==='right'?x-w:x;if(this.canvas.width>1&&(l<0||l+w>this.canvas.width+1||y>this.canvas.height))T.push(t);return ft.call(this,t,x,y)};
        const o=JSON.parse(localStorage.getItem('fw-pass-v1'));Object.assign(o,{days:Array.from({length:12},(_,i)=>'2026-11-'+String(i+10)),quiz:10,vinyl:['1','2','3','4','5'],w0:1,b:['egg','grid']});localStorage.setItem('fw-pass-v1',JSON.stringify(o));const B=P.badges().filter(x=>x.on).slice(-5);if(B.length!==5)e.push('測試用的徽章不到五枚：'+B.length);
        for(const z in K.SZ){const c=await K.me({z,n:'名字真的很長很長的館友二十個字滿滿滿滿',w:0,b:B.map(x=>x.k),met:12345,came:9999,id:'FW-ABC123'});if(c.width!==K.SZ[z][1]||c.height!==K.SZ[z][2])e.push(z+' 尺寸不對')}
        const g=FWG.G2?.[0]||FWG.G[0],v={letter:{k:'first',w:4,at:'2027-01-01'},day:{k:4,w:0,y:2027,md:'03-10'},quest:{i:0,d:'2026-12-28',p:['很長的卡片名稱'.repeat(8),'二','三']},hunt:{m:'2026-12',i:0},cover:{i:0,at:'2027-01-01',id:'FW-ABC123'},year:{...K.stat(''),to:'2027-01-01'},show:{t:'展',i:'說明',x:[['vinyl',String(FWG?.D?1:1)],['books','not-exist']]},grid:{l:[{k:'g:1',n:'甲'},{k:'g:2',n:'乙'},{k:'g:3',n:'丙'}]},quiz:{n:10,d:'2027-01-01',id:'FW-X'},walk:{d:'2027-01-01',id:'FW-X',v:[0,1,2],n:['一','二','三'],pc:1},tl:{t:'初次開台',x:'',d:'2020-11-08',no:'FW-2020-001',y:2027},bp:{nick:'我',t:'航班',at:'2027-01-01 20:00',seat:'005'}};
        for(const k in v){let c;try{c=await FW.redraw(k,1,v[k])}catch(x){e.push(k+' '+x.message)}if(!c?.width)e.push(k+' 重畫不出來')}
        if(T.length)e.push('字畫出圖外：'+[...new Set(T)].join('|').slice(0,200));if(await FW.redraw('photo',1,{a:[{id:'gone'},{id:'x'}]}))e.push('撤下的展品還畫得出來');
        const c=document.createElement('canvas');c.width=1772;c.height=1181;c.getContext('2d').fillRect(0,0,9,9);const f=await(await K.pdf(c)).text(),m=f.match(/MediaBox\[0 0 ([\d.]+) ([\d.]+)\]/);if(!m||Math.abs(m[1]/72*25.4-150)>.1||Math.abs(m[2]/72*25.4-100)>.1)e.push('PDF 尺寸不對');
        const x=+f.match(/startxref\n(\d+)/)[1];const u=new Uint8Array(await(await K.pdf(c)).arrayBuffer());if(new TextDecoder().decode(u.slice(x,x+4))!=='xref')e.push('PDF 索引不對');
        P.keep(k=>{k.a.z={k:4,d:'07-09',c:'2027-01-01',u:1};k.c.z={at:'2027-01-01',o:'2030-01-01',m:'悄悄話',u:1}});const I=JSON.stringify(K.items())+JSON.stringify(K.stat(''));if(/07-09|悄悄話/.test(I))e.push('公開資料帶到私人內容');
        q('[data-kt="3"]').click();for(let i=0;i<4;i++){q(`[data-kd="${i}"]`).click();const d=q('[data-kdm]');if(d){d.click();await new Promise(r=>setTimeout(r,250));if(!q('.kp-dlg canvas')||q('.kp-dlg [data-kdl]'))e.push('樣本不對 '+i);q('.kp-dlg').close()}}
        q('[data-kd="0"]').click();q('[data-kit]').click();await new Promise(r=>setTimeout(r,250));if(!/^FW-COVER-\d{8}-[0-9A-Z]{3,}$/.test(q('.kp-dl').children[1]?.querySelector('dd').textContent))e.push('編號不對');q('.kp-dlg').close();q('[data-kt="4"]').click();await new Promise(r=>setTimeout(r,400));if(!q('.kp-pv canvas'))e.push('沒有預覽');return e});
      if(await wide(pg))r.push('左右超出畫面');if(r.length)throw new Error(r.join('、'))},o)}
  // 補做三：加權抽選、直播抽選台（盲抽不洩漏、雙人鎖定、淘汰賽、遙控）
  await page('補做三：加權機率','index.html','#games-roll',async pg=>{const e=await pg.evaluate(()=>{const e=[],R=FWROLL,g=(id,x)=>({id,n:'g'+id,t:[],w:0,h:60,hl:60,hn:null,last:'',...x}),near=(a,b)=>Math.abs(a-b)<1e-9,L=[g(1),g(2,{h:0}),g(3)],v=[2,1,1,3,1];
    const p=R.weigh(L,{on:true,v},[3]).map(x=>x.p);if(![1/6,2/6,3/6].every((x,i)=>near(p[i],x)))e.push('加權 1:2:3 不對 '+p);if(!R.weigh(L,{on:false,v},[3]).every(x=>near(x.p,1/3)))e.push('等機率不對');
    const W=R.weigh(L,{on:true,v},[3]),at=r=>R.roll(W,r).id;if([0,.16,.17,.49,.51,.999].map(at).join()!=='1,1,2,2,3,3')e.push('抽中的範圍不對');if(R.weigh([g(9,{h:0})],{on:true,v},[9])[0].w!==6)e.push('同時符合沒有相乘');
    const Z=R.weigh(L,{on:true,v:[0,1,1,0,1]},[3]);for(let i=0;i<50;i++)if(R.roll(Z).id!==1)e.push('0 倍還抽得到');if(R.roll(R.weigh([],{on:true,v}))!==null)e.push('空清單');return e});if(e.length)throw new Error(e.join('、'))});
  for(const[n,o]of[['桌機',{viewport:{width:1280,height:860},reducedMotion:'reduce'}],['iPhone',{...devices['iPhone 13'],reducedMotion:'reduce'}]]){
    await page(`素材：實況桌、失物招領（${n}）`,'index.html','#gear',async pg=>{const e=await pg.evaluate(async()=>{const e=[],W=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s),X=__fwlost,to=async h=>{location.hash=h;await W(450)};
        for(const w of['l','n']){const t=q(`[data-dk=${w}]`);if(!t)continue;t.click();await W(60);const B=[...document.querySelectorAll('.dk [data-dkg]')];if(!B.length)e.push(w+' 桌上沒有設備');for(const b of B)if(!FWgear.list().some(g=>g.id===b.dataset.dkg))e.push('沒有這件設備 '+b.dataset.dkg)}
        const b=q('.dk [data-dkg]');b.click();await W(300);if(!q('#grview h3')?.textContent)e.push('點設備沒有打開');q('dialog[open]')?.close();
        if(document.documentElement.scrollWidth>innerWidth+1)e.push('裝備庫左右超出');
        for(const x of X.LO){await to('#lost');if(document.documentElement.scrollWidth>innerWidth+1)e.push('失物招領左右超出');if(q(`[data-lo=${x.k}]`).getAttribute('aria-pressed')!=='true')q(`[data-lo=${x.k}]`).click();await to('#'+x.h);const c=q('#'+x.h+' button.lo-pc');if(!c){e.push(x.h+' 沒有線索');continue}c.click();await to('#lost');q(`[data-loa="${(x.ok+1)%3}"]`).click();if(X.st(x.k)!==2)e.push('答錯也算完成');q(`[data-loa="${x.ok}"]`).click();if(X.st(x.k)!==3)e.push(x.k+' 沒有完成')}
        return e});if(e.length)throw new Error(e.join('、'))},o);
    await page(`素材：限定章、展示框（${n}）`,'index.html','#fans',async pg=>{const e=await pg.evaluate(async()=>{const e=[],P=FW.pass,W=t=>new Promise(r=>setTimeout(r,t)),q=s=>document.querySelector(s),now=Date.now;
        // 跨年末班車跨兩年，都算發車那一年；其他日子不能蓋到
        const at=t=>{Date.now=()=>Date.parse(t+':00+08:00');return P.lims().filter(x=>x.now).map(x=>x.k+x.y).join()};
        for(const[t,k]of[['2027-12-31T17:59',''],['2027-12-31T18:00','last2027'],['2028-01-01T02:59','last2027,ny2028'],['2028-01-01T03:00','ny2028'],['2027-02-05T00:00','cny2027'],['2027-02-10T23:59','cny2027'],['2027-02-11T00:00',''],['2027-12-25T23:59','xmas2027'],['2027-12-26T00:00',''],['2027-11-08T12:00','ann2027']])if(at(t).split(',').sort().join()!==k.split(',').sort().join())e.push(t+' 變成 '+at(t));Date.now=now;
        const p=P.get();p.days=Array.from({length:12},(_,i)=>'2026-11-'+(i+10));p.quiz=10;p.b.push('egg','t-hal-2026','t-xmas-2026','t-val-2027');P.save(p);FWpass();
        q('[data-ptab="3"]').click();if(document.querySelectorAll('#fw4ps .fw-bdg i.m3').length<3)e.push('限定章沒有列出來');
        q('[data-ptab="4"]').click();const pick=()=>[...document.querySelectorAll('[data-bfk]')].filter(b=>b.getAttribute('aria-pressed')==='false');for(let i=0;i<6&&pick()[0];i++){pick()[0].click();await W(20)}if(P.get().fr.length!==5)e.push('展示框不是五枚 '+P.get().fr.length);
        const a=P.get().fr;q('[data-bf=dn][data-i="0"]').click();const b=P.get().fr;if(b[0]!==a[1]||b[1]!==a[0])e.push('順序沒有換');q('[data-bf=rm][data-i="0"]').click();if(P.get().fr.length!==4)e.push('沒有拿掉');await W(900);if(!q('[data-bfc] canvas'))e.push('沒有預覽');
        if(document.documentElement.scrollWidth>innerWidth+1)e.push('左右超出畫面');
        let done;const w=FWpack(new Promise(r=>done=r));if(!matchMedia('(prefers-reduced-motion:reduce)').matches){if(!q('.wrp'))e.push('沒有包裝動畫');q('.wrp button').click();await W(30);if(q('.wrp'))e.push('跳過沒有用')}done('saved');await w;return[...new Set(e)]});if(e.length)throw new Error(e.join('、'))},o);
    if(n==='桌機')for(const[u,sel]of[['index.html?obs=stage&mock=true&sample=cup&theme=theater','.dl-v'],['index.html?obs=roll&theme=lab','.rl-o'],['obs/vote/index.html?mock=true&theme=birthday','.card'],['obs/ask/index.html?mock=true&theme=night','.card']])await page('素材：主題外框 '+u.split('&')[0].replace('index.html',''),u,'',async pg=>{await pg.waitForSelector(sel+'.thm',{timeout:8000});const r=await pg.evaluate(s=>{const b=document.querySelector(s).getBoundingClientRect();return[b.right<=innerWidth+1,b.bottom<=innerHeight+1]},sel);if(r.includes(false))throw new Error('外框超出畫面 '+r);if(sel==='.dl-v'&&await pg.evaluate(()=>getComputedStyle(document.querySelector('.dl-v')).display)!=='block')throw new Error('外框弄亂了版面')},{viewport:{width:1280,height:720}});
    await page(`補做三：盲抽、雙人（${n}）`,'index.html','#draw-live',async pg=>{const e=await pg.evaluate(async()=>{const e=[],X=__fwstage,q=s=>document.querySelector('#draw-live '+s),W=t=>new Promise(r=>setTimeout(r,t)),ck=async s=>{q(s).click();for(let i=0;i<40&&(q('.dl-act button')?.disabled);i++)await W(50);await W(30)};
        await ck('[data-dl=go]');if(!X.S.g||!q('.dl-n'))e.push('抽一款沒有結果');
        await ck('[data-dlm=blind]');await ck('[data-dl=go]');const S=X.S,g=FWROLL.list('a').find(x=>x.id===S.g);S.y='2019';X.S=S;let j=JSON.stringify(X.pub(S));const all=j+q('.dl-v').innerHTML;if(all.includes(JSON.stringify(g.n).slice(1,-1))||all.includes(String(g.id))||/2019|covers\//.test(all))e.push('盲抽洩漏答案');
        const seen=[];for(let i=0;i<5;i++){q('[data-dl=step]').click();const o=X.pub(X.S);seen.push(['y','t','h','c','n'].filter(k=>o[k]!=null).join(''));if(i<4&&JSON.stringify(o).includes(JSON.stringify(g.n)))e.push('名稱太早出現')}if(seen.join()!=='y,yt,yth,ythc,ythcn')e.push('線索順序不對 '+seen);if(!q('.dl-n').textContent.includes(g.n))e.push('最後沒有名稱');
        if(X.steps({y:''}).includes(1))e.push('沒有年份還留一步');
        await ck('[data-dlm=duo]');q('[data-dlp="1"]').click();await ck('[data-dl=go]');for(const k of['g','op'])q(`[data-dlk=${k}]`).click();const a={...X.S};for(let i=0;i<6;i++){const b=X.S.ch;await ck('[data-dl=go]');if(X.S.g!==a.g||X.S.op!=='珞珞')e.push('鎖定的換掉了');if(X.S.ch===b)e.push('挑戰沒有換')}return[...new Set(e)]});
      if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o);
    await page(`補做三：淘汰賽（${n}）`,'index.html','#draw-live',async pg=>{const e=await pg.evaluate(async()=>{const e=[],X=__fwstage,ids=FWROLL.list('a').slice(0,8).map(g=>g.id);let c=X.cup(ids,'again',60),k=0;
        while(!c.done&&k<20){const m=c.M[c.i];if(!X.win(c,m.a))e.push('晉級失敗');if(m.w!==m.a||c.M[c.i]===m&&X.win(c,m.b))e.push('同一場晉級兩次');k++}if(k!==7||c.M.length!==7||c.M.at(-1).w!==ids[0])e.push('八強不是七場 '+k);
        c=X.cup(ids,'again',60);const op=()=>{c.on=1;c.end=Date.now()+6e4};op();const v=(...a)=>a.map(x=>X.cast(c,...x));if(v(['A','1'],['a','1'],['b','2 讚'],['c','12'],['d','hi 1']).join()!=='true,false,true,false,false')e.push('票的判斷不對');X.cast(c,'A','2');if(X.tally(c.M[0]).join()!=='0,2')e.push('改票多一票');X.cast(c,'c','１');X.cast(c,'d','1');
        if(X.close(c)!=='again'||!c.on||X.tally(c.M[0]).join()!=='0,0'||X.close(c)!=='host'||c.M[0].w!=null)e.push('平手加賽不對');c=X.cup(ids,'lot',60);op();if(X.close(c)!=='win'||!c.M[0].lot)e.push('抽籤不對');c=X.cup(ids,'host',60);op();if(X.close(c)!=='host')e.push('主持人決定不對');
        c=X.cup(ids,'again',60);op();c.end=Date.now()-1;if(X.cast(c,'z','1'))e.push('時間到還收票');
        const q=s=>document.querySelector('#draw-live '+s);q('[data-dlm=cup]').click();await X.go();q('[data-dl=w1]').click();q('[data-dl=open]').click();X.feed('u','2');await new Promise(r=>setTimeout(r,1700));return e});
      const was=await pg.evaluate(()=>({w:__fwstage.S.cup.M[0].w,i:__fwstage.S.cup.i}));await pg.reload();await pg.waitForTimeout(700);const r=await pg.evaluate(()=>{const c=__fwstage.S.cup;return{w:c.M[0].w,i:c.i,v:__fwstage.tally(c.M[1]).join()}});if(r.w!==was.w||r.i!==1||r.v!=='0,1')e.push('重新整理沒有續場 '+JSON.stringify(r));
      if(await pg.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1))e.push('左右超出畫面');if(e.length)throw new Error(e.join('、'))},o)}
  await page('補做三：遙控、直播畫面','index.html','?obs=stage',async pg=>{const e=[];let rev=0,s=null,p=null,down=false,puts=0;const H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'};
    const srv=async r=>{const q=r.request();if(q.method()==='OPTIONS')return r.fulfill({status:200,headers:H});if(down)return r.abort();const J=(st,j)=>r.fulfill({status:st,headers:H,contentType:'application/json',body:JSON.stringify(j)});if(q.method()==='GET')return J(200,{rev,s});if(q.headers().authorization!=='Bearer test')return J(401,{});const b=q.postDataJSON();if(b.op==='get')return J(200,{rev,p});if(b.rev!==rev)return J(409,{rev,p});rev++;s=b.s;p=b.p;puts++;return J(200,{rev})};
    await pg.route(/\/api\/stage$/,srv);await pg.context().route(/\/api\/stage$/,srv);await pg.waitForTimeout(2300);if(await pg.isVisible('.dl-v'))e.push('還沒開場就顯示');
    const ct=await pg.context().newPage();await ct.route(/^(https?|wss?):\/\//,r=>/\/api\/stage$/.test(r.request().url())?r.fallback():r.abort());await ct.goto(pg.url().split('?')[0]+'#draw-live');await ct.evaluate(()=>{localStorage.setItem('fw-live-token','test')});await ct.waitForTimeout(300);await ct.click('.dl-tk .btn');await ct.waitForTimeout(400);if(!await ct.$('.dl-on'))e.push('連不上');
    await ct.evaluate(()=>__fwstage.go());await ct.waitForTimeout(400);await pg.waitForTimeout(2300);const nm=()=>pg.evaluate(()=>document.querySelector('.dl-n')?.textContent),t=await ct.evaluate(()=>document.querySelector('#draw-live .dl-n')?.textContent);if(!t||await nm()!==t)e.push('畫面沒有同步');
    if(await pg.evaluate(()=>document.querySelectorAll('#fwobs button,#fwobs input,#fwobs a').length))e.push('直播畫面有按鈕');
    down=true;await pg.waitForTimeout(2300);if(await nm()!==t)e.push('斷線時畫面不見');down=false;await pg.evaluate(()=>{window._n=0;new MutationObserver(()=>window._n++).observe(document.querySelector('.dl-v'),{childList:true,subtree:true})});await pg.waitForTimeout(2300);if(await pg.evaluate(()=>window._n))e.push('接回來重播了');
    rev+=3;p={...p,sub:'第二台改的'};s={...s,sub:'第二台改的'};await ct.evaluate(()=>__fwstage.go());await ct.waitForTimeout(500);if(await ct.evaluate(()=>__fwstage.S.sub)!=='第二台改的')e.push('版本不同還蓋過去');if(e.length)throw new Error(e.join('、'))},{reducedMotion:'reduce'});
  await page('換日提示','index.html','#games',async pg=>{await pg.clock.install({time:new Date('2026-12-31T15:58:00Z')});await pg.reload();await pg.waitForTimeout(500);await pg.fill('#q','a');await pg.clock.setFixedTime(new Date('2026-12-31T16:01:00Z'));await pg.evaluate(()=>__fwday());if(!await pg.$('#fw-day'))throw new Error('換日沒有提示')});
  // 換日時沒在打字就自己更新，週表選的成員留著（唯讀的詢問信不算在打字）
  await page('換日自動更新','index.html','#schedule',async pg=>{await pg.clock.install({time:new Date('2026-12-31T15:55:00Z')});await pg.reload();await pg.waitForTimeout(500);await pg.evaluate(()=>{window._old=1;document.querySelector('#wtabs [data-k=n]').click()});
    await pg.clock.setFixedTime(new Date('2026-12-31T16:01:00Z'));await pg.evaluate(()=>__fwday()).catch(()=>{});await pg.waitForTimeout(1500);
    const r=await pg.evaluate(()=>[!!window._old,document.querySelector('#wtabs [aria-pressed=true]').dataset.k,/五/.test(document.querySelector('#week .today')?.textContent)]);if(r.join()!=='false,n,true')throw new Error('換日沒有更新或篩選不見：'+r)});
  // 四小時的場次播到第 3.5 小時，還是顯示這一場
  await page('長時段場次','index.html','',async pg=>{const src=require('fs').readFileSync(path.join(ROOT,'index.html'),'utf8'),S=[1,2,3,4,5,6,0].map(d=>d===4?{d,who:'l',t:'18:00',g:'四小時測試',dur:240}:d===6?{d,who:'l',t:'19:00',g:'之後'}:{d,who:'',t:'',g:'休'});
    await pg.route(/index\.html/,r=>r.fulfill({contentType:'text/html; charset=utf-8',body:src.replace(/const SCH=\[.*?\];\n/,()=>'const SCH='+JSON.stringify(S)+';\n')}));await pg.clock.install({time:new Date('2026-12-31T13:30:00Z')});await pg.reload();await pg.clock.runFor(1500);
    const t=await pg.evaluate(()=>document.getElementById('nx').parentElement.textContent);if(!t.includes('四小時測試'))throw new Error('太早跳到下一場：'+t.slice(0,80))});
  // 點歌清單清空後又加歌，復原時兩邊都在；英文版的展品視窗標籤是英文
  await page('點歌復原和英文標籤','index.html','?lang=en#books',async pg=>{const r=await pg.evaluate(async()=>{const W=n=>new Promise(r=>setTimeout(r,n)),P=FW.picks;P.toggle('a','甲');P.toggle('b','乙');P.clear();P.toggle('c','丙');document.querySelector('#fw-picks [data-pk=undo]').click();const l=P.list().map(x=>x.t).join('');
      await W(300);const bar=document.getElementById('fw-picks').textContent;FWbooks.open(FWbooks.list()[0].id);await W(400);return[l,bar,[...document.querySelectorAll('dialog[open]')].pop().textContent]});
    if(r[0]!=='甲乙丙')throw new Error('復原不對：'+r[0]);if(/今日想聽|複製|清空/.test(r[1])||/作者|出版社|誰讀的/.test(r[2]))throw new Error('英文版還有中文標籤')});
  // 投稿：Worker 說收到才顯示收到；沒收下時保留內容；Worker 連不上時改用直接送出，並說明無法確認
  for(const[n,rep,want,keep]of[['收下',{status:200,j:{ok:true}},/^收到了/,''],['沒收下',{status:422,j:{error:'Google 表單沒有收下，請檢查內容再送一次'}},/^Google 表單沒有收下.*你填的內容還在/,'測試歌'],['連不上',null,/^已經送出，但/,'']])
    await page('投稿：'+n,'index.html','',async pg=>{let direct=0;await pg.route(/docs\.google\.com/,r=>{direct++;return r.fulfill({status:200,contentType:'text/html',body:'ok'})});
      await pg.route(/\/api\/form$/,r=>r.request().method()==='OPTIONS'?r.fulfill({status:200,headers:{'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'}}):rep?r.fulfill({status:rep.status,contentType:'application/json',headers:{'Access-Control-Allow-Origin':'*'},body:JSON.stringify(rep.j)}):r.abort());
      await pg.evaluate(()=>{localStorage.clear();location.hash='#songform'});await pg.waitForTimeout(200);const f='form[data-form=song] ';await pg.fill(f+'[name=t]','測試歌');await pg.fill(f+'[name=a]','測試');await pg.click(f+'button[type=submit]');await pg.waitForTimeout(1200);
      const r=await pg.evaluate(()=>{const f=document.querySelector('form[data-form=song]');return{m:f.querySelector('.fmsg').textContent,t:f.elements.t.value,q:JSON.parse(localStorage.getItem('fw-wq')||'[]').length}});
      if(!want.test(r.m)||r.t!==keep||r.q!==(keep?0:1)||direct!==(rep?0:1))throw new Error(JSON.stringify({...r,direct}))});
  // 有自己網址的頁面：每一頁有內容、標題不重複、連回正確的互動頁、360px 不會左右捲
  {const seen=new Set();for(const d of ['about','schedule','games','kuso','vinyl','cards','songs','mediakit'])await page('真網址 '+d,d+'/index.html','',async pg=>{await scrollAll(pg);
    const r=await pg.evaluate(()=>({t:document.title,n:document.querySelector('main').innerText.length,c:document.querySelector('link[rel=canonical]').href,go:document.querySelector('a.go').getAttribute('href').split('#')[1],
      w:document.documentElement.scrollWidth-innerWidth,bad:[...document.images].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src),ld:JSON.parse(document.querySelector('[type="application/ld+json"]').textContent)['@graph'].length}));
    if(seen.has(r.t)||r.n<150||!r.c.endsWith('/'+d+'/')||r.w>0||r.bad.length||r.ld!==2)throw new Error(JSON.stringify(r));seen.add(r.t);
    await pg.goto(url('index.html','#'+r.go));await pg.waitForTimeout(900);const q=await pg.evaluate(()=>({h:location.hash.slice(1),b:document.getElementById('ftshare').hidden}));
    if(q.h!==r.go||q.b)throw new Error('互動版連結或分享按鈕不對：'+JSON.stringify(q))},{viewport:{width:360,height:780}})}
  // 首頁只能載首頁自己的圖：別頁場景裡的 <img> 忘了加 loading="lazy" 時，藏著也會下載（2026-12-27 多載了約 1.1 MB）
  await page('首頁不載別頁的圖','index.html','',async pg=>{const L=await pg.evaluate(()=>[...new Set([...document.querySelectorAll('.page:not(.on) img')].filter(i=>i.currentSrc&&i.naturalWidth&&i.loading!=='lazy'&&/assets\/(about|fans|guild|music|shop|station)\//.test(i.currentSrc)).map(i=>i.currentSrc.split('assets/')[1]))]);
    if(L.length)throw new Error('首頁多載了別頁的圖：'+L.join('、'))},devices['iPhone 13']);
  // 首頁傳送門：石門圖還沒到時先看到模糊的整座門（不能空白，也不能只露出方形的漩渦），圖到了三道門都要完整
  await page('傳送門等石門到齊','index.html','',async pg=>{let go;const gate=new Promise(r=>go=r);await pg.route(/guild\/portal_/,async r=>{await gate;r.continue()});await pg.reload();
    await pg.evaluate(()=>document.getElementById('links').scrollIntoView());await pg.waitForTimeout(500);
    const see=()=>pg.evaluate(()=>[...document.querySelectorAll('#links .gt-g')].map(g=>getComputedStyle(g.querySelector('.gt-v')).visibility+(g.querySelector('img').naturalWidth?1:0)+(/data:image/.test(getComputedStyle(g).backgroundImage)?'模糊圖':'')).join()),a=await see();go();await pg.waitForTimeout(1200);const b=await see();
    if(a!=='hidden0模糊圖,hidden0模糊圖,hidden0模糊圖'||b!=='visible1,visible1,visible1')throw new Error('傳送門不對：'+a+' → '+b)},devices['iPhone 13']);
  // 卡牌收藏櫃：資料載入前後版面不能大幅跳動（Google 建議 0.1 以下）
  await page('卡牌頁載入不跳版','index.html','',async pg=>{const v=await pg.evaluate(async()=>{const b=document.getElementById('cdroom'),h=b.innerHTML;location.hash='#cards';b.innerHTML='<p class="small">載入中</p>';await new Promise(r=>setTimeout(r,100));const a=b.offsetHeight;b.innerHTML=h;return a/innerHeight});
    if(v<.99)throw new Error('載入中沒有先留高度：'+v.toFixed(2))},devices['iPhone 13']);
  // 卡牌收藏櫃：橫式卡在櫃子裡轉成直放、跟一般卡一樣高，點開的檢視窗是橫的
  await page('橫式卡直放','index.html','?mock=true#cards',async pg=>{await pg.waitForSelector('#cdgrid .cdk.land');
    const r=await pg.evaluate(async()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),a=q('#cdgrid .cdk.land .cdwin'),b=q('#cdgrid .cdk:not(.land,.slim,.slab) .cdwin');document.querySelector('#cdgrid .cdcell:has(.land)').click();
      await new Promise(r=>setTimeout(r,800));const c=document.querySelector('#cdt .cdk.land');return [Math.abs(a.width-b.width)<2,Math.abs(a.height-b.height)<2,!!c&&c.offsetWidth>c.offsetHeight].join()});
    if(r!=='true,true,true')throw new Error('橫式卡方向不對：'+r)});
  // 無障礙：每一頁用 axe-core 檢查 WCAG 2.2 AA 的自動規則（圖片背景上的字量不出對比，要人看；label-content-name-mismatch 還是實驗規則，先不擋）
  let axe;try{axe=require('fs').readFileSync(require.resolve('axe-core/axe.min.js'),'utf8')}catch(e){if(process.env.CI)throw e;console.log('⏭ 沒裝 axe-core，跳過無障礙檢查')}
  if(axe)for(const [n,o] of [['桌機',{viewport:{width:1366,height:850}}],['iPhone',devices['iPhone 13']]])await page(`無障礙（${n}）`,'index.html','',async pg=>{await pg.evaluate(axe);const bad=[];
    for(const h of await pg.evaluate(()=>FWG.PG)){await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(700);
      bad.push(...(await pg.evaluate(async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'],rules:{'label-content-name-mismatch':{enabled:false}},resultTypes:['violations']})).violations.map(v=>`${v.id}（${v.nodes.length} 處）${v.nodes.slice(0,2).map(x=>x.target.join(' ')+(v.id==='color-contrast'?' '+x.any[0]?.data?.contrastRatio+' '+x.any[0]?.data?.fgColor+'/'+x.any[0]?.data?.bgColor:'')).join('、')}`))).map(x=>'#'+h+' '+x))}
    if(bad.length)throw new Error('無障礙問題：\n      '+bad.slice(0,40).join('\n      '))},o);
  await page('英文媒體頁','en/index.html','',scrollAll);
  // 每月投票：選票上投一款會蓋章、票數加一，改票時章跟著走；頁尾不能被手機底部選單蓋住
  await page('每月投票','index.html','?mock=true#vote',async pg=>{const r=await pg.evaluate(async()=>{const $=q=>[...document.querySelectorAll('#vote '+q)],W=t=>new Promise(r=>setTimeout(r,t)),n=()=>$('.vo .vn').map(e=>parseInt(e.textContent)),a=n();
      $('.vo')[0].click();await W(200);const b=n(),m=$('.vo.me').length===1&&$('.vo')[0].matches('.me');$('.vo')[2].click();await W(200);const c=n();
      scrollTo({top:1e6,behavior:'instant'});await W(300);const f=[...document.querySelectorAll('footer a')].at(-1).getBoundingClientRect(),t=document.querySelector('.fw-tabbar').getBoundingClientRect();
      return{one:b[0]===a[0]+1&&m,move:c[0]===a[0]&&c[2]===a[2]+1&&$('.vo')[2].matches('.me'),old:$('.vh li').length>0,room:$('.rm-halls a').length>9,foot:f.bottom<=t.top,wide:document.documentElement.scrollWidth-innerWidth<=0}});
    if(Object.values(r).includes(false))throw new Error(JSON.stringify(r))},devices['iPhone 13']);
  // 獨立介紹頁：共用樣式有載到、手機不能左右捲
  for(const d of ['about/index.html','schedule/index.html','games/index.html','kuso/index.html','vinyl/index.html','cards/index.html','songs/index.html','mediakit/index.html','privacy/index.html','en/index.html'])await page('介紹頁 '+d.split('/')[0],d,'',async pg=>{
    const r=await pg.evaluate(()=>({css:getComputedStyle(document.querySelector('main'),'::before').backgroundImage.includes('beam.webp'),wide:document.documentElement.scrollWidth-innerWidth<=0}));if(!r.css||!r.wide)throw new Error(JSON.stringify(r))},devices['iPhone 13']);
  await page('博物館','museum/index.html','',scrollAll);
  // 番外遊戲（夜間五部曲）：選單能回網站，五部都打得開；第 0 部點第一夜真的走進遊戲
  await page('夜間五部曲','after-hours/index.html','',async pg=>{await pg.waitForSelector('.begin',{timeout:20000});
    if(!/index\.html#museum$/.test(await pg.getAttribute('#backSite','href')))throw new Error('沒有回網站的連結');
    if(!/第 0 部/.test(await pg.innerText('.begin')))throw new Error('第一次來沒有從第 0 部開始');
    for(const n of [2,3,4]){await pg.click(`.chap[data-ep="${n}"]`);await pg.waitForSelector('.caseSheet [data-opt]');await pg.click('.hud [data-act=home]')}
    for(const [n,d] of [[0,'zero'],[1,'one']]){await pg.click(`.chap[data-ep="${n}"]`);await pg.frameLocator('.legacy iframe').locator('#nightStart:not([disabled])').waitFor({timeout:20000});
      if(!(await pg.getAttribute('.legacy iframe','src')).startsWith(d+'/'))throw new Error('開錯篇章');await pg.click('.oldbar [data-act=home]')}
    // 剪輯台：鏡頭格要夠寬、點得到（便箋曾經把它擠成一條）
    const hub=pg.url();await pg.goto(new URL('zero/index.html',hub).href);   // 先離開選單再改存檔，不然離開時會被它存回去
    await pg.evaluate(()=>{const k='fw.leaveaseat.v1',d=JSON.parse(localStorage.getItem(k));Object.assign(d.parts[3],{intro:true,phase:'game',stage:0,saves:{0:{j:4,mix:'A100',picks:[]}}});d.last=3;localStorage.setItem(k,JSON.stringify(d))});
    await pg.goto(hub);await pg.click('.begin');await pg.waitForSelector('.ep3[data-mode=edit]');await pg.click('[data-k=clip3]',{timeout:4000});
    if((await pg.locator('[data-k=clip3]').boundingBox()).width<70)throw new Error('剪輯台的鏡頭格太窄')},devices['iPhone 13']);
  await page('閉館之後（第 0 部）','after-hours/zero/index.html','',async pg=>{await pg.waitForSelector('#start:not([disabled])',{timeout:20000});
    await pg.click('#start');await pg.waitForTimeout(600);if(await pg.isHidden('#hud'))throw new Error('按第一夜沒有進遊戲')},devices['iPhone 13']);
  // file:// 讀不到樣式表內容，字級只看標記有沒有套上
  // 參觀設定（R08-18）：開得起來、改了馬上生效、重新整理還在、恢復預設
  await page('參觀設定','index.html','#cards',async pg=>{const bad=[],sz=()=>pg.evaluate(()=>[+(document.documentElement.dataset.fs||0),matchMedia('(prefers-reduced-motion: reduce)').matches,document.documentElement.scrollWidth-innerWidth]);const [a]=await sz();
    await pg.evaluate(()=>FWP.open());if(!await pg.$('#fw-prefs[open]'))bad.push('設定打不開');await pg.evaluate(()=>FWP.set({fs:2,mo:2,hq:1}));await pg.reload({waitUntil:'load'});await pg.waitForTimeout(900);const [b,m,w]=await sz();
    if(b<=a)bad.push('字級沒有記住');if(!m)bad.push('動畫沒有關');if(w>1)bad.push('特大字超出畫面 '+w);await pg.evaluate(()=>FWP.set({...FWP.DEF}));await pg.reload({waitUntil:'load'});await pg.waitForTimeout(600);const [c,n]=await sz();if(c!==a||n)bad.push('恢復預設沒有回來');if(bad.length)throw new Error(bad.join('、'))},devices['iPhone 13']);
  // 續逛（R08-16）：回站問一次，按繼續就回到那一館和關鍵字；從展品連結進來不問
  // 新紀錄：欄位記名字；舊紀錄：只有值。兩種都要在衣櫃多出一個選單（資料變多時會這樣）之後，還能把字放回搜尋框
  for(const [n,u,want,f] of [['','',1,[['I{"of":"q"}','毛衣']]],['（舊紀錄）','',1,['毛衣']],['（分享連結）','?show=x#myshow',0,['毛衣']]])await page('續逛'+n,'index.html',u,async pg=>{const last=JSON.stringify({h:'closet',y:0,f,b:[],q:'毛衣',it:null});
    await pg.evaluate(()=>sessionStorage.clear());await pg.addInitScript(()=>{if(!window.name){sessionStorage.removeItem('fw-ses');window.name='1'}});
    // 離開頁面時會把目前的館寫回去，所以在新頁面開始前再放一次
    await pg.addInitScript(l=>{if(window.name==='1'){localStorage.setItem('fw-last',JSON.stringify({...JSON.parse(l),at:Date.now()}));window.name='2'}},last);await pg.reload({waitUntil:'load'});await pg.waitForTimeout(900);
    const b=await pg.$('#fw-res');if(!!b!==!!want)throw new Error(want?'沒有問要不要繼續':'從分享連結進來不該問');if(!want)return;
    await pg.evaluate(()=>document.querySelector('#closet input[type=search]').closest('label').insertAdjacentHTML('beforebegin','<label><select data-test="1"><option value="">全部</option></select></label>'));
    await pg.click('#fw-res [data-r="1"]');await pg.waitForTimeout(1200);const r=await pg.evaluate(()=>[location.hash,document.querySelector('#closet input[type=search]').value]);if(r.join()!=='#closet,毛衣')throw new Error('沒有回到原來的地方：'+r);
    // 現在存下來的紀錄要帶欄位名字
    const sv=await pg.evaluate(()=>{window.__fwres.snap();return JSON.parse(localStorage.getItem('fw-last')).f});if(!sv.some(x=>x[0]==='I{"of":"q"}'&&x[1]==='毛衣'))throw new Error('紀錄沒有帶欄位名字：'+JSON.stringify(sv))});
  // 週表行車異動公告：示範資料要列出來；沒有異動時整塊不出現
  await page('行車異動公告','index.html','?sldemo=1#schedule',async pg=>{const n=await pg.evaluate(()=>[...document.querySelectorAll('#schedule .sl-t')].filter(e=>e.getClientRects().length).length);if(!n)throw new Error('示範資料沒有列出來')});
  // 隨機小問答分享：同一個網址打開，題目和選項順序一樣
  await page('測驗分享','index.html','?quiz=abc123#fans',async pg=>{const r=await pg.evaluate(()=>{const Q=FW.qz;if(!Q)return'沒有 FW.qz';const {seed,L}=Q.bank(),c=Q.code(seed,L),x=Q.read(c),y=Q.read(c),k=o=>JSON.stringify(o.L.map(q=>[q.q,q.a,q.o]));if(L.length!==10||x.L.length!==10||k(x)!==k(y)||k(x)!==k({L}))return'題目不一樣';return Q.read('亂寫')||Q.read(seed+'~不存在:1').L.length?'壞掉的網址沒有擋':''});if(r)throw new Error(r)});
  // 參觀路線：站數跟著時間變；跳過的不算看過；離開後可以接著走；走完領得到紀念卡
  await page('參觀路線','index.html','#museum',async pg=>{await pg.click('[data-tr=open]');await pg.waitForSelector('.tr-l li');const L=async m=>{await pg.click(`[data-trm="${m}"]`);await pg.waitForTimeout(80);return pg.locator('.tr-l li').count()};const a=await L(3),b=await L(20);if(!a||b<=a)throw new Error(`站數不對 ${a}/${b}`);
    await L(3);await pg.click('[data-trt="3"]');await pg.waitForTimeout(80);await pg.click('[data-tr=start]');await pg.click('#fw-tour [data-tr=skip]');await pg.waitForTimeout(400);await pg.click('#fw-tour [data-tr=bye]');await pg.evaluate(()=>{location.hash='museum'});await pg.waitForTimeout(300);if(!/接著走/.test(await pg.textContent('[data-tr=open]')))throw new Error('不能接著走');
    await pg.click('[data-tr=open]');for(let i=0;i<9&&await pg.$('#fw-tour [data-tr=next]');i++){await pg.waitForTimeout(350);await pg.click('#fw-tour [data-tr=next]')}const st=await pg.evaluate(()=>JSON.parse(localStorage['fw-tour']));if(st.v.includes(0)||st.v.length!==st.s.length-1||!await pg.$('#fw-tour [data-tr=card]'))throw new Error('結尾不對 '+JSON.stringify(st))},devices['iPhone 13']);
  // 館內天氣：只有一層、點不到、換館還在；減少動態時不放會動的點
  for(const [n,o] of [['',{}],['（減少動態）',{reducedMotion:'reduce'}]])await page('館內天氣'+n,'index.html','?wx=sun#museum',async pg=>{await pg.waitForTimeout(500);const f=()=>pg.evaluate(()=>{const w=document.querySelectorAll('.wx');return[w.length,w[0]?.parentNode.id,getComputedStyle(w[0]).pointerEvents,w[0].children.length>0]}),want=!o.reducedMotion;let r=await f();if(r.join()!==`1,museum,none,${want}`)throw new Error(r.join());await pg.evaluate(()=>{location.hash='toys'});await pg.waitForTimeout(400);r=await f();if(r[0]!==1||r[1]==='')throw new Error('換館之後 '+r)},o);
  // 兩個人玩什麼：一鍵套用後只抽得到有合作標籤的
  await page('輪盤：兩個人玩','index.html','#games-roll',async pg=>{await pg.click('[data-rtwo]');const r=await pg.evaluate(()=>[JSON.parse(localStorage['fw-roll-rule']).co,document.querySelector('[data-rwho] [aria-pressed=true]').dataset.k,document.querySelector('[data-rn]').textContent]);if(r[0]!==1||r[1]!=='b'||!/沒有合作標籤/.test(r[2]))throw new Error(r.join())});
  // 遊戲投遞表：擋下序號；送出前先預覽，沒填的寫還沒決定
  await page('遊戲投遞預覽','index.html','#biz',async pg=>{const r=await pg.evaluate(()=>{const f=document.querySelector('#fw5indie'),e=f.elements;e.g.value='測試';e.c.value='a@b.c';e.m.value='AAAAA-BBBBB-CCCCC';f.requestSubmit();const a=!document.querySelector('#fw5pv[open]')&&/序號/.test(f.querySelector('.fmsg').textContent);e.m.value='';e.pp.value='雙人合作';f.requestSubmit();const t=document.querySelector('#fw5pv[open] pre')?.textContent||'';return[a,/遊玩人數：雙人合作/.test(t),/試玩版：還沒決定/.test(t)]});if(r.some(x=>!x))throw new Error(r.join())});
  await page('合作流程說明','index.html','#biz',async pg=>{const r=await pg.evaluate(()=>{const b=document.querySelectorAll('#biz [data-stp]');b[0].click();for(let i=0;i<3;i++)document.querySelector(`.stp-d [data-stg="${i+1}"]`).click();return[b.length,document.querySelector('.stp-d[open] h3').textContent]});if(r.join()!=='4,開台與成效回報')throw new Error(r.join())});
  // 館藏編號、展品互相連結、護照九頁
  await page('館藏編號','index.html','',async pg=>{const J=f=>JSON.parse(require('fs').readFileSync(path.join(ROOT,f),'utf8'));await pg.evaluate(J=>{const o=window.fetch;window.fetch=(u,...a)=>{const k=Object.keys(J).find(k=>String(u).includes(k));return k?Promise.resolve(new Response(JSON.stringify(J[k]))):o(u,...a)}},{'catno.json':J('catno.json'),'works.json':J('works.json')});
    for(const [q,want] of [['FW-VN-0004',1],['FW-VN-9999',0]]){await pg.evaluate(()=>FW.palette.open());await pg.fill('#fwkq',q);await pg.waitForTimeout(1800);const t=await pg.evaluate(()=>document.querySelector('#fwkl').innerText);if(/黑膠/.test(t)!==!!want)throw new Error(q+' 結果不對：'+t.slice(0,60));await pg.keyboard.press('Escape');await pg.waitForTimeout(200)}});
  await page('護照翻頁','index.html','#fans',async pg=>{const r=await pg.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));FWpass();window.FWshop?.('pass');await w(600);const n=()=>document.querySelector('.fw-pgr span').textContent.match(/\d+/g).join('/');document.querySelector('[data-ptab="2"]').click();await w(400);const a=n();FWpgo(1);await w(500);const b=n();document.querySelector('[data-ptab="6"]').click();await w(400);return[a!==b,/共 9 頁/.test(document.querySelector('.fw-pgr span').textContent),!!document.querySelector('.fw-pgr')]});if(r.some(x=>!x))throw new Error(r.join())},devices['iPhone 13']);
  // 護照的展館印章：逛過的蓋章並寫第一次的日期，沒逛過的寫還沒去過
  await page('護照：展館印章','index.html','#museum',async pg=>{const r=await pg.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t));for(const h of ['cards','vinyl','fans']){location.hash=h;await w(500)}FWpass();window.FWshop?.('pass');await w(500);document.querySelector('[data-ptab="8"]').click();await w(400);const L=[...document.querySelectorAll('.pb-s li')],on=L.filter(x=>x.className==='on');return[L.length>10,on.length===2,on.every(x=>/\d{4}\/\d\d\/\d\d/.test(x.textContent)),L.filter(x=>/還沒去過/.test(x.textContent)).length===L.length-2]});if(r.some(x=>!x))throw new Error(r.join())});
  // 限定章通知不能蓋住底部的路線列和點歌清單（12/31 當天會跳通知）
  for(const [n,o] of [['桌機',{}],['iPhone',devices['iPhone 13']]])await page(`通知不蓋住底部的列（${n}）`,'index.html','#museum',async pg=>{const r=await pg.evaluate(async()=>{const w=t=>new Promise(r=>setTimeout(r,t)),hit=s=>{const a=document.querySelector('.lm-t').getBoundingClientRect(),b=document.querySelector(s)?.getBoundingClientRect();return!b||!b.width?s+' 沒出現':Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top)?s+' 被蓋住':''};
    if(!document.querySelector('.lm-t')){const d=document.createElement('div');d.className='lm-t';d.innerHTML='<p><b>測試</b><span>通知</span></p><button class="btn">關閉</button>';document.body.append(d)}
    const e=[];document.querySelector('[data-tr=open]').click();await w(300);document.querySelector('[data-tr=start]').click();await w(300);e.push(hit('#fw-tour'));document.querySelector('[data-tr=bye]').click();location.hash='songs';await w(400);FW.picks.toggle('s1','歌','x');await w(300);e.push(hit('#fw-picks'));return e.filter(Boolean).join('、')});if(r)throw new Error(r)},o);
  // OBS 頁的文字要留在 5% 安全線內（總控台預覽畫的那條線），橫式、直式都量
  for(const [w,h] of [[1920,1080],[1080,1920]])for(const [o,q] of [['roll','?mock=true'],['stage','?mock=true&sample=cup'],['now-playing','?mock=true'],['schedule-ticker','?mock=true'],['card','?kind=kuso&mock=true'],['vote','?mock=true'],['doodle','?mock=true'],['ask','?mock=true']])await page(`OBS 安全線 ${o} ${w}×${h}`,`obs/${o}/index.html`,q,async pg=>{
    const f=()=>{let l=1e9,t=1e9,r=0,b=0;const k=document.createTreeWalker(document.body,4);while(k.nextNode()){const e=k.currentNode.parentElement;if(!k.currentNode.textContent.trim()||/^(SCRIPT|STYLE)$/.test(e.tagName)||e.closest('.fw-tk p')||!e.checkVisibility())continue;const g=document.createRange();g.selectNodeContents(k.currentNode);const q=g.getBoundingClientRect();if(!q.width)continue;l=Math.min(l,q.left);t=Math.min(t,q.top);r=Math.max(r,q.right);b=Math.max(b,q.bottom)}return r?[l/innerWidth,t/innerHeight,1-r/innerWidth,1-b/innerHeight].map(v=>+(v*100).toFixed(1)):null};
    let r=null;for(let i=0;i<16&&!r;i++){await pg.waitForTimeout(500);r=await pg.evaluate(f)}await pg.waitForTimeout(600);r=await pg.evaluate(f);if(!r||r.some(v=>v<5))throw new Error('左上右下離邊緣 %：'+r)},{viewport:{width:w,height:h}});
  // 登機證：分頁放著不關，活動開始 6 小時後表單要自己收起來；計時器還沒跑到就按送出也領不到
  await page('登機證過時','index.html','',async pg=>{const t=require('fs').readFileSync(path.join(ROOT,'index.html'),'utf8').replace('const FAN={','const FAN={"events":[{"at":"2027-01-20 14:00","t":"測試"}],');await pg.route(/index\.html/,r=>r.fulfill({body:t,contentType:'text/html'}));
    await pg.clock.install({time:new Date('2027-01-20T13:00:00+08:00')});await pg.goto(url('index.html','?t=1#fans'));await pg.clock.runFor(3000);const n=()=>pg.evaluate(()=>document.querySelectorAll('.fw-tkf').length);if(await n()!==1)throw new Error('活動前沒有領取表單');
    const r=await pg.evaluate(()=>{const o=Date.now,f=document.querySelector('.fw-tkf');let g=0;const G=FW.give;FW.give=async()=>{g++};f.nick.value='測試';Date.now=()=>o()+8*36e5;f.requestSubmit();Date.now=o;FW.give=G;return[g,/已經結束/.test(document.querySelector('#fw4tk').textContent)]});if(r.join()!=='0,true')throw new Error('過時還領得到：'+r);
    await pg.goto(url('index.html','?t=2#fans'));await pg.clock.runFor(3000);if(await n()!==1)throw new Error('重新打開沒有表單');await pg.clock.fastForward('07:30:00');await pg.clock.runFor(2000);if(await n()||await pg.evaluate(()=>document.querySelector('#fw4tk').checkVisibility()))throw new Error('過了時間表單還在')});
  // 推坑九宮格：長名字分兩行；以前領過的（第 1 版）照舊畫一行
  await page('九宮格長名字','index.html','',async pg=>{const r=await pg.evaluate(async()=>{const P=CanvasRenderingContext2D.prototype,o=P.fillText,N="Assassin's Creed Valhalla Deluxe Edition",i=document.createElement('canvas');i.width=i.height=9;const L=[1,2,3].map(()=>({k:'g',n:N,img:'images/x.webp'})),load=FW.loadImg;FW.loadImg=async()=>i;const out=[];
      for(const v of [1,2]){const T=[];P.fillText=function(t,...a){T.push(String(t));return o.call(this,t,...a)};await FW.redraw('grid',v,{l:L});P.fillText=o;out.push(T.filter(t=>t&&(N.startsWith(t.replace('…',''))||N.endsWith(t))))}FW.loadImg=load;return out});
    if(r[0].length!==3||!r[0][0].endsWith('…')||r[1].length!==6||r[1].slice(0,2).join(' ')!=="Assassin's Creed Valhalla Deluxe Edition")throw new Error(JSON.stringify(r))});
  // 九宮格分享：自己取消不給徽章、不下載；分享選單壞掉先看圖，按了下載才存、才給徽章；同一天做兩張檔名不同
  await page('九宮格分享結果','index.html','#fans',async pg=>{const r=await pg.evaluate(async()=>{const W=ms=>new Promise(r=>setTimeout(r,ms)),mm=matchMedia,out=[],saved=[];window.matchMedia=q=>/coarse/.test(q)?{matches:true}:mm.call(window,q);
      FW.saveBlob=(b,n)=>saved.push(n);navigator.canShare=()=>true;window.FWpack=null;localStorage.setItem('fw-grid-v1',JSON.stringify([1,2,3].map(i=>({k:'g',id:i,n:'測試'+i,img:''}))));FW.gpick.sync();
      const go=async(err,act)=>{navigator.share=async()=>{throw Object.assign(new Error('x'),{name:err})};document.querySelector('#fw4gd [data-gd=make]').click();for(let i=0;i<40&&!document.querySelector('.fw-sv');i++)await W(50);const d=document.querySelector('.fw-sv');if(d&&act!=null)d.querySelector(act?'[data-sv]':'.fw-dx').click();await W(300);out.push([!!d,saved.length,FW.pass.get().b.includes('grid')].join())};
      await go('AbortError');await go('NotAllowedError',0);await go('NotAllowedError',1);const a=FW.fname('x');await W(1100);return out.concat(a!==FW.fname('x'),/^伍輪_推坑九宮格_3格_\d{4}-\d\d-\d\d_\d{6}\.png$/.test(saved[0]),document.querySelectorAll('.fw-sv').length)});
    if(r.join('|')!=='false,0,false|true,0,false|true,1,true|true|true|0')throw new Error(r.join('|'))});
  // 手機橫放看橫式精華：播放視窗要整個在畫面裡
  await page('橫放看精華','index.html','',async pg=>{for(const[w,h]of[[844,390],[1280,800],[390,844]]){await pg.setViewportSize({width:w,height:h});const r=await pg.evaluate(()=>{const d=document.getElementById('cld');d.classList.remove('v');document.getElementById('cldt').textContent='很長很長的精華標題'.repeat(3);d.showModal();const b=d.getBoundingClientRect(),f=document.getElementById('cldf').getBoundingClientRect(),o={in:b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth,sc:d.scrollHeight-d.clientHeight,ra:f.width/f.height};d.close();return o});
    if(!r.in||r.sc>1||Math.abs(r.ra-16/9)>.02)throw new Error(w+'x'+h+' '+JSON.stringify(r))}});
  // 投稿理由貼太長：寫出少了幾個字，再打字就變回剩餘字數
  await page('貼上太長','index.html','#wishform',async pg=>{const r=await pg.evaluate(async()=>{const t=document.querySelector('form[data-form] textarea[name=why]'),n=t.closest('label').querySelector('.wq-n'),D=new DataTransfer(),x='字'.repeat(t.maxLength+7),out=[];D.setData('text/plain',x);t.focus();t.dispatchEvent(new ClipboardEvent('paste',{clipboardData:D}));t.value=x.slice(0,t.maxLength);t.dispatchEvent(new InputEvent('input',{inputType:'insertFromPaste'}));await new Promise(r=>setTimeout(r,30));out.push(n.textContent);t.value='字';t.dispatchEvent(new InputEvent('input',{inputType:'deleteContent'}));out.push(n.textContent,t.maxLength);return out});
    if(r[0]!=='貼上的內容太長，最後 7 字沒有放進來'||r[1]!==`還可以寫 ${r[2]-1} 字`)throw new Error(r.join('|'))});
  // 加到日曆：主台不是珞珞、諾琳時不能連到珞珞台
  await page('加到日曆的頻道','index.html','',async pg=>{const S=[...'lnwcp'].map((w,i)=>({d:i+1,who:w,t:'23:59',g:'測試'+w})),t=require('fs').readFileSync(path.join(ROOT,'index.html'),'utf8').replace(/^const SCH=.*$/m,()=>'const SCH='+JSON.stringify(S)+';').replace(/^const SCHST=.*$/m,'const SCHST={};');await pg.route(/index\.html/,r=>r.fulfill({body:t,contentType:'text/html'}));
    await pg.clock.install({time:new Date('2027-01-11T10:00:00+08:00')});await pg.goto(url('index.html','?t=1#schedule'));await pg.clock.runFor(2000);const r=await pg.evaluate(()=>{const o={};document.querySelectorAll('a.cal').forEach(a=>{const q=new URL(a.href).searchParams;o[q.get('text').slice(-1)]=q.get('location')+' '+q.get('details')});return o});
    if(!/^https:\/\/www\.twitch\.tv\/luoluo1030 /.test(r.l)||!/^https:\/\/www\.twitch\.tv\/noreen_cani /.test(r.n)||!/^直播頻道待確認 [^]*luoluo1030\n[^]*noreen_cani/.test(r.w)||['c','p'].some(k=>!/^直播頻道待確認 /.test(r[k])||/twitch\.tv/.test(r[k])))throw new Error(JSON.stringify(r))});
  // OBS 資訊卡（R10-24）：每種單獨打開都要有內容；沒資料就是空的
  for(const [k,x,w] of [['hours','&g=550','Left 4 Dead 2'],['kuso','&mock=true','糞作指數'],['cast','&who=l,c&guest=小明','小明'],['count','&t=跨年&to=2099-01-01T00:00','跨年'],['goal','&i=甲|乙','完成 0／2'],['goal','','']])await page('OBS 資訊卡 '+k+(x?'':' 空'),'obs/card/index.html?kind='+k+x,'',async pg=>{await pg.waitForSelector('#fwobs',{state:'attached'});const t=await pg.evaluate(()=>document.querySelector('#fwobs').textContent);if(w?!t.includes(w):t)throw new Error('內容不對：'+t)});
  for(const o of ['ask','bingo','control','counter','doodle','now-playing','roll','schedule-ticker','vote'])await page('OBS '+o,`obs/${o}/index.html`);
  await page('提問箱直播視窗','admin/ask/index.html');
  await page('後台（mock，逐一點分頁）','admin/index.html','?mock=true',async pg=>{
    await pg.evaluate(()=>document.getElementById('ghLogin')?.remove());
    const tabs=await pg.$$eval('nav button[data-p]',b=>b.filter(x=>!x.hidden).map(x=>x.dataset.p));
    if(tabs.length<10)throw new Error('後台分頁太少：'+tabs.length);
    for(const t of tabs){await pg.evaluate(t=>document.querySelector(`nav button[data-p="${t}"]`).click(),t);await pg.waitForTimeout(120)}
    console.log('    點過 '+tabs.length+' 個分頁')},{viewport:{width:1300,height:900}});
  // 許願池／點歌標成完成：選單出現、名稱一樣的先帶入，還沒完成時不出現
  await page('後台投稿對應','admin/index.html','?mock=true',async pg=>{const r=await pg.evaluate(async()=>{document.getElementById('ghLogin')?.remove();const o=[];
      for(const [k,n,v,done] of [['req','t','小幸運','已唱'],['wish','n','','已受苦']]){document.querySelector(`[data-new=${k}]`).click();const f=document.querySelector(`#${k}Edit form`),E=f.elements,l=E.lk.closest('label');
        E[n].value=v||E.lk.options[1].text.replace('（還沒公開）','');const want=v?'song_mock_xiaoxingyun|':E.lk.options[1].value;o.push(l.hidden);E.st.value=done;E.st.dispatchEvent(new Event('change'));o.push(l.hidden,!!want&&E.lk.value.startsWith(want),E.lk.options.length>1)}return o});
    if(r.join()!=='true,false,true,true,true,false,true,true')throw new Error('後台投稿對應不對：'+r.join())});
  // 下播小幫手的連結：打開就是填好的新增畫面，不會自己存檔
  for(const[n,q,f]of[['精華','new=hl&url=https%3A%2F%2Fclips.twitch.tv%2FAbc&title=%E6%B4%97%E5%88%B0%E5%B4%A9%E6%BD%B0&who=l',()=>{const e=document.querySelector('#hlEdit form')?.elements;return e&&e.url.value==='https://clips.twitch.tv/Abc'&&e.title.value==='洗到崩潰'&&e.pub.checked}],
    ['歌單','new=song&d=2026-12-23&who=l',()=>{const e=document.querySelector('#sgForm')?.elements;return e&&e.who.value==='l'&&document.querySelector('#sgPerf [data-f=d]')?.value==='2026-12-23'}],
    ['評論','new=rv&g=Portal%202',()=>/Portal 2/.test(document.querySelector('#rvForm h3')?.textContent||'')],
    ['擋掉怪連結','new=hl&url=javascript%3Aalert(1)&title=%3Cimg%20src%3Dx%3E',()=>{const e=document.querySelector('#hlEdit form')?.elements;return e&&e.url.value===''&&e.title.value==='<img src=x>'&&!document.querySelector('#hlEdit img')}]])
    await page('下播連結：'+n,'admin/index.html','?mock=true&'+q,async pg=>{await pg.evaluate(()=>document.getElementById('ghLogin')?.remove());await pg.waitForFunction(f,null,{timeout:8000}).catch(async()=>{throw new Error('新增畫面沒有填好')});
      if(/new=/.test(pg.url()))throw new Error('網址沒有清掉')},devices['iPhone 13']);
  // 後台週表：7 天排在休假設定前面，手機不能左右捲
  for(const[n,o]of[['桌機',{viewport:{width:1300,height:900}}],['手機',devices['iPhone 13']]])await page(`後台週表（${n}）`,'admin/index.html','?mock=true',async pg=>{
    const r=await pg.evaluate(async()=>{document.getElementById('ghLogin')?.remove();document.querySelector('nav button[data-p=sch]').click();await new Promise(r=>setTimeout(r,400));document.querySelector('#wk [data-add]').click();await new Promise(r=>setTimeout(r,200));
      const y=i=>document.getElementById(i).getBoundingClientRect().top,c=document.querySelector('#fwRc [name=on]');document.getElementById('fwRcD').open=true;return{ord:y('wk')<y('fwRcD'),w:document.documentElement.scrollWidth-innerWidth,cb:c.offsetWidth}});
    if(!r.ord||r.w>0||r.cb>30)throw new Error(JSON.stringify(r))},o);
  await page('後台手機選單','admin/index.html','?mock=true',async pg=>{await pg.evaluate(()=>document.getElementById('ghLogin')?.remove());
    await pg.click('.fw-mb');await pg.click('nav .grp[data-g=game] .gt');await pg.click('nav button[data-p=gp]')},devices['iPhone 13']);
  // HUD：換成假資料庫（不用登入），按一次「唱了」
  const fake=()=>{const store=new Map([['req/r1',{t:'測試歌',a:'測試',st:'收到了',v:1}],['deals/d1',{title:'測試工商',st:'進行中'}],['keys/k1',{game:'測試',code:'AAAA'}]]);
    const doc=p=>({set:async v=>{store.set(p,v)},update:async v=>{store.set(p,{...(store.get(p)||{}),...v})},get:async()=>({exists:store.has(p),data:()=>store.get(p)})});
    const db={_store:store,doc,collection:()=>({onSnapshot:()=>{}})};
    let F;Object.defineProperty(window,'FW',{configurable:true,get:()=>F,set:v=>{F=v;let u=v.use;Object.defineProperty(v,'use',{configurable:true,
      get:()=>async n=>n==='db'?db:n==='user'?{me:async()=>({id:'u1',name:'測試'})}:u.call(v,n),set:x=>{u=x}})}})};
  {const c=await br.newContext({viewport:{width:1300,height:900}});await c.addInitScript(fake);const pg=await c.newPage();const errs=[];
    pg.on('pageerror',e=>{if(!IGNORE.some(r=>r.test(e.message)))errs.push(e.message)});await pg.route(/^(https?|wss?):\/\//,r=>r.abort());
    try{await pg.goto(url('admin/hud/index.html'));await pg.waitForTimeout(1500);await pg.click('#req [data-sang]');await pg.waitForTimeout(500)}catch(e){errs.push('測試本身失敗：'+e.message)}
    checked++;if(errs.length){bad.push(['HUD',errs]);console.log('❌ HUD');errs.forEach(e=>console.log('   ',e))}else console.log('✅ HUD（按了一次「唱了」）');await c.close()}
  await br.close();
  console.log(`\n${checked} 個頁面，${bad.length} 個有錯誤`);process.exit(bad.length?1:0)})();
