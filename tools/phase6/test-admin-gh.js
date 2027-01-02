// 後台（GitHub 版）登入、存檔、發布、停用、CSP 的測試：用模擬的 api.github.com，不會碰到真的資料。
// 用法：node tools/phase6/test-admin-gh.js（需要 playwright）
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');const{chromium}=require('playwright');
const ROOT=path.join(__dirname,'../..');const MIME={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/json','.png':'image/png','.webp':'image/webp'};
const sha=t=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(t)+'\0'+t).digest('hex');
let fails=0;const ok=(c,n)=>{console.log((c?'✅ ':'❌ ')+n);if(!c)fails++};const wait=ms=>new Promise(r=>setTimeout(r,ms));
function repo(login,people,more={},push=true){ // 最小的假 GitHub
  const S={files:{'data/people.json':JSON.stringify(people),'data/cfg.json':JSON.stringify({members:{list:[{k:'l',name:'珞珞'},{k:'n',name:'諾琳'}]}}),'data/songs.json':'{}',...more},n:1,log:[],puts:0,trees:{}};
  const head=()=>'c'+S.n;
  S.handle=async route=>{const q=route.request(),u=new URL(q.url()),p=u.pathname.replace('/repos/luoluo1030/fifth_wheel_data',''),m=q.method();
    const H={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','access-control-expose-headers':'ETag'};
    const j=(d,s=200)=>route.fulfill({status:s,headers:{...H,'content-type':'application/json'},body:typeof d==='string'?d:JSON.stringify(d)});
    if(m==='OPTIONS')return route.fulfill({status:204,headers:H});
    const b=q.postData()?JSON.parse(q.postData()):null;
    if(p==='/user')return j({login,name:login,avatar_url:''});
    if(p==='')return j({private:true,permissions:{push}});
    if(p.startsWith('/commits/'))return j({sha:head(),commit:{tree:{sha:'t'}}});
    if(p==='/commits')return j([]);
    if(p==='/git/ref/heads/main'){if(S.before){const f=S.before;S.before=null;f()}return j({object:{sha:head()}})}  // S.before：存檔途中別人先存了
    if(p.startsWith('/git/commits/'))return j({tree:{sha:'t'}});
    if(p==='/git/trees'&&m==='POST'){if(S.down)return j({message:'boom'},500);S.next=b.tree;return j({sha:'t'})}
    if(p.startsWith('/git/trees/'))return j({tree:Object.entries(S.files).map(([path,t])=>({type:'blob',path,sha:sha(t)}))});
    if(p.startsWith('/git/blobs/')){const f=Object.values(S.files).find(t=>sha(t)===p.slice(11));return j(f)}
    if(p==='/git/commits'){S.msg=b.message;return j({sha:'x'})}
    if(p==='/git/refs/heads/main'){S.next.forEach(f=>S.files[f.path]=f.content);S.n++;S.log.push(S.msg);S.next=null;return route.fulfill({status:200,headers:H,contentType:'application/json',body:JSON.stringify({object:{sha:head()}})})}
    if(p==='/contents/publish.json'){const cur=S.files['publish.json'];
      if(m==='GET')return cur?j({sha:sha(cur),content:Buffer.from(cur).toString('base64')}):j({message:'Not Found'},404);
      if((cur&&b.sha!==sha(cur))||(!cur&&b.sha))return j({message:'sha 不對'},409);
      S.files['publish.json']=Buffer.from(b.content,'base64').toString();S.n++;S.puts++;S.pubMsg=b.message;return j({content:{sha:sha(S.files['publish.json'])}})}
    return j({message:'Not Found '+p},404)};
  return S}
(async()=>{
  const srv=http.createServer((q,r)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.endsWith('/'))f+='index.html';fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});r.end(d)})}).listen(0);
  const base='http://localhost:'+srv.address().port+'/';const br=await chromium.launch();
  const open=async(login,people,file='admin/index.html',more,push)=>{const S=repo(login,people,more,push);const cx=await br.newContext({serviceWorkers:'block'});const pg=await cx.newPage();pg.csp=[];pg.errs=[];
    pg.on('console',m=>{if(/Content Security Policy/i.test(m.text()))pg.csp.push(m.text())});pg.on('pageerror',e=>pg.errs.push(e.message));
    await cx.route(u=>!u.href.startsWith(base),r=>r.request().url().startsWith('https://api.github.com/')?S.handle(r):r.abort());
    await cx.addInitScript(()=>{if(!/^http/.test(location.href))return;if(!sessionStorage.t0){sessionStorage.t0=1;localStorage.setItem('fw-gh-token','github_pat_TESTTESTTEST')}
      let v;Object.defineProperty(window,'FW',{get:()=>v,set:x=>{v=x;if(x)x._pubIdle=2500},configurable:true})});
    await pg.goto(base+file);await wait(2500);return{S,pg,cx}};
  const me=l=>'gh_'+l,on={k:'l',at:1,active:true};

  let{S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on,[me('friend')]:{k:'n',at:1,active:true}});
  ok(await pg.evaluate(()=>document.getElementById('gate').hidden),'站長可以登入');
  const set=(p,d)=>pg.evaluate(([p,d])=>FW.gh.db.doc(p).set(d),[p,d]);
  const n0=S.puts;
  await set('songs/a',{t:'A'});await wait(700);await set('songs/b',{t:'B'});await wait(700);await set('songs/c',{t:'C'});
  ok(S.log.length>=3&&S.log.every(m=>m.includes('[skip ci]')),'每次存檔都有寫進資料 repo，而且不直接觸發匯出');
  ok(S.puts===n0,'停手前還沒發布');ok(/停手約/.test(await pg.textContent('#fwPub')),'畫面說明停手後才更新網站');
  await wait(3500);ok(S.puts===n0+1,'連續 3 次存檔只發布 1 次（實際 '+(S.puts-n0)+'）');ok(!/skip ci/.test(S.pubMsg||'skip ci'),'發布的 commit 會觸發匯出');
  await set('mailState/x',{status:'已完成'});await wait(3500);ok(S.puts===n0+1,'只改信件這類私人資料，不觸發匯出');
  await set('songs/d',{t:'D'});await pg.click('[data-pubnow]');await wait(800);ok(S.puts===n0+2,'按「立即更新」馬上發布');
  // 真的關分頁時模擬的網路攔不到最後一個請求，所以直接發 pagehide 事件
  await set('songs/e',{t:'E'});await pg.evaluate(()=>dispatchEvent(new Event('pagehide')));await wait(600);ok(S.puts===n0+3,'關掉分頁時會送出發布');await pg.goto('about:blank');
  await pg.goto(base+'admin/index.html');await wait(4500);ok(S.puts===n0+3,'重新打開不會重複發布');
  await pg.evaluate(()=>localStorage.setItem('fw-gh-due',String(Date.now())));await pg.route('**/contents/publish.json',r=>r.request().method()==='PUT'?r.abort():r.fallback());await pg.goto('about:blank');await pg.unroute('**/contents/publish.json');
  await pg.goto(base+'admin/index.html');await wait(5500);ok(S.puts===n0+4,'上次沒送成的，重新打開會補送');
  ok(!pg.csp.length,'正常使用不會被 CSP 擋到 '+pg.csp.slice(0,2).join(' | '));
  const leak=await pg.evaluate(async()=>{const o=[];for(const f of[()=>fetch('https://evil.example/x'),()=>new Promise((r,j)=>{const i=new Image();i.onload=r;i.onerror=j;i.src='https://evil.example/i.png'})])try{await f();o.push('通')}catch(e){o.push('擋')}return o.join()});
  ok(leak==='擋,擋'&&pg.csp.length>=2,'連到不在名單上的網站會被擋下');
  await pg.evaluate(()=>document.querySelector('[data-p=ppl]')?.click());ok(await pg.locator('#pplAdmin a[href$="/settings/access"]').count()===1,'身分管理有 GitHub 協作者設定的連結');
  ok(!pg.errs.length,'沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close();

  for(const f of['admin/index.html','admin/hud/index.html']){
    ({S,pg,cx}=await open('friend',{[me('friend')]:{k:'n',at:1,active:false}},f));
    const st=await pg.evaluate(()=>({t:document.body.innerText,tok:localStorage.getItem('fw-gh-token'),c:localStorage.getItem('fw-gh-cache-v1'),n:FW.gh.store.size}));
    ok(/權限已停用/.test(st.t)&&!st.tok&&!st.c&&!st.n,f+'：停用的成員被擋下，登入和資料都清掉');await cx.close()}
  ({S,pg,cx}=await open('friend',{[me('friend')]:{k:'n',at:1,active:true}}));
  ok(await pg.evaluate(()=>document.getElementById('gate').hidden),'沒停用的成員照常使用');
  S.files['data/people.json']=JSON.stringify({[me('friend')]:{k:'n',at:1,active:false}});S.n++;await pg.evaluate(()=>FW.gh.db.pull(true));await wait(300);
  ok(/權限已停用/.test(await pg.evaluate(()=>document.body.innerText)),'使用到一半被停用，也會被擋下');await cx.close();
  ({S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:{...on,active:false}}));ok(await pg.evaluate(()=>document.getElementById('gate').hidden),'站長不會把自己鎖在外面');await cx.close();
  // 沒有寫入權限的帳號（例如只被加成讀者）：進不了後台，也沒有寫入任何東西
  ({S,pg,cx}=await open('reader',{[me('luoluo1030')]:on},'admin/index.html',{},false));
  ok(await pg.locator('#ghLogin').isVisible()&&/只能讀不能寫/.test(await pg.textContent('#ghLogin'))&&await pg.evaluate(()=>FW.gh.store?!FW.gh.store.size:true)&&!S.log.length&&!S.puts,'沒有寫入權限的 GitHub 帳號進不了後台');await cx.close();
  // 🃏 卡牌：150 張分批顯示、搜尋、篩選
  const C={};for(let i=1;i<=150;i++)C['cd'+i]={id:'cd'+i,n:i===7?'ピカチュウ ex':'測試卡 '+i,no:String(i).padStart(3,'0')+'/150',set:i%2?'甲彈':'乙彈',rar:i===7?'SAR':'R',kind:i>140?'pack':'raw',f:i===9?'':'x'+i,order:i,pub:true};
  ({S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on},'admin/index.html',{'data/cards.json':JSON.stringify(C)}));
  await pg.evaluate(()=>document.querySelector('nav [data-p=card]').click());
  const n=()=>pg.locator('#cdList [data-cd]').count(),find=async(q,k='',m='')=>{await pg.fill('#cdQ',q);await pg.selectOption('#cdKd',k);await pg.selectOption('#cdMs',m);await wait(350);return pg.$$eval('#cdList [data-cd]',b=>b.map(x=>x.dataset.cd))};
  ok(await n()===60&&/還有 90 張/.test(await pg.textContent('[data-cdmore]')),'卡牌一次只畫 60 張');
  await pg.click('[data-cdmore]');await pg.click('[data-cdmore]');ok(await n()===150&&!await pg.locator('[data-cdmore]').count(),'按「再顯示」可以看到全部');
  ok((await find('ピカチュウ sar')).join()==='cd7','卡牌搜尋：多個字都要符合，大小寫不分');ok((await find('００７/150')).join()==='cd7','卡牌搜尋：全形數字也找得到');
  ok((await find('','pack')).length===10&&(await find('','','f')).join()==='cd9','卡牌篩選：類型、沒有正面照');ok(/找不到/.test((await find('不存在'),await pg.textContent('#cdList'))),'卡牌搜尋：沒有結果會說明');
  await find('ピカチュウ');await pg.click('#cdList [data-cd=cd7]');await pg.fill('#cdF [name=info]','繪師測試');await pg.click('#cdF button[type=submit]');await wait(900);
  ok(JSON.parse(S.files['data/cards.json']).cd7.info==='繪師測試'&&await n()===1&&await pg.inputValue('#cdQ')==='ピカチュウ','搜尋後可以直接編輯，存檔後搜尋條件還在');
  await pg.evaluate(()=>{document.querySelector('nav [data-p=mus]').click();FW.muStat.draw({'2026-12-22':{open:10,play:4,mob:1,min:30,'room:lab':3}})});ok(/7\.5/.test(await pg.textContent('#muStB'))&&/實驗室/.test(await pg.textContent('#muStB')),'博物館統計畫得出來');
  ok(!pg.errs.length,'卡牌和統計沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close();
  // 🧪 基因彩蛋：新增、擋下一樣的元素、從空缺清單帶入組合
  const E={};JSON.parse(fs.readFileSync(path.join(ROOT,'gene/egg.json'),'utf8')).forEach((e,i)=>{E['ge'+i]={id:'ge'+i,who:'',order:i+1,pub:true,...e}});
  ({S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on},'admin/index.html',{'data/gene.json':JSON.stringify(E)}));
  await pg.evaluate(()=>document.querySelector('nav [data-p=gn]').click());const gn=()=>pg.locator('#gnList [data-gn]').count(),n1=await gn();ok(n1===Object.keys(E).length,'基因彩蛋列表');
  await pg.click('#gnGap summary');await pg.click('#gnGap [data-gnew="game+card"]');ok(await pg.inputValue('#gnF [name=a]')==='game'&&await pg.inputValue('#gnF [name=b]')==='card','點空缺的組合會帶入兩個元素');
  if(process.env.SHOT)await pg.screenshot({path:process.env.SHOT,fullPage:true});
  await pg.fill('#gnF [name=t]','測試彩蛋');await pg.fill('#gnF [name=x]','測試內容');await pg.selectOption('#gnF [name=b]','game');await pg.click('#gnF [type=submit]');ok(/不一樣/.test(await pg.textContent('#gnMsg'))&&await gn()===n1,'兩個元素一樣會擋下');
  await pg.selectOption('#gnF [name=a]','pet');await pg.click('#gnF [type=submit]');await wait(900);
  const ng=Object.values(JSON.parse(S.files['data/gene.json'])).find(x=>x.t==='測試彩蛋');ok(ng&&ng.a==='game'&&ng.b==='pet'&&ng.pub===true&&await gn()===n1+1,'新增彩蛋會存檔，元素照固定順序');
  ok(!pg.errs.length,'基因彩蛋沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close();
  // 🪪 館員證：兩個人固定、擋下不是 https 的連結、存檔欄位齊全
  ({S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on},'admin/index.html',{'data/crew.json':JSON.stringify({l:{id:'l',n:'珞珞',r:'館長',hpv:0,pub:true}})}));
  await pg.evaluate(()=>document.querySelector('nav [data-p=cw]').click());ok(await pg.locator('#cwList [data-cw]').count()===2,'館員證固定兩張');
  await pg.click('#cwList [data-cw=l]');if(process.env.SHOTCW)await pg.screenshot({path:process.env.SHOTCW,fullPage:true});
  ok(await pg.inputValue('#cwF [name=hpv]')==='0','HP 0 不會變成空白');
  await pg.fill('#cwF [name=job]','測試職業');await pg.fill('#cwF [name=tw]','http://x');await pg.click('#cwF [type=submit]');ok(/https/.test(await pg.textContent('#cwMsg')),'不是 https 的連結會擋下');
  await pg.fill('#cwF [name=tw]','https://example.com/');await pg.fill('#cwF [name=mpv]','250');await pg.click('#cwF [type=submit]');for(let i=0;i<40&&JSON.parse(S.files['data/crew.json']).l.job!=='測試職業';i++)await wait(200);   // CI 慢的時候 0.9 秒還沒存完，改成等到存好（最多 8 秒）
  const cw=JSON.parse(S.files['data/crew.json']).l;ok(cw.job==='測試職業'&&cw.r==='館長'&&cw.hpv===0&&cw.mpv===100&&cw.pub===true&&cw.id==='l','館員證會存檔');
  ok(!pg.errs.length,'館員證沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close();
  // 2026-12-25 健檢：存檔可靠度、照片上傳、卡牌工具
  {const P='data/cards.json',J=JSON.stringify,png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==','base64');
  const card=(id,x={})=>({id,n:id,no:'',set:'S',lang:'日文',kind:'raw',holo:'none',rar:'',who:'',qty:1,f:'',b:'',x:'',pub:true,order:0,info:'',story:'',...x});
  const go=async files=>{const o=await open('luoluo1030',{[me('luoluo1030')]:on},'admin/index.html',Object.fromEntries(Object.entries(files).map(([k,v])=>[k,J(v)])));await o.pg.evaluate(()=>{document.querySelector('nav [data-p=card]').click();
      let i=0;const u=FW.use;FW.use=async n=>n==='assets'?{upload:()=>window.__hold?new Promise(r=>window.__done=()=>r({id:'photoOfA'})):Promise.resolve({id:'up'+(++i)})}:u(n);FW.cropShrink=async f=>f});
    o.all=()=>JSON.parse(o.S.files[P]);o.edit=f=>{const c=o.all();f(c);o.S.files[P]=J(c);o.S.n++};o.pull=async()=>{await o.pg.evaluate(()=>FW.gh.db.pull(true));await wait(200)};return o};
  let o;
  for(const kind of ['del','set']){o=await go({[P]:{A:card('A'),B:card('B')}});o.S.down=1;
    const r=await o.pg.evaluate(async k=>{try{await (k==='del'?FW.gh.db.doc('cards/A').delete():FW.gh.db.doc('cards/A').update({n:'壞改'}));return ''}catch(e){return e.message||'x'}},kind);
    const mem=await o.pg.evaluate(()=>FW.gh.store.get('cards/A')?.n);o.S.down=0;await o.pg.evaluate(()=>FW.gh.db.doc('cards/B').update({qty:2}));await wait(300);
    ok(r&&mem==='A'&&o.all().A?.n==='A'&&o.all().B.qty===2,`${kind==='del'?'刪除':'修改'}存檔失敗會還原，不會跟著下一筆存檔送出去`);await o.cx.close()}
  o=await go({[P]:{A:card('A')}});o.S.before=()=>o.edit(c=>{c.A.f='newphoto'});await o.pg.evaluate(()=>FW.gh.db.doc('cards/A').update({qty:2}));await wait(300);
  ok(o.all().A.qty===2&&o.all().A.f==='newphoto','存檔途中別人改了別的欄位，兩邊的修改都留著');
  const form=async(mine,theirs)=>{o.edit(c=>{c.A=card('A')});await o.pull();await o.pg.click('#cdList [data-cd=A]');o.edit(theirs);await o.pull();for(const[k,v]of Object.entries(mine))await o.pg.fill(`#cdF [name=${k}]`,v);await o.pg.click('#cdF button[type=submit]');await wait(900)};
  await form({qty:'3'},c=>{c.A.f='newphoto'});ok(o.all().A.qty===3&&o.all().A.f==='newphoto'&&!await o.pg.locator('[data-clash]').count(),'表單開著時別人換了照片，存檔不會蓋掉照片，也不用問');
  for(const[w,n]of[['theirs','對方'],['mine','我的']]){await form({n:'我的'},c=>{c.A.n='對方'});const ask=await o.pg.locator(`[data-clash=${w}]`).count();if(ask)await o.pg.click(`[data-clash=${w}]`);await wait(900);ok(ask===1&&o.all().A.n===n,`改到同一格會先問，選「${n}」就存「${n}」那份`)}
  await o.cx.close();
  o=await go({[P]:{A:card('A'),B:card('B')}});await o.pg.evaluate(()=>{window.__hold=1});await o.pg.click('#cdList [data-cd=A]');await o.pg.setInputFiles('#cdF [data-cdimg=f]',{name:'a.png',mimeType:'image/png',buffer:png});await wait(300);
  await o.pg.click('#cdF button[type=submit]');await wait(500);const early=o.S.log.length;await o.pg.click('#cdList [data-cd=B]');await o.pg.evaluate(()=>window.__done());await wait(300);
  ok(!early&&await o.pg.evaluate(()=>{const f=document.querySelector('#cdF');return f.dataset.id==='B'&&!f.querySelector('[name=f]').value}),'照片上傳中不能存檔；切到別張卡時，晚到的照片不會填進別張卡');await o.cx.close();
  const L='cd_pokemon_jp_expansion_sheet_green_no_080';
  o=await go({[P]:{A:card('A',{n:'同卡',f:'pa'}),B:card('B',{n:'同卡',qty:2}),C:card('C',{n:'同卡',rar:'SR'}),[L]:card(L,{n:'呆殼獸'})},'data/binders.json':{K:{id:'K',n:'冊',pub:true,pk:9,pg:2,sl:{'1-0':'B'}}}});
  const txt=await o.pg.evaluate(()=>cdExportText('csv',false));await o.pg.click('[data-cdtool=imp]');await o.pg.fill('#cdImpT',txt);await o.pg.click('#cdImpGo0');ok(!await o.pg.locator('#cdImpP .cdb-err').count()&&await o.pg.locator('#cdImpP .cdb-upd').count()===4,'匯出再匯入：長識別碼的卡也認得');
  for(const[v,pub]of[['0',false],['1',true]]){await o.pg.fill('#cdImpT','卡名,卡號\n新卡'+v+',00'+v);await o.pg.click('#cdImpGo0');if(v==='1')await o.pg.click('[data-cdpub="1"]');await o.pg.click('#cdImpGo');await wait(900);
    ok(Object.values(o.all()).find(c=>c.n==='新卡'+v)?.pub===pub,pub?'批量匯入可以改成全部公開':'批量匯入沒填公開的新卡，預設不公開');if(v==='0')await o.pg.click('[data-cdtool=imp]')}
  await o.pg.click('[data-cdtool=dup]');const can=await o.pg.locator('[data-cdmerge]').count(),k0=o.S.n;await o.pg.click('[data-cdmerge]');await o.pg.click('[data-cdmerge]');await wait(900);
  ok(can===1&&!o.all().B&&o.all().C&&o.all().A.qty===3&&JSON.parse(o.S.files['data/binders.json']).K.sl['1-0']==='A'&&o.S.n===k0+1,'合併重複卡：稀有度不同的不合併，卡冊格子在同一次存檔換過去');await o.cx.close();
  // 2026-12-27 健檢：合併時別人改過其中一筆，整組都不動
  o=await go({[P]:{A:card('A',{n:'同卡',f:'pa'}),B:card('B',{n:'同卡'})},'data/binders.json':{K:{id:'K',n:'冊',pub:true,pk:9,pg:2,sl:{'1-0':'B'}}}});await o.pg.click('[data-cdtool=dup]');await o.pg.click('[data-cdmerge]');
  o.S.before=()=>o.edit(c=>{c.B.qty=4});await o.pg.click('[data-cdmerge]');await wait(1200);
  ok(o.all().A.qty===1&&o.all().B?.qty===4&&JSON.parse(o.S.files['data/binders.json']).K.sl['1-0']==='B'&&/沒有合併/.test(await o.pg.innerText('body')),'合併途中別人改了張數：整組不寫，並說明沒有合併');
  await o.pg.click('[data-cdmerge]');await o.pg.click('[data-cdmerge]');await wait(1200);ok(o.all().A.qty===5&&!o.all().B&&JSON.parse(o.S.files['data/binders.json']).K.sl['1-0']==='A','看過最新內容再合併：張數、卡冊都對');await o.cx.close();
  // 2027-01-02 健檢：打過字（例如搜尋）之後，別人剛改過同一組卡。整組一起成立或一起不寫，不能只刪掉其中一張
  const dupK=(sl={'1-0':'B'})=>({'data/binders.json':{K:{id:'K',n:'冊',pub:true,pk:9,pg:2,sl}}}),two=()=>({[P]:{A:card('A',{n:'同卡',f:'pa'}),B:card('B',{n:'同卡'})},...dupK()}),KS=()=>JSON.parse(o.S.files['data/binders.json']).K.sl;
  o=await go(two());await o.pg.click('#cdQ');await o.pg.keyboard.type('同');await wait(300);o.edit(c=>{Object.assign(c.A,{qty:4,at:Date.now()+5000,by:'gh_other'})});await o.pull();
  await o.pg.click('[data-cdtool=dup]');await o.pg.click('[data-cdmerge]');await o.pg.click('[data-cdmerge]');await wait(1000);if(await o.pg.locator('.fw-ask button[value="0"]').count()){await o.pg.click('.fw-ask button[value="0"]');await wait(1000)}
  ok(o.all().A.qty===5&&!o.all().B&&KS()['1-0']==='A','合併重複卡：別人剛改過張數，用最新的張數相加，不會只刪掉另一張');await o.cx.close();
  for(const[n,f]of[['別人剛好把留下的那張改成一樣的張數',()=>o.edit(c=>{c.A.qty=2})],['別人剛好把要刪的卡放進別格',()=>{const k=JSON.parse(o.S.files['data/binders.json']);k.K.sl['1-3']='B';o.S.files['data/binders.json']=J(k);o.S.n++}],['別人剛好開了一本新卡冊放這張',()=>{const k=JSON.parse(o.S.files['data/binders.json']);k.N={id:'N',n:'新冊',pub:true,pk:9,pg:1,sl:{'1-0':'B'}};o.S.files['data/binders.json']=J(k);o.S.n++}]]){
    o=await go(two());await o.pg.click('[data-cdtool=dup]');await o.pg.click('[data-cdmerge]');o.S.before=f;await o.pg.click('[data-cdmerge]');await wait(1000);ok(o.all().B&&KS()['1-0']==='B'&&/沒有合併/.test(await o.pg.innerText('body')),'合併重複卡：'+n+'，整組不寫');await o.cx.close()}
  // 新增同名同號但不同版本的卡：不能加張數，只能另外新增
  for(const[n,x]of[['收藏者、稀有度、公開',{who:'n',rar:'SAR',pub:false}],['透明卡',{clear:'1'}],['完全一樣',{}]]){o=await go({[P]:{A:card('A',{n:'同卡',who:'l'})}});await o.pg.click('#cdNew');await o.pg.evaluate(x=>{const f=document.getElementById('cdF').elements;f.n.value='同卡';f.set.value='S';f.lang.value='日文';f.kind.value='raw';f.holo.value='none';f.qty.value='2';f.who.value='l';f.pub.checked=true;for(const k in x)k==='pub'?f.pub.checked=x.pub:f[k].value=x[k];document.getElementById('cdF').requestSubmit()},x);await wait(300);
    const add=await o.pg.locator('#cdDupAdd').count();if(add)await o.pg.click('#cdDupAdd');else await o.pg.click('#cdDupNew');await wait(900);const L=Object.values(o.all());ok(n==='完全一樣'?add===1&&L.length===1&&L[0].qty===3:!add&&L.length===2&&o.all().A.qty===1,'新增卡牌：'+n+(n==='完全一樣'?'的才能加張數':'不同，另外新增一筆，原本的張數不變'));await o.cx.close()}
  // 只存一張表單，另一張還沒存的草稿要留著；移除照片後，晚到的上傳不會填回來
  o=await go({[P]:{A:card('A')},'data/posters.json':{A:{id:'A',n:'甲',k:'game',img:'pa',img2:'pb',order:1,pub:true}},'data/eats.json':{A:{id:'A',n:'甲',img:'pa',pub:true}},'data/timeline.json':{A:{id:'A',t:'甲',d:'2026',img:'pa',pub:true}},'data/want.json':{A:{id:'A',n:'甲',img:'pa',pub:true}}});
  await o.pg.evaluate(()=>localStorage.setItem('fw-admin-draft-v1',JSON.stringify({'別張::n':{v:'草稿',c:'別張|X',at:Date.now()}})));await o.pg.click('#cdList [data-cd=A]');await o.pg.click('#cdF [name=n]');await o.pg.keyboard.type('改');await wait(1300);const d0=await o.pg.evaluate(()=>Object.keys(FW.draft.read()).length);await o.pg.click('#cdF button[type=submit]');await wait(900);
  ok(d0===2&&/改/.test(o.all().A.n)&&(await o.pg.evaluate(()=>Object.keys(FW.draft.read()).join()))==='別張::n','存好一張表單，只清掉它自己的草稿');
  for(const[list,f,inp,rm,nm,n]of[['data-poe','poF','[data-poimg=img2]','[data-pox=img2]','img2','海報背面'],['data-ea','eaF','[data-eaimg]','#eaNoImg','img','美食藏寶櫃'],['data-tl','tlF','[data-tlimg]','#tlNoImg','img','編年表'],['data-wt','wtF','[data-wtimg]','#wtImgX','img','想入手']]){
    const r=await o.pg.evaluate(async([list,f,inp,rm,nm])=>{const W=n=>new Promise(r=>setTimeout(r,n));window.__hold=1;window.__done=null;const b=document.querySelector(`[${list}=A]`);if(!b)return'沒有 '+list;b.click();await W(200);const F=document.getElementById(f);if(!F)return'沒有 '+f;const i=F.querySelector(inp)||F.querySelector('input[type=file]');
      const c=document.createElement('canvas');c.width=c.height=4;const bl=await new Promise(r=>c.toBlob(r));const dt=new DataTransfer();dt.items.add(new File([bl],'a.png',{type:'image/png'}));i.files=dt.files;i.dispatchEvent(new Event('change',{bubbles:true}));for(let k=0;k<30&&!window.__done;k++)await W(100);if(!window.__done)return'沒有開始上傳';
      const x=F.querySelector(rm);if(!x)return'沒有移除按鈕';x.click();window.__done();await W(400);const F2=document.getElementById(f);return F2.elements[nm].value===''&&!F2._up?'':'又填回 '+F2.elements[nm].value},[list,f,inp,rm,nm]);ok(!r,n+'：上傳途中按移除，傳完不會填回來 '+r)}
  await o.cx.close();
  // 遊戲評論的短評、受害者名單：只改這一區也要存得進去；刪掉評論時，還沒存的進度留著
  o=await go({[P]:{},'data/reviews.json':{r1:{id:'620',who:'l',r:5,f:1,t:'評論',pub:true,vic:{rec:'某觀眾',rok:true}}},'data/gprog.json':{g1:{id:'620',who:'l',st:'玩到一半',pc:20}}});
  {const pg=o.pg,V=()=>JSON.parse(o.S.files['data/reviews.json']).r1,ok1=async f=>{await pg.evaluate(()=>gmOpen('620','l','rv'));await pg.evaluate(f);await pg.evaluate(()=>document.getElementById('gmOk').click());await wait(900)};
    await ok1(()=>document.querySelector('#rvForm [data-mf=rok]').click());ok(V().vic?.rec==='某觀眾'&&!V().vic.rok,'遊戲評論：只取消「同意公開名字」也會存檔');
    await ok1(()=>{document.querySelector('#rvForm [data-mf=rec]').value='改名'});ok(V().vic?.rec==='改名','遊戲評論：只改推薦人也會存檔');
    const r=await pg.evaluate(async()=>{const W=n=>new Promise(r=>setTimeout(r,n));gmOpen('620','l','rv');const f=document.getElementById('gpForm');f.elements.pc.value='30';const b=document.querySelector('#rvForm [data-del]');if(!b)return'沒有刪除按鈕';b.click();b.click();await W(1200);return document.getElementById('gpForm').elements.pc.value+'|'+(document.getElementById('rvForm').elements.r.value||'空')});ok(r==='30|空'&&!V(),'遊戲中控台：刪掉評論，還沒存的進度留著 '+r)}
  // 電腦版選單：每一項都在畫面裡，或在選單裡捲得到
  for(const[w,h]of[[1920,950],[1363,936],[1366,600],[1024,500]]){await o.pg.setViewportSize({width:w,height:h});const bad=await o.pg.evaluate(async()=>{const out=[];document.getElementById('toast').style.display='none';for(const g of document.querySelectorAll('nav .grp')){const t=g.querySelector('.gt');if(!g.classList.contains('open'))t.click();await new Promise(r=>requestAnimationFrame(r));const m=g.querySelector('.menu'),R=m.getBoundingClientRect();if(R.bottom>innerHeight||R.right>innerWidth+1||R.left<0)out.push(t.textContent.trim()+' 選單超出畫面');
      for(const b of m.querySelectorAll('button:not([hidden])')){b.scrollIntoView({block:'nearest'});const r=b.getBoundingClientRect(),e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!b.contains(e))out.push(b.textContent.trim().slice(0,6)+'（被 '+(e?e.id||e.className||e.tagName:'畫面外')+' 蓋住）')}t.click()}return out});ok(!bad.length,`後台選單 ${w}×${h} 每一項都點得到 `+bad.join('、'))}
  await o.cx.close();
  // 批次匯入：不同版本不能相加、新卡要有卡名、同一張寫兩行只收第一行
  o=await go({[P]:{A:card('A',{n:'同卡',no:'1'})}});await o.pg.click('[data-cdtool=imp]');const imp=async txt=>{await o.pg.fill('#cdImpT',txt);await o.pg.click('#cdImpGo0');return o.pg.$$eval('#cdImpP tbody tr',L=>L.map(r=>[...r.querySelectorAll('option')].map(x=>x.value).join()+'|'+r.querySelector('select').value))};
  const i1=await imp('卡名,卡號,系列,稀有度,公開,張數\n同卡,1,S,SR,否,2'),i2=await imp('卡名,卡號,系列,張數\n同卡,1,S,2'),i3=await imp('id,張數\nnope,2\nA,5\nA,6');
  ok(i1[0]==='skip,new|skip'&&/merge/.test(i2[0]),'批次匯入：稀有度、公開設定不同的不能張數相加，一樣的可以');ok(i3[0]==='skip|skip'&&i3[1]==='upd,skip|upd'&&i3[2]==='skip,upd|skip','批次匯入：沒有卡名的新卡擋下，同一張寫兩行只收第一行');const i4=await imp('id,卡名\nnew1,甲\nnew1,乙');ok(i4[0]==='new,skip|new'&&i4[1]==='skip,new|skip','批次匯入：兩行寫同一個新 id，第二行先略過');await o.cx.close();
  // 黑膠、美食藏寶櫃：晚到的照片不會填進另一件
  for(const[tab,col,ed,list,f,inp,nm]of[['vin','vinyl','vinEdit','data-vin','vinF','[data-vimg]',''],['ea','eats','eaEdit','data-ea','eaF','[data-eaimg]','img'],['vin','hifi','hfEdit','data-hf','hfF','[data-hfimg]','img']]){const m={id:'A',n:'甲',t:'甲',a:'x',pub:true};o=await go({[P]:{},['data/'+col+'.json']:{A:m,B:{...m,id:'B',n:'乙',t:'乙'}}});
    await o.pg.evaluate(()=>{window.__hold=1});await o.pg.evaluate(([l])=>document.querySelector(`[${l}=A]`).click(),[list]);await o.pg.waitForSelector('#'+f,{state:'attached'});await o.pg.locator('#'+f+' '+inp).first().setInputFiles({name:'a.png',mimeType:'image/png',buffer:png});await wait(400);
    const held=await o.pg.evaluate(([l])=>{const h=!!window.__done;document.querySelector(`[${l}=B]`).click();window.__done?.();return h},[list]);await wait(300);
    ok(held&&await o.pg.evaluate(([f])=>{const e=document.getElementById(f);return e.dataset.id==='B'&&![...e.querySelectorAll('input[type=hidden]')].some(i=>i.value==='photoOfA')},[f]),({vinyl:'黑膠',eats:'美食藏寶櫃',hifi:'聆聽設備'})[col]+'：晚到的照片不會填進另一件');await o.cx.close()}
  o=await go({[P]:{A:card('A'),B:card('B')}});await o.pg.click('[data-cdtool=img]');await o.pg.setInputFiles('#cdImgF',['A','B'].map(n=>({name:n+'_f.png',mimeType:'image/png',buffer:png})));await wait(300);o.S.down=1;await o.pg.click('#cdImgGo');await wait(2500);
  const t1=await o.pg.innerText('#cdTool');o.S.down=0;const kept=!o.all().A.f&&/沒有存到卡片/.test(t1)&&/再試一次/.test(t1);if(kept){await o.pg.click('#cdImgGo');await wait(1500)}ok(kept&&o.all().A.f&&o.all().B.f,'批量照片存檔失敗會留在清單，再試一次就存好');await o.cx.close();
  // 定格海報牆：正反面各自上傳、寬高跟著正面、存檔內容、移除背面、晚到的照片不會填進另一件
  {o=await go({[P]:{},'data/posters.json':{A:{id:'A',n:'甲',k:'game',img:'pa',img2:'pb',fold:true,w:7,h:10,order:1,pub:true},B:{id:'B',n:'乙',k:'game',img:'pc',order:2,pub:true}}});const pg=o.pg,all=()=>JSON.parse(o.S.files['data/posters.json']),till=async f=>{for(let i=0;i<40&&!f();i++)await wait(200)},send=()=>pg.evaluate(()=>document.getElementById('poF').requestSubmit());
    await pg.evaluate(()=>document.getElementById('poNew').click());await pg.waitForSelector('#poF',{state:'attached'});
    await pg.evaluate(()=>{document.getElementById('poF').elements.n.value='新海報'});await send();await wait(700);ok(Object.keys(all()).length===2,'海報牆：沒有正面照存不進去');
    for(const k of['img','img2']){await pg.locator(`#poF [data-poimg=${k}]`).setInputFiles({name:'a.png',mimeType:'image/png',buffer:png});await pg.waitForFunction(k=>document.getElementById('poF').elements[k].value,k)}
    await pg.evaluate(()=>{document.getElementById('poF').elements.dt.value='2026/1'});await send();await till(()=>Object.keys(all()).length>2);const x=Object.values(all()).find(x=>x.n==='新海報')||{};ok(x.img&&x.img2&&x.w>0&&x.h>0&&x.dt==='2026-01'&&x.order===3&&x.pub===true,'海報牆：存檔內容 '+JSON.stringify(x));
    await pg.evaluate(()=>document.querySelector('[data-poe=A]').click());await pg.evaluate(()=>document.querySelector('#poF [data-pox=img2]').click());await send();await till(()=>!all().A.img2);ok(all().A.img==='pa'&&!all().A.img2,'海報牆：移除背面');
    ok(all().A.fold===true,'海報牆：三折存檔後還是三折');await pg.evaluate(()=>document.querySelector('[data-poe=A]').click());await pg.evaluate(()=>{const s=document.getElementById('poF').elements.fold;if(s.value!=='3')throw new Error('三折沒有選對');s.value='2'});await send();await till(()=>all().A.fold===2);ok(all().A.fold===2&&x.fold===false,'海報牆：改成對折、沒選的不是摺頁');
    await pg.evaluate(()=>{window.__hold=1;document.querySelector('[data-poe=A]').click()});await pg.locator('#poF [data-poimg=img]').setInputFiles({name:'a.png',mimeType:'image/png',buffer:png});await wait(400);
    const held=await pg.evaluate(()=>{const h=!!window.__done;document.querySelector('[data-poe=B]').click();window.__done?.();return h});await wait(300);ok(held&&await pg.evaluate(()=>document.getElementById('poF').elements.img.value==='pc'),'海報牆：晚到的照片不會填進另一件');
    ok(!pg.errs.length,'海報牆沒有程式錯誤'+pg.errs.join());await o.cx.close()}
  // 伍輪館刊：帶入當月公開資料不重複、挑不到的展品擋下、盤點、沒同意的來信只留後台、預覽不存檔、同月份不能開兩期；四象限分界；收藏款數
  {o=await go({[P]:{},'data/gazette.json':{},'data/toys.json':{A:{id:'A',n:'甲',k:'blind',pub:true}}});const pg=o.pg,f=n=>JSON.parse(o.S.files['data/'+n+'.json']),till=async f=>{for(let i=0;i<40&&!f();i++)await wait(200)},send=()=>pg.evaluate(()=>document.getElementById('gzF').requestSubmit()),msg=()=>pg.evaluate(()=>document.getElementById('gzMsg').textContent),J=s=>pg.evaluate(s=>{document.querySelector(s).click()},s),N=()=>pg.evaluate(()=>document.querySelectorAll('.gzr').length);
    await J('#gzNew');await pg.waitForSelector('#gzF',{state:'attached'});await pg.evaluate(()=>{const E=document.getElementById('gzF').elements;E.id.value='2026-12';E.no.value='創刊號';E.by.value='l'});
    await J('#gzAuto');const n=await N();await J('#gzAuto');ok(n>10&&await N()===n&&!await pg.evaluate(()=>[...document.querySelectorAll('.gzr [name=r],#gzF option')].some(i=>/undefined|object Object/.test(i.value))),'館刊：帶入當月公開資料 '+n+' 列，再按不重複');
    await J('#gzCnt');if(process.env.SHOTGZ){await J('nav [data-p=gz]');await wait(300);await pg.screenshot({path:process.env.SHOTGZ,fullPage:true})}await J('[data-gzadd=wear]');await pg.evaluate(()=>{[...document.querySelectorAll('[data-gzr=wear] [name=r]')].pop().value='不存在的展品'});await send();await wait(400);ok(/找不到這個展品/.test(await msg())&&!f('gazette')['2026-12'],'館刊：挑不到的展品會說哪一格，不會默默不見');
    await pg.evaluate(()=>{[...document.querySelectorAll('[data-gzr=wear]')].pop().querySelector('[data-gzrm]').click()});
    for(const k of[0,1]){await J('#gzLadd');await pg.evaluate(k=>{const e=[...document.querySelectorAll('[data-gzl]')].pop();e.querySelector('textarea').value='信'+k;e.querySelector('[name=ok]').checked=!!k},k)}
    await pg.evaluate(()=>{window.open=u=>{window.__u=u}});await J('#gzPv');const d=await pg.evaluate(()=>JSON.parse(localStorage.getItem('fw-gz-draft')||'null'));ok(d?.let?.length===1&&await pg.evaluate(()=>window.__u)==='../?gzdraft=1#gazette'&&!f('gazette')['2026-12'],'館刊：預覽只存在這台電腦，沒同意的來信不放');
    await send();await till(()=>f('gazette')['2026-12']);const x=f('gazette')['2026-12']||{};ok(x.pub===false&&x.no==='創刊號'&&x.let?.length===2&&x.let[0].ok===false&&x.st?.length>5&&x.live?.every(r=>/^TL:/.test(r.r))&&x.wear?.every(r=>/^OF:/.test(r.r)),'館刊：存檔內容，預設是草稿');
    await J('#gzNew');await pg.waitForSelector('#gzF',{state:'attached'});await pg.evaluate(()=>{document.getElementById('gzF').elements.id.value='2026-12'});await send();await wait(400);ok(/已經有一期/.test(await msg()),'館刊：同一個月不能再開一期');
    await pg.evaluate(()=>{const F=document.getElementById('gmQuad');F.elements.f.value='7';F.requestSubmit()});await till(()=>f('cfg').quad);ok(f('cfg').quad?.f===7&&f('cfg').quad?.s===6,'四象限分界存成數字');
    await pg.evaluate(()=>{document.querySelector('[data-ts=A]').click();const E=document.getElementById('tsF').elements;E.tot.value='6';E.hid.value='1';document.getElementById('tsF').requestSubmit()});await till(()=>f('toys').A.tot);ok(f('toys').A.tot===6&&f('toys').A.hid===1&&f('toys').A.qty===0,'收藏櫃：全部幾款、隱藏款存成數字');
    ok(!pg.errs.length,'館刊沒有程式錯誤'+pg.errs.join());await o.cx.close()}
  // 語錄辭典、年度大賞（2027-01-02）：同樣的說法擋下、名單規則、改名字不換代號、截止前不能結算、結算寫回票數和並列；評論的短評和受害者名單
  {o=await go({[P]:{},'data/lexi.json':{},'data/awards.json':{'2025-gold':{id:'2025-gold',y:'2025',s:'gold',st:'open',to:'2025-12-31',pub:true,c:{best:{n:[{k:'o1',n:'甲'},{k:'o2',n:'乙'},{k:'o3',n:'丙'}]},mind:{n:[{k:'o1',n:'甲'},{k:'o2',n:'乙'}]}}}}});const pg=o.pg,f=n=>JSON.parse(o.S.files['data/'+n+'.json']),till=async f=>{for(let i=0;i<40&&!f();i++)await wait(200)},J=s=>pg.evaluate(s=>{document.querySelector(s).click()},s),send=i=>pg.evaluate(i=>document.getElementById(i).requestSubmit(),i),T=i=>pg.evaluate(i=>document.getElementById(i)?.textContent||'',i),F=(s,v)=>pg.evaluate(([s,v])=>{document.querySelector(s).value=v},[s,v]);
    await J('#lxNew');await F('#lxF [data-mf=w]','蛋腸');await F('#lxF [data-mf=al]','蛋常、 Egg');await F('#lxF [data-mf=d]','意思');await send('lxF');await till(()=>Object.keys(f('lexi')).length);const x=Object.values(f('lexi'))[0]||{};ok(x.w==='蛋腸'&&x.al?.join()==='蛋常,Egg'&&x.pub===true,'語錄：存檔內容 '+JSON.stringify(x));
    await J('#lxNew');await F('#lxF [data-mf=w]','ＥＧＧ');await send('lxF');await wait(300);ok(/已經有同樣的說法/.test(await T('lxMsg')),'語錄：別稱重複會擋下');
    await J('[data-awnew=pop]');await pg.waitForSelector('#awF',{state:'attached'});await pg.evaluate(()=>{const E=document.getElementById('awF').elements;E.y.value='2026';E.st.value='open'});await send('awF');await wait(200);const m1=await T('awMsg');await pg.evaluate(()=>{document.getElementById('awF').elements.to.value='2099-12-31'});
    await J('[data-awadd=live]');await pg.evaluate(()=>{const L=[...document.querySelectorAll('#awl-live option')];document.querySelector('[data-awc=live] [name=n]').value=L[0].value});await send('awF');await wait(200);const m2=await T('awMsg');ok(/截止日期/.test(m1)&&/至少要兩個/.test(m2),'大賞：沒截止日、只有一個入圍都不能開放');
    await J('[data-awadd=live]');await pg.evaluate(()=>{[...document.querySelectorAll('[data-awc=live] [name=n]')].pop().value='自己寫的'});await send('awF');await till(()=>f('awards')['2026-pop']);const a=f('awards')['2026-pop']||{},n=a.c?.live.n||[];ok(a.st==='open'&&a.pub===true&&/^(TL|HL):/.test(n[0]?.r)&&!/｜/.test(n[0].n)&&n[1]?.n==='自己寫的'&&!n[1].r&&n.every(x=>/^[a-z0-9]{1,24}$/.test(x.k)),'大賞：存檔內容 '+JSON.stringify(n));
    await J('[data-awe="2026-pop"]');await pg.waitForSelector('#awF[data-id="2026-pop"]',{state:'attached'});if(process.env.SHOTAW){await J('nav [data-p=aw]');await wait(300);await pg.screenshot({path:process.env.SHOTAW,fullPage:true})}await J('#awEnd');ok(/還在投票期間/.test(await T('awMsg')),'大賞：截止前不能結算');
    await pg.evaluate(()=>{[...document.querySelectorAll('[data-awc=live] [name=n]')].pop().value='改過的名字'});await send('awF');await till(()=>f('awards')['2026-pop'].c.live.n[1].n==='改過的名字');const b=f('awards')['2026-pop'].c.live.n;ok(b[1].k===n[1].k&&b[0].r===n[0].r&&b[0].n===n[0].n,'大賞：改名字不換代號，原本的票留著');
    await J('[data-awe="2025-gold"]');await pg.waitForSelector('#awF[data-id="2025-gold"]',{state:'attached'});await pg.evaluate(()=>{const F=window.fetch;FW.askAdm={...FW.askAdm,base:()=>'https://w.test'};window.fetch=(u,o)=>/\/api\/award/.test(u)?Promise.resolve(Response.json({n:{best:{o1:2,o3:2,zz:9}}})):F(u,o);const b=document.getElementById('awEnd');b.click();b.click()});await till(()=>f('awards')['2025-gold'].st==='done');const d=f('awards')['2025-gold'];ok(d.st==='done'&&d.c.best.w.join()==='o1,o3'&&d.c.best.v.o2===0&&!('zz'in d.c.best.v)&&!d.c.mind.w.length,'大賞：結算寫回票數，同票並列、沒票從缺');
    ok(!pg.errs.length,'語錄和大賞沒有程式錯誤'+pg.errs.join());await o.cx.close()}
  // 移動商店：欄位跟著車廂換、存檔內容、擋掉不是 https 的連結、一鍵標成已售出、晚到的照片不會填進另一件
  {o=await go({[P]:{},'data/store.json':{B:{id:'B',k:'used',n:'乙',amt:100,st:'on',cond:'九成新',ph:[],pub:true}}});const pg=o.pg,all=()=>JSON.parse(o.S.files['data/store.json']);
    await pg.evaluate(()=>document.getElementById('mtNew').click());await pg.waitForSelector('#mtF',{state:'attached'});
    const set=(n,v)=>pg.evaluate(([n,v])=>{const e=document.getElementById('mtF').elements[n];e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[n,v]),send=()=>pg.evaluate(()=>document.getElementById('mtF').requestSubmit()),till=async f=>{for(let i=0;i<40&&!f();i++)await wait(200)};
    await set('size','10 cm');await set('k','dl');ok(await pg.evaluate(()=>{const h=n=>document.getElementById('mtF').elements[n].closest('label').hidden;return h('size')&&h('cond')&&!h('fmt')}),'移動商店：欄位跟著車廂換');
    await set('n','桌布');await set('amt','90');await set('url','http://example.com');await send();await wait(900);ok(Object.keys(all()).length===1,'移動商店：不是 https 的連結存不進去');
    await pg.locator('#mtF [data-mtimg]').setInputFiles({name:'a.png',mimeType:'image/png',buffer:png});await pg.waitForFunction(()=>document.getElementById('mtF').elements.ph.value);
    await set('url','https://example.com/a');await send();await till(()=>Object.keys(all()).length>1);const x=Object.values(all()).find(x=>x.n==='桌布')||{};ok(x.amt===90&&x.k==='dl'&&x.size===''&&x.ph?.length===1&&x.pub===true&&x.st==='on','移動商店：存檔內容 '+JSON.stringify(x));
    await pg.evaluate(()=>document.querySelector('[data-mtsold=B]').click());await till(()=>all().B.st==='sold');ok(all().B.st==='sold'&&all().B.cond==='九成新','移動商店：一鍵標成已售出');
    ok(!pg.errs.length,'移動商店沒有程式錯誤'+pg.errs.join());await o.cx.close()}
  o=await go({[P]:{A:card('A',{f:'x1',no:'040/095'})}});ok(/040\/095/.test(await o.pg.innerText('#cdList [data-cd=A]')),'卡牌清單看得到卡號');await o.pg.focus('#cdList [data-cd=A]');await o.pg.keyboard.press('Enter');await o.pg.focus('#cdX');await o.pg.keyboard.press('Enter');
  ok(await o.pg.evaluate(()=>document.activeElement?.dataset?.cd==='A'),'關掉編輯視窗後，鍵盤焦點回到原本那張卡');ok(!o.pg.errs.length,'卡牌工具沒有程式錯誤'+o.pg.errs.join());await o.cx.close()}
  // 遊戲進度與評論（2026-12-27）：同一頁一起填、一次存檔；只改一邊就只存那一邊
  {const{S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on});const set=(p,d)=>pg.evaluate(([p,d])=>FW.gh.db.doc(p).set(d),[p,d]);
  const G=()=>({p:JSON.parse(S.files['data/progress.json']||'{}'),r:JSON.parse(S.files['data/reviews.json']||'{}')});
  await set('progress/1203620',{id:1203620,n:'Enshrouded',st:'遊玩中',pc:90,who:'w',where:'餘燼搖籃',note:'私人備註',pub:true});await wait(700);
  await pg.evaluate(()=>document.querySelector('nav button[data-p=gp]').click());await pg.waitForSelector('#gmGrid .gmc');ok(await pg.locator('#gmGrid .gmc').count()===48&&/416/.test(await pg.textContent('#gmF [data-gmf=""]')),'遊戲牆讀得到珞珞的遊戲庫');
  let n1=S.log.length;await pg.fill('#gmQ','Portal 2');await pg.click('[data-gm="620"]');await pg.selectOption('#rvForm [name=r]','4');await pg.fill('#rvForm [name=s]','好玩');await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');
  ok(G().r['620_l']?.r===4&&G().r['620_l'].s==='好玩'&&!Object.values(G().p).some(x=>x.id===620)&&S.log.length===n1+1,'只寫評論：只存評論，不會多一筆空的進度');
  await pg.click('[data-gm="620"]');await pg.selectOption('#gpForm [name=st]','已破關');await pg.fill('#rvForm [name=t]','完整評論');await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');
  ok(G().p['620_l']?.pc===100&&G().r['620_l'].t==='完整評論'&&G().r['620_l'].s==='好玩'&&S.log.length===n1+2,'進度和評論一起改：合成一次存檔');
  await pg.fill('#gmQ','Enshrouded');await pg.click('[data-gm="1203620"]');await pg.fill('#gpForm [name=pc]','95');await pg.click('#gmBack');ok(await pg.isVisible('#gmEd'),'有沒存的內容時，第一次按返回只提醒');
  await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');ok(G().p['1203620'].pc===95&&G().p['1203620'].who==='w'&&G().p['1203620'].note==='私人備註'&&Object.keys(G().p).length===2,'共用的進度改在原本那一筆，備註沒掉');
  await pg.click('[data-gm="1203620"]');await pg.fill('#gpForm [name=pc]','10');S.down=true;await pg.click('#gmOk');await wait(1500);S.down=false;ok(await pg.inputValue('#gpForm [name=pc]')==='10'&&G().p['1203620'].pc===95,'存檔失敗時，填的內容還在');
  await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');ok(G().p['1203620'].pc===10,'再按一次就存成功');
  await pg.click('[data-gm="1203620"]');await pg.fill('#gpForm [name=pc]','20');await pg.click('#gmOk');await pg.fill('#gpForm [name=pc]','30');await wait(1500);ok(G().p['1203620'].pc===20&&await pg.inputValue('#gpForm [name=pc]')==='30','存檔途中又改的內容不會被清掉');
  await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');ok(G().p['1203620'].pc===30,'再按一次就把後來改的也存好');
  // 重新鑑定（2026-12-31）：舊的那份連分數、評語一起收進 vs，再改一次不會掉
  await pg.fill('#gmQ','Portal 2');await pg.click('[data-gm="620"]');await pg.selectOption('#rvForm [name=ver]','搶先體驗');await pg.fill('#rvForm [name=vd]','2025-03-01');await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');
  await pg.click('[data-gm="620"]');await pg.click('[data-rvre]');await pg.selectOption('#rvForm [name=ver]','正式上市');await pg.fill('#rvForm [name=s]','改版後更好玩');await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');
  {const r=G().r['620_l'],o=r.vs?.[0];ok(r.ver==='正式上市'&&r.s==='改版後更好玩'&&/^\d{4}-\d\d-\d\d$/.test(r.vd)&&r.vs.length===1&&o.ver==='搶先體驗'&&o.d==='2025-03-01'&&o.s==='好玩'&&o.t==='完整評論'&&o.r===4,'重新鑑定會保留舊的那份 '+JSON.stringify(r))}
  await pg.click('[data-gm="620"]');await pg.fill('#rvForm [name=t]','補一句');await pg.fill('#rvForm [data-mo^=quip] [data-mf=n]','諾琳的一句話');await pg.fill('#rvForm [data-mo^=vic] [data-mf=rec]','推薦的人');await pg.check('#rvForm [data-mo^=vic] [value=CC]');await pg.click('#gmOk');await pg.waitForSelector('#gmGrid .gmc');ok(G().r['620_l'].vs?.length===1&&G().r['620_l'].t==='補一句','之後再改評語，舊的鑑定還在');{const r=G().r['620_l'];ok(r.qp?.n==='諾琳的一句話'&&r.vic?.rec==='推薦的人'&&!r.vic.rok&&r.vic.who?.join()==='CC','評論：成員短評和受害者名單存檔 '+JSON.stringify([r.qp,r.vic]))}
  await pg.fill('#gmQ','Portal 2');await pg.click('[data-gm="620"]');await pg.click('#rvForm [data-del]');await pg.click('#rvForm [data-del]');await wait(1200);ok(!G().r['620_l']&&!!G().p['620_l']&&await pg.isVisible('#gmEd'),'刪評論不會動到進度');await pg.click('#gmBack');
  ok(!pg.errs.length,'遊戲頁沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close()}
  // 補充內容（2026-12-31）：兩人心得、到訪、成長、練歌筆記、情緒標籤存得進去、清掉不留空欄位，原本的欄位不會被蓋掉
  {const{S,pg,cx}=await open('luoluo1030',{[me('luoluo1030')]:on},'admin/index.html',{'data/films.json':JSON.stringify({f1:{id:'f1',n:'測試片',k:'movie',st:'done',pub:true}}),'data/eats.json':JSON.stringify({e1:{id:'e1',n:'測試餐',k:'food',pub:true}}),
    'data/pets.json':JSON.stringify({p1:{id:'p1',name:'測試貓',home:'2024-02-18',pub:true}}),'data/songs.json':JSON.stringify({s1:{id:'s1',t:'測試歌',l:'中文',who:'n',perf:[{d:'2026-01-01'}],pub:true}}),'data/hl.json':JSON.stringify({h1:{id:'h1',title:'測試精華',url:'https://youtu.be/7oZ3dSw0QUQ',pub:true}}),
    'data/gear.json':JSON.stringify({g1:{id:'g1',t:'item',cat:'mic',n:'舊麥克風',st:'off',pub:true},g2:{id:'g2',t:'item',cat:'mic',n:'新麥克風',st:'on',pub:true}})});
  const D=(c,i)=>JSON.parse(S.files[`data/${c}.json`])[i],js=(f,a)=>pg.evaluate(f,a),put=(s,v)=>js(([s,v])=>{const e=document.querySelector(s);if(!e)throw new Error('沒有 '+s);if(e.type==='checkbox')e.checked=!!v;else e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))},[s,v]);
  const send=async(s,c,i)=>{const t=S.n;await js(s=>document.querySelector(s).requestSubmit(),s);for(let k=0;k<40&&S.n===t;k++)await wait(100);await wait(200);return D(c,i)};await wait(900);
  await js(()=>document.querySelector('[data-fm=f1]').click());await put('#fmF [data-mp=l] [data-mf=rate]','4.5');await put('#fmF [data-mp=l] [data-mf=x]','好看');await put('#fmF [data-mp=n] [data-mf=re]','mood');let r=await send('#fmF','films','f1');ok(JSON.stringify(r.mo)==='{"l":{"rate":"4.5","x":"好看"},"n":{"re":"mood"}}','兩人觀影心得分開存 '+JSON.stringify(r.mo));
  await js(()=>document.querySelector('[data-fm=f1]').click());ok(await pg.locator('#fmF [data-mp=l] [data-mf=x]').inputValue()==='好看','再打開看得到上次寫的');await put('#fmF [data-mp=l] [data-mf=rate]','');await put('#fmF [data-mp=l] [data-mf=x]','');await put('#fmF [data-mp=n] [data-mf=re]','');r=await send('#fmF','films','f1');ok(!('mo' in r)&&r.n==='測試片','清空後不留空欄位');
  await js(()=>document.querySelector('[data-ea=e1]').click());await js(()=>{const b=document.querySelector('#eaEdit [data-madd]');b.click();b.click()});await js(()=>{const R=[...document.querySelectorAll('#eaEdit [data-mrow]')];const s=(r,k,v)=>r.querySelector(`[data-mf=${k}]`).value=v;s(R[0],'d','2026-01-05');s(R[0],'o','雞排');s(R[1],'d','2026-03-05')});r=await send('#eaEdit form','eats','e1');ok(r.vis?.length===2&&r.vis[0].d==='2026-03-05'&&r.vis[1].o==='雞排','到訪紀錄一列一次、新到舊 '+JSON.stringify(r.vis));
  await js(()=>document.querySelector('#petList [data-pet=p1]').click());await js(()=>document.querySelector('#petF [data-madd="pets|grow"]').click());await put('#petF [data-mrow] [data-mf=d]','2026-02-02');await put('#petF [data-mrow] [data-mf=w]','4.2');await put('#petF [data-mrow] [data-mf=wu]','kg');r=await send('#petF','pets','p1');ok(r.home==='2024-02-18'&&JSON.stringify(r.grow)==='[{"d":"2026-02-02","w":4.2,"wu":"kg"}]'&&!('fst' in r),'成長紀錄有日期和單位，到家日沒被蓋掉 '+JSON.stringify(r));
  await js(()=>FW._open.sg('s1'));await wait(200);await put('#sgEdit [data-mf=hard]','換氣');r=await send('#sgEdit form','songs','s1');ok(JSON.stringify(r.nt)==='{"hard":"換氣"}'&&r.perf.length===1,'練歌筆記沒勾公開就是草稿');
  await js(()=>FW._open.ED.hl.open('h1'));await js(()=>{document.querySelector('#hlEdit [data-mg=md][value=經典失誤]').checked=true});await put('#hlEdit [data-mf=d]','2026-12-20');r=await send('#hlEdit form','hl','h1');ok(r.md?.[0]==='經典失誤'&&r.d==='2026-12-20','精華存得到情緒和直播日期 '+JSON.stringify(r));
  await js(()=>document.querySelector('[data-gr=g2]').click());await put('#grF [name=pv]','g1');await put('#grF [data-mp=n] [data-mf=like]','很準');r=await send('#grF','gear','g2');ok(r.pv==='g1'&&r.mo?.n?.like==='很準','裝備連得到換掉的那一件 '+JSON.stringify(r));
  ok(!pg.errs.length,'補充內容沒有程式錯誤 '+pg.errs.slice(0,2).join(' | '));await cx.close()}
  await br.close();srv.close();console.log(fails?`${fails} 項沒過`:'全部通過');process.exit(fails?1:0)})().catch(e=>{console.error(e);process.exit(1)});
