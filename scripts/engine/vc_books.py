import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art
from vc_props import grad_rrect, GOLD, emblem

PALB = [(126, 34, 46), (28, 58, 112), (110, 78, 44), (60, 66, 78), (34, 98, 74), (150, 110, 40), (90, 40, 110), (40, 90, 120), (150, 60, 40)]


def _sz(w, h, k):
    return (int(w * k), int(h * k))


def make_const_book(w=460, h=620, k=1):
    """the Constitution: big deep-green book with gold emblem; k = output scale"""
    c = C(w + 40, h + 46, 2 * k)
    c.rrect(18, 20, w + 18, h + 20, 18, (247, 242, 230, 255))
    for i in range(8):
        c.line([(w + 2 + i * 2.1, 40), (w + 2 + i * 2.1, h + 10)], (212, 203, 184, 255), 1.2, cap=False)
        c.line([(40, h + 3 + i * 2.3), (w - 8, h + 3 + i * 2.3)], (212, 203, 184, 255), 1.2, cap=False)
    grad_rrect(c, 0, 0, w, h, 18, [(0, (18, 116, 84)), (1, (6, 62, 44))])
    c.rrect(0, 0, 62, h, 18, (4, 52, 38, 255)); c.rect(40, 0, 62, h, (4, 52, 38, 255))
    c.rect(62, 0, 65, h, (2, 34, 24, 255)); c.rect(66, 0, 68, h, (36, 146, 108, 255))
    for y in (56, 72, h - 72, h - 56):
        c.rect(0, y, 60, y + 4, GOLD)
    c.rrect(90, 36, w - 34, h - 36, 8, None, outline=GOLD, width=4)
    c.rrect(102, 48, w - 46, h - 48, 5, None, outline=GOLD, width=1.6)
    cxp = (90 + w - 34) / 2
    emblem(c, cxp, h * 0.34, 70, GOLD)
    c.text((cxp, h * 0.69), 'সংবিধান', 66, GOLD, anchor='ms')
    c.line([(cxp - 100, h * 0.745), (cxp + 100, h * 0.745)], GOLD, 3)
    c.poly(star_pts(cxp, h * 0.815, 15), GOLD)
    for sg in (-1, 1):
        c.poly(star_pts(cxp + sg * 52, h * 0.815, 9), GOLD)
    x0 = w * 0.68
    c.poly([(x0, h - 6), (x0 + 30, h - 6), (x0 + 30, h + 42), (x0 + 15, h + 28), (x0, h + 42)], (196, 30, 52, 255))
    return with_shadow(c.out(_sz(w + 40, h + 46, k)), blur=24 * k, off=(16 * k, 32 * k), alpha=0.36, pad=60 * k)


def make_law_book(w=240, h=330, col=(126, 34, 46), label='আইন', k=1):
    """an ordinary law book"""
    c = C(w + 22, h + 26, 2 * k)
    c.rrect(10, 12, w + 10, h + 12, 10, (246, 241, 228, 255))
    grad_rrect(c, 0, 0, w, h, 10, [(0, mul(col + (255,), 1.28)), (1, mul(col + (255,), 0.74))])
    d1 = mul(col + (255,), 0.58)
    c.rrect(0, 0, 36, h, 10, d1); c.rect(22, 0, 36, h, d1); c.rect(36, 0, 38, h, mul(d1, 0.6))
    for y in (28, 40, h - 40, h - 28):
        c.rect(0, y, 34, y + 3, GOLD)
    c.rrect(54, 22, w - 20, h - 22, 5, None, outline=GOLD, width=2.4)
    cxp = (54 + w - 20) / 2
    c.text((cxp, h * 0.53), label, 46, GOLD, anchor='ms')
    c.line([(cxp - 46, h * 0.62), (cxp + 46, h * 0.62)], GOLD, 2.5)
    c.poly(star_pts(cxp, h * 0.74, 11), GOLD)
    return with_shadow(c.out(_sz(w + 22, h + 26, k)), blur=10 * k, off=(6 * k, 12 * k), alpha=0.32, pad=24 * k)


