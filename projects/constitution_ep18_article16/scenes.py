"""Constitution Episode 18 — Article 16 (গ্রামোন্নয়ন ও কৃষি বিপ্লব)
60-second vertical photorealistic modern documentary educational video (1080x1920, 30fps).
6 scenes strictly frame-synced to constitution-ep18-article16.srt:
  1) 00:00:00.000 --> 00:00:09.602  (অনুচ্ছেদ ১৬) — Constitution Book open to Part II, Article 16 glowing
  2) 00:00:10.000 --> 00:00:19.606  (গ্রামে আমূল পরিবর্তন) — Village field with modern tractor & green crops
  3) 00:00:20.000 --> 00:00:29.585  (কৃষি বিপ্লব, গ্রামে বিদ্যুৎ) — Rural electrification & village home lit in evening
  4) 00:00:30.000 --> 00:00:39.615  (কুটির শিল্প) — Village handloom weaving & terracotta handicraft work
  5) 00:00:40.000 --> 00:00:49.591  (শিক্ষা, যোগাযোগ, স্বাস্থ্য) — Village primary school, paved road & health centre
  6) 00:00:50.000 --> 00:00:59.587  (পরের পর্ব: অনুচ্ছেদ ১৭) — Constitution book with village & city progressing together
Bangla-only on-screen text, zero English, series continuity with Episodes 11–17."""
import math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD
from vc_scene import *

PROJ_DIR = Path(__file__).resolve().parent
ASSETS = PROJ_DIR / 'assets'

C_GREEN = (0, 150, 100)
C_DEEP = (6, 84, 58)
C_RED = (224, 54, 68)
C_BLUE = (38, 118, 214)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_TERRA = (182, 76, 44)
C_DUSK = (26, 38, 66)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Photorealistic Photo Loader & Smooth Ken Burns Camera
# =====================================================================
def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08,
                    warm_tint=None, tint_amt=0.0, sharpen=True):
    im = Image.open(ASSETS / filename).convert('RGB')
    if bright != 1.0:
        im = ImageEnhance.Brightness(im).enhance(bright)
    if contrast != 1.0:
        im = ImageEnhance.Contrast(im).enhance(contrast)
    if color != 1.0:
        im = ImageEnhance.Color(im).enhance(color)
    if warm_tint is not None and tint_amt > 0:
        im = tint(im, warm_tint, tint_amt)
    sc = max(min_w / im.width, min_h / im.height)
    nw, nh = int(round(im.width * sc)), int(round(im.height * sc))
    out = im.resize((nw, nh), RES.LANCZOS)
    if sharpen:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.1, percent=95, threshold=3))
    return out


def kb_frame(base_rgb, tn, z0=1.0, z1=1.12, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
    z = lerp(z0, z1, tn)
    ax = lerp(ax0, ax1, tn)
    ay = lerp(ay0, ay1, tn)
    bw, bh = base_rgb.size
    fit_s = min(bw / W, bh / H)
    cw = (W * fit_s) / z
    ch = (H * fit_s) / z
    x0 = clamp(ax * (bw - cw), 0, max(0, bw - cw))
    y0 = clamp(ay * (bh - ch), 0, max(0, bh - ch))
    return base_rgb.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC)


def make_scrim(h_top=440, a_top=118, h_bot=540, a_bot=116):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [(0, (10, 26, 22, a_top)), (0.65, (10, 26, 22, int(a_top * 0.42))), (1, (10, 26, 22, 0))])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [(0, (10, 24, 22, 0)), (0.55, (10, 24, 22, int(a_bot * 0.55))), (1, (8, 20, 18, a_bot))])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_STD = None
def get_scrim():
    global SCRIM_STD
    if SCRIM_STD is None:
        SCRIM_STD = make_scrim(430, 118, 540, 116)
    return SCRIM_STD


