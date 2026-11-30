"""Constitution Episode 12 — Article 10 (সমাজতন্ত্র)
6 scenes strictly frame-synced to input.srt (0-9.6, 10-19.6, 20-29.6, 30-39.6, 40-49.6, 50-59.6).
Bangla-only on-screen text, zero English, series continuity with Episodes 10 & 11."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10, vc_edu as edu
from vc_props import grad_rrect, GOLD, emblem
from vc_scene import *

C_GREEN = (0, 150, 100)
C_RED = (228, 58, 70)
C_BLUE = (52, 122, 222)
C_GOLD = (228, 162, 36)
C_DEEP = (6, 84, 58)


# =====================================================================
# Custom Episode 12 Props (all built once in __init__)
# =====================================================================
def make_art10_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১০ (glowing) -> সমাজতন্ত্র."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 10 pill (crimson-red & gold accent — Principle 2 signature)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 152, 260, w / 2 + 168, 352, 44, [(0, (236, 70, 82, 255)), (1, (168, 30, 44, 255))])
    c.rrect(w / 2 - 146, 266, w / 2 + 162, 346, 38, None, outline=GOLD, width=2.5)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১০', 54, (255, 255, 255, 255), anchor='ms')
    out['art10'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'সমাজতন্ত্র', 58, (28, 48, 42, 255), anchor='ms')
    for i, col in enumerate((C_GREEN, C_RED, C_GOLD)):
        c.ell(w / 2 + 8 + (i - 1) * 58, 496, 14, 14, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1) * 58, 496) for i in range(3)]
    return out


def make_market_stall(w=420, h=350):
    """Bright clean Bangladeshi local market stall (বাজার) with striped canopy & golden baskets."""
    c = C(w, h, 2)
    # Wooden support posts
    wood = (162, 108, 62, 255); wood_d = (122, 78, 42, 255)
    c.rrect(34, 118, 54, h - 18, 4, wood)
    c.rrect(w - 54, 118, w - 34, h - 18, 4, wood)
    # Back counter & shade
    c.rrect(46, 210, w - 46, h - 18, 10, (236, 218, 186, 255), outline=wood_d, width=3)
    c.rect(46, 210, w - 46, 232, (194, 138, 86, 255))
    # Woven produce baskets on counter (golden grain, green vegetables, red fruit)
    baskets = [(115, (242, 198, 72)), (210, (52, 168, 96)), (305, (232, 74, 70))]
    for bx, pcol in baskets:
        # Produce mound
        c.ell(bx, 194, 38, 24, pcol + (255,))
        c.ell(bx - 12, 188, 14, 11, mul(pcol, 1.15) + (255,))
        c.ell(bx + 14, 190, 13, 10, mul(pcol, 0.90) + (255,))
        # Basket bowl
        c.poly([(bx - 42, 196), (bx + 42, 196), (bx + 32, 224), (bx - 32, 224)], (196, 146, 86, 255))
        c.line([(bx - 40, 206), (bx + 40, 206)], (152, 106, 56, 255), 3)
    # Striped red-and-cream canopy awning
    n_stripes = 7
    sw = (w - 24) / n_stripes
    for i in range(n_stripes):
        x0 = 12 + i * sw; x1 = x0 + sw + 1
        col = (224, 62, 72, 255) if i % 2 == 0 else (252, 246, 232, 255)
        c.poly([(x0 + (14 if i == 0 else 0), 54), (x1 - (14 if i == n_stripes - 1 else 0), 54), (x1, 122), (x0, 122)], col)
        c.ell((x0 + x1) / 2, 122, sw / 2, 16, col)
    # Top sign board ("বাজার")
    c.rrect(w / 2 - 82, 8, w / 2 + 82, 56, 12, (14, 128, 88, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('বাজার', 32, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(8 + (48 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.25, pad=26)


def make_factory(w=440, h=380):
    """Clean modern sunlit factory building (কারখানা) with sawtooth roof & bright windows."""
    c = C(w, h, 2)
    by = h - 18
    # Smokestacks (clean light grey with red/gold bands)
    for sx in (316, 366):
        c.poly([(sx - 16, 42), (sx + 16, 42), (sx + 22, 175), (sx - 22, 175)], (206, 214, 222, 255))
        c.rect(sx - 18, 62, sx + 18, 76, (228, 66, 76, 255))
        c.rect(sx - 19, 88, sx + 19, 98, GOLD)
    # Main factory wall
    c.rrect(26, 152, w - 26, by, 10, (242, 244, 248, 255), outline=(176, 188, 202, 255), width=3)
    # Iconic sawtooth industrial roof
    for k in range(3):
        rx = 26 + k * 129
        c.poly([(rx, 156), (rx, 100), (rx + 129, 156)], (52, 106, 156, 255))
        c.poly([(rx + 8, 152), (rx + 8, 114), (rx + 106, 152)], (86, 146, 198, 255))
    # Warm base band
    c.rect(28, by - 36, w - 28, by, (64, 96, 132, 255))
    # Bright sunlit factory windows
    for row_y in (180, 252):
        for wx in (54, 132, 210, 294):
            c.rrect(wx, row_y, wx + 58, row_y + 52, 6, (158, 214, 248, 255), outline=(72, 108, 144, 255), width=2.5)
            c.line([(wx + 29, row_y), (wx + 29, row_y + 52)], (255, 255, 255, 210), 2)
            c.line([(wx, row_y + 26), (wx + 58, row_y + 26)], (255, 255, 255, 210), 2)
    # Signboard ("কারখানা")
    c.rrect(w / 2 - 96, 140, w / 2 + 96, 188, 12, (36, 94, 166, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('কারখানা', 30, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(140 + (48 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.25, pad=26)


def make_paddy_sheaf(h=170):
    """Golden harvest paddy sheaf held by the farmer."""
    w = int(h * 0.72); c = C(w, h, 2); cx = w / 2
    for ang in (-26, -16, -7, 0, 8, 17, 26):
        rad = math.radians(ang)
        x0 = cx - math.sin(rad) * 14; y0 = h - 16
        x1 = cx + math.sin(rad) * (h * 0.62); y1 = h * 0.14 + abs(ang) * 0.6
        c.line([(x0, y0), (x1, y1)], (218, 164, 46, 255), 5)
        for s in (0.68, 0.80, 0.92):
            gx = lerp(x0, x1, s); gy = lerp(y0, y1, s)
            c.ell(gx, gy, 7, 12, (246, 204, 72, 255))
    c.rrect(cx - 24, h * 0.62, cx + 24, h * 0.72, 6, (186, 52, 54, 255))
    return c.out()


def make_safety_helmet(w=108):
    """Yellow industrial worker safety helmet sprite."""
    h = int(w * 0.62); c = C(w, h, 2); cx = w / 2
    c.ell(cx, h * 0.66, w * 0.38, h * 0.50, (246, 194, 38, 255), outline=(196, 142, 18, 255), width=3)
    c.rect(cx - w * 0.44, h * 0.62, cx + w * 0.44, h * 0.86, (0, 0, 0, 0))
    c.rrect(cx - w * 0.45, h * 0.56, cx + w * 0.45, h * 0.74, 8, (230, 172, 24, 255))
    c.rrect(cx - w * 0.10, h * 0.16, cx + w * 0.10, h * 0.58, 6, (255, 224, 96, 255))
    return c.out()


def make_handshake_emblem(size=290):
    """Warm golden partnership / united hands medallion (symbol of mutual respect & no exploitation)."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2; r = s * 0.42
    # Golden luminous circle
    c.ell(cx, cy, r, r, (242, 194, 74, 255))
    c.ell(cx, cy, r * 0.88, r * 0.88, (14, 132, 92, 255), outline=(255, 244, 200, 255), width=5)
    # Stylized interlocked arms & handshake in center
    skin1 = (206, 152, 114, 255); skin2 = (176, 122, 88, 255)
    # Left sleeve (worker blue) & right sleeve (employer crisp white/navy)
    c.poly([(cx - r * 0.72, cy - r * 0.16), (cx - r * 0.28, cy - r * 0.14),
            (cx - r * 0.34, cy + r * 0.24), (cx - r * 0.72, cy + r * 0.22)], (52, 122, 222, 255))
    c.poly([(cx + r * 0.72, cy - r * 0.16), (cx + r * 0.28, cy - r * 0.14),
            (cx + r * 0.34, cy + r * 0.24), (cx + r * 0.72, cy + r * 0.22)], (44, 58, 86, 255))
    # Joined palms + clasped fingers
    c.rrect(cx - r * 0.34, cy - r * 0.16, cx + r * 0.22, cy + r * 0.22, 18, skin1)
    c.rrect(cx - r * 0.18, cy - r * 0.20, cx + r * 0.34, cy + r * 0.18, 18, skin2)
    for k in range(4):
        fx = cx - r * 0.16 + k * r * 0.105
        c.rrect(fx, cy + r * 0.04, fx + r * 0.085, cy + r * 0.28, 7, skin1, outline=(126, 84, 58, 255), width=2)
    # Star of fairness above handshake
    c.poly(star_pts(cx, cy - r * 0.46, r * 0.17, n=5, inner=0.45), (255, 232, 126, 255))
    return with_shadow(c.out(), blur=20, off=(0, 14), alpha=0.35, pad=36, color=(8, 42, 30))


