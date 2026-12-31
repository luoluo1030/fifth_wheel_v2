/* fw-wantvote（2026-12-31）：館長想入手的「館長猶豫中」趣味投票。
   - 只有還沒決定的（想要、存錢中）可以投；一台裝置一票，可以改。入手或撤回之後不能再投，結果留著
   - 票數在 fw-live Worker（GET／POST /api/want），不會改到入手狀態。?mock=true 時不連 Worker */
{const {get,store}=FWK,box=document.getElementById('wantroom'),MK='fw-mock-want';
  const O=[['buy','買！這個值得！'],['wait','再等等，可能會降價'],['calm','館長冷靜，你家放不下了']],mine=id=>get('fw-want-'+id,''),mock=()=>get(MK,{})||{};
  const base=()=>{const u=FW.live?.url?.()||'';return u&&u!=='mock'?u.replace(/\/api\/live$/,''):''};
  const vid=()=>{let v='';try{v=localStorage.getItem('fw-voter')||'';if(!/^[a-z0-9]{16,40}$/.test(v)){v=[...crypto.getRandomValues(new Uint32Array(4))].map(x=>x.toString(36)).join('').slice(0,24).padEnd(16,'0');localStorage.setItem('fw-voter',v)}}catch(e){}return v};
  let N=null,busy=0,loaded=0;const msg={};
  const rows=()=>[...box.querySelectorAll('.wt-row')].map(r=>({r,id:r.id.slice(5),open:/\b(want|save)\b/.test(r.className)}));
  const draw=()=>rows().forEach(({r,id,open})=>{const n=N?.[id]||{},t=O.reduce((s,[k])=>s+(+n[k]||0),0),me=mine(id);let b=r.querySelector('.wq');
    if(!open&&!t){b?.remove();return}if(!b){b=document.createElement('div');b.className='wq';r.querySelector('.wt-tx').append(b)}
    const f=b.contains(document.activeElement)&&document.activeElement.dataset.wv;
    b.innerHTML=`<p><b>${open?'館長猶豫中，你覺得呢？':'當時大家的意見'}</b> <span>${t} 票</span></p><div role="group" aria-label="給館長的意見">${O.map(([k,s])=>`<button type="button" data-wv="${k}" aria-pressed="${k===me}"${open?'':' disabled'}><i style="width:${t?Math.round((+n[k]||0)*100/t):0}%"></i><span>${s}</span><em>${+n[k]||0}</em></button>`).join('')}</div><p class="wq-m" role="status">${msg[id]||(open?'只是給館長參考，投了也不會自動下單。':'投票結束了，結果留著。')}</p>`;
    if(f)b.querySelector(`[data-wv="${f}"]`)?.focus()});
  const load=async()=>{if(loaded)return;loaded=1;try{if(FW.mock||FWK.q.has('wtdemo'))N=mock();else{const r=await fetch(base()+'/api/want',{cache:'no-cache'});if(!r.ok)throw 0;N=(await r.json()).n||{}}}catch(e){loaded=0;N=null;rows().forEach(x=>{msg[x.id]='投票暫時連不上，等一下再來看看。'})}draw();rows().forEach(x=>{delete msg[x.id]})};
  const go=()=>{if(location.hash==='#want'&&box)load()};
  box?.addEventListener('click',async e=>{const b=e.target.closest('[data-wv]');if(!b||busy)return;const id=b.closest('.wt-row').id.slice(5),k=b.dataset.wv,old=mine(id);if(k===old){msg[id]='你已經投這個了';draw();return}
    busy=1;msg[id]='送出中…';draw();
    try{if(FW.mock||FWK.q.has('wtdemo')){const m=mock(),n=m[id]=m[id]||{};if(old)n[old]--;n[k]=(n[k]||0)+1;store(MK,m);N=m}
      else{const r=await fetch(base()+'/api/want',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,k,v:vid()})}),d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'沒有送出去，請稍後再試');N={...N,[id]:d.n}}
      store('fw-want-'+id,k);msg[id]=old?'已改票！':'收到，會轉告館長！'}catch(x){msg[id]=/[㐀-鿿]/.test(x.message)?x.message:'投票暫時連不上，等一下再來看看。'}busy=0;draw();delete msg[id]});
  addEventListener('hashchange',go);go();
  FWK.en({'買！這個值得！':'Buy it! Worth it!','再等等，可能會降價':'Wait, it may go on sale','館長冷靜，你家放不下了':'Calm down, there is no room left','館長猶豫中，你覺得呢？':'The curator is hesitating. What do you think?','當時大家的意見':'What everyone said','給館長的意見':'Your advice','只是給館長參考，投了也不會自動下單。':'Just advice. Voting does not order anything.','投票結束了，結果留著。':'Voting has closed. The result stays here.','投票暫時連不上，等一下再來看看。':'Voting is offline right now. Please come back later.','你已經投這個了':'You already picked this','收到，會轉告館長！':'Got it, we will tell the curator!','已改票！':'Vote changed!'},[[/^(\d+) 票$/,(m,a)=>`${a} vote${a==='1'?'':'s'}`]]);
}
