/* fw-crypt：Phase 4 訂閱者專屬下載連結加解密（前台解密、後台加密共用）
   PBKDF2-SHA256（15 萬次）→ AES-GCM 256。存的是 base64(salt16 + iv12 + 密文)，公開 JSON 裡看不到原始連結。 */
(()=>{
  const FW=window.FW;const te=new TextEncoder(),td=new TextDecoder();
  const b64=u=>btoa(String.fromCharCode(...u));const unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const key=async(pw,salt)=>{const k=await crypto.subtle.importKey('raw',te.encode(String(pw).normalize('NFKC')),'PBKDF2',false,['deriveKey']);
    return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])};
  FW.crypt={
    async seal(text,pw){const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
      const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await key(pw,salt),te.encode(text)));
      const out=new Uint8Array(28+ct.length);out.set(salt);out.set(iv,16);out.set(ct,28);return b64(out)},
    // 密碼錯誤回傳 null
    async open(blob,pw){try{const a=unb64(blob);const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:a.slice(16,28)},await key(pw,a.slice(0,16)),a.slice(28));return td.decode(pt)}catch(e){return null}}
  };
})();
