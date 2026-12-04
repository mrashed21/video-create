"""Constitution Episode 15 — Article 13 (মালিকানার নীতি)
6 scenes strictly frame-synced to input.srt:
  1) 00:00:00.000 --> 00:00:09.587  (অনুচ্ছেদ ১৩)
  2) 00:00:10.000 --> 00:00:19.567  (মালিক জনগণ)
  3) 00:00:20.000 --> 00:00:29.591  (রাষ্ট্রীয় মালিকানা)
  4) 00:00:30.000 --> 00:00:39.571  (সমবায় মালিকানা)
  5) 00:00:40.000 --> 00:00:49.572  (ব্যক্তিগত মালিকানা)
  6) 00:00:50.000 --> 00:00:59.626  (পরের পর্ব: অনুচ্ছেদ ১৪)
Bangla-only on-screen text, zero English, series continuity with Episodes 11–14."""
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


# =====================================================================
# Custom Episode 15 Props (all built once in __init__)
# =====================================================================
def make_art13_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৩ (glowing emerald-teal & gold) -> মালিকানার নীতি."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 13 pill (emerald-teal + sovereign gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 260, w / 2 + 170, 352, 44, [(0, (18, 162, 126, 255)), (1, (6, 98, 76, 255))])
    c.rrect(w / 2 - 148, 266, w / 2 + 164, 346, 38, None, outline=(255, 236, 170, 255), width=2.8)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১৩', 54, (255, 255, 255, 255), anchor='ms')
    out['art13'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'মালিকানার নীতি', 48, (28, 48, 42, 255), anchor='ms')
    cols = (C_BLUE, C_GREEN, C_GOLD)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 1) * 58, 498, 14, 14, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1) * 58, 498) for i in range(3)]
    return out


