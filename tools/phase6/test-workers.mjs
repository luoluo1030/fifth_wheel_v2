// 兩支 Cloudflare Worker 的測試（假 KV、假計數器，不連網）。用法：node tools/phase6/test-workers.mjs
import{readFileSync,writeFileSync,mkdtempSync}from'fs';import{tmpdir}from'os';import{join,dirname}from'path';import{fileURLToPath,pathToFileURL}from'url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'../..'),T=mkdtempSync(join(tmpdir(),'fww-'));
const load=async n=>{const f=join(T,n+'.mjs');writeFileSync(f,readFileSync(join(ROOT,n,'worker.js'),'utf8')+(n==='live-worker'?'\nexport{GFORM};':''));return import(pathToFileURL(f).href)};
globalThis.caches={default:{match:async()=>undefined,put:async()=>{}}};
const live=await load('live-worker'),sp=await load('spotify-worker');let fails=0;const ok=(c,n)=>{console.log((c?'✅ ':'❌ ')+n);if(!c)fails++};
function KV(init={}){const m=new Map(Object.entries(init));const o={m,writes:[],get:async(k,t)=>{const v=m.get(k);return v===undefined?null:t==='json'?JSON.parse(v):v},put:async(k,v)=>{o.writes.push(k);m.set(k,v)},delete:async k=>m.delete(k),
  getWithMetadata:async k=>({value:m.get(k)??null,metadata:null}),list:async({prefix})=>({keys:[...m.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name})),list_complete:true})};return o}
function DO(env){const I={};return{idFromName:n=>n,get:n=>{if(!I[n]){const m=new Map();let al=null;const storage={m,get:async k=>structuredClone(m.get(k)),put:async(k,v)=>void m.set(k,structuredClone(v)),getAlarm:async()=>al,setAlarm:async t=>{al=t},list:async({prefix})=>new Map([...m].filter(([k])=>k.startsWith(prefix))),delete:async k=>[].concat(k).forEach(x=>m.delete(x))};I[n]=new live.Guard({storage},env);I[n].st=storage}
  return{fetch:(u,o)=>I[n].fetch(new Request(u,o))}},I}}
