import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *

GOLD = (238, 192, 84, 255)


def grad_rrect(c, x0, y0, x1, y1, r, stops):
    ss = c.ss
    wpx = int((x1 - x0) * ss); hpx = int((y1 - y0) * ss)
    g = vgrad(wpx, hpx, stops).convert('RGBA')
    m = Image.new('L', (wpx, hpx), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, wpx - 1, hpx - 1], radius=r * ss, fill=255)
    c.im.paste(g, (int(x0 * ss), int(y0 * ss)), m)


def rot_ell(cx, cy, rx, ry, deg, n=40):
    a = math.radians(deg); pts = []
    for i in range(n):
        t = i / n * 2 * math.pi
        x, y = rx * math.cos(t), ry * math.sin(t)
        pts.append((cx + x * math.cos(a) - y * math.sin(a), cy + x * math.sin(a) + y * math.cos(a)))
    return pts


# ---------------- national emblem (simplified) ----------------
def emblem(c, cx, cy, s, col, dark=None):
    dark = dark or mul(col, 0.74); light = mul(col, 1.08)
    for k, (dy, wd) in enumerate([(0.98, 0.8), (1.13, 0.6)]):
        pts = [(cx - wd * s + i * (2 * wd * s) / 24, cy + dy * s + math.sin(i * 0.8 + k) * 0.035 * s) for i in range(25)]
        c.line(pts, col, 0.07 * s)
    B = (cx, cy + 0.82 * s)
    for ang, ln, wd, cc in [(-28, 0.80, 0.40, dark), (-152, 0.80, 0.40, dark), (-62, 0.96, 0.44, col),
                            (-118, 0.96, 0.44, col), (-90, 1.06, 0.46, light)]:
        a = math.radians(ang)
        c.poly(leaf_pts(B, (B[0] + math.cos(a) * ln * s, B[1] + math.sin(a) * ln * s), wd * s), cc)
    for sg in (-1, 1):
        ctrl = [(cx + sg * 0.28 * s, cy + 0.88 * s), (cx + sg * 0.88 * s, cy + 0.58 * s),
                (cx + sg * 1.14 * s, cy - 0.05 * s), (cx + sg * 1.0 * s, cy - 0.66 * s)]
        sp = spline(ctrl, 10)
        c.line(sp, col, 0.05 * s, cap=False)
        for idx in range(5, len(sp) - 2, 4):
            p = sp[idx]; q = sp[idx + 1]; o = sp[idx - 1]
            tx, ty = q[0] - o[0], q[1] - o[1]; l = math.hypot(tx, ty) or 1
            tx, ty = tx / l, ty / l
            for sd in (1, -1):
                nx, ny = -ty * sd, tx * sd
                c.poly(leaf_pts(p, (p[0] + nx * 0.22 * s + tx * 0.14 * s, p[1] + ny * 0.22 * s + ty * 0.14 * s), 0.11 * s), dark if sd < 0 else col)
    J = (cx, cy - 0.36 * s)
    for tip, wd, cc in [((cx - 0.58 * s, cy - 0.98 * s), 0.26, dark), ((cx + 0.58 * s, cy - 0.98 * s), 0.26, dark),
                        ((cx, cy - 1.18 * s), 0.30, light)]:
        c.poly(leaf_pts(J, tip, wd * s), cc)
    for sg in (-1, 1):
        c.poly(star_pts(cx + sg * 0.84 * s, cy - 1.16 * s, 0.13 * s), col)
        c.poly(star_pts(cx + sg * 1.06 * s, cy - 0.92 * s, 0.13 * s), col)