# =====================================================================
# Crisp Documentary Glass Pills, Info Cards & Rural Icons (Bangla Only)
# =====================================================================
def make_doc_pill(text, bg_col=C_DEEP, border_col=GOLD, pw=None, ph=80, font_sz=35, alpha=238):
    f = get_font(font_sz)
    tw = int(math.ceil(f.getlength(text)))
    if pw is None:
        pw = min(W - 86, max(240, tw + 78))
    while f.getlength(text) > pw - 52 and font_sz > 24:
        font_sz -= 2
        f = get_font(font_sz)
    c = C(pw, ph, 2)
    c0 = mul(bg_col, 1.15) + (alpha,)
    c1 = mul(bg_col, 0.78) + (alpha,)
    grad_rrect(c, 4, 4, pw - 4, ph - 4, ph / 2 - 4, [(0, c0), (1, c1)])
    c.rrect(5, 5, pw - 5, ph - 5, ph / 2 - 5, None, outline=border_col[:3] + (242,), width=3.0)
    im = c.out()
    ts = text_sprite(text, font_sz, (255, 255, 255), shadow=(0, 0, 0, 120))
    im.alpha_composite(ts, (int((pw - ts.width) / 2), int((ph - ts.height) / 2) - 1))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.35, pad=18)


def make_doc_card(title, subtitle='', accent=C_GREEN, w=900, h=148, icon_fn=None, dark=False):
    c = C(w, h, 2)
    if dark:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (22, 32, 54, 240)), (1, (14, 22, 40, 242))])
        title_col = (255, 246, 214)
        sub_col = (206, 220, 238)
    else:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (254, 252, 246, 245)), (1, (238, 245, 240, 243))])
        title_col = (12, 50, 38)
        sub_col = (54, 74, 70)
    c.rrect(6, 6, w - 6, h - 6, 22, None, outline=GOLD, width=3.2)
    c.rrect(14, 18, 28, h - 18, 6, accent + (255,))
    tx0 = 52
    if icon_fn is not None:
        icx, icy = 86, h / 2
        c.ell(icx, icy, 44, 44, accent + (255,), outline=GOLD, width=3.0)
        icon_fn(c, icx, icy)
        tx0 = 152
    im = c.out()
    t_sz = 40 if subtitle else 44
    while get_font(t_sz).getlength(title) > (w - tx0 - 32) and t_sz > 26:
        t_sz -= 2
    ts1 = text_sprite(title, t_sz, title_col, shadow=(0, 0, 0, 80) if dark else None)
    if subtitle:
        s_sz = 29
        while get_font(s_sz).getlength(subtitle) > (w - tx0 - 32) and s_sz > 21:
            s_sz -= 2
        ts2 = text_sprite(subtitle, s_sz, sub_col, shadow=None)
        im.alpha_composite(ts1, (tx0, int(h * 0.29 - ts1.height / 2 + 2)))
        im.alpha_composite(ts2, (tx0, int(h * 0.71 - ts2.height / 2)))
    else:
        im.alpha_composite(ts1, (tx0, int((h - ts1.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.34, pad=20)


# Clean vector mini-icons inside cards
def ic_wheat(c, cx, cy):
    # Modern green crop sprout / rice sheaf
    c.line([(cx, cy + 18), (cx, cy - 16)], (255, 236, 150, 255), 4.0)
    for dy in (-10, 0, 10):
        c.ell(cx - 10, cy + dy - 3, 9, 5, (236, 252, 186, 255))
        c.ell(cx + 10, cy + dy - 3, 9, 5, (236, 252, 186, 255))


def ic_bulb(c, cx, cy):
    # Glowing electric bulb
    c.ell(cx, cy - 5, 14, 15, (255, 234, 118, 255), outline=(255, 255, 240, 255), width=2.4)
    c.rrect(cx - 7, cy + 9, cx + 7, cy + 18, 3, (220, 228, 236, 255))
    for ang in range(-150, 0, 35):
        a = math.radians(ang)
        c.line([(cx + 18 * math.cos(a), cy - 5 + 18 * math.sin(a)),
                (cx + 24 * math.cos(a), cy - 5 + 24 * math.sin(a))], (255, 238, 156, 255), 2.5)


def ic_loom(c, cx, cy):
    # Woven fabric grid
    for dx in (-14, -5, 5, 14):
        c.line([(cx + dx, cy - 16), (cx + dx, cy + 16)], (255, 240, 200, 240), 3.0)
    for dy in (-12, -4, 4, 12):
        c.line([(cx - 18, cy + dy), (cx + 18, cy + dy)], (255, 208, 122, 245), 3.0)


def ic_school_road(c, cx, cy):
    # Open book + road chevron
    c.poly([(cx - 18, cy + 8), (cx, cy + 14), (cx + 18, cy + 8), (cx + 16, cy - 12), (cx, cy - 6), (cx - 16, cy - 12)],
           (255, 252, 242, 255))
    c.line([(cx, cy - 6), (cx, cy + 14)], (44, 112, 204, 240), 2.8)


def ic_health(c, cx, cy):
    c.rrect(cx - 6, cy - 17, cx + 6, cy + 17, 3, (255, 255, 255, 255))
    c.rrect(cx - 17, cy - 6, cx + 17, cy + 6, 3, (255, 255, 255, 255))


def ic_unity(c, cx, cy):
    # Harmonious village leaf + city rising bars
    c.rrect(cx - 18, cy + 2, cx - 6, cy + 16, 2, (236, 252, 198, 255))
    c.rrect(cx - 4, cy - 8, cx + 6, cy + 16, 2, (255, 236, 150, 255))
    c.rrect(cx + 8, cy - 16, cx + 18, cy + 16, 2, (255, 255, 255, 255))


# =====================================================================
# Open Constitution Book Page Text for Article 16 (Series Continuity!)
# =====================================================================
def make_art16_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৬ (glowing emerald & gold) -> গ্রামোন্নয়ন ও কৃষি বিপ্লব."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 174), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 208), (w / 2 + 112, 208)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 208, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 16 pill (vibrant emerald-green + sovereign gold rim)
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 256, w / 2 + 170, 348, 44, [(0, (14, 162, 108, 255)), (1, (6, 98, 66, 255))])
    c.rrect(w / 2 - 148, 262, w / 2 + 164, 342, 38, None, outline=(255, 238, 168, 255), width=2.8)
    c.text((w / 2 + 8, 322), 'অনুচ্ছেদ ১৬', 54, (255, 255, 255, 255), anchor='ms')
    out['art16'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 418), 'গ্রামোন্নয়ন ও', 46, (20, 56, 44, 255), anchor='ms')
    c.text((w / 2 + 8, 474), 'কৃষি বিপ্লব', 48, (10, 102, 68, 255), anchor='ms')
    cols = (C_GREEN, C_GOLD, C_TERRA, C_BLUE, C_RED)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 2) * 44, 532, 12, 12, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 2) * 44, 532) for i in range(5)]
    return out


