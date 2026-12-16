// 執行：node tools/phase0/test-fw-core.js（不需安裝套件）
const assert=require('assert');const fs=require('fs');
globalThis.location={search:''};globalThis.window=globalThis;globalThis.document=undefined;
new Function(fs.readFileSync(__dirname+'/fw-core.js','utf8'))();
const {norm,ratings,from}=window.FW;
// 評分 Fallback
assert.deepStrictEqual(ratings({rating:8}),{luoluo:8,noreen:8,luoluo_comment:'',noreen_comment:''});
assert.strictEqual(ratings({ratings:{luoluo:9,noreen:6.5}}).noreen,6.5);
assert.deepStrictEqual(ratings({},[{r:5,who:'珞珞',s:'讚'},{r:3,who:'伍輪全員',s:'普'}]),{luoluo:10,noreen:6,luoluo_comment:'讚',noreen_comment:'普'});
assert.deepStrictEqual(ratings(null),{luoluo:null,noreen:null,luoluo_comment:'',noreen_comment:''});
// 遊戲狀態
for(const [a,b] of [['遊玩中','playing'],['暫停中','playing'],['已破關','completed'],['全成就','completed'],['棄坑','dropped'],['想玩','planned']])
  assert.strictEqual(norm.game({n:'x',id:1},{progress:{st:a}}).status,b);
assert.strictEqual(norm.game({n:'x',id:1,h:120}).play_hours,2);
assert.strictEqual(norm.game({}).title,'');
// 黑膠
const v=norm.vinyl({t:'A',d:[{c:'#161616'}]});assert.strictEqual(v.disc_style,'black');assert.strictEqual(v.owner,'duo');
assert.strictEqual(norm.vinyl({d:[{c:'#2a9d8f'}]}).disc_style,'custom_gradient');
assert.strictEqual(norm.vinyl({shop:'THT'}).shop,undefined); // 私人欄位不外流
// 歌回
const s=norm.song({t:'勇者',l:'日文',who:'諾琳',p:[{d:'2026-01-01'}]});
assert.strictEqual(s.romaji,'');assert.strictEqual(s.language,'JP');assert.strictEqual(s.singer,'noreen');assert.strictEqual(s.vod_timestamps[0].is_valid,false);
// 許願
assert.strictEqual(norm.wish({n:'a',st:'不考慮'}).public_status,'hidden');
assert.strictEqual(norm.wish({n:'a'}).public_status,'reviewing');
assert.strictEqual(norm.wish({n:'a',pub:false}).public_status,'hidden');
assert.strictEqual(norm.wish({n:'a',appid:620}).steam_url,'https://store.steampowered.com/app/620/');
assert.strictEqual(from({WL:[{n:'a',st:'不考慮'},{n:'b'}]}).publicWishes.length,1);
// updated_at
assert.strictEqual(norm.vinyl({at:0}).updated_at,null);
assert.strictEqual(norm.game({id:1,last:'2026-12-10'}).updated_at,'2026-12-10T00:00:00+08:00');
// live
assert.strictEqual(norm.live(undefined).channels.noreen.is_live,false);
// Phase 2：伍輪鑑定推薦購買優先、時間軸
assert.strictEqual(ratings({},[{r:2,who:'珞珞',sc:{buy:9}}]).luoluo,9);
assert.deepStrictEqual(window.FW.parseTs('01:12:30 勇者'),{sec:4350,rest:'勇者'});
assert.deepStrictEqual(window.FW.parseTs('12:05 - 小幸運'),{sec:725,rest:'小幸運'});
assert.strictEqual(window.FW.parseTs('沒有時間').sec,null);
assert.strictEqual(window.FW.vodAt('https://www.youtube.com/watch?v=abc',4350),'https://www.youtube.com/watch?v=abc&t=4350s');
assert.strictEqual(window.FW.vodAt('https://www.twitch.tv/videos/123',4350),'https://www.twitch.tv/videos/123?t=1h12m30s');
console.log('fw-core：全部通過');
