"""Constitution Episode 13 — Article 11 (গণতন্ত্র)
6 scenes strictly frame-synced to input.srt (0-9.6, 10-19.6, 20-29.6, 30-39.6, 40-49.6, 50-59.6)
and verified 1:1 against voice files part1.mp3–part6.mp3.
Bangla-only on-screen text, zero English, series continuity with Episodes 10, 11 & 12."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD, emblem
from vc_scene import *

C_GREEN = (0, 150, 100)
C_RED = (228, 58, 70)
C_BLUE = (52, 122, 222)
C_GOLD = (228, 162, 36)
C_DEEP = (6, 84, 58)


# =====================================================================
# Custom Episode 13 Props (all built once in __init__)
# =====================================================================
def make_art11_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১১ (glowing royal blue) -> গণতন্ত্র."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 11 pill (Principle 3 signature royal blue + gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 152, 260, w / 2 + 168, 352, 44, [(0, (66, 142, 240, 255)), (1, (26, 78, 168, 255))])
    c.rrect(w / 2 - 146, 266, w / 2 + 162, 346, 38, None, outline=GOLD, width=2.5)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ১১', 54, (255, 255, 255, 255), anchor='ms')
    out['art11'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'গণতন্ত্র', 62, (28, 48, 42, 255), anchor='ms')
    for i, col in enumerate((C_GREEN, C_BLUE, C_GOLD)):
        c.ell(w / 2 + 8 + (i - 1) * 58, 496, 14, 14, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1) * 58, 496) for i in range(3)]
    return out


def make_ballot_box(w=320, h=300, show_label=True):
    """Crisp translucent-front civic Ballot Box (ভোট বাক্স) with top slot & cast slips inside."""
    c = C(w, h, 2)
    # 3D-ish lid top perspective strip
    lid_y = int(h * 0.22)
    c.poly([(24, 14), (w - 24, 14), (w - 8, lid_y), (8, lid_y)], (36, 134, 102, 255))
    c.rrect(8, lid_y - 10, w - 8, lid_y + 18, 8, (18, 104, 76, 255), outline=GOLD, width=3)
    # Dark slot on lid top
    sw = int(w * 0.48)
    c.rrect(w / 2 - sw / 2, int(lid_y * 0.42), w / 2 + sw / 2, int(lid_y * 0.42) + 14, 6, (10, 32, 26, 255), outline=GOLD, width=2)

    # Front glass-like body showing folded white ballots inside
    by0 = lid_y + 16; by1 = h - 14
    c.rrect(16, by0, w - 16, by1, 14, (226, 244, 240, 255), outline=(14, 102, 74, 255), width=6)
    # Subtle glass sheen diagonal
    c.apoly([(28, by0 + 10), (w * 0.44, by0 + 10), (w * 0.24, by1 - 12), (24, by1 - 12)], (255, 255, 255, 85))
    # Stacked cast ballot slips inside bottom half
    for bx, by, bw_, ang in ((68, by1 - 54, 86, -8), (164, by1 - 46, 92, 6), (118, by1 - 74, 84, -3), (210, by1 - 66, 72, 11)):
        c.rrect(bx - bw_ / 2, by - 16, bx + bw_ / 2, by + 16, 4, (254, 252, 246, 255), outline=(190, 206, 200, 255), width=2)
    # Civic emblem band across middle
    if show_label:
        band_y = int((by0 + by1) * 0.48)
        c.rrect(36, band_y - 34, w - 36, band_y + 34, 14, (14, 116, 84, 255), outline=GOLD, width=3)
    im = c.out()
    if show_label:
        band_y = int((by0 + by1) * 0.48)
        ts = text_sprite('ভোট বাক্স', int(w * 0.135), (255, 255, 255), shadow=(0, 0, 0, 100))
        im.alpha_composite(ts, (int(w / 2 - ts.width / 2), int(band_y - ts.height / 2)))
    return with_shadow(im, blur=18, off=(0, 14), alpha=0.30, pad=28)


def make_polling_booth(w=360, h=420):
    """Clean bright sunlit polling center booth backdrop (ভোট কেন্দ্র)."""
    c = C(w, h, 2)
    # Sunlit pavilion roof & columns
    c.poly([(14, 78), (w - 14, 78), (w - 40, 28), (40, 28)], (24, 116, 84, 255))
    c.rect(14, 74, w - 14, 86, GOLD)
    c.rrect(30, 86, w - 30, h - 18, 8, (248, 246, 240, 255), outline=(196, 192, 182, 255), width=3)
    # Two clean pillars + blue privacy curtain bay
    c.rrect(32, 86, 62, h - 18, 4, (236, 232, 222, 255))
    c.rrect(w - 62, 86, w - 32, h - 18, 4, (236, 232, 222, 255))
    c.rrect(76, 130, w - 76, h - 42, 8, (216, 234, 248, 255))
    # Signboard on roof ("ভোট কেন্দ্র")
    c.rrect(w / 2 - 108, 4, w / 2 + 108, 54, 12, (12, 96, 68, 255), outline=GOLD, width=3)
    im = c.out()
    ts = text_sprite('ভোট কেন্দ্র', 30, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int(w / 2 - ts.width / 2), int(4 + (50 - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.22, pad=24)


def make_ballot_paper(w=210, h=250):
    """Crisp marked Bangla Ballot Paper (ভোট) with bold green checkmark seal."""
    c = C(w, h, 2)
    c.rrect(8, 8, w - 8, h - 8, 12, (255, 253, 246, 255), outline=(188, 198, 194, 255), width=3)
    c.rect(24, 68, w - 24, 72, GOLD)
    # Ballot check box with crisp green tick
    bx0, by0, bx1, by1 = w * 0.24, 96, w * 0.76, 198
    c.rrect(bx0, by0, bx1, by1, 14, (238, 250, 244, 255), outline=C_GREEN + (255,), width=5)
    c.line([(bx0 + 22, by0 + 54), (w * 0.46, by1 - 24), (bx1 - 20, by0 + 24)], C_GREEN + (255,), 12)
    # Subtle lines underneath
    c.rrect(36, 214, w - 36, 224, 5, (186, 198, 194, 255))
    im = c.out()
    ts = text_sprite('ভোট', 38, (12, 94, 66), shadow=False)
    im.alpha_composite(ts, (int(w / 2 - ts.width / 2), 18))
    return with_shadow(im, blur=12, off=(0, 8), alpha=0.24, pad=18)


def make_citizen_hand(w=360, h=240, skin=(184, 130, 96)):
    """Stylized clean forearm & fingers holding the top edge of a ballot paper from upper-right."""
    c = C(w, h, 2)
    # Crisp white/green sleeve cuff at top-right
    c.poly([(w * 0.56, 12), (w - 8, 12), (w - 8, 124), (w * 0.52, 132)], (242, 246, 248, 255))
    c.line([(w * 0.54, 14), (w * 0.50, 132)], C_GREEN + (255,), 8)
    # Wrist + hand palm reaching cleanly toward left-center
    c.poly([(w * 0.55, 32), (w * 0.20, 68), (w * 0.16, 142), (w * 0.54, 128)], skin + (255,))
    # Thumb & fingers pinching the ballot top
    c.rrect(w * 0.10, 62, w * 0.34, 102, 18, mul(skin, 1.06) + (255,), outline=mul(skin, 0.78) + (255,), width=2.5)
    c.rrect(w * 0.08, 102, w * 0.30, 140, 18, skin + (255,), outline=mul(skin, 0.78) + (255,), width=2.5)
    c.rrect(w * 0.14, 134, w * 0.34, 168, 16, mul(skin, 0.94) + (255,), outline=mul(skin, 0.78) + (255,), width=2.5)
    return with_shadow(c.out(), blur=14, off=(4, 12), alpha=0.25, pad=20)


def make_admin_spread(w=800, h=520):
    """Open administration ledger for Scene 4: জনপ্রশাসন & গ্রাম থেকে শহর."""
    c = C(w, h, 2)
    PG = (251, 247, 238, 255)
    c.rrect(0, 0, w, h, 16, (14, 96, 70, 255))
    c.rrect(14, 14, w - 14, h - 14, 10, PG)
    for i in range(14):
        col = mixc((251, 247, 238), (206, 196, 176), i / 13) + (255,)
        c.rect(w / 2 - 28 + i * 2, 14, w / 2 - 28 + i * 2 + 2.2, h - 14, col)
        c.rect(w / 2 + 28 - i * 2 - 2.2, 14, w / 2 + 28 - i * 2, h - 14, col)
    # Left page: জনপ্রশাসন
    c.text((w / 4 + 4, 96), 'জনপ্রশাসন', 50, (8, 86, 60, 255), anchor='ms')
    c.rect(58, 118, w / 2 - 44, 122, GOLD)
    for i, (col, lbl) in enumerate(((C_GREEN, 'গ্রাম'), (C_BLUE, 'শহর'), (C_GOLD, 'জনগণ'))):
        y = 194 + i * 94
        c.ell(78, y, 17, 17, col + (255,))
        c.text((112, y + 14), lbl, 40, (36, 52, 46, 255), anchor='ls')
    # Right page: নির্বাচিত প্রতিনিধি
    c.text((w * 0.75 - 4, 96), 'প্রতিনিধিত্ব', 46, (30, 86, 172, 255), anchor='ms')
    c.rect(w / 2 + 44, 118, w - 58, 122, GOLD)
    for i in range(7):
        y = 160 + i * 48
        c.rrect(w / 2 + 52, y, w / 2 + 52 + (w / 2 - 110) * (1.0 if i % 3 else 0.72), y + 12, 6, (160, 172, 168, 255))
    return c.out()


# =====================================================================
# Scene 1 (0:00–0:09.6) — Constitution open to Part II, Article 11 glowing
# =====================================================================
class S1_Article11Book(Scene):
    text = 'অনুচ্ছেদ ১১'
    BW, BH, CY = 460, 620, 1010

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (250, 252, 254, 255)), (0.5, (238, 245, 250, 255)), (1, (220, 232, 242, 255))])
        add_glow(bg, 540, 1000, 740, (255, 244, 212), 0.90, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art11_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (140, 200, 255), 0.78, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_GREEN, C_BLUE, C_GOLD)]
        rnd = random.Random(11)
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

        for key, t0 in (('head', 3.2), ('art11', 3.9), ('sub', 4.7)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art11':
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
# Scene 2 (0:10–0:19.6) — People standing in a voting queue, ballot box
# =====================================================================
class S2_VotingQueue(Scene):
    text = 'মৌলিক অধিকার'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (128, 196, 244, 255)), (0.38, (198, 228, 248, 255)),
                          (0.62, (252, 245, 226, 255)), (1, (226, 232, 220, 255))])
        bg.alpha_composite(art.cloud_layer(seed=14).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 640, (255, 246, 208), 0.72, 1.6)
        # Clean sunlit courtyard ground starting at y=1180
        blit(bg, vgrad(W, 740, [(0, (198, 214, 186, 255)), (0.22, (226, 224, 212, 255)), (1, (206, 204, 192, 255))]), 0, 1180)
        # Queue lane floor mat leading to the ballot desk
        c = C(W, 180, 2)
        c.rrect(54, 40, 720, 96, 28, (238, 244, 238, 190), outline=(14, 132, 94, 160), width=4)
        bg.alpha_composite(c.out(), (0, 1410))
        self.bg = bg.convert('RGB')

        # Polling booth pavilion & waving flag on upper-right midground
        self.booth = make_polling_booth(360, 410)
        self.pole = make_pole(460, w=10)
        self.flag = art.Flag(220)

        # Polling desk + Ballot box on foreground right
        dc = C(340, 280, 2)
        dc.rrect(16, 12, 324, 52, 8, (186, 138, 92, 255), outline=(136, 94, 56, 255), width=3)
        dc.rect(36, 52, 304, 246, (236, 230, 216, 255))
        dc.rect(36, 52, 304, 72, (14, 118, 84, 255))
        dc.rect(36, 72, 304, 78, GOLD)
        dc.rect(28, 52, 46, 266, (146, 102, 64, 255))
        dc.rect(294, 52, 312, 266, (146, 102, 64, 255))
        self.desk = with_shadow(dc.out(), blur=16, off=(0, 12), alpha=0.28, pad=22)
        self.box = make_ballot_box(270, 250, show_label=True)
        self.mini_slip = make_ballot_paper(84, 100)

        # 5 diverse Bangladeshi citizens standing in an orderly voting queue (left -> toward ballot box)
        q_specs = [
            (130, dict(kind='panjabi', skin=art.SKINS[2], hair=(200, 200, 200), top=(238, 232, 214), bottom=(234, 232, 224))),
            (255, dict(kind='sari', skin=art.SKINS[0], top=(214, 68, 96), bottom=(26, 136, 106), hs='bun', accent=(250, 210, 90))),
            (380, dict(kind='shirt', skin=art.SKINS[1], hair=(28, 24, 22), top=(52, 122, 222), bottom=(44, 52, 72))),
            (505, dict(kind='kameez', skin=art.SKINS[0], top=(236, 126, 62), bottom=(242, 234, 216), hs='long', accent=(250, 210, 90))),
            (630, dict(kind='lungi', skin=art.SKINS[3], hair=(26, 24, 22), top=(244, 240, 232), bottom=(44, 106, 148), arm='R')),
        ]
        self.queue = []
        for idx, (x, sp) in enumerate(q_specs):
            p = art.make_person(420, **sp)
            self.queue.append((p['img'], x, 1495, 0.55 + (4 - idx) * 0.36, idx == 4))

        self.rays = rays_sprite(1120, 16, 34)
        self.glint = [art9.make_glint(13, col) for col in (C_GREEN, C_BLUE, C_GOLD)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        blit(fr, fade(self.rays, clamp((tl + 0.2) / 0.8) * 0.8), 540 - 560, 740 - 560)

        # Polling center booth & waving national flag in background
        qb = ease_out((tl + 0.1) / 0.85)
        blit(fr, fade(self.booth, clamp(qb)), 680 - self.booth.width // 2, 1185 - self.booth.height + 24)
        blit(fr, fade(self.pole, clamp(qb)), 190, 735)
        fl = self.flag.frame(tl, amp=0.065, k=2.0, spd=0.9)
        blit(fr, fade(fl, clamp(qb)), 200, 748)

        # Polling desk + Ballot box on right foreground
        qd = ease_back((tl - 0.2) / 0.75, 1.2)
        if qd > 0.02:
            ds = rs(self.desk, qd)
            blit(fr, fade(ds, clamp(qd * 1.4)), 870 - ds.width // 2, 1500 - ds.height + 20)
            bx = rs(self.box, qd)
            blit(fr, fade(bx, clamp(qd * 1.4)), 870 - bx.width // 2, 1255 - bx.height + 26)

        # Orderly voting queue stepping in smoothly
        for idx, (img, x, yb, t0, is_front) in enumerate(self.queue):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                dx = (1 - a) * -90
                bob = 3.5 * math.sin(tl * 2.0 + idx * 1.1) if a > 0.9 else 0
                blit(fr, fade(img, clamp(a * 1.3)), x + dx - img.width // 2, yb - img.height + bob)
                if is_front and a > 0.7:
                    # Front citizen holds ballot slip cleanly above his raised right hand (zero overlap)
                    sx = x + 12 + 5 * math.sin(tl * 2.2)
                    sy = yb - img.height - 68 + bob
                    blit(fr, fade(self.mini_slip, clamp((a - 0.7) / 0.3)), sx, sy, sub=True)

        # Gentle civic sparkles floating above the ballot box
        if tl > 2.2:
            sa = clamp((tl - 2.2) / 0.6)
            for k in range(4):
                s = (tl * 0.38 + k / 4.0) % 1.0
                g = fade(self.glint[k % 3], math.sin(math.pi * s) * sa)
                blit(fr, g, 870 + 75 * math.sin(s * 6 + k) - g.width // 2, 1020 - 140 * s - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1040)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.6) — Diverse people standing together with equal dignity
# =====================================================================
class S3_EqualDignity(Scene):
    text = 'মানুষের মর্যাদা'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (244, 250, 254, 255)), (0.52, (238, 246, 242, 255)), (1, (226, 236, 228, 255))])
        # Soft bright civic arches in background
        c = C(W, 1340, 2)
        for wx in (210, 540, 870):
            c.rrect(wx - 114, 500, wx + 114, 1220, 114, (255, 255, 255, 195))
            grad_rrect(c, wx - 100, 514, wx + 100, 1206, 100, [(0, (200, 228, 248, 210)), (1, (250, 252, 246, 210))])
        bg.alpha_composite(c.out())
        add_glow(bg, 540, 960, 680, (255, 242, 198), 0.85, 1.5)
        blit(bg, vgrad(W, 470, [(0, (232, 228, 216, 255)), (1, (202, 198, 186, 255))]), 0, 1450)
        self.bg = bg.convert('RGB')

        # Level golden dignity platform — EVERY citizen stands on the exact same height!
        pc = C(980, 90, 2)
        pc.rrect(16, 16, 964, 62, 12, (246, 242, 230, 255), outline=GOLD, width=4)
        pc.rect(24, 24, 956, 32, (255, 255, 255, 255))
        pc.rect(24, 42, 956, 48, GOLD)
        self.platform = with_shadow(pc.out(), blur=14, off=(0, 10), alpha=0.28, pad=20)

        # 6 diverse Bangladeshi citizens standing shoulder-to-shoulder at equal dignity
        specs = [
            (150, dict(kind='sari', skin=art.SKINS[0], top=(214, 66, 96), bottom=(26, 138, 106), hs='bun', accent=(250, 210, 90))),
            (306, dict(kind='panjabi', skin=art.SKINS[2], hair=(195, 195, 195), top=(238, 232, 214), bottom=(234, 232, 224))),
            (462, dict(kind='uniform_girl', skin=art.SKINS[1], top=(255, 255, 255), bottom=(34, 64, 128), hs='braid')),
            (618, dict(kind='lungi', skin=art.SKINS[3], hair=(26, 24, 22), top=(74, 152, 112), bottom=(148, 62, 62))),
            (774, dict(kind='kameez', skin=art.SKINS[0], top=(236, 146, 52), bottom=(242, 234, 218), hs='long', accent=(224, 64, 86))),
            (930, dict(kind='suit', skin=art.SKINS[2], hair=(28, 24, 22), top=(44, 60, 88), bottom=(36, 48, 70), accent=C_BLUE)),
        ]
        self.people = []
        self.halos = []
        halo_cols = (C_GREEN, C_GOLD, C_BLUE, C_RED, C_GOLD, C_GREEN)
        for k, (x, sp) in enumerate(specs):
            p = art.make_person(430, **sp)
            self.people.append((p['img'], x, 1465, 0.35 + k * 0.25))
            self.halos.append((glow(240, 240, 120, 120, 110, halo_cols[k], 0.55, 1.7), x, 1120))

        self.badge = art10.make_plaque_c('সবাই সমান', C_BLUE, pw=390, ph=102)
        self.rays = rays_sprite(1260, 20, 42)
        self.glint = [art9.make_glint(r, (248, 206, 92)) for r in (8, 12, 16)]
        rnd = random.Random(27)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 400), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 630, 880 - 630)

        # Level golden platform present early
        qp = ease_out((tl + 0.1) / 0.75)
        blit(fr, fade(self.platform, clamp(qp * 1.4)), 540 - self.platform.width // 2, 1435 + (1 - qp) * 40)

        # Individual dignity halos illuminate behind every citizen equally (pre-faded fast blit)
        ha = clamp((tl - 2.3) / 0.8)
        if ha > 0:
            for k, (h_im, x, hy) in enumerate(self.halos):
                blit(fr, h_im if ha >= 0.99 else fade(h_im, ha), x - 120, hy - 120)

        # All 6 diverse citizens standing at equal height on the same golden baseline
        for k, (img, x, yb, t0) in enumerate(self.people):
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                bob = 3.5 * math.sin(tl * 1.9 + k) if a > 0.9 else 0
                blit(fr, fade(img, clamp(a * 1.3)), x - img.width // 2, yb - img.height + (1 - a) * 100 + bob)

        # Expanding golden equality ring when all 6 stand united
        tt = tl - 2.6
        if 0 <= tt < 1.25:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.25)), (255, 228, 134), (1 - tt / 1.25) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 950 - rsp.height // 2)

        # "সবাই সমান" dignified badge centered above the citizens
        qb = ease_back((tl - 2.4) / 0.7, 1.4)
        if qb > 0.02:
            sp = rs(self.badge, qb)
            blit(fr, fade(sp, clamp(qb * 1.4)), 540 - sp.width // 2, 765 - sp.height // 2 + 5 * math.sin(tl * 1.8), sub=True)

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
# Scene 4 (0:30–0:39.6) — Elected representatives at an administration table
# =====================================================================
class S4_AdministrationTable(Scene):
    text = 'নির্বাচিত প্রতিনিধি'
    OY = 1300
    BOOK_Q = [(270, 1175), (810, 1175), (830, 1505), (250, 1505)]
    PAPER_Q = [(830, 1395), (1030, 1395), (1075, 1530), (800, 1530)]

    def __init__(self):
        super().__init__()
        oy = self.OY
        wall = vgrad(W, H, [(0, (244, 246, 250, 255)), (0.7, (226, 232, 238, 255)), (1, (206, 186, 160, 255))])
        c = C(W, 1300, 2)
        for x in range(0, W, 180):
            c.rect(x, 0, x + 3, 1300, (214, 218, 224, 255))
        # Three sunlit civic windows showing village (left) -> sky (center) -> city (right)
        for idx, x in enumerate((250, 540, 830)):
            c.rrect(x - 96, 516, x + 96, 1044, 12, (255, 255, 255, 255))
            grad_rrect(c, x - 84, 528, x + 84, 1032, 8, [(0, (178, 218, 246)), (1, (240, 248, 255))])
            if idx == 0:
                # Green village horizon silhouette inside left window
                c.rect(x - 84, 920, x + 84, 1032, (124, 182, 132, 255))
                c.poly([(x - 56, 924), (x - 10, 882), (x + 36, 924)], (178, 122, 86, 255))
                c.rect(x - 46, 924, x + 26, 974, (236, 224, 200, 255))
            elif idx == 2:
                # Modern city skyline silhouette inside right window
                for bx, bh in ((-70, 140), (-30, 190), (14, 160), (50, 125)):
                    c.rect(x + bx, 1032 - bh, x + bx + 32, 1032, (118, 152, 188, 255))
            c.rect(x - 3, 528, x + 3, 1032, (255, 255, 255, 255))
            c.rect(x - 84, 760, x + 84, 766, (255, 255, 255, 255))
        wall.alpha_composite(c.out())
        blit(wall, vgrad(W, H - 1740, [(0, (176, 146, 112, 255)), (1, (150, 122, 92, 255))]), 0, 1740)
        self.bg = wall.convert('RGB')

        # 4 elected representatives (diverse men & women)
        specs = [
            (120, dict(kind='panjabi', skin=art.SKINS[2], hair=(32, 28, 26), top=(236, 232, 218), bottom=(234, 232, 224))),
            (320, dict(kind='sari', skin=art.SKINS[0], top=(42, 108, 186), bottom=(26, 138, 106), hs='bun', accent=(250, 210, 90))),
            (760, dict(kind='suit', skin=art.SKINS[1], hair=(26, 24, 24), top=(44, 58, 84), bottom=(38, 46, 66), accent=C_RED)),
            (960, dict(kind='kameez', skin=art.SKINS[0], top=(206, 66, 94), bottom=(242, 234, 218), hs='long', accent=(250, 210, 90))),
        ]
        self.people = []
        for i, (x, sp) in enumerate(specs):
            p = art.make_person(720, **sp)
            self.people.append(dict(img=p['img'], x=x, feet=1720, fx=p['feet'], ph=i * 1.7, d=0.2 + 0.15 * i))

        t = C(W, H - 1740 + 440, 2)
        P = lambda pts: [(x, y - oy) for x, y in pts]
        wt = (186, 138, 92, 255); wf = (146, 102, 64, 255)
        t.poly(P([(120, 1300), (960, 1300), (1130, 1560), (-50, 1560)]), wt)
        rnd = random.Random(13)
        for _ in range(28):
            xb = rnd.uniform(130, 950); xf = (xb - 540) * 1.25 + 540
            t.line(P([(xb, 1300), (xf, 1560)]), mul(wt, rnd.uniform(0.92, 1.06)), 2, cap=False)
        t.rect(120, 1300 - oy, 960, 1306 - oy, (214, 166, 118, 255))
        t.rect(-50, 1560 - oy, 1130, 1740 - oy, wf)
        t.rect(-50, 1560 - oy, 1130, 1566 - oy, (222, 176, 124, 255))
        t.rect(-50, 1600 - oy, 1130, 1604 - oy, GOLD)
        for yb_, (cx, w_, c_) in zip((1520, 1486, 1452), [(170, 250, 1), (176, 226, 4), (166, 204, 0)]):
            art9.draw_lying_book(t, cx, yb_ - oy, w_, 34, art9.PALB[c_], rnd)
        self.table = tone(t.out(), 1.04, 0.92)

        spread = make_admin_spread(800, 520)
        self.book, self.bx, self.by = warp_to(spread, self.BOOK_Q)
        self.fml = art9.fwd_map((240, 320), self.PAPER_Q)
        cols3 = (C_GREEN, C_BLUE, C_GOLD)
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
        c.text((26, 66), 'সিদ্ধান্ত', 42, (8, 86, 60, 255))
        c.rect(26, 80, 146, 83, GOLD)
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
# Scene 5 (0:40–0:49.6) — A citizen casting a vote with a ballot paper
# =====================================================================
class S5_CastVote(Scene):
    text = 'জনগণের অংশগ্রহণ'
    SLOT_Y = 1045

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (244, 250, 254, 255)), (0.52, (234, 245, 244, 255)), (1, (220, 234, 230, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([140, 560, 940, 1360], outline=C_BLUE + (22,), width=22)
        d.ellipse([230, 650, 850, 1270], outline=C_GOLD + (26,), width=14)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        # Warm wooden polling desk surface in lower hero zone
        c = C(W, 560, 2)
        c.rect(0, 0, W, 62, (194, 148, 102, 255))
        c.rect(0, 0, W, 8, (228, 190, 144, 255))
        c.rect(0, 54, W, 62, (148, 106, 68, 255))
        c.rect(0, 62, W, 560, (232, 224, 210, 255))
        bg.alpha_composite(c.out(), (0, 1425))
        add_glow(bg, 540, 1020, 660, (255, 244, 206), 0.85, 1.5)
        self.bg = bg.convert('RGB')

        self.box = make_ballot_box(490, 460, show_label=True)
        self.ballot = make_ballot_paper(210, 250)
        self.hand = make_citizen_hand(370, 240)
        self.rays = rays_sprite(1260, 20, 44)
        self.gl = glow(760, 760, 380, 380, 360, (255, 234, 152), 0.78, 1.5)
        self.badge = art10.make_plaque_c('তোমার ভোট, তোমার শক্তি', C_GREEN, pw=540, ph=98)
        self.glint = [art9.make_glint(r, col) for r, col in ((12, C_GREEN), (15, C_GOLD), (12, C_BLUE))]
        rnd = random.Random(51)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(240, 380), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * (0.75 + 0.25 * clamp((tl - 3.2) / 0.8))), 540 - 630, 1020 - 630)
        blit(fr, fade(self.gl, ga * (0.70 + 0.30 * math.sin(tl * 2.2))), 540 - 380, 1060 - 380)

        # Ballot box rises cleanly onto the polling desk
        qb = ease_back((tl + 0.1) / 0.8, 1.15)
        box_x = 540 - self.box.width // 2
        box_y = int(1445 - self.box.height + 16 + (1 - qb) * 60)
        blit(fr, fade(self.box, clamp(qb * 1.4)), box_x, box_y)

        # Animated ballot paper + citizen hand dropping vote cleanly into the slot!
        # Slot opening top edge is around y = box_y + 72
        slot_y = box_y + 72
        # Phase 1 (0.4-1.5s): hand + ballot glide in above slot
        # Phase 2 (1.5-2.1s): gentle hover showing marked ballot
        # Phase 3 (2.1-3.4s): ballot slides smoothly DOWN into the slot (clipped cleanly at slot_y)
        # Phase 4 (3.6-4.5s): hand lifts smoothly away while celebratory glow radiates
        q_in = ease_out((tl - 0.35) / 1.1)
        q_drop = ease_io((tl - 2.0) / 1.35)
        q_out = ease_in_out = ease_io((tl - 3.6) / 0.9)

        if q_in > 0.02:
            # Ballot center x=540; y descends from slot_y - 250 down past slot_y
            bx_pos = int(lerp(660, 540, q_in))
            by_top = int(lerp(slot_y - 310, slot_y - 220, q_in) + q_drop * 235)
            # Clip ballot cleanly right at the slot mouth so it genuinely enters the box!
            vis_h = int(slot_y - by_top)
            if vis_h > 4:
                b_crop = self.ballot.crop((0, 0, self.ballot.width, min(self.ballot.height, vis_h)))
                blit(fr, fade(b_crop, clamp(q_in * 1.4)), bx_pos - self.ballot.width // 2, by_top, sub=True)

            # Citizen hand holds top of ballot during approach + drop, then gracefully withdraws
            hand_a = clamp(q_in * 1.4) * (1.0 - q_out)
            if hand_a > 0.02:
                hx = int(bx_pos + 32 + q_out * 180)
                hy = int(min(by_top - 48, slot_y - 165) - q_out * 110)
                blit(fr, fade(self.hand, hand_a), hx, hy, sub=True)

        # Radiant golden burst ring the instant the ballot finishes entering the box (t=3.35s)
        tt = tl - 3.35
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 500, ease_out(tt / 1.3)), (255, 228, 134), (1 - tt / 1.3) * 0.88, 9)
            blit(fr, rsp, 540 - rsp.width // 2, slot_y - rsp.height // 2)

        # Inspiring Bangla badge pops cleanly above the glowing ballot box after vote is cast
        qm = ease_back((tl - 3.7) / 0.7, 1.35)
        if qm > 0.02:
            sp = rs(self.badge, qm)
            blit(fr, fade(sp, clamp(qm * 1.4)), 540 - sp.width // 2, 745 - sp.height // 2 + 5 * math.sin(tl * 1.8), sub=True)

        # Celebratory rising civic sparkles after casting vote
        if tl > 3.3:
            sa = clamp((tl - 3.3) / 0.5)
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.34
                x = 540 + r * math.cos(a); y = 1040 + 0.72 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.28:
                    g = fade(self.glint[si], sa)
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1050)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.6) — Constitution book on three word-pillars (Article 12 teaser)
# =====================================================================
class S6_ThreePillarsClosing(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১২'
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
        d.ellipse([700, 360, 1240, 900], outline=C_BLUE + (24,), width=46)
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

        pillar_words = [('অধিকার', C_GREEN), ('মর্যাদা', C_GOLD), ('অংশগ্রহণ', C_BLUE)]
        self.pq = [art10.make_plaque_c(word, col, 300, 114) for word, col in pillar_words]
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for _, col in pillar_words]
        rnd = random.Random(13)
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
    S1_Article11Book,
    S2_VotingQueue,
    S3_EqualDignity,
    S4_AdministrationTable,
    S5_CastVote,
    S6_ThreePillarsClosing,
]
