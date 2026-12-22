/* fw-i18n：中英切換（整頁）
   做法：把中文文字節點換成英文，原文記在節點上，切回中文就還原。
   先查下面的手寫字典 D，再查 i18n/en.json（GitHub Action 用 DeepL 預先翻好的快取），都沒有就保持中文。
   粉絲投稿這類使用者內容加 data-noi18n，不會被換掉 */
(()=>{
  const FW=window.FW;const LK='fw-lang-v1';
  const D={
    '☰ 選單':'☰ Menu','✕ 收起':'✕ Close','首頁':'Home','實況中心':'Live','📅 週表':'📅 Schedule','📺 直播卡片':'📺 Live cards','🖥 多視角':'🖥 Multi-view','🎬 精華':'🎬 Clips',
    '雙人圖鑑庫':'Archive','博物館':'Museum','博物館子選單':'Museum submenu','🏛 博物館大廳':'🏛 Museum lobby','🎮 遊戲收藏館':'🎮 Game gallery','遊戲收藏館':'Game gallery','🎤 歌回典藏廳':'🎤 Karaoke hall','💿 黑膠收藏間':'💿 Vinyl room','🐾 小夥伴起居室':'🐾 Pets\' lounge','歌回典藏廳':'Karaoke hall','黑膠收藏間':'Vinyl room','小夥伴起居室':'Pets\' lounge','← 小夥伴起居室':'← Pets\' lounge','🎮 遊戲圖鑑（含糞作）':'🎮 Games (incl. kusoge)','🎤 歌回圖鑑':'🎤 Karaoke log','💿 黑膠收藏室':'💿 Vinyl room','🐾 動物夥伴圖鑑':'🐾 Pets','🏛 像素博物館':'🏛 Pixel museum',
    '音樂動態':'Music','粉絲互動':'Fans','關於與專案':'About','🦍🐺 關於伍輪':'🦍🐺 About us','🛠 專案與伺服器':'🛠 Projects','商務與連結':'Business','🤝 合作':'🤝 Work with us','🔗 連結':'🔗 Links','🔒 後台':'🔒 Admin',
    '實況／週表':'Live','圖鑑庫':'Archive','快速搜尋':'Search',
    '合作與委託':'Work with us','遊戲業配、產品業配、聯動都歡迎。猩猩什麼都能玩，只要不是太正常的遊戲。':'Sponsored game streams, product placements and collabs are all welcome. We will play anything, as long as it is not too normal.',
    '遊戲業配':'Sponsored games','實況試玩、短影音':'Live play, short videos','產品業配':'Products','開箱、直播中露出':'Unboxing, on-stream placement','聯動':'Collabs','多人合作、對戰':'Co-op and versus',
    'Media Kit・各平台追蹤數':'Media kit · followers by platform','伍輪全平台合計':'Fifth Wheel, all platforms','🦍 珞珞':'🦍 LuoLuo','🐺 諾琳':'🐺 Noreen',
    '合作流程':'How it works','私訊或來信':'DM or email us','說明品牌、遊戲、時程與預算範圍':'Tell us the brand, game, timeline and budget range','三個工作天內回覆':'Reply within 3 working days','每天早上統一整理來信，不會漏接':'We go through mail every morning, nothing gets lost',
    '確認內容與檔期':'Confirm scope and dates','開台日期、時長、露出方式':'Stream date, length and placement','開台與成效回報':'Stream and report','直播結束後提供觀看數據':'Viewing stats delivered after the stream',
    '信箱聯絡':'Email','複製信箱':'Copy email','來信請附上':'Please include','複製來信範本 Copy template':'Copy template','過往合作':'Past collaborations','受眾輪廓':'Audience','媒體素材包':'Press kit',
    'Logo、頭像、品牌色碼，製作宣傳圖或聯動縮圖都可以直接用。':'Logos, avatars and brand colours, ready for promo art or collab thumbnails.','⬇ 下載全部（ZIP）':'⬇ Download all (ZIP)','Logo、圖示、頭像、色碼':'Logos, icons, avatars, colours','品牌主視覺':'Key visual','網站圖示':'Site icon',
    '關於伍輪':'About Fifth Wheel','伍輪 Fifth Wheel 是一群想輕鬆玩遊戲的實況主。理念只有兩條：':'Fifth Wheel is a group of streamers who just want to have fun with games. Two rules only:','🎮 好玩最重要':'🎮 Fun comes first','🙅 拒絕任何情緒勒索':'🙅 No guilt-tripping, ever',
    '🔴 直播中':'🔴 Live now','珞珞':'LuoLuo','糞作與模擬器擔當':'Kusoge and simulator specialist','暱稱':'Nicknames','下次開台':'Next stream','這週還沒排':'Not scheduled yet','諾琳．凱尼路普斯':'Noreen Canilupus','歌唱擔當':'Lead singer',
    '實況夥伴':'Stream buddies','常一起開台、一起被遊戲折磨的好朋友，點進去追蹤他們。':'Friends who often stream and suffer through games with us. Go follow them!','也可以叫':'Also known as','唱歌・打咚咚':'Singing · rhythm games','繪圖與 Live2D':'Art and Live2D',
    /* Phase 5 新區塊 */
    '重點數字':'At a glance','全平台追蹤':'Total followers','平均同時觀看':'Avg. concurrent viewers','公開合作案例':'Public case studies','場':'streams',
    '📨 合作詢問信產生器':'📨 Inquiry builder','勾選需求，自動幫你寫好一封詢問信。':'Pick what you need and we will draft the email for you.','品牌／窗口':'Brand / contact','遊戲或產品名稱':'Game or product','合作形式（可複選）':'Collaboration type (pick any)',
    '單人試玩':'Solo playthrough','雙人試玩':'Duo playthrough','精華授權':'Clip licensing','社群開箱':'Social unboxing','聯動企劃':'Collab event',
    '預計月份':'Preferred month','預算範圍':'Budget range','尚未決定':'Not decided','其他說明':'Notes','產生詢問信':'Draft email','複製詢問信':'Copy email text','用 Email 寄出':'Open in email app',
    '尚有餘裕':'Available','檔期緊湊':'Filling up','已滿檔':'Fully booked','歡迎來信洽詢':'Email us to check',
    '❓ 合作常見問題':'❓ FAQ','🎮 獨立遊戲開發者投遞':'🎮 Indie developers','歡迎丟遊戲給我們！填完會寄到合作信箱，我們看過會回覆。':'Send us your game! This goes to our business inbox and we will reply after a look.',
    '遊戲名稱':'Game title','商店或試玩連結':'Store or demo link','你的聯絡方式':'How to reach you','想跟我們說的話':'Message','送出投遞':'Send','測試序號請不要填在這裡，我們回覆後再用私訊或信件給。':'Please do not paste test keys here. We will ask for them privately after we reply.',
    '🚧 籌備中':'🚧 Coming soon','有展品之後就會回到上面的選單。':'These rooms join the menu once they have something on display.','找不到這一頁，先帶你回首頁。':'We could not find that page, so here is the home page.',
    '📅 訂閱行事曆':'📅 Subscribe to the calendar','追隨珞珞':'Follow LuoLuo','追隨諾琳':'Follow Noreen','這週的週表還沒公布':'This week\'s schedule is not out yet','伍輪這週休假中':'Fifth Wheel is off this week','排好會馬上更新在這裡。先追隨 Twitch 或訂閱行事曆，開台就不會錯過。':'It will show up here as soon as it is ready. Follow us on Twitch or subscribe to the calendar so you do not miss a stream.','休息一下，很快就回來。':'Taking a short break. Back soon.',
    '走進大廳逛逛：兩層樓、14 間展間，跟館長珞珞、諾琳聊天，調查展品，摸摸小夥伴（豆包很難摸到）。每走進一間就蓋一個章，集滿 10 章可以打開大廳的寶箱。':'Explore two floors and 14 rooms: chat with curators LuoLuo and Noreen, inspect the exhibits and pet the animals (Doubao is hard to catch). Every room you enter earns a stamp, and 10 stamps open the treasure chest in the lobby.',
    '全部一起看':'Show all together',
    '🎙 設備與好物':'🎙 Our gear',
    '↑↓ 選擇・Enter 前往・Esc 關閉\u3000｜\u3000快捷鍵 Ctrl+K／⌘K':'↑↓ Select · Enter Open · Esc Close\u3000|\u3000Shortcut Ctrl+K / ⌘K',
    '歌單由伍輪成員在後台維護，存檔後約 1～2 分鐘自動更新。':'Our song list is kept up to date by the Fifth Wheel team and goes live a minute or two after each change.',
    '週表由伍輪成員在後台維護，存檔後約 1～2 分鐘自動更新。':'Our schedule is kept up to date by the Fifth Wheel team and goes live a minute or two after each change.',
    '全站搜尋':'Search','全站搜尋（Ctrl+K）':'Search (Ctrl+K)','切換主題':'Switch theme','必填':'required','選填':'optional','諾琳':'Noreen','還不確定':'Not sure yet','NT$10,000 以下':'Under NT$10,000','NT$60,000 以上':'Over NT$60,000','預覽':'Preview',
    '品牌與窗口 Brand & contact':'Brand & contact','合作內容（遊戲、產品或聯動）Scope':'Scope (game, product or collab)','希望檔期 Timeline':'Timeline','預算範圍 Budget range':'Budget range','交付需求（直播、短影音、貼文）Deliverables':'Deliverables (stream, short video, posts)',
    '我們接受遊戲業配、產品業配與聯動，不接活動出席。We accept sponsored streams and collabs; no event appearances.':'We accept sponsored streams and collabs; no event appearances.','🌐 中文':'🌐 中文','合作與委託常見問題':'FAQ'};
  const RX=[[/^約 ([\d.]+) 萬$/,(m,a)=>'≈ '+Math.round(+a*10)+'K'],[/^(.+)・(\d+) 個平台合計$/,(m,a,b)=>`${D[a]||a} · ${b} platforms`],[/^數據截至 (\d{4}\/\d{1,2}\/\d{1,2})，每週更新一次。.*$/,(m,a)=>`Data as of ${a}, updated weekly.`],
    [/^([\d.]+)萬$/,(m,a)=>Math.round(+a*10)+'K'],[/^(\d{4})年(\d{1,2})月$/,(m,y,mo)=>`${y}-${mo.padStart(2,'0')}`],[/^(\d{4})年(\d{1,2})月・(.+)$/,(m,y,mo,t)=>`${y}-${mo.padStart(2,'0')} · ${D[t]||t}`]];
  let C=null,cLoad=null;
  const tr=t=>{const k=t.trim();if(!k||!/[㐀-鿿]/.test(k))return null;if(D[k])return t.replace(k,D[k]);if(C){if(typeof C[k]==='string')return t.replace(k,C[k]);const ns=[];let i=0;const tk=k.replace(/#/g,'＃').replace(/\d+(?:[.,:\/]\d+)*/g,m=>{ns.push(m);return'#'+i++});const e=ns.length&&C[tk];if(typeof e==='string')return t.replace(k,e.replace(/#(\d+)/g,(m,j)=>ns[+j]??m))}for(const[r,f]of RX){if(r.test(k))return t.replace(k,k.replace(r,f))}return null};
  const ROOTS='body';const ATTR=['placeholder','aria-label','title'];
  let lang='zh',busy=false,mo=null;
  const walk=root=>{const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('script,style,textarea,[data-noi18n]')?2:1});let n;
    while(n=w.nextNode()){if(lang==='en'){if(n.__zh!=null&&n.nodeValue===n.__en)continue;const v=tr(n.nodeValue);if(v!=null){n.__zh=n.nodeValue;n.__en=v;n.nodeValue=v}}else if(n.__zh!=null){if(n.nodeValue===n.__en)n.nodeValue=n.__zh;delete n.__zh}}
    root.querySelectorAll('['+ATTR.join('],[')+']').forEach(el=>!el.closest('[data-noi18n]')&&ATTR.forEach(a=>{const v=el.getAttribute(a);if(v==null)return;const k='__zh_'+a;
      if(lang==='en'){const t=tr(v);if(t!=null){el[k]=v;el.setAttribute(a,t)}}else if(el[k]!=null){el.setAttribute(a,el[k]);delete el[k]}}))};
  const run=()=>{if(busy)return;busy=true;mo?.disconnect();document.querySelectorAll(ROOTS).forEach(walk);busy=false;if(lang==='en'&&mo)document.querySelectorAll(ROOTS).forEach(r=>mo.observe(r,{subtree:true,childList:true,characterData:true}))};
  const btns=()=>document.querySelectorAll('button[data-fwlang]').forEach(b=>{b.textContent=lang==='en'?'中':'EN';b.title=lang==='en'?'切換成中文':'Switch to English';b.setAttribute('aria-label',b.title)});
  FW.i18n={dict:D,tr,get:()=>lang,
    set(l){lang=l==='en'?'en':'zh';try{localStorage.setItem(LK,lang)}catch(e){}document.documentElement.lang=lang==='en'?'en':'zh-Hant-TW';
      if(lang==='en'&&!mo)mo=new MutationObserver(()=>{clearTimeout(FW.i18n._t);FW.i18n._t=setTimeout(run,60)});
      if(lang==='en'&&!cLoad)cLoad=fetch(new URL('i18n/en.json',document.baseURI),{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(j=>{C=j&&typeof j==='object'?j:{};if(lang==='en')run()}).catch(()=>{C={}});
      run();btns()}};
  document.addEventListener('click',e=>{if(e.target.closest('button[data-fwlang]'))FW.i18n.set(lang==='en'?'zh':'en')});
  // 網址指定的語言（?lang=en／?lang=zh，例如英文分享連結）優先，其次才是這台裝置上次選的
  const q=/[?&]lang=(en|zh)\b/.exec(location.search);let init='zh';try{init=q?q[1]:(localStorage.getItem(LK)||'zh')}catch(e){init=q?q[1]:'zh'}
  FW.i18n._init=init;
})();