const mk=(guard,kv={})=>{const env={LIVE:KV({go:JSON.stringify({dc:{to:'https://discord.gg/x'}}),...kv}),ADMIN_TOKEN:'adm'};if(guard)env.GUARD=DO(env);return env};
const call=async(env,p,o={})=>{const w=[];const r=await live.default.fetch(new Request('https://w.test'+p,{redirect:'manual',...o,headers:{'CF-Connecting-IP':'1.1.1.1',...o.headers}}),env,{waitUntil:x=>w.push(x)});await Promise.all(w);return r};
const ask=(env,ip='1.1.1.1')=>call(env,'/api/ask',{method:'POST',headers:{'CF-Connecting-IP':ip},body:JSON.stringify({box:'ask',t:'你好嗎',b:'ask'})});
for(const g of[true,false]){const n=g?'計數器':'備援（沒有計數器）';const env=mk(g);
  const st=[];for(let i=0;i<5;i++)st.push((await ask(env,g?'1.1.1.1':'9.9.9.9')).status);
  ok(st.join()==='200,200,200,429,429',`${n}：10 分鐘 3 則提問，第 4 則擋下（${st}）`);ok(!env.LIVE.writes.some(k=>/^(rl|ddrl):/.test(k))&&env.LIVE.writes.length===3,`${n}：限流不寫 KV，只寫投稿本身`);
  ok((await ask(env,'2.2.2.'+(g?1:2))).status===200,`${n}：別人不受影響`)}
{const env=mk(true,{'goc:dc':JSON.stringify({total:7,src:{x:7},day:{'2026-12-01':7}})});
  const r=await Promise.all(Array.from({length:20},()=>call(env,'/go/dc?s=yt')));ok(r.every(x=>x.status===302&&x.headers.get('location').startsWith('https://discord.gg/x')),'短網址照樣轉址');ok(!env.LIVE.writes.length,'短網址點擊不寫 KV');
  const j=await(await call(env,'/api/go',{headers:{Authorization:'Bearer adm'}})).json();ok(j.dc.stats.total===27&&j.dc.stats.src.yt===20&&j.dc.stats.src.x===7,'點擊統計接續舊的數字（7＋20＝'+j.dc.stats.total+'）');
  const g=env.GUARD.I.go;ok(g.st.m.size===1,'計數存在計數器裡')}
{const env=mk(false,{subs:JSON.stringify({at:Date.now(),ch:{l:{ok:true,n:3,t:{3:['Zed'],2:[],1:['Bob','Amy']},g:[{n:'Zed',c:5},{n:'Amy',c:1}],anon:2}}})});env.TWITCH_CLIENT_ID='x';env.TWITCH_CLIENT_SECRET='y';
  const f=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('offline')};const t=await(await call(env,'/api/subs')).text(),c=JSON.parse(t).ch.l;globalThis.fetch=f;
  ok(c.l.join()==='Amy,Bob,Zed'&&c.g.join()==='Amy,Zed'&&c.anon===true&&!('t' in c),'訂閱名單對外只有名字，沒有等級和贈訂份數（'+t.slice(0,160)+'）')}
{const env=mk(false);await call(env,'/go/dc?s=yt');ok(env.LIVE.writes.join()==='goc:dc','沒有計數器時，點擊改回寫 KV，統計不會斷')}
{const env=mk(true);env.GUARD.get=()=>{throw new Error('額度用完')};ok((await ask(env,'3.3.3.3')).status===200,'計數器故障時照樣可以投稿')}
{const env=mk(true);await ask(env);const g=env.GUARD.I.rl;for(const v of g.st.m.values())v.exp=1;await g.alarm();ok(!g.st.m.size,'過期的計數會清掉')}
{const st=[];const env=mk(true);for(let i=0;i<12;i++)st.push((await call(env,'/api/err',{method:'POST',body:JSON.stringify({m:'boom',s:'a.js',l:1})})).status);ok(st.filter(x=>x===200).length===10,'錯誤回報：每人 10 分鐘最多 10 筆')}
// ---- 投稿轉送 /api/form：真的收到才說收到；不能變成任意轉送（2026-12-23）
{const F=JSON.parse(readFileSync(join(ROOT,'index.html'),'utf8').match(/^const FORMS=(\{.*\});$/m)[1]);const real=globalThis.fetch;let sent=[],reply;
  globalThis.fetch=async(u,o)=>{sent.push([String(u),o]);return reply()};const res=(st,t,u)=>()=>{const r=new Response(t,{status:st});Object.defineProperty(r,'url',{value:u||F.wish.a});return r};
  const V={n:'測試遊戲',to:'珞珞',u:'https://example.com/a',why:'〔查詢碼 ABC234〕 好爛',nick:''},S={t:'歌',a:'人',why:'',nick:''};let ip=0;
  const go=(b,env=mk(true),x)=>call(env,'/api/form',{method:'POST',headers:{'CF-Connecting-IP':x||'7.0.0.'+(++ip)},body:JSON.stringify(b)});
  if(F.wish&&F.song){const same=['wish','song'].every(k=>F[k].a.includes(live.GFORM[k].id)&&Object.entries(live.GFORM[k].f).every(([x,[e]])=>F[k].f[x]===e));
    if(!same)console.log('⚠️ 前台的表單設定和 worker.js 的 GFORM 不一樣：投稿會退回「無法確認有沒有收到」的舊方式，記得更新 GFORM');
    const C={wish:{a:`https://docs.google.com/forms/d/e/${live.GFORM.wish.id}/formResponse`,f:Object.fromEntries(Object.entries(live.GFORM.wish.f).map(([x,[e]])=>[x,e]))},song:{a:`https://docs.google.com/forms/d/e/${live.GFORM.song.id}/formResponse`,f:Object.fromEntries(Object.entries(live.GFORM.song.f).map(([x,[e]])=>[x,e]))}};
    reply=res(200,'<html>謝謝</html>');let r=await go({k:'wish',c:C.wish,v:V});const p=sent[0][1].body;
    ok(r.status===200&&(await r.json()).ok===true&&sent[0][0]===C.wish.a&&p.get('entry.37841017')==='測試遊戲'&&p.get('entry.733117326')===V.why&&!p.has('entry.1358191768'),'投稿：Google 收下才回成功，欄位對得上');
    ok((await go({k:'kuso',c:C.wish,v:{...V,to:'伍輪全員'}})).status===200&&(await go({k:'song',c:C.song,v:S})).status===200,'投稿：糞作推坑和點歌也可以送');
    const st=async f=>{reply=f;const r=await go({k:'wish',c:C.wish,v:V});return[r.status,!!(await r.json()).fallback]};
    ok(String(await st(res(400,'bad')))==='422,false'&&String(await st(res(200,'<form action="https://docs.google.com/forms/d/e/x/formResponse" method="POST">')))==='422,false'&&String(await st(res(200,'關閉','https://docs.google.com/forms/d/e/x/closedform')))==='403,false','投稿：Google 沒收下時會說沒收下');
    ok(String(await st(res(429,'')))==='502,true'&&String(await st(res(200,'login','https://accounts.google.com/x')))==='502,true'&&String(await st(()=>{throw new Error('offline')}))==='502,true','投稿：Google 擋住或連不上時，請網頁改用直接送出');
    sent=[];reply=res(200,'ok');const bad=[[{k:'x',c:C.wish,v:V},400],[{k:'wish',c:C.wish,v:{...V,n:' '}},400],[{k:'wish',c:C.wish,v:{...V,to:'別人'}},400],[{k:'wish',c:C.wish,v:{...V,u:'javascript:1'}},400],[{k:'wish',c:C.wish,v:{...V,why:'x'.repeat(501)}},400],[{k:'wish',c:{...C.wish,a:'https://evil.test/'},v:V},409],[{k:'song',c:C.wish,v:S},409],[null,400],[{k:'wish',c:C.wish,v:V,website:'x'},200]];
    const got=[];for(const[b]of bad)got.push((await go(b)).status);ok(got.join()===bad.map(x=>x[1]).join()&&!sent.length,'投稿：缺欄位、太長、換網址、機器人都不會送出去（'+got+'）');
    const env=mk(true),L=[];for(let i=0;i<6;i++)L.push((await go({k:'wish',c:C.wish,v:V},env,'8.8.8.8')).status);ok(L.join()==='200,200,200,200,200,429'&&!env.LIVE.writes.length,'投稿：10 分鐘最多 5 則，而且不寫 KV、不留內容')}
  globalThis.fetch=real}
