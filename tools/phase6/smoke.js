/* 冒煙測試：每個 PR 自動打開前台、後台（mock 假資料）、HUD（假資料庫）、OBS 頁，逐一點後台分頁，
   出現任何 JavaScript 錯誤（pageerror）就失敗。外部網路一律擋掉，結果只看本 repo 的檔案。
   用法：node tools/phase6/smoke.js（需要 playwright；CI 會自動安裝） */
const {chromium,devices}=require('playwright');
const path=require('path');const ROOT=path.resolve(__dirname,'..','..');
const url=(p,q='')=>'file://'+path.join(ROOT,p)+q;
const IGNORE=[/Failed to fetch/i,/NetworkError/i,/Load failed/i,/ERR_FAILED/i,/net::/i,/AbortError/i];
(async()=>{
  const br=await chromium.launch();const bad=[];let checked=0;
  async function page(name,p,q,fn,ctxOpt={}){
    const c=await br.newContext(ctxOpt);const pg=await c.newPage();const errs=[];
    pg.on('pageerror',e=>{if(!IGNORE.some(r=>r.test(e.message)))errs.push(e.message)});
    pg.on('dialog',d=>d.dismiss().catch(()=>{}));
    await pg.route(/^(https?|wss?):\/\//,r=>r.abort());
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