# ---------------- Jatiya Sangsad Bhaban (stylised) ----------------
def make_parliament(w=1000, h=700):
    ss = 2; c = C(w, h, ss); T = 70
    LIGHT = (240, 232, 216, 255); MID = (219, 208, 188, 255); DARK = (186, 173, 154, 255)
    VOID = (80, 76, 78, 255); VOID2 = (132, 125, 120, 255); BAND = (252, 249, 243, 255)
    base = h - 6; pl = base - 36
    # assembly drum + flag pole
    c.rect(410, T + 20, 590, T + 86, MID); c.rect(410, T + 20, 590, T + 30, BAND); c.rect(560, T + 30, 590, T + 86, DARK)
    for x in (436, 466, 496, 526):
        c.rect(x, T + 44, x + 13, T + 80, VOID)
    c.line([(500, T + 20), (500, 8)], (96, 96, 104, 255), 3)
    # centre block
    c.rect(300, T + 84, 700, pl, LIGHT); c.rect(640, T + 84, 700, pl, MID); c.rect(300, T + 84, 700, T + 96, BAND)
    # wings
    for x0, x1 in ((70, 300), (700, 930)):
        c.rect(x0, T + 230, x1, pl, LIGHT); c.rect(x1 - 52, T + 230, x1, pl, MID); c.rect(x0, T + 230, x1, T + 240, BAND)
        for px in (x0 + 12, x0 + 62):
            c.rect(px, T + 212, px + 38, T + 230, LIGHT)
    # outer blocks
    for x0, x1 in ((0, 70), (930, 1000)):
        c.rect(x0, T + 340, x1, pl, LIGHT); c.rect(x1 - 20, T + 340, x1, pl, MID); c.rect(x0, T + 340, x1, T + 348, BAND)
    # marble bands
    for y in (T + 200, T + 330, T + 440):
        c.rect(300, y, 700, y + 6, BAND)
    for y in (T + 310, T + 400, T + 490):
        c.rect(70, y, 300, y + 6, BAND); c.rect(700, y, 930, y + 6, BAND)
    for y in (T + 400, T + 490):
        c.rect(0, y, 70, y + 6, BAND); c.rect(930, y, 1000, y + 6, BAND)
    # big circle void
    c.ell(500, T + 238, 120, 120, VOID); c.ell(506, T + 248, 102, 102, VOID2)
    c.ell(508, T + 252, 66, 66, VOID); c.ell(512, T + 258, 50, 50, VOID2)
    # triangle voids
    for ax in (185, 815):
        tri = [(ax, T + 268), (ax - 78, T + 500), (ax + 78, T + 500)]
        c.poly(tri, VOID)
        gx, gy = ax, T + 420
        c.poly([(gx + (px - gx) * 0.78 + 5, gy + (py - gy) * 0.78 + 9) for px, py in tri], VOID2)
    # slits / entrance / side voids
    for x in (322, 662):
        c.rect(x, T + 130, x + 18, T + 410, VOID)
    c.rect(436, T + 470, 564, pl, VOID); c.rect(450, T + 484, 550, pl, VOID2)
    for x0 in (16, 936):
        c.rect(x0, T + 372, x0 + 34, T + 560, VOID); c.rect(x0 + 5, T + 380, x0 + 34, T + 556, VOID2)
    # plinth
    c.rect(0, pl, w, base, MID); c.rect(0, pl, w, pl + 6, LIGHT)
    for i in range(1, 6):
        c.rect(0, pl + i * 6, w, pl + i * 6 + 1.3, DARK)
    return tone(c.out(), 1.06, 0.92, 1.03, 0.96)


# ---------------- skylines / buildings ----------------
def make_skyline(w, h, seed, col, win, minh=0.3):
    rnd = random.Random(seed); c = C(w, h, 2); x = -20
    while x < w:
        bw = rnd.randint(54, 124); bh = int(h * (rnd.uniform(minh, 1.0) ** 0.9))
        colr = mul(col + (255,), rnd.uniform(0.93, 1.05))
        c.rect(x, h - bh, x + bw, h, colr)
        r = rnd.random()
        if r < 0.25:
            c.rect(x + bw * 0.3, h - bh - 14, x + bw * 0.7, h - bh, colr)
        elif r < 0.42:
            c.line([(x + bw / 2, h - bh), (x + bw / 2, h - bh - 40)], colr, 3)
        elif r < 0.52:
            c.poly([(x, h - bh), (x + bw * 0.5, h - bh - 26), (x + bw, h - bh)], colr)
        for yy in range(int(h - bh + 12), h - 6, 19):
            for xx in range(int(x + 8), int(x + bw - 10), 15):
                if rnd.random() < 0.7:
                    c.rect(xx, yy, xx + 7, yy + 9, mixc(colr[:3], win, rnd.uniform(0.25, 0.65)) + (255,))
        x += bw + rnd.randint(-8, 8)
    return c.out()


def block_building(w, h, floors, wall=(240, 236, 226), glass=(66, 104, 128)):
    ss = 2; sd = int(w * 0.16); top = int(sd * 0.55)
    c = C(w + sd, h + top, ss); wl = wall + (255,); gl = glass + (255,)
    c.poly([(0, top), (sd, 0), (w + sd, 0), (w, top)], mul(wl, 1.05))
    c.rect(0, top, w, top + h, wl)
    c.poly([(w, top), (w + sd, 0), (w + sd, h), (w, top + h)], mul(wl, 0.80))
    fh = h / floors
    for i in range(floors):
        y = top + i * fh + fh * 0.26
        c.rect(w * 0.05, y, w * 0.95, y + fh * 0.46, gl)
        c.rect(w * 0.05, y, w * 0.95, y + fh * 0.12, mul(gl, 1.4))
        c.poly([(w, y), (w + sd, y - top), (w + sd, y - top + fh * 0.46), (w, y + fh * 0.46)], mul(gl, 0.78))
    for k in range(1, int(w / 42)):
        c.rect(k * 42 - 2, top, k * 42 + 2, top + h, mul(wl, 0.94))
    c.rect(w * 0.15, top - 2, w * 0.15 + 34, top + 6, mul(wl, 0.85))
    return c.out()


def glass_tower(w, h):
    ss = 2; c = C(w, h, ss)
    c.im.paste(vgrad(w * ss, h * ss, [(0, (178, 220, 242)), (0.55, (100, 154, 192)), (1, (54, 98, 134))]), (0, 0))
    for x in range(0, w, 22):
        c.apoly([(x, 0), (x + 1.4, 0), (x + 1.4, h), (x, h)], (225, 242, 250, 110))
    for y in range(0, h, 28):
        c.apoly([(0, y), (w, y), (w, y + 1.4), (0, y + 1.4)], (225, 242, 250, 90))
    c.apoly([(w * 0.12, 0), (w * 0.42, 0), (w * 0.10, h * 0.62), (-w * 0.2, h * 0.62)], (255, 255, 255, 52))
    c.apoly([(w * 0.62, 0), (w * 0.74, 0), (w * 0.44, h * 0.75), (w * 0.32, h * 0.75)], (255, 255, 255, 34))
    out = c.out()
    sp = C(w, h + 50, ss); sp.im.paste(out.resize((w * ss, h * ss)), (0, 50 * ss))
    sp.line([(w / 2, 52), (w / 2, 4)], (200, 210, 220, 255), 3)
    return sp.out()


