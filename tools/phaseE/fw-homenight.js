/* 首頁夜燈版：台北時間晚上和凌晨在 <html> 加 data-hn，並換主視覺的圖；每分鐘看一次，開著網頁也會自己換。網址加 ?night=1 可以在白天預覽。
   VAR 是有另一張圖的時段（n 夜裡、d 白天），沒寫的就用原本那張。圖由 project-files home-page/素材處理_夜燈版.py 產生 */
{const D=document.documentElement,q=new URLSearchParams(location.search).has('night'),VAR={luoluo:{n:'luoluo-night'},noreen:{d:'noreen-day'}},SZ='(max-width:760px) 92vw, 606px';
  const u=(n,w)=>`assets/home/${n}-banner${w}.webp?v=2`,pick=n=>VAR[n]?.[D.dataset.hn?'n':'d']||n,set=n=>`${u(n,'-720w')} 720w, ${u(n,'-1080w')} 1080w, ${u(n,'')} 1322w`;
  window.FWhero=()=>document.querySelectorAll('img[data-hero]').forEach(e=>{const n=pick(e.dataset.hero);if(e.dataset.now===n)return;e.dataset.now=n;e.srcset=set(n);e.src=u(n,'')});
  const f=()=>{const t=q?2:FWper();if(t>1)D.dataset.hn=t;else delete D.dataset.hn;FWhero()};f();setInterval(f,60000);document.addEventListener('fw-prefs',f);
  // 第一張圖先開始抓，不用等樣式表
  const l=document.createElement('link');l.rel='preload';l.as='image';l.fetchPriority='high';l.imageSrcset=set(pick('luoluo'));l.imageSizes=SZ;document.head.append(l)}
