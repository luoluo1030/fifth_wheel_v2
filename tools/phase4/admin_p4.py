# Phase 4 後台改動：由 tools/phase0/build_admin.py 以 exec 載入（共用 s 與 rep）
# 粉絲專區：梗詞典多一欄出處連結；新增二創藝廊、數位周邊（可加密）、企劃登機證、隱藏彩蛋
rep('<label class="full">台內梗詞典（梗｜意思）<textarea name="memes" placeholder="猩猩｜珞珞本人，糞作專業開箱員">${esc(lines(FAN.memes))}</textarea></label>',
    '<label class="full">台內梗詞典（梗｜意思｜出處精華網址，網址選填）<textarea name="memes" placeholder="猩猩｜珞珞本人，糞作專業開箱員｜https://www.youtube.com/watch?v=…">${esc(window.FW?.fanX?FW.fanX.memesText(FAN):lines(FAN.memes))}</textarea></label>')
rep('<div class="full act"><button class="btn p">存檔</button>${FAN.at?','${window.FW?.fanX?.fields(FAN)??\'\'}\n  <div class="full act"><button class="btn p">存檔</button>${FAN.at?')
rep("  await save(db.doc('cfg/fans'),{rules:","  const fx=window.FW?.fanX?await FW.fanX.read(e.target,FAN):{memes:parse(v.memes,['w','d'])};if(!fx)return;\n  await save(db.doc('cfg/fans'),{rules:")
rep(".slice(0,6)}},'粉絲專區已存檔",".slice(0,6)},...fx},'粉絲專區已存檔")
# 存檔成功後重畫表單，避免周邊密碼留在畫面上
rep("'粉絲專區已存檔，下次同步就會更新網站')});","'粉絲專區已存檔，下次同步就會更新網站')&&setTimeout(()=>{document.activeElement?.blur();renderFan()},200)});")