class ConstScene(Scene):
    plate_cy = 265
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.602) — Open Bangladesh Constitution Book -> Article 16 Glowing
# =====================================================================
class S1_Article16Book(ConstScene):
    text = 'অনুচ্ছেদ ১৬'
    BW, BH, CY = 460, 620, 1015

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (252, 250, 245, 255)), (0.5, (238, 247, 242, 255)), (1, (216, 234, 224, 255))])
        add_glow(bg, 540, 1000, 740, (255, 242, 198), 0.92, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art16_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (124, 238, 186), 0.92, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (26, 42, 36), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(14, c) for c in (C_GREEN, C_GOLD, C_TERRA, C_BLUE, C_RED)]
        self.sub_pill = make_doc_pill('গ্রামোন্নয়ন ও কৃষি বিপ্লব • গ্রাম বদলের গল্প', C_DEEP, GOLD, pw=820, ph=78, font_sz=32)
        rnd = random.Random(16)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(290, 430), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(22)]

    def render(self, tl):
        tn = self.tn(tl); BW, BH, CY = self.BW, self.BH, self.CY
        fr = self.bg.convert('RGBA')
        q = ease_out((tl + 0.2) / 1.2)
        oe = ease_io((tl - 1.1) / 1.8)
        th = oe * math.pi
        hx = lerp(310, 540, oe)
        cy = CY + (1 - q) * 120 + 6 * math.sin(tl * 1.3) * clamp(q)
        ga = clamp(0.38 + 0.62 * oe) * clamp(q)

        blit(fr, _f(self.shadow, clamp(q)), 540 - 500, CY + BH / 2 - 14)
        blit(fr, fade(self.gl, ga * (0.9 + 0.1 * math.sin(tl * 1.7))), 540 - 460, cy - 460)
        blit(fr, fade(self.rays, ga), 540 - 650, cy - 650)
        blit(fr, _f(self.page, q), hx, cy - BH / 2)

        for key, t0 in (('head', 3.0), ('art16', 3.7), ('sub', 4.5)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art16':
                    pulse = 0.72 + 0.28 * math.sin(tl * 3.2)
                    blit(fr, fade(self.art_glow, a * pulse), hx + BW / 2 - 222, cy - BH / 2 + 192)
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

        if tl > 5.2:
            bx0, by0 = hx, cy - BH / 2
            for i, (dx, dy) in enumerate(self.txt['dot_xy']):
                s = ((tl - 5.2 + i * 0.36) % 2.4) / 2.4
                g = fade(self.cg[i], (1 - s) * clamp((tl - 5.2) / 0.5))
                blit(fr, g, bx0 + dx - g.width / 2 + 12 * math.sin(s * 8 + i), by0 + dy - 320 * s - g.height / 2)

        if oe > 0.8:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.33
                x = 540 + r * math.cos(a); y = cy + 0.62 * r * math.sin(a)
                g = self.glint[si]
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.25:
                    blit(fr, g, x - g.width / 2, y - g.height / 2)

        qs = ease_back((tl - 4.4) / 0.65, 1.25)
        if qs > 0.02:
            sp = _sc(self.sub_pill, qs)
            blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.606) — Modern Village Farming, Tractor & Green Crops
