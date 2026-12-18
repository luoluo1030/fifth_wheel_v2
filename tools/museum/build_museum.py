#!/usr/bin/env python3
"""重建 museum/index.html（可走動的樓層版）。
素材（角色、介面）與展品資料沿用 museum/classic/index.html 內嵌的 ASSETS、DATA；
地圖（可走範圍、遮擋、熱點）在 tools/museum/f1.json。
用法：python3 tools/museum/build_museum.py"""
import json, os, re
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
cls = open(os.path.join(ROOT, 'museum/classic/index.html'), encoding='utf-8').read()
def const(name):
    i = cls.index('const %s=' % name); j = cls.index('\n', i)
    return json.loads(cls[i + len(name) + 7:j].rstrip(';'))
DATA, ASSETS = const('DATA'), const('ASSETS')
tpl = open(os.path.join(os.path.dirname(__file__), 'museum.html'), encoding='utf-8').read()
used = set(re.findall(r"'((?:chr|ui|fx|evt)_[A-Za-z0-9_]+)'", tpl)) | {'ui_dialog_9s', 'ui_nameplate_9s', 'ui_next_arrow', 'ui_face_frame'}
MAP = json.load(open(os.path.join(os.path.dirname(__file__), 'f1.json'), encoding='utf-8'))
for _, sh, *_ in MAP['pets']: used |= {sh, sh + '_walk'}
for k in ('gorilla', 'wolf', 'cc', 'plumulq'): used.add('ui_face_' + k)
for k in ('game', 'kuso', 'song', 'pet'): used.add('ui_stamp_' + k)
used |= {k for k in ASSETS if k.startswith('ui_achv_')}
A = {k: v for k, v in ASSETS.items() if k in used}
dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
out = tpl.replace('%%DATA%%', dump(DATA)).replace('%%ASSETS%%', dump(A)).replace('%%MAP%%', dump(MAP))
open(os.path.join(ROOT, 'museum/index.html'), 'w', encoding='utf-8').write(out)
print('museum/index.html', len(out), 'bytes;', len(A), 'assets; missing:', sorted(u for u in used if u not in ASSETS))
