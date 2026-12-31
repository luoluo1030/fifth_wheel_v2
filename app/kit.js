/* fw-kit（2026-12-31）：外部精修第二輪補做的新模組共用的小工具 window.FWK。
   - page()：做一個博物館風格的新頁（接在糞作輪盤那一帶，頁面代號要另外加進 fw-tidy.js 的 known／標題）
   - en()：把這個模組的英文加進翻譯字典（固定句子）和規則（有數字、名字的句子）
   - store()：localStorage，存不了就回 false；cut()：把去背圖四周的透明部分裁掉 */
{const FW=window.FW;
  const A=f=>{try{const v=f();return Array.isArray(v)?v.filter(Boolean):[]}catch(e){return[]}};
  window.FWK={A,
    E:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
    q:new URLSearchParams(location.search),
    tpe:(d=new Date())=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei'}).format(d),
    calm:()=>matchMedia('(prefers-reduced-motion: reduce)').matches,
    img:(u,k)=>typeof window.fwImg==='function'?window.fwImg(u,k):u,
    imgA:(u,s)=>typeof window.fwImgA==='function'?window.fwImgA(FWK.E(u),s):`src="${FWK.E(u)}"`,
    get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v??d}catch(e){return d}},
    store(k,v){try{const t=JSON.stringify(v);localStorage.setItem(k,t);return localStorage.getItem(k)===t}catch(e){return false}},
    en(d,rx){if(!FW?.i18n)return;Object.assign(FW.i18n.dict,d);if(rx)FW.i18n.rx.push(...rx)},
    lang:()=>FW?.i18n?.get?.()==='en'?'en':'zh',
    page(id,title,html){const at=document.getElementById('games-roll')||document.getElementById('games');if(!at)return null;
      const s=document.createElement('section');s.className='band page rm-room';s.id=id;if(window.FWper)s.dataset.t=FWper();
      s.innerHTML=`<div class="rm-beam" aria-hidden="true"></div><div class="rm-ivy l" aria-hidden="true"></div><div class="rm-ivy r" aria-hidden="true"></div><div class="wrap"><h2>博物館</h2><hr class="mdiv"><h3 class="rm-t">${title}</h3>${html}</div><div class="rm-floor" aria-hidden="true"></div>`;
      at.after(s);window.FWG?.PG?.push(id);window.FWa11y?.(s);const on=()=>{if(location.hash==='#'+id&&!document.getElementById('fw-serif')){const l=document.createElement('link');l.id='fw-serif';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Noto+Serif+TC:wght@900&display=swap';document.head.append(l)}};
      addEventListener('hashchange',on);on();if(location.hash==='#'+id)setTimeout(()=>dispatchEvent(new HashChangeEvent('hashchange')));return s},
    // 去背圖四周的空白：回傳 {im,x,y,w,h}；讀不到像素（跨網域）就用整張
    async cut(u){const im=await FW.loadImg(u);if(!im)return null;const W=im.naturalWidth,H=im.naturalHeight,r={im,x:0,y:0,w:W,h:H};
      try{const k=Math.min(1,300/Math.max(W,H)),c=document.createElement('canvas');c.width=W*k;c.height=H*k;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
        const d=x.getImageData(0,0,c.width,c.height).data;let a=c.width,b=c.height,e=-1,f=-1;for(let i=3,n=0;i<d.length;i+=4,n++)if(d[i]>40){const X=n%c.width,Y=n/c.width|0;if(X<a)a=X;if(X>e)e=X;if(Y<b)b=Y;if(Y>f)f=Y}
        if(e>a&&f>b)Object.assign(r,{x:a/k,y:b/k,w:(e-a+1)/k,h:(f-b+1)/k})}catch(e){}return r},
    // 在畫布上寫字：自動換行，回傳用了幾行
    text(x,t,X,Y,w,lh,max=9){const L=[];for(const p of String(t).split('\n')){let l='';for(const c of p.match(/[A-Za-z0-9'’&.,:-]+|[\s\S]/g)||[]){if(l&&x.measureText(l+c).width>w){L.push(l);l=c.trim()}else l+=c}L.push(l)}
      if(L.length>max){L.length=max;L[max-1]=FW.fitText(x,L[max-1]+'……',w)}L.forEach((l,i)=>x.fillText(l,X,Y+i*lh));return L.length}};
}