def make_scale_stand(w=420, h=660):
    """Gleaming golden & marble central pedestal and vertical pillar of the Balance Scale."""
    c = C(w, h, 2); cx = w / 2; by = h - 20
    # Stepped marble & gold pedestal base
    c.rrect(cx - 175, by - 36, cx + 175, by, 10, (238, 234, 222, 255), outline=(186, 178, 162, 255), width=3)
    c.rrect(cx - 132, by - 72, cx + 132, by - 32, 10, (246, 242, 232, 255), outline=GOLD, width=3)
    c.poly([(cx - 88, by - 70), (cx + 88, by - 70), (cx + 42, by - 134), (cx - 42, by - 134)], (218, 168, 62, 255))
    # Fluted golden central column
    for s in range(6):
        f = 1.12 - 0.28 * s / 5
        c.rect(cx - 18 + s * 6, 86, cx - 12 + s * 6 + 0.6, by - 130, mul((228, 178, 68, 255), f))
    # Decorative collars & ornate finial top
    for yy in (140, 320, by - 136):
        c.rrect(cx - 32, yy - 10, cx + 32, yy + 10, 8, (244, 202, 92, 255), outline=(176, 126, 36, 255), width=2)
    c.ell(cx, 72, 28, 28, (246, 206, 98, 255), outline=(176, 126, 36, 255), width=3)
    c.poly(star_pts(cx, 38, 24), GOLD)
    return with_shadow(c.out(), blur=18, off=(0, 14), alpha=0.28, pad=30)


