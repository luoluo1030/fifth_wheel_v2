/* fw-core：Phase 0 共用資料層（前台 index.html 與後台 admin.html 內嵌同一份）
   1. FW.norm.*：把舊欄位正規化成 SCHEMA_REFERENCE 的新結構，缺欄位一律給預設值（Fallback）
   2. ?mock=true：提供內建假資料（FW.MOCK，舊格式，現有畫面可直接顯示）
   只讀不寫：不會改動原本的資料陣列，除非是 mock 模式由 FW.injectMock 注入假資料 */
(()=>{
  let Q;try{Q=new URLSearchParams(location.search)}catch(e){Q=new URLSearchParams('')}
  const mock=Q.get('mock')==='true';

  /* ---- 小工具 ---- */
  const str=v=>v==null?'':String(v).trim();
  const num=(v,d=null)=>{const n=typeof v==='number'?v:parseFloat(v);return Number.isFinite(n)?n:d};
  const arr=v=>Array.isArray(v)?v:[];
  const round1=n=>Math.round(n*10)/10;
  // 成員：中文名、舊代號 l / n / w、新鍵名都能對應到 luoluo / noreen / duo
  const WHO={'珞珞':'luoluo','諾琳':'noreen',l:'luoluo',n:'noreen',w:'duo',luoluo:'luoluo',noreen:'noreen',duo:'duo'};
  const who2key=w=>{const s=str(w);return WHO[s]??(/^伍輪|全員/.test(s)?'duo':null)};
  // 時間戳：數字（Date.now()）、YYYY-MM-DD、ISO 字串都接受；全部無效回傳 null
  const ts=(...c)=>{for(const v of c){
      if(typeof v==='number'&&Number.isFinite(v)&&v>0)return new Date(v).toISOString();
      if(typeof v!=='string')continue;const s=v.trim();
      if(/^\d{4}-\d{2}-\d{2}$/.test(s))return s+'T00:00:00+08:00';
      if(/^\d{4}-\d{2}-\d{2}T/.test(s)&&!Number.isNaN(Date.parse(s)))return s}
    return null};

  /* ---- 對照表 ---- */
  const GAME_STATUS={'遊玩中':'playing','暫停中':'playing','已破關':'completed','全成就':'completed','棄坑':'dropped','想玩':'planned'};
  const GAME_STATUS_OK=new Set(['playing','completed','planned','dropped']);
  const LANG={'中文':'ZH','台語':'ZH','日文':'JP','英文':'EN','粵語':'YUE','韓文':'KR'}; // 台語暫歸 ZH（Schema 沒有台語代碼）
  const LANG_OK=new Set(['ZH','JP','EN','YUE','KR']);
  const DISC_OK=new Set(['black','blue_translucent','emerald_cobalt','splatter','clear','custom_gradient']);
  const WISH_STATUS={'不考慮':'hidden','考慮中':'reviewing','收到了':'reviewing','排進週表':'scheduled','練習中':'scheduled','下次歌回':'scheduled','已受苦':'completed','已唱':'completed'};
  const WISH_OK=new Set(['hidden','reviewing','scheduled','completed']);
  const WISH_CAT=new Set(['game','kuso_pitch','song','project']);
  const PROF_OK=new Set(['signature','practicing','sealed']);

  // 舊碟片只有顏色 hex：很暗算經典黑膠，其他算自訂色
  const discFromHex=h=>{const m=/^#?([0-9a-f]{6})$/i.exec(str(h));if(!m)return'black';
    const n=parseInt(m[1],16),r=n>>16,g=n>>8&255,b=n&255;return (0.299*r+0.587*g+0.114*b)<48?'black':'custom_gradient'};

  /* ---- 雙人評分 ----
     優先順序：新版 ratings 物件 → 舊版單一 rating（兩人同分）→ 舊評論陣列 RV（r 為 1–5 分，×2 換算成 10 分制） */
  function ratings(src,reviews){
    const o=src?.ratings;
    if(o&&typeof o==='object')return{luoluo:num(o.luoluo),noreen:num(o.noreen),luoluo_comment:str(o.luoluo_comment),noreen_comment:str(o.noreen_comment)};
    const one=num(src?.rating);
    if(one!=null)return{luoluo:one,noreen:one,luoluo_comment:'',noreen_comment:''};
    const out={luoluo:null,noreen:null,luoluo_comment:'',noreen_comment:''};const duo={};
    for(const r of arr(reviews)){const k=who2key(r?.who);if(!k)continue;
      // 有伍輪鑑定的「推薦購買」（0–10）就用它，否則用推薦度 r（1–5）×2
      const buy=num(r?.sc?.buy),s=num(r?.r);if(buy==null&&s==null)continue;
      const v=buy??round1(s*2),c=str(r?.s);
      if(k==='duo'){duo.v??=v;duo.c??=c}else{out[k]=v;out[k+'_comment']=c}}
    // 「伍輪全員」的評論：哪位成員沒有個人評分，就同時填進去
    if(duo.v!=null)for(const k of ['luoluo','noreen'])if(out[k]==null){out[k]=duo.v;out[k+'_comment']=duo.c}
    return out}

  /* ---- 各資料類型 ---- */
  const norm={
    // g：前台 G / G2 的遊戲（n,id,h=分鐘,t）或新版 games.json 項目
    // ctx.reviews：該遊戲的 RV 評論陣列；ctx.progress：該遊戲的 GP 進度；ctx.hasCover(id)
    game(g,ctx={}){
      const appid=num(g?.steam_appid??g?.id);const p=ctx.progress??null;
      const st=g?.status??p?.st;const h=num(g?.h);
      const cover=g?.cover??(appid!=null&&ctx.hasCover?.(appid)?{thumb:`covers/${appid}.jpg`,full:`covers/${appid}.jpg`}:null);
      return{
        id:str(g?.id).startsWith('game_')?g.id:(appid!=null?'game_'+appid:null),
        steam_appid:appid,
        title:str(g?.title??g?.n),
        franchise:g?.franchise??null,
        status:GAME_STATUS_OK.has(st)?st:(GAME_STATUS[st]??(h>0?'playing':'planned')),
        is_kuso:g?.is_kuso??false,
        play_hours:num(g?.play_hours)??(h!=null?round1(h/60):0),
        platforms:arr(g?.platforms).length?g.platforms:['PC','Steam'],
        tags:arr(g?.tags??g?.t),
        cover:{thumb:cover?.thumb??null,full:cover?.full??cover?.thumb??null},
        ratings:ratings(g,ctx.reviews),
        spotify_uri:g?.spotify_uri??null,
        vod_url:g?.vod_url??null,
        featured_in_wrapped:g?.featured_in_wrapped??false,
        progress:p?{percent:num(p.pc,0),where:str(p.where),who:who2key(p.who)??'duo'}:null,
        updated_at:ts(g?.updated_at,p?.at,p?.d,g?.last)}},

    // v：前台 VN / 後台 vinyl（t,a,f,b,y,fmt,gn,intro,d:[{a,b,c}]）
    // 注意：shop（購入通路）屬私人帳本，不放進公開結構
    vinyl(v){
      const d=arr(v?.d);const ds=v?.disc_style;
      return{
        id:str(v?.id)||null,
        title:str(v?.title??v?.t),
        artist:str(v?.artist??v?.a),
        franchise:v?.franchise??null,
        release_year:num(v?.release_year??v?.y),
        disc_count:num(v?.disc_count)??(d.length||1),
        disc_style:DISC_OK.has(ds)?ds:discFromHex(d[0]?.c),
        edition_note:str(v?.edition_note??v?.fmt),
        owner:['luoluo','noreen','duo'].includes(v?.owner)?v.owner:(who2key(v?.who)??'duo'),
        tags:arr(v?.tags).length?v.tags:str(v?.gn).split('/').map(s=>s.trim()).filter(Boolean),
        images:{front:v?.images?.front??v?.f??null,back:v?.images?.back??v?.b??null,disc:v?.images?.disc??d[0]?.a??null,thumb:v?.images?.thumb??v?.images?.front??v?.f??null},
        spotify_uri:v?.spotify_uri??null,
        recommended_track:v?.recommended_track??null,
        story_note:str(v?.story_note??v?.intro),
        updated_at:ts(v?.updated_at,v?.at)}},

    // s：前台 SG（t,a,l,who,g,p:[{d,u}]）/ 後台 songs（perf 取代 p）
    song(s){
      const perf=arr(s?.vod_timestamps).length?null:arr(s?.p??s?.perf);
      const lang=LANG_OK.has(s?.language)?s.language:(LANG[s?.l]??null);
      return{
        id:str(s?.id)||null,
        title:str(s?.title??s?.t),
        romaji:str(s?.romaji),
        artist:str(s?.artist??s?.a),
        language:lang,
        singer:who2key(s?.singer??s?.who)??'duo',
        proficiency:PROF_OK.has(s?.proficiency)?s.proficiency:'signature',
        tags:arr(s?.tags??s?.g),
        spotify_uri:s?.spotify_uri??null,
        vod_timestamps:perf?perf.map(x=>({date:str(x?.d),url:str(x?.u)||null,is_valid:x?.is_valid??!!str(x?.u)})):s.vod_timestamps}},

    // w：前台 WL（遊戲許願，n,st,v,src,note）/ RQ（點歌，t,a,st,v）/ 新版 wishes.json
    wish(w,kind='game'){
      const st=w?.public_status;const src=str(w?.steam_url??w?.src);
      return{
        id:str(w?.id)||null,
        category:WISH_CAT.has(w?.category)?w.category:kind,
        title:str(w?.title??w?.n??w?.t),
        steam_url:/^https:\/\/store\.steampowered\.com\//.test(src)?src:(num(w?.appid)!=null?`https://store.steampowered.com/app/${num(w.appid)}/`:null),
        estimated_pain_hours:w?.estimated_pain_hours??null,
        reason:str(w?.reason??w?.note),
        submitter_name:str(w?.submitter_name),
        public_status:WISH_OK.has(st)?st:(WISH_STATUS[w?.st]??(w?.pub===false?'hidden':'reviewing')),
        votes:num(w?.v,0),
        created_at:ts(w?.created_at,w?.at,w?.d)}},

    // live_status.json：缺任何一層都補預設
    live(x){
      const ch=k=>{const c=x?.channels?.[k];return{is_live:c?.is_live??false,title:str(c?.title),game_name:str(c?.game_name),viewer_count:num(c?.viewer_count,0),twitch_login:str(c?.twitch_login)||(k==='luoluo'?'luoluo1030':'noreen_cani')}};
      const r=x?.recharge_mode;
      return{last_synced:ts(x?.last_synced),
        recharge_mode:{active:r?.active??false,title:str(r?.title),message:str(r?.message),return_date:r?.return_date??null,postcard_image:r?.postcard_image??null},
        channels:{luoluo:ch('luoluo'),noreen:ch('noreen')}}}
  };

  /* ---- 一次正規化整批舊資料：FW.from({G,RV,GP,SG,VN,WL,RQ,hasCover}) ---- */
  function from(src={}){
    const byId=(list,key='id')=>{const m=new Map();for(const x of arr(list)){const k=x?.[key];if(k==null)continue;if(!m.has(k))m.set(k,[]);m.get(k).push(x)}return m};
    const rv=byId(src.RV),gp=byId(src.GP);
    const games=[...arr(src.G),...arr(src.G2)].filter(Boolean).map(g=>norm.game(g,{reviews:rv.get(g.id),progress:gp.get(g.id)?.[0],hasCover:src.hasCover}));
    const wishes=[...arr(src.WL).map(w=>norm.wish(w,'game')),...arr(src.RQ).map(w=>norm.wish(w,'song'))];
    return{
      games,
      vinyl:arr(src.VN).filter(Boolean).map(norm.vinyl),
      songs:arr(src.SG).filter(Boolean).map(norm.song),
      wishes,
      publicWishes:wishes.filter(w=>w.public_status!=='hidden')}}

  /* ---- ?mock=true 假資料（舊格式，讓現有畫面直接顯示） ---- */
  const today=new Date().toISOString().slice(0,10);
  const MOCK={
    reviews:[
      {id:1966720,r:5,f:2,s:'語音距離系統神設計，隊友突然沒聲音超好笑。',t:'',who:'珞珞',d:today},
      {id:1966720,r:3,f:1,s:'被大眼怪追的時候真的會心臟病發。',t:'',who:'諾琳',d:today}],
    progress:[{id:1966720,st:'遊玩中',pc:45,who:'伍輪全員',where:'第三顆衛星',d:today}],
    songs:[
      {id:'song_mock_yuusha',t:'勇者',romaji:'Yuusha',a:'YOASOBI',l:'日文',who:'伍輪全員',g:['動畫歌'],p:[{d:today,u:'https://www.youtube.com/watch?v=mock&t=4350s'}]},
      {id:'song_mock_xiaoxingyun',t:'小幸運',a:'田馥甄',l:'中文',who:'諾琳',g:['華語'],p:[{d:today}]}],
    vinyl:[{id:'vin_mock_01',t:'模擬專輯（mock）',a:'FIFTH WHEEL',f:'vinyl/018ee5d8268bc8c711d6b923ede39357.jpg',b:'vinyl/03c46e2a0b663b7714c5545ec3428821.jpg',y:'2026',fmt:'限定雙色彩膠 180g',gn:'動畫原聲帶 / 管弦樂',intro:'這是 ?mock=true 的測試黑膠。',d:[{a:'vinyl/05b9bf86f128047cec2b3a9c179cdce5.jpg',b:'',c:'#2a9d8f'}]}],
    wishes:[
      {id:'wish_mock_01',n:'某款超難操作登山模擬器',st:'排進週表',v:12,src:'https://store.steampowered.com/app/123456/',note:'想看兩人綁在一起摔下山谷！'},
      {id:'wish_mock_02',n:'被隱藏的許願（不應出現在前台）',st:'不考慮',v:99}],
    requests:[{id:'req_mock_01',t:'夜に駆ける',a:'YOASOBI',st:'練習中',v:7}],
    live:{last_synced:new Date().toISOString(),channels:{luoluo:{is_live:true,title:'【模擬開台】mock 測試中',game_name:'Lethal Company',viewer_count:42,twitch_login:'luoluo1030'},noreen:{is_live:false,twitch_login:'noreen_cani'}}},
    spotify:{people:[{who:'珞珞',ok:true,now:{name:'勇者（mock）',artist:'YOASOBI',url:'',img:''},recent:[]},{who:'諾琳',ok:false}]}
  };
  // 把假資料推進現有的資料陣列（只在 mock 模式執行）
  function injectMock(t={}){
    if(!mock)return false;
    const push=(a,b)=>{if(Array.isArray(a))a.push(...structuredClone(b))};
    push(t.RV,MOCK.reviews);push(t.GP,MOCK.progress);push(t.SG,MOCK.songs);push(t.VN,MOCK.vinyl);push(t.WL,MOCK.wishes);push(t.RQ,MOCK.requests);
    return true}

  const badge=text=>{if(!mock)return;const go=()=>{if(document.getElementById('fw-mock'))return;const b=document.createElement('div');b.id='fw-mock';b.className='fw-mock';b.setAttribute('role','status');b.textContent=text;document.body.append(b)};document.body?go():addEventListener('DOMContentLoaded',go)};

  /* ---- Phase 2：VOD 時間軸（01:12:30 歌名 → 秒數＋帶時間的連結） ---- */
  function parseTs(line){const m=/^\s*\[?((\d{1,2}):)?(\d{1,2}):(\d{2})\]?\s*[-–—|：:]?\s*(.*)$/.exec(str(line));
    if(!m)return{sec:null,rest:str(line)};return{sec:(+(m[2]||0))*3600+(+m[3])*60+(+m[4]),rest:m[5].trim()}}
  function vodAt(u,sec){try{const x=new URL(u);
      if(/(^|\.)twitch\.tv$/.test(x.hostname)){const h=Math.floor(sec/3600),m=Math.floor(sec%3600/60),s2=sec%60;x.searchParams.set('t',`${h}h${m}m${s2}s`)}
      else if(/youtu\.?be/.test(x.hostname)){x.searchParams.set('t',sec+'s')}
      else return u;
      return x.toString()}catch(e){return u}}

  window.FW={mock,norm,ratings,from,who2key,ts,MOCK,injectMock,badge,parseTs,vodAt};
})();

/* 前台 mock：攔截外部 API（Twitch 開台偵測、Spotify），改回傳假資料，不連外 */
if(FW.mock){const real=window.fetch.bind(window);const SPW_RE=/fw-spotify\.[^/]+\/api/;
  window.fetch=async(u,o)=>{const url=String(u?.url??u);
    const m=/decapi\.me\/twitch\/uptime\/(\w+)/.exec(url);
    if(m)return new Response(FW.MOCK.live.channels.luoluo.twitch_login===m[1]?'1 hour, 23 minutes':'offline',{status:200});
    if(SPW_RE.test(url))return new Response(JSON.stringify(FW.MOCK.spotify),{status:200,headers:{'content-type':'application/json'}});
    return real(u,o)};
  FW.badge('🧪 Mock 模式：目前是假資料（模擬開台中）')}