// ---- 權限：每個管理用的入口，沒登入、亂填、Mod 密碼、只有讀取權限的 GitHub 帳號都要被擋（2026-12-22）
const P=(b,t,x={})=>({method:'POST',headers:t?{Authorization:'Bearer '+t}:{},body:typeof b==='string'?b:JSON.stringify(b),...x}),G=t=>({headers:t?{Authorization:'Bearer '+t}:{}});
{const env=mk(true);env.MOD_TOKEN='mod';const F=globalThis.fetch,RO='github_pat_READONLY0000',RW='github_pat_WRITER000000';let gh=0;
  globalThis.fetch=async(u,o)=>{if(String(u)!=='https://api.github.com/repos/luoluo1030/fifth_wheel_data')throw new Error('不該連到 '+u);gh++;const t=o.headers.Authorization.slice(7);return t===RW?Response.json({permissions:{push:true}}):t===RO?Response.json({permissions:{push:false}}):new Response('{}',{status:404})};
  const E={'提問箱設定':['/api/ask/admin',t=>P({op:'cfg',boxes:[{id:'ask',title:'x'}]},t)],'提問箱違禁詞':['/api/ask/admin',t=>P({op:'cfg',block:['x']},t)],'投票':['/api/vote/admin',t=>P({op:'get'},t)],'塗鴉審核':['/api/doodle/admin',t=>P({op:'list'},t)],
    '訂閱名單管理':['/api/subs/admin',t=>P({op:'hide',list:[]},t)],'短網址':['/api/go',t=>P({c:'x',to:'https://x.test'},t)],'錯誤紀錄':['/api/err',G],'博物館統計':['/api/mu',G],'場控設定':['/api/live',t=>P({op:'set',patch:{counters:[]}},t)]};
  for(const[n,[p,o]]of Object.entries(E)){const st=[];for(const t of['','wrong',RO,'github_pat_UNKNOWN00000','mod'])st.push((await call(env,p,o(t))).status);
    ok(st.every(x=>x===401||x===403),`${n}：沒有權限的人都進不去（${st}）`)}
  ok(!env.LIVE.writes.length,'被擋下的請求沒有改到任何資料');
  for(const t of['adm',RW])ok((await call(env,'/api/vote/admin',P({op:'get'},t))).status===200,(t==='adm'?'管理員密碼':'有寫入權限的 GitHub 帳號')+'可以用');
  ok((await call(env,'/api/live',P({op:'inc',id:'lost'},'mod'))).status===200&&(await call(env,'/api/ask/admin',P({op:'list',box:'ask'},'mod'))).status===200,'Mod 密碼可以按計數器、看收件匣');
  ok(gh>0,'GitHub 權限真的有去查');globalThis.fetch=F;
  const o={GH_CLIENT_ID:'a',GH_CLIENT_SECRET:'b'},r=await call({...env,...o},'/gh/refresh',P({r:'ghr_AAAAAAAAAAAA'},'',{headers:{Origin:'https://evil.test'}}));ok(r.status===403&&r.headers.get('access-control-allow-origin')==='https://luoluo1030.github.io','別的網站不能拿來續期登入')}