def make_scale_pan(label, col, w=310, h=350):
    """Hanging golden balance pan carrying a luminous Bangla word medallion (ন্যায় / সমতা)."""
    c = C(w, h, 2); cx = w / 2
    # Golden suspension chains from top hook (cx, 12) down to pan rim (y=236)
    c.ell(cx, 14, 11, 11, GOLD)
    c.line([(cx, 18), (cx - 116, 238)], (206, 158, 52, 255), 5)
    c.line([(cx, 18), (cx + 116, 238)], (206, 158, 52, 255), 5)
    c.line([(cx, 18), (cx, 238)], (228, 182, 72, 210), 3)
    # Golden saucer pan
    c.poly([(cx - 134, 236), (cx + 134, 236), (cx + 98, 286), (cx - 98, 286)], (232, 184, 68, 255))
    c.rrect(cx - 140, 228, cx + 140, 246, 9, (252, 216, 114, 255), outline=(176, 128, 38, 255), width=2.5)
    c.poly([(cx - 94, 282), (cx + 94, 282), (cx, 304)], (188, 138, 42, 255))
    # Luminous glowing medallion resting in the pan
    c.ell(cx, 174, 78, 78, mul(col, 0.85) + (255,))
    c.ell(cx, 170, 72, 72, mul(col, 1.12) + (255,))
    c.ell(cx, 174, 72, 72, None, outline=GOLD, width=4)
    im = c.out()
    ts = text_sprite(label, 52, (255, 255, 255), shadow=(0, 0, 0, 110))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(172 - ts.height / 2)))
    return with_shadow(im, blur=14, off=(0, 12), alpha=0.28, pad=24)


def make_policy_spread(w=800, h=520):
    """Open economic policy book for Scene 5: left page সমাজতন্ত্র, right page অর্থনৈতিক নীতি."""
    c = C(w, h, 2)
    PG = (251, 247, 238, 255)
    c.rrect(0, 0, w, h, 16, (14, 96, 70, 255))
    c.rrect(14, 14, w - 14, h - 14, 10, PG)
    for i in range(14):
        col = mixc((251, 247, 238), (206, 196, 176), i / 13) + (255,)
        c.rect(w / 2 - 28 + i * 2, 14, w / 2 - 28 + i * 2 + 2.2, h - 14, col)
        c.rect(w / 2 + 28 - i * 2 - 2.2, 14, w / 2 + 28 - i * 2, h - 14, col)
    # Left page: সমাজতন্ত্র
    c.text((w / 4 + 4, 96), 'সমাজতন্ত্র', 54, (8, 86, 60, 255), anchor='ms')
    c.rect(58, 118, w / 2 - 44, 122, GOLD)
    for i, (col, lbl) in enumerate(((C_GREEN, 'শোষণমুক্ত'), (C_RED, 'ন্যায়'), (C_GOLD, 'সমতা'))):
        y = 194 + i * 94
        c.ell(78, y, 17, 17, col + (255,))
        c.text((112, y + 14), lbl, 38, (36, 52, 46, 255), anchor='ls')
    # Right page: অর্থনৈতিক নীতি
    c.text((w * 0.75 - 4, 96), 'অর্থনৈতিক নীতি', 42, (168, 34, 48, 255), anchor='ms')
    c.rect(w / 2 + 44, 118, w - 58, 122, GOLD)
    for i in range(7):
        y = 160 + i * 48
        c.rrect(w / 2 + 52, y, w / 2 + 52 + (w / 2 - 110) * (1.0 if i % 3 else 0.72), y + 12, 6, (160, 172, 168, 255))
    return c.out()