def make_factory_compact(w=360, h=330):
    """Bright sunlit modern factory building (কারখানা) with sawtooth roof & clean windows."""
    c = C(w, h, 2)
    by = h - 16
    # Clean twin smokestacks with red & gold safety rings
    for sx in (248, 294):
        c.poly([(sx - 13, 38), (sx + 13, 38), (sx + 18, 152), (sx - 18, 152)], (206, 214, 222, 255))
        c.rect(sx - 15, 56, sx + 15, 68, (224, 62, 74, 255))
        c.rect(sx - 16, 78, sx + 16, 86, GOLD)
    # Main wall
    c.rrect(22, 134, w - 22, by, 10, (244, 246, 250, 255), outline=(172, 186, 200, 255), width=3)
    # Sawtooth industrial roof
    for k in range(3):
        rx = 22 + k * 105
        c.poly([(rx, 138), (rx, 88), (rx + 105, 138)], (48, 104, 156, 255))
        c.poly([(rx + 7, 134), (rx + 7, 100), (rx + 86, 134)], (84, 144, 198, 255))
    # Base band
    c.rect(24, by - 30, w - 24, by, (60, 94, 130, 255))
    # Bright sunlit factory windows
    for row_y in (176, 232):
        for wx in (44, 112, 180, 248):
            c.rrect(wx, row_y, wx + 48, row_y + 42, 6, (162, 218, 250, 255), outline=(68, 106, 144, 255), width=2.2)
            c.line([(wx + 24, row_y), (wx + 24, row_y + 42)], (255, 255, 255, 210), 2)
            c.line([(wx, row_y + 21), (wx + 48, row_y + 21)], (255, 255, 255, 210), 2)
    # Bangla signboard ("কারখানা")
    c.rrect(w / 2 - 84, 122, w / 2 + 84, 166, 12, (36, 94, 166, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('কারখানা', 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(122 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.24, pad=22)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


def make_fields_panorama(w=360, h=300):
    """Lush sunlit golden-and-green Bangladeshi paddy fields (ক্ষেত) vignette."""
    c = C(w, h, 2)
    by = h - 16
    # Rounded sunlit hill frame
    c.ell(w * 0.34, by - 46, 155, 92, (112, 184, 108, 255))
    c.ell(w * 0.70, by - 36, 145, 84, (92, 168, 96, 255))
    c.rrect(16, by - 82, w - 16, by, 18, (238, 198, 72, 255), outline=(196, 152, 42, 255), width=2.5)
    # Lush sunlit green-gold terraced crop stripes
    for row in range(4):
        ry = by - 76 + row * 18
        col = (246, 212, 86, 255) if row % 2 == 0 else (154, 198, 86, 255)
        c.rrect(24, ry, w - 24, ry + 12, 5, col)
    # Waving golden paddy stalks across the field
    for sx in range(38, w - 34, 18):
        lean = 6 if (sx // 18) % 2 == 0 else -5
        c.line([(sx, by - 58), (sx + lean, by - 118)], (218, 166, 44, 255), 3.2)
        c.ell(sx + lean, by - 122, 5.5, 11, (250, 210, 74, 255))
    # Sunlit village shade tree behind field
    tx = w * 0.50
    c.rrect(tx - 8, by - 160, tx + 8, by - 112, 3, (128, 84, 50, 255))
    c.ell(tx, by - 178, 48, 36, (44, 146, 86, 255))
    c.ell(tx - 24, by - 166, 30, 26, (64, 166, 98, 255))
    c.ell(tx + 24, by - 168, 32, 26, (34, 132, 78, 255))
    # Bangla signboard ("ক্ষেত") placed cleanly at TOP above tree so foreground people never overlap it
    c.rrect(w / 2 - 68, 14, w / 2 + 68, 58, 12, (14, 128, 88, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('ক্ষেত', 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(14 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.22, pad=20)


def make_market_compact(w=360, h=315):
    """Bright clean Bangladeshi local market stall (বাজার) with striped canopy & golden baskets."""
    c = C(w, h, 2)
    wood = (162, 108, 62, 255); wood_d = (122, 78, 42, 255)
    c.rrect(30, 108, 48, h - 16, 4, wood)
    c.rrect(w - 48, 108, w - 30, h - 16, 4, wood)
    c.rrect(40, 192, w - 40, h - 16, 10, (238, 220, 188, 255), outline=wood_d, width=3)
    c.rect(40, 192, w - 40, 212, (194, 138, 86, 255))
    # 3 colorful produce baskets
    for bx, pcol in ((98, (242, 198, 72)), (180, (52, 168, 96)), (262, (232, 74, 70))):
        c.ell(bx, 178, 33, 21, pcol + (255,))
        c.ell(bx - 10, 172, 12, 9, mul(pcol, 1.15) + (255,))
        c.poly([(bx - 36, 180), (bx + 36, 180), (bx + 27, 206), (bx - 27, 206)], (196, 146, 86, 255))
        c.line([(bx - 34, 190), (bx + 34, 190)], (152, 106, 56, 255), 2.5)
    # Striped red-and-cream canopy
    n_stripes = 7
    sw = (w - 22) / n_stripes
    for i in range(n_stripes):
        x0 = 11 + i * sw; x1 = x0 + sw + 1
        col = (224, 62, 72, 255) if i % 2 == 0 else (252, 246, 232, 255)
        c.poly([(x0 + (12 if i == 0 else 0), 50), (x1 - (12 if i == n_stripes - 1 else 0), 50), (x1, 112), (x0, 112)], col)
        c.ell((x0 + x1) / 2, 112, sw / 2, 14, col)
    # Bangla signboard ("বাজার")
    c.rrect(w / 2 - 72, 6, w / 2 + 72, 50, 12, (14, 128, 88, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('বাজার', 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(6 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.24, pad=22)


def make_paddy_sheaf(h=160):
    """Golden harvest paddy sheaf held by a farmer."""
    w = int(h * 0.72); c = C(w, h, 2); cx = w / 2
    for ang in (-26, -16, -7, 0, 8, 17, 26):
        rad = math.radians(ang)
        x0 = cx - math.sin(rad) * 12; y0 = h - 14
        x1 = cx + math.sin(rad) * (h * 0.62); y1 = h * 0.14 + abs(ang) * 0.55
        c.line([(x0, y0), (x1, y1)], (218, 164, 46, 255), 4.5)
        for s in (0.68, 0.80, 0.92):
            c.ell(lerp(x0, x1, s), lerp(y0, y1, s), 6.5, 11, (246, 204, 72, 255))
    c.rrect(cx - 22, h * 0.62, cx + 22, h * 0.72, 5, (186, 52, 54, 255))
    return c.out()


def make_safety_helmet(w=96):
    """Yellow industrial worker safety helmet sprite."""
    h = int(w * 0.62); c = C(w, h, 2); cx = w / 2
    c.ell(cx, h * 0.66, w * 0.38, h * 0.50, (246, 194, 38, 255), outline=(196, 142, 18, 255), width=2.8)
    c.rect(cx - w * 0.44, h * 0.62, cx + w * 0.44, h * 0.86, (0, 0, 0, 0))
    c.rrect(cx - w * 0.45, h * 0.56, cx + w * 0.45, h * 0.74, 7, (230, 172, 24, 255))
    c.rrect(cx - w * 0.10, h * 0.16, cx + w * 0.10, h * 0.58, 5, (255, 224, 96, 255))
    return c.out()


def make_harvest_basket(w=120, h=96):
    """Woven Bangladeshi bamboo basket brimming with golden harvest grain."""
    c = C(w, h, 2); cx = w / 2
    c.ell(cx, h * 0.42, w * 0.40, h * 0.28, (246, 206, 76, 255))
    c.ell(cx - 16, h * 0.36, 18, 13, (255, 226, 110, 255))
    c.ell(cx + 16, h * 0.38, 16, 12, (230, 182, 54, 255))
    c.poly([(cx - w * 0.44, h * 0.44), (cx + w * 0.44, h * 0.44),
            (cx + w * 0.32, h * 0.88), (cx - w * 0.32, h * 0.88)], (196, 142, 78, 255))
    c.line([(cx - w * 0.41, h * 0.58), (cx + w * 0.41, h * 0.58)], (152, 102, 50, 255), 3.5)
    c.line([(cx - w * 0.36, h * 0.73), (cx + w * 0.36, h * 0.73)], (152, 102, 50, 255), 3.5)
    c.rrect(cx - w * 0.46, h * 0.40, cx + w * 0.46, h * 0.49, 5, (166, 114, 58, 255))
    return with_shadow(c.out(), blur=10, off=(0, 6), alpha=0.22, pad=12)


def make_state_seal(sz=300):
    """Impartial Bangladesh State Crest medallion (রাষ্ট্র)."""
    c = C(sz, sz + 60, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.43
    c.ell(cx, cy, R + 9, R + 9, GOLD)
    c.ell(cx, cy, R, R, (10, 112, 78, 255))
    c.ell(cx, cy, R - 13, R - 13, None, outline=(255, 232, 160, 210), width=3)
    emblem(c, cx, cy, R * 0.72, GOLD)
    c.rrect(sz * 0.16, sz - 4, sz * 0.84, sz + 52, 24, (8, 86, 60, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('রাষ্ট্র', 36, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(sz / 2 - ts.width / 2), int(sz - 4 + (56 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.28, pad=20)


def make_sector_card(kind, label, accent, w=304, h=392):
    """High-craft institutional card for Scene 3: বিদ্যুৎ (Power), রেলওয়ে (Railways), ব্যাংক (National Bank)."""
    c = C(w, h, 2)
    cx = w / 2
    grad_rrect(c, 8, 8, w - 8, h - 8, 24,
               [(0, (254, 253, 248, 255)), (0.65, (242, 248, 252, 255)), (1, (228, 238, 242, 255))])
    c.rrect(8, 8, w - 8, h - 8, 24, None, outline=GOLD, width=4)
    c.rrect(15, 15, w - 15, h - 15, 18, None, outline=accent + (140,), width=2.2)

    # Soft sky/sunlit showcase circle inside upper portion of card
    iy = 158
    c.ell(cx, iy, 106, 106, accent + (24,), outline=accent + (90,), width=2.5)
    c.ell(cx, iy, 88, 88, (255, 252, 242, 210))

    if kind == 'power':
        # Sunlit high-voltage transmission tower + glowing golden lightning bolt
        py_top, py_bot = iy - 76, iy + 80
        steel = (66, 92, 122, 255)
        c.line([(cx, py_top), (cx - 42, py_bot)], steel, 5)
        c.line([(cx, py_top), (cx + 42, py_bot)], steel, 5)
        # Crossarms
        c.line([(cx - 56, iy - 34), (cx + 56, iy - 34)], steel, 5)
        c.line([(cx - 68, iy + 4), (cx + 68, iy + 4)], steel, 5)
        # Insulators
        for ix, iy_ in ((cx - 54, iy - 24), (cx + 54, iy - 24), (cx - 66, iy + 14), (cx + 66, iy + 14)):
            c.rrect(ix - 5, iy_ - 8, ix + 5, iy_ + 8, 3, (124, 184, 230, 255))
        # Lattice cross-bracing
        c.line([(cx - 24, iy + 22), (cx + 32, iy + 62)], steel, 3)
        c.line([(cx + 24, iy + 22), (cx - 32, iy + 62)], steel, 3)
        c.line([(cx - 36, py_bot), (cx + 36, py_bot)], steel, 6)
        # Radiant golden lightning bolt emblem centered boldly in front
        c.ell(cx, iy + 6, 36, 36, (255, 232, 140, 175))
        bolt = [(cx + 8, iy - 32), (cx - 20, iy + 8), (cx - 2, iy + 8),
                (cx - 12, iy + 46), (cx + 22, iy + 2), (cx + 3, iy + 2)]
        c.poly(bolt, (242, 172, 24, 255))
        c.line(bolt + [bolt[0]], (176, 108, 12, 255), 2.2)

    elif kind == 'rail':
        # Gleaming perspective railway tracks + sleek green-and-red Bangladesh passenger train!
        ty = iy + 62
        # Perspective tracks & sleepers
        for sy, sw_ in ((ty + 18, 92), (ty + 8, 76), (ty - 2, 62)):
            c.rrect(cx - sw_, sy - 3, cx + sw_, sy + 3, 2, (132, 102, 74, 255))
        c.line([(cx - 62, ty + 24), (cx - 32, ty - 14)], (110, 122, 136, 255), 5)
        c.line([(cx + 62, ty + 24), (cx + 32, ty - 14)], (110, 122, 136, 255), 5)
        # Sleek modern train front coach (Bangladesh green & red livery)
        c.rrect(cx - 56, iy - 64, cx + 56, ty - 2, 22, (14, 132, 86, 255), outline=(8, 86, 56, 255), width=3)
        # Roof cap + overhead catenary arch
        c.rrect(cx - 44, iy - 74, cx + 44, iy - 58, 8, (226, 234, 238, 255))
        # Large panoramic cab windshield
        grad_rrect(c, cx - 44, iy - 48, cx + 44, iy - 4, 12,
                   [(0, (136, 206, 246, 255)), (1, (222, 244, 255, 255))])
        c.rrect(cx - 44, iy - 48, cx + 44, iy - 4, 12, None, outline=(36, 66, 86, 255), width=2.5)
        # Iconic Bangladesh crimson stripe + gold trim
        c.rect(cx - 56, iy + 8, cx + 56, iy + 24, (224, 52, 64, 255))
        c.rect(cx - 56, iy + 24, cx + 56, iy + 29, GOLD)
        # Twin glowing golden headlights + bumper
        c.ell(cx - 32, iy + 42, 11, 11, (255, 238, 146, 255), outline=(218, 160, 38, 255), width=2.5)
        c.ell(cx + 32, iy + 42, 11, 11, (255, 238, 146, 255), outline=(218, 160, 38, 255), width=2.5)
        c.rrect(cx - 20, iy + 36, cx + 20, iy + 48, 4, (54, 66, 78, 255))

    elif kind == 'bank':
        # Classical sunlit National Bank building with columns, pediment & Bangla Taka (৳) crest
        by = iy + 78
        stone = (244, 238, 224, 255); shade = (206, 196, 178, 255); roof = (38, 86, 148, 255)
        # Stepped marble stairs
        c.rrect(cx - 84, by - 14, cx + 84, by, 4, stone, outline=shade, width=2)
        c.rrect(cx - 72, by - 26, cx + 72, by - 12, 4, (250, 246, 236, 255), outline=shade, width=2)
        # Main bank hall behind columns
        c.rect(cx - 64, iy - 16, cx + 64, by - 26, (214, 224, 236, 255))
        # Arched vault doorway
        c.rrect(cx - 20, by - 72, cx + 20, by - 26, 20, (54, 82, 118, 255), outline=GOLD, width=2.5)
        # 4 classical marble pillars
        for px in (cx - 56, cx - 24, cx + 24, cx + 56):
            c.rrect(px - 8, iy - 14, px + 8, by - 26, 3, stone, outline=(176, 168, 152, 255), width=2)
            c.rect(px - 11, iy - 18, px + 11, iy - 11, stone)
            c.rect(px - 11, by - 32, px + 11, by - 26, stone)
        # Entablature & classical triangular pediment
        c.rrect(cx - 76, iy - 28, cx + 76, iy - 14, 3, stone, outline=GOLD, width=2)
        c.poly([(cx - 82, iy - 28), (cx + 82, iy - 28), (cx, iy - 78)], roof)
        c.poly([(cx - 62, iy - 34), (cx + 62, iy - 34), (cx, iy - 68)], (246, 240, 226, 255))
        # Golden Taka (৳) coin medallion in pediment!
        c.ell(cx, iy - 46, 17, 17, GOLD, outline=(182, 126, 22, 255), width=2)
        c.text((cx, iy - 37), '৳', 24, (255, 255, 255, 255), anchor='ms')

    # Clean Bangla label pill at bottom of card
    c.rrect(26, h - 94, w - 26, h - 28, 28, accent + (255,), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite(label, 36, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 94 + (66 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.25, pad=18)


def make_coop_hall(w=580, h=340):
    """Welcoming sunlit Bangladeshi Co-operative Society House (সমবায় সমিতি)."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 18
    # Main sunlit cream-stone civic house
    c.rrect(58, 128, w - 58, by, 10, (250, 245, 234, 255), outline=(186, 176, 158, 255), width=3)
    # Warm foundation plinth
    c.rrect(44, by - 26, w - 44, by, 6, (194, 184, 164, 255), outline=(154, 144, 128, 255), width=2.5)
    # Sloped Bangladeshi emerald-green roof with golden ridge trim
    c.poly([(22, 134), (w - 22, 134), (w - 82, 54), (82, 54)], (14, 126, 86, 255))
    c.poly([(36, 130), (w - 36, 130), (w - 86, 62), (86, 62)], (22, 148, 102, 255))
    c.rrect(76, 46, w - 76, 60, 6, GOLD)
    # Central triangular gable with golden unity/harvest crest
    c.poly([(cx - 118, 134), (cx + 118, 134), (cx, 38)], (248, 242, 228, 255))
    c.line([(cx - 122, 134), (cx, 36), (cx + 122, 134)], (10, 96, 66, 255), 8)
    c.ell(cx, 94, 24, 24, GOLD, outline=(168, 118, 24, 255), width=2.5)
    c.poly(star_pts(cx, 94, 14), (10, 104, 72, 255))
    # Welcoming arched central doors + 4 sunlit veranda pillars + warm windows
    c.rrect(cx - 46, by - 132, cx + 46, by - 26, 42, (152, 102, 58, 255), outline=GOLD, width=3)
    c.line([(cx, by - 130), (cx, by - 26)], (108, 70, 38, 255), 3)
    for px in (92, 166, w - 166, w - 92):
        c.rrect(px - 9, 136, px + 9, by - 26, 3, (242, 236, 222, 255), outline=(182, 174, 158, 255), width=2)
    for wx in (118, w - 178):
        c.rrect(wx, by - 122, wx + 60, by - 64, 8, (164, 218, 248, 255), outline=(92, 128, 146, 255), width=2.5)
        c.line([(wx + 30, by - 122), (wx + 30, by - 64)], (255, 255, 255, 220), 2)
        c.line([(wx, by - 93), (wx + 60, by - 93)], (255, 255, 255, 220), 2)
    # Crisp Bangla signboard ("সমবায় সমিতি")
    c.rrect(cx - 154, 128, cx + 154, 180, 14, (8, 96, 68, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('সমবায় সমিতি', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(128 + (52 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=22)


def make_shared_harvest_mound(w=330, h=200):
    """Shared co-operative golden harvest mound: 3 brimming woven baskets + tied paddy sheaves."""
    c = C(w, h, 2); cx = w / 2; by = h - 16
    # Soft golden circular cooperative mat
    c.ell(cx, by - 12, 152, 28, (244, 206, 98, 215), outline=GOLD, width=3.5)
    # Back center golden grain pile
    c.ell(cx, by - 78, 92, 58, (246, 204, 72, 255))
    c.ell(cx - 28, by - 92, 40, 26, (254, 224, 108, 255))
    c.ell(cx + 26, by - 88, 38, 24, (234, 184, 52, 255))
    # 3 overflowing baskets in front (left, center, right)
    for bx, by_o, sc in ((cx - 82, by - 18, 0.85), (cx + 82, by - 18, 0.85), (cx, by - 6, 1.0)):
        bw = 62 * sc; bh = 46 * sc
        c.ell(bx, by_o - bh * 0.92, bw * 0.92, bh * 0.56, (248, 210, 78, 255))
        c.poly([(bx - bw, by_o - bh * 0.84), (bx + bw, by_o - bh * 0.84),
                (bx + bw * 0.72, by_o), (bx - bw * 0.72, by_o)], (196, 142, 78, 255))
        c.line([(bx - bw * 0.9, by_o - bh * 0.54), (bx + bw * 0.9, by_o - bh * 0.54)], (148, 98, 48, 255), 3)
        c.rrect(bx - bw * 1.04, by_o - bh * 0.92, bx + bw * 1.04, by_o - bh * 0.74, 4, (164, 112, 56, 255))
    return with_shadow(c.out(), blur=14, off=(0, 8), alpha=0.25, pad=18)


def make_small_shop(w=460, h=480):
    """Charming bright Bangladeshi small neighborhood shop (নিজের দোকান) with awning, shelves & counter."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 18
    # Main sunlit warm cream-and-terracotta shop body
    c.rrect(28, 72, w - 28, by, 14, (252, 246, 234, 255), outline=(186, 170, 146, 255), width=3.5)
    # Warm roof parapet band
    c.rrect(20, 48, w - 20, 86, 10, (14, 118, 84, 255), outline=GOLD, width=3)
    # Bright open interior display wall with 3 wooden shelves of colorful jars, boxes & folded fabric
    c.rrect(48, 176, w - 48, by - 122, 8, (255, 250, 236, 255), outline=(196, 176, 144, 255), width=2.5)
    shelf_cols = [
        [(230, 84, 78), (242, 186, 56), (56, 168, 112), (62, 134, 210), (226, 132, 62)],
        [(64, 152, 136), (236, 114, 86), (244, 200, 74), (146, 98, 184), (48, 128, 198)],
    ]
    for s_idx, sy in enumerate((234, 296)):
        c.rect(52, sy, w - 52, sy + 8, (168, 118, 68, 255))
        for j, col in enumerate(shelf_cols[s_idx]):
            ix = 68 + j * 68
            c.rrect(ix, sy - 42, ix + 48, sy, 8, col + (255,), outline=(255, 255, 255, 160), width=2)
            c.rrect(ix + 8, sy - 48, ix + 40, sy - 40, 3, (238, 224, 194, 255))
    # Wooden front counter + small golden brass balance scale & red ledger book (হালখাতা)
    c.rrect(44, by - 120, w - 44, by - 14, 8, (194, 138, 84, 255), outline=(138, 92, 48, 255), width=3)
    c.rrect(36, by - 128, w - 36, by - 108, 6, (226, 174, 112, 255), outline=(146, 98, 52, 255), width=2.5)
    # Red ledger book on left of counter + brass mini scale on right
    c.rrect(74, by - 146, 144, by - 126, 4, (214, 54, 66, 255), outline=GOLD, width=2)
    c.rect(318, by - 166, 326, by - 128, GOLD)
    c.line([(292, by - 162), (352, by - 162)], GOLD, 4)
    c.ell(294, by - 142, 16, 7, (232, 178, 54, 255))
    c.ell(350, by - 142, 16, 7, (232, 178, 54, 255))
    # Crisp green-and-cream striped shop awning
    n_st = 8; sw = (w - 32) / n_st
    for i in range(n_st):
        x0 = 16 + i * sw; x1 = x0 + sw + 1
        col = (16, 142, 98, 255) if i % 2 == 0 else (254, 248, 236, 255)
        c.poly([(x0 + (10 if i == 0 else 0), 116), (x1 - (10 if i == n_st - 1 else 0), 116),
                (x1, 174), (x0, 174)], col)
        c.ell((x0 + x1) / 2, 174, sw / 2, 13, col)
    # Bold Bangla signboard ("নিজের দোকান")
    c.rrect(cx - 146, 56, cx + 146, 110, 14, (8, 92, 66, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('নিজের দোকান', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(56 + (54 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.25, pad=20)


def make_family_business(w=460, h=480):
    """Bright Bangladeshi family business & fenced green land patch (পরিবারের ব্যবসা)."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 18
    # Main warm brick-and-ivory family enterprise building
    c.rrect(28, 96, w - 82, by, 14, (248, 242, 232, 255), outline=(182, 168, 148, 255), width=3.5)
    # Warm terracotta-blue gable roof
    c.poly([(14, 102), (w - 68, 102), (w - 104, 44), (50, 44)], (46, 104, 176, 255))
    c.rrect(46, 38, w - 100, 50, 5, GOLD)
    # Large sunlit glass enterprise showcase window (displaying neatly packed boxes & craft goods)
    grad_rrect(c, 52, 146, w - 196, by - 116, 12,
               [(0, (192, 230, 252, 255)), (1, (244, 250, 255, 255))])
    c.rrect(52, 146, w - 196, by - 116, 12, None, outline=(62, 102, 148, 255), width=3)
    # Stacked neat delivery/enterprise boxes inside window
    c.rrect(72, by - 178, 144, by - 122, 6, (236, 174, 78, 255), outline=(176, 120, 42, 255), width=2.5)
    c.rrect(152, by - 166, 218, by - 122, 6, (56, 162, 118, 255), outline=(28, 118, 82, 255), width=2.5)
    c.rrect(98, by - 224, 172, by - 178, 6, (226, 98, 92, 255), outline=(174, 58, 54, 255), width=2.5)
    # Welcoming wooden entrance door on right of building
    c.rrect(w - 174, by - 208, w - 102, by - 18, 10, (158, 104, 58, 255), outline=GOLD, width=2.5)
    c.rrect(w - 162, by - 192, w - 114, by - 128, 6, (186, 224, 246, 255))
    c.ell(w - 114, by - 102, 5.5, 5.5, GOLD)
    # Warm lower stone trim
    c.rect(30, by - 40, w - 84, by, (216, 206, 188, 255))

    # Neat fenced green land & flowering garden patch on right (symbolizing "নিজের জমি"!)
    c.rrect(w - 86, by - 78, w - 16, by, 10, (104, 182, 108, 255), outline=(66, 138, 76, 255), width=2.5)
    # Lush sunlit bush & golden flowers on own plot
    c.ell(w - 50, by - 88, 34, 28, (54, 158, 94, 255))
    c.ell(w - 34, by - 74, 22, 20, (76, 176, 108, 255))
    for fx, fy in ((w - 64, by - 92), (w - 44, by - 98), (w - 30, by - 82)):
        c.ell(fx, fy, 6, 6, (252, 214, 78, 255))
    # Crisp white-and-wood boundary picket fence
    for fx in range(w - 82, w - 16, 16):
        c.rrect(fx, by - 58, fx + 8, by - 6, 2, (248, 244, 234, 255), outline=(176, 164, 146, 255), width=1.5)
    c.rect(w - 86, by - 42, w - 14, by - 36, (242, 236, 224, 255))
    c.rect(w - 86, by - 22, w - 14, by - 16, (242, 236, 224, 255))

    # Bold Bangla signboard ("পরিবারের ব্যবসা")
    c.rrect(cx - 178, 56, cx + 132, 110, 14, (36, 94, 172, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('পরিবারের ব্যবসা', 32, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - 23 - ts.width / 2), int(56 + (54 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.25, pad=20)


def make_parcel(w=74, h=64):
    """Neatly tied golden-ribbon business parcel carried by family entrepreneur."""
    c = C(w, h, 2)
    c.rrect(8, 12, w - 8, h - 8, 8, (236, 182, 86, 255), outline=(176, 124, 42, 255), width=2.5)
    c.rect(w / 2 - 5, 12, w / 2 + 5, h - 8, (224, 62, 74, 255))
    c.rect(8, h / 2 - 4, w - 8, h / 2 + 6, (224, 62, 74, 255))
    c.ell(w / 2 - 8, 12, 9, 6, (224, 62, 74, 255))
    c.ell(w / 2 + 8, 12, 9, 6, (224, 62, 74, 255))
    return c.out()


# =====================================================================
# Scene 1 (0:00.000–0:09.587) — Constitution book open to Part II, Article 13 glowing
# =====================================================================
class S1_Article13Book(Scene):
    text = 'অনুচ্ছেদ ১৩'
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
        self.txt = make_art13_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (130, 242, 198), 0.86, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_BLUE, C_GREEN, C_GOLD)]
        rnd = random.Random(13)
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

        for key, t0 in (('head', 3.2), ('art13', 3.9), ('sub', 4.7)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art13':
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
# Scene 2 (0:10.000–0:19.567) — Factories, fields & markets in the hands of the people
# =====================================================================
class S2_PeoplesOwnership(Scene):
    text = 'মালিক জনগণ'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (124, 194, 242, 255)), (0.36, (198, 228, 248, 255)),
                          (0.60, (254, 244, 218, 255)), (1, (224, 232, 216, 255))])
        bg.alpha_composite(art.cloud_layer(seed=31).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 660, (255, 242, 196), 0.78, 1.6)
        # Lush sunlit midground horizon & warm civic ground
        blit(bg, vgrad(W, 790, [(0, (158, 202, 138, 255)), (0.28, (218, 224, 198, 255)), (1, (206, 206, 192, 255))]), 0, 1130)
        # Sunlit golden civic plaza arc under the people
        c = C(W, 240, 2)
        c.ell(540, 120, 485, 68, (244, 240, 226, 215), outline=GOLD, width=4)
        bg.alpha_composite(c.out(), (0, 1355))
        self.bg = bg.convert('RGB')

        # 3 production pillars across midground horizon: Factory (left), Fields (center), Market (right)
        self.factory = make_factory_compact(356, 324)
        self.fields = make_fields_panorama(356, 294)
        self.market = make_market_compact(356, 312)
        self.gear = edu.make_gear(92, teeth=10, color=(236, 180, 52), angle_deg=0)
        self.puff = soft_dot(28, (255, 255, 255), 0.65)

        # 5 diverse Bangladeshi citizens in foreground holding production in their hands
        p_farmer = art.make_person(400, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                                   top=(240, 234, 216), bottom=(22, 128, 86))
        p_woman1 = art.make_person(395, kind='sari', skin=art.SKINS[0],
                                   top=(232, 134, 52), bottom=(214, 68, 86), hs='bun', accent=(250, 214, 96))
        p_worker = art.make_person(405, kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22),
                                   top=(46, 118, 208), bottom=(44, 54, 74))
        worker_img = p_worker['img'].copy()
        helm = make_safety_helmet(88)
        worker_img.alpha_composite(helm, (int(p_worker['head'][0] - helm.width / 2), max(0, int(p_worker['head'][1] - helm.height * 1.16))))
        p_woman2 = art.make_person(395, kind='kameez', skin=art.SKINS[0],
                                   top=(20, 146, 110), bottom=(244, 236, 220), hs='long', accent=(250, 210, 90))
        p_merchant = art.make_person(400, kind='panjabi', skin=art.SKINS[3], hair=(34, 30, 28),
                                     top=(230, 178, 82), bottom=(240, 236, 226))

        self.paddy = make_paddy_sheaf(148)
        self.people = [
            (p_farmer['img'], 168, 1500, 0.55, True),
            (p_woman1['img'], 354, 1500, 0.78, False),
            (worker_img,      540, 1505, 1.00, False),
            (p_woman2['img'], 726, 1500, 1.22, False),
            (p_merchant['img'], 912, 1500, 1.44, False),
        ]

        self.badge = art10.make_plaque_c('উৎপাদন ও বণ্টন', C_GREEN, pw=440, ph=94)
        self.rays = rays_sprite(1160, 18, 34)
        self.glint = [art9.make_glint(13, col) for col in (C_BLUE, C_GOLD, C_GREEN)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 580, 720 - 580)

        # Midground panorama: Factory (left), Fields (center), Market (right)
        qf = ease_back((tl + 0.12) / 0.72, 1.18)
        if qf > 0.02:
            # Gentle clean white steam puffs from factory chimneys
            for k in range(3):
                s = (tl * 0.36 + k / 3.0) % 1.0
                for sx in (268, 304):
                    p = rs(self.puff, 0.5 + 0.8 * s)
                    blit(fr, fade(p, math.sin(math.pi * s) * 0.6 * clamp(qf)),
                         sx + 22 * s - p.width // 2, 835 - 92 * s - p.height // 2)
            sp = _sc(self.factory, qf * 0.94)
            blit(fr, _f(sp, clamp(qf * 1.4)), 200 - sp.width // 2, 1145 - sp.height + 20)
            if qf > 0.6:
                gr = self.gear.rotate(-tl * 40, resample=RES.BICUBIC)
                blit(fr, _f(gr, clamp((qf - 0.6) / 0.4)), 76 - gr.width // 2, 892 - gr.height // 2)

        qfl = ease_back((tl + 0.02) / 0.72, 1.18)
        if qfl > 0.02:
            sp = _sc(self.fields, qfl * 0.95)
            blit(fr, _f(sp, clamp(qfl * 1.4)), 540 - sp.width // 2, 1145 - sp.height + 18)

        qm = ease_back((tl - 0.12) / 0.72, 1.18)
        if qm > 0.02:
            sp = _sc(self.market, qm * 0.94)
            blit(fr, _f(sp, clamp(qm * 1.4)), 880 - sp.width // 2, 1145 - sp.height + 20)

        # Flowing luminous golden particles connecting factory, fields, and market directly to the people!
        if tl > 1.8:
            fa = clamp((tl - 1.8) / 0.6)
            sources = ((200, 1000), (540, 995), (880, 1000))
            for idx, (sx, sy) in enumerate(sources):
                for k in range(3):
                    s = (tl * 0.38 + idx * 0.25 + k / 3.0) % 1.0
                    px, py = bez((sx, sy), ((sx + 540) / 2, 1130), (lerp(240, 840, (idx + 0.5) / 3), 1300), s)
                    g = fade(self.glint[idx], math.sin(math.pi * s) * fa)
                    blit(fr, g, px - g.width // 2, py - g.height // 2)

        # 5 diverse citizens stepping proudly into the foreground
        for idx, (img, x, yb, t0, has_paddy) in enumerate(self.people):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + idx * 1.1) if a > 0.9 else 0
                fy = yb - img.height + (1 - a) * 90 + bob
                blit(fr, _f(img, clamp(a * 1.3)), x - img.width // 2, fy)
                if has_paddy:
                    blit(fr, _f(self.paddy, clamp(a * 1.3)), x + 30, fy + 88)

        # Floating Bangla ribbon safely below top caption plate
        qb = ease_back((tl - 2.15) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 665 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1040)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20.000–0:29.591) — State institutions: Power, Railways, Banks
# =====================================================================
class S3_StateOwnership(Scene):
    text = 'রাষ্ট্রীয় মালিকানা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 248, 254, 255)), (0.5, (236, 245, 242, 255)), (1, (222, 234, 230, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([110, 500, 970, 1360], outline=C_BLUE + (20,), width=18)
        d.ellipse([210, 600, 870, 1260], outline=GOLD[:3] + (26,), width=14)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        add_glow(bg, 540, 770, 680, (255, 244, 206), 0.88, 1.5)
        self.bg = bg.convert('RGB')

        # Elevated Bangladesh State Crest (রাষ্ট্র) at top-center
        self.state_seal = make_state_seal(292)

        # Horizontal golden institutional distribution bar (dots aligned exactly to x=196, 540, 884)
        bc = C(760, 64, 2)
        bc.rrect(24, 20, 736, 44, 10, (246, 242, 230, 255), outline=GOLD, width=3.5)
        bc.rect(34, 28, 726, 36, GOLD)
        for bx in (36, 380, 724):
            bc.ell(bx, 32, 9, 9, (12, 112, 78, 255))
        self.dist_bar = with_shadow(bc.out(), blur=12, off=(0, 8), alpha=0.22, pad=16)

        # 3 equal institutional cards: Power (বিদ্যুৎ), Railways (রেলওয়ে), Bank (ব্যাংক)
        card_specs = [
            ('power', 'বিদ্যুৎ',  C_GOLD,  196, 1.15),
            ('rail',  'রেলওয়ে', C_GREEN, 540, 1.50),
            ('bank',  'ব্যাংক',   C_BLUE,  884, 1.85),
        ]
        self.cards = [(make_sector_card(knd, lbl, col, 304, 392), cx, 1245, t0) for knd, lbl, col, cx, t0 in card_specs]
        self.card_glow = glow(220, 220, 110, 110, 100, (255, 224, 120), 0.58, 1.6)
        self.badge = art10.make_plaque_c('মূল খাত জনগণের কাজে', C_DEEP, pw=510, ph=92)
        self.rays = rays_sprite(1240, 20, 40)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        self.dot_gold = soft_dot(13, (255, 214, 92), 0.95)
        rnd = random.Random(35)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 400), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(16)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 620, 770 - 620)

        # State Crest (রাষ্ট্র) rises smoothly at upper center
        qs = ease_back((tl + 0.05) / 0.8, 1.25)
        if qs > 0.02:
            ss = _sc(self.state_seal, qs)
            blit(fr, _f(ss, clamp(qs * 1.4)), 540 - ss.width // 2, 745 - ss.height // 2 + 5 * math.sin(tl * 1.6))

        # Vertical stem from State Crest down to horizontal distribution bar
        ql = ease_out((tl - 0.70) / 0.65)
        if ql > 0.02:
            d = ImageDraw.Draw(fr)
            y_stem_end = int(lerp(905, 985, ql))
            d.line([(540, 905), (540, y_stem_end)], fill=(228, 168, 44, int(230 * ql)), width=8)
            blit(fr, _f(self.dist_bar, clamp(ql * 1.4)), 540 - self.dist_bar.width // 2, int(945 + (1 - ql) * 28))

        # 3 vertical golden conduit lines into the 3 sector cards + flowing energy pulses
        if tl > 1.05:
            d = ImageDraw.Draw(fr)
            for idx, (_, cx, cy, t0) in enumerate(self.cards):
                ma = clamp((tl - (t0 - 0.15)) / 0.4)
                if ma > 0.04:
                    y_end = int(lerp(985, 1055, ma))
                    d.line([(cx, 985), (cx, y_end)], fill=(228, 168, 44, int(220 * ma)), width=7)

        # 3 Institutional Sector Cards pop in cleanly on exact same row
        for idx, (img, cx, cy, t0) in enumerate(self.cards):
            qm = ease_back((tl - t0) / 0.65, 1.32)
            if qm > 0.02:
                sp = _sc(img, qm)
                bob = 4 * math.sin(tl * 1.8 + idx * 1.3) if qm > 0.95 else 0
                blit(fr, _f(sp, clamp(qm * 1.4)), cx - sp.width // 2, cy - sp.height // 2 + bob)
                if qm > 0.95:
                    pulse = 0.45 + 0.55 * math.sin(tl * 3.0 + idx * 2.0)
                    blit(fr, fade(self.card_glow, 0.35 * pulse), cx - 110, cy - 150 + bob)

        # Animated golden energy pulses travelling from রাষ্ট্র -> dist bar -> all 3 state sectors!
        if tl > 2.2:
            pa = clamp((tl - 2.2) / 0.5)
            for idx, cx in enumerate((196, 540, 884)):
                s = (tl * 0.55 + idx * 0.33) % 1.0
                if s < 0.35:
                    px, py = 540, lerp(905, 985, s / 0.35)
                elif s < 0.72:
                    px, py = lerp(540, cx, (s - 0.35) / 0.37), 985
                else:
                    px, py = cx, lerp(985, 1058, (s - 0.72) / 0.28)
                blit(fr, _f(self.dot_gold, pa), px - self.dot_gold.width // 2, py - self.dot_gold.height // 2)

        # Expanding golden civic ring when all 3 sectors are active
        tt = tl - 2.45
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.3)), (255, 228, 134), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 745 - rsp.height // 2)

        # Dignified summary ribbon below the 3 sector cards (y=1515, safely above bottom safe zone)
        qb = ease_back((tl - 2.75) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 1515 - sp.height // 2)

        if tl > 2.6:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.28
                x = 540 + r * math.cos(a); y = 800 + 0.62 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 980)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30.000–0:39.571) — Farmers working together in a co-operative society
# =====================================================================
class S4_CooperativeOwnership(Scene):
    text = 'সমবায় মালিকানা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (128, 198, 244, 255)), (0.36, (198, 230, 248, 255)),
                          (0.58, (254, 244, 214, 255)), (1, (226, 238, 206, 255))])
        bg.alpha_composite(art.cloud_layer(seed=44).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 720, 680, (255, 242, 192), 0.80, 1.6)
        # Rolling lush Bangladeshi paddy fields starting at y=1080
        blit(bg, vgrad(W, 840, [(0, (132, 194, 114, 255)), (0.28, (186, 212, 128, 255)),
                                (0.58, (226, 224, 184, 255)), (1, (206, 208, 186, 255))]), 0, 1080)
        # Subtle sunlit paddy field perspective rows
        fc = C(W, 260, 2)
        for rx in range(24, W, 30):
            fc.line([(rx, 130), (rx + (rx - 540) * 0.12, 220)], (228, 192, 74, 155), 3.5)
        bg.alpha_composite(fc.out(), (0, 1060))
        # Sunlit cooperative courtyard circle in foreground
        pc = C(W, 260, 2)
        pc.ell(540, 130, 470, 74, (246, 240, 222, 220), outline=GOLD, width=4.5)
        bg.alpha_composite(pc.out(), (0, 1345))
        self.bg = bg.convert('RGB')

        # Flanking palm trees for rural Bangladesh warmth
        self.palm_l = art.make_palm(h=620, seed=11, col=(34, 116, 74))
        self.palm_r = art.make_palm(h=600, seed=19, col=(30, 108, 70)).transpose(Image.FLIP_LEFT_RIGHT)

        # Welcoming Co-operative Society Hall (সমবায় সমিতি)
        self.hall = make_coop_hall(580, 340)
        # Shared golden cooperative harvest mound in center foreground
        self.harvest = make_shared_harvest_mound(330, 196)

        # 4 Bangladeshi farmers working together (men & women with paddy sheaves & woven harvest baskets)
        f1 = art.make_person(400, kind='lungi', skin=art.SKINS[2], hair=(28, 24, 22),
                             top=(242, 236, 218), bottom=(22, 126, 86))
        f2 = art.make_person(390, kind='sari', skin=art.SKINS[0],
                             top=(234, 132, 48), bottom=(214, 68, 86), hs='bun', accent=(250, 214, 96))
        f3 = art.make_person(400, kind='lungi', skin=art.SKINS[3], hair=(26, 24, 22),
                             top=(78, 144, 206), bottom=(156, 72, 68))
        f4 = art.make_person(390, kind='sari', skin=art.SKINS[1],
                             top=(20, 146, 108), bottom=(224, 168, 52), hs='long', accent=(255, 244, 186))

        self.paddy = make_paddy_sheaf(154)
        self.basket = make_harvest_basket(112, 90)
        self.farmers = [
            (f1['img'], 165, 1495, 0.55, 'paddy',  +34, 92),
            (f2['img'], 348, 1505, 0.85, 'basket', +22, 154),
            (f3['img'], 732, 1505, 1.15, 'paddy',  -118, 92),
            (f4['img'], 915, 1495, 1.45, 'basket', -116, 154),
        ]

        self.badge = art10.make_plaque_c('সবাই মিলে কাজ, সবার লাভ', C_GREEN, pw=540, ph=92)
        self.rays = rays_sprite(1180, 18, 36)
        self.glint = [art9.make_glint(14, col) for col in (C_GREEN, C_GOLD, C_TEAL)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 590, 720 - 590)

        # Gentle swaying flanking palm trees
        sway = 5 * math.sin(tl * 1.4)
        qp = clamp((tl + 0.15) / 0.7)
        blit(fr, _f(self.palm_l, qp), -125 + sway, 680)
        blit(fr, _f(self.palm_r, qp), W - self.palm_r.width + 125 - sway, 700)

        # Co-operative Society Hall rises solidly on midground horizon
        qh = ease_back((tl + 0.05) / 0.8, 1.18)
        if qh > 0.02:
            sp = _sc(self.hall, qh * 0.96)
            blit(fr, _f(sp, clamp(qh * 1.4)), 540 - sp.width // 2, 1145 - sp.height + 20)

        # Shared golden cooperative harvest mound rises in center courtyard
        qm = ease_back((tl - 1.65) / 0.75, 1.32)
        if qm > 0.02:
            sp = _sc(self.harvest, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), 540 - sp.width // 2, 1505 - sp.height + 8)

        # 4 farmers stepping warmly around the shared harvest
        for idx, (img, x, yb, t0, prop, dx, dy) in enumerate(self.farmers):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 2.0 + idx * 1.2) if a > 0.9 else 0
                fy = yb - img.height + (1 - a) * 90 + bob
                blit(fr, _f(img, clamp(a * 1.3)), x - img.width // 2, fy)
                pr = self.paddy if prop == 'paddy' else self.basket
                blit(fr, _f(pr, clamp(a * 1.3)), x + dx, fy + dy)

        # Radiant golden unity ring expanding around the cooperative circle
        tt = tl - 2.35
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(50, 480, ease_out(tt / 1.3)), (255, 224, 120), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 1270 - rsp.height // 2)

        # Shared golden benefit sparkles flowing cyclically between all 4 farmers & the Co-op Hall!
        if tl > 2.2:
            fa = clamp((tl - 2.2) / 0.6)
            for k in range(8):
                ang = tl * 0.95 + k * (2 * math.pi / 8)
                px = 540 + 365 * math.cos(ang)
                py = 1230 + 135 * math.sin(ang)
                g = fade(self.glint[k % 3], (0.55 + 0.45 * math.sin(tl * 3.0 + k)) * fa)
                blit(fr, g, px - g.width // 2, py - g.height // 2)

        # Floating Bangla motto ribbon safely below top caption plate
        qb = ease_back((tl - 2.25) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 660 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1050)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40.000–0:49.572) — Small shop & family business (Private Ownership)
# =====================================================================
class S5_PrivateOwnership(Scene):
    text = 'ব্যক্তিগত মালিকানা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (132, 198, 244, 255)), (0.36, (204, 232, 250, 255)),
                          (0.60, (254, 246, 224, 255)), (1, (226, 232, 220, 255))])
        bg.alpha_composite(art.cloud_layer(seed=57).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 660, (255, 244, 204), 0.78, 1.6)
        # Neighborhood leafy greenery hedge along horizon
        gc = C(W, 200, 2)
        for gx, gr in ((60, 74), (190, 62), (350, 56), (540, 68), (730, 58), (890, 66), (1020, 72)):
            gc.ell(gx, 130, gr, gr * 0.76, (94, 168, 110, 255))
            gc.ell(gx - 18, 140, gr * 0.65, gr * 0.55, (72, 146, 92, 255))
        bg.alpha_composite(gc.out(), (0, 1025))
        # Clean sunlit neighborhood stone walkway & courtyard
        blit(bg, vgrad(W, 690, [(0, (236, 230, 214, 255)), (0.28, (224, 218, 204, 255)), (1, (202, 198, 186, 255))]), 0, 1230)
        # Subtle stone tile lines on sunlit courtyard
        sc = C(W, 300, 2)
        sc.rect(0, 12, W, 20, (246, 240, 224, 255))
        sc.ell(540, 210, 470, 56, (246, 242, 230, 200), outline=GOLD, width=3.5)
        bg.alpha_composite(sc.out(), (0, 1300))
        self.bg = bg.convert('RGB')

        # Left Hero: Small Shop (নিজের দোকান); Right Hero: Family Business & Land (পরিবারের ব্যবসা)
        self.shop = make_small_shop(460, 480)
        self.biz = make_family_business(460, 480)

        # Warm Bangladeshi family standing proudly in front of their own shop & family business
        p_dad = art.make_person(400, kind='panjabi', skin=art.SKINS[2], hair=(28, 24, 22),
                                top=(244, 238, 222), bottom=(238, 236, 228))
        p_child = art.make_person(305, kind='shirt', skin=art.SKINS[0], hair=(26, 24, 22),
                                  top=(242, 178, 52), bottom=(44, 72, 118))
        p_mom = art.make_person(395, kind='sari', skin=art.SKINS[1],
                                top=(198, 66, 104), bottom=(22, 138, 102), hs='bun', accent=(250, 214, 96))
        self.parcel = make_parcel(74, 64)

        self.family = [
            (p_dad['img'],   290, 1525, 0.95, False),
            (p_child['img'], 540, 1530, 1.30, False),
            (p_mom['img'],   790, 1525, 1.60, True),
        ]

        self.badge = art10.make_plaque_c('নিজের দোকান • ব্যবসা • জমি', C_GOLD, pw=580, ph=92)
        self.rays = rays_sprite(1160, 18, 36)
        self.glint = [art9.make_glint(14, col) for col in (C_GOLD, C_GREEN, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 580, 720 - 580)

        # Left small shop glides in smoothly from left
        ql = ease_out((tl + 0.12) / 0.78)
        if ql > 0.02:
            sx = int(285 - (1 - ql) * 140)
            blit(fr, _f(self.shop, clamp(ql * 1.5)), sx - self.shop.width // 2, 1355 - self.shop.height)

        # Right family business & land glides in smoothly from right
        qr = ease_out((tl - 0.05) / 0.78)
        if qr > 0.02:
            bx = int(795 + (1 - qr) * 140)
            blit(fr, _f(self.biz, clamp(qr * 1.5)), bx - self.biz.width // 2, 1355 - self.biz.height)

        # Proud family members step warmly into foreground
        for idx, (img, x, yb, t0, has_parcel) in enumerate(self.family):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + idx * 1.2) if a > 0.9 else 0
                fy = yb - img.height + (1 - a) * 95 + bob
                blit(fr, _f(img, clamp(a * 1.3)), x - img.width // 2, fy)
                if has_parcel:
                    blit(fr, _f(self.parcel, clamp(a * 1.3)), x - 62, fy + 160)

        # Golden ownership summary ribbon safely below top caption plate
        qb = ease_back((tl - 2.15) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 660 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        # Gentle rising golden prosperity sparkles around shop & family business
        if tl > 2.3:
            sa = clamp((tl - 2.3) / 0.5)
            for k in range(6):
                s = (tl * 0.36 + k / 6.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 145 + k * 158 - g.width // 2, 1140 - 150 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1060)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50.000–0:59.626) — Constitution book on THREE word-pillars (Ep16 teaser)
# =====================================================================
class S6_ThreePillarsClosing(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৪'
    G = 1800
    XS = [220, 540, 860]
    YP = [1310, 1455, 1310]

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
            add_glow(bg, x, G + 6, 170, (30, 40, 40), 0.3, 1.4, ry=18)
        self.bg = bg.convert('RGB')

        # 3 classical fluted marble pillars supporting the Constitution book
        self.pil = tone(art9.make_pillar(220, 740, 1), 0.98, 0.9, 1.02, 0.9)
        sc_ = C(960, 90, 2)
        sc_.rrect(30, 18, 930, 62, 6, (244, 240, 230, 255)); sc_.rect(30, 18, 930, 24, (255, 255, 255, 255))
        sc_.rect(30, 56, 930, 62, (200, 194, 180, 255)); sc_.rect(30, 38, 930, 41, GOLD)
        self.slab = with_shadow(sc_.out(), blur=12, off=(0, 10), alpha=0.28, pad=30)

        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.70), int(bk.height * 0.70)), RES.LANCZOS)
        self.bpos = (540 - (60 + 230) * 0.70, 1016 - (60 + 620) * 0.70)

        # 3 ownership pillars: রাষ্ট্রীয় • সমবায় • ব্যক্তিগত
        pillar_words = [
            ('রাষ্ট্রীয়',   C_BLUE),
            ('সমবায়',     C_GREEN),
            ('ব্যক্তিগত', C_GOLD),
        ]
        self.pq = [art10.make_plaque_c(word, col, 300, 112) for word, col in pillar_words]
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for _, col in pillar_words]
        rnd = random.Random(15)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(230, 340), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(20)]

    def render(self, tl):
        tn = self.tn(tl); G = self.G
        fr = self.bg.convert('RGBA')
        ga = clamp((tl - 2.9) / 1.0)
        if ga > 0:
            blit(fr, fade(self.gl, ga * (0.88 + 0.12 * math.sin(tl * 1.8))), 540 - 460, 800 - 460)
            blit(fr, fade(self.rays, ga), 540 - 650, 800 - 650)

        for i, x in enumerate(self.XS):
            p = ease_out((tl - 0.15 - 0.22 * i) / 1.35)
            if p > 0.01:
                ys = int(30 + 740 * (1 - p))
                blit(fr, self.pil.crop((0, ys, self.pil.width, self.pil.height)), x - self.pil.width // 2, G - 770 + ys)
            ps = ease_back((tl - 1.75 - 0.28 * i) / 0.55, 1.5)
            if ps > 0.02:
                sp = rs(self.pq[i], ps)
                blit(fr, sp, x - sp.width // 2, self.YP[i] - sp.height // 2)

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
    S1_Article13Book,
    S2_PeoplesOwnership,
    S3_StateOwnership,
    S4_CooperativeOwnership,
    S5_PrivateOwnership,
    S6_ThreePillarsClosing,
]
