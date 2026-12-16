if(window.FW?.mock&&FAN&&typeof FAN==='object'){/* ?mock=true：Phase 4 假資料（不會寫入任何地方） */
  const pad=n=>String(n).padStart(2,'0');const t=new Date(Date.now()+3*36e5+8*36e5);const at=`${t.getUTCFullYear()}-${pad(t.getUTCMonth()+1)}-${pad(t.getUTCDate())} ${pad(t.getUTCHours())}:00`;
  FAN.memes=[{w:'蛋腸',d:'基隆以外的鄉下人吃不到的人間美味',c:'https://www.youtube.com/watch?v=dQw4w9WgXcQ'},{w:'南部',d:'基隆以南都是南部'}];
  FAN.art=[{img:'https://example.com/mock-art-1.jpg',by:'MOCK 繪師 A',u:'https://example.com/a',t:'猩猩與大狼'},{img:'https://example.com/mock-art-2.jpg',by:'MOCK 繪師 B',t:'糞作鑑定所'}];
  FAN.loot=[{t:'MOCK 手機桌布',d:'公開領取',u:'https://example.com/wallpaper'},{t:'MOCK 會員限定音檔',d:'密碼是 fifth',enc:'MOCK'}];
  FAN.events=[{at,t:'MOCK 伍輪三週年企劃',d:'開台抽獎＋雙人連線'}];
  FAN.egg={msg:'MOCK 彩蛋：你真的很閒 🤫',word:'伍輪萬歲'};
  if(Array.isArray(DAYS)){const d=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(new Date()).slice(5);DAYS.push({t:'MOCK 紀念日',md:d,k:'anniv'})}
  window.FW.crypt?.seal('https://example.com/members-only','fifth').then(x=>{const l=FAN.loot.find(v=>v.enc==='MOCK');if(l)l.enc=x})}
