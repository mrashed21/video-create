"""Constitution Episode 16 — Article 14 (কৃষক-শ্রমিকের মুক্তি)
6 scenes strictly frame-synced to input.srt:
  1) 00:00:00.000 --> 00:00:09.563  (অনুচ্ছেদ ১৪)
  2) 00:00:10.000 --> 00:00:19.609  (শোষণ থেকে মুক্তি)
  3) 00:00:20.000 --> 00:00:29.595  (পরিশ্রমের ন্যায্য ফল)
  4) 00:00:30.000 --> 00:00:39.619  (শোষণ নয়)
  5) 00:00:40.000 --> 00:00:49.547  (ন্যায্য মজুরি আর সম্মান)
  6) 00:00:50.000 --> 00:00:59.623  (পরের পর্ব: অনুচ্ছেদ ১৫)
Bangla-only on-screen text, zero English, series continuity with Episodes 11–15."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10, vc_edu as edu
from vc_props import grad_rrect, GOLD, emblem
from vc_scene import *

C_GREEN = (0, 150, 100)
C_RED = (224, 62, 74)
C_BLUE = (46, 118, 214)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_DEEP = (6, 84, 58)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Custom Episode 16 Props (all built once in __init__)
# =====================================================================
def make_art14_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৪ (glowing warm crimson-gold) -> কৃষক-শ্রমিকের মুক্তি."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 14 pill (rich warm crimson-terracotta + sovereign gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 260, w / 2 + 170, 352, 44, [(0, (232, 78, 72, 255)), (1, (164, 34, 42, 255))])
    c.rrect(w / 2 - 148, 266, w / 2 + 164, 346, 38, None, outline=(255, 236, 170, 255), width=2.8)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১৪', 54, (255, 255, 255, 255), anchor='ms')
    out['art14'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'কৃষক-শ্রমিকের মুক্তি', 40, (28, 48, 42, 255), anchor='ms')
    cols = (C_GREEN, C_BLUE, C_GOLD)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 1) * 58, 498, 14, 14, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1) * 58, 498) for i in range(3)]
    return out


def make_rice_sheaf(h=185):
    """Abundant golden Bangladeshi rice sheaf brimming with sunlit grains."""
    w = int(h * 0.78); c = C(w, h, 2); cx = w / 2
    for ang in (-30, -20, -11, -3, 5, 13, 22, 31):
        rad = math.radians(ang)
        x0 = cx - math.sin(rad) * 14; y0 = h - 14
        x1 = cx + math.sin(rad) * (h * 0.64); y1 = h * 0.12 + abs(ang) * 0.55
        c.line([(x0, y0), (x1, y1)], (212, 158, 40, 255), 5)
        for s in (0.64, 0.76, 0.88, 0.96):
            gx = lerp(x0, x1, s); gy = lerp(y0, y1, s)
            c.ell(gx, gy, 7.5, 12, (248, 206, 70, 255))
            c.ell(gx - 2, gy - 2, 3.2, 5.5, (255, 232, 130, 220))
    # Crisp crimson tie band around middle of sheaf
    c.rrect(cx - 25, h * 0.60, cx + 25, h * 0.71, 6, (206, 52, 58, 255), outline=GOLD, width=2)
    return with_shadow(c.out(), blur=8, off=(0, 5), alpha=0.22, pad=10)


def make_safety_helmet(w=96):
    """Yellow industrial worker safety helmet sprite."""
    h = int(w * 0.62); c = C(w, h, 2); cx = w / 2
    c.ell(cx, h * 0.66, w * 0.38, h * 0.50, (246, 194, 38, 255), outline=(196, 142, 18, 255), width=2.8)
    c.rect(cx - w * 0.44, h * 0.62, cx + w * 0.44, h * 0.86, (0, 0, 0, 0))
    c.rrect(cx - w * 0.45, h * 0.56, cx + w * 0.45, h * 0.74, 7, (230, 172, 24, 255))
    c.rrect(cx - w * 0.10, h * 0.16, cx + w * 0.10, h * 0.58, 5, (255, 224, 96, 255))
    return c.out()


def make_hammer(h=168, tilt=-24):
    """Crisp gleaming craftsman's steel-and-wood hammer held proudly by the worker."""
    w = int(h * 0.88); c = C(w, h, 2); cx = w / 2
    # Warm polished wooden handle
    c.rrect(cx - 10, 44, cx + 10, h - 14, 7, (176, 118, 66, 255), outline=(124, 78, 38, 255), width=2.5)
    c.rrect(cx - 11, h - 54, cx + 11, h - 14, 6, (54, 72, 96, 255))  # dark grip sleeve
    # Gleaming steel hammer head (flat striking face + tapered peen)
    c.rrect(cx - 46, 20, cx + 30, 54, 8, (88, 114, 144, 255), outline=(44, 62, 84, 255), width=3)
    c.rrect(cx - 42, 24, cx + 26, 36, 4, (148, 178, 208, 255))  # metallic highlight
    c.poly([(cx + 26, 20), (cx + 58, 30), (cx + 58, 46), (cx + 26, 54)], (74, 98, 128, 255))
    c.rrect(cx - 50, 18, cx - 36, 56, 4, (124, 152, 182, 255), outline=(44, 62, 84, 255), width=2)
    im = c.out().rotate(tilt, resample=RES.BICUBIC, expand=True)
    return with_shadow(im, blur=8, off=(0, 5), alpha=0.22, pad=10)


def make_sickle(h=130):
    """Traditional crescent harvest sickle held by farmer in field panel."""
    w = int(h * 0.85); c = C(w, h, 2); cx = w * 0.52
    # Wooden grip handle
    c.rrect(cx - 9, h * 0.62, cx + 9, h - 10, 6, (168, 110, 62, 255), outline=(116, 72, 36, 255), width=2)
    # Curved silver crescent blade
    c.ell(cx - 4, h * 0.36, 38, 34, (172, 192, 212, 255), outline=(86, 108, 132, 255), width=3)
    c.ell(cx - 14, h * 0.42, 28, 26, (0, 0, 0, 0))
    return c.out()


