/* 連續紙張網格：一般宣傳單整張翻面，摺頁各沿自己的摺線翻折。
   正反面使用原圖，不鏡像文字；靜止時每頁以實際尺寸排版，避免手機放大模糊。 */
(()=>{
'use strict';
const PI=Math.PI, NSEG=28, SEAM=1.15, clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)), lerp=(a,b,t)=>a+(b-a)*t;
const ease=t=>{t=clamp(t);return t*t*(3-2*t)};
const phase=t=>Math.pow(Math.sin(PI*clamp(t)),1.35);
const hinge=t=>ease(clamp((t-.035)/.915));
const peel=t=>Math.pow(Math.sin(PI*Math.pow(clamp(t),.73)),1.25);
const settle=t=>{const u=clamp((t-.84)/.16);return .085*Math.sin(PI*u)*(1-u)};
const extent=a=>{const c=Math.max(0,Math.cos(a)),k=.14;return c<k?c*c*(2*k-c)/(k*k):c};
const rm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const rad=v=>v+'rad', px=v=>v.toFixed(3)+'px';
const imageInfo=(url,fallback)=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve({url:im.getAttribute('src'),ar:im.naturalWidth/im.naturalHeight});im.onerror=()=>{if(fallback&&im.getAttribute('src')!==fallback){im.src=fallback;return}resolve({url,ar:null,error:true})};im.src=url});
function el(tag,cls){const x=document.createElement(tag);x.className=cls;return x}
function makeFace(cls){return el('div','paper-face '+cls)}
function makePlane(cls){const e=el('div',cls);e.append(makeFace('front'),makeFace('back'));return e}
function midpoint(points){return [(points[0]+points[2])/2,(points[1]+points[3])/2]}
class PaperViewer {
 constructor(host,p,n){
  this.host=host;this.p=p;this.n=n;this.root=n===1?0:1;this.leaf=0;this.back=false;this.busy=false;this.id=0;this.destroyed=false;
  this.shadow=el('div','paper-shadow');this.scene=el('div','paper-assembly');this.scene.setAttribute('aria-hidden','true');this.shadow.setAttribute('aria-hidden','true');host.replaceChildren(this.shadow,this.scene);
  this.panels=Array.from({length:n},(_,i)=>{
   const whole=makePlane('paper-panel'),strips=Array.from({length:NSEG},()=>makePlane('paper-strip'));
   whole.dataset.panel=i;whole.children[0].dataset.crease=n>1?'1':'0';whole.children[1].dataset.crease=n>1?'1':'0';
   if(p.holo&&n===1){
    whole.children[0].dataset.foil='1';
    if(/^(\d{1,3}(\.\d+)?,\d{1,3}(\.\d+)?( |$)){3,}$/.test(p.keep||'')){
     const keep=el('i','paper-foil-keep');keep.style.clipPath='polygon('+p.keep.trim().split(' ').map(a=>a.split(',').map(v=>v+'%').join(' ')).join(',')+')';whole.children[0].append(keep)
    }
   }
   this.scene.append(whole,...strips);return {whole,strips};
  });
  this.viewState=this.pose(0,false);this.texture=[{url:n===1?p.paperFront||p.img:p.paperBack||p.img2,fallback:n===1?p.img:p.img2,ar:p.ar},{url:n===1?p.paperBack||p.img2:p.paperFront||p.img,fallback:n===1?p.img2:p.img,ar:p.ar}];
  this.resize=()=>{if(this.destroyed)return;this.layout(this.busy?1:this.viewState.count);this.render(this.viewState)};
  this.observer=new ResizeObserver(this.resize);this.observer.observe(host);
  this.ready=Promise.all(this.texture.map(t=>imageInfo(t.url,t.fallback))).then(info=>{if(this.destroyed)return;this.texture=info;this.layout(this.busy?1:this.viewState.count);this.render(this.viewState)});
  this.layout();this.render(this.viewState)
 }
 pose(leaf,back){
  return {leaf,back,yaw:back?PI:0,left:this.n>1&&leaf===0?PI:0,right:this.n===3&&leaf<2?-PI:0,count:this.n>1?leaf+1:1,center:this.n>1&&leaf===1?-.5:0,rootBend:0,leftBend:0,rightBend:0,roll:0,tilt:0,lift:0,active:false}
 }
 layout(count=1){
  const r=this.host.getBoundingClientRect(), safeW=Math.max(70,r.width-38),safeH=Math.max(70,r.height-38);
  this.h=Math.min(safeH,safeW/(this.p.ar/this.n*count));this.w=this.h*this.p.ar/this.n;
  this.safeW=safeW;this.safeH=safeH;this.d=this.w/NSEG;this.texW=this.w*this.n;
  const overlap=SEAM;this.perspective=parseFloat(getComputedStyle(this.host).perspective)||1450;
  const tex=(face,side,start)=>{
   let t=this.texture[side],iw=this.texW,ih=this.h;
   if(this.n===1&&t.ar){iw=Math.min(this.texW,this.h*t.ar);ih=iw/t.ar}
   face.style.backgroundImage='url("'+t.url+'")';face.style.backgroundSize=px(iw)+' '+px(ih);
   face.style.backgroundPosition=px((this.texW-iw)/2-start)+' '+px((this.h-ih)/2);
   const k=face.querySelector('.paper-foil-keep');if(k){k.style.backgroundImage=face.style.backgroundImage;k.style.backgroundSize=face.style.backgroundSize;k.style.backgroundPosition=face.style.backgroundPosition}
  };
  this.panels.forEach(({whole,strips},i)=>{
   whole.style.width=px(this.w);whole.style.height=px(this.h);
   tex(whole.children[0],0,i*this.w);tex(whole.children[1],1,(this.n-1-i)*this.w);
   strips.forEach((s,j)=>{
    s.style.width=px(this.d+overlap);s.style.height=px(this.h);
    tex(s.children[0],0,i*this.w+j*this.d-overlap/2);
    tex(s.children[1],1,(this.n-1-i)*this.w+(NSEG-1-j)*this.d-overlap/2)
   })
  })
 }
 // 每條網格都與相鄰網格共用端點，保留完整紙面與摺線。
 chain(start,heading,bend,dir,zoff=0){
  let x=start[0],z=start[1]+zoff;const out=Array(NSEG);
  for(let j=0;j<NSEG;j++){
   const f=(j+.5)/NSEG,theta=heading(f)+bend(f);
   const dx=dir*this.d*Math.cos(theta),dz=-dir*this.d*Math.sin(theta);
   out[dir===1?j:NSEG-1-j]={x:x+dx/2,z:z+dz/2,theta};x+=dx;z+=dz;
  }
  return {out,end:[x,z]}
 }
 apply(p,positions,active){
  const {whole,strips}=p,first=positions[0],last=positions[NSEG-1];
  const planar=positions.every(s=>Math.abs(s.theta-first.theta)<.0001);
  // 靜止或不彎曲時用完整平面，保留文字清晰度。
  if(planar){
   whole.style.display='block';strips.forEach(s=>s.style.display='none');
   const cx=(first.x+last.x)/2,cz=(first.z+last.z)/2;
   whole.style.transform='translate3d('+px(cx-this.w/2)+','+px(-this.h/2)+','+px(cz)+') rotateY('+rad(first.theta)+')';
   whole.children[0].style.filter='';whole.children[1].style.filter='';
  }else{
   whole.style.display='none';
   positions.forEach(({x,z,theta},i)=>{
    const s=strips[i];s.style.display='block';
    s.style.transform='translate3d('+px(x-(this.d+SEAM)/2)+','+px(-this.h/2)+','+px(z)+') rotateY('+rad(theta)+')';
    const a=theta+this.viewState.yaw,light=Math.abs(Math.cos(a));
    s.children[0].style.filter='brightness('+(.89+light*.11+Math.sin(a)*.035).toFixed(3)+')';
    s.children[1].style.filter='brightness('+(.89+light*.11-Math.sin(a)*.035).toFixed(3)+')';
   })
  }
 }
 render(s){
  if(this.destroyed||!this.w)return;this.viewState=s;
  const root=this.chain([0,0],()=>0,f=>s.rootBend*(f*2-1),1);
  // 以中央摺的兩端校正中心，摺線彼此不會脫離。
  const c=[root.end[0]/2,root.end[1]/2];
  const center=pts=>pts.map(q=>({...q,x:q.x-c[0],z:q.z-c[1]}));
  const all=[center(root.out)];this.apply(this.panels[this.root],all[0],s.active);
  if(this.n>1){
   const left=this.chain([0,0],()=>s.left-s.rootBend,f=>s.leftBend*Math.pow(f,s.active&&s.rootBend===0?1.42:1),-1,1.7*Math.abs(s.left)/PI);
   const lp=center(left.out);all.push(lp);this.apply(this.panels[0],lp,s.active);
   if(this.n===3){
    const right=this.chain(root.end,()=>s.right+s.rootBend,f=>s.rightBend*Math.pow(f,s.active&&s.rootBend===0?1.42:1),1,.85*Math.abs(s.right)/PI);
    const rp=center(right.out);all.push(rp);this.apply(this.panels[2],rp,s.active);
   }
  }
  this.host.dataset.motion=s.active?'moving':'rest';
  const rootFace=this.panels[this.root].whole.children[0];
  rootFace.style.setProperty('--fold-shadow-l',(.19*Math.abs(Math.sin(s.left))).toFixed(3));
  rootFace.style.setProperty('--fold-shadow-r',(.19*Math.abs(Math.sin(s.right))).toFixed(3));
  let scale=Math.min(1,this.safeW/(this.w*s.count),this.safeH/this.h);
  if(s.active){
   const cy=Math.cos(s.yaw),sy=Math.sin(s.yaw),ct=Math.cos(s.tilt),st=Math.sin(s.tilt),cr=Math.cos(s.roll),sr=Math.sin(s.roll),P=this.perspective;
   for(let index=0;index<3;index++){
    let maxX=0,maxY=0;
    for(const group of all)for(const q of group)for(const side of [-1,1])for(const vy of [-1,1]){
     const x=(q.x+side*this.d*.5*Math.cos(q.theta)-s.center*this.w)*scale,y=vy*this.h*.5*scale,z=(q.z-side*this.d*.5*Math.sin(q.theta))*scale;
     const X=x*cy+z*sy,Z=-x*sy+z*cy,Y=y*ct-Z*st,depth=y*st+Z*ct+s.lift;
     const XX=X*cr-Y*sr,YY=X*sr+Y*cr,factor=P/Math.max(P*.22,P-depth);
     maxX=Math.max(maxX,Math.abs(XX*factor));maxY=Math.max(maxY,Math.abs(YY*factor));
    }
    const shrink=Math.min(1,this.safeW/(2*maxX+2),this.safeH/(2*maxY+2));if(shrink>.998)break;scale*=shrink;
   }
  }
  const foil=this.p.holo&&this.n===1&&!s.active&&!s.back?' rotateY(calc(var(--x,0)*9deg)) rotateX(calc(var(--y,0)*-6deg))':'';
  this.scene.style.transform='translateZ('+px(s.lift)+') rotateZ('+rad(s.roll)+') rotateX('+rad(s.tilt)+') rotateY('+rad(s.yaw)+')'+foil+' scale3d('+[scale,scale,scale].map(v=>v.toFixed(5)).join(',')+') translateX('+px(-s.center*this.w)+')';
  this.shadow.style.width=px(this.w*s.count*scale);this.shadow.style.height=px(this.h*scale);
  const shX=.32+.68*Math.abs(Math.cos(s.yaw));
  this.shadow.style.transform='translate(-50%,-50%) translate('+px(4+s.lift*.45)+','+px(9+s.lift*.15)+') scaleX('+shX.toFixed(3)+')';
  this.shadow.style.opacity=(.78-.23*Math.min(1,s.lift/35)).toFixed(3);this.shadow.style.filter='blur('+px(9+s.lift*.23)+')';
 }
 // 全張翻面與沿摺線打開使用同一張紙；三折先收內摺，再讓封面緩緩貼上。
 async go(leaf,back,speed=1){
  if(this.destroyed||this.busy)return false;
  const from=this.pose(this.leaf,this.back),to=this.pose(leaf,back),turn=from.back!==to.back,wrap=this.n===3&&from.leaf===2&&leaf===0;
  if(!turn&&from.leaf===leaf)return true;
  if(rm()){this.leaf=leaf;this.back=back;this.layout(to.count);this.render(to);return true}
  this.busy=true;this.layout(1);this.render({...from,active:true});const token=++this.id,duration=(turn?850:wrap?1760:1120)*speed;
  return new Promise(resolve=>{
   let start=null;
   const tick=now=>{
    if(token!==this.id||this.destroyed||!this.host.isConnected){this.busy=false;resolve(false);return}
    if(start===null)start=now;
    const t=clamp((now-start)/duration),u=ease(t),env=phase(t),s={...from,active:t>0&&t<1};
    s.count=lerp(from.count,to.count,u);s.center=lerp(from.center,to.center,u);
    if(turn){
     const d=to.back?1:-1;s.yaw=lerp(from.yaw,to.yaw,u);const flex=(this.n===1?.79:from.leaf===this.n-1?.56:.24);
     s.rootBend=d*flex*env;s.leftBend=s.rootBend*(from.left?2:-.45);s.rightBend=s.rootBend*(from.right?-2:.45);
     s.lift=Math.min(31,this.w*.12)*env;s.roll=d*.039*Math.sin(2*PI*t)*env;s.tilt=-.071*env;
    }else{
     // 外緣先輕輕掀起，摺線慢半拍跟上；中段加速，末段微回彈而非硬停。
     const l=wrap?clamp((t-.52)/.48):t,r=wrap?clamp(t/.56):t;
     s.left=lerp(from.left,to.left,hinge(l));s.right=lerp(from.right,to.right,hinge(r));
     if(from.left!==to.left){
      const closing=to.left>from.left;
      s.leftBend=closing?Math.min(.54*peel(l),(PI-s.left)*.88):-(Math.min(.58*peel(l),s.left*.91+.045)-settle(l));
     }
     if(from.right!==to.right){
      const closing=to.right<from.right;
      s.rightBend=closing?-Math.min(.54*peel(r),(PI+s.right)*.88):Math.min(.58*peel(r),-s.right*.91+.045)-settle(r);
     }
     // 只在紙翼真的向外展開時才後退視角，封面掀起的前半段維持穩定。
     const left=this.n>1?extent(s.left):0,right=this.n===3?extent(s.right):0;
     s.count=1+left+right;s.center=(right-left)/2;
     s.lift=Math.min(9,this.w*.045)*env;s.tilt=-.027*env;s.roll=.009*Math.sin(2*PI*t)*env;
    }
    this.render(s);
    if(t<1)requestAnimationFrame(tick);else{this.leaf=leaf;this.back=back;this.busy=false;this.layout(to.count);this.render(to);resolve(true)}
   };
   requestAnimationFrame(tick);
  })
 }
 destroy(){this.destroyed=true;this.id++;this.observer.disconnect()}
}
window.PaperViewer=PaperViewer;
})();