def make_palm(h=900, seed=1, col=(30, 100, 66)):
    rnd = random.Random(seed); w = int(h * 0.8); c = C(w, h, 2)
    sp = spline([(w * 0.45, h - 4), (w * 0.43, h * 0.66), (w * 0.50, h * 0.42), (w * 0.56, h * 0.22)], 14)
    left = []; right = []
    for i, (x, y) in enumerate(sp):
        wd = lerp(28, 12, i / (len(sp) - 1)); left.append((x - wd / 2, y)); right.append((x + wd / 2, y))
    c.poly(left + right[::-1], mul(col + (255,), 1.35))
    tx, ty = sp[-1]
    for k in range(11):
        a = math.radians(-172 + k * 16 + rnd.uniform(-7, 7)); L = h * rnd.uniform(0.30, 0.40)
        c.poly(frond_pts(tx, ty, a, L, 0.5 if abs(math.sin(a)) < 0.9 else 0.2, L * 0.17), col + (255,))
    return c.out()


def cloud_layer(seed=3):
    rnd = random.Random(seed)
    c = C(LW, LH, 1, bg=(255, 255, 255, 0))
    for _ in range(8):
        cx = rnd.randint(60, LW - 60); cy = rnd.randint(MY + 330, MY + 800); s = rnd.randint(55, 115)
        puffs = [(-1.0, 0.15, 0.55), (-0.45, -0.1, 0.75), (0.2, -0.2, 0.85), (0.85, -0.02, 0.65), (1.3, 0.18, 0.45)]
        for col, off in (((214, 230, 246, 255), 14), ((255, 255, 255, 255), 0)):
            for dx, dy, r in puffs:
                c.ell(cx + dx * s, cy + dy * s + off, r * s, r * s * 0.74, col)
    im = c.out().filter(ImageFilter.GaussianBlur(7))
    return fade(im, 0.9)


# ---------------- map card / pin / book ----------------
def make_map(w=800, h=920, seed=7):
    rnd = random.Random(seed); ss = 2
    c = C(w, h, ss, bg=(245, 240, 229, 255))
    for x in range(0, w, 100):
        c.line([(x, 0), (x, h)], (236, 230, 216, 255), 2, cap=False)
    for y in range(0, h, 100):
        c.line([(0, y), (w, y)], (236, 230, 216, 255), 2, cap=False)
    water = (172, 215, 238, 255); water2 = (198, 230, 246, 255)
    rivers = [[(-20, 90), (90, 150), (150, 260), (165, 420), (150, 560), (120, 700), (60, 800), (10, 960)],
              [(w + 20, 40), (720, 170), (690, 360), (715, 540), (690, 720), (740, 960)],
              [(-20, 770), (140, 782), (300, 812), (440, 850), (580, 884), (w + 20, 904)]]
    for r in rivers:
        sp = spline(r, 16); c.line(sp, water, 44); c.line(sp, water2, 18)
    cx, cy = w * 0.5, h * 0.46
    blob = []
    for i in range(120):
        th = i / 120 * 2 * math.pi
        rr = 1 + 0.10 * math.sin(2 * th + 0.8) + 0.08 * math.sin(3 * th + 2.1) + 0.04 * math.sin(5 * th)
        blob.append((cx + 205 * rr * math.cos(th), cy + 290 * rr * math.sin(th)))
    c.poly(blob, (237, 227, 209, 255))
    R = C(w, h, ss)
    for gx in range(int(cx - 260), int(cx + 260), 22):
        for gy in range(int(cy - 360), int(cy + 360), 22):
            if rnd.random() < 0.55:
                R.rect(gx + 2, gy + 2, gx + 2 + rnd.randint(9, 16), gy + 2 + rnd.randint(9, 16), (225, 211, 188, 255))
    for _ in range(70):
        x0 = cx + rnd.uniform(-230, 230); y0 = cy + rnd.uniform(-330, 330)
        a = rnd.choice([0, 90]) + rnd.uniform(-10, 10); L = rnd.uniform(70, 200)
        R.line([(x0, y0), (x0 + L * math.cos(math.radians(a)), y0 + L * math.sin(math.radians(a)))], (255, 252, 244, 255), 3)
    mains = []
    for k in range(9):
        a = k * math.pi * 2 / 9 + rnd.uniform(-0.2, 0.2)
        mains.append(spline([(cx, cy), (cx + math.cos(a + 0.15) * 130, cy + math.sin(a + 0.15) * 190),
                             (cx + math.cos(a) * 340, cy + math.sin(a) * 440)], 10))
    mains.append([(cx + 130 * math.cos(t / 60 * 6.283), cy + 190 * math.sin(t / 60 * 6.283)) for t in range(61)])
    for m in mains:
        R.line(m, (246, 198, 110, 255), 11)
    for m in mains:
        R.line(m, (255, 248, 230, 255), 6)
    mask = Image.new('L', R.im.size, 0)
    ImageDraw.Draw(mask).polygon([(x * ss, y * ss) for x, y in blob], fill=255)
    R.im.putalpha(ImageChops.multiply(R.im.getchannel('A'), mask))
    c.im.alpha_composite(R.im)
    for (lx, ly, rx, ry, dg) in [(cx + 45, cy - 25, 72, 16, -25), (cx - 70, cy + 62, 40, 12, 20), (cx + 8, cy + 135, 50, 12, 5)]:
        c.poly(rot_ell(lx, ly, rx, ry, dg), water)
    for (px_, py_, rx, ry) in [(cx - 105, cy - 115, 42, 30), (cx + 112, cy + 82, 36, 28), (cx - 20, cy + 40, 28, 20)]:
        c.ell(px_, py_, rx, ry, (203, 231, 194, 255))
    for i in range(0, len(blob) - 1, 3):
        c.line([blob[i], blob[i + 1]], (30, 140, 100, 255), 5, cap=False)
    for (tx, ty) in [(70, 70), (760, 880), (60, 860), (745, 120), (400, 40), (380, 890)]:
        c.ell(tx, ty, 9, 9, (214, 196, 168, 255)); c.ell(tx, ty, 4, 4, (245, 240, 229, 255))
    c.rrect(0, 0, w, h, 26, None, outline=(255, 255, 255, 255), width=14)
    sp = c.out(); sp.putalpha(rrm(w, h, 26))
    return with_shadow(sp, blur=26, off=(10, 26), alpha=0.33, pad=70), (cx + 70, cy + 70)