# =====================================================================
class S2_ModernVillageFarming(ConstScene):
    text = 'গ্রামে আমূল পরিবর্তন'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('village_farming.jpg', min_w=1320, min_h=2340,
                                     bright=1.04, contrast=1.06, color=1.10)
        self.rays = rays_sprite(1200, 14, 34, (255, 246, 206), 4.0, 14)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'কৃষি বিপ্লবে গ্রামের জীবন বদল',
            'গ্রামে আমূল পরিবর্তন আনতে রাষ্ট্রের কার্যকর ব্যবস্থা',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_wheat
        )
        self.pill = make_doc_pill('আধুনিক যন্ত্র ও সবুজ ফসলে গ্রামোন্নয়নের শুরু', C_DEEP, GOLD, pw=840, ph=78, font_sz=32)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.15, ax0=0.46, ax1=0.54, ay0=0.50, ay1=0.46).convert('RGBA')
        blit(fr, fade(self.rays, 0.45), 180 - 600, 260 - 600)
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.95) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1265 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 4.85) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.585) — Village Home Lit by Electricity in the Evening
# =====================================================================
class S3_VillageElectricityEvening(ConstScene):
    text = 'কৃষি বিপ্লব, গ্রামে বিদ্যুৎ'
    plate_grad = ((26, 62, 128), (14, 34, 78))

    def __init__(self):
        super().__init__()
        # Beat 1: Real rural Bangladesh power lines at evening twilight
        self.lines = load_photo_base('rural_elec_night.jpg', min_w=1380, min_h=2450,
                                     bright=1.16, contrast=1.14, color=1.12,
                                     warm_tint=(36, 64, 126), tint_amt=0.22)
        # Beat 2: Real Bangladesh village homes graded cleanly to cozy blue-hour evening
        # so glowing warm electric porch & room lights literally switch ON and illuminate the homes!
        self.evening_home = load_photo_base('rural_home_2.jpg', min_w=1320, min_h=2340,
                                            bright=0.52, contrast=1.14, color=0.82,
                                            warm_tint=(22, 42, 88), tint_amt=0.42)
        self.scrim = make_scrim(430, 138, 560, 148)

        # Warm glowing electric porch & interior light blooms (positioned cleanly over doorways/verandas!)
        self.lamp_big = glow(520, 520, 260, 260, 250, (255, 206, 92), 0.90, 1.55)
        self.lamp_core = glow(150, 150, 75, 75, 68, (255, 250, 214), 0.98, 1.3)
        self.ground_pool = glow(680, 320, 340, 160, 320, (255, 198, 86), 0.42, 1.5, ry=150)
        self.mote = [soft_dot(r, (255, 232, 148), 0.78) for r in (6, 10, 14)]

        self.card = make_doc_card(
            'আধুনিক চাষে বাড়বে ফসল • ঘরে ঘরে বিদ্যুৎ',
            'সন্ধ্যার গ্রামে জ্বলে উঠবে নিরবচ্ছিন্ন বিদ্যুতের আলো',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_bulb, dark=True
        )
        self.pill = make_doc_pill('আলো জ্বলবে প্রতিটি ঘরে • গ্রামের নতুন সকাল', C_DUSK, GOLD, pw=840, ph=78, font_sz=32)
        rnd = random.Random(30)
        self.fireflies = [(rnd.uniform(110, W - 110), rnd.uniform(540, 1180), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(16)]

    def _draw_evening_lit_home(self, tl):
        t2 = clamp((tl - 2.4) / 7.4)
        fr = kb_frame(self.evening_home, t2, z0=1.02, z1=1.12, ax0=0.48, ax1=0.52, ay0=0.46, ay1=0.44).convert('RGBA')
        # Smooth electric lights switching ON right after crossfade (tl = 3.0s .. 4.6s)!
        lit = ease_io(clamp((tl - 2.95) / 1.45))
        if lit > 0.02:
            flick = 0.94 + 0.06 * math.sin(tl * 5.2)
            # Left home doorway warm electric porch bulb & glow (right over doorway eave x ~ 148, y ~ 590)
            # Right home veranda bright LED light & glow (right under veranda eave x ~ 675, y ~ 595)
            # Center lane warm streetlight glow (x ~ 465, y ~ 620)
            lamps = [(148, 590, 1.0), (675, 595, 0.96), (465, 620, 0.62)]
            for lx, ly, wgt in lamps:
                a = clamp(lit * wgt * flick)
                blit(fr, fade(self.lamp_big, a * 0.78), lx - 260, ly - 260)
                blit(fr, fade(self.lamp_core, a), lx - 75, ly - 75)
            # Warm electric golden spill along the brick courtyard path!
            blit(fr, fade(self.ground_pool, lit * 0.85), W // 2 - 340, 920 - 160)

        # Gentle golden evening light motes
        for (bx, by, mi, ph) in self.fireflies:
            x = bx + 20 * math.sin(tl * 1.1 + ph)
            y = by + 14 * math.cos(tl * 0.9 + ph)
            tw = (0.4 + 0.6 * math.sin(tl * 2.8 + ph)) * clamp(lit + 0.3)
            if tw > 0.25:
                m = _f(self.mote[mi], tw * 0.8)
                blit(fr, m, x - m.width // 2, y - m.height // 2)
        return fr

    def render(self, tl):
        if tl < 2.55:
            f1 = kb_frame(self.lines, clamp(tl / 3.4), z0=1.04, z1=1.16, ax0=0.56, ax1=0.48, ay0=0.46, ay1=0.44).convert('RGBA')
            # Electric spark glow at transformer pole top
            sp = fade(self.lamp_core, 0.75 + 0.25 * math.sin(tl * 6.0))
            blit(f1, sp, 660 - 75, 930 - 75)
            fr = f1
        elif tl < 3.40:
            f1 = kb_frame(self.lines, clamp(tl / 3.4), z0=1.04, z1=1.16, ax0=0.56, ax1=0.48, ay0=0.46, ay1=0.44)
            f2 = self._draw_evening_lit_home(tl).convert('RGB')
            fr = Image.blend(f1, f2, ease_io((tl - 2.55) / 0.85)).convert('RGBA')
        else:
            fr = self._draw_evening_lit_home(tl)

        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1265 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.10) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.615) — Village Cottage Industry: Handloom & Handicraft
# =====================================================================
class S4_CottageIndustryLoom(ConstScene):
    text = 'কুটির শিল্প'
    plate_grad = ((188, 66, 44), (124, 36, 22))

    def __init__(self):
        super().__init__()
        # Beat 1: Real full-HD vertical Jamdani handloom weaving in Bangladesh!
        self.loom = load_photo_base('jamdani_loom_1.jpg', min_w=1280, min_h=2280,
                                    bright=1.08, contrast=1.08, color=1.12)
        # Beat 2: Real Bangladesh village pottery & handicraft artisan!
        self.pottery = load_photo_base('bd_pottery.jpg', min_w=1380, min_h=2450,
                                       bright=1.06, contrast=1.08, color=1.10)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'তাঁত, কুটির শিল্প ও গ্রামীণ হস্তশিল্প',
            'নিজের গ্রামেই কাজের সুযোগ বাড়বে, বাড়বে মানুষের আয়',
            accent=C_TERRA, w=910, h=148, icon_fn=ic_loom
        )
        self.pill = make_doc_pill('গ্রামীণ অর্থনীতির নতুন পথ • স্বনির্ভর গ্রাম', C_DEEP, GOLD, pw=820, ph=78, font_sz=33)

    def render(self, tl):
        t1 = clamp(tl / 5.2)
        t2 = clamp((tl - 4.4) / 5.4)
        f1 = kb_frame(self.loom, t1, z0=1.02, z1=1.14, ax0=0.46, ax1=0.54, ay0=0.52, ay1=0.44)
        f2 = kb_frame(self.pottery, t2, z0=1.04, z1=1.16, ax0=0.58, ax1=0.48, ay0=0.52, ay1=0.48)
        if tl < 4.45:
            base = f1
        elif tl < 5.25:
            base = Image.blend(f1, f2, ease_io((tl - 4.45) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1265 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.15) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.591) — Village School, Paved Road & Health Centre