// ---- 館長想入手投票（2026-12-31）
{const env=mk(true),F=globalThis.fetch;globalThis.fetch=async()=>Response.json([{id:'a1',st:'want'},{id:'a2',st:'got'}]);
  const v=(id,k,d,ip)=>call(env,'/api/want',{...P({id,k,v:d.repeat(16)}),headers:{'CF-Connecting-IP':ip||'5.1.0.'+Math.random()}});
  await v('a1','buy','a');await v('a1','buy','b');await v('a1','buy','a');let r=await(await v('a1','calm','b')).json();
  ok(r.n.buy===1&&r.n.calm===1,'想入手投票：一台裝置一票，改票不會多一票');ok((await v('a2','buy','c')).status===403&&(await v('zz','buy','c')).status===403,'想入手投票：入手或不存在的不能投');
  ok((await v('a1','x','c')).status===400&&(await v('__proto__','buy','c')).status===403,'想入手投票：亂填擋下');
  const st=[];for(let i=0;i<11;i++)st.push((await v('a1','wait','d','5.5.5.5')).status);ok(st.filter(x=>x===200).length===10&&st[10]===429,'想入手投票：10 分鐘最多 10 次');
  const j=await(await call(env,'/api/want')).json();ok(j.n.a1.buy===1&&j.n.a1.wait===1&&!env.LIVE.writes.length,'想入手投票：看得到票數、不寫 KV');
  ok((await call(mk(false),'/api/want')).status===503,'想入手投票：計數器不能用時老實說');globalThis.fetch=F}
// ---- 年度大賞 /api/award：每個獎分開算、可以改票、截止後和沒列出來的選項都不收、不寫 KV（2027-01-02）
{const env=mk(true),F=globalThis.fetch,C={live:['o1','o2'],pet:['o1']};globalThis.fetch=async()=>Response.json([{id:'2099-pop',from:'2020-01-01',to:'2099-12-31',c:C},{id:'2020-gold',to:'2020-12-31',c:{best:['o1','o2']}},{id:'2098-pop',from:'2098-01-01',to:'2098-12-31',c:C}]);
  const v=async(id,c,k,d)=>(await call(env,'/api/award',{method:'POST',headers:{'CF-Connecting-IP':'5.2.0.'+Math.random()},body:JSON.stringify({id,c,k,v:d.repeat(16)})})).status;
  ok(await v('2099-pop','live','o1','a')===200&&await v('2099-pop','live','o1','b')===200&&await v('2099-pop','live','o1','b')===200&&await v('2099-pop','live','o2','b')===200&&await v('2099-pop','pet','o1','a')===200,'年度大賞：投票、重複投、改票都收');
  ok(await v('2020-gold','best','o1','a')===403&&await v('2098-pop','live','o1','a')===403&&await v('2097-pop','live','o1','a')===403,'年度大賞：截止、還沒開始、沒有這一屆都不收');
  ok(await v('2099-pop','pet','o2','a')===400&&await v('2099-pop','toString','o1','a')===400&&await v('2099-pop','clip','o1','a')===400&&await v('x','live','o1','a')===400,'年度大賞：沒有的獎項和選項不收');
  const j=await(await call(env,'/api/award?id=2099-pop')).json();ok(j.n.live.o1===1&&j.n.live.o2===1&&j.n.pet.o1===1&&!env.LIVE.writes.length,'年度大賞：各獎票數正確、不寫 KV '+JSON.stringify(j.n));
  ok((await call(env,'/api/award?id=zz')).status===400&&(await call(mk(false),'/api/award?id=2099-pop')).status===503,'年度大賞：格式不對、計數器不能用時老實說');globalThis.fetch=F}
