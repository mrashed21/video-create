"""Constitution Episode 14 — Article 12 (ধর্মনিরপেক্ষতা)
6 scenes strictly frame-synced to input.srt (0-9.604, 10-19.585, 20-29.606, 30-39.589, 40-49.592, 50-59.603)
and verified 1:1 by listening to part1.mp3–part6.mp3.
Bangla-only on-screen text, zero English, series continuity with Episodes 11, 12 & 13."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD, emblem
from vc_scene import *

C_GREEN = (0, 150, 100)
C_RED = (224, 62, 74)
C_BLUE = (46, 118, 214)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_DEEP = (6, 84, 58)


# =====================================================================
# Custom Episode 14 Props (all built once in __init__)
# =====================================================================
def make_art12_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১২ (glowing gold-emerald) -> ধর্মনিরপেক্ষতা."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 12 pill (Principle 4 signature rich amber-teal + gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 152, 260, w / 2 + 168, 352, 44, [(0, (230, 156, 34, 255)), (1, (168, 96, 14, 255))])
    c.rrect(w / 2 - 146, 266, w / 2 + 162, 346, 38, None, outline=(255, 244, 200, 255), width=2.5)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১২', 54, (255, 255, 255, 255), anchor='ms')
    out['art12'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'ধর্মনিরপেক্ষতা', 52, (28, 48, 42, 255), anchor='ms')
    cols = (C_GREEN, C_BLUE, C_GOLD, C_RED)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 1.5) * 46, 498, 13, 13, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1.5) * 46, 498) for i in range(4)]
    return out


def make_harmony_skyline(w=1080, h=440):
    """Respectful sunlit architectural horizon featuring Mosque, Temple, Church & Pagoda in harmony."""
    c = C(w, h, 2)
    base_y = h - 22
    # Warm sunlit architectural cream-stone tones
    STONE = (242, 236, 224, 255)
    STONE_D = (212, 204, 190, 255)
    OUTL = (168, 158, 142, 255)

    # 1) Mosque silhouette (x ≈ 160) — graceful central dome & twin minarets
    mx = 165
    c.rrect(mx - 88, base_y - 115, mx + 88, base_y, 6, STONE, outline=OUTL, width=2.5)
    c.ell(mx, base_y - 115, 58, 54, (26, 136, 104, 255), outline=GOLD, width=3)
    c.rect(mx - 60, base_y - 118, mx + 60, base_y - 106, GOLD)
    c.line([(mx, base_y - 168), (mx, base_y - 196)], GOLD, 4)
    c.ell(mx, base_y - 202, 11, 11, GOLD)
    c.ell(mx + 4, base_y - 204, 8, 8, (198, 228, 248, 255))
    for dx in (-82, 82):
        c.rrect(mx + dx - 11, base_y - 205, mx + dx + 11, base_y, 4, STONE, outline=OUTL, width=2)
        c.ell(mx + dx, base_y - 205, 13, 14, (26, 136, 104, 255))
    c.rrect(mx - 24, base_y - 68, mx + 24, base_y, 24, (190, 212, 206, 255))

    # 2) Hindu Temple / Mandir (x ≈ 425) — tiered classical shikhara & finial
    tx = 425
    c.rrect(tx - 78, base_y - 102, tx + 78, base_y, 6, (248, 232, 214, 255), outline=OUTL, width=2.5)
    c.poly([(tx - 68, base_y - 100), (tx + 68, base_y - 100), (tx + 46, base_y - 148), (tx - 46, base_y - 148)], (228, 142, 64, 255))
    c.poly([(tx - 48, base_y - 146), (tx + 48, base_y - 146), (tx + 24, base_y - 196), (tx - 24, base_y - 196)], (236, 160, 74, 255))
    c.poly([(tx - 24, base_y - 194), (tx + 24, base_y - 194), (tx, base_y - 238)], (224, 136, 52, 255))
    c.ell(tx, base_y - 244, 8, 8, GOLD)
    c.rrect(tx - 22, base_y - 68, tx + 22, base_y, 18, (218, 182, 148, 255))

    # 3) Church (x ≈ 665) — sunlit gable facade & gentle spire with cross
    cx = 665
    c.rrect(cx - 72, base_y - 118, cx + 72, base_y, 6, STONE, outline=OUTL, width=2.5)
    c.poly([(cx - 78, base_y - 116), (cx + 78, base_y - 116), (cx, base_y - 178)], (78, 134, 198, 255))
    c.rrect(cx - 22, base_y - 216, cx + 22, base_y - 142, 4, STONE, outline=OUTL, width=2)
    c.poly([(cx - 26, base_y - 214), (cx + 26, base_y - 214), (cx, base_y - 252)], (62, 114, 178, 255))
    c.line([(cx, base_y - 252), (cx, base_y - 286)], GOLD, 4.5)
    c.line([(cx - 12, base_y - 272), (cx + 12, base_y - 272)], GOLD, 4.5)
    c.rrect(cx - 20, base_y - 72, cx + 20, base_y, 20, (186, 206, 228, 255))
    c.ell(cx, base_y - 102, 14, 14, (248, 214, 112, 255), outline=OUTL, width=2)

    # 4) Buddhist Pagoda / Vihara (x ≈ 915) — serene tiered golden pagoda roofs
    px = 915
    c.rrect(px - 76, base_y - 96, px + 76, base_y, 6, STONE, outline=OUTL, width=2.5)
    tiers = [(88, 96, 130), (66, 130, 166), (44, 166, 202), (24, 202, 244)]
    for rw, y0, y1 in tiers:
        c.poly([(px - rw, base_y - y0), (px + rw, base_y - y0), (px + rw * 0.56, base_y - y1), (px - rw * 0.56, base_y - y1)], (218, 158, 42, 255))
        c.line([(px - rw - 4, base_y - y0), (px + rw + 4, base_y - y0)], (178, 116, 24, 255), 3)
    c.line([(px, base_y - 244), (px, base_y - 272)], GOLD, 4)
    c.rrect(px - 22, base_y - 64, px + 22, base_y, 18, (216, 198, 166, 255))

    # Connecting sunlit garden bushes & low wall uniting all four peacefully
    c.rect(0, base_y - 12, w, base_y + 10, STONE_D)
    for gx, gr in ((46, 36), (295, 42), (545, 40), (790, 42), (1034, 36)):
        c.ell(gx, base_y - 10, gr, gr * 0.72, (98, 168, 116, 255))
        c.ell(gx - 18, base_y - 4, gr * 0.68, gr * 0.55, (76, 146, 98, 255))
    return c.out()


def make_dove(size=72):
    """Simple graceful white peace dove silhouette."""
    c = C(size, size, 2)
    cx, cy = size * 0.5, size * 0.54
    # Wings spread upward gracefully
    c.poly([(cx - 4, cy), (cx - size * 0.36, cy - size * 0.34), (cx - size * 0.08, cy - size * 0.14)], (255, 255, 255, 245))
    c.poly([(cx + 2, cy - 2), (cx + size * 0.34, cy - size * 0.30), (cx + size * 0.14, cy - size * 0.06)], (248, 252, 255, 235))
    c.ell(cx, cy + 2, size * 0.19, size * 0.10, (255, 255, 255, 250))
    c.ell(cx + size * 0.18, cy - 3, size * 0.08, size * 0.08, (255, 255, 255, 250))
    c.poly([(cx - size * 0.16, cy + 2), (cx - size * 0.32, cy + size * 0.12), (cx - size * 0.14, cy + size * 0.09)], (242, 248, 252, 240))
    return c.out()


def make_faith_medallion(kind, label, accent, sz=220):
    """Equal-sized dignified circular emblem medallion for each faith (Scene 3)."""
    c = C(sz, sz + 56, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.42
    # Outer gold rim + clean pearl face
    c.ell(cx, cy, R + 8, R + 8, GOLD)
    c.ell(cx, cy, R, R, (254, 252, 246, 255))
    c.ell(cx, cy, R - 10, R - 10, accent + (28,), outline=accent + (180,), width=3)

    if kind == 'crescent':
        # Crescent moon & 5-point star
        c.ell(cx - 6, cy, 42, 42, accent + (255,))
        c.ell(cx + 12, cy - 6, 36, 36, (252, 250, 244, 255))
        c.poly(star_pts(cx + 26, cy - 12, 16, 7), GOLD)
    elif kind == 'lotus':
        # Sacred lotus & radiant golden flame (Hindu harmony emblem)
        for ang, rx, ry in ((-48, 16, 34), (-22, 17, 40), (0, 18, 44), (22, 17, 40), (48, 16, 34)):
            a = math.radians(ang - 90)
            px = cx + math.cos(a) * 18; py = cy + 16 + math.sin(a) * 18
            c.ell(px, py, rx * 0.65, ry * 0.62, accent + (230,))
        c.ell(cx, cy - 8, 13, 22, GOLD)
        c.rrect(cx - 38, cy + 28, cx + 38, cy + 38, 5, GOLD)
    elif kind == 'cross':
        # Dignified radiant cross
        c.rrect(cx - 12, cy - 46, cx + 12, cy + 46, 6, accent + (255,))
        c.rrect(cx - 36, cy - 22, cx + 36, cy + 2, 6, accent + (255,))
        c.ell(cx, cy - 10, 8, 8, GOLD)
    elif kind == 'dharma':
        # 8-spoke Dharma Chakra wheel
        c.ell(cx, cy, 42, 42, None, outline=accent + (255,), width=9)
        c.ell(cx, cy, 13, 13, GOLD)
        for k in range(8):
            a = math.radians(k * 45)
            c.line([(cx + 10 * math.cos(a), cy + 10 * math.sin(a)),
                    (cx + 39 * math.cos(a), cy + 39 * math.sin(a))], accent + (255,), 5.5)
            c.ell(cx + 46 * math.cos(a), cy + 46 * math.sin(a), 4.5, 4.5, GOLD)

    # Clean Bangla pill below each medallion
    c.rrect(18, sz - 4, sz - 18, sz + 48, 22, accent + (255,), outline=GOLD, width=2.5)
    im = c.out()
    ts = text_sprite(label, 30, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int(sz / 2 - ts.width / 2), int(sz - 4 + (52 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.26, pad=18)


def make_state_seal(sz=340):
    """Impartial Bangladesh State Crest medallion (রাষ্ট্র)."""
    c = C(sz, sz + 64, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.43
    c.ell(cx, cy, R + 10, R + 10, GOLD)
    c.ell(cx, cy, R, R, (10, 112, 78, 255))
    c.ell(cx, cy, R - 14, R - 14, None, outline=(255, 232, 160, 210), width=3)
    emblem(c, cx, cy, R * 0.72, GOLD)
    c.rrect(sz * 0.16, sz - 4, sz * 0.84, sz + 56, 26, (8, 86, 60, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('রাষ্ট্র', 38, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(sz / 2 - ts.width / 2), int(sz - 4 + (60 - ts.height) / 2)))
    return with_shadow(im, blur=18, off=(0, 12), alpha=0.30, pad=22)


def make_sanctuary_panel(w=440, h=640):
    """Left panel for Scene 4: Serene place of worship (উপাসনালয়)."""
    c = C(w, h, 2)
    grad_rrect(c, 12, 12, w - 12, h - 12, 26, [(0, (234, 248, 242, 255)), (0.65, (252, 248, 234, 255)), (1, (226, 238, 228, 255))])
    c.rrect(12, 12, w - 12, h - 12, 26, None, outline=C_GREEN + (220,), width=5)
    # Soft warm sunlit halo behind sanctuary
    c.ell(w / 2, 270, 140, 140, (255, 240, 194, 150))
    # Graceful calm place of worship (clean half-dome resting atop sunlit wall + minarets)
    by = h - 132
    c.ell(w / 2, by - 158, 94, 86, (18, 128, 96, 255), outline=GOLD, width=4)
    c.line([(w / 2, by - 244), (w / 2, by - 282)], GOLD, 5)
    c.ell(w / 2, by - 290, 12, 12, GOLD)
    c.rrect(74, by - 160, w - 74, by, 10, (250, 246, 236, 255), outline=(182, 174, 156, 255), width=3)
    c.rect(w / 2 - 102, by - 166, w / 2 + 102, by - 152, GOLD)
    # Flanking minarets/pillars
    for dx in (-132, 132):
        c.rrect(w / 2 + dx - 16, by - 246, w / 2 + dx + 16, by, 6, (246, 240, 228, 255), outline=(182, 174, 156, 255), width=2.5)
        c.ell(w / 2 + dx, by - 246, 18, 18, (18, 128, 96, 255))
    # Arched doorway + side windows
    c.rrect(w / 2 - 36, by - 96, w / 2 + 36, by, 36, (206, 228, 220, 255), outline=GOLD, width=2.5)
    for dx in (-76, 76):
        c.rrect(w / 2 + dx - 18, by - 94, w / 2 + dx + 18, by - 36, 18, (255, 238, 186, 255))
    c.rect(28, by, w - 28, by + 16, (124, 178, 132, 255))
    # Bottom label pill
    c.rrect(44, h - 98, w - 44, h - 28, 32, (14, 118, 84, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('উপাসনালয়', 38, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(w / 2 - ts.width / 2), int(h - 98 + (70 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


def make_political_stage_panel(w=440, h=640):
    """Right panel for Scene 4: Civic political stage & podium (রাজনৈতিক মঞ্চ)."""
    c = C(w, h, 2)
    grad_rrect(c, 12, 12, w - 12, h - 12, 26, [(0, (232, 240, 252, 255)), (0.65, (244, 246, 252, 255)), (1, (224, 230, 242, 255))])
    c.rrect(12, 12, w - 12, h - 12, 26, None, outline=C_BLUE + (220,), width=5)

    by = h - 132
    # Stage backdrop curtain banner
    c.rrect(46, 86, w - 46, by - 140, 14, (44, 78, 134, 255), outline=GOLD, width=3)
    c.rect(58, 100, w - 58, 124, (220, 66, 78, 255))
    c.rect(58, 124, w - 58, 132, GOLD)
    # Clean raised stage steps
    c.rrect(36, by - 46, w - 36, by, 8, (152, 114, 76, 255), outline=(112, 82, 52, 255), width=3)
    c.rrect(54, by - 64, w - 54, by - 42, 6, (186, 142, 98, 255))

    # Central speaker podium + twin microphones (clearly civic/political, ZERO religious symbols!)
    px = w / 2
    c.poly([(px - 58, by - 196), (px + 58, by - 196), (px + 42, by - 62), (px - 42, by - 62)], (128, 86, 52, 255))
    c.rrect(px - 68, by - 214, px + 68, by - 190, 8, (164, 112, 68, 255), outline=GOLD, width=2.5)
    c.rect(px - 44, by - 166, px + 44, by - 156, GOLD)
    # Twin gooseneck microphones
    for dx in (-26, 26):
        c.line([(px + dx, by - 214), (px + dx * 0.55, by - 260)], (46, 54, 68, 255), 5)
        c.ell(px + dx * 0.55, by - 266, 9, 13, (36, 44, 58, 255))

    # Speaker silhouette behind podium
    c.ell(px, by - 282, 28, 30, (176, 126, 92, 255))
    c.ell(px, by - 294, 28, 16, (34, 30, 28, 255))
    c.poly([(px - 46, by - 214), (px + 46, by - 214), (px + 38, by - 252), (px - 38, by - 252)], (44, 64, 98, 255))

    # Bottom label pill
    c.rrect(44, h - 98, w - 44, h - 28, 32, (36, 92, 178, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('রাজনৈতিক মঞ্চ', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(w / 2 - ts.width / 2), int(h - 98 + (70 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


# =====================================================================
# Scene 1 (0:00–0:09.604) — Constitution open to Part II, Article 12 glowing
# =====================================================================
class S1_Article12Book(Scene):
    text = 'অনুচ্ছেদ ১২'
    BW, BH, CY = 460, 620, 1010

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (252, 250, 246, 255)), (0.5, (242, 246, 244, 255)), (1, (224, 234, 228, 255))])
        add_glow(bg, 540, 1000, 740, (255, 242, 204), 0.92, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art12_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (255, 206, 106), 0.84, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_GREEN, C_BLUE, C_GOLD, C_RED)]
        rnd = random.Random(12)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(290, 430), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(22)]

    def render(self, tl):
        tn = self.tn(tl); BW, BH, CY = self.BW, self.BH, self.CY
        fr = self.bg.convert('RGBA')
        q = ease_out((tl + 0.2) / 1.2)
        oe = ease_io((tl - 1.2) / 1.9)
        th = oe * math.pi
        hx = lerp(310, 540, oe)
        cy = CY + (1 - q) * 120 + 6 * math.sin(tl * 1.3) * clamp(q)
        ga = clamp(0.38 + 0.62 * oe) * clamp(q)

        blit(fr, fade(self.shadow, clamp(q)), 540 - 500, CY + BH / 2 - 14)
        blit(fr, fade(self.gl, ga * (0.9 + 0.1 * math.sin(tl * 1.7))), 540 - 460, cy - 460)
        blit(fr, fade(self.rays, ga), 540 - 650, cy - 650)
        blit(fr, self.page if q >= 0.999 else fade(self.page, q), hx, cy - BH / 2)

        for key, t0 in (('head', 3.2), ('art12', 3.9), ('sub', 4.7)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art12':
                    pulse = 0.72 + 0.28 * math.sin(tl * 3.0)
                    blit(fr, fade(self.art_glow, a * pulse), hx + BW / 2 - 222, cy - BH / 2 + 196)
                blit(fr, fade(self.txt[key], a), hx, cy - BH / 2 + (1 - a) * 18)

        fx = hx + BW * math.cos(th)
        grow = 1 + 0.10 * math.sin(th)
        if abs(fx - hx) > 2:
            if th < math.pi / 2:
                quad = [(hx, cy - BH / 2), (fx, cy - BH / 2 * grow), (fx, cy + BH / 2 * grow), (hx, cy + BH / 2)]; img = self.cover_out
            else:
                quad = [(fx, cy - BH / 2 * grow), (hx, cy - BH / 2), (hx, cy + BH / 2), (fx, cy + BH / 2 * grow)]; img = self.cover_in
            sp, ox, oy = warp_to(img, quad)
            blit(fr, fade(sp, q) if q < 0.999 else sp, ox, oy)

        if tl > 5.4:
            bx0, by0 = hx, cy - BH / 2
            for i, (dx, dy) in enumerate(self.txt['dot_xy']):
                s = ((tl - 5.4 + i * 0.45) % 2.4) / 2.4
                g = fade(self.cg[i], (1 - s) * clamp((tl - 5.4) / 0.5))
                blit(fr, g, bx0 + dx - g.width / 2 + 14 * math.sin(s * 8 + i), by0 + dy - 320 * s - g.height / 2)

        if oe > 0.8:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.33
                x = 540 + r * math.cos(a); y = cy + 0.62 * r * math.sin(a)
                g = self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.585) — People of different faiths living peacefully together
# =====================================================================
class S2_PeacefulCoexistence(Scene):
    text = 'সাম্প্রদায়িকতা দূর'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (124, 194, 242, 255)), (0.36, (198, 228, 248, 255)),
                          (0.60, (254, 244, 218, 255)), (1, (224, 232, 216, 255))])
        bg.alpha_composite(art.cloud_layer(seed=24).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 680, (255, 242, 198), 0.78, 1.6)
        # Peaceful neighborhood green park & courtyard starting at y=1140
        blit(bg, vgrad(W, 780, [(0, (164, 204, 152, 255)), (0.25, (224, 224, 208, 255)), (1, (200, 202, 188, 255))]), 0, 1140)
        # Sunlit circular stone plaza under the neighbors
        c = C(W, 240, 2)
        c.ell(540, 120, 480, 68, (242, 238, 224, 210), outline=GOLD, width=4)
        bg.alpha_composite(c.out(), (0, 1340))
        self.bg = bg.convert('RGB')

        # 4 harmonious places of worship along the sunlit horizon
        self.skyline = make_harmony_skyline(W, 430)

        # 6 diverse neighbors of different faiths standing peacefully together
        specs = [
            (150, dict(kind='panjabi', skin=art.SKINS[2], hair=(198, 198, 198), top=(244, 240, 228), bottom=(238, 236, 228))),
            (306, dict(kind='sari', skin=art.SKINS[0], top=(230, 128, 48), bottom=(218, 70, 88), hs='bun', accent=(250, 214, 96))),
            (462, dict(kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22), top=(52, 122, 214), bottom=(44, 54, 76))),
            (618, dict(kind='kameez', skin=art.SKINS[0], top=(24, 144, 112), bottom=(244, 236, 220), hs='long', accent=(250, 210, 90))),
            (774, dict(kind='panjabi', skin=art.SKINS[3], hair=(26, 24, 22), top=(228, 178, 84), bottom=(240, 236, 226))),
            (930, dict(kind='sari', skin=art.SKINS[1], top=(142, 86, 178), bottom=(46, 112, 186), hs='bun', accent=(255, 236, 160))),
        ]
        self.people = []
        for idx, (x, sp) in enumerate(specs):
            p = art.make_person(420, **sp)
            self.people.append((p['img'], x, 1485, 0.45 + idx * 0.24))

        self.dove = make_dove(74)
        self.badge = art10.make_plaque_c('শান্তিপূর্ণ সহাবস্থান', C_GREEN, pw=460, ph=98)
        self.rays = rays_sprite(1160, 18, 36)
        self.glint = [art9.make_glint(12, col) for col in (C_GREEN, C_GOLD, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 580, 720 - 580)

        # Harmonious neighborhood skyline rises gently behind the courtyard
        qs = ease_out((tl + 0.1) / 0.85)
        blit(fr, fade(self.skyline, clamp(qs * 1.3)), 0, int(1150 - self.skyline.height + (1 - qs) * 45))

        # Peaceful flying doves gliding across the sunlit sky above the temples/mosque
        for k, (x0, y0, spd, sc) in enumerate(((120, 620, 62, 0.92), (340, 560, 48, 0.78), (640, 600, 54, 0.84))):
            dx = (x0 + tl * spd) % (W + 140) - 70
            dy = y0 + 18 * math.sin(tl * 2.4 + k * 2.0)
            dv = rs(self.dove, sc)
            blit(fr, fade(dv, clamp((tl - 0.3) / 0.7)), dx - dv.width // 2, dy - dv.height // 2)

        # 6 neighbors stepping peacefully together onto the sunlit plaza
        for idx, (img, x, yb, t0) in enumerate(self.people):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + idx * 1.1) if a > 0.9 else 0
                blit(fr, fade(img, clamp(a * 1.3)), x - img.width // 2, yb - img.height + (1 - a) * 90 + bob)

        # Warm harmony badge floating cleanly above skyline
        qb = ease_back((tl - 2.3) / 0.7, 1.35)
        if qb > 0.02:
            sp = rs(self.badge, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 685 - sp.height // 2 + 5 * math.sin(tl * 1.8), sub=True)

        if tl > 2.5:
            sa = clamp((tl - 2.5) / 0.5)
            for k in range(6):
                s = (tl * 0.36 + k / 6.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 150 + k * 155 - g.width // 2, 1080 - 130 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1020)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.606) — State symbols beside religious symbols equally
# =====================================================================
class S3_StateAndAllFaiths(Scene):
    text = 'কোনো ধর্মের রাজনৈতিক মর্যাদা নয়'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (244, 249, 254, 255)), (0.5, (238, 246, 242, 255)), (1, (224, 234, 228, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([110, 560, 970, 1420], outline=C_GREEN + (22,), width=20)
        d.ellipse([210, 660, 870, 1320], outline=GOLD[:3] + (28,), width=14)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        add_glow(bg, 540, 860, 700, (255, 244, 206), 0.88, 1.5)
        self.bg = bg.convert('RGB')

        # Elevated impartial State Crest (রাষ্ট্র) at top-center
        self.state_seal = make_state_seal(310)

        # Perfectly horizontal golden level bar showing 100% equal standing for all faiths
        bc = C(980, 90, 2)
        bc.rrect(24, 24, 956, 54, 14, (246, 242, 230, 255), outline=GOLD, width=4)
        bc.rect(34, 34, 946, 44, GOLD)
        # 4 equal pillar markers along the bar
        for bx in (155, 412, 568, 825):
            bc.ell(bx, 39, 9, 9, (12, 112, 78, 255))
        self.level_bar = with_shadow(bc.out(), blur=14, off=(0, 10), alpha=0.25, pad=18)

        # 4 equal-sized faith medallions on the exact same horizontal line
        med_specs = [
            ('crescent', 'ইসলাম', C_GREEN, 165),
            ('lotus', 'হিন্দু', (224, 132, 42), 415),
            ('cross', 'খ্রিষ্টান', C_BLUE, 665),
            ('dharma', 'বৌদ্ধ', C_TEAL, 915),
        ]
        self.meds = []
        for idx, (knd, lbl, col, mx) in enumerate(med_specs):
            self.meds.append((make_faith_medallion(knd, lbl, col, 210), mx, 1265, 1.15 + idx * 0.30))

        self.badge = art10.make_plaque_c('সবার অধিকার সমান', C_BLUE, pw=450, ph=96)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(33)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 410), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 630, 820 - 630)

        # Impartial State Crest rises majestically at upper center
        qs = ease_back((tl + 0.05) / 0.8, 1.25)
        if qs > 0.02:
            ss = rs(self.state_seal, qs)
            blit(fr, fade(ss, clamp(qs * 1.4)), 540 - ss.width // 2, 820 - ss.height // 2 + 5 * math.sin(tl * 1.6), sub=True)

        # Perfectly horizontal golden level bar appears below State Crest
        ql = ease_out((tl - 0.75) / 0.75)
        if ql > 0.02:
            blit(fr, fade(self.level_bar, clamp(ql * 1.4)), 540 - self.level_bar.width // 2, int(1080 + (1 - ql) * 40))

        # Subtle vertical equal golden links from the level bar to all 4 medallions
        if tl > 1.2:
            la = clamp((tl - 1.2) / 0.5)
            d = ImageDraw.Draw(fr)
            for _, mx, my, t0 in self.meds:
                ma = clamp((tl - t0) / 0.4) * la
                if ma > 0.05:
                    d.line([(mx, 1135), (mx, 1185)], fill=(228, 166, 44, int(210 * ma)), width=6)

        # All 4 faith medallions pop in at the EXACT SAME HEIGHT & SIZE
        for img, mx, my, t0 in self.meds:
            qm = ease_back((tl - t0) / 0.65, 1.35)
            if qm > 0.02:
                sp = rs(img, qm)
                bob = 4 * math.sin(tl * 1.8) if qm > 0.95 else 0
                blit(fr, fade(sp, clamp(qm * 1.4)), mx - sp.width // 2, my - sp.height // 2 + bob, sub=True)

        # Radiant equality ring when all 4 symbols sit level below the State
        tt = tl - 2.65
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 490, ease_out(tt / 1.3)), (255, 228, 134), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 820 - rsp.height // 2)

        # "সবার অধিকার সমান" dignified badge below the 4 equal medallions (safely above bottom 22% zone)
        qb = ease_back((tl - 2.9) / 0.7, 1.35)
        if qb > 0.02:
            sp = rs(self.badge, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 1485 - sp.height // 2, sub=True)

        if tl > 2.8:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.30
                x = 540 + r * math.cos(a); y = 860 + 0.65 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 980)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.589) — Place of worship & political stage kept separate
# =====================================================================
class S4_WorshipAndPoliticsSeparate(Scene):
    text = 'ধর্ম নিয়ে রাজনীতি নয়'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (246, 248, 252, 255)), (0.5, (238, 242, 246, 255)), (1, (222, 228, 234, 255))])
        add_glow(bg, 275, 1040, 420, (226, 250, 236), 0.75, 1.5)
        add_glow(bg, 805, 1040, 420, (220, 234, 255), 0.75, 1.5)
        self.bg = bg.convert('RGB')

        self.left_panel = make_sanctuary_panel(440, 640)
        self.right_panel = make_political_stage_panel(440, 640)

        # Center constitutional boundary shield pill ("পৃথক সীমা")
        self.div_badge = art10.make_plaque_c('ধর্ম ও রাজনীতি পৃথক', C_RED, pw=460, ph=96)
        self.div_glow = glow(140, 760, 70, 380, 66, (255, 210, 96), 0.85, 1.5, ry=350)
        self.shield = self._make_divider_shield(118)
        self.glint = [art9.make_glint(13, col) for col in (C_GOLD, C_RED, C_GREEN)]

    def _make_divider_shield(self, sz=118):
        c = C(sz, sz, 2)
        cx, cy = sz / 2, sz / 2
        c.ell(cx, cy, sz * 0.44, sz * 0.44, GOLD)
        c.ell(cx, cy, sz * 0.37, sz * 0.37, C_RED + (255,))
        # Crisp white separation bars (||) inside constitutional boundary emblem
        c.rrect(cx - 15, cy - 22, cx - 5, cy + 22, 4, (255, 255, 255, 255))
        c.rrect(cx + 5, cy - 22, cx + 15, cy + 22, 4, (255, 255, 255, 255))
        return with_shadow(c.out(), blur=12, off=(0, 8), alpha=0.30, pad=16)

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')

        # Left sanctuary panel glides in from left; Right political stage glides in from right
        # Subtle separation widens further when the constitutional divider activates at t=1.8s!
        ql = ease_out((tl + 0.05) / 0.85)
        qr = ease_out((tl - 0.35) / 0.85)
        qsep = ease_io((tl - 1.8) / 0.9)
        extra_gap = qsep * 16

        if ql > 0.02:
            lx = int(265 - extra_gap - (1 - ql) * 140)
            blit(fr, fade(self.left_panel, clamp(ql * 1.4)), lx - self.left_panel.width // 2, 1110 - self.left_panel.height // 2)
        if qr > 0.02:
            rx = int(815 + extra_gap + (1 - qr) * 140)
            blit(fr, fade(self.right_panel, clamp(qr * 1.4)), rx - self.right_panel.width // 2, 1110 - self.right_panel.height // 2)

        # Illuminated vertical constitutional divider line draws cleanly down center x=540
        qd = ease_io((tl - 1.65) / 0.85)
        if qd > 0.02:
            blit(fr, fade(self.div_glow, qd * (0.8 + 0.2 * math.sin(tl * 3.0))), 540 - 70, 1110 - 380)
            y0, y1 = 755, int(lerp(755, 1465, qd))
            d = ImageDraw.Draw(fr)
            d.line([(540, y0), (540, y1)], fill=(228, 166, 36, 255), width=10)
            d.line([(540, y0), (540, y1)], fill=(255, 246, 214, 255), width=4)

        # Center separation emblem pops cleanly on the vertical divider
        qsh = ease_back((tl - 2.35) / 0.65, 1.45)
        if qsh > 0.02:
            sp = rs(self.shield, qsh)
            blit(fr, fade(sp, clamp(qsh * 1.4)), 540 - sp.width // 2, 1110 - sp.height // 2, sub=True)

        # Clear constitutional rule badge centered neatly above the split panels
        qb = ease_back((tl - 2.65) / 0.7, 1.35)
        if qb > 0.02:
            sp = rs(self.div_badge, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 685 - sp.height // 2, sub=True)

        # Subtle rising sparkles along the golden constitutional boundary
        if tl > 2.5:
            sa = clamp((tl - 2.5) / 0.5)
            for k in range(5):
                s = (tl * 0.42 + k / 5.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 540 + 18 * math.sin(s * 9 + k) - g.width // 2, 1430 - 630 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1080)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.592) — People of different faiths with equal dignity
# =====================================================================
class S5_NoDiscriminationDignity(Scene):
    text = 'বৈষম্য নয়'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 250, 254, 255)), (0.50, (240, 248, 242, 255)), (1, (224, 236, 228, 255))])
        # Soft sunlit protective civic arch behind all citizens
        c = C(W, 1340, 2)
        c.ell(540, 1120, 470, 470, (255, 250, 232, 155), outline=GOLD, width=5)
        c.ell(540, 1120, 420, 420, (255, 255, 255, 120), outline=C_GREEN + (90,), width=3)
        bg.alpha_composite(c.out())
        add_glow(bg, 540, 960, 680, (255, 242, 198), 0.88, 1.5)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 216, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        self.bg = bg.convert('RGB')

        # Level emerald-and-gold dignity plinth (exact same height for everyone!)
        pc = C(980, 90, 2)
        pc.rrect(16, 16, 964, 62, 12, (246, 244, 234, 255), outline=GOLD, width=4)
        pc.rect(24, 24, 956, 32, (255, 255, 255, 255))
        pc.rect(24, 42, 956, 50, C_GREEN + (255,))
        self.platform = with_shadow(pc.out(), blur=14, off=(0, 10), alpha=0.28, pad=20)

        # 6 diverse citizens of different faiths standing proudly together without fear
        specs = [
            (150, dict(kind='sari', skin=art.SKINS[0], top=(214, 66, 96), bottom=(26, 138, 106), hs='bun', accent=(250, 210, 90))),
            (306, dict(kind='panjabi', skin=art.SKINS[2], hair=(195, 195, 195), top=(242, 236, 220), bottom=(236, 234, 226))),
            (462, dict(kind='kameez', skin=art.SKINS[1], top=(236, 146, 52), bottom=(242, 234, 218), hs='long', accent=(224, 64, 86))),
            (618, dict(kind='shirt', skin=art.SKINS[3], hair=(26, 24, 22), top=(46, 118, 214), bottom=(44, 54, 72))),
            (774, dict(kind='uniform_girl', skin=art.SKINS[0], top=(255, 255, 255), bottom=(24, 112, 86), hs='braid')),
            (930, dict(kind='suit', skin=art.SKINS[2], hair=(28, 24, 22), top=(52, 68, 96), bottom=(40, 50, 72), accent=C_GOLD)),
        ]
        self.people = []
        self.halos = []
        halo_cols = (C_GREEN, C_GOLD, C_BLUE, C_TEAL, C_GOLD, C_GREEN)
        for k, (x, sp) in enumerate(specs):
            p = art.make_person(430, **sp)
            self.people.append((p['img'], x, 1465, 0.35 + k * 0.24))
            self.halos.append((glow(240, 240, 120, 120, 110, halo_cols[k], 0.56, 1.7), x, 1120))

        self.badge = art10.make_plaque_c('নিরাপদ ও সমান অধিকার', C_GREEN, pw=510, ph=98)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(54)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 400), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 630, 880 - 630)

        qp = ease_out((tl + 0.1) / 0.75)
        blit(fr, fade(self.platform, clamp(qp * 1.4)), 540 - self.platform.width // 2, 1435 + (1 - qp) * 40)

        ha = clamp((tl - 2.1) / 0.8)
        if ha > 0:
            for h_im, x, hy in self.halos:
                blit(fr, h_im if ha >= 0.99 else fade(h_im, ha), x - 120, hy - 120)

        for k, (img, x, yb, t0) in enumerate(self.people):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + k) if a > 0.9 else 0
                blit(fr, fade(img, clamp(a * 1.3)), x - img.width // 2, yb - img.height + (1 - a) * 100 + bob)

        tt = tl - 2.55
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 490, ease_out(tt / 1.25)), (255, 228, 134), (1 - tt / 1.25) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 950 - rsp.height // 2)

        qb = ease_back((tl - 2.4) / 0.7, 1.35)
        if qb > 0.02:
            sp = rs(self.badge, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 745 - sp.height // 2 + 5 * math.sin(tl * 1.8), sub=True)

        if tl > 2.6:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.30
                x = 540 + r * math.cos(a); y = 940 + 0.65 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 960)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.603) — Constitution book on FOUR word-pillars (Ep15 teaser)
# =====================================================================
class S6_FourPillarsClosing(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৩'
    G = 1800
    XS = [165, 415, 665, 915]
    YP = [1310, 1465, 1310, 1465]

    def __init__(self):
        super().__init__()
        G = self.G
        bg = vgrad(W, H, [(0, (176, 214, 238, 255)), (0.45, (226, 241, 249, 255)),
                          (0.75, (255, 243, 222, 255)), (1, (255, 243, 222, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([-260, 1180, 580, 2020], outline=GREEN + (26,), width=64)
        d.ellipse([700, 360, 1240, 900], outline=C_GOLD + (26,), width=46)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(3)))
        add_glow(bg, 540, 820, 700, (255, 244, 214), 0.86, 1.6)
        blit(bg, vgrad(W, H - G, [(0, (228, 228, 218, 255)), (1, (196, 198, 188, 255))]), 0, G)
        for x in self.XS:
            add_glow(bg, x, G + 6, 140, (30, 40, 40), 0.3, 1.4, ry=16)
        self.bg = bg.convert('RGB')

        # 4 slender classical pillars spaced cleanly across the full width
        self.pil = tone(art9.make_pillar(180, 740, 1), 0.98, 0.9, 1.02, 0.9)
        sc_ = C(980, 90, 2)
        sc_.rrect(20, 18, 960, 62, 6, (244, 240, 230, 255)); sc_.rect(20, 18, 960, 24, (255, 255, 255, 255))
        sc_.rect(20, 56, 960, 62, (200, 194, 180, 255)); sc_.rect(20, 38, 960, 41, GOLD)
        self.slab = with_shadow(sc_.out(), blur=12, off=(0, 10), alpha=0.28, pad=30)

        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.68), int(bk.height * 0.68)), RES.LANCZOS)
        self.bpos = (540 - (60 + 230) * 0.68, 1016 - (60 + 620) * 0.68)

        # 4 staggered constitutional word pillars — zero overlap!
        pillar_words = [
            ('সম্প্রীতি', C_GREEN),
            ('সমমর্যাদা', C_BLUE),
            ('নিরপেক্ষতা', C_GOLD),
            ('সমঅধিকার', C_RED),
        ]
        self.pq = [art10.make_plaque_c(word, col, 244, 104) for word, col in pillar_words]
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for _, col in pillar_words]
        rnd = random.Random(14)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(230, 340), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(20)]

    def render(self, tl):
        tn = self.tn(tl); G = self.G
        fr = self.bg.convert('RGBA')
        ga = clamp((tl - 3.0) / 1.0)
        if ga > 0:
            blit(fr, fade(self.gl, ga * (0.88 + 0.12 * math.sin(tl * 1.8))), 540 - 460, 800 - 460)
            blit(fr, fade(self.rays, ga), 540 - 650, 800 - 650)

        for i, x in enumerate(self.XS):
            p = ease_out((tl - 0.15 - 0.18 * i) / 1.35)
            if p > 0.01:
                ys = int(30 + 740 * (1 - p))
                blit(fr, self.pil.crop((0, ys, self.pil.width, self.pil.height)), x - self.pil.width // 2, G - 770 + ys)
            ps = ease_back((tl - 1.65 - 0.24 * i) / 0.55, 1.5)
            if ps > 0.02:
                sp = rs(self.pq[i], ps)
                blit(fr, sp, x - sp.width // 2, self.YP[i] - sp.height // 2)

        sa = clamp((tl - 2.3) / 0.2)
        if sa > 0:
            blit(fr, fade(self.slab, sa), 20, 968 + lerp(-340, 0, ease_back((tl - 2.3) / 0.7, 1.2)))
        ba = clamp((tl - 3.1) / 0.3)
        if ba > 0:
            blit(fr, fade(self.bsp, ba), self.bpos[0], self.bpos[1] + lerp(-460, 0, ease_out((tl - 3.1) / 0.8)))

        tt = tl - 3.9
        if 0 <= tt < 1.1:
            rsp = art.ring_sprite(lerp(30, 520, ease_out(tt / 1.1)), (255, 230, 150), (1 - tt / 1.1) * 0.8, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 1016 - rsp.height // 2)

        if tl > 3.9:
            for k, (ph, r, si, tw) in enumerate(self.sp):
                a = ph + tl * 0.3
                x = 540 + r * math.cos(a); y = 800 + 0.8 * r * math.sin(a)
                g = self.cg[k % 4] if k % 3 == 0 else self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article12Book,
    S2_PeacefulCoexistence,
    S3_StateAndAllFaiths,
    S4_WorshipAndPoliticsSeparate,
    S5_NoDiscriminationDignity,
    S6_FourPillarsClosing,
]