# =====================================================================
class S5_EducationRoadHealth(ConstScene):
    text = 'শিক্ষা, যোগাযোগ, স্বাস্থ্য'
    plate_grad = ((24, 114, 186), (12, 68, 124))

    def __init__(self):
        super().__init__()
        self.school_road = load_photo_base('village_school_road.jpg', min_w=1320, min_h=2340,
                                           bright=1.04, contrast=1.06, color=1.08)
        self.health = load_photo_base('village_health_center.jpg', min_w=1320, min_h=2340,
                                      bright=1.04, contrast=1.06, color=1.08)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            'উন্নত গ্রামীণ শিক্ষা ও পাকা যোগাযোগ',
            'বিদ্যালয় আর প্রশস্ত পাকা সড়কে সহজ হবে জীবনযাত্রা',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_school_road
        )
        self.card2 = make_doc_card(
            'আধুনিক গ্রামীণ স্বাস্থ্যকেন্দ্র',
            'গ্রাম ও শহরের জীবনযাত্রার ফারাক ধীরে ধীরে কমে আসবে',
            accent=C_RED, w=910, h=148, icon_fn=ic_health
        )
        self.pill = make_doc_pill('শিক্ষা • যোগাযোগ • স্বাস্থ্য — তিন স্তম্ভে উন্নয়ন', C_DEEP, GOLD, pw=860, ph=78, font_sz=32)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.school_road, t1, z0=1.02, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.50, ay1=0.46)
        f2 = kb_frame(self.health, t2, z0=1.02, z1=1.14, ax0=0.52, ax1=0.48, ay0=0.50, ay1=0.45)
        if tl < 4.25:
            base = f1
        elif tl < 5.05:
            base = Image.blend(f1, f2, ease_io((tl - 4.25) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        if tl < 4.90:
            q1 = ease_out((tl - 0.55) / 0.55) * (1.0 - clamp((tl - 4.25) / 0.55))
            if q1 > 0.02:
                blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                     W // 2 - self.card1.width // 2, int(1340 - self.card1.height // 2 + (1 - clamp(q1)) * 34))

        if tl > 4.50:
            q2 = ease_out((tl - 4.60) / 0.60)
            if q2 > 0.02:
                blit(fr, _f(self.card2, clamp(q2 * 1.4)),
                     W // 2 - self.card2.width // 2, int(1265 - self.card2.height // 2 + (1 - q2) * 40))

            qp = ease_back((tl - 6.00) / 0.60, 1.25)
            if qp > 0.02:
                sp = _sc(self.pill, qp)
                blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.587) — Constitution Book with Village & City Progressing Together
# =====================================================================
class S6_VillageCityConstitution(ConstScene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৭'

    def __init__(self):
        super().__init__()
        # Seamlessly blended side-by-side panorama: Thriving Green Village School & Paved Road (left) + Modern City Skyline (right)!
        vil = kb_frame(load_photo_base('village_school_road.jpg', bright=1.05, contrast=1.06, color=1.10), 0.25, z0=1.02, z1=1.02, ax0=0.40, ax1=0.40)
        cit = kb_frame(load_photo_base('dhaka_skyline.jpg', bright=1.05, contrast=1.06, color=1.10), 0.30, z0=1.02, z1=1.02)
        # Smooth horizontal cosine feather right down x = W/2 (blend band width 170px)
        x = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :, None]
        m = np.clip((x - 0.42) / 0.16, 0.0, 1.0)
        m = m * m * (3.0 - 2.0 * m)
        comb = (np.asarray(vil, dtype=np.float32) * (1.0 - m) + np.asarray(cit, dtype=np.float32) * m)
        self.bg_pan = Image.fromarray(np.clip(comb, 0, 255).astype(np.uint8), mode='RGB')

        self.scrim = make_scrim(430, 128, 600, 152)
        self.gl = glow(880, 880, 440, 440, 420, (255, 238, 174), 0.85, 1.5)
        self.rays = rays_sprite(1260, 18, 44, (255, 240, 186), 3.6, 12)

        # Signature Bangladesh Constitution Book floating cleanly between Village & City!
        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.64), int(bk.height * 0.64)), RES.LANCZOS)

        self.vil_tag = make_doc_pill('উন্নত গ্রাম', C_GREEN, GOLD, pw=260, ph=66, font_sz=30)
        self.cit_tag = make_doc_pill('আধুনিক শহর', C_BLUE, GOLD, pw=270, ph=66, font_sz=30)
        self.card = make_doc_card(
            'গ্রাম ও শহরের ফারাক কমানো',
            'অনুচ্ছেদ ১৬ — সমান অগ্রগতিতে গড়বে সমৃদ্ধ বাংলাদেশ',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_unity
        )
        self.next_pill = make_doc_pill('পরের পর্ব: অনুচ্ছেদ ১৭ • অবৈতনিক ও বাধ্যতামূলক শিক্ষা', C_DEEP, GOLD, pw=900, ph=82, font_sz=30)
        self.glint = [art9.make_glint(r) for r in (7, 11, 15)]
        rnd = random.Random(18)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 420), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = zoom_img(self.bg_pan, lerp(1.0, 1.07, tn), 540, 920).convert('RGBA')
        ga = clamp((tl + 0.1) / 0.9)
        blit(fr, fade(self.gl, ga * 0.72), W // 2 - 440, 820 - 440)
        blit(fr, fade(self.rays, ga * 0.68), W // 2 - 630, 820 - 630)
        fr.alpha_composite(self.scrim)

        # Glowing golden bridge connecting Village (left) & City (right) through the Constitution Book!
        ql = ease_out((tl - 0.55) / 0.70)
        if ql > 0.02:
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            xl = int(lerp(W / 2, 160, ql))
            xr = int(lerp(W / 2, W - 160, ql))
            d.line([(xl, 820), (xr, 820)], fill=(255, 224, 108, 225), width=7)
            fr.alpha_composite(ov)

        # Left & Right progress badges
        qt = ease_back((tl - 0.90) / 0.60, 1.25)
        if qt > 0.02:
            sv = _sc(self.vil_tag, qt)
            sc = _sc(self.cit_tag, qt)
            blit(fr, _f(sv, clamp(qt * 1.4)), 170 - sv.width // 2, 820 - sv.height // 2)
            blit(fr, _f(sc, clamp(qt * 1.4)), W - 170 - sc.width // 2, 820 - sc.height // 2)

        # Floating Bangladesh Constitution Book at center uniting village & city!
        qb = ease_back((tl - 0.25) / 0.75, 1.15)
        if qb > 0.02:
            sp = _sc(self.bsp, qb)
            bob = 5 * math.sin(tl * 1.7)
            blit(fr, _f(sp, clamp(qb * 1.4)), W // 2 - sp.width // 2, int(815 - sp.height // 2 + bob))

        # Golden celebration sparkles
        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.30
            x = 540 + r * math.cos(a); y = 820 + 0.58 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.8 + tw) > 0.28:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        q1 = ease_out((tl - 1.35) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1265 - self.card.height // 2 + (1 - q1) * 44))

        qn = ease_back((tl - 4.45) / 0.65, 1.28)
        if qn > 0.02:
            pulse = 1.0 + 0.022 * math.sin(tl * 3.2) if qn > 0.95 else qn
            sp = _sc(self.next_pill, pulse)
            blit(fr, _f(sp, clamp(qn * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article16Book,
    S2_ModernVillageFarming,
    S3_VillageElectricityEvening,
    S4_CottageIndustryLoom,
    S5_EducationRoadHealth,
    S6_VillageCityConstitution,
]
