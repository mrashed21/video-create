import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9
from vc_props import grad_rrect, GOLD, emblem
from vc_books import _sz

PCOL = [(0, 150, 100), (228, 58, 70), (52, 122, 222), (240, 168, 36)]
PWORD = ['জাতীয়তাবাদ', 'সমাজতন্ত্র', 'গণতন্ত্র', 'ধর্মনিরপেক্ষতা']


def col_orb(i, r):
    c = PCOL[i]
    return art9.make_orb(r, mul(c, 0.8), mixc(c, (255, 255, 255), 0.72), mixc(c, (255, 255, 255), 0.25))


def make_plaque_c(text, col, pw=300, ph=112, k=1):
    c = C(pw, ph, 2 * k)
    grad_rrect(c, 0, 0, pw, ph, 20, [(0, mul(col + (255,), 1.2)), (1, mul(col + (255,), 0.76))])
    c.rrect(5, 5, pw - 5, ph - 5, 16, None, outline=(255, 255, 255, 235), width=2.6)
    size = 72
    while get_font(size).getlength(text) > pw - 40 and size > 28:
        size -= 2
    bb = get_font(size).getbbox(text, anchor='ls')
    cy = ph / 2 - (bb[1] + bb[3]) / 2
    c.text((pw / 2, cy + 3), text, size, (0, 0, 0, 80), anchor='ms')
    c.text((pw / 2, cy), text, size, (255, 255, 255, 255), anchor='ms')
    return with_shadow(c.out(_sz(pw, ph, k)), blur=8 * k, off=(0, 6 * k), alpha=0.3, pad=18 * k)


def draw_scales(c, cx, cy, k, fill):
    f = lambda x, y: (cx + x * k, cy + y * k)
    c.rect(*f(-5, -132), *f(5, 128), fill)
    c.poly([f(-64, 158), f(64, 158), f(40, 126), f(-40, 126)], fill)
    c.rrect(*f(-84, 156), *f(84, 172), 6 * k, fill)
    c.ell(*f(0, -146), 14 * k, 14 * k, fill)
    c.rrect(*f(-150, -126), *f(150, -114), 6 * k, fill)
    for sg in (-1, 1):
        ex, ey = f(sg * 150, -120)
        c.ell(ex, ey, 10 * k, 10 * k, fill)
        for dx in (-44, 44):
            c.line([f(sg * 150, -118), f(sg * 150 + dx, -14)], fill, max(1.5, 3 * k), cap=False)
        c.poly([f(sg * 150 + 48 * math.cos(a), -14 + 30 * math.sin(a)) for a in np.linspace(0, math.pi, 20)], fill)


def make_cover_in(w=460, h=620):
    c = C(w, h, 3, bg=(10, 74, 54, 255))
    c.im.paste(vgrad(w * 3, h * 3, [(0, (18, 104, 76, 255)), (1, (8, 58, 42, 255))]), (0, 0))
    lat = (24, 114, 84, 255)
    for i in range(-14, 16):
        c.line([(i * 46, 0), (i * 46 + 300, h)], lat, 1.4, cap=False)
        c.line([(i * 46 + 300, 0), (i * 46, h)], lat, 1.4, cap=False)
    emblem(c, w / 2, h * 0.46, 74, (36, 126, 94, 255))
    c.rrect(26, 26, w - 26, h - 26, 8, None, outline=GOLD, width=3)
    c.rrect(38, 38, w - 38, h - 38, 5, None, outline=GOLD, width=1.4)
    for i in range(16):
        c.rect(w - 18 + i * 1.1, 0, w - 17 + i * 1.1, h, mixc((8, 58, 42), (3, 30, 22), i / 15) + (255,))
    sp = c.out(); sp.putalpha(rrm(w, h, 18))
    return sp


def make_page(w=460, h=620):
    c = C(w + 30, h + 30, 3)
    c.rrect(14, 14, w + 14, h + 14, 14, (244, 238, 224, 255))
    for i in range(7):
        c.line([(w + 2 + i * 1.9, 30), (w + 2 + i * 1.9, h + 8)], (212, 203, 184, 255), 1.1, cap=False)
        c.line([(30, h + 2 + i * 1.9), (w - 8, h + 2 + i * 1.9)], (212, 203, 184, 255), 1.1, cap=False)
    c.rrect(0, 0, w, h, 12, (251, 247, 238, 255))
    for i in range(14):
        c.rect(i * 2.4, 0, (i + 1) * 2.4, h, mixc((222, 212, 192), (251, 247, 238), i / 13) + (255,))
    c.rrect(30, 30, w - 30, h - 30, 6, None, outline=(226, 204, 150, 255), width=2)
    return c.out()


def make_page_text(w=460, h=620):
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 210), 'দ্বিতীয় ভাগ', 68, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 90, 246), (w / 2 + 106, 246)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 246, 10), GOLD)
    out['head'] = c.out()
    c = C(w, h, 3)
    c.text((w / 2 + 8, 332), 'রাষ্ট্র পরিচালনার', 44, (36, 50, 46, 255), anchor='ms')
    c.text((w / 2 + 8, 392), 'মূলনীতি', 58, (36, 50, 46, 255), anchor='ms')
    out['sub'] = c.out()
    c = C(w, h, 3)
    for i in range(4):
        c.ell(w / 2 + 8 + (i - 1.5) * 62, 476, 15, 15, PCOL[i] + (255,))
    out['dots'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1.5) * 62, 476) for i in range(4)]
    return out