def draw_spine(c, x, w, yb, hb, col, rnd):
    top = yb - hb; cc = col + (255,)
    c.rect(x, top, x + w, yb, cc)
    c.rect(x, top, x + 3, yb, mul(cc, 1.3)); c.rect(x + w - 4, top, x + w, yb, mul(cc, 0.68))
    for yy in (top + 12, top + 20, yb - 24, yb - 16):
        c.rect(x + 1, yy, x + w - 1, yy + 3, GOLD)
    ly = top + hb * 0.36
    c.rect(x + 6, ly, x + w - 6, ly + 36, (238, 228, 200, 255))
    c.rect(x + 10, ly + 10, x + w - 12, ly + 14, mul(cc, 0.55)); c.rect(x + 10, ly + 20, x + w - 20, ly + 24, mul(cc, 0.55))


def draw_lying_book(c, cx, yb, w, h, col, rnd):
    """book lying flat, seen from the spine side: bottom at yb, centred on cx"""
    cc = col + (255,); x0 = cx - w / 2; top = yb - h
    c.rrect(x0, top, x0 + w, yb, 5, cc)
    c.rect(x0 + 6, top + 4, x0 + w - 6, top + 7, mul(cc, 1.3))
    c.rect(x0 + 6, yb - 6, x0 + w - 6, yb - 3, mul(cc, 0.6))
    for fx in (0.12, 0.2, 0.8, 0.88):
        c.rect(x0 + w * fx, top + 3, x0 + w * fx + 4, yb - 3, GOLD)
    c.rect(x0 + w * 0.36, top + h * 0.28, x0 + w * 0.64, yb - h * 0.28, (238, 228, 200, 255))


def make_pillar(w=250, h=800, k=1, col=(246, 242, 232)):
    c = C(w + 40, h + 20, 2 * k)
    cx = (w + 40) / 2; cc = col + (255,)
    c.rect(cx - 0.52 * w, 0, cx + 0.52 * w, 0.042 * h, cc)
    c.rect(cx - 0.52 * w, 0.042 * h - 3, cx + 0.52 * w, 0.042 * h, mul(cc, 0.82))
    c.rect(cx - 0.52 * w, 0.006 * h, cx + 0.52 * w, 0.006 * h + 3, GOLD)
    c.poly([(cx - 0.44 * w, 0.042 * h), (cx + 0.44 * w, 0.042 * h), (cx + 0.35 * w, 0.092 * h), (cx - 0.35 * w, 0.092 * h)], mul(cc, 0.95))
    c.rect(cx - 0.35 * w, 0.092 * h, cx + 0.35 * w, 0.104 * h, mul(cc, 0.88))
    c.rect(cx - 0.35 * w, 0.098 * h, cx + 0.35 * w, 0.098 * h + 3, GOLD)
    y0, y1 = 0.104 * h, 0.905 * h
    sw = 0.66 * w; xs = cx - sw / 2; n = 14
    for i in range(n):
        f = 1.05 - 0.26 * i / (n - 1)
        c.rect(xs + i * sw / n, y0, xs + (i + 1) * sw / n + 0.6, y1, mul(cc, f))
        c.rect(xs + i * sw / n, y0, xs + i * sw / n + 1.4, y1, mul(cc, f * 0.88))
    c.rect(cx - 0.38 * w, 0.905 * h, cx + 0.38 * w, 0.93 * h, mul(cc, 0.93))
    c.rect(cx - 0.50 * w, 0.93 * h, cx + 0.50 * w, 0.975 * h, mul(cc, 0.97))
    c.rect(cx - 0.58 * w, 0.975 * h, cx + 0.58 * w, h, mul(cc, 0.90))
    return with_shadow(c.out(_sz(w + 40, h + 20, k)), blur=18 * k, off=(12 * k, 14 * k), alpha=0.22, pad=30 * k)


