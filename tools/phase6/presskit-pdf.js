// 產生媒體素材包的介紹 PDF（presskit/intro.pdf，A4 一頁）。內容只放不常變的介紹；追蹤數、時數每週會變，連到網站的 Media Kit。
// 用法：npm i @fontsource/noto-sans-tc（字型）→ FONT_DIR=…/node_modules/@fontsource/noto-sans-tc node tools/phase6/presskit-pdf.js → python3 tools/phase6/presskit.py
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),R=path.join(__dirname,'../..'),F=process.env.FONT_DIR;
if(!F)throw new Error('要先設 FONT_DIR');
const im=p=>`data:image/${p.endsWith('webp')?'webp':'png'};base64,${fs.readFileSync(path.join(R,p)).toString('base64')}`;
const css=['400','700','900'].map(w=>fs.readFileSync(path.join(F,w+'.css'),'utf8').replace(/url\(\.\/files\/([^)]+)\)/g,(m,f)=>`url(http://font.test/${f})`)).join('');
const day=new Date(Date.now()+288e5).toISOString().slice(0,10).replace(/-/g,'/'),U='https://luoluo1030.github.io/fifth_wheel_v2/';
const html=`<!doctype html><html lang="zh-Hant"><meta charset="utf-8"><title>伍輪 Fifth Wheel 介紹</title><style>${css}
@page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;width:210mm;height:297mm;font:400 10.5pt/1.7 "Noto Sans TC";color:#3a1d10;background:#fdf3dd;print-color-adjust:exact;-webkit-print-color-adjust:exact;display:flex;flex-direction:column}
header{background:#3a1d10;color:#ffd97a;padding:11mm 14mm 9mm;border-bottom:1.6mm solid #d9a441}h1{margin:0;font-weight:900;font-size:27pt;line-height:1.2}header p{margin:2mm 0 0;font-size:12pt;color:#fff3dc}
main{flex:1;padding:9mm 14mm 0;display:grid;gap:7mm;align-content:start}.m{display:grid;grid-template-columns:1fr 1fr;gap:7mm}.m img{display:block;width:100%;height:62mm;object-fit:contain}.m h2{margin:3mm 0 0;font-size:15pt;line-height:1.35}.m b{color:#8f2430}.m p{margin:1.5mm 0 0}
h3{margin:0 0 1.5mm;font-size:12.5pt;color:#8f2430}ul{margin:0;padding-left:5mm}.c{display:grid;grid-template-columns:1fr 1fr;gap:7mm;border-top:.5mm solid #c69c5e;padding-top:5mm}ol{margin:0;padding-left:5mm}a{color:#8f2430;font-weight:700}
footer{background:#3a1d10;color:#fff3dc;padding:6mm 14mm;display:flex;justify-content:space-between;align-items:center;font-size:9.5pt}footer a{color:#ffd97a;font-size:12pt}</style>
<header><h1>伍輪 FIFTH WHEEL</h1><p>一群想輕鬆玩遊戲的實況主。遊戲業配、產品業配、聯動都歡迎。</p></header>
<main><section class="m"><div><img src="${im('presskit/art-luoluo.png')}" alt="珞珞"><h2>珞珞</h2><b>LuoLuo1030，糞作與模擬器擔當</b><p>什麼遊戲都玩，最愛模擬器類的糞作。風格是有趣加自嘲：遊戲很爛的時候，通常我比遊戲更爛。</p></div>
<div><img src="${im('presskit/art-noreen.png')}" alt="諾琳"><h2>諾琳．凱尼路普斯</h2><b>Noreen Canilupus，歌唱擔當</b><p>一個因意外從異世界穿越來的狼人，但不會受月亮制約。現在是辦公室社畜，也負責唱歌。</p></div></section>
<section class="c"><div><h3>可以合作的方式</h3><ul><li>遊戲業配：實況試玩、短影音</li><li>產品業配：開箱、直播中露出</li><li>聯動：多人合作、對戰</li></ul></div>
<div><h3>合作流程</h3><ol><li>來信說明品牌、遊戲、時程與預算範圍</li><li>三個工作天內回覆</li><li>確認內容、檔期與露出方式</li><li>直播結束後提供觀看數據</li></ol></div></section>
<section class="c"><div><h3>固定節目</h3>麻吉之夜，每週日 20:00<br>珞珞、諾琳、CC、大梅</div><div><h3>最新數據和素材</h3>追蹤數、遊戲時數每週更新，以網站為準：<br><a href="${U}#mediakit">Media Kit 和素材下載</a></div></section></main>
<footer><span><a href="mailto:cheryl.hsieh.1030@gmail.com">cheryl.hsieh.1030@gmail.com</a><br><a href="${U}" style="font-size:9.5pt">${U.slice(8)}</a></span><span>${day} 更新</span></footer></html>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.route('http://font.test/**',r=>r.fulfill({path:path.join(F,'files',path.basename(new URL(r.request().url()).pathname)),headers:{'Access-Control-Allow-Origin':'*'}}));
  await p.setContent(html,{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;for(const i of document.images){await i.decode();const c=document.createElement('canvas');c.width=960;c.height=Math.round(960*i.naturalHeight/i.naturalWidth);const x=c.getContext('2d');x.fillStyle='#fdf3dd';x.fillRect(0,0,c.width,c.height);x.drawImage(i,0,0,c.width,c.height);i.src=c.toDataURL('image/jpeg',.88);await i.decode()}});const o=await p.evaluate(()=>document.body.scrollHeight-document.body.clientHeight);if(o>1)throw new Error('內容超過一頁 '+o);
  await p.pdf({path:path.join(R,'presskit/intro.pdf'),preferCSSPageSize:true,printBackground:true,tagged:true});await b.close();console.log('ok intro.pdf',fs.statSync(path.join(R,'presskit/intro.pdf')).size)})();