def make_pin():
    c = C(110, 150, 3)
    c.poly([(16, 72), (55, 146), (94, 72)], (210, 28, 50, 255))
    c.ell(55, 55, 46, 46, (236, 44, 66, 255))
    c.ell(55, 55, 25, 25, (255, 255, 255, 255))
    c.poly(star_pts(55, 56, 17, 5, 0.45), (236, 44, 66, 255))
    return c.out()


def make_book(w=470, h=640):
    ss = 2; c = C(w + 36, h + 44, ss)
    c.rrect(16, 18, w + 16, h + 18, 18, (246, 241, 228, 255))
    for i in range(7):
        c.line([(w + 3 + i * 2.2, 40), (w + 3 + i * 2.2, h + 8)], (212, 203, 184, 255), 1.2, cap=False)
        c.line([(40, h + 3 + i * 2.4), (w - 6, h + 3 + i * 2.4)], (212, 203, 184, 255), 1.2, cap=False)
    grad_rrect(c, 0, 0, w, h, 18, [(0, (14, 104, 76)), (1, (6, 60, 44))])
    c.rrect(0, 0, 64, h, 18, (5, 58, 42, 255)); c.rect(40, 0, 64, h, (5, 58, 42, 255))
    c.rect(64, 0, 67, h, (3, 36, 26, 255)); c.rect(68, 0, 70, h, (30, 130, 96, 255))
    for y in (60, 76, h - 76, h - 60):
        c.rect(0, y, 62, y + 4, GOLD)
    c.rrect(92, 38, w - 36, h - 38, 8, None, outline=GOLD, width=4)
    c.rrect(104, 50, w - 48, h - 50, 5, None, outline=GOLD, width=1.6)
    M = C(w + 36, h + 44, ss); Wc = (255, 255, 255, 255)
    icx, icy, k = (92 + w - 36) / 2, h * 0.46, 0.95
    f = lambda x, y: (icx + x * k, icy + y * k)
    M.rect(*f(-5, -132), *f(5, 128), Wc)
    M.poly([f(-64, 158), f(64, 158), f(40, 126), f(-40, 126)], Wc)
    M.rrect(*f(-84, 156), *f(84, 172), 6, Wc)
    M.ell(*f(0, -146), 14 * k, 14 * k, Wc)
    M.rrect(*f(-150, -126), *f(150, -114), 6, Wc)
    for sg in (-1, 1):
        ex, ey = f(sg * 150, -120)
        M.ell(ex, ey, 10 * k, 10 * k, Wc)
        for dx in (-44, 44):
            M.line([f(sg * 150, -118), f(sg * 150 + dx, -14)], Wc, 3 * k, cap=False)
        M.poly([f(sg * 150 + 48 * math.cos(a), -14 + 30 * math.sin(a)) for a in np.linspace(0, math.pi, 20)], Wc)
    gold = vgrad(M.im.width, M.im.height, [(0, (255, 238, 168)), (0.5, (228, 182, 74)), (1, (176, 126, 40))])
    c.im.paste(gold, (0, 0), M.im.getchannel('A'))
    x0 = w * 0.66
    c.poly([(x0, h - 6), (x0 + 28, h - 6), (x0 + 28, h + 38), (x0 + 14, h + 25), (x0, h + 38)], (196, 30, 52, 255))
    return with_shadow(c.out(), blur=24, off=(16, 32), alpha=0.36, pad=60)


