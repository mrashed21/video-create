"""Constitution Episode 17 — Article 15 (মৌলিক চাহিদা)
6 scenes strictly frame-synced to input.srt:
  1) 00:00:00.000 --> 00:00:09.605  (অনুচ্ছেদ ১৫)
  2) 00:00:10.000 --> 00:00:19.596  (জীবনযাত্রার মান)
  3) 00:00:20.000 --> 00:00:29.591  (খাদ্য, বস্ত্র, বাসস্থান, শিক্ষা, চিকিৎসা)
  4) 00:00:30.000 --> 00:00:39.606  (কাজের অধিকার, বিশ্রাম)
  5) 00:00:40.000 --> 00:00:49.604  (সামাজিক নিরাপত্তা)
  6) 00:00:50.000 --> 00:00:59.592  (পরের পর্ব: অনুচ্ছেদ ১৬)
Bangla-only on-screen text, zero English, series continuity with Episodes 11–16."""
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
# Shared High-Craft Vector Icon Drawer for the 5 Basic Necessities
# =====================================================================
def draw_necessity_icon(c, kind, cx, cy, k=1.0):
    """Draw unmistakable, bright, supersampled iconography for খাদ্য/বস্ত্র/বাসস্থান/শিক্ষা/চিকিৎসা."""
    f = lambda x, y: (cx + x * k, cy + y * k)

    if kind == 'food':
        # Wholesome steaming rice bowl + golden wheat/paddy stalks + fresh fruit
        # Golden rice mound inside bowl
        c.ell(*f(0, -4), 48 * k, 28 * k, (254, 248, 232, 255), outline=(228, 206, 162, 255), width=2.2 * k)
        c.ell(*f(-14, -12), 18 * k, 12 * k, (255, 255, 248, 255))
        c.ell(*f(16, -10), 16 * k, 11 * k, (252, 244, 224, 255))
        # Subtle warm rising steam curves
        for sx in (-20, 0, 20):
            c.line([f(sx, -34), f(sx + 5, -46), f(sx - 2, -56)], (236, 184, 72, 210), max(2, 3.4 * k))
        # Ceramic terracotta-gold bowl
        c.poly([f(-54, -2), f(54, -2), f(38, 42), f(-38, 42)], (224, 144, 42, 255))
        c.rrect(*f(-56, -8), *f(56, 4), 5 * k, (242, 174, 56, 255), outline=(176, 112, 24, 255), width=2 * k)
        c.rrect(*f(-28, 40), *f(28, 48), 4 * k, (186, 114, 28, 255))
        # Decorative golden rim band + small green leaf on side
        c.rect(*f(-46, 14), *f(46, 20), GOLD)
        c.ell(*f(44, -18), 11 * k, 16 * k, (52, 168, 96, 255))

    elif kind == 'cloth':
        # Crisp Bangladeshi shirt/kurta on wooden hanger + neatly folded woven cloth below
        # Wooden hanger hook & shoulders
        c.ell(*f(0, -56), 7 * k, 7 * k, None, outline=(176, 122, 62, 255), width=3 * k)
        c.line([f(0, -49), f(-42, -32)], (176, 122, 62, 255), 4 * k)
        c.line([f(0, -49), f(42, -32)], (176, 122, 62, 255), 4 * k)
        # Clean bright teal shirt / panjabi silhouette with golden collar & placket
        shirt = [f(-24, -34), f(24, -34), f(56, -12), f(44, 8), f(30, -2),
                 f(30, 44), f(-30, 44), f(-30, -2), f(-44, 8), f(-56, -12)]
        c.poly(shirt, (16, 146, 138, 255))
        c.line(shirt + [shirt[0]], (10, 98, 94, 255), 2.5 * k)
        # Collar V & golden button trim
        c.poly([f(-14, -34), f(14, -34), f(0, -14)], (254, 250, 238, 255))
        c.rect(*f(-4, -14), *f(4, 20), GOLD)
        # Bright folded red-gold cloth accent at bottom right
        c.rrect(*f(-34, 34), *f(34, 52), 6 * k, (230, 82, 86, 255), outline=GOLD, width=2 * k)

    elif kind == 'home':
        # Warm bright sunlit Bangladeshi cottage/home with sloped roof, glowing windows & arched door
        # Main cream walls
        c.rrect(*f(-46, -10), *f(46, 48), 6 * k, (252, 246, 234, 255), outline=(174, 162, 142, 255), width=2.5 * k)
        # Sloped emerald-green roof + chimney + golden ridge
        c.poly([f(-58, -6), f(58, -6), f(0, -56)], (14, 136, 92, 255))
        c.line([f(-58, -6), f(0, -56), f(58, -6)], (8, 92, 62, 255), 4.5 * k)
        c.ell(*f(0, -56), 6 * k, 6 * k, GOLD)
        # Welcoming arched wooden door + twin sunlit windows
        c.rrect(*f(-14, 10), *f(14, 48), 12 * k, (168, 112, 62, 255), outline=GOLD, width=2 * k)
        for wx in (-34, 20):
            c.rrect(*f(wx, 6), *f(wx + 16, 24), 3 * k, (255, 224, 116, 255), outline=(136, 118, 86, 255), width=1.8 * k)
        # Lush little green yard strip
        c.rrect(*f(-56, 44), *f(56, 54), 5 * k, (78, 168, 104, 255))

    elif kind == 'edu':
        # Bright open textbook + stacked colored books + golden glowing star/pencil
        # Stacked base book (emerald)
        c.rrect(*f(-48, 22), *f(48, 48), 6 * k, (16, 134, 92, 255), outline=GOLD, width=2 * k)
        c.rect(*f(-42, 30), *f(42, 40), (252, 248, 236, 255))
        # Open spread book on top (royal blue cover + bright cream pages)
        c.poly([f(-52, 18), f(0, 26), f(52, 18), f(46, -24), f(0, -14), f(-46, -24)], (44, 112, 204, 255))
        c.poly([f(-46, 14), f(-2, 21), f(-2, -16), f(-41, -24)], (254, 250, 240, 255))
        c.poly([f(46, 14), f(2, 21), f(2, -16), f(41, -24)], (254, 250, 240, 255))
        c.line([f(0, -16), f(0, 24)], (196, 184, 162, 255), 2.5 * k)
        for ly in (-10, 0, 10):
            c.line([f(-36, ly), f(-10, ly + 3)], (146, 168, 194, 255), 2.4 * k)
            c.line([f(10, ly + 3), f(36, ly)], (146, 168, 194, 255), 2.4 * k)
        # Radiant golden star of knowledge floating above the open book
        c.poly(star_pts(*f(0, -40), 16 * k), GOLD)

    elif kind == 'health':
        # Clean bright modern hospital building with bold red-and-white medical cross emblem
        c.rrect(*f(-48, -22), *f(48, 48), 8 * k, (252, 253, 255, 255), outline=(156, 178, 200, 255), width=2.6 * k)
        c.rrect(*f(-28, -50), *f(28, -18), 8 * k, (246, 250, 255, 255), outline=(156, 178, 200, 255), width=2.4 * k)
        # Bold crimson medical cross (+) on roof crest
        c.rrect(*f(-6, -44), *f(6, -22), 2.5 * k, (224, 52, 64, 255))
        c.rrect(*f(-17, -38), *f(17, -28), 2.5 * k, (224, 52, 64, 255))
        # Glass double entrance doors + bright clinic windows
        c.rrect(*f(-16, 14), *f(16, 48), 6 * k, (152, 212, 246, 255), outline=(66, 114, 162, 255), width=2 * k)
        c.line([f(0, 14), f(0, 48)], (255, 255, 255, 230), 2 * k)
        for wx in (-38, 22):
            c.rrect(*f(wx, -8), *f(wx + 16, 10), 3 * k, (166, 218, 248, 255), outline=(78, 122, 168, 255), width=1.8 * k)
        c.rect(*f(-52, 44), *f(52, 52), (56, 142, 198, 255))