def make_field_work_panel(w=456, h=700):
    """Left diptych panel for Scene 2: Farmer toiling in sunlit golden-green paddy field (মাঠে কৃষক)."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 110
    # Rounded bright morning sky backdrop inside card
    grad_rrect(c, 10, 10, w - 10, h - 10, 26,
               [(0, (124, 196, 244, 255)), (0.42, (206, 234, 250, 255)),
                (0.60, (254, 242, 206, 255)), (1, (220, 234, 198, 255))])
    # Radiant morning sun in upper sky
    c.ell(w * 0.72, 135, 58, 58, (255, 242, 186, 180))
    c.ell(w * 0.72, 135, 34, 34, (255, 224, 116, 255))
    # Soft sunlit clouds
    for clx, cly, cr in ((115, 112, 34), (146, 116, 28), (92, 120, 24)):
        c.ell(clx, cly, cr, cr * 0.65, (255, 255, 255, 220))
    # Distant rural tree & village silhouette on horizon
    hy = 345
    c.ell(105, hy - 14, 78, 44, (86, 166, 102, 255))
    c.ell(350, hy - 8, 92, 42, (74, 152, 92, 255))
    # Rolling sunlit emerald-and-gold paddy field
    c.rect(14, hy, w - 14, by + 12, (124, 188, 104, 255))
    for row in range(6):
        ry = hy + 16 + row * 36
        col = (242, 204, 76, 255) if row % 2 == 0 else (150, 198, 86, 255)
        c.rect(16, ry, w - 16, ry + 22, col)
    # Golden waving paddy stalks in foreground left & right
    for sx in list(range(34, 136, 18)) + list(range(w - 134, w - 30, 18)):
        c.line([(sx, by - 12), (sx + 6, by - 96)], (214, 162, 42, 255), 3.6)
        c.ell(sx + 6, by - 102, 6, 12, (250, 212, 74, 255))
    # Clean frame border
    c.rrect(10, 10, w - 10, h - 10, 26, None, outline=C_GREEN + (225,), width=5)
    c.rrect(17, 17, w - 17, h - 17, 20, None, outline=GOLD, width=2.2)
    # Bottom label bar
    c.rrect(36, h - 94, w - 36, h - 26, 30, (12, 124, 86, 255), outline=GOLD, width=3)
    im = c.out()

    # Composite farmer working in the paddy field + rice sheaf
    fp = art.make_person(350, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                         top=(244, 238, 222), bottom=(22, 124, 84))
    im.alpha_composite(fp['img'], (int(cx - fp['img'].width / 2 - 14), int(by - fp['img'].height + 10)))
    sheaf = make_rice_sheaf(146)
    im.alpha_composite(sheaf, (int(cx + 22), int(by - 262)))
    ts = text_sprite('মাঠে কৃষক', 38, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 94 + (68 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


def make_factory_work_panel(w=456, h=700):
    """Right diptych panel for Scene 2: Worker toiling in bright modern factory (কারখানায় শ্রমিক)."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 110
    grad_rrect(c, 10, 10, w - 10, h - 10, 26,
               [(0, (226, 238, 252, 255)), (0.55, (242, 246, 252, 255)), (1, (218, 226, 238, 255))])
    # Sawtooth sunlit skylight trusses at top of factory interior
    c.rect(14, 14, w - 14, 118, (64, 102, 146, 255))
    for k in range(3):
        rx = 26 + k * 138
        c.poly([(rx, 118), (rx, 36), (rx + 128, 118)], (184, 222, 250, 255))
    # Bright arched factory windows along back wall
    for wx in (44, 174, 304):
        c.rrect(wx, 142, wx + 108, 290, 14, (176, 220, 250, 255), outline=(92, 124, 160, 255), width=3)
        c.line([(wx + 54, 142), (wx + 54, 290)], (255, 255, 255, 210), 2.5)
        c.line([(wx, 216), (wx + 108, 216)], (255, 255, 255, 210), 2.5)
    # Clean factory concrete floor & industrial workbench/conveyor on left-back
    c.rect(14, 355, w - 14, by + 12, (212, 220, 230, 255))
    c.rrect(32, 340, 186, 460, 10, (92, 118, 148, 255), outline=(58, 78, 104, 255), width=3)
    c.rrect(44, 354, 174, 396, 6, (142, 198, 236, 255))
    for kx in (62, 106, 150):
        c.ell(kx, 426, 12, 12, GOLD)
    # Clean frame border
    c.rrect(10, 10, w - 10, h - 10, 26, None, outline=C_BLUE + (225,), width=5)
    c.rrect(17, 17, w - 17, h - 17, 20, None, outline=GOLD, width=2.2)
    # Bottom label bar
    c.rrect(36, h - 94, w - 36, h - 26, 30, (36, 94, 176, 255), outline=GOLD, width=3)
    im = c.out()

    # Composite worker in blue uniform + yellow safety helmet + hammer
    wp = art.make_person(350, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                         top=(46, 118, 208), bottom=(42, 52, 72))
    w_img = wp['img'].copy()
    helm = make_safety_helmet(80)
    w_img.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 1.16))))
    im.alpha_composite(w_img, (int(cx - w_img.width / 2 + 28), int(by - w_img.height + 10)))
    ham = make_hammer(132, tilt=-22)
    im.alpha_composite(ham, (int(cx - 104), int(by - 252)))
    ts = text_sprite('কারখানায় শ্রমিক', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 94 + (68 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


def make_fruit_medallion(sz=248):
    """Luminous golden Fruit-of-Labour emblem (৳ + golden grain halo) for Scene 3 center."""
    c = C(sz, sz, 2); cx = cy = sz / 2; R = sz * 0.43
    c.ell(cx, cy, R + 8, R + 8, GOLD)
    c.ell(cx, cy, R, R, (12, 128, 88, 255))
    c.ell(cx, cy, R - 12, R - 12, None, outline=(255, 238, 172, 230), width=3.5)
    # Golden wreath arcs left & right inside medallion
    for sg in (-1, 1):
        for k in range(4):
            a = math.radians(-50 + k * 32)
            px = cx + sg * (R * 0.62) * math.cos(a)
            py = cy + (R * 0.62) * math.sin(a)
            c.ell(px, py, 9, 14, (248, 208, 86, 255))
    # Bright golden coin center with Bangla Taka (৳)
    c.ell(cx, cy, R * 0.46, R * 0.46, GOLD, outline=(255, 246, 204, 255), width=3)
    c.text((cx, cy + 20), '৳', 64, (255, 255, 255, 255), anchor='ms')
    return with_shadow(c.out(), blur=18, off=(0, 10), alpha=0.30, pad=22)


def make_exploitation_sign(label, kind='wage', w=360, h=190):
    """Dark symbolic sign of exploitation (কম মজুরি / অন্যায় দাম) that fades away in Scene 4."""
    c = C(w, h, 2)
    grad_rrect(c, 10, 10, w - 10, h - 10, 22,
               [(0, (116, 48, 56, 255)), (1, (76, 30, 38, 255))])
    c.rrect(10, 10, w - 10, h - 10, 22, None, outline=(224, 92, 96, 220), width=3.5)
    # Small muted icon on left
    ix, iy = 72, h / 2
    c.ell(ix, iy, 36, 36, (176, 54, 64, 255), outline=(242, 168, 164, 210), width=2.5)
    if kind == 'wage':
        # Downward arrow + muted Taka
        c.line([(ix, iy - 16), (ix, iy + 14)], (255, 224, 220, 255), 5)
        c.poly([(ix - 13, iy + 6), (ix + 13, iy + 6), (ix, iy + 22)], (255, 224, 220, 255))
    else:
        # Tilted unfair balance bar
        c.line([(ix - 20, iy - 10), (ix + 20, iy + 12)], (255, 224, 220, 255), 5)
        c.ell(ix - 18, iy - 10, 7, 7, (255, 210, 130, 255))
        c.ell(ix + 18, iy + 12, 7, 7, (255, 160, 160, 255))
        c.line([(ix, iy - 4), (ix, iy + 20)], (255, 224, 220, 255), 4)
    im = c.out()
    ts = text_sprite(label, 38, (255, 236, 232), shadow=(0, 0, 0, 110))
    im.alpha_composite(ts, (int(124 + (w - 144 - ts.width) / 2), int((h - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.28, pad=18)


def make_fair_rights_badge(label='ন্যায্য অধিকার', w=480, h=124):
    """Radiant emerald-gold emancipation badge with crisp vector checkmark (no tofu Unicode!)."""
    c = C(w, h, 2)
    grad_rrect(c, 8, 8, w - 8, h - 8, 36, [(0, (16, 156, 108, 255)), (1, (6, 98, 68, 255))])
    c.rrect(8, 8, w - 8, h - 8, 36, None, outline=GOLD, width=4)
    # Crisp white vector checkmark inside golden circle on left
    cx, cy = 66, h / 2
    c.ell(cx, cy, 32, 32, GOLD, outline=(255, 248, 214, 255), width=2.5)
    c.line([(cx - 14, cy + 1), (cx - 3, cy + 12), (cx + 15, cy - 11)], (8, 86, 58, 255), 6.5)
    im = c.out()
    ts = text_sprite(label, 42, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(114 + (w - 134 - ts.width) / 2), int((h - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.28, pad=18)


def make_placard(label, accent, w=320, h=190):
    """Clean dignified handheld wooden-stick placard for Scene 4 workers."""
    c = C(w, h, 2); cx = w / 2
    # Wooden support post extending down
    c.rrect(cx - 7, 102, cx + 7, h - 6, 4, (166, 114, 64, 255), outline=(122, 78, 40, 255), width=2)
    # Crisp bright signboard
    c.rrect(12, 12, w - 12, 108, 18, (254, 252, 246, 255), outline=accent + (255,), width=4.5)
    c.rrect(20, 20, w - 20, 100, 12, accent + (255,), outline=GOLD, width=2.2)
    im = c.out()
    ts = text_sprite(label, 38, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(20 + (80 - ts.height) / 2)))
    return with_shadow(im, blur=12, off=(0, 8), alpha=0.22, pad=14)


def make_state_seal(sz=290):
    """Impartial Bangladesh State Crest medallion (রাষ্ট্র)."""
    c = C(sz, sz + 58, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.43
    c.ell(cx, cy, R + 9, R + 9, GOLD)
    c.ell(cx, cy, R, R, (10, 112, 78, 255))
    c.ell(cx, cy, R - 13, R - 13, None, outline=(255, 232, 160, 210), width=3)
    emblem(c, cx, cy, R * 0.72, GOLD)
    c.rrect(sz * 0.16, sz - 4, sz * 0.84, sz + 50, 24, (8, 86, 60, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('রাষ্ট্র', 36, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(sz / 2 - ts.width / 2), int(sz - 4 + (54 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.28, pad=20)


def make_civic_symbol_badge(kind, label, accent, sz=216):
    """Flanking State Symbol medallions for Scene 5: আইন ও সুরক্ষা (Law) & ন্যায়বিচার (Justice Scales)."""
    c = C(sz, sz + 56, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.40
    c.ell(cx, cy, R + 7, R + 7, GOLD)
    c.ell(cx, cy, R, R, (254, 252, 246, 255))
    c.ell(cx, cy, R - 10, R - 10, accent + (24,), outline=accent + (170,), width=2.8)
    if kind == 'law':
        # Miniature green & gold law book + protective shield outline
        c.rrect(cx - 34, cy - 42, cx + 34, cy + 42, 8, (12, 118, 82, 255), outline=GOLD, width=3)
        c.rect(cx - 24, cy - 40, cx - 18, cy + 40, GOLD)
        c.line([(cx - 8, cy - 16), (cx + 22, cy - 16)], GOLD, 4)
        c.line([(cx - 8, cy), (cx + 22, cy)], (255, 242, 194, 255), 3.5)
        c.line([(cx - 8, cy + 16), (cx + 16, cy + 16)], (255, 242, 194, 255), 3.5)
    else:
        # Balanced golden justice scales
        art10.draw_scales(c, cx, cy + 6, 0.30, (216, 152, 28, 255))
    c.rrect(4, sz - 4, sz - 4, sz + 48, 22, accent + (255,), outline=GOLD, width=2.5)
    im = c.out()
    ts = text_sprite(label, 25, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(sz - 4 + (52 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.25, pad=16)


# =====================================================================
# Scene 1 (0:00.000–0:09.563) — Constitution book open to Part II, Article 14 glowing
# =====================================================================
class S1_Article14Book(Scene):
    text = 'অনুচ্ছেদ ১৪'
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
        self.txt = make_art14_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (255, 194, 134), 0.86, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_GREEN, C_BLUE, C_GOLD)]
        rnd = random.Random(14)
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

        blit(fr, _f(self.shadow, clamp(q)), 540 - 500, CY + BH / 2 - 14)
        blit(fr, fade(self.gl, ga * (0.9 + 0.1 * math.sin(tl * 1.7))), 540 - 460, cy - 460)
        blit(fr, fade(self.rays, ga), 540 - 650, cy - 650)
        blit(fr, _f(self.page, q), hx, cy - BH / 2)

        for key, t0 in (('head', 3.2), ('art14', 3.9), ('sub', 4.7)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art14':
                    pulse = 0.72 + 0.28 * math.sin(tl * 3.0)
                    blit(fr, fade(self.art_glow, a * pulse), hx + BW / 2 - 222, cy - BH / 2 + 196)
                blit(fr, _f(self.txt[key], a), hx, cy - BH / 2 + (1 - a) * 18)

        fx = hx + BW * math.cos(th)
        grow = 1 + 0.10 * math.sin(th)
        if abs(fx - hx) > 2:
            if th < math.pi / 2:
                quad = [(hx, cy - BH / 2), (fx, cy - BH / 2 * grow), (fx, cy + BH / 2 * grow), (hx, cy + BH / 2)]; img = self.cover_out
            else:
                quad = [(fx, cy - BH / 2 * grow), (hx, cy - BH / 2), (hx, cy + BH / 2), (fx, cy + BH / 2 * grow)]; img = self.cover_in
            sp, ox, oy = warp_to(img, quad)
            blit(fr, _f(sp, q), ox, oy)

        if tl > 5.4:
            bx0, by0 = hx, cy - BH / 2
            for i, (dx, dy) in enumerate(self.txt['dot_xy']):
                s = ((tl - 5.4 + i * 0.55) % 2.4) / 2.4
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
# Scene 2 (0:10.000–0:19.609) — Farmer in a field & worker in a factory
# =====================================================================
class S2_ToilingPeopleAtWork(Scene):
    text = 'শোষণ থেকে মুক্তি'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 249, 254, 255)), (0.48, (242, 247, 240, 255)), (1, (224, 234, 224, 255))])
        add_glow(bg, 275, 1060, 440, (226, 250, 226), 0.78, 1.5)
        add_glow(bg, 805, 1060, 440, (222, 236, 255), 0.78, 1.5)
        add_glow(bg, 540, 740, 540, (255, 242, 198), 0.72, 1.6)
        self.bg = bg.convert('RGB')

        self.left_panel = make_field_work_panel(456, 700)
        self.right_panel = make_factory_work_panel(456, 700)
        self.gear = edu.make_gear(92, teeth=10, color=(238, 182, 52), angle_deg=0)
        self.badge = art10.make_plaque_c('মেহনতি মানুষের শ্রম', C_GREEN, pw=490, ph=92)
        self.rays = rays_sprite(1180, 18, 36)
        self.glint = [art9.make_glint(13, col) for col in (C_GREEN, C_GOLD, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 590, 760 - 590)

        # Left scenic field panel & right factory panel glide in swiftly
        ql = ease_out((tl + 0.14) / 0.78)
        if ql > 0.02:
            lx = int(282 - (1 - ql) * 140)
            blit(fr, _f(self.left_panel, clamp(ql * 1.5)), lx - self.left_panel.width // 2, 1140 - self.left_panel.height // 2)

        qr = ease_out((tl - 0.04) / 0.78)
        if qr > 0.02:
            rx = int(798 + (1 - qr) * 140)
            blit(fr, _f(self.right_panel, clamp(qr * 1.5)), rx - self.right_panel.width // 2, 1140 - self.right_panel.height // 2)
            # Live rotating golden industrial gear inside the factory panel!
            if qr > 0.65:
                gr = self.gear.rotate(-tl * 42, resample=RES.BICUBIC)
                blit(fr, _f(gr, clamp((qr - 0.65) / 0.35)), rx - 118 - gr.width // 2, 1058 - gr.height // 2)

        # Dignified golden unity ribbon centered cleanly above diptych
        qb = ease_back((tl - 1.55) / 0.7, 1.32)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 660 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        # Warm rising glints bridging field & factory workers together
        if tl > 1.8:
            sa = clamp((tl - 1.8) / 0.5)
            for k in range(6):
                s = (tl * 0.36 + k / 6.0) % 1.0
                px = lerp(180, 900, k / 5.0)
                py = 1430 - 580 * s
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, px - g.width // 2, py - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1060)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20.000–0:29.595) — Farmer with rice sheaves, worker with hammer, fruit in own hands
# =====================================================================
class S3_FairFruitOfLabour(Scene):
    text = 'পরিশ্রমের ন্যায্য ফল'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (248, 250, 244, 255)), (0.48, (240, 248, 242, 255)), (1, (224, 234, 224, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([120, 560, 960, 1400], outline=GOLD[:3] + (28,), width=18)
        d.ellipse([230, 670, 850, 1290], outline=C_GREEN + (22,), width=12)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        add_glow(bg, 540, 960, 680, (255, 242, 196), 0.88, 1.5)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 214, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        self.bg = bg.convert('RGB')

        # Level marble-gold plinth
        pc = C(960, 80, 2)
        pc.rrect(16, 14, 944, 58, 12, (248, 244, 232, 255), outline=GOLD, width=4)
        pc.rect(24, 34, 936, 42, C_GREEN + (255,))
        self.platform = with_shadow(pc.out(), blur=14, off=(0, 10), alpha=0.26, pad=18)

        # Left Hero: Farmer (equal height 500px) with abundant golden rice sheaves
        fp = art.make_person(500, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(244, 238, 220), bottom=(22, 126, 86))
        self.farmer = fp['img']
        self.sheaf = make_rice_sheaf(205)

        # Right Hero: Worker (exact same height 500px) with yellow safety helmet & gleaming hammer
        wp = art.make_person(500, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                             top=(46, 118, 208), bottom=(42, 52, 72))
        self.worker = wp['img'].copy()
        helm = make_safety_helmet(112)
        self.worker.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 1.16))))
        self.hammer = make_hammer(178, tilt=-22)

        # Center Hero Medallion: Golden Fruit-of-Labour (৳) emblem
        self.fruit_med = make_fruit_medallion(242)
        self.med_glow = glow(440, 440, 220, 220, 205, (255, 226, 128), 0.78, 1.5)
        self.lbl_l = art10.make_plaque_c('কৃষক', C_GREEN, pw=220, ph=78)
        self.lbl_r = art10.make_plaque_c('শ্রমিক', C_BLUE, pw=220, ph=78)
        self.badge = art10.make_plaque_c('নিজের হাতে শ্রমের ফল', C_GOLD, pw=510, ph=92)
        self.rays = rays_sprite(1240, 20, 40)
        self.glint = [art9.make_glint(14, col) for col in (C_GOLD, C_GREEN, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.85), 540 - 620, 960 - 620)

        qp = ease_out((tl + 0.15) / 0.72)
        blit(fr, _f(self.platform, clamp(qp * 1.4)), 540 - self.platform.width // 2, int(1418 + (1 - qp) * 36))

        # Farmer (left) & Worker (right) step smoothly onto the equal plinth
        q1 = ease_out((tl + 0.05) / 0.85)
        if q1 > 0.02:
            fx = int(lerp(130, 255, q1))
            fy = int(1445 - self.farmer.height + 4 * math.sin(tl * 1.9))
            blit(fr, _f(self.farmer, clamp(q1 * 1.4)), fx - self.farmer.width // 2, fy)
            blit(fr, _f(self.sheaf, clamp(q1 * 1.4)), fx + 36, fy + 105)

        q2 = ease_out((tl - 0.20) / 0.85)
        if q2 > 0.02:
            wx = int(lerp(950, 825, q2))
            wy = int(1445 - self.worker.height + 4 * math.sin(tl * 1.9 + 1.5))
            blit(fr, _f(self.worker, clamp(q2 * 1.4)), wx - self.worker.width // 2, wy)
            blit(fr, _f(self.hammer, clamp(q2 * 1.4)), wx - 165, wy + 125)

        # Clean labels neatly below the unbroken white-gold plinth
        ql = clamp((tl - 1.15) / 0.5)
        if ql > 0:
            blit(fr, _f(self.lbl_l, ql), 255 - self.lbl_l.width // 2, 1502)
            blit(fr, _f(self.lbl_r, ql), 825 - self.lbl_r.width // 2, 1502)

        # Radiant central Fruit-of-Labour golden medallion
        qm = ease_back((tl - 1.35) / 0.75, 1.35)
        if qm > 0.02:
            cy = int(955 + 6 * math.sin(tl * 1.8))
            blit(fr, fade(self.med_glow, clamp(qm) * (0.82 + 0.18 * math.sin(tl * 2.6))), 540 - 220, cy - 220)
            sp = _sc(self.fruit_med, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), 540 - sp.width // 2, cy - sp.height // 2)

        # Expanding golden fairness ring
        tt = tl - 2.15
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.3)), (255, 224, 122), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 955 - rsp.height // 2)

        # Golden light particles streaming directly from center medallion INTO farmer's & worker's own hands!
        if tl > 2.0:
            fa = clamp((tl - 2.0) / 0.5)
            for k in range(5):
                s = (tl * 0.44 + k / 5.0) % 1.0
                lx, ly = bez((540, 955), (410, 995), (335, 1170), s)
                rx, ry = bez((540, 955), (670, 995), (745, 1170), s)
                gl = fade(self.glint[k % 2], math.sin(math.pi * s) * fa)
                gr = fade(self.glint[(k + 1) % 3], math.sin(math.pi * s) * fa)
                blit(fr, gl, lx - gl.width // 2, ly - gl.height // 2)
                blit(fr, gr, rx - gr.width // 2, ry - gr.height // 2)

        # Top summary ribbon safely below caption plate
        qb = ease_back((tl - 2.2) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 665 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1020)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30.000–0:39.619) — Workers demanding fair wages, signs of exploitation fading away
# =====================================================================
class S4_EndOfExploitation(Scene):
    text = 'শোষণ নয়'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (148, 204, 242, 255)), (0.40, (214, 234, 248, 255)),
                          (0.65, (254, 246, 224, 255)), (1, (226, 232, 218, 255))])
        bg.alpha_composite(art.cloud_layer(seed=48).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 680, (255, 242, 194), 0.82, 1.6)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 214, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        c = C(W, 200, 2)
        c.ell(540, 100, 475, 58, (246, 242, 228, 215), outline=GOLD, width=4)
        bg.alpha_composite(c.out(), (0, 1385))
        self.bg = bg.convert('RGB')

        # Dark signs of exploitation that smoothly dissolve and fade away as sunrise rises!
        self.exp_left = make_exploitation_sign('কম মজুরি', 'wage', 360, 176)
        self.exp_right = make_exploitation_sign('অন্যায় দাম', 'price', 360, 176)

        # Clean radiant replacement badge once exploitation fades away
        self.fair_badge = make_fair_rights_badge('ন্যায্য অধিকার', 470, 120)

        # Dignified handheld fair-wage placards held cleanly above the united workers
        self.placard_l = make_placard('ন্যায্য মজুরি', C_GREEN, 316, 186)
        self.placard_r = make_placard('ন্যায্য দাম', C_BLUE, 316, 186)

        # 4 united Bangladeshi workers & farmers standing calmly together demanding fair wages
        p1 = art.make_person(395, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                             top=(46, 118, 208), bottom=(42, 52, 72))
        w1 = p1['img'].copy()
        h1 = make_safety_helmet(88)
        w1.alpha_composite(h1, (int(p1['head'][0] - h1.width / 2), max(0, int(p1['head'][1] - h1.height * 1.16))))
        p2 = art.make_person(390, kind='kameez', skin=art.SKINS[0],
                             top=(22, 144, 108), bottom=(244, 236, 220), hs='long', accent=(250, 210, 90))
        p3 = art.make_person(395, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(242, 236, 218), bottom=(22, 124, 84))
        p4 = art.make_person(390, kind='sari', skin=art.SKINS[3],
                             top=(230, 126, 48), bottom=(214, 68, 86), hs='bun', accent=(250, 214, 96))

        self.people = [
            (w1,        190, 1500, 0.35),
            (p2['img'], 420, 1505, 0.58),
            (p3['img'], 660, 1505, 0.80),
            (p4['img'], 890, 1500, 1.02),
        ]

        self.rays = rays_sprite(1260, 20, 44)
        self.glint = [art9.make_glint(14, col) for col in (C_GOLD, C_GREEN, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')

        # Sunrise rays intensify as exploitation dissolves!
        dawn = clamp((tl - 1.8) / 1.8)
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.7) * (0.45 + 0.55 * dawn)), 540 - 630, 740 - 630)

        # Exploitation signs appear early (tl=0.0..2.2s) then smoothly dissolve, drift upward, and vanish (tl=2.2..4.1s)!
        exp_in = clamp((tl + 0.25) / 0.65)
        exp_vanish = ease_io((tl - 2.1) / 1.85)
        exp_alpha = exp_in * (1.0 - exp_vanish)
        if exp_alpha > 0.02:
            drift_y = -110 * exp_vanish
            spread_x = 85 * exp_vanish
            blit(fr, _f(self.exp_left, exp_alpha), int(275 - spread_x) - self.exp_left.width // 2, int(725 + drift_y) - self.exp_left.height // 2)
            blit(fr, _f(self.exp_right, exp_alpha), int(805 + spread_x) - self.exp_right.width // 2, int(725 + drift_y) - self.exp_right.height // 2)

        # Expanding golden emancipation ring sweeps exploitation away at t=2.6s!
        tt = tl - 2.6
        if 0 <= tt < 1.4:
            rsp = art.ring_sprite(lerp(40, 520, ease_out(tt / 1.4)), (255, 224, 120), (1 - tt / 1.4) * 0.88, 9)
            blit(fr, rsp, 540 - rsp.width // 2, 725 - rsp.height // 2)

        # Radiant "ন্যায্য অধিকার" badge blooms cleanly in the clear bright sky once exploitation fades!
        qfb = ease_back((tl - 3.05) / 0.75, 1.35)
        if qfb > 0.02:
            sp = _sc(self.fair_badge, qfb)
            blit(fr, _f(sp, clamp(qfb * 1.4)), 540 - sp.width // 2, 725 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        # Dignified fair-wage handheld placards rise smoothly behind/above the united workers (y=985)
        qpl = ease_back((tl - 1.15) / 0.72, 1.25)
        if qpl > 0.02:
            sp_l = _sc(self.placard_l, qpl)
            sp_r = _sc(self.placard_r, qpl)
            bob_p = 4 * math.sin(tl * 2.0) if qpl > 0.95 else 0
            blit(fr, _f(sp_l, clamp(qpl * 1.4)), 305 - sp_l.width // 2, int(995 - sp_l.height // 2 + (1 - qpl) * 70 + bob_p))
            blit(fr, _f(sp_r, clamp(qpl * 1.4)), 775 - sp_r.width // 2, int(995 - sp_r.height // 2 + (1 - qpl) * 70 - bob_p))

        # 4 united workers & farmers standing calmly together in foreground
        for idx, (img, x, yb, t0) in enumerate(self.people):
            a = ease_out((tl - t0) / 0.72)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + idx * 1.1) if a > 0.9 else 0
                blit(fr, _f(img, clamp(a * 1.3)), x - img.width // 2, yb - img.height + (1 - a) * 90 + bob)

        # Rising golden hope sparkles after exploitation dissolves
        if tl > 3.2:
            sa = clamp((tl - 3.2) / 0.6)
            for k in range(7):
                s = (tl * 0.36 + k / 7.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 140 + k * 133 - g.width // 2, 1080 - 240 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1040)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40.000–0:49.547) — Farmer & worker standing with dignity, state symbols beside them
# =====================================================================
class S5_DignityAndStateProtection(Scene):
    text = 'ন্যায্য মজুরি আর সম্মান'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 249, 254, 255)), (0.50, (240, 248, 242, 255)), (1, (224, 236, 228, 255))])
        # Protective sunlit civic sanctuary arch behind them
        c = C(W, 1340, 2)
        c.ell(540, 1120, 470, 470, (255, 250, 232, 150), outline=GOLD, width=5)
        c.ell(540, 1120, 415, 415, (255, 255, 255, 115), outline=C_GREEN + (90,), width=3)
        bg.alpha_composite(c.out())
        add_glow(bg, 540, 860, 680, (255, 244, 200), 0.88, 1.5)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 216, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        self.bg = bg.convert('RGB')

        # 3 State Symbols in upper-mid crest arc: Law (left), State Crest (center), Justice Scales (right)
        self.state_seal = make_state_seal(250)
        self.sym_law = make_civic_symbol_badge('law', 'আইন ও সুরক্ষা', C_GREEN, 214)
        self.sym_justice = make_civic_symbol_badge('justice', 'ন্যায়বিচার', C_BLUE, 214)

        # Level emerald-gold dignity plinth
        pc = C(960, 86, 2)
        pc.rrect(16, 16, 944, 60, 12, (246, 244, 234, 255), outline=GOLD, width=4)
        pc.rect(24, 24, 936, 32, (255, 255, 255, 255))
        pc.rect(24, 42, 936, 50, C_GREEN + (255,))
        self.platform = with_shadow(pc.out(), blur=14, off=(0, 10), alpha=0.28, pad=20)

        # Farmer & Worker standing tall at EXACT SAME HEIGHT (420px) with warm individual dignity halos
        fp = art.make_person(420, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(244, 238, 220), bottom=(22, 126, 86))
        self.farmer = fp['img']
        self.sheaf = make_rice_sheaf(165)

        wp = art.make_person(420, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                             top=(46, 118, 208), bottom=(42, 52, 72))
        self.worker = wp['img'].copy()
        helm = make_safety_helmet(94)
        self.worker.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 1.16))))
        self.hammer = make_hammer(146, tilt=-20)

        self.halo_l = glow(320, 320, 160, 160, 150, C_GREEN, 0.45, 1.7)
        self.halo_r = glow(320, 320, 160, 160, 150, C_BLUE, 0.45, 1.7)
        self.badge = art10.make_plaque_c('রাষ্ট্রের সুরক্ষা ও সম্মান', C_DEEP, pw=510, ph=86)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(55)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 400), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.85), 540 - 630, 820 - 630)

        # Level marble-gold dignity platform
        qp = ease_out((tl + 0.14) / 0.72)
        blit(fr, _f(self.platform, clamp(qp * 1.4)), 540 - self.platform.width // 2, int(1445 + (1 - qp) * 36))

        # State Crest (center) + Law (left) + Justice Scales (right) state symbols — generously spaced above ribbon & heads
        qs = ease_back((tl + 0.05) / 0.78, 1.25)
        if qs > 0.02:
            ss = _sc(self.state_seal, qs)
            blit(fr, _f(ss, clamp(qs * 1.4)), 540 - ss.width // 2, 660 - ss.height // 2 + 4 * math.sin(tl * 1.6))

        qsym = ease_back((tl - 0.55) / 0.75, 1.3)
        if qsym > 0.02:
            sl = _sc(self.sym_law, qsym)
            sr = _sc(self.sym_justice, qsym)
            bob_s = 4 * math.sin(tl * 1.8) if qsym > 0.95 else 0
            blit(fr, _f(sl, clamp(qsym * 1.4)), 215 - sl.width // 2, 690 - sl.height // 2 + bob_s)
            blit(fr, _f(sr, clamp(qsym * 1.4)), 865 - sr.width // 2, 690 - sr.height // 2 - bob_s)

        # Warm protective dignity halos behind farmer & worker
        ha = clamp((tl - 1.6) / 0.75)
        if ha > 0:
            blit(fr, _f(self.halo_l, ha), 340 - 160, 1265 - 160)
            blit(fr, _f(self.halo_r, ha), 740 - 160, 1265 - 160)

        # Farmer (left) & Worker (right) standing tall with full dignity (heads at y=1065 — 90px clear below ribbon!)
        q1 = ease_out((tl - 0.85) / 0.8)
        if q1 > 0.02:
            fy = int(1485 - self.farmer.height + (1 - q1) * 90 + (3.5 * math.sin(tl * 1.9) if q1 > 0.9 else 0))
            blit(fr, _f(self.farmer, clamp(q1 * 1.3)), 340 - self.farmer.width // 2, fy)
            blit(fr, _f(self.sheaf, clamp(q1 * 1.3)), 340 + 34, fy + 92)

        q2 = ease_out((tl - 1.15) / 0.8)
        if q2 > 0.02:
            wy = int(1485 - self.worker.height + (1 - q2) * 90 + (3.5 * math.sin(tl * 1.9 + 1.4) if q2 > 0.9 else 0))
            blit(fr, _f(self.worker, clamp(q2 * 1.3)), 740 - self.worker.width // 2, wy)
            blit(fr, _f(self.hammer, clamp(q2 * 1.3)), 740 - 138, wy + 102)

        # Protective dignity badge centered cleanly in open air between State Symbols & People (y=935)
        qb = ease_back((tl - 2.1) / 0.7, 1.32)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 935 - sp.height // 2)

        tt = tl - 2.45
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 490, ease_out(tt / 1.25)), (255, 228, 134), (1 - tt / 1.25) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 820 - rsp.height // 2)

        if tl > 2.4:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.30
                x = 540 + r * math.cos(a); y = 920 + 0.65 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 980)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50.000–0:59.623) — Constitution book with farmer & worker beside it (Ep17 teaser)
# =====================================================================
class S6_ConstitutionWithFarmerAndWorker(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৫'
    G = 1545

    def __init__(self):
        super().__init__()
        G = self.G
        bg = vgrad(W, H, [(0, (176, 214, 238, 255)), (0.45, (226, 241, 249, 255)),
                          (0.75, (255, 243, 222, 255)), (1, (255, 243, 222, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([-260, 1120, 580, 1960], outline=GREEN + (24,), width=60)
        d.ellipse([700, 360, 1240, 900], outline=C_GOLD + (26,), width=46)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(3)))
        add_glow(bg, 540, 900, 720, (255, 244, 214), 0.88, 1.6)
        blit(bg, vgrad(W, H - G, [(0, (230, 228, 216, 255)), (1, (198, 198, 188, 255))]), 0, G)
        self.bg = bg.convert('RGB')

        # Elevated stepped marble-and-gold pedestal in center carrying the Constitution Book
        ped = C(420, 390, 2); pcx = 210
        # Fluted short marble pedestal base
        ped.rrect(24, 318, 396, 364, 10, (238, 234, 222, 255), outline=(184, 178, 164, 255), width=3)
        ped.rrect(58, 276, 362, 322, 8, (246, 242, 232, 255), outline=GOLD, width=3)
        for s in range(10):
            f = 1.06 - 0.16 * abs(s - 4.5) / 4.5
            ped.rect(86 + s * 24.8, 72, 86 + (s + 1) * 24.8 + 0.6, 276, mul((242, 238, 226, 255), f))
        # Top entablature slab
        ped.rrect(36, 30, 384, 74, 8, (248, 244, 234, 255), outline=(196, 190, 176, 255), width=2.5)
        ped.rect(42, 50, 378, 56, GOLD)
        self.pedestal = with_shadow(ped.out(), blur=14, off=(0, 10), alpha=0.28, pad=22)

        # Iconic Bangladesh Constitution Book (সংবিধান) centered on pedestal
        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.74), int(bk.height * 0.74)), RES.LANCZOS)
        self.bpos = (540 - (60 + 230) * 0.74, 1185 - (60 + 620) * 0.74)

        # Farmer (left of book) & Worker (right of book) standing proudly beside the Constitution
        fp = art.make_person(440, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(244, 238, 220), bottom=(22, 126, 86))
        self.farmer = fp['img']
        self.sheaf = make_rice_sheaf(172)

        wp = art.make_person(440, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                             top=(46, 118, 208), bottom=(42, 52, 72))
        self.worker = wp['img'].copy()
        helm = make_safety_helmet(98)
        self.worker.alpha_composite(helm, (int(wp['head'][0] - helm.width / 2), max(0, int(wp['head'][1] - helm.height * 1.16))))
        self.hammer = make_hammer(152, tilt=-22)

        self.lbl_l = art10.make_plaque_c('কৃষক', C_GREEN, pw=210, ph=78)
        self.lbl_r = art10.make_plaque_c('শ্রমিক', C_BLUE, pw=210, ph=78)
        self.lbl_mid = art10.make_plaque_c('মেহনতি মানুষের মুক্তি', C_GOLD, pw=430, ph=88)

        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for col in (C_GREEN, C_BLUE, C_GOLD)]
        rnd = random.Random(16)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(240, 370), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(20)]

    def render(self, tl):
        tn = self.tn(tl); G = self.G
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.1) / 1.1)
        if ga > 0:
            blit(fr, fade(self.gl, ga * (0.88 + 0.12 * math.sin(tl * 1.8))), 540 - 460, 900 - 460)
            blit(fr, fade(self.rays, ga), 540 - 650, 900 - 650)

        # Marble pedestal rises smoothly at center
        qp = ease_out((tl + 0.10) / 0.85)
        if qp > 0.02:
            blit(fr, _f(self.pedestal, clamp(qp * 1.4)), 540 - self.pedestal.width // 2, int(G - self.pedestal.height + 22 + (1 - qp) * 140))

        # Constitution book settles majestically atop pedestal
        qb = ease_out((tl - 0.55) / 0.85)
        if qb > 0.02:
            blit(fr, _f(self.bsp, clamp(qb * 1.4)), self.bpos[0], self.bpos[1] - 6 + lerp(-320, 0, qb))

        # Farmer (left) & Worker (right) step warmly beside the Constitution Book
        qf = ease_out((tl - 1.25) / 0.85)
        if qf > 0.02:
            fx = int(lerp(90, 200, qf))
            fy = int(G - self.farmer.height - 6 + (3.5 * math.sin(tl * 1.9) if qf > 0.9 else 0))
            blit(fr, _f(self.farmer, clamp(qf * 1.3)), fx - self.farmer.width // 2, fy)
            blit(fr, _f(self.sheaf, clamp(qf * 1.3)), fx + 24, fy + 94)

        qw = ease_out((tl - 1.50) / 0.85)
        if qw > 0.02:
            wx = int(lerp(990, 880, qw))
            wy = int(G - self.worker.height - 6 + (3.5 * math.sin(tl * 1.9 + 1.5) if qw > 0.9 else 0))
            blit(fr, _f(self.worker, clamp(qw * 1.3)), wx - self.worker.width // 2, wy)
            blit(fr, _f(self.hammer, clamp(qw * 1.3)), wx - 138, wy + 106)

        # Clean badges neatly below shoes & pedestal (zero overlap with shoes!)
        qm = ease_back((tl - 2.15) / 0.65, 1.35)
        if qm > 0.02:
            sp = _sc(self.lbl_mid, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), 540 - sp.width // 2, 1360 - sp.height // 2)
        ql = clamp((tl - 2.35) / 0.5)
        if ql > 0:
            blit(fr, _f(self.lbl_l, ql), 200 - self.lbl_l.width // 2, 1550)
            blit(fr, _f(self.lbl_r, ql), 880 - self.lbl_r.width // 2, 1550)

        # Radiant golden celebration ring around the Constitution Book
        tt = tl - 2.6
        if 0 <= tt < 1.2:
            rsp = art.ring_sprite(lerp(30, 520, ease_out(tt / 1.2)), (255, 230, 150), (1 - tt / 1.2) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 940 - rsp.height // 2)

        if tl > 2.6:
            for k, (ph, r, si, tw) in enumerate(self.sp):
                a = ph + tl * 0.3
                x = 540 + r * math.cos(a); y = 920 + 0.78 * r * math.sin(a)
                g = self.cg[k % 3] if k % 3 == 0 else self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article14Book,
    S2_ToilingPeopleAtWork,
    S3_FairFruitOfLabour,
    S4_EndOfExploitation,
    S5_DignityAndStateProtection,
    S6_ConstitutionWithFarmerAndWorker,
]