# ---------------- ID card / passport ----------------
def make_nid(w=700, h=440):
    ss = 2; c = C(w, h, ss, bg=(244, 252, 247, 255))
    c.im.paste(vgrad(w * ss, h * ss, [(0, (247, 253, 250)), (1, (216, 238, 227))]), (0, 0))
    for k in range(14):
        c.ell(w * 0.64, h * 0.66, 90 + k * 24, 70 + k * 18, None, outline=(200, 226, 212, 255), width=1.2)
    grad_rrect(c, 0, 0, w, 108, 0, [(0, (12, 128, 92)), (1, (5, 84, 60))])
    c.rect(0, 108, w, 114, RED + (255,))
    emblem(c, 62, 52, 27, GOLD)
    c.text((112, 70), 'জাতীয় পরিচয়পত্র', 44, (255, 255, 255, 255))
    ph = C(176, 210, ss)
    ph.im.paste(vgrad(176 * ss, 210 * ss, [(0, (196, 218, 232)), (1, (160, 190, 210))]), (0, 0))
    ph.ell(88, 82, 36, 40, (120, 148, 170, 255)); ph.ell(88, 200, 70, 58, (120, 148, 170, 255))
    pimg = ph.out(); pimg.putalpha(rrm(176, 210, 16))
    c.paste(pimg, 40, 142)
    bars = [(150, 252, 22, (34, 66, 56)), (192, 190, 14, (150, 172, 162)), (222, 236, 14, (150, 172, 162)),
            (252, 160, 14, (150, 172, 162)), (282, 214, 14, (150, 172, 162))]
    for (y, ln, hh, col) in bars:
        c.rrect(246, y, 246 + ln, y + hh, hh / 2, col + (255,))
    c.rrect(246, 326, 246 + 300, 352, 12, (14, 112, 82, 255))
    c.rrect(566, 150, 646, 212, 10, (236, 196, 94, 255))
    for yy in (168, 182, 196):
        c.rect(566, yy, 646, yy + 2, (196, 156, 56, 255))
    c.rect(606, 150, 608, 212, (196, 156, 56, 255))
    c.rrect(574, 322, 650, 372, 8, GREEN + (255,)); c.ell(608, 347, 14, 14, RED + (255,))
    c.ell(612, 262, 26, 26, (214, 232, 244, 255), outline=(150, 190, 220, 255), width=3)
    c.ell(604, 262, 18, 18, None, outline=(240, 180, 210, 255), width=3)
    sp = c.out(); sp.putalpha(rrm(w, h, 34))
    return with_shadow(sp, blur=26, off=(8, 24), alpha=0.34, pad=70)


def make_passport(w=340, h=470):
    ss = 2; c = C(w, h, ss)
    grad_rrect(c, 0, 0, w, h, 20, [(0, (16, 104, 70)), (1, (8, 58, 40))])
    c.rrect(0, 0, 30, h, 20, (6, 48, 34, 255)); c.rect(14, 0, 30, h, (6, 48, 34, 255))
    for y in range(28, h - 20, 26):
        c.rect(12, y, 17, y + 12, (200, 170, 90, 255))
    c.rrect(48, 22, w - 24, h - 22, 10, None, outline=GOLD, width=2.5)
    cxp = (48 + w - 24) / 2
    c.text((cxp, 92), 'গণপ্রজাতন্ত্রী', 33, GOLD, anchor='ms')
    c.text((cxp, 132), 'বাংলাদেশ', 33, GOLD, anchor='ms')
    emblem(c, cxp, 252, 62, GOLD)
    c.text((cxp, 392), 'পাসপোর্ট', 36, GOLD, anchor='ms')
    c.rrect(cxp - 26, 410, cxp + 26, 436, 5, None, outline=GOLD, width=2.2); c.ell(cxp, 423, 6, 6, GOLD)
    sp = c.out(); sp.putalpha(rrm(w, h, 20))
    return with_shadow(sp, blur=24, off=(10, 22), alpha=0.36, pad=70)


def make_badge():
    c = C(120, 120, 3)
    c.ell(60, 60, 54, 54, (255, 255, 255, 255)); c.ell(60, 60, 46, 46, (18, 150, 98, 255))
    c.line([(38, 62), (54, 78), (84, 44)], (255, 255, 255, 255), 11)
    return c.out()


# ---------------- people ----------------
SKINS = [(198, 146, 108), (176, 124, 92), (150, 104, 76), (214, 164, 126), (128, 88, 64)]

