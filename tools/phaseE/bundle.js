/* 把好幾支前台程式縮小、合成一支（2027-01-01）。由 split_assets.py 呼叫，不用自己跑。
   輸入（stdin）：[[檔名, [[程式名稱, 原始碼], …]], …]；輸出（stdout）：{檔名: 合併後的程式}
   - 只刪註解、空白，縮短函式裡面的變數名稱；最外層的名稱不動，同一頁的其他程式照樣用得到
   - 每支程式佔一行、開頭有名稱：錯誤回報的「第幾行」就是哪一支
   - 原本各自是一支 <script>，一支出錯不會拖垮別支。合併後用 try 包起來維持一樣，錯誤照樣丟出來讓 fw-err 回報。
     最外層有 const、let、class、function 的程式不能包（名稱會出不去），維持原樣 */
const M=require('module'),load=M._load;M._load=function(n,...a){return n==='@jridgewell/source-map'?{}:load.call(this,n,...a)}; // 用不到 source map
const T=require('../vendor/terser/bundle.min.js');
(async()=>{const jobs=JSON.parse(require('fs').readFileSync(0,'utf8')),out={},fns={};
  for(const[file,parts]of jobs){const L=[];
    for(const[name,src]of parts){let r;try{r=await T.minify(src,{compress:false,mangle:true,format:{comments:false,ast:true,code:true}})}catch(e){throw new Error(`${name} 第 ${e.line} 行：${e.message}`)}
      const top=r.ast.body.filter(n=>['AST_Const','AST_Let','AST_Var','AST_DefClass','AST_Defun','AST_Using'].includes('AST_'+n.TYPE)||['Const','Let','Var','DefClass','Defun'].includes(n.TYPE));
      if(r.ast.body[0]?.TYPE==='Directive')throw new Error(name+' 開頭有 "use strict"，合併會影響別支程式');
      for(const f of top)if(f.TYPE==='Defun'){if(fns[f.name.name])throw new Error(`函式 ${f.name.name} 在 ${fns[f.name.name]} 和 ${name} 都有，合併後會互相蓋掉`);fns[f.name.name]=name}
      const c=r.code.replace(/;?\s*$/,'');L.push(`/*${name}*/`+(top.length?c+';':`try{${c}}catch(e){setTimeout(()=>{throw e})}`))}
    out[file]=L.join('\n')+'\n'}
  process.stdout.write(JSON.stringify(out))})().catch(e=>{console.error('合併程式失敗：'+e.message);process.exit(1)});
