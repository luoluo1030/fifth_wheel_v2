/* fw-new：直接打開新增畫面的連結（Discord「下播小幫手」用；2026-12-23）
   - ?new=hl&url=&title=&who=　新增精華；?new=song&d=YYYY-MM-DD&who=　新增歌曲並帶好演唱日期；?new=rv&g=遊戲名　打開這款遊戲的評論
   - 只會打開畫面、填好欄位，不會自動存檔；網址裡的內容一律當成純文字，連結只收 YouTube 和 Twitch
   - 還沒登入時先記在這個分頁裡，登入完再打開 */
(()=>{
  const FW=window.FW;if(!FW)return;const K='fw-new';let J=null;
  try{const q=new URLSearchParams(location.search),n=q.get('new');
    if(['hl','song','rv'].includes(n)){const g=(k,m)=>String(q.get(k)||'').trim().slice(0,m),u=g('url',300);
      J={n,at:Date.now(),url:/^https:\/\/(www\.|m\.)?(clips\.twitch\.tv|twitch\.tv|youtube\.com|youtu\.be)\/\S+$/.test(u)?u:'',title:g('title',40),who:/^[a-z]$/.test(g('who',2))?g('who',2):'',d:/^\d{4}-\d{2}-\d{2}$/.test(g('d',10))?g('d',10):'',g:g('g',80)};
      sessionStorage.setItem(K,JSON.stringify(J));['new','url','title','who','d','g'].forEach(k=>q.delete(k));history.replaceState(null,'',location.pathname+(String(q)?'?'+q:'')+location.hash)}
    else J=JSON.parse(sessionStorage.getItem(K)||'null')}catch(e){J=null}
  if(!J||Date.now()-J.at>30*60e3){try{sessionStorage.removeItem(K)}catch(e){}return}
  const $=id=>document.getElementById(id),go=p=>{const b=document.querySelector(`nav [data-p="${p}"]`);if(b){b.hidden=false;b.click()}};
  const set=(el,v)=>{if(!el)return;el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))};
  const show=(id,f)=>setTimeout(()=>{const b=$(id);if(!b)return;b.scrollIntoView({block:'start'});b.querySelector(f)?.focus({preventScroll:true})},250);
  function run(){const O=FW._open||{};
    if(J.n==='hl'){go('hl');O.ED.hl.open(null,{url:J.url,title:J.title,pub:true,...(J.who?{p:[J.who]}:{})});show('hlEdit',J.url?'[name=title]':'[name=url]')}
    else if(J.n==='song'){go('song');O.sg(null);if(J.who&&$('sgForm').elements.who.querySelector(`[value="${J.who}"]`))$('sgForm').elements.who.value=J.who;
      if(J.d){document.querySelector('#sgForm [data-addp=""]')?.click();set(document.querySelector('#sgPerf [data-f="d"]'),J.d)}show('sgEdit','[name=t]')}
    else{go('rv');if(J.g)set($('rvq'),J.g);else $('rvq').focus()}}
  let n=0;const t=setInterval(()=>{const ready=FW._open?.ED?.hl&&FW._open.sg&&FW.sch?.mem?.().length&&!$('ghLogin');
    if(!ready){if(++n>400)clearInterval(t);return}
    clearInterval(t);sessionStorage.removeItem(K);setTimeout(()=>{try{run()}catch(e){console.warn(e);(window.toast||console.warn)('打不開新增畫面，請從選單進去')}},400)},300);
})();