def make_plaque(text, pw=260, ph=118, k=1):
    c = C(pw, ph, 2 * k)
    grad_rrect(c, 0, 0, pw, ph, 18, [(0, (252, 226, 150, 255)), (0.5, (230, 184, 78, 255)), (1, (190, 138, 44, 255))])
    c.rrect(5, 5, pw - 5, ph - 5, 14, None, outline=(150, 100, 28, 255), width=2.4)
    size = 72
    while get_font(size).getlength(text) > pw - 44 and size > 30:
        size -= 2
    bb = get_font(size).getbbox(text, anchor='ls')
    c.text((pw / 2, ph / 2 - (bb[1] + bb[3]) / 2), text, size, (6, 74, 52, 255), anchor='ms')
    return with_shadow(c.out(_sz(pw, ph, k)), blur=8 * k, off=(0, 6 * k), alpha=0.3, pad=18 * k)


def make_orb(r=120, base_c=(224, 148, 26), hi_c=(255, 246, 184), halo_c=(255, 214, 110)):
    """glowing golden sphere with soft halo"""
    S = int(r * 5); c0 = S / 2
    yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)
    nx_ = (xx - c0) / r; ny_ = (yy - c0) / r
    d = np.sqrt(nx_ ** 2 + ny_ ** 2)
    nz = np.sqrt(np.clip(1 - np.clip(d, 0, 1) ** 2, 0, 1))
    lam = np.clip(nx_ * -0.35 + ny_ * -0.40 + nz * 0.82, 0, 1)
    base = np.array(base_c, np.float32); hi = np.array(hi_c, np.float32)
    col = base[None, None] * (1 - lam[..., None]) + hi[None, None] * lam[..., None]
    sa = np.clip((1 - d) * r * 1.0 + 0.5, 0, 1)
    ga = np.clip(1 - d / 2.4, 0, 1) ** 2.2 * 0.75
    halo = np.array(halo_c, np.float32)
    rgb = col * sa[..., None] + halo[None, None] * (1 - sa[..., None])
    alpha = sa + ga * (1 - sa)
    arr = np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(arr)


def make_noentry(r=52):
    s = 2 * r + 8
    c = C(s, s, 3)
    c.ell(s / 2, s / 2, r, r, (255, 255, 255, 255)); c.ell(s / 2, s / 2, r - 6, r - 6, (222, 38, 52, 255))
    c.rrect(s / 2 - r * 0.58, s / 2 - r * 0.16, s / 2 + r * 0.58, s / 2 + r * 0.16, r * 0.1, (255, 255, 255, 255))
    return with_shadow(c.out(), blur=8, off=(0, 6), alpha=0.3, pad=18)


def make_glint(r, color=(255, 236, 170)):
    s = int(r * 2 + 6)
    c = C(s, s, 3)
    c.poly(star_pts(s / 2, s / 2, r, 4, 0.20), tuple(color) + (255,))
    im = c.out()
    gl = glow(s, s, s / 2, s / 2, r * 0.9, color, 0.55, 1.5)
    gl.alpha_composite(im)
    return gl


def find_coeffs(dst, src):
    A = []; B = []
    for (x, y), (u, v) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -u * x, -u * y]); B.append(u)
        A.append([0, 0, 0, x, y, 1, -v * x, -v * y]); B.append(v)
    return np.linalg.solve(np.array(A, np.float64), np.array(B, np.float64))


def quad_warp(img, dst, size):
    w, h = img.size
    co = find_coeffs(dst, [(0, 0), (w, 0), (w, h), (0, h)])
    return img.transform(size, Image.PERSPECTIVE, tuple(co), RES.BICUBIC)


def fwd_map(src_size, dst):
    """panel coords -> screen coords homography for the quad `dst`"""
    w, h = src_size
    co = find_coeffs([(0, 0), (w, 0), (w, h), (0, h)], dst)
    def f(u, v):
        den = co[6] * u + co[7] * v + 1
        return ((co[0] * u + co[1] * v + co[2]) / den, (co[3] * u + co[4] * v + co[5]) / den)
    return f
