#!/usr/bin/env python3
"""把 Canva 產的原圖整理成遊戲素材：
  房間圖 → museum/img/rooms/<id>.webp（1500x1000）
  角色、寵物、道具 → museum/img/spr/*.webp（去背、切好方向）
  每間房可走範圍（以 4px 為一格的遮罩）、門、熱點的站位 → tools/museum2/rooms.json
用法：python3 tools/museum2/prep.py <原圖資料夾>
需要 numpy、scipy、Pillow。"""
import sys, os, json, base64
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage
sys.path.insert(0, os.path.dirname(__file__))
from rooms_cfg import ROOMS, GRID, NO_DOOR, DEF, FX
from cut_sprites import unwhite, split
from screens import screen_poly

HERE = os.path.dirname(__file__)
ROOT = os.path.join(HERE, '..', '..')
W, H, K = 375, 250, 4
DIRS = {'N': (-1, 0), 'S': (1, 0), 'W': (0, -1), 'E': (0, 1)}
OPP = {'N': 'S', 'S': 'N', 'W': 'E', 'E': 'W'}


def poly_mask(polys):
    m = Image.new('L', (W, H), 0); d = ImageDraw.Draw(m)
    for p in polys: d.polygon([(x / K, y / K) for x, y in p], fill=255)
    return np.array(m) > 0


def floor_mask(im, cfg):
    small = im.convert('RGB').resize((W, H), Image.BILINEAR)
    hsv = np.array(small.convert('HSV')).astype(float)
    Hh = hsv[..., 0] * 360 / 255; S = hsv[..., 1] / 255; V = hsv[..., 2] / 255
    q = poly_mask([cfg.get('quad', DEF)])
    if cfg.get('nocolor'):
        m = q.copy()
    else:
        m = (Hh >= 10) & (Hh <= 40) & (S >= .48) & (V >= .40) & q
        m |= poly_mask(cfg.get('walk', []))
        m = ndimage.binary_closing(m, iterations=2)
        m = ndimage.binary_opening(m, iterations=2)
    m &= ~poly_mask(cfg.get('block', []))
    lab, n = ndimage.label(m)
    if n:
        sz = ndimage.sum(m, lab, range(1, n + 1)); m = lab == (1 + int(np.argmax(sz)))
    hol = ndimage.binary_fill_holes(m) & ~m; hl, hn = ndimage.label(hol)
    if hn:
        for i, v in enumerate(ndimage.sum(hol, hl, range(1, hn + 1))):
            if v < 40: m |= hl == i + 1
    return m


def rle(m):
    flat = m.flatten().astype(np.uint8); runs = []; cur = 0; n = 0
    for v in flat:
        if v == cur: n += 1
        else: runs.append(n); cur = v; n = 1
    runs.append(n)
    return ','.join(map(str, runs))


def nearest(m, x, y):
    ys, xs = np.nonzero(m)
    d = (xs * K + K / 2 - x) ** 2 + (ys * K + K / 2 - y) ** 2
    i = int(np.argmin(d)); return [int(xs[i] * K + K / 2), int(ys[i] * K + K / 2)]


