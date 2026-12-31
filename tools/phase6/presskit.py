#!/usr/bin/env python3
"""媒體素材包 presskit.zip 裡的主視覺、圖示要和網站單獨下載的 og.png、icon-512.png 同一張。
用法：python3 tools/phase6/presskit.py          不一樣就換成目前的檔案（build_all.sh 會跑）
      python3 tools/phase6/presskit.py --check  只檢查，不一樣就失敗（CI 用）"""
import io, os, sys, zipfile
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
Z = os.path.join(ROOT, 'presskit.zip')
SAME = {'fifthwheel-presskit/key-visual-1200x630.png': 'og.png', 'fifthwheel-presskit/icon-512.png': 'icon-512.png'}
new = {k: open(os.path.join(ROOT, v), 'rb').read() for k, v in SAME.items()}
with zipfile.ZipFile(Z) as z: items = [(i, z.read(i)) for i in z.infolist()]
names = {i.filename for i, _ in items}
assert set(SAME) <= names, '素材包少了：' + '、'.join(set(SAME) - names)
old = [i.filename for i, b in items if i.filename in new and new[i.filename] != b]
if not old: print('ok 素材包和單獨下載的圖一致'); sys.exit(0)
if '--check' in sys.argv: sys.exit('素材包裡的圖不是最新版：' + '、'.join(old) + '；請跑 python3 tools/phase6/presskit.py')
buf = io.BytesIO()
with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
    for i, b in items: z.writestr(i, new.get(i.filename, b), zipfile.ZIP_DEFLATED)
open(Z, 'wb').write(buf.getvalue()); print('已更新素材包：' + '、'.join(old))
