/* 伍輪奇物博物館／等一下就回來。八格寬的立體書。 */
(() => {
'use strict';
const idx=(x,y)=>x+y*8, X=p=>p%8, Y=p=>Math.floor(p/8), start=16, next=(p,d)=>{
  let x=X(p)+[1,0,-1,0][d], y=Y(p)+[0,1,0,-1][d];
  return x<0||x>7||y<0||y>5?-1:idx(x,y)
};
const flap=(id,name,options,positions)=>({id,name,options,positions});
const pane=flap('pane','第五扇窗',['高窗','低窗'],[start,start]),
 chair=flap('chair','空椅',['靠窗','靠牆','居中'],[15,31,23]),
 book=flap('book','書櫃',['中央','下移','上移'],[21,29,13]),
 mirror=(id,name,p)=>flap(id,name+'鏡',['左斜 ＼','右斜 ／'],[p,p]),
 bridge=(x,rows)=>flap('bridge','紙橋',['上游','中游','下游'],rows.map(y=>idx(x,y))),
 a=mirror('red','朱',43),b=mirror('blue','藍',11),c=mirror('leaf','綠',15);
const pages=[
 {name:'毛球的第五扇窗', image:'cabin',who:'cc', by:'CC',word:'毛球磨亮了左邊那格木頭。蹲低一點，你就知道牠在等什麼。',
  map:['..#~.#..','.#.~....','...~....','.#.~##..','..._*...','..#~...#'],
  parts:[pane,chair], cameras:[], note:'窗子矮了，椅子對了，毛球在過橋時沾了一腳金粉。', tip:'把第五扇窗往下摺，讓空椅跟門口的腳印在同一橫排。',help:'毛球要坐著看見空椅。按紙件換位置，從足印畫路，沿途拾起金星。'},
 {name:'溪上紙橋',image:'golf',who:'damei',by:'大梅',word:'一座橋折了三次，只有一次，我推著點心車也能過去。',
  map:['*..~#...','.#.~..#.','...~....','..#~....','...~##..','...~..*.'],
  parts:[pane,book,bridge(3,[0,3,5]),chair], cameras:[], note:'一片餅乾屑夾在橋板底下。有人替推車留下了夠寬的路。', tip:'看紙橋兩端有沒有空地。大書櫃擋住了門外的視線。',help:'把書櫃挪出視線，摺出能通往對岸的橋。繞過書箱，拾齊兩顆金星。'},
 {name:'鏡頭之外',image:'booth',who:'noreen',by:'諾琳',word:'訪客想在這裡坐一下。他答應出借手的畫面，沒答應露臉。',
  map:['.*#...#.','.....~..','.....~..','#...#~..','.......*','..#..~..'],
  parts:[pane,flap('screen','青屏風',['上','中','下'],[12,20,36]),flap('fold','紫屏風',['左','中','右'],[33,35,38]),chair],
  cameras:[[4,1],[32,0]],note:'攝影機拍到了屏風上的金葉子。布幕後面，有人安心地脫下了帽子。',tip:'青屏風要在紅光穿過低窗前擋住它。紫屏風靠近左方鏡頭，給金星讓路。',help:'讓屏風截住攝影機的紅光。從足印到空椅，連一格都不能被拍到。'},
 {name:'星星燈的倒影',image:'arcade',who:'luoluo',by:'珞珞',word:'有些燈離椅子很遠。沒關係，我們可以一起讓光拐個彎。',
 map:['.*...*..','.#......','...~....','..#~..#.','..._.*..','...~....'],
 parts:[pane,a,b,c], cameras:[], lamp:[40,0],note:'三面鏡子把舊燈光送到了椅背。椅腳下壓著一小片銀色的紙。',tip:'光線碰到斜鏡會轉直角。先讓朱鏡往上送光，接著讓藍鏡接住。',help:'轉動三面鏡子，讓左下角的星星燈照亮空椅。金光能穿過小溪，人要走橋。'},
 {name:'留給下一位',image:'tree',who:'archivist',by:'值夜館員',word:'請讓我再走一次。從門外，走到那張一直空著的椅子。',
 map:['...~*...','.*.~....','...~....','.#.~....','...~....','...~.*..'],
 parts:[pane,mirror('leaf','綠',7),flap('screen','青屏風',['上','中','下'],[14,22,30]),mirror('red','朱',42),bridge(3,[1,3,5]),mirror('blue','藍',2),flap('fold','紫屏風',['左','中','右'],[33,34,36])],
 cameras:[[46,3],[32,0]],lamp:[40,0],note:'從第五扇窗看得見空位了。翻到椅背那一頁，夾著一張沒寫完的舊紙。',tip:'相機從下方、左方拍來。沿金光找左下角的燈，讓它繞過所有屏風，順著最上排折去右側。',help:'窗外看見亮著的椅子，途中拾齊三顆金星，別讓鏡頭照到訪客。屏風也會擋住金光。'},
 {name:'依序寄出的四顆星', image:'post',who:'cc',by:'CC',word:'我的第一封信寄給了替我收信的人。最後一封，你想寄給誰？',
  map:['..~*.~.*','..~..~..','..~..~..','..~*.~..','..~..~..','*.~..~..'],
  order:[40,3,27,7], parts:[pane,flap('bridge','西橋',['上游','中游','下游'],[2,10,34]),flap('east','東橋',['上游','中游','下游'],[13,29,45]),flap('screen','青屏風',['上','中','下'],[12,20,36]),chair],
  cameras:[[44,3]],note:'依序寄出四顆星。',tip:'先看第一顆星在哪一岸。上半部要讓出空間，沿著兩座橋接上四個編號。',help:'依 1、2、3、4 的順序送信。西橋靠左、東橋靠右。走過的格子不能踩第二次。'},
 {name:'對摺的兩個人', image:'dawn',who:'luoluo',by:'珞珞',word:'你走一步，我就走一步。再過一座橋，我們就可以各自回家啦。',
  map:['+.~.....','..~...+*','..~.....','..~*....','..~.....','..~.....'],
  twin:true,parts:[pane,flap('bridge','紙橋',['上游','中游','下游'],[10,26,42]),flap('screen','青屏風',['上','中','下'],[12,20,36]),flap('fold','紫屏風',['左','中','右'],[41,43,46])],
  cameras:[[4,1],[40,0]],note:'你我走在同一張紙的兩面。',tip:'把書轉半圈，紫線就跟綠線重合。除了自己手邊的金星，也要讓另一邊碰到藍星。',help:'你拾金星，珞珞拾藍星。從左邊畫路，右邊會反著走。兩人都要避開紅光和障礙。'}
];
function board(l,v) {
 const pos={},things={},g=l.map.join(''),stars=[],red=new Set(),beams=[],solid=new Set(),wall=new Set(), controls={};
 for (let i=0;i<48;i++){
   if(g[i]==='*')stars.push(i);if(g[i]==='+')stars.push(47-i);
   if(g[i]==='#'){things[i]='crate'; wall.add(i);solid.add(i)}
   if(g[i]==='~')solid.add(i);
 }
 const put=(p,id)=>{things[p]=id;solid.add(p);wall.add(p)};
 for (const part of l.parts){
   const id=part.id,p=pos[id]=part.positions[v[id]];
   if(id!=='pane')controls[p]=id;
   if(id==='bridge'||id==='east'){solid.delete(p);things[p]='bridge'}
   else if(id!=='chair'&&id!=='pane')put(p,id);
 }
 if(l.lamp)put(l.lamp[0],'lamp');
 l.cameras.forEach(([p])=>put(p,'camera'));
 const seat=pos.chair??23;
 things[seat]='chair';
 let lit=!l.lamp;
 function ray([p,d],gold){
  for(let j=0;j<100;j++){
   const t=next(p,d);if(t<0)break;
   beams.push([p,t,gold]);
   p=t;
   if(!gold&&wall.has(p))break;
   if(!gold)red.add(p);
   if(gold){
    if(p===seat){lit=true;break}
    const id=things[p];
    if(['red','blue','leaf'].includes(id))d=(v[id]?[3,2,1,0]:[1,0,3,2])[d];
    else if(wall.has(p))break;
   }
  }
 }
 l.cameras.forEach(r=>ray(r,false));if(l.lamp)ray(l.lamp,true);
 const shade=Array.from(wall).filter(p=>Y(p)===2).sort((a,b)=>a-b)[0];
 const reason=!v.pane?'窗框太高，我只看見了木板。':shade!==undefined?'有'+(things[shade]==='book'?'一座書櫃':'一片屏風')+'擋在我和椅子之間。':seat!==23?'我看見牆了。空椅在哪一排？':!lit?'我看得見輪廓，可是椅子還在暗處。':red.has(seat)?'一坐下就會入鏡。':'';
 if(l.order)stars.splice(0,stars.length,...l.order);
 return {order:l.order,twin:l.twin,pos,things,g,stars,red,beams,solid,wall,controls,seat,lit,shade,reason};
}
const free=(b,p)=>!b.solid.has(p)&&!b.red.has(p);
const safe=(b,p)=>free(b,p)&&(!b.twin||free(b,47-p));
const inOrder=(b,path,p)=>!b.order||!b.order.includes(p)||b.order.find(q=>!path.includes(q))===p;
const hasAll=(b,path)=>b.stars.every(p=>path.includes(p));
function plan(b,path,budget=65000){
 if(!path.every(p=>safe(b,p)))return null;
 let used=new Set(path),best=null;
 function walk(p){
  if(--budget<0)return;
  if(p===b.seat){if(hasAll(b,path))best=path.slice();return}
  if(best&&path.length>=best.length-1)return;
  let target=b.stars.find(t=>!used.has(t))??b.seat;
  const distance=q=>Math.abs(X(q)-X(target))+Math.abs(Y(q)-Y(target));
  const options=[0,1,2,3].map(d=>next(p,d)).filter(t=>t>=0&&safe(b,t)&&!used.has(t)&&inOrder(b,path,t)).sort((q,r)=>distance(q)-distance(r));
  for(const t of options){
   path.push(t);used.add(t);walk(t);used.delete(t);path.pop();
  }
 }
 walk(path.at(-1));return best
}

/* scene */
const brick='#522f36',ink='#281e34',gold='#ffd177',ivory='#ffefc2',teal='#72ffdc';
function paint(c,D) {
 const {v,b,l,path,view,seen,images,width:W,mini,hover,guide,walk,turn,time}=D;
 const H=520,t=time/1000,starT=Math.round(Math.sin(t*3)*2);
 const box=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))};
 function trace(pts){c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));}
 function poly(f,...pts){trace(pts); c.closePath();c.fillStyle=f;c.fill()}
 function line(f,w,...pts){trace(pts);c.strokeStyle=f;c.lineWidth=w;c.stroke()}
 function shade(x,y,w,h,from,to){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,from);g.addColorStop(1,to);box(x,y,w,h,g)}
 function image(id,x,y,w,h){let a=images[id];if(!a?.naturalWidth)return;
 const z=Math.max(w/a.naturalWidth,h/a.naturalHeight);c.drawImage(a,(a.naturalWidth-w/z)/2,(a.naturalHeight-h/z)/2,w/z,h/z,x,y,w,h)}
 function glow(x,y,r,f){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,'transparent');box(x-r,y-r,r*2,r*2,g)}
 function star(x,y,r,f=gold){
   poly(f,[x,y-r],[x+r*.28,y-r*.29],[x+r*.85,y],[x+r*.28,y+r*.29],[x,y+r],[x-r*.28,y+r*.29],[x-r*.85,y],[x-r*.28,y-r*.29])
 }
 function chairPic(x,y,scale,lit){
   c.save();c.translate(x,y);c.scale(scale,scale);
   if(lit)glow(0,-16,42,'#fff0a985');
   for(const k of [-16,10]){box(k,-33,6,45,ink);box(k+1,-32,3,43,lit?'#e1a054':'#7f5c50')}
   box(-17,-33,34,20,ink);box(-15,-35,30,19,lit?'#f2b263':'#996449');box(-12,-32,24,14,lit?'#ab5239':'#553246');
   star(0,-25,6,lit?ivory:'#977055');
   box(-19,-15,38,13,ink);box(-17,-13,34,7,lit?'#f28b55':'#714553');box(-16,-13,32,2,lit?ivory:'#ab7273');
   box(-15,-2,30,3,brick);
   c.restore();
 }
 function panel(x,y,scale,id){
   c.save();c.translate(x,y);c.scale(scale,scale);
   box(-19,-29,38,42,ink);box(-17,-27,34,36,'#c17948');
   if(id==='book'){
     for(let j=0;j<3;j++){
      box(-15,-24+j*11,30,9,brick);for(let k=0;k<7;k++)box(-14+k*4,-23+j*11+k%2,3,7-k%2,['#87d3bd','#c86237',gold,'#e69b77'][(k+j)%4])
     }
   }else{
    for(let k=-1;k<=1;k++){
     box(k*11-4,-25,9,32,id==='screen'?'#2a796a':'#735996');box(k*11-4,-18,9,21,id==='screen'?'#4bb892':'#ad81c4');star(k*11,-6,5);
    }
   }
   box(-20,-30,40,2,gold);c.restore()
 }
 c.save();
 c.clearRect(0,0,W,H);
 c.imageSmoothingEnabled=false;
 c.lineCap='round';c.lineJoin='round';
 // The paper cover, gilded page edges and center stitching
 const mid=W/2;
 function leaf(off,color) {
   poly(color,[4,12+off],[mid-32,4+off],[mid,12+off],[mid+32,4+off],[W-4,12+off],[W-4,H-39+off],[mid+32,H-37+off],[mid,H-25+off],[mid-32,H-37+off],[4,H-39+off])
 }
 for(const [o,f] of [[18,ink],[15,'#a95d40'],[12,'#573237'],[10,'#d59450'],[7,'#95663e'],[4,'#e7c489'],[2,'#82573e'],[0,'#f6daa1']])leaf(o,f);
 for(let i=-1;i<=1;i+=2)for(let k=0;k<7;k++)box(mid+i*k*4,21,4,460,'rgba(115,68,47,'+(.16-.02*k)+')');
 box(mid,15,2,H-45,'#a46f4b');
 for(let y=31;y<H-34;y+=24)line('#ffefba',2,[mid-4,y],[mid+5,y+4]);
 
 poly('#6c3152',[W-57,H-49],[W-34,H-49],[W-34,H-1],[W-45,H-10],[W-57,H-1]);
 star(W-45,H-30,8);
 // Diorama silhouette, borrowed painted scenery and gilt proscenium
 box(15,26,W-30,420,brick);box(18,29,W-36,415,'#3f3c59');
 image('back',18,29,W-36,127);
 shade(18,29,W-36,111,'#24132e13','#311a3190');
 const nx=mini?4:6,fw=(W-36)/nx;
 for(let i=0;i<=nx;i++){
   const x=18+i*fw;
   box(x-5,26,10,112,brick);box(x-2,28,4,110,'#b67b43');box(x-5,31,10,5,gold);
   if(i===nx)break;
   line('#6f402c',6,[x,57],[x+fw*.2,35],[x+fw*.8,35],[x+fw,57]);
   line(gold,2,[x,57],[x+fw*.2,35],[x+fw*.8,35],[x+fw,57]);
   if(i%2===0){
    const xx=x+fw/2;
    line(gold,1,[xx,35],[xx,55]);glow(xx,63,38,'#ffa13bcb');box(xx-8,53,16,20,brick);box(xx-6,55,12,16,'#ffab42');box(xx-4,57,8,11,'#fff7b4');star(xx,64,8,ivory)
   }
 }
 if(view){
  // Cutaway at the visitor's eye height. The top sill descends with the paper flap.
  const left=34,right=W-34,top=48,bottom=432,sill=v.pane?370:157;
  box(left,top,right-left,bottom-top,ink);
  image('back',left+6,top+5,right-left-12,bottom-top-10);shade(left+6,top+5,right-left-12,bottom-top-10,'#14244326',b.lit?'#140b2666':'#201633c9');
  const xx=mid+(Y(b.seat)-2)*(mini?104:204);
  if(b.lit)glow(xx,260,144,'#ffce696b');
  chairPic(xx,301,mini?2.4:3.2,b.lit);
  if(b.shade!==undefined)panel(mid,333,mini?6:8,b.things[b.shade]);
  for(let i=0;i<2;i++){
    const xx=i===0?left:right;
    for(const [k,col] of [[20,ink],[14,'#b76a40'],[8,gold],[4,'#83473b']])box(xx-k/2,top,k,bottom-top,col);
  }
  box(left+4,sill,right-left-8,bottom-sill,'#49283a');
  for(let y=sill+3;y<bottom-19;y+=24){
    shade(left+8,y,right-left-16,22,'#b3784b','#764135');box(left+8,y,right-left-16,2,'#e4a969')
  }
  box(left-8,sill-8,right-left+16,16,ink);box(left-5,sill-5,right-left+10,9,'#d59354');box(left-5,sill-5,right-left+10,2,gold);
  line(!b.reason?teal:'#ff996b',2,[left+12,242],[mid-23,242]);star(mid,242,14,!b.reason?teal:'#ff996b');
  box(18,414,W-36,39,'#291e36');
  c.textAlign='center'; c.font='bold 17px Night, sans-serif';c.fillStyle=!b.reason?teal:ivory;
  c.fillText(b.reason||'看見了！空椅就在我面前。',mid,440,W-55);
  c.restore();return;
 }
 const {dx,dy,offset,tx,ty}=D.geom;
 function pt(x,y){return [tx+dx*x-offset*y,ty+dy*y]}
 function at(p){return pt(X(p),Y(p))}
 const floor=[pt(-.5,-.5),pt(7.5,-.5),pt(7.5,5.5),pt(-.5,5.5)];
 poly(ink,...floor.map(([x,y])=>[x,y+13]));poly('#81482f',...floor.map(([x,y])=>[x,y+10]));
 line(gold,2,...floor.slice(2).map(([x,y])=>[x,y+5]));
 poly('#37263f',...floor);line('#c4894c',5,...floor,floor[0]);
 function cell(p,f,r=1){
   let x=X(p),y=Y(p),u=.5-r/dx,w=.5-r/dy;
   poly(f,pt(x-u,y-w),pt(x+u,y-w),pt(x+u,y+w),pt(x-u,y+w))
 }
 for(let p=0;p<48;p++){
   let [x,y]=at(p),n=(X(p)+Y(p))%2;
   const water=b.g[p]==='~'||b.g[p]==='_';
   cell(p,water?['#1b4761','#225a72'][n]:['#986445','#a97753'][n]);
   cell(p,water?['#225974','#27718a'][n]:['#d7a674','#e1b67f'][n],3);
   if(water){
    for(let j=0;j<5;j++){
     let u=x+Math.sin(t+j*2)*dx*.22;
     box(u-7,y-20+j*9,11+j*2,2,j%2?'#529bb1':'#8dc4c5');
    }
   }else{
    for(let j=-1;j<=1;j++){
     const u=dx*.28;
     line('#eec18b',1.5,[x-u,y+j*11],[x+u,y+j*11])
    }
    if(!b.things[p]&&!b.red.has(p))poly('#91563783',[x,y-3],[x+4,y],[x,y+3],[x-4,y]);
   }
   if(b.g[p]==='_'||b.things[p]==='bridge'){
    for(let k=-2;k<=2;k++){
     box(x+k*dx/5-dx/10,y-21,dx/5,42,brick);
     box(x+k*dx/5-dx/10+1,y-19,dx/5-2,38,'#ce814c');
     box(x+k*dx/5-1,y-15,3,3,gold);box(x+k*dx/5-1,y+12,3,3,gold)
    }
    for(let j of [-20,16])box(x-dx/2,y+j,dx,4,gold)
   }
   if(b.red.has(p)){
     cell(p,'#b9102c77',2);
     for(let k=-1;k<=1;k++)line('#ffa59d',2,[x+k*9-4,y+9],[x+k*9+4,y-9])
   }
 }
 c.font='bold '+(mini?16:14)+'px monospace';
 c.textAlign='center';
 for(let j=0;j<8;j++){
   const [x,y]=pt(j,5.5);
   c.fillStyle='#674436';c.fillText(String.fromCharCode(65+j),x,y+30);
 }
 for(let j=0;j<6;j++){
   const [x,y]=pt(7.5,j);
   box(x+2,y-11,18,21,ink);c.fillStyle=gold;c.fillText(String(j+1),x+11,y+5)
 }
 // Visitor's view line; a failed beam stops at the first opaque object.
 const [ox,oy]=at(start);
 c.setLineDash([5,7]);line(b.reason?'#5c3b39b0':'#e7ffff',2,[ox-dx*.6,oy-15],[v.pane?at(b.shade??23)[0]:ox,oy-15]);
 c.setLineDash([]);
 for(const [p,q,warm] of b.beams){
   let [x,y]=at(p),[u,w]=at(q);
   line(warm?'#9a5609b0':'#841637b0',8,[x,y-6],[u,w-6]);
   line(warm?'#ffe13a':'#ff514e',5,[x,y-6],[u,w-6]);
   line(warm?'#fff6ae':'#ffbbab',2,[x,y-6],[u,w-6])
 }
 const end=path.at(-1);
 if(path.length>1){
   const pts=path.map(at);
   line('#164244',10,...pts);line(teal,5,...pts);
   for(let p of path){const [x,y]=at(p);box(x-4,y-4,8,8,'#275e53');box(x-2,y-2,4,4,ivory)}
 }
 if(b.twin){
   const pts=path.map(p=>{const [x,y]=at(47-p);return [x+5,y+6]});
   if(pts.length>1){
    line('#381955',7,...pts); c.setLineDash([6,5]);line('#d99bff',4,...pts);c.setLineDash([]);
   }
   const [x,y]=pts.at(-1);box(x-6,y-6,12,12,ink);box(x-4,y-4,8,8,'#e9baff');
   for(let d=0;d<4;d++){
    const q=next(end,d);
    if(q!==-1&&!path.includes(q)&&safe(b,q)&&walk<0&&end!==b.seat){
     const [u,w]=at(47-q);line('#8544a6',3,[u+6,w+3],[u+10,w+7],[u+6,w+11],[u+2,w+7],[u+6,w+3])
    }
   }
 }
 if(guide&&guide.length>1){c.setLineDash([4,7]);line('#593970',5,...guide.map(at));c.setLineDash([])}
 if(walk<0&&end!==b.seat){
  for(let d=0;d<4;d++){
   const q=next(end,d);
   if(q!==-1&&!path.includes(q)&&safe(b,q)&&inOrder(b,path,q)){
    let [x,y]=at(q);
    cell(q,hover===q?'#9affdbb0':'#baffdf66',4);
    line('#22665b',2,...[[-.38,-.35],[.38,-.35],[.38,.35],[-.38,.35],[-.38,-.35]].map(([u,v])=>pt(X(q)+u,Y(q)+v)))
   }
  }
 }
 for(let p=0;p<48;p++){
   let [x,y]=at(p);const id=b.things[p];
   if(id&&id!=='bridge')poly('#59344678',[x-21,y+13],[x+14,y+13],[x+dx*.47,y+3],[x+9,y-4],[x-21,y+4]);
   c.save();
   const unit=mini ? .86 : 1.15;
   const flip=turn.id===id&&time-turn.at<320?Math.sin(Math.PI*(time-turn.at)/320):0;
   if(flip){c.translate(x,y);c.scale(1,.99-.86*flip);c.translate(-x,-y)}
   if(id==='chair')chairPic(x,y+4,unit,b.lit);
   if(id==='book'||id==='screen'||id==='fold')panel(x,y,unit,id);
   if(id==='crate'){
     c.translate(x,y);c.scale(unit,unit);
     poly(ink,[-20,-15],[-11,-23],[20,-23],[20,4],[11,13],[-20,13]);
     poly('#b8703b',[-17,-15],[-10,-21],[17,-21],[10,-15]);box(-18,-13,28,24,'#6f3e32');
     box(-16,-11,24,20,'#a15d38');line('#e6a459',3,[-15,-10],[7,8]);line('#e6a459',3,[7,-10],[-15,8]);box(-18,-14,28,3,gold);box(-18,7,28,3,'#ca8441')
   }
   if(id==='lamp'){
     glow(x,y-12,36,'#ffc63c');box(x-14,y+8,28,5,brick);box(x-4,y-9,8,18,'#6a342d');star(x,y-11,23,'#8c4b2e');star(x,y-11,18,'#ffe451');star(x,y-11,12,'#fffbd6')
   }
   if(id==='camera'){
     const dir=l.cameras.find(a=>a[0]===p)[1];
     line(ink,4,[x-10,y+12],[x,y-6],[x+10,y+12]);box(x-13,y-24,26,20,ink);box(x-10,y-21,20,14,'#46607a');
     c.translate(x,y-13);c.rotate(dir*Math.PI*.5);
     poly(ink,[9,-5],[19,-10],[19,10],[9,5]);box(16,-7,3,14,'#ff534b');box(-6,-4,7,7,'#ff8473')
   }
   if(['red','blue','leaf'].includes(id)){
    c.translate(x,y-5);
    const color={red:'#e14d47',blue:'#277acf',leaf:'#247759'}[id];
    box(-17,-18,34,36,ink);box(-15,-16,30,32,color);box(-13,-14,26,28,'#28253d');
    c.rotate(v[id]?-.7854:.7854);box(-19,-5,38,10,'#a86a2b');box(-19,-4,38,8,gold);box(-18,-3,36,5,'#a1d8ff');box(-14,-2,28,2,'#fff');
    c.rotate(v[id] ? .7854 : -.7854);box(-9,11,18,17,color);
    c.fillStyle='#fff7d2';c.textAlign='center'; c.font='bold 14px Night,sans-serif';c.fillText({red:'朱',blue:'藍',leaf:'綠'}[id],0,25)
   }
   if(b.g[p]==='*'||b.g[p]==='+'){
    const blue=b.g[p]==='+',taken=path.includes(blue?47-p:p);
    glow(x,y,28,blue?'#b5e8ff':'#fff5a5');star(x,y+starT,18,ink);star(x,y+starT,14,taken?teal:blue?'#59a6ff':'#ffc125');star(x,y+starT,7,blue?'#9cdcff':ivory);
    if(b.order){
      box(x-9,y-11,18,22,ink);c.fillStyle=taken?teal:gold;c.textAlign='center';c.font='bold 17px monospace';c.fillText(String(b.order.indexOf(p)+1),x,y+6)
    }
   }
   c.restore();
 }
 for(let k=0;k<2;k++){
  const x=ox-11+k*14,y=oy+k*8-5;
  box(x-2,y-4,8,12,ink);box(x-1,y-3,6,9,gold);box(x-1,y+9,6,4,ink)
 }
 // Hinged window and folded paper frame on the near edge
 const wx=ox-dx*.5-9,hy=v.pane?oy-21:oy-47;
 box(wx-9,oy-51,20,68,brick);box(wx-7,oy-49,16,64,'#cf8542');box(wx-5,hy,12,29,'#223f52');box(wx-4,hy+2,10,25,v.pane?teal:'#71a1b6');box(wx-6,hy+13,14,3,brick);box(wx-14,oy-52,30,5,gold);
 if(walk>=0){
   const k=Math.floor(walk),z=walk-k,[x,y]=at(path[k]),[u,j]=at(path[k+1]??path[k]);
   const a=x+(u-x)*z,h=y+(j-y)*z-4*Math.sin(Math.PI*z);
   if(b.twin){
     const [ox,oy]=at(47-path[k]),[ex,ey]=at(47-(path[k+1]??path[k]));
     const rx=ox+z*(ex-ox),ry=oy+z*(ey-oy)-4*Math.sin(Math.PI*z);
     glow(rx,ry,27,'#c4aaff');
     if(images.other?.naturalWidth)c.drawImage(images.other,rx-15,ry-60,30,66);else star(rx,ry,12,'#c5a1ff')
   }
   glow(a,h,27,'#ffffbd');if(images.hero?.naturalWidth)c.drawImage(images.hero,a-12,h-60,24,66);else star(a,h,12,ivory);
 }else{
   const [x,y]=at(end);glow(x,y,20,'#c0ffcc');
   poly(ink,[x-10,y-21+starT],[x+10,y-21+starT],[x,y-9+starT]);poly(teal,[x-7,y-19+starT],[x+7,y-19+starT],[x,y-12+starT])
 }
 c.restore();
}