def make_person(h, kind='shirt', skin=(176, 124, 92), hair=(28, 24, 22), top=(60, 110, 170), bottom=(40, 44, 60),
                hs='short', arm='', accent=(230, 70, 60), back=False, case=False):
    ss = 2; w = int(h * 0.72); pad = int(h * 0.06)
    c = C(w, h + 2 * pad, ss)
    cx = w / 2; y0 = pad
    hr = 0.062 * h; hcy = y0 + hr * 1.08
    sy = y0 + 0.152 * h; shh = 0.148 * h
    wy = y0 + 0.47 * h; wh = 0.100 * h
    hy = y0 + 0.535 * h; hh = 0.116 * h
    fy = y0 + h; lw = 0.086 * h; gp = 0.013 * h; aw = 0.050 * h
    A = lambda col: tuple(col) + (255,)
    skin = A(skin); skin_d = mul(skin, 0.86); hair = A(hair); top = A(top); bottom = A(bottom); accent = A(accent)
    shoe = (34, 34, 40, 255); white = (238, 241, 244, 255)

    def legs(col, wide=1.0):
        c.rect(cx - gp - lw * wide, hy, cx - gp, fy - 0.02 * h, col); c.rect(cx + gp, hy, cx + gp + lw * wide, fy - 0.02 * h, col)
        c.ell(cx - gp - lw * wide / 2 - 0.008 * h, fy - 0.012 * h, lw * 0.68 * wide, 0.016 * h, shoe)
        c.ell(cx + gp + lw * wide / 2 + 0.008 * h, fy - 0.012 * h, lw * 0.68 * wide, 0.016 * h, shoe)

    if hs in ('long', 'braid'):
        c.rrect(cx - hr * 1.22, hcy - hr * 0.95, cx + hr * 1.22, sy + 0.10 * h, hr * 0.9, hair)
    long_sl = False; sleeve_col = top
    shirt_poly = [(cx - shh, sy), (cx + shh, sy), (cx + hh, hy), (cx - hh, hy)]
    if kind == 'shirt':
        legs(bottom); c.poly(shirt_poly, top); c.rect(cx - hh, hy - 0.012 * h, cx + hh, hy + 0.008 * h, mul(bottom, 0.6))
    elif kind == 'panjabi':
        legs(A((236, 234, 226)), 0.95)
        c.poly([(cx - shh, sy), (cx + shh, sy), (cx + hh * 1.12, y0 + 0.70 * h), (cx - hh * 1.12, y0 + 0.70 * h)], top)
        c.line([(cx, sy + 0.03 * h), (cx, y0 + 0.30 * h)], mul(top, 0.72), 0.007 * h, cap=False); long_sl = True
    elif kind == 'sari':
        c.poly([(cx - wh, wy), (cx + wh, wy), (cx + hh * 1.5, fy - 0.03 * h), (cx - hh * 1.5, fy - 0.03 * h)], bottom)
        c.line([(cx - hh * 1.46, fy - 0.07 * h), (cx + hh * 1.46, fy - 0.07 * h)], accent, 0.014 * h, cap=False)
        for kx in (-0.5, -0.1, 0.3):
            c.line([(cx + kx * hh, wy + 0.06 * h), (cx + kx * hh * 1.7, fy - 0.045 * h)], mul(bottom, 0.8), 1.6, cap=False)
        c.ell(cx - 0.04 * h, fy - 0.012 * h, 0.03 * h, 0.014 * h, skin); c.ell(cx + 0.04 * h, fy - 0.012 * h, 0.03 * h, 0.014 * h, skin)
        c.poly([(cx - shh, sy), (cx + shh, sy), (cx + wh * 1.02, wy - 0.02 * h), (cx - wh * 1.02, wy - 0.02 * h)], top)
        c.rect(cx - wh * 0.95, wy - 0.025 * h, cx + wh * 0.95, wy + 0.012 * h, skin)
        c.poly([(cx - shh, sy), (cx - shh + 0.08 * h, sy), (cx + hh * 0.9, wy + 0.06 * h), (cx + hh * 0.9, wy + 0.18 * h), (cx + hh * 0.25, wy + 0.10 * h)], bottom)
        c.line([(cx - shh + 0.045 * h, sy), (cx + hh * 0.62, wy + 0.14 * h)], accent, 0.009 * h, cap=False)
    elif kind == 'kameez':
        legs(bottom, 0.95)
        c.poly([(cx - shh, sy), (cx + shh, sy), (cx + hh * 1.10, y0 + 0.66 * h), (cx - hh * 1.10, y0 + 0.66 * h)], top)
        c.poly([(cx - shh * 0.92, sy), (cx - shh * 0.92 + 0.075 * h, sy), (cx + hh * 0.7, y0 + 0.62 * h), (cx + hh * 0.7 - 0.075 * h, y0 + 0.65 * h)], accent)
    elif kind == 'uniform_boy':
        legs(bottom); c.poly(shirt_poly, white); sleeve_col = white
        c.poly([(cx - 0.012 * h, sy), (cx + 0.012 * h, sy), (cx + 0.016 * h, y0 + 0.33 * h), (cx, y0 + 0.36 * h), (cx - 0.016 * h, y0 + 0.33 * h)], accent)
    elif kind == 'uniform_girl':
        for sg in (-1, 1):
            x0_ = cx + gp if sg > 0 else cx - gp - lw * 0.8
            c.rect(x0_, y0 + 0.72 * h, x0_ + lw * 0.8, fy - 0.02 * h, skin)
            c.rect(x0_, fy - 0.12 * h, x0_ + lw * 0.8, fy - 0.02 * h, white)
        c.ell(cx - gp - lw * 0.4, fy - 0.012 * h, lw * 0.6, 0.016 * h, shoe); c.ell(cx + gp + lw * 0.4, fy - 0.012 * h, lw * 0.6, 0.016 * h, shoe)
        c.poly([(cx - wh, wy), (cx + wh, wy), (cx + hh * 1.45, y0 + 0.74 * h), (cx - hh * 1.45, y0 + 0.74 * h)], bottom)
        c.poly([(cx - shh, sy), (cx + shh, sy), (cx + wh * 1.05, wy + 0.02 * h), (cx - wh * 1.05, wy + 0.02 * h)], white); sleeve_col = white
    elif kind == 'lungi':
        c.poly([(cx - wh * 1.1, wy), (cx + wh * 1.1, wy), (cx + hh * 1.35, fy - 0.04 * h), (cx - hh * 1.35, fy - 0.04 * h)], bottom)
        for k_ in range(-3, 4):
            c.line([(cx + k_ * wh * 0.34, wy + 0.02 * h), (cx + k_ * hh * 0.46, fy - 0.045 * h)], mul(bottom, 1.35), 2.2, cap=False)
        for yy in (0.62, 0.76, 0.9):
            c.line([(cx - hh * 1.2, y0 + yy * h), (cx + hh * 1.2, y0 + yy * h)], mul(bottom, 1.35), 2.2, cap=False)
        c.ell(cx - 0.045 * h, fy - 0.012 * h, 0.032 * h, 0.014 * h, skin); c.ell(cx + 0.045 * h, fy - 0.012 * h, 0.032 * h, 0.014 * h, skin)
        c.poly(shirt_poly[:2] + [(cx + wh * 1.15, wy + 0.02 * h), (cx - wh * 1.15, wy + 0.02 * h)], top)
    elif kind == 'suit':
        legs(bottom)
        c.poly([(cx - shh, sy), (cx + shh, sy), (cx + hh * 1.08, y0 + 0.60 * h), (cx - hh * 1.08, y0 + 0.60 * h)], top)
        long_sl = True
        if not back:
            c.poly([(cx - 0.05 * h, sy), (cx + 0.05 * h, sy), (cx, y0 + 0.37 * h)], (240, 242, 246, 255))
            c.poly([(cx - 0.014 * h, sy + 0.02 * h), (cx + 0.014 * h, sy + 0.02 * h), (cx + 0.02 * h, y0 + 0.33 * h), (cx, y0 + 0.365 * h), (cx - 0.02 * h, y0 + 0.33 * h)], accent)
        else:
            c.line([(cx, sy + 0.02 * h), (cx, y0 + 0.60 * h)], mul(top, 0.68), 0.006 * h, cap=False)
        c.line([(cx - hh * 1.08, y0 + 0.60 * h), (cx + hh * 1.08, y0 + 0.60 * h)], mul(top, 0.7), 0.008 * h, cap=False)
    # arms
    sysh = sy + aw * 0.4; hands = {}
    def draw_arm(sx, sgn, up):
        if up:
            ex, ey = sx + sgn * 0.05 * h, sysh - 0.07 * h; wx, wy2 = sx + sgn * 0.06 * h, sysh - 0.25 * h
        else:
            ex, ey = sx + sgn * 0.012 * h, sysh + 0.17 * h; wx, wy2 = sx + sgn * 0.030 * h, sysh + 0.325 * h
        c.line([(sx, sysh), (ex, ey)], sleeve_col, aw)
        c.line([(ex, ey), (wx, wy2)], sleeve_col if long_sl else skin, aw * 0.92)
        c.ell(wx, wy2, aw * 0.62, aw * 0.62, skin)
        return (wx, wy2)
    hands['L'] = draw_arm(cx - shh * 0.94, -1, 'L' in arm)
    hands['R'] = draw_arm(cx + shh * 0.94, 1, 'R' in arm)
    if case:
        lx, ly = hands['L']
        c.line([(lx - 0.028 * h, ly + 0.02 * h), (lx - 0.028 * h, ly + 0.05 * h), (lx + 0.028 * h, ly + 0.05 * h), (lx + 0.028 * h, ly + 0.02 * h)], (60, 44, 34, 255), 0.012 * h, cap=False)
        c.rrect(lx - 0.08 * h, ly + 0.05 * h, lx + 0.08 * h, ly + 0.15 * h, 0.012 * h, (110, 76, 50, 255))
        c.rect(lx - 0.012 * h, ly + 0.06 * h, lx + 0.012 * h, ly + 0.075 * h, (232, 190, 84, 255))
    # neck, head, hair
    if back:
        c.rect(cx - 0.024 * h, hcy + hr * 0.5, cx + 0.024 * h, sy + 0.008 * h, skin_d)
        c.rect(cx - 0.046 * h, sy - 0.008 * h, cx + 0.046 * h, sy + 0.014 * h, (240, 242, 246, 255))
        c.ell(cx, hcy, hr * 1.03, hr * 1.10, hair)
    else:
        c.rect(cx - 0.024 * h, hcy + hr * 0.5, cx + 0.024 * h, sy + 0.008 * h, skin_d)
        c.poly([(cx - 0.034 * h, sy), (cx + 0.034 * h, sy), (cx, sy + 0.05 * h)], skin_d)
        c.ell(cx - hr * 0.94, hcy + hr * 0.12, hr * 0.17, hr * 0.24, skin_d); c.ell(cx + hr * 0.94, hcy + hr * 0.12, hr * 0.17, hr * 0.24, skin_d)
        c.ell(cx, hcy - hr * 0.10, hr * 1.02, hr * 1.08, hair)
        c.ell(cx, hcy + hr * 0.14, hr * 0.90, hr * 0.98, skin)
    if hs == 'bun':
        c.ell(cx, hcy - hr * 1.12, hr * 0.42, hr * 0.42, hair)
    if hs == 'braid':
        for sg in (-1, 1):
            c.line([(cx + sg * hr * 0.95, hcy + hr * 0.5), (cx + sg * hr * 1.25, sy + 0.17 * h)], hair, hr * 0.38)
    img = tone(c.out(), 1.04, 0.95, 1.07, 0.88)
    sc = lambda p: (p[0], p[1])
    return dict(img=img, feet=(cx, fy), hands=hands, w=w, h=h + 2 * pad, head=(cx, hcy))