// ---- 直播抽選台（2026-12-31）
{const env=mk(true);env.MOD_TOKEN='mod';const G0=async()=>(await call(env,'/api/stage')).json(),po=(b,t='mod')=>call(env,'/api/stage',P(b,t));
  ok((await po({op:'put',rev:0,s:{a:1},p:null},'')).status===401&&(await po({op:'get'},'nope')).status===401,'抽選台：沒有密碼不能遙控');
  let r=await po({op:'put',rev:0,s:{m:'blind'},p:{g:620}});ok(r.status===200&&(await r.json()).rev===1,'抽選台：遙控寫得進去');
  const t=JSON.stringify(await G0());ok(t==='{"rev":1,"s":{"m":"blind"}}','抽選台：公開畫面拿不到答案（'+t+'）');
  r=await po({op:'put',rev:0,s:{m:'x'},p:{}});const j=await r.json();ok(r.status===409&&j.p.g===620&&(await G0()).rev===1,'抽選台：舊版本的指令不收，回目前的場次');
  r=await(await po({op:'get'},'adm')).json();ok(r.rev===1&&r.p.g===620,'抽選台：重新連線讀得回場次');
  const c=await Promise.all([1,2,3].map(i=>po({op:'put',rev:1,s:{i},p:{}})));ok(c.filter(x=>x.status===200).length===1,'抽選台：兩台同時按只收一個');
  ok((await po({op:'put',rev:2,s:[1],p:{}})).status===400&&(await po('x'.repeat(90001))).status===413&&!env.LIVE.writes.length,'抽選台：亂填擋下、不寫 KV');
  ok((await call(mk(false),'/api/stage')).status===503,'抽選台：計數器不能用時老實說')}