def edge_point(m, dirv):
    """前方開放側的門：沿方向最外側那排地板的中間"""
    ys, xs = np.nonzero(m)
    px, py = xs * K + K / 2, ys * K + K / 2
    cx, cy = px.mean(), py.mean()
    dx, dy = dirv; dot = (px - cx) * dx + (py - cy) * dy
    sel = dot >= np.percentile(dot, 97)
    perp = (px - cx) * -dy + (py - cy) * dx
    i = np.argsort(perp[sel])[len(perp[sel]) // 2]
    return [int(px[sel][i]), int(py[sel][i])]


def toward(m, p, c, dist):
    vx, vy = c[0] - p[0], c[1] - p[1]; n = (vx * vx + vy * vy) ** .5 or 1
    return nearest(m, p[0] + vx / n * dist, p[1] + vy / n * dist)


def neighbors():
    out = {}
    for fl, g in GRID.items():
        for r, row in enumerate(g):
            for c, rid in enumerate(row):
                if not rid: continue
                nb = {}
                for d, (dr, dc) in DIRS.items():
                    rr, cc = r + dr, c + dc
                    if 0 <= rr < 3 and 0 <= cc < 3 and g[rr][cc] and (rid, d) not in NO_DOOR and (g[rr][cc], OPP[d]) not in NO_DOOR:
                        nb[d] = g[rr][cc]
                out[rid] = dict(floor=fl, row=r, col=c, nb=nb)
    return out


def main(raw):
    os.makedirs(os.path.join(ROOT, 'museum/img/rooms'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'museum/img/spr'), exist_ok=True)
    NB = neighbors(); out = {}; done_img = set()
    for rid, cfg in ROOMS.items():
        im = Image.open(os.path.join(raw, cfg['img'] + '.png')).convert('RGB')
        if im.size != (1500, 1000): im = im.resize((1500, 1000), Image.LANCZOS)
        a = np.array(im)
        # 背景色：取下面兩個角落；大廳上方有一條 Canva 頁面底色，換成背景色
        bg = np.median(np.concatenate([a[-30:, :30].reshape(-1, 3), a[-30:, -30:].reshape(-1, 3)]), axis=0).astype(int)
        top = a[:60, :40].reshape(-1, 3).astype(int); tc = np.median(top, axis=0)
        if np.abs(tc - bg).max() > 25:
            near = np.abs(a.astype(int) - tc).max(axis=2) < 18
            lab, _ = ndimage.label(near)
            ids = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}
            a[np.isin(lab, list(ids))] = bg; im = Image.fromarray(a)
        if cfg['img'] not in done_img:
            # 房間外的底色改成透明，好讓四周房間接在一起
            a2 = np.array(im).astype(int); nb = np.abs(a2 - bg).max(axis=2) < 14
            lb, _ = ndimage.label(nb); ids2 = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
            al = np.where(np.isin(lb, list(ids2)), 0, 255).astype(np.uint8)
            al = np.array(Image.fromarray(al).filter(ImageFilter.MinFilter(3)))
            rgba = Image.fromarray(np.dstack([np.array(im), al]).astype(np.uint8), 'RGBA')
            rgba.save(os.path.join(ROOT, 'museum/img/rooms', cfg['img'][2:] + '.webp'), quality=80, method=6, alpha_quality=60)
            done_img.add(cfg['img'])
        m = floor_mask(im, cfg)
        me = ndimage.binary_erosion(m, iterations=2)   # 站得住的地方（離邊緣至少 8px）
        ys, xs = np.nonzero(m); cen = nearest(me, float(xs.mean() * K), float(ys.mean() * K))
        out[rid] = dict(floor=fl, row=r, col=c, nb=nb)
    return out