# ---------------- flag ----------------
class Flag:
    def __init__(self, w, ss=2):
        self.w = w; self.h = int(w * 0.6); self.ss = ss
        c = C(self.w, self.h, ss, bg=GREEN + (255,))
        c.ell(self.w * 0.45, self.h / 2, self.w * 0.2, self.w * 0.2, RED + (255,))
        self.arr = np.asarray(c.im).astype(np.float32)
        self.A = int(self.h * 0.09) + 2
        self.xs = np.arange(self.w * ss); self.rows = np.arange(self.h * ss)[:, None]

    def frame(self, t, amp=0.07, k=2.0, spd=1.0):
        W2 = self.w * self.ss; H2 = self.h * self.ss; A2 = self.A * self.ss
        xf = self.xs / W2
        ph = xf * k * 2 * math.pi - t * spd * 2 * math.pi
        env = xf ** 0.85
        off = (amp * H2 * env * np.sin(ph)).round().astype(np.int32)
        shade = 1 + 0.22 * env * np.cos(ph)
        out = np.zeros((H2 + 2 * A2, W2, 4), np.float32)
        yy = self.rows + A2 + off[None, :]
        xx = np.broadcast_to(self.xs[None, :], yy.shape)
        vals = self.arr.copy(); vals[..., :3] *= shade[None, :, None]
        out[yy, xx] = vals
        im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))
        return im.resize((self.w, self.h + 2 * self.A), RES.LANCZOS)


