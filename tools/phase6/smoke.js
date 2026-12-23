/* 冒煙測試：每個 PR 自動打開前台、後台（mock 假資料）、HUD（假資料庫）、OBS 頁，逐一點後台分頁，
   出現任何 JavaScript 錯誤（pageerror）就失敗。外部網路一律擋掉，結果只看本 repo 的檔案；只有導覽列寬度那幾項會載入 Google 字型（沒有真的字型量不準）。
   用法：node tools/phase6/smoke.js [只跑名稱含這個字的項目]（需要 playwright；CI 會自動安裝） */
const {chromium,devices}=require('playwright');
const path=require('path');const ROOT=path.resolve(__dirname,'..','..');
const url=(p,q='')=>'file://'+path.join(ROOT,p)+q;
const IGNORE=[/Failed to fetch/i,/NetworkError/i,/Load failed/i,/ERR_FAILED/i,/net::/i,/AbortError/i];
(async()=>{
  const px=process.env.HTTPS_PROXY;const br=await chromium.launch(px?{proxy:{server:px}}:{});const bad=[];let checked=0;
  async function page(name,p,q,fn,ctxOpt={}){
    if(process.argv[2]&&!name.includes(process.argv[2]))return;
    const {fonts,...co}=ctxOpt;const c=await br.newContext({...co,...(fonts&&px?{ignoreHTTPSErrors:true}:{})});const pg=await c.newPage();const errs=[];
    pg.on('pageerror',e=>{if(!IGNORE.some(r=>r.test(e.message)))errs.push(e.message)});
    pg.on('dialog',d=>d.dismiss().catch(()=>{}));
    await pg.route(/^(https?|wss?):\/\//,r=>ctxOpt.fonts&&/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(r.request().url())?r.continue():r.abort());
    try{await pg.goto(url(p,q),{waitUntil:'load'});await pg.waitForTimeout(1500);if(fn)await fn(pg)}catch(e){errs.push('測試本身失敗：'+e.message)}
    await pg.waitForTimeout(300);checked++;
    if(errs.length){bad.push([name,errs]);console.log('❌',name);errs.slice(0,5).forEach(e=>console.log('   ',e))}else console.log('✅',name);
    await c.close()}
  const scrollAll=async pg=>{await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){scrollTo(0,y);await new Promise(r=>setTimeout(r,40))}})};
  for(const [n,o] of [['桌機',{viewport:{width:1400,height:900}}],['iPhone',devices['iPhone 13']]]){
    await page(`前台（${n}）`,'index.html','',async pg=>{await scrollAll(pg);
      await pg.evaluate(()=>{document.querySelectorAll('.ddm5 > button, nav button[aria-haspopup], .fw-langdd button').forEach(b=>{try{b.click();b.click()}catch(e){}})})},o);
    await page(`前台英文（${n}）`,'index.html','?lang=en',scrollAll,o);
  }
  // 深色模式：每一頁的字和背景對比：一般字 4.5、大字（24px 以上，或 18.66px 以上的粗體）3 以上（只算底色是純色的字；2026-12-22 離線標籤、時光標本室篩選曾經是黑底黑字）
  await page('深色模式文字對比','index.html','',async pg=>{const bad=[];
    for(const h of await pg.evaluate(()=>FWG.PG)){await pg.evaluate(h=>{location.hash='#'+h},h);await pg.waitForTimeout(250);
      bad.push(...(await pg.evaluate(()=>{const cv=document.createElement('canvas').getContext('2d',{willReadFrequently:true});
        const px=c=>{cv.clearRect(0,0,1,1);cv.fillStyle=c;cv.fillRect(0,0,1,1);return [...cv.getImageData(0,0,1,1).data]};
        const lum=c=>{const f=c.slice(0,3).map(v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4});return .2126*f[0]+.7152*f[1]+.0722*f[2]};
        const out=new Set();document.querySelectorAll('.page.on *,.page-home.on *').forEach(e=>{
          if(!e.offsetWidth||e.closest('dialog,[hidden]')||![...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim()))return;
          let n=e,bg=null;while(n&&!bg){const s=getComputedStyle(n);if(s.backgroundImage!=='none')return;const c=px(s.backgroundColor);if(c[3]>250)bg=c;else if(c[3]>5)return;n=n.parentElement}
          if(!bg)return;const a=lum(px(getComputedStyle(e).color)),b=lum(bg),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
          const S=getComputedStyle(e),z=parseFloat(S.fontSize),need=z>=24||(z>=18.66&&+S.fontWeight>=700)?3:4.5;if(r<need-.005)out.add(`${e.tagName.toLowerCase()}.${e.className}「${e.textContent.trim().slice(0,12)}」對比 ${r.toFixed(1)}`)});return [...out]})).map(x=>`#${h} ${x}`))}
    if(bad.length)throw new Error('深色模式看不清楚的字：\n      '+bad.slice(0,40).join('\n      '))},{viewport:{width:1300,height:900},colorScheme:'dark'});
  // 導覽列在小手機要維持一行，不能蓋住標題；歌回小唱片不能蓋到歌名
  // 一定要用真的網路字型量：2026-12-23 發現沒載入字型時 375px 永遠是一行，實際手機卻折成兩行
  const nav=async pg=>{const f=()=>pg.evaluate(async()=>{const e=[document.querySelector('.nav .logo'),document.querySelector('.nav .navt')];
      const ok=await Promise.all(e.map(async x=>{const c=getComputedStyle(x);return(await document.fonts.load(`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`,x.textContent.trim()||'伍輪')).length>0}));await document.fonts.ready;return ok.some(Boolean)});
    let ok=false;for(let i=0;i<3&&!ok;i++){ok=await f().catch(()=>false);if(!ok){await pg.reload({waitUntil:'load'});await pg.waitForTimeout(1500)}}
    if(!ok)throw new Error('Google 字型載入失敗，量不準。重跑一次這個檢查就好');
    const h=await pg.evaluate(()=>document.querySelector('header.nav').offsetHeight);if(h>72)throw new Error('導覽列高 '+h+'px，折成兩行了')};
  for(const w of [320,360,375,389,390,414])for(const q of ['','?lang=en'])await page(`導覽列一行（${w}px${q?'，英文':''}）`,'index.html',q,nav,{viewport:{width:w,height:780},fonts:true});
  await page('歌回唱片大小','index.html','',async pg=>{const w=await pg.evaluate(()=>{location.hash='#songs';return new Promise(r=>setTimeout(()=>r(document.querySelector('.sgd')?.offsetWidth||0),500))});if(w>80)throw new Error('唱片寬 '+w+'px，會蓋住歌名')});
  await page('英文媒體頁','en/index.html','',scrollAll);
  await page('博物館','museum/index.html','',scrollAll);
  for(const o of ['ask','bingo','control','counter','doodle','now-playing','roll','schedule-ticker','vote'])await page('OBS '+o,`obs/${o}/index.html`);
  await page('提問箱直播視窗','admin/ask/index.html');
  await page('後台（mock，逐一點分頁）','admin/index.html','?mock=true',async pg=>{
    await pg.evaluate(()=>document.getElementById('ghLogin')?.remove());
    const tabs=await pg.$$eval('nav button[data-p]',b=>b.filter(x=>!x.hidden).map(x=>x.dataset.p));
    if(tabs.length<10)throw new Error('後台分頁太少：'+tabs.length);
    for(const t of tabs){await pg.evaluate(t=>document.querySelector(`nav button[data-p="${t}"]`).click(),t);await pg.waitForTimeout(120)}
    console.log('    點過 '+tabs.length+' 個分頁')},{viewport:{width:1300,height:900}});
  await page('後台手機選單','admin/index.html','?mock=true',async pg=>{await pg.evaluate(()=>document.getElementById('ghLogin')?.remove());
    await pg.click('.fw-mb');await pg.click('nav .grp[data-g=game] .gt');await pg.click('nav button[data-p=rv]')},devices['iPhone 13']);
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
