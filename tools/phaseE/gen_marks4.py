#!/usr/bin/env python3
"""隱藏成就的六枚圖章（assets/keep/marks4.webp，1056×176，每格 176）：程式畫的，和 marks／marks2 同一種雙圈單色樣式。
順序＝fw-fun.js 裡隱藏成就的順序：月亮路牌、眼睛、電梯、時鐘、第五個人、車票。要改圖再跑，不在建置裡。"""
import math, os
from PIL import Image, ImageDraw
S = 4; N = 176 * S; C = (92, 42, 94, 255); O = (0, 0, 0, 0)
def ring():
    im = Image.new('RGBA', (N, N), O); d = ImageDraw.Draw(im)
    for r, w in ((84, 5), (75, 2.5)): d.ellipse([(88 - r) * S, (88 - r) * S, (88 + r) * S, (88 + r) * S], outline=C, width=int(w * S))
    return im, d
B = lambda *a: [v * S for v in a]
def moon():
    im, d = ring(); d.ellipse(B(46, 34, 112, 100), fill=C); d.ellipse(B(66, 24, 128, 86), fill=O)
    for x, y, r in ((112, 46, 5), (124, 70, 3.5), (98, 64, 3)): d.ellipse(B(x - r, y - r, x + r, y + r), fill=C)
    d.rectangle(B(84, 100, 91, 146), fill=C); d.polygon([(v[0] * S, v[1] * S) for v in ((54, 104), (112, 104), (126, 115), (112, 126), (54, 126))], fill=C)
    d.rectangle(B(64, 112, 104, 117), fill=O); return im
def eye():
    im, d = ring(); L = [(30 + i * 1.16, 88 - 34 * math.sin(math.pi * i / 100)) for i in range(101)]
    d.polygon([(x * S, y * S) for x, y in L + [(x, 176 - y) for x, y in L[::-1]]], fill=C); d.ellipse(B(62, 62, 114, 114), fill=O); d.ellipse(B(70, 70, 106, 106), fill=C); d.ellipse(B(90, 74, 101, 85), fill=O); return im
def lift():
    im, d = ring(); d.rectangle(B(52, 46, 124, 138), fill=C); d.rectangle(B(58, 64, 118, 138), fill=O); d.rectangle(B(62, 68, 86, 134), fill=C); d.rectangle(B(90, 68, 114, 134), fill=C)
    d.rectangle(B(76, 50, 100, 60), fill=O); d.polygon([(v[0] * S, v[1] * S) for v in ((88, 51), (94, 58), (82, 58))], fill=C); return im
def clock():
    im, d = ring(); d.ellipse(B(44, 44, 132, 132), fill=C); d.ellipse(B(51, 51, 125, 125), fill=O)
    for i in range(12):
        a = math.pi * i / 6; r = 31; d.ellipse(B(88 + r * math.sin(a) - 2.6, 88 - r * math.cos(a) - 2.6, 88 + r * math.sin(a) + 2.6, 88 - r * math.cos(a) + 2.6), fill=C)
    d.line(B(88, 88, 107, 99), fill=C, width=6 * S); d.line(B(88, 88, 88, 62), fill=C, width=5 * S); d.ellipse(B(83, 83, 93, 93), fill=C); return im
def five():
    im, d = ring()
    for x in (47, 67, 109, 129): d.ellipse(B(x - 9, 66, x + 9, 84), outline=C, width=3 * S); d.rounded_rectangle(B(x - 9, 88, x + 9, 122), 7 * S, outline=C, width=3 * S)
    d.rounded_rectangle(B(72, 76, 104, 132), 10 * S, fill=O); d.ellipse(B(76, 50, 100, 74), fill=C); d.rounded_rectangle(B(74, 78, 102, 130), 9 * S, fill=C); return im
def ticket():
    im, d = ring(); t = Image.new('RGBA', (N, N), O); e = ImageDraw.Draw(t); e.rounded_rectangle(B(38, 62, 138, 114), 5 * S, fill=C)
    for y in (62, 114): e.ellipse(B(103, y - 7, 117, y + 7), fill=O)
    for y in range(72, 106, 8): e.rectangle(B(109, y, 111.5, y + 4), fill=O)
    e.rectangle(B(48, 73, 94, 78), fill=O); e.rectangle(B(48, 85, 80, 89), fill=O); e.rectangle(B(48, 97, 88, 101), fill=O)
    im.alpha_composite(t.rotate(14, Image.BICUBIC)); return im
out = Image.new('RGBA', (1056, 176), O)
for i, f in enumerate((moon, eye, lift, clock, five, ticket)): out.paste(f().resize((176, 176), Image.LANCZOS), (i * 176, 0))
out.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'keep', 'marks4.webp'), quality=70, alpha_quality=60, method=6)