// ---- 互動功能的完整流程
{const env=mk(true);const adm=b=>call(env,'/api/ask/admin',P(b,'adm')).then(r=>r.json()),pub=()=>call(env,'/api/ask').then(r=>r.json());
  await adm({op:'cfg',block:['壞 話']});await ask(env,'5.0.0.1');await call(env,'/api/ask',{...P({box:'ask',t:'這是壞話'}),headers:{'CF-Connecting-IP':'5.0.0.2'}});await call(env,'/api/ask',{...P({box:'ask',t:'廣告',website:'x'}),headers:{'CF-Connecting-IP':'5.0.0.3'}});
  const L=(await adm({op:'list',box:'ask'})).items,q=L.find(x=>x.t==='你好嗎'),w=L.find(x=>x.t==='這是壞話');
  ok(L.length===2&&w.hide&&w.flag==='block'&&!q.hide,'提問：違禁詞自動隱藏，機器人填的不收');ok(!JSON.stringify(await pub()).includes('你好嗎'),'提問：還沒回覆的不會公開');
  await adm({op:'upd',id:q.id,patch:{r:'很好',pub:true}});const W=(await pub()).wall.ask;ok(W.length===1&&W[0].r==='很好'&&!('flag'in W[0]),'提問：回覆並公開後才出現在牆上');
  await adm({op:'upd',id:q.id,patch:{hide:true}});ok(!(await pub()).wall.ask.length,'提問：隱藏後從牆上消失');
  ok((await ask(mk(true,{askcfg:JSON.stringify({boxes:[{id:'ask',title:'關了',open:false,show:true}]})}))).status===403,'提問：箱子關了就不收')}
{const env=mk(true);const kv=env.LIVE,meta=new Map(),put=kv.put;kv.put=async(k,v,o)=>{if(o?.metadata)meta.set(k,o.metadata);return put(k,v)};kv.getWithMetadata=async k=>({value:kv.m.get(k)??null,metadata:meta.get(k)||null});kv.list=async({prefix})=>({keys:[...kv.m.keys()].filter(k=>k.startsWith(prefix)).map(name=>({name,metadata:meta.get(name)})),list_complete:true});
  const v=(k,d,ip)=>call(env,'/api/vote',{...P({id:'t1',k,v:d.repeat(16)}),headers:{'CF-Connecting-IP':ip}});
  ok((await v('a','x','6.0.0.1')).status===403,'投票：還沒開始不能投');
  await call(env,'/api/vote/admin',P({op:'set',poll:{id:'t1',title:'測試',open:true,opts:[{k:'a',n:'A'},{k:'b',n:'B'}]}},'adm'));
  await v('a','x','6.0.0.1');await v('a','x','6.0.0.1');await v('b','y','6.0.0.1');let r=await(await v('b','x','6.0.0.1')).json();
  ok(r.changed&&r.poll.opts.map(o=>o.v).join()==='0,2','投票：一台裝置一票，可以改票（'+r.poll.opts.map(o=>o.v)+'）');ok((await v('zz','x','6.0.0.1')).status===400,'投票：沒有的選項不收');
  r=await(await call(env,'/api/vote/admin',P({op:'close'},'adm'))).json();ok(r.hist[0].opts[1].v===2&&(await v('a','z','6.0.0.9')).status===403,'投票：結算後留下結果、不能再投')}
{const env=mk(true);const d=(px,v,ip,x={})=>call(env,'/api/doodle',{...P({w:16,px,v:v.repeat(16),nick:'<b>小明</b>',...x}),headers:{'CF-Connecting-IP':ip}}),px='1'.repeat(256);
  ok((await d('zz','a','7.0.0.1')).status===400&&(await d('0'.repeat(256),'a','7.0.0.1')).status===400,'塗鴉：格式不對或空白的不收');
  const id=(await(await d(px,'a','7.0.0.1')).json()).id;ok((await d(px,'a','7.0.0.2')).status===429,'塗鴉：同一台裝置 10 分鐘一張');
  const wall=async()=>(await(await call(env,'/api/doodle')).json()).wall;ok(!(await wall()).length,'塗鴉：審核前不公開');
  await call(env,'/api/doodle/admin',P({op:'ok',id},'adm'));const w=await wall();ok(w.length===1&&!/[<>]/.test(w[0].nick),'塗鴉：核准後上牆，暱稱去掉標籤符號');
  await call(env,'/api/doodle/admin',P({op:'del',id},'adm'));ok(!(await wall()).length,'塗鴉：可以從牆上拿掉')}
// ---- 💝 連結 Twitch：網址誰都能開，不能吃掉 KV 寫入額度；代號只能用一次
for(const g of[true,false]){const n=g?'計數器':'備援（沒有計數器）',env=mk(g);env.TWITCH_CLIENT_ID='x';env.TWITCH_CLIENT_SECRET='y';const F=globalThis.fetch;
  const lg=ip=>call(env,'/tw/login?who=l',{headers:{'CF-Connecting-IP':ip}}),cb=st=>call(env,'/tw/cb?code=c&state='+encodeURIComponent(st));
  globalThis.fetch=async u=>String(u).includes('oauth2/token')?Response.json({access_token:'a',refresh_token:'r',expires_in:9}):Response.json({data:[{id:'1',login:'luoluo1030',display_name:'珞珞'}]});
  const r=await lg('10.0.0.'+(g?1:2)),st=new URL(r.headers.get('location')).searchParams.get('state');ok(r.status===302&&st.startsWith('l.'),`${n}：連結 Twitch 照樣轉過去`);
  if(g)ok(!env.LIVE.writes.length,`${n}：打開連結不寫 KV`);
  ok((await cb('l.'+'0'.repeat(32))).status===400&&(await cb('n'+st.slice(1))).status===400,`${n}：亂編的代號不收`);
  const a=(await cb(st)).status,b=(await cb(st)).status;ok(a===200&&b===400&&env.LIVE.writes.includes('subtok:l'),`${n}：代號只能用一次（${a},${b}）`);
  const w0=env.LIVE.writes.length,s=[];for(let i=0;i<100;i++)s.push((await lg('10.0.1.'+(g?1:2))).status);
  ok(s.filter(x=>x===302).length===10&&s[99]===429&&(!g||env.LIVE.writes.length===w0),`${n}：連開 100 次只放行 10 次`);globalThis.fetch=F}