# =====================================================================
# Custom Episode 17 Props (all built once in __init__)
# =====================================================================
def make_art15_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৫ (glowing royal-blue & gold) -> মৌলিক চাহিদা."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 15 pill (civic royal-blue + sovereign gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 260, w / 2 + 170, 352, 44, [(0, (54, 134, 232, 255)), (1, (26, 76, 162, 255))])
    c.rrect(w / 2 - 148, 266, w / 2 + 164, 346, 38, None, outline=(255, 236, 170, 255), width=2.8)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১৫', 54, (255, 255, 255, 255), anchor='ms')
    out['art15'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'মৌলিক চাহিদা', 52, (28, 48, 42, 255), anchor='ms')
    cols = (C_GOLD, C_TEAL, C_GREEN, C_BLUE, C_RED)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 2) * 44, 498, 12, 12, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 2) * 44, 498) for i in range(5)]
    return out


def make_fields_card(w=330, h=295):
    """Left panorama asset for Scene 2: Sunlit golden agricultural fields (কৃষি)."""
    c = C(w, h, 2); by = h - 16
    c.ell(w * 0.36, by - 46, 140, 86, (112, 184, 108, 255))
    c.ell(w * 0.70, by - 36, 130, 78, (90, 166, 94, 255))
    c.rrect(16, by - 80, w - 16, by, 16, (238, 198, 72, 255), outline=(196, 152, 42, 255), width=2.5)
    for row in range(4):
        ry = by - 74 + row * 17
        col = (246, 212, 86, 255) if row % 2 == 0 else (154, 198, 86, 255)
        c.rrect(24, ry, w - 24, ry + 11, 5, col)
    for sx in range(36, w - 32, 18):
        lean = 5 if (sx // 18) % 2 == 0 else -5
        c.line([(sx, by - 58), (sx + lean, by - 114)], (218, 166, 44, 255), 3.2)
        c.ell(sx + lean, by - 118, 5, 10, (250, 210, 74, 255))
    tx = w * 0.50
    c.rrect(tx - 7, by - 154, tx + 7, by - 110, 3, (128, 84, 50, 255))
    c.ell(tx, by - 172, 44, 34, (44, 146, 86, 255))
    c.ell(tx - 22, by - 160, 28, 24, (64, 166, 98, 255))
    c.rrect(w / 2 - 64, 14, w / 2 + 64, 58, 12, (14, 128, 88, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('কৃষি', 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(14 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=12, off=(0, 10), alpha=0.22, pad=18)


def make_factory_card(w=330, h=320):
    """Center panorama asset for Scene 2: Clean modern factory (শিল্প)."""
    c = C(w, h, 2); by = h - 16
    for sx in (226, 268):
        c.poly([(sx - 12, 38), (sx + 12, 38), (sx + 16, 148), (sx - 16, 148)], (206, 214, 222, 255))
        c.rect(sx - 14, 56, sx + 14, 68, (224, 62, 74, 255))
        c.rect(sx - 15, 76, sx + 15, 84, GOLD)
    c.rrect(20, 134, w - 20, by, 10, (244, 246, 250, 255), outline=(172, 186, 200, 255), width=3)
    for k in range(3):
        rx = 20 + k * 96
        c.poly([(rx, 138), (rx, 90), (rx + 96, 138)], (48, 104, 156, 255))
        c.poly([(rx + 7, 134), (rx + 7, 102), (rx + 80, 134)], (84, 144, 198, 255))
    c.rect(22, by - 28, w - 22, by, (60, 94, 130, 255))
    for row_y in (176, 228):
        for wx in (38, 102, 166, 230):
            c.rrect(wx, row_y, wx + 46, row_y + 38, 5, (162, 218, 250, 255), outline=(68, 106, 144, 255), width=2)
    c.rrect(w / 2 - 64, 122, w / 2 + 64, 166, 12, (36, 94, 166, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('শিল্প', 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(122 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=12, off=(0, 10), alpha=0.24, pad=18)


def make_growing_city(w=360, h=420):
    """Right panorama asset for Scene 2: Sunlit growing modern city skyline (আধুনিক শহর)."""
    c = C(w, h, 2); by = h - 16
    # Back sleek pale glass tower
    c.rrect(44, 118, 146, by, 8, (214, 232, 246, 255), outline=(146, 178, 206, 255), width=2.5)
    for ry in range(138, by - 24, 30):
        c.rect(56, ry, 134, ry + 14, (148, 202, 238, 255))
    # Tall central gleaming modern tower with spire & emerald accent
    c.rrect(126, 66, 244, by, 10, (246, 250, 254, 255), outline=(72, 124, 178, 255), width=3)
    c.rect(126, 66, 244, 86, (36, 104, 176, 255))
    c.rect(182, 34, 188, 66, GOLD)
    c.ell(185, 30, 7, 7, GOLD)
    for ry in range(104, by - 28, 32):
        for wx in (142, 176, 210):
            c.rrect(wx, ry, wx + 22, ry + 18, 3, (146, 208, 246, 255))
    # Right warm sunlit civic tower with green rooftop garden
    c.rrect(226, 148, 326, by, 8, (248, 242, 228, 255), outline=(176, 166, 148, 255), width=2.5)
    c.ell(276, 144, 34, 18, (54, 158, 96, 255))
    for ry in range(168, by - 24, 30):
        for wx in (242, 282):
            c.rrect(wx, ry, wx + 26, ry + 16, 3, (176, 220, 246, 255))
    # Lush sunlit trees at base of city
    for gx, gr in ((40, 24), (118, 22), (324, 26)):
        c.ell(gx, by - 12, gr, gr * 0.78, (54, 156, 94, 255))
    # Crisp Bangla label ("আধুনিক শহর") at top right
    c.rrect(w / 2 - 96, 6, w / 2 + 96, 50, 12, (12, 118, 86, 255), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite('আধুনিক শহর', 26, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(6 + (44 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.24, pad=20)


def make_necessity_card(kind, label, accent, w=304, h=332):
    """High-craft necessity showcase card for Scene 3."""
    c = C(w, h, 2); cx = w / 2
    grad_rrect(c, 8, 8, w - 8, h - 8, 24,
               [(0, (254, 253, 248, 255)), (0.65, (242, 248, 252, 255)), (1, (228, 238, 242, 255))])
    c.rrect(8, 8, w - 8, h - 8, 24, None, outline=GOLD, width=3.8)
    c.rrect(15, 15, w - 15, h - 15, 18, None, outline=accent + (140,), width=2.2)
    iy = 132
    c.ell(cx, iy, 92, 92, accent + (22,), outline=accent + (88,), width=2.4)
    c.ell(cx, iy, 78, 78, (255, 252, 244, 215))
    draw_necessity_icon(c, kind, cx, iy + 2, k=1.08)
    c.rrect(24, h - 86, w - 24, h - 24, 26, accent + (255,), outline=GOLD, width=2.8)
    im = c.out()
    ts = text_sprite(label, 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 86 + (62 - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.24, pad=16)


def make_necessity_medallion(kind, label, accent, sz=174):
    """Compact luminous circular symbol medallion for Scene 6 around the Constitution Book."""
    c = C(sz, sz + 48, 2)
    cx, cy, R = sz / 2, sz / 2, sz * 0.42
    c.ell(cx, cy, R + 7, R + 7, GOLD)
    c.ell(cx, cy, R, R, (254, 252, 246, 255))
    c.ell(cx, cy, R - 8, R - 8, accent + (22,), outline=accent + (165,), width=2.4)
    draw_necessity_icon(c, kind, cx, cy + 2, k=0.72)
    c.rrect(8, sz - 4, sz - 8, sz + 42, 20, accent + (255,), outline=GOLD, width=2.4)
    im = c.out()
    ts = text_sprite(label, 27, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(sz - 4 + (46 - ts.height) / 2)))
    return with_shadow(im, blur=12, off=(0, 8), alpha=0.25, pad=14)


def make_work_panel(w=456, h=700):
    """Left diptych panel for Scene 4: People productively busy at work (কাজের অধিকার)."""
    c = C(w, h, 2); cx = w / 2; by = h - 110
    grad_rrect(c, 10, 10, w - 10, h - 10, 26,
               [(0, (226, 240, 254, 255)), (0.55, (244, 248, 252, 255)), (1, (220, 230, 240, 255))])
    # Sunlit modern office/studio windows
    for wx in (44, 240):
        c.rrect(wx, 48, wx + 172, 224, 14, (176, 222, 250, 255), outline=(94, 128, 166, 255), width=3)
        c.line([(wx + 86, 48), (wx + 86, 224)], (255, 255, 255, 220), 2.5)
        c.line([(wx, 136), (wx + 172, 136)], (255, 255, 255, 220), 2.5)
    # Glowing golden fair-wage emblem (৳) in upper center
    c.ell(cx, 100, 36, 36, GOLD, outline=(255, 246, 204, 255), width=3)
    c.text((cx, 114), '৳', 44, (255, 255, 255, 255), anchor='ms')
    # Clean office floor
    c.rect(14, 385, w - 14, by + 12, (224, 226, 230, 255))
    # Frame border
    c.rrect(10, 10, w - 10, h - 10, 26, None, outline=C_BLUE + (225,), width=5)
    c.rrect(17, 17, w - 17, h - 17, 20, None, outline=GOLD, width=2.2)
    c.rrect(36, h - 94, w - 36, h - 26, 30, (36, 94, 176, 255), outline=GOLD, width=3)
    im = c.out()

    # Two productive Bangladeshi workers standing beside a bright work desk + laptop
    p1 = art.make_person(318, kind='kameez', skin=art.SKINS[0],
                         top=(22, 144, 108), bottom=(244, 236, 220), hs='long', accent=(250, 210, 90))
    p2 = art.make_person(325, kind='shirt', skin=art.SKINS[2], hair=(28, 24, 22),
                         top=(48, 118, 208), bottom=(44, 54, 76))
    im.alpha_composite(p1['img'], (int(cx - 100 - p1['img'].width / 2), int(by - p1['img'].height + 6)))
    im.alpha_composite(p2['img'], (int(cx + 100 - p2['img'].width / 2), int(by - p2['img'].height + 6)))

    # Clean foreground work desk with laptop & ledger in center
    dc = C(w, 260, 2)
    dc.rrect(cx - 118, 120, cx + 118, 138, 6, (186, 130, 78, 255), outline=(134, 88, 46, 255), width=2.5)
    dc.rrect(cx - 104, 138, cx - 88, 238, 4, (148, 98, 54, 255))
    dc.rrect(cx + 88, 138, cx + 104, 238, 4, (148, 98, 54, 255))
    dc.rrect(cx - 88, 138, cx + 88, 198, 4, (218, 168, 114, 255))
    # Sleek silver laptop + bright screen on desk
    dc.rrect(cx - 46, 62, cx + 46, 118, 6, (56, 72, 94, 255), outline=(146, 168, 194, 255), width=2.5)
    dc.rrect(cx - 38, 70, cx + 38, 110, 4, (164, 222, 252, 255))
    dc.rrect(cx - 56, 116, cx + 56, 124, 3, (176, 186, 198, 255))
    im.alpha_composite(dc.out(), (0, by - 236))

    ts = text_sprite('কাজের অধিকার', 36, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 94 + (68 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


def make_rest_family_panel(w=456, h=700):
    """Right diptych panel for Scene 4: Family resting & playing happily in a sunlit park (বিশ্রাম ও বিনোদন)."""
    c = C(w, h, 2); cx = w / 2; by = h - 110
    grad_rrect(c, 10, 10, w - 10, h - 10, 26,
               [(0, (124, 198, 246, 255)), (0.44, (206, 234, 252, 255)),
                (0.62, (254, 244, 212, 255)), (1, (204, 232, 186, 255))])
    # Warm golden afternoon sun & fluffy clouds
    c.ell(w * 0.78, 108, 46, 46, (255, 242, 182, 185))
    c.ell(w * 0.78, 108, 28, 28, (255, 222, 108, 255))
    for clx, cly, cr in ((120, 96, 32), (150, 100, 26), (96, 104, 22)):
        c.ell(clx, cly, cr, cr * 0.65, (255, 255, 255, 225))
    # Colorful joyful kite flying in the sunlit sky!
    kx, ky = 212, 152
    c.poly([(kx, ky - 34), (kx + 28, ky), (kx, ky + 34), (kx - 28, ky)], (236, 74, 82, 255))
    c.poly([(kx, ky - 34), (kx + 28, ky), (kx, ky)], (250, 206, 66, 255))
    c.line([(kx, ky - 34), (kx, ky + 34)], (255, 255, 255, 220), 2)
    c.line([(kx - 28, ky), (kx + 28, ky)], (255, 255, 255, 220), 2)
    c.line([(kx, ky + 34), (kx + 18, ky + 110), (cx + 10, by - 140)], (255, 255, 255, 190), 2)
    # Park greenery trees & soft grassy lawn
    c.rect(14, 355, w - 14, by + 12, (124, 192, 114, 255))
    c.ell(76, 322, 62, 54, (52, 156, 94, 255))
    c.ell(w - 72, 328, 66, 56, (44, 146, 88, 255))
    # Cozy wooden park bench in midground
    c.rrect(cx - 134, 376, cx + 134, 394, 5, (186, 126, 72, 255), outline=(132, 84, 42, 255), width=2)
    c.rrect(cx - 134, 404, cx + 134, 422, 5, (186, 126, 72, 255), outline=(132, 84, 42, 255), width=2)
    c.rrect(cx - 142, 434, cx + 142, 452, 6, (206, 146, 86, 255), outline=(132, 84, 42, 255), width=2.5)
    for lx in (cx - 118, cx + 104):
        c.rrect(lx, 452, lx + 14, 492, 3, (124, 78, 40, 255))
    # Frame border
    c.rrect(10, 10, w - 10, h - 10, 26, None, outline=C_GREEN + (225,), width=5)
    c.rrect(17, 17, w - 17, h - 17, 20, None, outline=GOLD, width=2.2)
    c.rrect(36, h - 94, w - 36, h - 26, 30, (14, 128, 88, 255), outline=GOLD, width=3)
    im = c.out()

    # Happy Bangladeshi family relaxing & playing together in the park!
    dad = art.make_person(315, kind='panjabi', skin=art.SKINS[2], hair=(28, 24, 22),
                          top=(244, 238, 222), bottom=(238, 236, 228))
    kid = art.make_person(235, kind='shirt', skin=art.SKINS[0], hair=(26, 24, 22),
                          top=(246, 182, 52), bottom=(44, 74, 122))
    mom = art.make_person(310, kind='sari', skin=art.SKINS[1],
                          top=(228, 122, 52), bottom=(214, 68, 86), hs='bun', accent=(250, 214, 96))
    im.alpha_composite(dad['img'], (int(cx - 120 - dad['img'].width / 2), int(by - dad['img'].height + 8)))
    im.alpha_composite(mom['img'], (int(cx + 120 - mom['img'].width / 2), int(by - mom['img'].height + 8)))
    im.alpha_composite(kid['img'], (int(cx - kid['img'].width / 2), int(by - kid['img'].height + 10)))

    # Bright colorful playground ball near child's feet
    bc = C(60, 60, 2)
    bc.ell(30, 30, 22, 22, (238, 76, 84, 255), outline=(255, 255, 255, 230), width=2.5)
    bc.ell(24, 24, 9, 9, (254, 214, 78, 255))
    im.alpha_composite(bc.out(), (int(cx + 26), int(by - 48)))

    ts = text_sprite('বিশ্রাম ও বিনোদন', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(h - 94 + (68 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.26, pad=20)


def make_state_helping_hand_seal(w=520, h=300):
    """Elevated Bangladesh State Crest (রাষ্ট্র) cradled warmly by sculpted golden helping hands."""
    c = C(w, h, 2); cx = w / 2; cy = 122; R = 96
    # Sculpted warm golden caring cradle / helping hands curving gracefully beside & beneath the State Crest
    for sg in (-1, 1):
        # Stylized protective open palm & wrist curving gently up around the State emblem
        palm = [
            (cx + sg * 14, cy + 122),
            (cx + sg * 92, cy + 114),
            (cx + sg * 164, cy + 68),
            (cx + sg * 194, cy + 6),
            (cx + sg * 170, cy - 6),
            (cx + sg * 138, cy + 48),
            (cx + sg * 84, cy + 84),
            (cx + sg * 16, cy + 92),
        ]
        c.poly(palm, (236, 182, 58, 255))
        c.line(palm + [palm[0]], (176, 122, 24, 255), 3)
        # Warm soft highlight along inner caring curve
        c.line([(cx + sg * 88, cy + 92), (cx + sg * 150, cy + 54), (cx + sg * 178, cy + 8)], (255, 238, 170, 230), 4)

    # Central Bangladesh State Crest medallion
    c.ell(cx, cy, R + 9, R + 9, GOLD)
    c.ell(cx, cy, R, R, (10, 112, 78, 255))
    c.ell(cx, cy, R - 12, R - 12, None, outline=(255, 232, 160, 215), width=2.8)
    emblem(c, cx, cy, R * 0.72, GOLD)
    # Clean State pill ("রাষ্ট্র") nestled inside the golden hands
    c.rrect(cx - 88, cy + 82, cx + 88, cy + 136, 24, (8, 86, 60, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('রাষ্ট্র', 34, (255, 255, 255), shadow=(0, 0, 0, 100))
    im.alpha_composite(ts, (int(cx - ts.width / 2), int(cy + 82 + (54 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.26, pad=18)


def make_walking_cane(h=185):
    """Polished warm wooden walking cane held gently by the elder in Scene 5."""
    w = 54; c = C(w, h, 2)
    c.line([(24, 30), (24, h - 10)], (146, 94, 48, 255), 9)
    c.ell(34, 28, 14, 16, None, outline=(146, 94, 48, 255), width=8)
    c.rect(28, 30, 52, 56, (0, 0, 0, 0))
    c.rrect(18, h - 18, 30, h - 8, 3, (58, 54, 52, 255))
    return c.out()


def make_small_notebook(w=58, h=70):
    """Bright neat schoolbook carried by the smiling orphan child in Scene 5."""
    c = C(w, h, 2)
    c.rrect(8, 8, w - 8, h - 8, 6, (44, 118, 212, 255), outline=GOLD, width=2.5)
    c.rect(14, 10, 19, h - 10, GOLD)
    c.rrect(25, 22, w - 16, 30, 3, (255, 255, 255, 235))
    return c.out()


# =====================================================================
# Scene 1 (0:00.000–0:09.605) — Constitution book open to Part II, Article 15 glowing
# =====================================================================
class S1_Article15Book(Scene):
    text = 'অনুচ্ছেদ ১৫'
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
        self.txt = make_art15_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (148, 206, 255), 0.88, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(14, c) for c in (C_GOLD, C_TEAL, C_GREEN, C_BLUE, C_RED)]
        rnd = random.Random(15)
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

        for key, t0 in (('head', 3.2), ('art15', 3.9), ('sub', 4.7)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art15':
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
                s = ((tl - 5.4 + i * 0.36) % 2.4) / 2.4
                g = fade(self.cg[i], (1 - s) * clamp((tl - 5.4) / 0.5))
                blit(fr, g, bx0 + dx - g.width / 2 + 12 * math.sin(s * 8 + i), by0 + dy - 320 * s - g.height / 2)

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
# Scene 2 (0:10.000–0:19.596) — Planned economic progress: fields, factories & growing city
# =====================================================================
class S2_PlannedEconomicProgress(Scene):
    text = 'জীবনযাত্রার মান'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (124, 194, 242, 255)), (0.36, (198, 228, 248, 255)),
                          (0.60, (254, 244, 218, 255)), (1, (224, 234, 218, 255))])
        bg.alpha_composite(art.cloud_layer(seed=27).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 680, (255, 242, 196), 0.78, 1.6)
        blit(bg, vgrad(W, 740, [(0, (158, 204, 140, 255)), (0.28, (222, 226, 206, 255)), (1, (206, 208, 194, 255))]), 0, 1180)
        self.bg = bg.convert('RGB')

        # Three ascending stages of planned progress across horizon: Fields -> Factory -> Growing City
        self.fields = make_fields_card(330, 295)
        self.factory = make_factory_card(330, 320)
        self.city = make_growing_city(350, 410)
        self.gear = edu.make_gear(82, teeth=10, color=(236, 180, 52), angle_deg=0)
        self.puff = soft_dot(26, (255, 255, 255), 0.65)

        # Clean foreground glass progress card base (y=1245..1525)
        cc = C(920, 260, 2)
        grad_rrect(cc, 10, 10, 910, 250, 22, [(0, (255, 255, 255, 232)), (1, (240, 248, 244, 232))])
        cc.rrect(10, 10, 910, 250, 22, None, outline=GOLD, width=3.5)
        for gy in (70, 125, 180):
            cc.line([(54, gy), (866, gy)], (210, 222, 218, 180), 2)
        cc.line([(54, 216), (866, 216)], (134, 152, 146, 220), 3.5)
        self.chart_bg = with_shadow(cc.out(), blur=14, off=(0, 10), alpha=0.22, pad=18)

        self.badge = art10.make_plaque_c('পরিকল্পিত অর্থনৈতিক অগ্রগতি', C_GREEN, pw=580, ph=90)
        self.rays = rays_sprite(1180, 18, 36)
        self.glint = [art9.make_glint(13, col) for col in (C_GREEN, C_GOLD, C_BLUE)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 590, 730 - 590)

        # Left: Agricultural fields (কৃষি)
        q1 = ease_back((tl + 0.12) / 0.72, 1.18)
        if q1 > 0.02:
            sp = _sc(self.fields, q1 * 0.94)
            blit(fr, _f(sp, clamp(q1 * 1.4)), 195 - sp.width // 2, 1205 - sp.height + 16)

        # Center: Modern factory (শিল্প) + steam puffs + spinning golden gear
        q2 = ease_back((tl - 0.02) / 0.72, 1.18)
        if q2 > 0.02:
            for k in range(3):
                s = (tl * 0.36 + k / 3.0) % 1.0
                for sx in (592, 628):
                    p = rs(self.puff, 0.5 + 0.8 * s)
                    blit(fr, fade(p, math.sin(math.pi * s) * 0.6 * clamp(q2)),
                         sx + 20 * s - p.width // 2, 910 - 85 * s - p.height // 2)
            sp = _sc(self.factory, q2 * 0.94)
            blit(fr, _f(sp, clamp(q2 * 1.4)), 520 - sp.width // 2, 1205 - sp.height + 18)
            if q2 > 0.6:
                gr = self.gear.rotate(-tl * 42, resample=RES.BICUBIC)
                blit(fr, _f(gr, clamp((q2 - 0.6) / 0.4)), 412 - gr.width // 2, 960 - gr.height // 2)

        # Right: Rising modern growing city (আধুনিক শহর)
        q3 = ease_out((tl - 0.14) / 0.85)
        if q3 > 0.02:
            sp = self.city
            blit(fr, _f(sp, clamp(q3 * 1.4)), 865 - sp.width // 2, int(1210 - sp.height + 18 + (1 - q3) * 110))

        # Foreground ascending planned-progress bar chart & golden growth arrow (y=1240..1520)
        qc = ease_out((tl - 0.85) / 0.75)
        if qc > 0.02:
            cx0 = 540 - self.chart_bg.width // 2
            cy0 = int(1242 + (1 - qc) * 50)
            blit(fr, _f(self.chart_bg, clamp(qc * 1.4)), cx0, cy0)

            # 5 ascending progress bars growing left-to-right
            d = ImageDraw.Draw(fr)
            bar_cols = (C_GREEN, C_TEAL, C_BLUE, C_GOLD, C_GREEN)
            bar_h_max = (48, 76, 108, 142, 174)
            base_y = cy0 + 18 + 214
            pts = []
            for k in range(5):
                bk = ease_out((tl - 1.25 - k * 0.22) / 0.65)
                bx = cx0 + 18 + 115 + k * 168
                bh = int(bar_h_max[k] * bk)
                if bh > 4:
                    d.rounded_rectangle([bx - 38, base_y - bh, bx + 38, base_y], radius=8, fill=bar_cols[k] + (240,))
                    d.rounded_rectangle([bx - 38, base_y - bh, bx + 38, base_y - bh + 8], radius=4, fill=(255, 240, 176, 220))
                pts.append((bx, base_y - max(8, bh) - 18))

            # Glowing rising golden arrow curving above the ascending bars!
            qa = clamp((tl - 2.2) / 0.85)
            if qa > 0.05:
                n_seg = len(pts) - 1
                prog = qa * n_seg
                draw_pts = [pts[0]]
                for i in range(n_seg):
                    if prog >= i + 1:
                        draw_pts.append(pts[i + 1])
                    elif prog > i:
                        t = prog - i
                        draw_pts.append((lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t)))
                if len(draw_pts) >= 2:
                    d.line(draw_pts, fill=(228, 158, 28, 255), width=8)
                    ex, ey = draw_pts[-1]
                    d.polygon([(ex + 16, ey - 8), (ex - 8, ey - 14), (ex - 2, ey + 10)], fill=(228, 158, 28, 255))

        # Top Bangla ribbon safely below top caption plate
        qb = ease_back((tl - 1.75) / 0.7, 1.32)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 650 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        if tl > 2.2:
            sa = clamp((tl - 2.2) / 0.5)
            for k in range(6):
                s = (tl * 0.36 + k / 6.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 150 + k * 156 - g.width // 2, 1140 - 200 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1050)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20.000–0:29.591) — Five basic necessities together
# =====================================================================
class S3_FiveBasicNecessities(Scene):
    text = 'খাদ্য, বস্ত্র, বাসস্থান, শিক্ষা, চিকিৎসা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (246, 250, 254, 255)), (0.5, (240, 248, 244, 255)), (1, (224, 236, 230, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([100, 560, 980, 1440], outline=GOLD[:3] + (28,), width=18)
        d.ellipse([210, 670, 870, 1330], outline=C_GREEN + (22,), width=12)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        add_glow(bg, 540, 1010, 700, (255, 244, 204), 0.88, 1.5)
        self.bg = bg.convert('RGB')

        # 5 custom necessity showcase cards in a clean balanced 2+3 grid (zero overlap!)
        specs = [
            ('food',   'খাদ্য',     C_GOLD,  345, 795, 0.25),
            ('cloth',  'বস্ত্র',     C_TEAL,  735, 795, 0.72),
            ('home',   'বাসস্থান',  C_GREEN, 196, 1185, 1.20),
            ('edu',    'শিক্ষা',    C_BLUE,  540, 1185, 1.68),
            ('health', 'চিকিৎসা',   C_RED,   884, 1185, 2.15),
        ]
        self.cards = [(make_necessity_card(knd, lbl, col, 304, 332), cx, cy, t0) for knd, lbl, col, cx, cy, t0 in specs]
        self.badge = art10.make_plaque_c('পাঁচটি মৌলিক অধিকার', C_DEEP, pw=490, ph=90)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(37)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 420), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.85), 540 - 630, 1000 - 630)

        # Subtle golden connecting web linking all 5 necessities to center (540, 990)
        if tl > 0.6:
            d = ImageDraw.Draw(fr)
            for _, cx, cy, t0 in self.cards:
                la = clamp((tl - (t0 + 0.15)) / 0.45)
                if la > 0.04:
                    d.line([(540, 990), (cx, cy)], fill=(232, 174, 52, int(130 * la)), width=6)

        # 5 necessity cards pop in smoothly in narration order
        for idx, (img, cx, cy, t0) in enumerate(self.cards):
            qm = ease_back((tl - t0) / 0.65, 1.32)
            if qm > 0.02:
                sp = _sc(img, qm)
                bob = 4 * math.sin(tl * 1.8 + idx * 1.2) if qm > 0.95 else 0
                blit(fr, _f(sp, clamp(qm * 1.4)), cx - sp.width // 2, cy - sp.height // 2 + bob)

        # Expanding golden unity ring once all 5 necessities are on screen
        tt = tl - 2.75
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 500, ease_out(tt / 1.3)), (255, 224, 122), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 990 - rsp.height // 2)

        # Clean summary ribbon safely above bottom 22% safe zone (y=1475)
        qb = ease_back((tl - 2.95) / 0.7, 1.35)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 1475 - sp.height // 2)

        if tl > 2.7:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.28
                x = 540 + r * math.cos(a); y = 990 + 0.65 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30.000–0:39.606) — People busy at work, then resting & playing with family
# =====================================================================
class S4_WorkAndRest(Scene):
    text = 'কাজের অধিকার, বিশ্রাম'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (242, 249, 254, 255)), (0.50, (244, 248, 240, 255)), (1, (226, 236, 224, 255))])
        add_glow(bg, 280, 1100, 440, (220, 236, 255), 0.78, 1.5)
        add_glow(bg, 800, 1100, 440, (232, 250, 224), 0.78, 1.5)
        add_glow(bg, 540, 740, 540, (255, 244, 200), 0.74, 1.6)
        self.bg = bg.convert('RGB')

        self.work_panel = make_work_panel(456, 700)
        self.rest_panel = make_rest_family_panel(456, 700)
        self.badge = art10.make_plaque_c('নিশ্চিত কাজ ও আনন্দময় অবসর', C_GREEN, pw=580, ph=90)
        self.rays = rays_sprite(1180, 18, 36)
        self.glint = [art9.make_glint(13, col) for col in (C_BLUE, C_GOLD, C_GREEN)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 590, 760 - 590)

        # Beat 1 (immediately at cue start): People busy productively at work (left panel)
        ql = ease_out((tl + 0.14) / 0.78)
        if ql > 0.02:
            lx = int(282 - (1 - ql) * 140)
            blit(fr, _f(self.work_panel, clamp(ql * 1.5)), lx - self.work_panel.width // 2, 1140 - self.work_panel.height // 2)

        # Beat 2 (smooth narrative reveal at t=1.8s): Family resting & playing in sunlit park (right panel)
        qr = ease_out((tl - 1.75) / 0.85)
        if qr > 0.02:
            rx = int(798 + (1 - qr) * 140)
            blit(fr, _f(self.rest_panel, clamp(qr * 1.5)), rx - self.rest_panel.width // 2, 1140 - self.rest_panel.height // 2)

        # Warm transition ring when rest & family play joins work
        tt = tl - 2.35
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 440, ease_out(tt / 1.25)), (255, 226, 128), (1 - tt / 1.25) * 0.8, 8)
            blit(fr, rsp, 798 - rsp.width // 2, 1080 - rsp.height // 2)

        # Top unity ribbon safely below top caption plate
        qb = ease_back((tl - 2.2) / 0.7, 1.32)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 660 - sp.height // 2 + 5 * math.sin(tl * 1.8))

        if tl > 2.4:
            sa = clamp((tl - 2.4) / 0.5)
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
# Scene 5 (0:40.000–0:49.604) — Elderly person, widow & orphan child + helping hand of the State
# =====================================================================
class S5_SocialSecurity(Scene):
    text = 'সামাজিক নিরাপত্তা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (244, 249, 254, 255)), (0.50, (244, 248, 240, 255)), (1, (226, 236, 228, 255))])
        # Protective sunlit sanctuary arch cradling the 3 citizens
        c = C(W, 1340, 2)
        c.ell(540, 1140, 470, 470, (255, 250, 232, 155), outline=GOLD, width=5)
        c.ell(540, 1140, 415, 415, (255, 255, 255, 115), outline=C_GREEN + (90,), width=3)
        bg.alpha_composite(c.out())
        add_glow(bg, 540, 820, 680, (255, 244, 200), 0.88, 1.5)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 216, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        self.bg = bg.convert('RGB')

        # Sculpted Golden Helping Hand of the State cradling the State Crest (রাষ্ট্র)
        self.state_hands = make_state_helping_hand_seal(520, 300)

        # Level unbroken emerald-gold marble dignity plinth
        pc = C(960, 80, 2)
        pc.rrect(16, 14, 944, 58, 12, (246, 244, 234, 255), outline=GOLD, width=4)
        pc.rect(24, 34, 936, 42, C_GREEN + (255,))
        self.platform = with_shadow(pc.out(), blur=14, off=(0, 10), alpha=0.26, pad=18)

        # 1) Elderly person (silver hair, crisp white panjabi, wooden walking cane)
        p_elder = art.make_person(405, kind='panjabi', skin=art.SKINS[2], hair=(206, 206, 206),
                                  top=(248, 244, 234), bottom=(240, 238, 232))
        self.elder = p_elder['img']
        self.cane = make_walking_cane(180)

        # 2) Dignified widow (serene ivory-white sari with soft slate/teal border)
        p_widow = art.make_person(395, kind='sari', skin=art.SKINS[1],
                                  top=(248, 248, 246), bottom=(238, 242, 244), hs='bun', accent=(118, 154, 152))
        self.widow = p_widow['img']

        # 3) Smiling orphan child holding a neat schoolbook
        p_child = art.make_person(295, kind='shirt', skin=art.SKINS[0], hair=(26, 24, 22),
                                  top=(76, 158, 224), bottom=(44, 62, 98))
        self.child = p_child['img']
        self.book = make_small_notebook(56, 68)

        self.halos = [
            (glow(260, 260, 130, 130, 120, C_GREEN, 0.44, 1.7), 235, 1265),
            (glow(260, 260, 130, 130, 120, C_TEAL,  0.44, 1.7), 540, 1265),
            (glow(240, 240, 120, 120, 110, C_GOLD,  0.48, 1.7), 845, 1305),
        ]
        self.lbls = [
            (art10.make_plaque_c('প্রবীণ',    C_GREEN, pw=220, ph=74), 235),
            (art10.make_plaque_c('বিধবা',     C_TEAL,  pw=220, ph=74), 540),
            (art10.make_plaque_c('এতিম শিশু', C_BLUE,  pw=240, ph=74), 845),
        ]
        self.badge = art10.make_plaque_c('অসহায়ের পাশে রাষ্ট্র', C_DEEP, pw=480, ph=84)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(58)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 400), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.85), 540 - 630, 740 - 630)

        # Level marble-gold platform (unbroken above the 3 labels)
        qp = ease_out((tl + 0.14) / 0.72)
        blit(fr, _f(self.platform, clamp(qp * 1.4)), 540 - self.platform.width // 2, int(1425 + (1 - qp) * 36))

        # Sculpted Golden Helping Hand of the State rises majestically in upper center (y=685)
        qs = ease_back((tl + 0.05) / 0.78, 1.25)
        if qs > 0.02:
            ss = _sc(self.state_hands, qs)
            blit(fr, _f(ss, clamp(qs * 1.4)), 540 - ss.width // 2, 685 - ss.height // 2 + 4 * math.sin(tl * 1.6))

        # Warm protective individual halos
        ha = clamp((tl - 1.65) / 0.75)
        if ha > 0:
            for h_im, hx, hy in self.halos:
                blit(fr, _f(h_im, ha), hx - h_im.width // 2, hy - h_im.height // 2)

        # 3 citizens stepping warmly onto the protective platform (heads start at y=1045 — 90px clear below ribbon!)
        q1 = ease_out((tl - 0.55) / 0.78)
        if q1 > 0.02:
            y1 = int(1452 - self.elder.height + (1 - q1) * 85 + (3 * math.sin(tl * 1.8) if q1 > 0.9 else 0))
            blit(fr, _f(self.elder, clamp(q1 * 1.3)), 235 - self.elder.width // 2, y1)
            blit(fr, _f(self.cane, clamp(q1 * 1.3)), 235 + 48, y1 + 215)

        q2 = ease_out((tl - 0.88) / 0.78)
        if q2 > 0.02:
            y2 = int(1452 - self.widow.height + (1 - q2) * 85 + (3 * math.sin(tl * 1.8 + 1.2) if q2 > 0.9 else 0))
            blit(fr, _f(self.widow, clamp(q2 * 1.3)), 540 - self.widow.width // 2, y2)

        q3 = ease_out((tl - 1.20) / 0.78)
        if q3 > 0.02:
            y3 = int(1452 - self.child.height + (1 - q3) * 85 + (3 * math.sin(tl * 1.8 + 2.4) if q3 > 0.9 else 0))
            blit(fr, _f(self.child, clamp(q3 * 1.3)), 845 - self.child.width // 2, y3)
            blit(fr, _f(self.book, clamp(q3 * 1.3)), 845 + 24, y3 + 115)

        # Clean labels neatly beneath unbroken plinth (y=1506)
        ql = clamp((tl - 1.75) / 0.5)
        if ql > 0:
            for sp, lx in self.lbls:
                blit(fr, _f(sp, ql), lx - sp.width // 2, 1506)

        # Protective care ribbon centered cleanly in open space (y=932, 110px clear above elder's head!)
        qb = ease_back((tl - 2.05) / 0.7, 1.32)
        if qb > 0.02:
            sp = _sc(self.badge, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 932 - sp.height // 2)

        tt = tl - 2.45
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.25)), (255, 228, 134), (1 - tt / 1.25) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 720 - rsp.height // 2)

        if tl > 2.4:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.28
                x = 540 + r * math.cos(a); y = 890 + 0.62 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 980)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50.000–0:59.592) — Constitution book with five symbols of basic necessities beside it
# =====================================================================
class S6_ConstitutionWithFiveSymbols(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৬'
    G = 1555

    def __init__(self):
        super().__init__()
        G = self.G
        bg = vgrad(W, H, [(0, (176, 214, 238, 255)), (0.45, (226, 241, 249, 255)),
                          (0.75, (255, 243, 222, 255)), (1, (255, 243, 222, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([-260, 1120, 580, 1960], outline=GREEN + (24,), width=60)
        d.ellipse([700, 360, 1240, 900], outline=C_GOLD + (26,), width=46)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(3)))
        add_glow(bg, 540, 940, 720, (255, 244, 214), 0.88, 1.6)
        blit(bg, vgrad(W, H - G, [(0, (230, 228, 216, 255)), (1, (198, 198, 188, 255))]), 0, G)
        self.bg = bg.convert('RGB')

        # Elevated fluted marble pedestal for the Constitution Book
        ped = C(390, 360, 2)
        ped.rrect(22, 294, 368, 338, 10, (238, 234, 222, 255), outline=(184, 178, 164, 255), width=3)
        ped.rrect(52, 256, 338, 298, 8, (246, 242, 232, 255), outline=GOLD, width=3)
        for s in range(10):
            f = 1.06 - 0.16 * abs(s - 4.5) / 4.5
            ped.rect(80 + s * 23.0, 68, 80 + (s + 1) * 23.0 + 0.6, 256, mul((242, 238, 226, 255), f))
        ped.rrect(32, 28, 358, 70, 8, (248, 244, 234, 255), outline=(196, 190, 176, 255), width=2.5)
        ped.rect(38, 46, 352, 52, GOLD)
        self.pedestal = with_shadow(ped.out(), blur=14, off=(0, 10), alpha=0.28, pad=22)

        # Iconic Bangladesh Constitution Book (সংবিধান) centered on pedestal
        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.72), int(bk.height * 0.72)), RES.LANCZOS)
        self.bpos = (540 - (60 + 230) * 0.72, 1218 - (60 + 620) * 0.72)

        # Symmetrical 5-medallion arc framing the Constitution book cleanly (zero overlap!)
        med_specs = [
            ('food',   'খাদ্য',     C_GOLD,  168, 795,  1.25),
            ('cloth',  'বস্ত্র',     C_TEAL,  188, 1140, 1.55),
            ('home',   'বাসস্থান',  C_GREEN, 540, 1410, 1.85),
            ('edu',    'শিক্ষা',    C_BLUE,  892, 1140, 2.15),
            ('health', 'চিকিৎসা',   C_RED,   912, 795,  2.45),
        ]
        self.meds = [(make_necessity_medallion(knd, lbl, col, 172), mx, my, t0) for knd, lbl, col, mx, my, t0 in med_specs]

        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for col in (C_GOLD, C_TEAL, C_GREEN, C_BLUE, C_RED)]
        rnd = random.Random(17)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(240, 390), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(22)]

    def render(self, tl):
        tn = self.tn(tl); G = self.G
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.1) / 1.1)
        if ga > 0:
            blit(fr, fade(self.gl, ga * (0.88 + 0.12 * math.sin(tl * 1.8))), 540 - 460, 950 - 460)
            blit(fr, fade(self.rays, ga), 540 - 650, 950 - 650)

        # Pedestal rises smoothly at center
        qp = ease_out((tl + 0.10) / 0.85)
        if qp > 0.02:
            blit(fr, _f(self.pedestal, clamp(qp * 1.4)), 540 - self.pedestal.width // 2, int(G - self.pedestal.height + 24 + (1 - qp) * 140))

        # Subtle golden rays linking the Constitution book to all 5 basic-necessity medallions
        if tl > 1.3:
            d = ImageDraw.Draw(fr)
            for _, mx, my, t0 in self.meds:
                la = clamp((tl - t0) / 0.45)
                if la > 0.04:
                    d.line([(540, 975), (mx, my)], fill=(234, 176, 54, int(145 * la)), width=5)

        # Constitution book settles majestically atop pedestal
        qb = ease_out((tl - 0.50) / 0.85)
        if qb > 0.02:
            blit(fr, _f(self.bsp, clamp(qb * 1.4)), self.bpos[0], self.bpos[1] + lerp(-320, 0, qb))

        # 5 radiant basic-necessity medallions bloom symmetrically around the Constitution Book!
        for idx, (img, mx, my, t0) in enumerate(self.meds):
            qm = ease_back((tl - t0) / 0.65, 1.35)
            if qm > 0.02:
                sp = _sc(img, qm)
                bob = 4 * math.sin(tl * 1.8 + idx * 1.1) if qm > 0.95 else 0
                blit(fr, _f(sp, clamp(qm * 1.4)), mx - sp.width // 2, my - sp.height // 2 + bob)

        # Radiant golden celebration ring once all 5 symbols surround the Constitution
        tt = tl - 3.0
        if 0 <= tt < 1.2:
            rsp = art.ring_sprite(lerp(30, 520, ease_out(tt / 1.2)), (255, 230, 150), (1 - tt / 1.2) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 975 - rsp.height // 2)

        if tl > 2.9:
            for k, (ph, r, si, tw) in enumerate(self.sp):
                a = ph + tl * 0.3
                x = 540 + r * math.cos(a); y = 960 + 0.78 * r * math.sin(a)
                g = self.cg[k % 5] if k % 3 == 0 else self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article15Book,
    S2_PlannedEconomicProgress,
    S3_FiveBasicNecessities,
    S4_WorkAndRest,
    S5_SocialSecurity,
    S6_ConstitutionWithFiveSymbols,
]