const pars=[11,19,15,15,21,23,23];
const patterns=[
 {pane:1,chair:2},{pane:1,chair:2,book:1,bridge:2},
 {pane:1,chair:2,screen:0,fold:0},{pane:1,red:1,blue:1,leaf:0},
 {pane:1,red:1,blue:1,leaf:0,screen:2,fold:0,bridge:1},
 {pane:1,bridge:0,east:0,screen:2,chair:2},{pane:1,bridge:0,screen:0,fold:0}];
const sigils={pane:'M4 20V9C4 1 20 1 20 9V20Z M12 4V20 M4 12H20',chair:'M6 14V4H18V14 M4 14H20V17H4Z M6 17V21 M18 17V21 M9 9H15',book:'M4 21V3H20V21Z M4 12H20 M8 12V6 M12 12V5 M15 6L17 11 M8 21V15 M12 21V15 M16 21V14',bridge:'M2 18Q12 5 22 18 M2 12Q12 -1 22 12 M4 10V20 M20 10V20 M12 7V11',screen:'M3 4L9 7L15 4L21 7V20L15 17L9 20L3 17Z M9 7V20 M15 4V17',mirror:'M4 17L17 4L20 7L7 20Z M4 5H10 M7 2V8 M16 17H21 M18 14V20',eye:'M1 12 Q12 -3 23 12 Q12 27 1 12Z M8 12 A4 4 0 1 1 16 12 A4 4 0 1 1 8 12',step:'M7 3C2 3 3 11 6 13H10Q12 3 7 3Z M6 16H10V19H6Z M17 6C13 6 14 14 15 16H19Q23 6 17 6Z M15 19H19V22H15Z',help:'M8 18Q8 16 5 12C0 0 24 0 19 12Q16 16 16 18Z M10 21H14',edit:'M12 2L15 9L22 12L15 15L12 22L9 15L2 12L9 9Z'};
const icon=id=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+(sigils[id==='fold'?'screen':id==='east'?'bridge':id]||sigils.mirror)+'"/></svg>';
function mount(root,index,api){
 const l=pages[index],saved=api.saved||{};
 let live=true,done=false,pressed=false,lastT=0,lastPaint=-100,raf,hints=0,contact=-1,walking=0;
 const section=document.createElement('section');section.className='ep4';
 root.replaceChildren(section);
 const defaults={pane:0,chair:0,bridge:index>4?2:0,east:2,book:0,screen:index===2||index===6?2:0,fold:2,red:0,blue:0,leaf:1};
 const v={};
 for(const part of l.parts)v[part.id]=part.options[saved.v?.[part.id]]!==undefined?saved.v[part.id]:defaults[part.id];
 const D={l,v,b:board(l,v),path:[start],walk:-1,seen:false,view:false,turn:{id:null,at:-500},hover:-1,time:0,images:{}};
 if(Array.isArray(saved.path)&&saved.path[0]===start)for(const p of saved.path.slice(1,48)){
   if(!Number.isInteger(p)||!inOrder(D.b,D.path,p)||!safe(D.b,p)||D.path.includes(p)||D.path.at(-1)===D.b.seat||![0,1,2,3].some(d=>next(D.path.at(-1),d)===p))break;
   D.path.push(p)
 }
 D.seen=!D.b.reason&&saved.seen===true;
 for(const [id,src] of Object.entries({hero:'smile',back:l.image,...(l.twin?{other:'luoluo'}:{})})){
   const im=new Image();im.src='art/'+src+'.webp';D.images[id]=im
 }
 const q=s=>section.querySelector(s);
 section.innerHTML=`
 <div class="b4-caption">
   <div class="b4-avatar"><img alt="" src="art/${l.who}.webp"></div>
   <div><b>${index>4?'番外 '+(index-4)+' / 2　'+l.name:l.by+'的頁邊筆記'}</b><p>${l.word}</p></div>
 </div>
 <div class="b4-stage">
   <canvas tabindex="0" role="application" aria-label="立體書。從黃腳印開始，點選或拖曳到相鄰地磚，也能用方向鍵畫路。"></canvas>
   <div class="b4-status"><span></span><span></span><span></span></div>
 </div>
 <div class="b4-actions">
   <div class="b4-brief"><strong>本頁心願</strong> ${l.help}</div>
   <div class="b4-ruler"><span>點一下翻折</span><button data-act="reset">還原紙件</button></div>
   <div class="b4-parts">${l.parts.map(part=>`<button class="b4-${part.id}" data-act="${part.id}">${icon(part.id)}<span>${part.name}</span><b></b></button>`).join('')}</div>
   <div class="b4-play">
   <button data-act="view">${icon('eye')}<span></span></button>
   <button data-act="walk">${icon('step')}<span></span></button></div>
 </div>
 <div class="b4-lines">
  <div class="b4-note" role="status" aria-live="polite"></div>
  <div class="b4-tools">
   <button data-act="undo">退一格</button><button data-act="erase">擦掉路線</button><button data-act="hint">${icon('help')}提示</button>
  </div>
 </div>`;
 const canvas=q('canvas'),ctx=canvas.getContext('2d'),noteEl=q('.b4-note');
 const say=(s,ok=false)=>{noteEl.textContent=s;noteEl.classList.toggle('b4-good',ok)};
 const btn=id=>q('[data-act="'+id+'"]');
 function resize(){
   const mini=canvas.clientWidth<545,w=mini?444:800;
   D.width=w;D.mini=mini;
   const dx=mini?47:83,dy=56,offset=mini?2:8;
   D.geom={dx,dy,offset,tx:(w-8*dx)/2+dx/2+offset*2.5,ty:131};
   canvas.width=w*2;canvas.height=1040;ctx.setTransform(2,0,0,2,0,0);
   lastPaint=-100;
 }
 const observer=typeof ResizeObserver!=='undefined'?new ResizeObserver(()=>{if(live)resize()}):null;
 resize();observer?.observe(canvas);
 function update(save=true){
   const {path,b,view,seen,walk}=D,stars=b.stars.filter(p=>path.includes(p)).length;
   const status=q('.b4-status').children;
   status[0].textContent=seen?'看見空椅':'待看空椅';
   status[1].textContent=(l.twin?'雙星 ':'金星 ')+stars+' / '+b.stars.length;
   status[2].textContent=(path.length-1)+' 步 · 描金 '+pars[index];
   [seen,stars===b.stars.length,path.length-1<=pars[index]&&path.at(-1)===b.seat].forEach((flag,i)=>status[i].classList.toggle('b4-ok',flag));
   for(const part of l.parts){
      const button=btn(part.id),val=part.options[v[part.id]];
      button.querySelector('b').textContent=val;
      button.title=part.name+'目前是'+val+'，點一下換成'+part.options[(v[part.id]+1)%part.options.length];
   }
   btn('view').querySelector('span').textContent=view?'回到書頁':seen?'再看一次':'門外視角';
   btn('view').classList.toggle('lit',!view&&!seen);
   btn('walk').querySelector('span').textContent=walk>=0?'停止':'試走';
   btn('walk').classList.toggle('lit',seen&&walk<0);
   for(const button of section.querySelectorAll('button')){
     const act=button.dataset.act;
     button.disabled=(walk>=0&&act!=='walk')||(['undo','erase'].includes(act)&&(path.length<2||view));
   }
   if(save)api.save({v:{...v},path:path.slice(),seen});
   lastPaint=-100;
 }
 function assess(){
   if(D.view){
    const success=!D.b.reason;
    D.seen=success;
    say(success?'空椅就在那裡。回到書頁，替訪客畫一條路。':D.b.reason,success)
   }
 }
 const actionTip='從左邊腳印出發，點亮框內的相鄰地磚，或拖曳畫路。點舊路能倒退。';
 function fold(id,reset=false){
   const part=l.parts.find(p=>p.id===id);
   if(reset)for(const p of l.parts)v[p.id]=defaults[p.id];
   else if(part)v[id]=(v[id]+1)%part.options.length;
   else return;
   api.sound('fold');D.turn={id,at:D.time};
   D.b=board(l,v);D.guide=null;
   if(D.b.reason)D.seen=false;
   const stop=D.path.findIndex((p,i)=>!safe(D.b,p)||D.path[i-1]===D.b.seat);
   if(stop!==-1)D.path.length=stop;
   if(reset){D.view=false;D.path=[start];D.seen=false;hints=0}
   if(D.view)assess();
   else if(reset)say('書頁回到最初的樣子。點「門外視角」看看訪客的視線。');
   else if(stop>=0)say('紙件移到了路上，已退到最後一格安全的地方。');
   else if(!D.seen)say(part.name+'已換成'+part.options[v[id]]+'。按「門外視角」確認看不看得見椅子。');
   else say(actionTip);
   update()
 }
 function glance(){
   D.view=!D.view;
   api.sound('fold');D.guide=null;
   if(D.view)assess();
   else say(D.seen?actionTip:'點紙件調整展間，再從門外看看。');
   update()
 }
 const charPos=p=>String.fromCharCode(65+X(p))+(Y(p)+1);
 function trace(p,drag=false){
   if(p<0||p>=48||D.view||D.walk>=0)return;
   const {b,path}=D,last=path.at(-1);
   if(p===last)return;
   if(path.includes(p)){
     if(drag&&path.at(-2)!==p)return;
     path.length=path.indexOf(p)+1;api.sound('click');say('沿著亮框繼續畫。');D.guide=null;update();return
   }
   if(last===b.seat){if(!drag)say('已經走到椅子了。點舊路回頭，或試走看看。');return}
   if(X(last)!==X(p)&&Y(last)!==Y(p)){if(!drag)say('一次沿一個方向畫，轉彎要先點轉角。');return}
   const delta=X(last)===X(p)?8*Math.sign(p-last):Math.sign(p-last);
   let reason='',steps=[],hasStar=false;
   for(let current=last+delta;current!==p+delta;current+=delta){
     if(path.includes(current)){reason='不能重複踩同一格，點舊路可以退回去。';break}
     if(!inOrder(b,path.concat(steps),current)){reason='信件要依序寄出。先去拿第 '+(b.order.findIndex(q=>!path.includes(q)&&!steps.includes(q))+1)+' 顆星。';break}
     if(b.twin&&!free(b,47-current)){reason='另一端的珞珞過不去。看看紫線前方的 '+charPos(47-current)+'。';break}
     if(!safe(b,current)){
       reason=b.red.has(current)?'這裡有紅光！轉動屏風擋住鏡頭，或繞開這一格。':b.g[current]==='~'?'鞋子會溼！找一段木橋過溪。':'前面有紙件擋著。從亮框裡挑一格落腳。';break
     }
     steps.push(current);if(b.stars.includes(current))hasStar=true;
     if(current===b.seat)break
   }
   if(reason){if(!drag){api.sound('no');say(reason)}return}
   path.push(...steps);api.sound(hasStar?'bell':'step');
   if(D.guide){const k=D.guide.indexOf(path.at(-1));D.guide=k<0?null:D.guide.slice(k)}
   if(path.at(-1)===b.seat){
     if(!hasAll(b,path))say('還有金星沒有拾起。點走過的格子改畫路線。');
     else say(D.seen?'路已經接到空椅了。按「試走」出發。':'路已接好。再到「門外視角」看一眼。',true)
   }else if(hasStar)say(hasAll(b,path)?'拾齊金星！接著把路畫到空椅。':'有顆星落在鞋尖上。還有其他金星等你。',true);
   else say('走到 '+charPos(path.at(-1))+'。沿亮框繼續，一條路不能重複踩同一格。');
   update()
 }
 function hint(){
   ++hints;api.sound('click');
   if(hints===1){say(l.tip+'　再按一次看折法。');return}
   if(!D.b.reason&&plan(D.b,[start])){
    if(D.view){D.view=false;update(false)}
    if(!D.seen){say('折好了。先切換「門外視角」看空椅，再回書頁。');return}
    const route=plan(D.b,D.path.slice());
    if(route){
      if(D.path.at(-1)===D.b.seat)say('一切就緒，按「試走」驗收。',true);
      else{
        D.guide=route.slice(D.path.length-1,D.path.length+3);
        const moves=D.guide.slice(1).map((p,i)=>({'1':'右','-1':'左','8':'下','-8':'上'})[p-D.guide[i]]);
        say('跟著紫色虛線走。接下來是「'+moves.join('、')+'」。需要時再按提示。')
      }
    }else{
      let cut=D.path.length-1;
      while(cut>1&&!plan(D.b,D.path.slice(0,cut)))cut--;
      say('前面沒有能拾齊星星的路。退回第 '+(cut-1)+' 步重新畫，或擦掉路線再按提示。')
    }
   }else{
     const desired=patterns[index],p=l.parts.find(part=>desired[part.id]!==v[part.id]&&!(part.id==='book'&&v.book===2));
     say(p?'試著把「'+p.name+'」翻成「'+p.options[desired[p.id]]+'」。再按提示能看下一步。':l.tip)
   }
 }
 function walk(){
   if(D.walk>=0){D.walk=-1;say('腳印停下來了，可以繼續改圖。');update(false);return}
   if(!D.seen||D.b.reason){
     D.view=true;assess();api.sound('fold');update();return
   }
   if(D.path.length===1){D.view=false;say(actionTip);update(false);return}
   D.view=false;D.walk=0;walking=0;D.guide=null;say('腳步輕一點，別驚動正在看書的人。');api.sound('step');update(false);
 }
 function check(){
   if(done||!live)return;
   const {path,b}=D;
   if(path.at(-1)!==b.seat||!hasAll(b,path)){
     D.walk=-1;api.sound('no');say(path.at(-1)!==b.seat?'地圖到這裡就斷了。請讓腳印接到空椅。':'有金星落在路旁，再試一趟好嗎？');update(false);return
   }
   done=true;api.win(l.note+(path.length-1<=pars[index]?' ✦ 描金頁角，'+(path.length-1)+' 步。':' 走了 '+(path.length-1)+' 步。'))
 }
 function allowed(){return live&&!done&&api.active()&&!api.paused()}
 section.addEventListener('click',e=>{
    const act=e.target.closest('button')?.dataset.act;if(act)e.stopPropagation(); // 「書櫃」的 data-act 也叫 book，不擋會同時打開夜間手帳
    if(!act||!allowed())return;
    if(act==='walk'){walk();return} if(D.walk>=0)return;
    switch(act){
      case 'view':glance();break;
      case 'hint':hint();break;
      case 'undo':if(D.path.length>1)trace(D.path.at(-2));break;
      case 'erase':trace(start);break;
      case 'reset':fold(null,true);break;
      default:fold(act)
    }
 });
 function hit(e){
   const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*D.width/r.width,y=(e.clientY-r.top)*520/r.height;
   const {dx,dy,tx,ty,offset}=D.geom;
   const i=Math.round((y-ty)/dy),j=Math.round((x-tx+offset*(y-ty)/dy)/dx);
   if(x<tx-offset*2-dx/2+3&&Math.abs(y-ty-2*dy)<45)return -2;
   if(j<0||j>7||i<0||i>5)return -1;
   return idx(j,i)
 }
 canvas.addEventListener('pointerdown',e=>{
   if(!allowed()||D.walk>=0||!e.isPrimary)return;
   if(D.view){glance();return}
   const p=hit(e),id=D.b.controls[p];
   if(p===-2){fold('pane');return}
   if(id&&id!=='chair'&&id!=='bridge'&&id!=='east'){fold(id);return}
   if(p<0)return;
   canvas.setPointerCapture?.(e.pointerId);
   pressed=true;contact=p;
   if(p!==D.path.at(-1))trace(p)
 });
 canvas.addEventListener('pointermove',e=>{
   if(!allowed()||D.walk>=0||D.view)return;
   const p=hit(e);D.hover=p;
   if(pressed&&contact!==p&&e.isPrimary){contact=p;trace(p,true)}
 });
 function lift(){pressed=false;contact=-1}
 canvas.addEventListener('pointerup',lift);
 canvas.addEventListener('pointercancel',lift);
 canvas.addEventListener('lostpointercapture',lift);
 function keys(e){
   if(!allowed()||D.walk>=0||e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
   const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
   if(d>=0&&!D.view){e.preventDefault();trace(next(D.path.at(-1),d))}
   else if(e.key==='Backspace'&&!D.view&&D.path.length>1){e.preventDefault();trace(D.path.at(-2))}
   else if(e.key==='Escape'&&D.view){e.preventDefault();glance()}
 }
 window.addEventListener('keydown',keys);
 function loop(t){
   if(!live||done)return;
   const dt=Math.min(100,t-lastT);lastT=t;
   if(allowed()){
     D.time+=dt;
     if(D.walk>=0){
       const before=D.walk|0;
       walking+=dt*(matchMedia('(prefers-reduced-motion: reduce)').matches?2:1);
       D.walk=Math.min(walking/235,D.path.length-1);
       if((D.walk|0)>before)api.sound(D.b.stars.includes(D.path[D.walk|0])?'bell':'step');
       if(walking/235>D.path.length+.6){check();if(done||!live)return}
     }
     if(t-lastPaint>=(D.walk>=0||D.time-D.turn.at<=330?30:90)){paint(ctx,D);lastPaint=t}
   }
   raf=requestAnimationFrame(loop)
 }
 update(false);
 say(D.seen?actionTip:'點紙件切換位置，再按「門外視角」確認。畫路可用點選、拖曳或方向鍵。');
 raf=requestAnimationFrame(loop);
 return ()=>{live=false;observer?.disconnect();cancelAnimationFrame(raf);window.removeEventListener('keydown',keys);section.remove()}
}
window.ep4={titles:pages.slice(0,5).map(l=>l.name),mount};
window.extra4=function extra4(root,api){
 let page=api.saved?.page===2?2:1;
 let responses=Array.isArray(api.saved?.responses)?api.saved.responses.slice(0,page-1):[];
 let draft=api.saved?.draft||null,cleanup,live=true;
 function present(){
   const sub={active:()=>live&&api.active(),paused:()=>api.paused(),sound:key=>api.sound(key),saved:draft,
    save(up){draft=up;api.save({page,responses:responses.slice(),draft})},
    win(note){
      if(!live)return;
      responses.push({note,answer:draft});
      if(page===1){
       cleanup();page=2;draft=null;api.save({page,responses:responses.slice(),draft});
       api.sound('bell');present();
       api.toast?.('四封信都送到了。第二頁輪到兩個人同行。');
       if(root.getBoundingClientRect?.().top<0)root.parentElement?.scrollTo?.({top:0})
      }else{
       api.save({page,responses:responses.slice(),draft});
       const steps=responses.map(a=>a?.answer?.path?.length-1).filter(t=>isFinite(t)).reduce((a,b)=>a+b,0);
       api.win('雙面燙金書籤｜正面有四枚郵戳，背面有兩雙平行的腳印。'+(steps?'共走了 '+steps+' 步。':''))
      }
    }
   };
   cleanup=mount(root,page+4,sub)
 }
 present();
 return ()=>{live=false;cleanup?.()}
}
})();