// ---- 🏛 博物館匿名統計
{const env=mk(true),mu=(b,ip='8.0.0.1')=>call(env,'/api/mu',{...P(b),headers:{'CF-Connecting-IP':ip}}).then(r=>r.status),get=async()=>(await(await call(env,'/api/mu',G('adm'))).json()).day;
  const st=await Promise.all([mu({e:['open','play','room:lobby','room:lobby'],m:5}),mu({e:['open','<script>','room:../x','name:小明'],m:-3,id:'abc'})]);
  const D=await get(),k=Object.keys(D);ok(st.join()==='200,200'&&k.length===1&&JSON.stringify(D[k[0]])===JSON.stringify({open:2,play:1,'room:lobby':1,min:5}),'博物館統計：同時送也加得對，名單外的事件和欄位都丟掉');
  ok(await mu({e:['亂寫']})===400&&await mu('不是 JSON')===400&&await mu({e:['open'],x:'x'.repeat(3000)})===413,'博物館統計：格式不對的不收');
  ok(!env.LIVE.writes.length&&!JSON.stringify([...env.GUARD.I.mu.st.m]).includes('8.0.0'),'博物館統計：不寫 KV、不存 IP');
  let n=0;for(let i=0;i<40;i++)if(await mu({e:['open']},'8.0.0.2')===429)n++;ok(n===10,'博物館統計：同一個 IP 10 分鐘最多 30 次');
  const g=env.GUARD.I.mu.st.m;g.clear();for(let i=0;i<95;i++)g.set('mu:2020-'+String(1+Math.floor(i/28)).padStart(2,'0')+'-'+String(1+i%28).padStart(2,'0'),{open:1});await mu({e:['open']},'8.0.0.3');ok(g.size===90,'博物館統計：只留 90 天（'+g.size+'）');
  ok((await call(mk(false),'/api/mu',P({e:['open']}))).status===200,'博物館統計：沒有計數器時安靜略過')}
const spc=(env,p)=>sp.default.fetch(new Request('https://s.test'+p),env,{});
{const E={CLIENT_ID:'i',CLIENT_SECRET:'s'};ok((await spc(E,'/login?who=luo')).status===403&&(await spc(E,'/callback?code=1')).status===403,'Spotify 授權頁平常是關的');
  const r=await spc({...E,SETUP:'1'},'/login?who=nor');ok(r.status===302&&r.headers.get('location').includes('accounts.spotify.com'),'SETUP=1 時可以重新授權');
  const F=globalThis.fetch;globalThis.fetch=async()=>Response.json({refresh_token:'SECRET</script>'});const c=await spc({...E,SETUP:'1'},'/callback?code=1&state=nor'),h=await c.text();globalThis.fetch=F;
  ok(h.includes('RT_NOR')&&!h.split('<script>')[0].includes('SECRET')&&!h.includes('SECRET</script>'),'授權成功後憑證不直接顯示，按複製才拿得到');ok(c.headers.get('cache-control')==='no-store','授權結果不會被快取');
  const m=h.match(/<script>([\s\S]*)<\/script>/)[1];let copied;const el={};new Function('document','navigator',m)({getElementById:()=>el},{clipboard:{writeText:async t=>{copied=t}}});await el.onclick();ok(copied==='SECRET</script>','複製到的內容正確')}