def make_courthouse(w=900, h=560):
    c = C(w, h, 2)
    stone = (240, 234, 222, 255); shade = (214, 206, 192, 255); dark = (118, 108, 98, 255)
    by = h - 4; tw = 150
    for i, (x0, y0) in enumerate([(26, by - 30), (54, by - 60), (82, by - 90)]):
        c.rect(x0, y0, w - x0, y0 + 30, mul(stone, 1.0 - 0.03 * i))
        c.rect(x0, y0, w - x0, y0 + 4, (255, 255, 255, 255)); c.rect(x0, y0 + 24, w - x0, y0 + 30, shade)
    c.rect(122, tw, w - 122, by - 90, shade)
    c.rrect(w / 2 - 62, by - 260, w / 2 + 62, by - 90, 10, dark)
    c.rrect(w / 2 - 50, by - 248, w / 2 + 50, by - 90, 8, (86, 78, 72, 255))
    c.rect(w / 2 - 2, by - 248, w / 2 + 2, by - 90, (60, 54, 50, 255))
    n = 6
    for i in range(n):
        x = 170 + (w - 340) * i / (n - 1)
        for s in range(6):
            c.rect(x - 18 + s * 6, tw + 46, x - 12 + s * 6 + 0.6, by - 96, mul(stone, 1.05 - 0.17 * s / 5))
        c.rect(x - 26, tw + 30, x + 26, tw + 46, stone); c.rect(x - 26, tw + 42, x + 26, tw + 46, shade)
        c.rect(x - 26, by - 96, x + 26, by - 90, stone)
    c.rect(100, tw, w - 100, tw + 30, stone); c.rect(100, tw + 26, w - 100, tw + 30, shade); c.rect(100, tw + 12, w - 100, tw + 15, GOLD)
    c.poly([(80, tw), (w - 80, tw), (w / 2, 22)], stone)
    c.poly([(150, tw - 6), (w - 150, tw - 6), (w / 2, 62)], shade)
    draw_scales(c, w / 2, 108, 0.26, GOLD)
    for (x0, x1) in [(0, 112), (w - 112, w)]:
        c.rect(x0, tw + 50, x1, by - 30, stone); c.rect(x0, tw + 50, x1, tw + 58, shade); c.rect(x0, tw + 46, x1, tw + 50, (255, 255, 255, 255))
        for wy in (tw + 84, tw + 176):
            for wx in (x0 + 22, x0 + 66):
                c.rect(wx, wy, wx + 24, wy + 62, (120, 150, 176, 255)); c.rect(wx, wy, wx + 24, wy + 4, shade)
    return tone(c.out(), 1.05, 0.93, 1.03, 0.96)


def make_spread(w=800, h=520):
    c = C(w, h, 2)
    PG = (251, 247, 238, 255)
    c.rrect(0, 0, w, h, 16, (14, 96, 70, 255)); c.rrect(14, 14, w - 14, h - 14, 10, PG)
    for i in range(14):
        col = mixc((251, 247, 238), (206, 196, 176), i / 13) + (255,)
        c.rect(w / 2 - 28 + i * 2, 14, w / 2 - 28 + i * 2 + 2.2, h - 14, col)
        c.rect(w / 2 + 28 - i * 2 - 2.2, 14, w / 2 + 28 - i * 2, h - 14, col)
    c.text((w / 4 + 6, 94), 'মূলনীতি', 58, (8, 86, 60, 255), anchor='ms')
    c.rect(60, 114, w / 2 - 40, 117, GOLD)
    for i in range(4):
        y = 178 + i * 80
        c.ell(76, y, 16, 16, PCOL[i] + (255,))
        for (dy, fr) in ((-14, 1.0), (5, 0.78)):
            c.rrect(108, y + dy, 108 + (w / 2 - 170) * fr, y + dy + 11, 5.5, (160, 170, 168, 255))
    for i in range(8):
        y = 64 + i * 50
        c.rrect(w / 2 + 50, y, w / 2 + 50 + (w / 2 - 100) * (1.0 if i % 3 else 0.68), y + 11, 5.5, (166, 176, 172, 255))
    return c.out()


def make_beam(col, w=64, h=260, a=0.6):
    xs = np.linspace(-1, 1, w)[None, :]; ys = np.linspace(0, 1, h)[:, None]
    al = np.exp(-(xs * 1.8) ** 2) * (1 - ys) ** 0.7 * a
    arr = np.zeros((h, w, 4), np.uint8); arr[..., 0], arr[..., 1], arr[..., 2] = col
    arr[..., 3] = (al * 255).astype(np.uint8)
    return Image.fromarray(arr)


def make_cone(col, w=420, h=980, aw=30, a0=0.65, a1=0.14):
    m = Image.new('L', (w, h), 0)
    ImageDraw.Draw(m).polygon([(w / 2 - aw / 2, 0), (w / 2 + aw / 2, 0), (w - 6, h), (6, h)], fill=255)
    m = m.filter(ImageFilter.GaussianBlur(5))
    ys = np.linspace(a0, a1, h)[:, None]
    alpha = (np.asarray(m, np.float32) / 255.0 * ys * 255).astype(np.uint8)
    arr = np.zeros((h, w, 4), np.uint8); arr[..., 0], arr[..., 1], arr[..., 2] = col; arr[..., 3] = alpha
    return Image.fromarray(arr)


def make_pen(L=150):
    c = C(L + 20, 26, 3)
    c.poly([(2, 20), (22, 12), (22, 24)], (60, 60, 70, 255))
    c.rrect(22, 8, L, 24, 7, (24, 90, 150, 255)); c.rect(40, 8, 46, 24, GOLD)
    return c.out()
