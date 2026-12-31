/* 參觀設定（2026-12-31，外部精修 R08-18、R08-19）：最早執行的部分，畫面出來之前就要知道的設定。設定抽屜在 fw-prefs.js。
   window.FWP：p 目前設定（localStorage fw-prefs）、calm() 要不要減少動態、save() 是不是省流量、css() 把字級和減少動態套進樣式表
   - 減少動態：網站原本就有一套「裝置要求減少動態」的樣式，這裡讓那套在訪客自己選的時候也生效，不用再寫第二份
   - 字級：只有選了放大才把樣式表裡的 font-size 乘上倍率；標準的人不受影響
   - OBS 畫面和控制台（?obs、?ctl）一律用預設值 */
{const K='fw-prefs',Q=new URLSearchParams(location.search),D=document.documentElement,off=Q.has('obs')||Q.has('ctl');
  const DEF={fs:0,mo:0,bg:null,bv:70,sv:100,li:'auto',hq:navigator.connection?.saveData?1:0},FS=[1,1.12,1.25];
  let p={...DEF};if(!off)try{const o=JSON.parse(localStorage.getItem(K));if(o&&typeof o==='object')for(const k in DEF)if(k in o)p[k]=o[k]}catch(e){}
  if(!FS[p.fs])p.fs=0;if(![0,1,2].includes(p.mo))p.mo=0;if(!['auto','day','night'].includes(p.li))p.li='auto';for(const k of['bv','sv'])p[k]=Math.min(100,Math.max(0,+p[k]||0));
  const mm=matchMedia.bind(window),RE=/prefers-reduced-motion/,own=()=>p.mo>0||!!p.hq,sys=mm('(prefers-reduced-motion: reduce)');
  window.matchMedia=s=>{const m=mm(s);if(!RE.test(s))return m;
    return{media:s,get matches(){return own()?!/no-preference/.test(s):m.matches},addEventListener:(t,f,o)=>{m.addEventListener(t,f,o);document.addEventListener('fw-mo',f,o)},removeEventListener:(t,f)=>{m.removeEventListener(t,f);document.removeEventListener('fw-mo',f)},addListener:f=>m.addListener(f),removeListener:f=>m.removeListener(f)}};
  const M=new Map(),F=new Map();
  const walk=L=>{for(const r of L){
    if(r.media&&RE.test(M.get(r)??r.media.mediaText)){const o=M.get(r)??r.media.mediaText;M.set(r,o);const v=own()?o.replace(/\(prefers-reduced-motion:\s*reduce\)/g,'(min-width:0px)').replace(/\(prefers-reduced-motion:\s*no-preference\)/g,'(max-width:0px)'):o;if(r.media.mediaText!==v)r.media.mediaText=v}
    if(r.style&&r.selectorText){let o=F.get(r);if(!o){const v=r.style.fontSize;if(v&&/\d(px|rem)/.test(v)&&!/var\(|cq/.test(v)&&!/^0(px)?$/.test(v)&&!/\btext\b|tspan|\.logo|\.navt|\.fw-snd/.test(r.selectorText))F.set(r,o=[v,r.style.getPropertyPriority('font-size')])}
      if(o)r.style.setProperty('font-size',p.fs?`calc(${o[0]} * ${FS[p.fs]})`:o[0],o[1])}
    if(r.cssRules?.length)walk(r.cssRules)}};
  let used=0,ob;const css=()=>{D.dataset.mo=p.mo;D.dataset.fs=p.fs;D.toggleAttribute('data-save',!!p.hq);if(!used&&!p.fs&&!own())return;used=1;
    for(const s of document.styleSheets){let L;try{L=s.cssRules}catch(e){continue}walk(L)}
    // 之後才加進來的樣式（各館自己放的 <style>）也要套
    if(!ob){let t;ob=new MutationObserver(l=>{if(l.some(r=>[...r.addedNodes].some(n=>/^(STYLE|LINK)$/.test(n.nodeName)))){clearTimeout(t);t=setTimeout(css,60)}});ob.observe(document.head,{childList:true})}};
  window.FWP={DEF,FS,off,p,sys,calm:()=>own()||sys.matches,save:()=>!!p.hq&&!FWP.full,full:false,css,
    set(o){Object.assign(p,o);try{localStorage.setItem(K,JSON.stringify(p))}catch(e){}css();document.dispatchEvent(new Event('fw-mo'));document.dispatchEvent(new CustomEvent('fw-prefs',{detail:o}))}};
}