// ---- Spotify 次數限制（2026-12-26）
{const E={CLIENT_ID:'i',CLIENT_SECRET:'s',RT_LUO:'a',RT_NOR:'b'},F=globalThis.fetch,N=Date.now;let t=1e12,calls=[],lim=0,bad=0,song='A',rec='A';Date.now=()=>t;
  const T=n=>({name:n,artists:[{name:'X'}],external_urls:{spotify:'https://open.spotify.com/'+n}});
  globalThis.fetch=async u=>{u=String(u);if(u.includes('/api/token'))return Response.json({access_token:'t',expires_in:3600});calls.push(u);if(bad)return new Response('',{status:500});if(lim)return new Response('',{status:429,headers:lim>1?{'Retry-After':String(lim)}:{}});
    return u.includes('currently')?(song?Response.json({is_playing:true,currently_playing_type:'track',item:T(song)}):new Response(null,{status:204})):Response.json({items:[{track:T(rec),played_at:'2026-12-26T00:00:00Z'}]})};
  const m=new Map(),store={get:async k=>structuredClone(m.get(k)),put:async(k,v)=>{store.w++;m.set(k,structuredClone(v))},w:0};let hub=new sp.Hub({storage:store},E);const go=async()=>(await hub.fetch()).json(),n=()=>calls.splice(0).length;
  await Promise.all([go(),go(),go()]);ok(n()===4,'Spotify：三個人同時來也只問一輪');await go();ok(n()===0,'Spotify：15 秒內不重問');
  t+=16e3;await go();ok(n()===0,'Spotify：在聽歌時 30 秒內不重問');t+=16e3;await go();ok(n()===2,'Spotify：平常只問正在聽');const w=store.w;t+=31e3;await go();n();ok(store.w===w,'Spotify：內容沒變就不寫入');song='B';rec='B';t+=31e3;const b=await go();ok(n()===4&&b.people[0].recent[0].name==='B','Spotify：換歌時馬上更新最近聽過');
  song='';t+=31e3;let q=await go();ok(n()===4&&!q.people[0].now&&!q.people[0].err,'Spotify：停播時更新一次最近聽過');for(let i=0;i<3;i++){t+=15e3;await go()}ok(n()===0,'Spotify：沒在聽歌時 60 秒內不重問');
  for(let i=0;i<240;i++){t+=15e3;await go()}{const c=n();ok(c<=150,`Spotify：沒人聽歌時一小時最多問 150 次（${c}）`)}
  song='B';t+=61e3;await go();n();for(let i=0;i<240;i++){t+=15e3;await go()}{const c=n();ok(c<=270,`Spotify：兩人都在聽歌時一小時最多問 270 次（${c}）`)}
  bad=1;t+=31e3;q=await go();const b1=n();t+=16e3;q=await go();ok(b1===2&&n()===0&&q.people[0].err==='spotify:500'&&q.people[0].recent.length===1,'Spotify：對方當機時也隔 60 秒才再試');bad=0;t+=61e3;await go();n();
  lim=600;t+=31e3;let d=await go();ok(n()===1&&d.people.every(p=>p.err==='spotify:429'&&p.stale&&!p.now&&p.recent.length===1)&&d.retry===t+601e3,'Spotify：被擋時停手，兩人都給上一次的紀錄');
  hub=new sp.Hub({storage:store},E);t+=300e3;d=await go();ok(n()===0&&d.people[1].recent[0].name==='B','Spotify：重新部署後仍記得要等多久和上一次的紀錄');
  lim=0;t+=302e3;d=await go();ok(n()>0&&!d.people[0].err&&!d.retry&&d.people[0].now.name==='B','Spotify：時間到自動恢復');
  lim=1;t+=31e3;d=await go();const g1=d.retry-t;t+=g1+1;n();d=await go();ok(g1===61e3&&d.retry-t===121e3,'Spotify：沒說要等多久時，越等越久');
  lim=0;const env={...E,HUB:{idFromName:x=>x,get:()=>({fetch:()=>{throw new Error('壞了')}})}};d=await(await sp.default.fetch(new Request('https://s.test/api'),env,{})).json();ok(d.people[0].recent.length===1,'Spotify：Hub 壞掉時退回自己問');
  globalThis.fetch=F;Date.now=N}
console.log(fails?`${fails} 項沒過`:'全部通過');process.exit(fails?1:0);