# =====================================================================
# Scene 1 (0:00–0:09.6) — Constitution open to Part II, Article 10 glowing
# =====================================================================
class S1_Article10Book(Scene):
    text = 'অনুচ্ছেদ ১০'
    BW, BH, CY = 460, 620, 1010

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (252, 250, 244, 255)), (0.5, (242, 245, 244, 255)), (1, (224, 234, 232, 255))])
        add_glow(bg, 540, 1000, 740, (255, 242, 210), 0.92, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art10_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 232, 164), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (255, 196, 130), 0.78, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_GREEN, C_RED, C_GOLD)]
        rnd = random.Random(10)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(290, 430), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(22)]

    def render(self, tl):
        tn = self.tn(tl); BW, BH, CY = self.BW, self.BH, self.CY
        fr = self.bg.convert('RGBA')
        q = ease_out((tl + 0.2) / 1.2)
        oe = ease_io((tl - 1.3) / 1.9)
        th = oe * math.pi
        hx = lerp(310, 540, oe)
        cy = CY + (1 - q) * 120 + 6 * math.sin(tl * 1.3) * clamp(q)
        ga = clamp(0.38 + 0.62 * oe) * clamp(q)

        blit(fr, fade(self.shadow, clamp(q)), 540 - 500, CY + BH / 2 - 14)
        blit(fr, fade(self.gl, ga * (0.9 + 0.1 * math.sin(tl * 1.7))), 540 - 460, cy - 460)
        blit(fr, fade(self.rays, ga), 540 - 650, cy - 650)
        blit(fr, self.page if q >= 0.999 else fade(self.page, q), hx, cy - BH / 2)

        for key, t0 in (('head', 3.4), ('art10', 4.1), ('sub', 4.9)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art10':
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

        if tl > 5.6:
            bx0, by0 = hx, cy - BH / 2
            for i, (dx, dy) in enumerate(self.txt['dot_xy']):
                s = ((tl - 5.6 + i * 0.55) % 2.4) / 2.4
                g = fade(self.cg[i], (1 - s) * clamp((tl - 5.6) / 0.5))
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
# Scene 2 (0:10–0:19.6) — Economic scenes: market, factory, farmer & worker
# =====================================================================
class S2_EconomicHarmony(Scene):
    text = 'ন্যায় আর সমতা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (132, 198, 244, 255)), (0.38, (198, 228, 248, 255)),
                          (0.62, (254, 244, 220, 255)), (1, (226, 238, 214, 255))])
        bg.alpha_composite(art.cloud_layer(seed=28).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 620, (255, 242, 196), 0.72, 1.6)
        # Midground horizon at y=1135 so market & factory sit grounded cleanly behind foreground people
        blit(bg, vgrad(W, 785, [(0, (166, 206, 142, 255)), (0.30, (206, 222, 178, 255)), (1, (226, 224, 212, 255))]), 0, 1135)
        # Subtle golden crops rows on left midground field
        c = C(W, 240, 2)
        for rx in range(20, 480, 26):
            c.line([(rx, 150), (rx - 6, 98)], (224, 184, 68, 170), 4)
        bg.alpha_composite(c.out(), (0, 1035))
        self.bg = bg.convert('RGB')

        self.market = make_market_stall(420, 350)
        self.factory = make_factory(440, 380)
        self.gear = edu.make_gear(110, teeth=10, color=(234, 178, 52), angle_deg=0)
        self.puff = soft_dot(34, (255, 255, 255), 0.65)

        # Farmer (left foreground): lungi + warm shirt + golden paddy sheaf
        fp = art.make_person(430, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(238, 232, 214), bottom=(26, 126, 86))
        self.farmer = fp['img']
        self.paddy = make_paddy_sheaf(175)

        # Worker (right foreground): clean blue work shirt + trousers + yellow safety helmet
        wp = art.make_person(430, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                             top=(46, 114, 198), bottom=(44, 52, 70))
        self.worker = wp['img'].copy()
        helm = make_safety_helmet(104)
        self.worker.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 0.98))))

        self.lbl_farmer = art10.make_plaque_c('কৃষক', C_GREEN, pw=210, ph=78)
        self.lbl_worker = art10.make_plaque_c('শ্রমিক', C_BLUE, pw=210, ph=78)
        self.glint = [art9.make_glint(14, col) for col in (C_GREEN, C_GOLD, C_BLUE)]
        self.rays = rays_sprite(1100, 16, 32)

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 550, 720 - 550)

        # Market stall grounded solidly on midground horizon (left)
        qm = ease_back((tl - 0.15) / 0.75, 1.2)
        if qm > 0.02:
            sp = rs(self.market, qm * 0.94)
            blit(fr, fade(sp, clamp(qm * 1.4)), 280 - sp.width // 2, 1150 - sp.height + 24)

        # Factory grounded solidly on midground horizon (right) + drifting steam + rotating golden gear
        qf = ease_back((tl - 0.45) / 0.75, 1.2)
        if qf > 0.02:
            for k in range(3):
                s = (tl * 0.35 + k / 3.0) % 1.0
                for sx in (870, 916):
                    p = rs(self.puff, 0.55 + 0.85 * s)
                    blit(fr, fade(p, math.sin(math.pi * s) * 0.65 * clamp(qf)),
                         sx + 28 * s - p.width // 2, 810 - 110 * s - p.height // 2)
            sp = rs(self.factory, qf * 0.94)
            blit(fr, fade(sp, clamp(qf * 1.4)), 790 - sp.width // 2, 1155 - sp.height + 24)
            if qf > 0.6:
                gr = self.gear.rotate(-tl * 38, resample=RES.BICUBIC)
                blit(fr, fade(gr, clamp((qf - 0.6) / 0.4)), 630 - gr.width // 2, 860 - gr.height // 2)

        # Farmer (foreground left) with golden paddy sheaf
        q1 = ease_out((tl - 1.1) / 0.8)
        if q1 > 0.02:
            fx = int(lerp(180, 290, q1))
            fy = int(1560 - self.farmer.height + 4 * math.sin(tl * 2.0))
            blit(fr, fade(self.farmer, clamp(q1 * 1.3)), fx - self.farmer.width // 2, fy)
            blit(fr, fade(self.paddy, clamp(q1 * 1.3)), fx + 44, fy + 96)
            blit(fr, fade(self.lbl_farmer, clamp((tl - 2.0) / 0.5)), fx - self.lbl_farmer.width // 2, 1525)

        # Worker (foreground right)
        q2 = ease_out((tl - 1.4) / 0.8)
        if q2 > 0.02:
            wx = int(lerp(900, 790, q2))
            wy = int(1560 - self.worker.height + 4 * math.sin(tl * 2.0 + 1.5))
            blit(fr, fade(self.worker, clamp(q2 * 1.3)), wx - self.worker.width // 2, wy)
            blit(fr, fade(self.lbl_worker, clamp((tl - 2.2) / 0.5)), wx - self.lbl_worker.width // 2, 1525)

        # Flowing golden harmony particles linking market -> farmer -> worker -> factory
        if tl > 2.2:
            fa = clamp((tl - 2.2) / 0.6)
            for k in range(6):
                s = (tl * 0.34 + k / 6.0) % 1.0
                px, py = bez((290, 1140), (540, 880), (790, 1140), s)
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * fa)
                blit(fr, g, px - g.width // 2, py - g.height // 2, sub=True)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1020)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.6) — Worker & employer working hand in hand (equal)
# =====================================================================
class S3_HandInHandEqual(Scene):
    text = 'শোষণমুক্ত সমাজ'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 250, 248, 255)), (0.55, (232, 244, 240, 255)), (1, (216, 232, 224, 255))])
        # Soft sunlit glass studio backdrop arches
        c = C(W, 1340, 2)
        for wx in (220, 540, 860):
            c.rrect(wx - 110, 480, wx + 110, 1180, 18, (255, 255, 255, 190))
            grad_rrect(c, wx - 96, 494, wx + 96, 1166, 12, [(0, (194, 226, 248, 220)), (1, (244, 250, 255, 220))])
        bg.alpha_composite(c.out())
        # Clean sunlit floor
        blit(bg, vgrad(W, 500, [(0, (226, 222, 210, 255)), (1, (202, 198, 186, 255))]), 0, 1420)
        add_glow(bg, 540, 960, 620, (255, 244, 204), 0.85, 1.5)
        self.bg = bg.convert('RGB')

        # Worker (left, equal height = 560px)
        wp = art.make_person(560, kind='shirt', skin=art.SKINS[2], hair=(26, 24, 22),
                             top=(46, 116, 202), bottom=(44, 54, 72), arm='R')
        self.worker = wp['img'].copy()
        helm = make_safety_helmet(134)
        self.worker.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 0.98))))

        # Employer / Entrepreneur (right, exact SAME height = 560px — no hierarchy!)
        ep = art.make_person(560, kind='suit', skin=art.SKINS[0], hair=(32, 28, 26),
                             top=(44, 60, 88), bottom=(36, 46, 68), accent=C_GREEN, arm='L')
        self.employer = ep['img']

        self.handshake = make_handshake_emblem(310)
        self.gl = glow(540, 540, 270, 270, 250, (255, 230, 140), 0.78, 1.5)
        self.rays = rays_sprite(1200, 18, 38)
        self.lbl_l = art10.make_plaque_c('শ্রমিক', C_BLUE, pw=230, ph=84)
        self.lbl_r = art10.make_plaque_c('উদ্যোক্তা', C_DEEP, pw=250, ph=84)
        self.lbl_mid = art10.make_plaque_c('সম্মান ও অংশীদারিত্ব', C_GREEN, pw=460, ph=92)
        self.glint = [art9.make_glint(r, (246, 200, 84)) for r in (9, 13, 17)]
        rnd = random.Random(33)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(190, 310), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(14)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 600, 920 - 600)

        # Worker (left) and Employer (right) walk smoothly toward each other at equal height
        qm = ease_out((tl - 0.15) / 1.1)
        wx = int(lerp(120, 260, qm))
        ex = int(lerp(960, 820, qm))
        yb = 1485
        bob = 4 * math.sin(tl * 2.0)
        blit(fr, fade(self.worker, clamp((tl + 0.15) / 0.5)), wx - self.worker.width // 2, yb - self.worker.height + bob)
        blit(fr, fade(self.employer, clamp((tl + 0.15) / 0.5)), ex - self.employer.width // 2, yb - self.employer.height - bob)

        # Labels cleanly under each equal partner
        ql = clamp((tl - 1.2) / 0.5)
        if ql > 0:
            blit(fr, fade(self.lbl_l, ql), wx - self.lbl_l.width // 2, 1445)
            blit(fr, fade(self.lbl_r, ql), ex - self.lbl_r.width // 2, 1445)

        # Luminous golden handshake partnership medallion pops in cleanly between them
        qh = ease_back((tl - 1.5) / 0.75, 1.45)
        if qh > 0.02:
            cy = int(835 + 7 * math.sin(tl * 1.9))
            blit(fr, fade(self.gl, clamp(qh) * (0.85 + 0.15 * math.sin(tl * 2.4))), 540 - 270, cy - 270)
            hs = rs(self.handshake, qh)
            blit(fr, fade(hs, clamp(qh * 1.4)), 540 - hs.width // 2, cy - hs.height // 2, sub=True)

        # Expanding golden solidarity ring when handshake locks
        tt = tl - 2.2
        if 0 <= tt < 1.2:
            rsp = art.ring_sprite(lerp(40, 440, ease_out(tt / 1.2)), (255, 224, 130), (1 - tt / 1.2) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 835 - rsp.height // 2)

        # Harmony ribbon cleanly centered above the handshake medallion
        qb = ease_back((tl - 2.8) / 0.65, 1.3)
        if qb > 0.02:
            sp = rs(self.lbl_mid, qb)
            blit(fr, fade(sp, clamp(qb * 1.3)), 540 - sp.width // 2, 585 - sp.height // 2, sub=True)

        if tl > 2.2:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.35
                x = 540 + r * math.cos(a); y = 855 + 0.75 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 960)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.6) — Animated Balance Scale: ন্যায় & সমতা level
# =====================================================================
class S4_BalanceScale(Scene):
    text = 'শোষণ থাকবে না'
    PIVOT = (540, 815)
    HALF_ARM = 278

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (246, 250, 254, 255)), (0.48, (234, 242, 248, 255)),
                          (0.78, (250, 242, 224, 255)), (1, (228, 224, 212, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([110, 490, 970, 1350], outline=GOLD[:3] + (32,), width=20)
        d.ellipse([200, 580, 880, 1260], outline=C_GREEN + (22,), width=12)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        blit(bg, vgrad(W, 470, [(0, (230, 226, 214, 255)), (1, (198, 194, 182, 255))]), 0, 1450)
        add_glow(bg, 540, 880, 680, (255, 244, 206), 0.85, 1.5)
        self.bg = bg.convert('RGB')

        self.stand = make_scale_stand(420, 680)
        self.pan_l = make_scale_pan('ন্যায়', C_GREEN, 310, 350)
        self.pan_r = make_scale_pan('সমতা', C_RED, 310, 350)
        self.rays = rays_sprite(1280, 20, 44)
        self.gl = glow(700, 700, 350, 350, 330, (255, 232, 150), 0.78, 1.5)
        self.glint = [art9.make_glint(r, col) for r, col in ((12, C_GREEN), (14, C_GOLD), (12, C_RED))]

        # Pre-render the horizontal golden balance beam bar (rotated dynamically per frame)
        bw, bh = self.HALF_ARM * 2 + 80, 54
        bc = C(bw, bh, 2)
        bc.rrect(24, 15, bw - 24, bh - 15, 12, (236, 188, 72, 255), outline=(172, 122, 34, 255), width=3)
        bc.rect(34, 21, bw - 34, 26, (255, 236, 154, 255))
        for ex in (40, bw - 40):
            bc.ell(ex, bh / 2, 16, 16, (246, 206, 98, 255), outline=(172, 122, 34, 255), width=3)
        bc.ell(bw / 2, bh / 2, 22, 22, (252, 216, 110, 255), outline=(172, 122, 34, 255), width=3)
        self.beam_bar = bc.out()

    def render(self, tl):
        tn = self.tn(tl)
        px, py = self.PIVOT
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.82), px - 640, py - 640)
        blit(fr, fade(self.gl, ga * (0.85 + 0.15 * math.sin(tl * 2.0))), px - 350, py - 350)

        # Central pedestal & pillar rising cleanly
        qs = ease_out((tl + 0.15) / 0.85)
        stand_y = int(1485 - self.stand.height + (1 - qs) * 90)
        blit(fr, fade(self.stand, clamp(qs * 1.4)), px - self.stand.width // 2, stand_y)

        # Animated tilt angle: starts at -11 deg -> gently rocks -> settles dead-level at 0 deg by t=3.2s
        if tl < 0.8:
            deg = -11.0
        elif tl < 3.4:
            u = (tl - 0.8) / 2.6
            deg = -11.0 * (1 - ease_io(u)) * math.cos(u * math.pi * 1.5)
        else:
            deg = 0.8 * math.sin((tl - 3.4) * 1.6) * math.exp(-(tl - 3.4) * 0.5)

        rad = math.radians(deg)
        # Rotate beam bar around pivot
        qb = ease_out((tl - 0.2) / 0.7)
        if qb > 0.02:
            bar = self.beam_bar.rotate(-deg, resample=RES.BICUBIC, expand=True)
            blit(fr, fade(bar, clamp(qb * 1.4)), px - bar.width // 2, py - bar.height // 2, sub=True)

            # Endpoints of the arm in screen coords (pans always hang vertically down!)
            lx = px - self.HALF_ARM * math.cos(rad)
            ly = py - self.HALF_ARM * math.sin(rad)
            rx = px + self.HALF_ARM * math.cos(rad)
            ry = py + self.HALF_ARM * math.sin(rad)

            qp = ease_back((tl - 0.7) / 0.7, 1.25)
            if qp > 0.02:
                pl = rs(self.pan_l, qp); pr = rs(self.pan_r, qp)
                # Hook point is at (width/2, 24+14) inside pan sprite
                blit(fr, fade(pl, clamp(qp * 1.4)), lx - pl.width / 2, ly - 32 * qp, sub=True)
                blit(fr, fade(pr, clamp(qp * 1.4)), rx - pr.width / 2, ry - 32 * qp, sub=True)

        # Equilibrium golden burst ring once scale becomes perfectly balanced (t=3.3s)
        tt = tl - 3.3
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.25)), (255, 228, 134), (1 - tt / 1.25) * 0.88, 8)
            blit(fr, rsp, px - rsp.width // 2, py - rsp.height // 2)

        # Sparkling equilibrium glints around both pans
        if tl > 3.2:
            ea = clamp((tl - 3.2) / 0.5)
            for k in range(6):
                a = tl * 0.55 + k * math.pi / 3
                cx0 = px - self.HALF_ARM if k % 2 == 0 else px + self.HALF_ARM
                g = fade(self.glint[k % 3], ea * (0.55 + 0.45 * math.sin(tl * 3.0 + k)))
                blit(fr, g, cx0 + 110 * math.cos(a) - g.width // 2, py + 150 + 75 * math.sin(a) - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 960)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.6) — Policy-making table with open economic policy book
# =====================================================================
class S5_EconomicPolicyTable(Scene):
    text = 'অর্থনৈতিক নীতি'
    OY = 1300
    BOOK_Q = [(270, 1175), (810, 1175), (830, 1505), (250, 1505)]
    PAPER_Q = [(830, 1395), (1030, 1395), (1075, 1530), (800, 1530)]

    def __init__(self):
        super().__init__()
        oy = self.OY
        wall = vgrad(W, H, [(0, (246, 243, 237, 255)), (0.7, (228, 228, 226, 255)), (1, (206, 186, 160, 255))])
        c = C(W, 1300, 2)
        for x in range(0, W, 180):
            c.rect(x, 0, x + 3, 1300, (216, 214, 208, 255))
        for x in (250, 540, 830):
            c.rrect(x - 96, 516, x + 96, 1044, 12, (255, 255, 255, 255))
            grad_rrect(c, x - 84, 528, x + 84, 1032, 8, [(0, (186, 220, 246)), (1, (240, 248, 255))])
            c.rect(x - 3, 528, x + 3, 1032, (255, 255, 255, 255))
            c.rect(x - 84, 760, x + 84, 766, (255, 255, 255, 255))
        wall.alpha_composite(c.out())
        blit(wall, vgrad(W, H - 1740, [(0, (176, 146, 112, 255)), (1, (150, 122, 92, 255))]), 0, 1740)
        self.bg = wall.convert('RGB')

        specs = [
            (120, dict(kind='suit', skin=art.SKINS[1], hair=(26, 24, 24), top=(46, 56, 78), bottom=(40, 46, 64), accent=C_RED)),
            (320, dict(kind='sari', skin=art.SKINS[0], top=(214, 70, 100), bottom=(30, 140, 110), hs='bun', accent=(250, 210, 90))),
            (760, dict(kind='panjabi', skin=art.SKINS[2], top=(236, 228, 206), bottom=(236, 234, 226), hair=(195, 195, 195))),
            (960, dict(kind='suit', skin=art.SKINS[3], hair=(30, 26, 26), top=(64, 72, 90), bottom=(48, 54, 70), accent=C_GREEN)),
        ]
        self.people = []
        for i, (x, sp) in enumerate(specs):
            p = art.make_person(720, **sp)
            self.people.append(dict(img=p['img'], x=x, feet=1720, fx=p['feet'], ph=i * 1.7, d=0.2 + 0.15 * i))

        t = C(W, H - 1740 + 440, 2)
        P = lambda pts: [(x, y - oy) for x, y in pts]
        wt = (186, 138, 92, 255); wf = (146, 102, 64, 255)
        t.poly(P([(120, 1300), (960, 1300), (1130, 1560), (-50, 1560)]), wt)
        rnd = random.Random(12)
        for _ in range(28):
            xb = rnd.uniform(130, 950); xf = (xb - 540) * 1.25 + 540
            t.line(P([(xb, 1300), (xf, 1560)]), mul(wt, rnd.uniform(0.92, 1.06)), 2, cap=False)
        t.rect(120, 1300 - oy, 960, 1306 - oy, (214, 166, 118, 255))
        t.rect(-50, 1560 - oy, 1130, 1740 - oy, wf)
        t.rect(-50, 1560 - oy, 1130, 1566 - oy, (222, 176, 124, 255))
        t.rect(-50, 1600 - oy, 1130, 1604 - oy, GOLD)
        for yb_, (cx, w_, c_) in zip((1520, 1486, 1452), [(170, 250, 4), (176, 226, 0), (166, 204, 1)]):
            art9.draw_lying_book(t, cx, yb_ - oy, w_, 34, art9.PALB[c_], rnd)
        self.table = tone(t.out(), 1.04, 0.92)

        spread = make_policy_spread(800, 520)
        self.book, self.bx, self.by = warp_to(spread, self.BOOK_Q)
        self.fml = art9.fwd_map((240, 320), self.PAPER_Q)
        cols3 = (C_GREEN, C_RED, C_GOLD)
        self.beam = [art10.make_beam(col, 64, 420, 0.88).transpose(TR.FLIP_TOP_BOTTOM) for col in cols3]
        self.cg = [art9.make_glint(12, col) for col in cols3]

        pen = art10.make_pen(130)
        th = math.radians(38); w0, h0 = pen.size
        self.pen = pen.rotate(38, resample=RES.BICUBIC, expand=True)
        dx, dy = 2 - w0 / 2, 20 - h0 / 2
        self.pen_tip = (self.pen.width / 2 + dx * math.cos(th) + dy * math.sin(th),
                        self.pen.height / 2 - dx * math.sin(th) + dy * math.cos(th))
        self.flags = [art.Flag(190), art.Flag(190)]
        self.pole = make_pole(520)
        self.shadow = glow(700, 80, 350, 40, 330, (30, 30, 30), 0.5, 1.3, ry=22)

    def paper(self, tl):
        c = C(240, 320, 2)
        c.rrect(0, 0, 240, 320, 8, (252, 250, 244, 255))
        c.rect(0, 0, 240, 6, (226, 218, 200, 255))
        c.text((26, 66), 'নীতিমালা', 40, (8, 86, 60, 255))
        c.rect(26, 80, 150, 83, GOLD)
        nl = (tl - 2.0) / 0.55
        tip = (26, 116)
        for i in range(8):
            y = 112 + i * 24
            if nl >= i + 1:
                frac = 1.0
            elif nl > i:
                frac = nl - i
            else:
                break
            ln = 188 * frac * (0.9 if i % 3 == 2 else 1.0)
            c.rrect(26, y, 26 + ln, y + 9, 4.5, (150, 162, 160, 255))
            tip = (26 + ln, y + 5)
        return c.out(), tip

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        for k, (px, sg) in enumerate(((90, 1), (990, -1))):
            blit(fr, self.pole, px - 8.5, 520 - 12)
            f = self.flags[k].frame(tl + k * 0.5, amp=0.05, k=1.6, spd=0.8)
            if sg < 0:
                f = f.transpose(TR.FLIP_LEFT_RIGHT)
            blit(fr, f, (px + 3.5) if sg > 0 else (px - 3.5 - f.width), 520 + 4 - self.flags[k].A)

        for p in self.people:
            q = ease_out((tl - p['d']) / 0.7)
            if q <= 0:
                continue
            bob = 3.0 * math.sin(tl * 2.0 + p['ph'])
            blit(fr, p['img'] if q >= 0.999 else fade(p['img'], q), p['x'] - p['fx'][0], p['feet'] - p['fx'][1] + bob + (1 - q) * 80)

        blit(fr, self.table, 0, self.OY)
        bq = ease_back((tl - 0.4) / 0.8, 1.3); ba = clamp((tl - 0.4) / 0.4)
        if ba > 0:
            blit(fr, fade(self.shadow, ba), 540 - 350, 1488)
            sp = fade(self.book, ba)
            if bq < 0.999:
                sp = rs(sp, 0.7 + 0.3 * max(bq, 0))
                blit(fr, sp, self.bx + (self.book.width - sp.width) / 2, self.by + (self.book.height - sp.height))
            else:
                blit(fr, sp, self.bx, self.by)

        for i in range(3):
            x = 420 + i * 120
            a = clamp((tl - 1.2 - 0.35 * i) / 0.7)
            if a > 0:
                blit(fr, fade(self.beam[i], a * (0.85 + 0.15 * math.sin(tl * 2.2 + i))), x - 32, 1175 - 420 + 40)
                g = fade(self.cg[i], a)
                blit(fr, g, x - g.width / 2, 1175 - 380 - g.height / 2 + 6 * math.sin(tl * 2 + i))

        pimg, tip = self.paper(tl)
        psp, ox, oy_ = warp_to(pimg, self.PAPER_Q)
        blit(fr, psp, ox, oy_)
        if tl > 2.0:
            tx, ty = self.fml(tip[0], tip[1])
            blit(fr, self.pen, tx - self.pen_tip[0], ty - self.pen_tip[1] + 2 * math.sin(tl * 9))

        if tl > 2.6:
            a_all = clamp((tl - 2.6) / 0.6)
            for i in range(3):
                for j in range(3):
                    s = ((tl - 2.6) * 0.35 + i * 0.30 + j / 3.0) % 1.0
                    x, y = bez((540, 1190), (790 + i * 12, 1000), (915, 1450), s)
                    g = fade(self.cg[i], math.sin(math.pi * s) * a_all)
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1250)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.6) — Constitution book on three word-pillars (Article 11 teaser)
# =====================================================================
class S6_ThreePillarsClosing(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১১'
    G = 1800
    XS = [220, 540, 860]
    YP = [1320, 1455, 1320]

    def __init__(self):
        super().__init__()
        G = self.G
        bg = vgrad(W, H, [(0, (176, 214, 238, 255)), (0.45, (226, 241, 249, 255)),
                          (0.75, (255, 243, 222, 255)), (1, (255, 243, 222, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([-260, 1180, 580, 2020], outline=GREEN + (26,), width=64)
        d.ellipse([700, 360, 1240, 900], outline=RED + (24,), width=46)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(3)))
        add_glow(bg, 540, 820, 700, (255, 244, 214), 0.85, 1.6)
        blit(bg, vgrad(W, H - G, [(0, (228, 228, 218, 255)), (1, (196, 198, 188, 255))]), 0, G)
        for x in self.XS:
            add_glow(bg, x, G + 6, 170, (30, 40, 40), 0.3, 1.4, ry=18)
        self.bg = bg.convert('RGB')

        self.pil = tone(art9.make_pillar(220, 740, 1), 0.98, 0.9, 1.02, 0.9)
        sc_ = C(960, 90, 2)
        sc_.rrect(30, 18, 930, 62, 6, (244, 240, 230, 255)); sc_.rect(30, 18, 930, 24, (255, 255, 255, 255))
        sc_.rect(30, 56, 930, 62, (200, 194, 180, 255)); sc_.rect(30, 38, 930, 41, GOLD)
        self.slab = with_shadow(sc_.out(), blur=12, off=(0, 10), alpha=0.28, pad=30)

        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.70), int(bk.height * 0.70)), RES.LANCZOS)
        self.bpos = (540 - (60 + 230) * 0.70, 1016 - (60 + 620) * 0.70)

        pillar_words = [('শোষণমুক্ত', C_RED), ('ন্যায়', C_GREEN), ('সমতা', C_GOLD)]
        self.pq = [art10.make_plaque_c(word, col, 300, 114) for word, col in pillar_words]
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for _, col in pillar_words]
        rnd = random.Random(12)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(230, 340), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(20)]

    def render(self, tl):
        tn = self.tn(tl); G = self.G
        fr = self.bg.convert('RGBA')
        ga = clamp((tl - 2.9) / 1.0)
        if ga > 0:
            blit(fr, fade(self.gl, ga * (0.88 + 0.12 * math.sin(tl * 1.8))), 540 - 460, 800 - 460)
            blit(fr, fade(self.rays, ga), 540 - 650, 800 - 650)

        for i, x in enumerate(self.XS):
            p = ease_out((tl - 0.2 - 0.22 * i) / 1.4)
            if p > 0.01:
                ys = int(30 + 740 * (1 - p))
                blit(fr, self.pil.crop((0, ys, self.pil.width, self.pil.height)), x - self.pil.width // 2, G - 770 + ys)
            ps = ease_back((tl - 1.8 - 0.28 * i) / 0.55, 1.55)
            if ps > 0.02:
                sp = rs(self.pq[i], ps)
                blit(fr, sp, x - sp.width / 2, self.YP[i] - sp.height / 2)

        sa = clamp((tl - 2.3) / 0.2)
        if sa > 0:
            blit(fr, fade(self.slab, sa), 30, 968 + lerp(-340, 0, ease_back((tl - 2.3) / 0.7, 1.2)))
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
                g = self.cg[k % 3] if k % 3 == 0 else self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article10Book,
    S2_EconomicHarmony,
    S3_HandInHandEqual,
    S4_BalanceScale,
    S5_EconomicPolicyTable,
    S6_ThreePillarsClosing,
]
