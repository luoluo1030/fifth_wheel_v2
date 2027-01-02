/* 黑膠、毛孩、卡牌、穿搭、裝備、書封、影片海報、創意館作品改用 webp 版本（2026-12-17；cards/、outfits/、gear/、books/、films/、fanart/ 2026-12-19 加入；timeline/ 同日加入）
   網站的 vinyl/、pets/、cards/、outfits/、gear/、books/、films/、fanart/、timeline/ 每張 jpg 旁邊都有 optimize_images.py 產生的
   {檔名}_thumb_400w.webp（列表）與 {檔名}_full_1200w.webp（大圖）；資料 repo 匯出新照片時也會一起產生。
   fwImg(路徑,'t'|'f') 回傳對應 webp；不是這兩個資料夾的 jpg/png 就原樣回傳。
   fwImgA(路徑,sizes) 回傳 <img> 的 src／srcset／sizes／onerror 屬性：webp 載不到就退回原圖。 */
(function(){
  var RE=/^(.*?)((?:vinyl|pets|cards|outfits|gear|books|films|fanart|timeline|toys|want|crew|eats|store|posters)\/[\w-]+)\.(jpe?g|png)$/i;
  window.fwImg=function(u,k){if(k==='f'&&window.FWP&&FWP.save())k='t'; // 參觀設定選了省流量
    if(typeof u!=='string')return u;var m=RE.exec(u);if(!m)return u;
    return m[1]+m[2]+(k==='f'?'_full_1200w.webp':'_thumb_400w.webp');
  };
  window.fwImgA=function(u,sizes){
    if(typeof u!=='string'||!RE.test(u))return 'src="'+(u||'')+'"';
    var t=fwImg(u,'t'),f=fwImg(u,'f');
    return 'src="'+t+(f===t?'':'" srcset="'+t+' 400w, '+f+' 1200w" sizes="'+(sizes||'400px'))+'" onerror="this.onerror=null;this.removeAttribute(\'srcset\');this.src=\''+u+'\'"';
  };
  /* 網站只放 webp、不放原圖（2027-01-02）：還有地方直接用原圖網址而載不到時，換成大張 webp 再試一次 */
  addEventListener('error',function(e){var i=e.target;if(!(i instanceof HTMLImageElement)||i._fwW)return;var u=i.getAttribute('src')||'',w=fwImg(u,'f');
    if(w===u||i.srcset)return;i._fwW=1;e.stopImmediatePropagation();i.src=w},true);
  /* 背景圖（黑膠封套、圓標）沒有 onerror：webp 載不到時換回原圖 */
  var OK={},BG=/url\(['"]?([^'")]*_(?:thumb_400w|full_1200w)\.webp)['"]?\)/;
  function fix(el){var m=BG.exec(el.getAttribute('style')||'');if(!m)return;var w=m[1];
    var go=function(){if(OK[w]===false)el.style.backgroundImage="url('"+w.replace(/_(thumb_400w|full_1200w)\.webp$/,'.jpg')+"')"};
    if(w in OK){if(OK[w]===false)go();else if(OK[w]&&OK[w].push)OK[w].push(go);return}
    OK[w]=[go];var i=new Image();i.onload=function(){OK[w]=true};i.onerror=function(){var q=OK[w];OK[w]=false;q.forEach(function(f){f()})};i.src=w}
  /* 只檢查快要看到的圖：沒打開的頁面（display:none）不檢查，首頁才不會先下載整櫃黑膠（2026-12-22） */
  var IO='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){IO.unobserve(e.target);fix(e.target)}})},{rootMargin:'300px'}):null;
  function see(el){if(!BG.test(el.getAttribute('style')||''))return;IO?IO.observe(el):fix(el)}
  function scan(n){if(n.nodeType!==1)return;if(n.hasAttribute('style'))see(n);n.querySelectorAll('[style*="_400w.webp"],[style*="_1200w.webp"]').forEach(see)}
  new MutationObserver(function(L){L.forEach(function(r){r.addedNodes.forEach(scan)})}).observe(document.documentElement,{childList:true,subtree:true});
})();