# ---------------- vehicles / birds / misc ----------------
def make_rickshaw(hood=(230, 60, 70), body=(250, 200, 60)):
    c = C(170, 130, 3); wheel = (40, 40, 46, 255)
    for wx in (34, 128):
        c.ell(wx, 98, 27, 27, wheel); c.ell(wx, 98, 22, 22, (236, 236, 240, 255)); c.ell(wx, 98, 4, 4, wheel)
        for a in range(0, 360, 45):
            c.line([(wx, 98), (wx + 22 * math.cos(math.radians(a)), 98 + 22 * math.sin(math.radians(a)))], (120, 120, 130, 255), 1.2, cap=False)
    c.line([(34, 98), (70, 64), (128, 98)], (60, 60, 70, 255), 4); c.line([(70, 64), (98, 98)], (60, 60, 70, 255), 4)
    c.rrect(92, 64, 150, 92, 6, body + (255,))
    pts = [(86 + i * 3.5, 64 - 46 * math.sin(math.pi * i / 20)) for i in range(21)]
    c.poly(pts + [(156, 64), (86, 64)], hood + (255,))
    for i in range(1, 5):
        xx = 86 + i * 14
        c.line([(xx, 64 - 46 * math.sin(math.pi * (i * 14) / 70)), (xx, 64)], (255, 232, 140, 255), 2.4, cap=False)
    c.ell(120, 56, 7, 7, (176, 124, 92, 255))
    c.line([(68, 64), (66, 40)], (40, 90, 160, 255), 7); c.ell(66, 30, 8, 8, (176, 124, 92, 255))
    c.line([(66, 44), (46, 54)], (176, 124, 92, 255), 4); c.line([(44, 54), (36, 96)], (60, 60, 70, 255), 3)
    c.line([(68, 64), (54, 88)], (40, 44, 70, 255), 5)
    return c.out()


def make_car(col=(236, 240, 244), w=210, h=90):
    c = C(w, h, 3)
    c.poly([(8, 62), (8, 48), (40, 42), (70, 18), (150, 18), (180, 42), (204, 50), (204, 66)], col + (255,))
    c.poly([(76, 24), (146, 24), (168, 42), (54, 42)], (150, 196, 222, 255)); c.rect(110, 24, 113, 42, col + (255,))
    for wx in (52, 158):
        c.ell(wx, 68, 16, 16, (36, 36, 42, 255)); c.ell(wx, 68, 8, 8, (190, 190, 200, 255))
    c.rect(6, 52, 16, 58, (255, 220, 120, 255))
    return c.out()


def make_bus(col=(214, 60, 52)):
    c = C(340, 124, 3)
    c.rrect(6, 8, 334, 96, 14, col + (255,)); c.rect(6, 62, 334, 72, (250, 240, 220, 255))
    for i in range(7):
        c.rrect(20 + i * 44, 20, 20 + i * 44 + 34, 52, 4, (160, 204, 228, 255))
    for wx in (70, 270):
        c.ell(wx, 98, 20, 20, (36, 36, 42, 255)); c.ell(wx, 98, 10, 10, (190, 190, 200, 255))
    return c.out()


def make_birds():
    out = []
    for i in range(10):
        s = math.sin(i / 10 * 2 * math.pi)
        c = C(90, 60, 3); col = (70, 92, 112, 255)
        for sg in (-1, 1):
            c.poly(leaf_pts((45, 32), (45 + sg * 38, 32 - 22 * s), 9, curve=-0.18 * sg * 0 + 0.15), col)
        c.ell(45, 33, 6, 4, col)
        out.append(c.out())
    return out


def ring_sprite(r, color, alpha, width=6):
    s = int(r * 2 + width * 2 + 8); c = C(s, s, 2)
    c.ell(s / 2, s / 2, r, r, None, outline=tuple(color) + (int(255 * alpha),), width=width)
    return c.out()