def main(raw):
    os.makedirs(os.path.join(ROOT, 'museum/img/rooms'), exist_ok=True)
    os.makedirs(os.path.join(ROOT, 'museum/img/spr'), exist_ok=True)
    NB = neighbors(); out = {}; done_img = set()
    for rid, cfg in ROOMS.items():
        im = Image.open(os.path.join(raw, cfg['img'] + '.png')).convert('RGB')
        if im.size != (1500, 1000): im = im.resize((1500, 1000), Image.LANCZOS)
        a = np.array(im)
        # 背景色：取下面兩個角落；大廳上方有一條 Canva 頁面底色，換成背景色
        bg = np.median(np.concatenate([a[-30:, :30].reshape(-1, 3), a[-30:, -30:].reshape(-1, 3)]), axis=0).astype(int)
        top = a[:60, :40].reshape(-1, 3).astype(int); tc = np.median(top, axis=0)
        if np.abs(tc - bg).max() > 25:
            near = np.abs(a.astype(int) - tc).max(axis=2) < 18
            lab, _ = ndimage.label(near)
            ids = set(np.unique(np.concatenate([lab[0], lab[:, 0], lab[:, -1]]))) - {0}
            a[np.isin(lab, list(ids))] = bg; im = Image.fromarray(a)
        if cfg['img'] not in done_img:
            # 房間外的底色改成透明，好讓四周房間接在一起
            a2 = np.array(im).astype(int); nb = np.abs(a2 - bg).max(axis=2) < 14
            lb, _ = ndimage.label(nb); ids2 = set(np.unique(np.concatenate([lb[0], lb[-1], lb[:, 0], lb[:, -1]]))) - {0}
            al = np.where(np.isin(lb, list(ids2)), 0, 255).astype(np.uint8)
            al = np.array(Image.fromarray(al).filter(ImageFilter.MinFilter(3)))
            rgba = Image.fromarray(np.dstack([np.array(im), al]).astype(np.uint8), 'RGBA')
            rgba.save(os.path.join(ROOT, 'museum/img/rooms', cfg['img'][2:] + '.webp'), quality=80, method=6, alpha_quality=60)
            done_img.add(cfg['img'])
        m = floor_mask(im, cfg)
        me = ndimage.binary_erosion(m, iterations=2)   # 站得住的地方（離邊緣至少 8px）
        ys, xs = np.nonzero(m); cen = nearest(me, float(xs.mean() * K), float(ys.mean() * K))
        doors = {}
        for d, to in NB[rid]['nb'].items():
            if d in ('N', 'W'):
                p = cfg['doors'].get(d)
                if not p: print('!! missing door', rid, d); continue
                p = nearest(me, *p)
            else:
                # 前方的門對齊隔壁房間的後牆門（房間在畫面上是接在一起的）
                od = ROOMS[to]['doors'].get('W' if d == 'E' else 'N')
                if cfg['doors'].get(d):
                    p = nearest(me, *cfg['doors'][d])
                elif od:
                    off = (698, 318) if d == 'E' else (-693, 318)
                    p = nearest(me, od[0] + off[0], od[1] + off[1])
                else:
                    p = edge_point(me, (1, .55) if d == 'E' else (-1, .55))
            doors[d] = dict(to=to, x=p[0], y=p[1], sx=toward(me, p, cen, 110)[0], sy=toward(me, p, cen, 110)[1])
        hot = []
        for hid, x, y, lab in cfg.get('hot', []):
            ax, ay = nearest(me, x, y)
            hot.append(dict(id=hid, x=x, y=y, ax=ax, ay=ay, lab=lab))
        out[rid] = dict(name=cfg['name'], img='img/rooms/' + cfg['img'][2:] + '.webp', bg='#%02x%02x%02x' % tuple(bg),
                        floor=NB[rid]['floor'], row=NB[rid]['row'], col=NB[rid]['col'], reserved=cfg.get('reserved', 0),
                        mask=rle(m), quad=cfg.get('quad', DEF), fx=[dict(f, poly=f.get('poly') or screen_poly(im, f['r'])) if f['t'] in ('tv', 'film', 'arcade', 'scope') else f for f in FX.get(rid, [])], doors=doors, hot=hot, center=[int(cen[0]), int(cen[1])],
                        occ=[dict(p=p, y=y) for p, y in cfg.get('occ', [])],
                        npc=[dict(id=i, x=nearest(me, x, y)[0], y=nearest(me, x, y)[1], dir=d) for i, x, y, d in cfg.get('npc', [])],
                        pets=[dict(name=n, spr=s, x=nearest(me, x, y)[0], y=nearest(me, x, y)[1]) for n, s, x, y in cfg.get('pets', [])])
        # 預覽圖（檢查用，不進 repo）
        if os.environ.get('PREVIEW'):
            pv = im.copy().convert('RGB'); ov = np.array(pv).astype(float)
            mm = np.array(Image.fromarray(m.astype(np.uint8) * 255).resize((1500, 1000), Image.NEAREST)) > 0
            ov[mm] = ov[mm] * .6 + np.array([0, 255, 0]) * .4
            pv = Image.fromarray(ov.astype(np.uint8)); dr = ImageDraw.Draw(pv)
            for d, v in doors.items():
                dr.ellipse((v['x'] - 14, v['y'] - 14, v['x'] + 14, v['y'] + 14), fill=(255, 0, 255)); dr.text((v['x'] + 16, v['y'] - 8), d + '→' + v['to'], fill=(255, 255, 255))
                dr.ellipse((v['sx'] - 8, v['sy'] - 8, v['sx'] + 8, v['sy'] + 8), outline=(255, 0, 255), width=3)
            for h in hot:
                dr.ellipse((h['x'] - 10, h['y'] - 10, h['x'] + 10, h['y'] + 10), outline=(255, 0, 0), width=3)
                dr.line((h['x'], h['y'], h['ax'], h['ay']), fill=(255, 0, 0), width=2); dr.text((h['x'] + 12, h['y'] - 6), h['lab'], fill=(255, 255, 0))
            os.makedirs(os.environ['PREVIEW'], exist_ok=True)
            pv.resize((750, 500)).save(os.path.join(os.environ['PREVIEW'], rid + '.jpg'), quality=82)
    json.dump(out, open(os.path.join(HERE, 'rooms.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    # 角色：正面、左、右、背面；統一高度
    spr = {}
    for f in sorted(os.listdir(raw)):
        if f[:2] not in ('c_', 'p_', 'i_'): continue
        name = f[:-4]; fr = split(unwhite(Image.open(os.path.join(raw, f))))
        th = 300 if f.startswith('c_') else 200
        if f.startswith('c_'): k = th / fr[0].height
        elif f.startswith('p_'): k = th / max(x.height for x in fr)
        else: k = None
        sizes = []
        for i, x in enumerate(fr):
            kk = k or (200 / max(x.size))
            x = x.resize((max(1, round(x.width * kk)), max(1, round(x.height * kk))), Image.LANCZOS)
            x.save(os.path.join(ROOT, 'museum/img/spr', f'{name}_{i}.webp'), quality=88, method=6)
            sizes.append([x.width, x.height])
        spr[name] = sizes
    json.dump(spr, open(os.path.join(HERE, 'sprites.json'), 'w'), separators=(',', ':'))
    print('rooms', len(out), 'sprites', len(spr))


if __name__ == '__main__':
    main(sys.argv[1])
