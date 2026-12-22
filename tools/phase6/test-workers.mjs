// 兩支 Cloudflare Worker 的測試（假 KV、假計數器，不連網）。用法：node tools/phase6/test-workers.mjs
import{readFileSync,writeFileSync,mkdtempSync}from'fs';import{tmpdir}from'os';import{join,dirname}from'path';import{fileURLToPath,pathToFileURL}from'url';
const ROOT=join(dirname(fileURLToPath(import.meta.url)),'../..'),T=mkdtempSync(join(tmpdir(),'fww-'));
const load=async n=>{const f=join(T,n+'.mjs');writeFileSync(f,readFileSync(join(ROOT,n,'worker.js')));return import(pathToFileURL(f).href)};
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
const spc=(env,p)=>sp.default.fetch(new Request('https://s.test'+p),env,{});
{const E={CLIENT_ID:'i',CLIENT_SECRET:'s'};ok((await spc(E,'/login?who=luo')).status===403&&(await spc(E,'/callback?code=1')).status===403,'Spotify 授權頁平常是關的');
  const r=await spc({...E,SETUP:'1'},'/login?who=nor');ok(r.status===302&&r.headers.get('location').includes('accounts.spotify.com'),'SETUP=1 時可以重新授權');
  const F=globalThis.fetch;globalThis.fetch=async()=>Response.json({refresh_token:'SECRET</script>'});const c=await spc({...E,SETUP:'1'},'/callback?code=1&state=nor'),h=await c.text();globalThis.fetch=F;
  ok(h.includes('RT_NOR')&&!h.split('<script>')[0].includes('SECRET')&&!h.includes('SECRET</script>'),'授權成功後憑證不直接顯示，按複製才拿得到');ok(c.headers.get('cache-control')==='no-store','授權結果不會被快取');
  const m=h.match(/<script>([\s\S]*)<\/script>/)[1];let copied;const el={};new Function('document','navigator',m)({getElementById:()=>el},{clipboard:{writeText:async t=>{copied=t}}});await el.onclick();ok(copied==='SECRET</script>','複製到的內容正確')}
console.log(fails?`${fails} 項沒過`:'全部通過');process.exit(fails?1:0);
