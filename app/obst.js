/* fw-obst（2026-12-31）：OBS 工具總控台（#obs-tools）。把已經有的 OBS 頁集中在一頁：選參數、選畫布、先預覽再複製網址。
   預覽就是真正的 OBS 頁（用範例內容時加 mock=true，複製出去的網址不會帶）。輪盤的抽選範圍在糞作輪盤頁設定。 */
{const at=document.getElementById('games'),FW=window.FW;if(at&&FW&&!new URLSearchParams(location.search).has('obs')){
  const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const W=[['','兩個人'],['luo','珞珞'],['nor','諾琳']],P=['pos','位置'],SC=['scale','大小',[['','原本大小'],['0.8','小一點'],['1.2','大一點'],['1.5','很大']]];
  const TH=['theme','主題外框',[['','原本的樣子'],['wood','木質館'],['station','黃銅車站'],['theater','酒紅劇院'],['night','午夜博物館'],['lab','糞作研究室'],['platform','零號月台'],['birthday','生日'],['winter','冬季節慶']]];
  // 名稱、說明、資料夾、參數 [key,名稱,[[值,字]…]]（或 'text'／'time'／'game'／'who'／'list'）、有沒有範例內容、固定參數
  const KS=window.FWkuso?.rows||[],CP=[...P,[['','右邊'],['left','左邊'],['center','中間']]];
  const T=[['正在聆聽','兩人正在聽的 Spotify 歌曲，每 20 秒更新。沒在聽歌時是空的。','now-playing',[['who','顯示誰',W]],0],
    ['週表跑馬燈','未來 7 天的開台時間，從右往左跑。','schedule-ticker',[],0],
    ['糞作輪盤','打開就抽一款，在 OBS 用「互動」點一下再抽。抽的範圍、標籤、跳過規則請到糞作輪盤頁設定再複製。','roll',[['who','誰的遊戲庫',[['','全部'],['l','珞珞'],['n','諾琳'],['b','兩人都有']]],['snd','音效',[['','靜音'],['1','有聲音']]],TH],0],
    ['直播抽選台','顯示直播抽選台目前的場次。控制在直播抽選台頁，打開「遙控直播畫面」就會同步，主題外框也在那裡換。','stage',[SC],1],
    ['每月投票','目前投票的即時長條圖，每 10 秒更新。沒有投票時是空的。','vote',[[...P,[['','右邊'],['left','左邊'],['center','中間']]],SC,TH],1],
    ['提問箱','後台按「上直播」的那一則提問。','ask',[[...P,[['','下方'],['center','中間']]],SC,TH],1],
    ['觀眾塗鴉','輪播博物館創作牆上核准過的像素畫。','doodle',[[...P,[['','右邊'],['left','左邊'],['center','中間']]],['sec','每張停留',[['','8 秒'],['5','5 秒'],['15','15 秒'],['30','30 秒']]],SC],1],
    ['片尾名單','下播前掛上去，特別感謝和 Twitch 訂閱者名單往上捲。','credits',[['who','誰的頻道',[['','兩個都放'],['l','只放珞珞'],['n','只放諾琳']]],['speed','速度',[['','普通'],['40','慢'],['100','快']]],['once','捲完之後',[['','重播'],['1','停在最後']]],['bg','背景',[['','透明'],['1','黑色']]],SC],1],
    ['時數與成就','目前這款遊戲的封面、兩人的時數和成就進度。數字來自網站的遊戲庫，不是即時的。','card',[['g','遊戲','game'],CP,SC,TH],1,{kind:'hours'}],
    ['鑑定評分','糞作鑑定的五項分數、等級和結論。','card',[['no','哪一篇',[['','最新一篇'],...KS.map(r=>[FWkuso.no(r),FWkuso.name(r)+'（'+(r.who||'伍輪')+'）'])]],CP,SC,TH],1,{kind:'kuso'}],
    ['成員名牌','今天一起開台的人。不勾就照今天週表上的成員和來賓顯示。','card',[['who','成員','who'],['guest','再加來賓（用頓號分開）','text'],CP,SC,TH],1,{kind:'cast'}],
    ['活動倒數','倒數到指定的時間。不填時間就倒數週表上的下一場。','card',[['t','標題','text'],['to','時間（台北）','time'],['done','時間到的字','text'],CP,SC,TH],1,{kind:'count'}],
    ['挑戰目標','今天的挑戰清單。在 OBS 對來源按右鍵選「互動」，點一下目標就打勾。','card',[['t','標題','text'],['i','目標，一行一個（最多 8 個）','list'],CP,SC,TH],1,{kind:'goal'}]];
  const GL=window.FWROLL?.list('a')||[],GN=g=>`${g.n}（${g.id}）`;
  const CV=[['1920x1080','1920 × 1080（橫）'],['2560x1440','2560 × 1440（橫）'],['1080x1920','1080 × 1920（直）'],['','自己輸入']];
  const sec=document.createElement('section');sec.className='band page rm-room';sec.id='obs-tools';
  sec.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="wrap"><h2>博物館</h2><hr class="mdiv"><h3 class="rm-t">OBS 工具總控台</h3>
  <p class="lede">直播用的小工具都在這一頁。選好設定、看過預覽，再把網址貼到 OBS 的「瀏覽器來源」，寬和高填下面選的畫布大小。</p>
  <div class="ob-g"><div class="ob-l" role="group" aria-label="選一個工具">${T.map((t,i)=>`<button type="button" data-ob="${i}" aria-pressed="${!i}">${t[0]}</button>`).join('')}</div>
  <div class="ob-m"><h4></h4><p class="ob-d"></p><div class="ob-o"></div>
    <div class="ob-c"><label>畫布<select data-obc>${CV.map(([v,t])=>`<option value="${v}">${t}</option>`).join('')}</select></label><span class="ob-z" hidden><label>寬<input type="number" data-obw min="200" max="3840" value="1280"></label><label>高<input type="number" data-obh min="100" max="3840" value="720"></label></span>
      <label class="ob-k"><input type="checkbox" data-obs-safe checked> 顯示安全邊距</label><label class="ob-k" data-obs-mkl><input type="checkbox" data-obs-mk checked> 用範例內容預覽</label></div>
    <div class="ob-p"><div class="ob-f"><i aria-hidden="true"></i></div></div>
    <p class="fw-act"><button class="btn p" type="button" data-obcp>複製網址</button><button class="btn" type="button" data-obre>重新播放預覽</button></p><p class="ob-u"><code></code></p><p class="small ob-s" role="status"></p></div></div></div><div class="rm-floor" aria-hidden="true"></div>`;
  at.after(sec);window.FWG?.PG?.push('obs-tools');
  const $=s=>sec.querySelector(s);let cur=0;const V=T.map(()=>({}));
  const url=mk=>{const t=T[cur],u=new URL(`obs/${t[2]}/`,document.baseURI.split(/[?#]/)[0]);for(const[k,v]of Object.entries({...t[5],...V[cur]}))if(v)u.searchParams.set(k,v);if(mk&&t[4])u.searchParams.set('mock','true');return u.href};
  const size=()=>{const v=$('[data-obc]').value;$('.ob-z').hidden=!!v;const n=(s,a,b)=>Math.max(a,Math.min(3840,Math.round(+$(s).value)||b));return v?v.split('x').map(Number):[n('[data-obw]',200,1280),n('[data-obh]',100,720)]};
  const fit=()=>{const f=$('.ob-f'),[w,h]=size(),bx=$('.ob-p').clientWidth;if(!bx)return;const k=Math.min(bx/w,Math.min(innerHeight*.62,620)/h);f.style.cssText=`width:${w*k}px;height:${h*k}px`;const i=f.querySelector('iframe');if(i)i.style.cssText=`width:${w}px;height:${h}px;transform:scale(${k})`;f.classList.toggle('safe',$('[data-obs-safe]').checked)};
  const load=()=>{const f=$('.ob-f');f.querySelector('iframe')?.remove();if(!sec.classList.contains('on'))return;const i=document.createElement('iframe');i.title=T[cur][0]+'預覽';i.tabIndex=-1;i.src=url($('[data-obs-mk]').checked).replace(/\/(\?|$)/,'/index.html$1');f.prepend(i);$('.ob-u code').textContent=url(0);fit()};
  const draw=()=>{const t=T[cur];sec.querySelectorAll('[data-ob]').forEach((b,i)=>b.setAttribute('aria-pressed',i===cur));$('h4').textContent=t[0];$('.ob-d').innerHTML=E(t[1])+(t[2]==='roll'?' <a href="#games-roll">去糞作輪盤設定</a>':t[2]==='stage'?' <a href="#draw-live">去直播抽選台</a>':'');$('[data-obs-mkl]').hidden=!t[4];
    $('.ob-o').innerHTML=t[3].map(([k,n,o])=>o==='who'?`<fieldset class="ob-w"><legend>${n}</legend>${[['l','珞珞'],['n','諾琳'],['c','CC'],['d','大梅']].map(([v,s])=>`<label class="ob-k"><input type="checkbox" data-obm="${v}"${(V[cur].who||'').split(',').includes(v)?' checked':''}> ${s}</label>`).join('')}</fieldset>`:o==='list'?`<label class="ob-x">${n}<textarea data-obk="${k}" rows="4" maxlength="340">${E((V[cur][k]||'').replace(/\|/g,'\n'))}</textarea></label>`:o==='game'?`<label class="ob-x">${n}<input type="search" data-obk="${k}" list="ob-gl" placeholder="打遊戲名稱再選" value="${E(GL.filter(g=>g.id===+V[cur][k]).map(GN)[0]||'')}"></label><datalist id="ob-gl">${GL.map(g=>`<option value="${E(GN(g))}">`).join('')}</datalist>`:typeof o==='string'?`<label>${n}<input type="${o==='time'?'datetime-local':'text'}" data-obk="${k}" maxlength="60" value="${E(V[cur][k]||'')}"></label>`:`<label>${n}<select data-obk="${k}">${o.map(([v,s])=>`<option value="${v}"${(V[cur][k]||'')===v?' selected':''}>${s}</option>`).join('')}</select></label>`).join('');$('.ob-s').textContent='';load()};
  sec.addEventListener('click',async e=>{const b=e.target.closest('[data-ob]');if(b){cur=+b.dataset.ob;return draw()}if(e.target.closest('[data-obre]'))return load();
    if(e.target.closest('[data-obcp]')){const [w,h]=size();try{await navigator.clipboard.writeText(url(0));$('.ob-s').textContent=`已複製。OBS 瀏覽器來源的寬填 ${w}、高填 ${h}。`}catch(x){getSelection().selectAllChildren($('.ob-u code'));$('.ob-s').textContent='這個瀏覽器不能自動複製，請複製上面選好的網址。'}}});
  sec.addEventListener('change',e=>{const k=e.target.dataset;if(k.obm){V[cur].who=[...sec.querySelectorAll('[data-obm]:checked')].map(x=>x.dataset.obm).join(',');load()}else if(k.obk){const v=e.target.value.trim(),y=T[cur][3].find(x=>x[0]===k.obk)[2];let g;if(y==='game'&&v&&!(g=GL.find(g=>GN(g)===v||String(g.id)===v)||GL.find(g=>g.n.toLowerCase()===v.toLowerCase()))){$('.ob-s').textContent='遊戲庫裡沒有這款，請從清單裡選。';return}
    V[cur][k.obk]=y==='list'?v.split('\n').map(s=>s.trim().replace(/\|/g,'／')).filter(Boolean).slice(0,8).join('|'):y==='game'?(g?String(g.id):''):v;$('.ob-s').textContent='';load()}else if('obsMk'in k)load();else fit()});
  sec.addEventListener('input',e=>{if(e.target.matches('[type=number]'))fit()});
  addEventListener('resize',fit);addEventListener('hashchange',()=>setTimeout(()=>{const on=sec.classList.contains('on'),i=$('iframe');if(on&&!i)draw();if(!on&&i)i.remove()},30));
  if(location.hash==='#obs-tools')dispatchEvent(new HashChangeEvent('hashchange'))}}
