"""Constitution Episode 20 — Article 18 (জনস্বাস্থ্য ও নৈতিকতা)
60-second vertical photorealistic modern documentary educational video (1080x1920, 30fps).
6 scenes strictly frame-synced to constitution-ep20-article18.srt:
  1) 00:00:00.000 --> 00:00:09.589  (অনুচ্ছেদ ১৮) — Constitution Book open to Part II, Article 18 glowing
  2) 00:00:10.000 --> 00:00:19.586  (জনস্বাস্থ্য) — Healthy children eating nutritious food & doctor at hospital
  3) 00:00:20.000 --> 00:00:29.582  (পুষ্টি ও স্বাস্থ্য) — Village community health centre & doctor checking a patient
  4) 00:00:30.000 --> 00:00:39.616  (নেশা থেকে দূরে থাকা) — Healthy active life away from alcohol & intoxicants
  5) 00:00:40.000 --> 00:00:49.594  (সুস্থ সমাজ) — Healthy, safe society & family together
  6) 00:00:50.000 --> 00:00:59.583  (পরের পর্ব: অনুচ্ছেদ ১৮ক) — Constitution book with healthy family & green environment
Bangla-only on-screen text, zero English, series continuity with Episodes 11–19."""
import math, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD
from vc_scene import *

PROJ_DIR = Path(__file__).resolve().parent
ASSETS = PROJ_DIR / 'assets'

C_GREEN = (0, 150, 100)
C_DEEP = (6, 84, 58)
C_RED = (212, 48, 62)
C_BLUE = (30, 114, 206)
C_NAVY = (18, 66, 134)
C_GOLD = (226, 158, 34)
C_TEAL = (12, 144, 140)
C_TERRA = (186, 78, 42)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Photorealistic Photo Loader (with Optional Seamless Top Headroom) & Ken Burns
# =====================================================================
def _add_top_headroom(im_rgb, frac=0.16):
    """Extend top softly with mirrored blurred ambiance so subjects stay clear of the top title plate."""
    if frac <= 0.001:
        return im_rgb
    w, h = im_rgb.size
    pad = max(12, int(round(h * frac)))
    top_strip = im_rgb.crop((0, 0, w, min(h, pad + 40)))
    mir = ImageOps.flip(top_strip).resize((w, pad + 32), RES.BICUBIC)
    mir = mir.filter(ImageFilter.GaussianBlur(radius=max(12, int(pad * 0.14))))
    canvas = Image.new('RGB', (w, h + pad))
    canvas.paste(mir.crop((0, 0, w, pad)), (0, 0))
    canvas.paste(im_rgb, (0, pad))
    seam = 36
    y0 = max(0, pad - seam // 2)
    y1 = min(h + pad, pad + seam)
    arr = np.asarray(canvas, dtype=np.float32)
    bl = np.asarray(canvas.crop((0, y0, w, y1)).filter(ImageFilter.GaussianBlur(radius=10)), dtype=np.float32)
    yy = np.linspace(0.0, 1.0, y1 - y0, dtype=np.float32)[:, None, None]
    wt = np.sin(yy * math.pi) * 0.65
    arr[y0:y1] = arr[y0:y1] * (1.0 - wt) + bl * wt
    return Image.fromarray(np.clip(arr, 0, 255).astype(np.uint8), mode='RGB')


def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.05, contrast=1.06, color=1.08,
                    warm_tint=None, tint_amt=0.0, sharpen=True, headroom=0.0):
    im = Image.open(ASSETS / filename).convert('RGB')
    if headroom > 0:
        im = _add_top_headroom(im, headroom)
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


def make_scrim(h_top=430, a_top=124, h_bot=560, a_bot=132):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [(0, (10, 26, 22, a_top)), (0.65, (10, 26, 22, int(a_top * 0.44))), (1, (10, 26, 22, 0))])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [(0, (10, 24, 22, 0)), (0.52, (10, 24, 22, int(a_bot * 0.56))), (1, (8, 20, 18, a_bot))])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_STD = None
def get_scrim():
    global SCRIM_STD
    if SCRIM_STD is None:
        SCRIM_STD = make_scrim(430, 124, 560, 132)
    return SCRIM_STD


# =====================================================================
# Crisp Documentary Glass Pills, Info Cards & Health Icons (Bangla Only)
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
def ic_health_cross(c, cx, cy):
    c.rrect(cx - 6, cy - 17, cx + 6, cy + 17, 3, (255, 255, 255, 255))
    c.rrect(cx - 17, cy - 6, cx + 17, cy + 6, 3, (255, 255, 255, 255))


def ic_nutrition_heart(c, cx, cy):
    # Clean stylized heart / vitality emblem
    c.ell(cx - 8, cy - 4, 11, 11, (255, 246, 210, 255))
    c.ell(cx + 8, cy - 4, 11, 11, (255, 246, 210, 255))
    c.poly([(cx - 18, cy - 1), (cx + 18, cy - 1), (cx, cy + 18)], (255, 246, 210, 255))


def ic_shield_clean(c, cx, cy):
    # Protective shield with checkmark (healthy intoxicant-free life)
    c.poly([(cx, cy - 18), (cx + 16, cy - 11), (cx + 14, cy + 5), (cx, cy + 18), (cx - 14, cy + 5), (cx - 16, cy - 11)],
           (255, 252, 240, 255))
    c.line([(cx - 7, cy), (cx - 2, cy + 6), (cx + 9, cy - 7)], (212, 48, 62, 255), 3.6)


def ic_safe_society(c, cx, cy):
    # Safe home roof + glowing heart/family unity
    c.poly([(cx, cy - 17), (cx + 19, cy - 2), (cx - 19, cy - 2)], (255, 236, 150, 255))
    c.rrect(cx - 14, cy - 3, cx + 14, cy + 16, 3, (255, 255, 255, 255))
    c.ell(cx, cy + 6, 5, 5, (30, 114, 206, 255))


def ic_leaf_health(c, cx, cy):
    # Green environment leaf + sun dot
    c.ell(cx, cy + 2, 16, 11, (220, 252, 198, 255))
    c.line([(cx - 14, cy + 12), (cx + 14, cy - 12)], (6, 102, 68, 255), 3.0)
    c.ell(cx - 10, cy - 12, 5, 5, (255, 236, 134, 255))


# =====================================================================
# Open Constitution Book Page Text for Article 18 (Series Continuity!)
# =====================================================================
def make_art18_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৮ (glowing emerald & gold) -> জনস্বাস্থ্য ও নৈতিকতা."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 174), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 208), (w / 2 + 112, 208)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 208, 10), GOLD)
    out['head'] = c.out()

    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 256, w / 2 + 170, 348, 44, [(0, (14, 162, 108, 255)), (1, (6, 98, 66, 255))])
    c.rrect(w / 2 - 148, 262, w / 2 + 164, 342, 38, None, outline=(255, 238, 168, 255), width=2.8)
    c.text((w / 2 + 8, 322), 'অনুচ্ছেদ ১৮', 54, (255, 255, 255, 255), anchor='ms')
    out['art18'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 418), 'জনস্বাস্থ্য ও', 46, (20, 56, 44, 255), anchor='ms')
    c.text((w / 2 + 8, 474), 'নৈতিকতা', 48, (10, 102, 68, 255), anchor='ms')
    cols = (C_GREEN, C_TEAL, C_RED, C_BLUE, C_GOLD)
    for i, col in enumerate(cols):
        c.ell(w / 2 + 8 + (i - 2) * 44, 532, 12, 12, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 2) * 44, 532) for i in range(5)]
    return out


class ConstScene(Scene):
    plate_cy = 250
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.589) — Open Bangladesh Constitution Book -> Article 18 Glowing
# =====================================================================
class S1_Article18Book(ConstScene):
    text = 'অনুচ্ছেদ ১৮'
    BW, BH, CY = 460, 620, 1010

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (252, 250, 245, 255)), (0.5, (238, 247, 242, 255)), (1, (216, 234, 224, 255))])
        add_glow(bg, 540, 1000, 740, (255, 242, 198), 0.92, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art18_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (124, 238, 186), 0.92, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (26, 42, 36), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(14, c) for c in (C_GREEN, C_TEAL, C_RED, C_BLUE, C_GOLD)]
        self.sub_pill = make_doc_pill('জনস্বাস্থ্য ও নৈতিকতা • সুস্থ সমাজের কথা', C_DEEP, GOLD, pw=840, ph=78, font_sz=32)
        rnd = random.Random(18)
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

        for key, t0 in (('head', 3.0), ('art18', 3.7), ('sub', 4.5)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art18':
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
            blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1485 - sp.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 1000)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.586) — Healthy Children Eating Nutritious Food & Doctor at Hospital
# =====================================================================
class S2_PublicHealth(ConstScene):
    text = 'জনস্বাস্থ্য'
    plate_grad = ((14, 136, 94), (6, 84, 56))

    def __init__(self):
        super().__init__()
        # Beat 1: School children receiving fresh nutritious hot meal (rice, eggs, vegetables)
        self.meal = load_photo_base('nutritious_meal_kids.jpg', min_w=1320, min_h=2340,
                                    bright=1.08, contrast=1.07, color=1.10, headroom=0.04)
        # Beat 2: Modern hospital doctor examining a child with stethoscope (clean, zero English text)
        self.doc = load_photo_base('doctor_hospital_bd.jpg', min_w=1380, min_h=2450,
                                   bright=1.08, contrast=1.07, color=1.08, headroom=0.06)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'পুষ্টির মান উন্নয়ন ও জনস্বাস্থ্য',
            'সবার সুস্থতা নিশ্চিত করা রাষ্ট্রের অন্যতম প্রধান কাজ',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_nutrition_heart
        )
        self.pill = make_doc_pill('পুষ্টিকর খাবার ও উন্নত চিকিৎসাসেবা সবার জন্য', C_DEEP, GOLD, pw=860, ph=78, font_sz=31)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.meal, t1, z0=1.03, z1=1.14, ax0=0.44, ax1=0.52, ay0=0.44, ay1=0.48)
        f2 = kb_frame(self.doc, t2, z0=1.02, z1=1.12, ax0=0.44, ax1=0.56, ay0=0.54, ay1=0.60)
        if tl < 4.25:
            base = f1
        elif tl < 5.05:
            base = Image.blend(f1, f2, ease_io((tl - 4.25) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1345 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 4.95) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1525 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.582) — Village Health Centre & Doctor Checking a Patient
# =====================================================================
class S3_NutritionAndHealth(ConstScene):
    text = 'পুষ্টি ও স্বাস্থ্য'
    plate_grad = ((14, 134, 134), (8, 82, 86))

    def __init__(self):
        super().__init__()
        # Beat 1: Authentic rural Bangladesh Community Clinic (with clear Bangla arch sign!)
        self.clinic = load_photo_base('village_clinic_bd.jpg', min_w=1380, min_h=2450,
                                      bright=1.08, contrast=1.08, color=1.10, headroom=0.14)
        # Beat 2: Female South Asian doctor with stethoscope checking a patient in a rural clinic
        self.check = load_photo_base('doctor_checking_patient.jpg', min_w=1380, min_h=2450,
                                     bright=1.08, contrast=1.07, color=1.10, headroom=0.20)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'প্রতিটি মানুষের দোরগোড়ায় স্বাস্থ্যসেবা',
            'ভালো খাবার, পুষ্টি ও গ্রামীণ কমিউনিটি ক্লিনিকের সেবা',
            accent=C_TEAL, w=910, h=148, icon_fn=ic_health_cross
        )
        self.pill = make_doc_pill('সুস্থ থাকাই সবচেয়ে বড় কথা • প্রতিটি মানুষের অধিকার', C_DEEP, GOLD, pw=880, ph=78, font_sz=30)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.clinic, t1, z0=1.02, z1=1.12, ax0=0.45, ax1=0.55, ay0=0.38, ay1=0.42)
        f2 = kb_frame(self.check, t2, z0=1.00, z1=1.09, ax0=0.66, ax1=0.50, ay0=0.22, ay1=0.32)
        if tl < 4.25:
            base = f1
        elif tl < 5.05:
            base = Image.blend(f1, f2, ease_io((tl - 4.25) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1345 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 4.95) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1525 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.616) — Healthy Life Away from Alcohol & Intoxicants
# =====================================================================
class S4_StayAwayFromIntoxicants(ConstScene):
    text = 'নেশা থেকে দূরে থাকা'
    plate_grad = ((196, 54, 64), (132, 26, 36))

    def __init__(self):
        super().__init__()
        # Bright sunlit Bangladeshi youth playing cricket in a lush green field (2 dynamic angles)
        self.cricket = load_photo_base('healthy_youth_cricket.jpg', min_w=1380, min_h=2450,
                                       bright=1.08, contrast=1.08, color=1.12, headroom=0.04)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'মদ ও ক্ষতিকর নেশা প্রতিরোধ',
            'চিকিৎসা ছাড়া সব নেশাজাতীয় দ্রব্য বন্ধে কার্যকর ব্যবস্থা',
            accent=C_RED, w=910, h=148, icon_fn=ic_shield_clean
        )
        self.pill = make_doc_pill('মাদকমুক্ত সুস্থ জীবন • প্রাণবন্ত তারুণ্য', C_DEEP, GOLD, pw=820, ph=78, font_sz=33)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.cricket, t1, z0=1.02, z1=1.12, ax0=0.46, ax1=0.52, ay0=0.46, ay1=0.44)
        f2 = kb_frame(self.cricket, t2, z0=1.24, z1=1.38, ax0=0.52, ax1=0.58, ay0=0.62, ay1=0.68)
        if tl < 4.35:
            base = f1
        elif tl < 5.15:
            base = Image.blend(f1, f2, ease_io((tl - 4.35) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1345 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.05) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1525 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.594) — Healthy & Safe Society, Family Together
# =====================================================================
class S5_HealthySociety(ConstScene):
    text = 'সুস্থ সমাজ'
    plate_grad = ((24, 114, 198), (12, 68, 134))

    def __init__(self):
        super().__init__()
        # Beat 1: Radiant Bangladeshi mother with healthy smiling baby in sunlit green Bangladesh field
        self.fam1 = load_photo_base('healthy_family_green.jpg', min_w=1380, min_h=2450,
                                    bright=1.08, contrast=1.07, color=1.12, headroom=0.18)
        # Beat 2: Warm Bangladeshi mother holding her healthy baby safely in bright daylight
        self.fam2 = load_photo_base('healthy_family_dhaka.jpg', min_w=1320, min_h=2340,
                                    bright=1.08, contrast=1.07, color=1.10, headroom=0.14)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'সুস্থ, নিরাপদ ও নৈতিক সমাজ',
            'পতিতাবৃত্তি ও জুয়া বন্ধে রাষ্ট্রের কার্যকর ব্যবস্থা',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_safe_society
        )
        self.pill = make_doc_pill('সুস্থ সমাজ মানেই নিরাপদ পরিবার ও নিরাপদ দেশ', C_NAVY, GOLD, pw=860, ph=78, font_sz=31)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.fam1, t1, z0=1.02, z1=1.12, ax0=0.40, ax1=0.52, ay0=0.34, ay1=0.40)
        f2 = kb_frame(self.fam2, t2, z0=1.02, z1=1.12, ax0=0.44, ax1=0.52, ay0=0.28, ay1=0.36)
        if tl < 4.35:
            base = f1
        elif tl < 5.15:
            base = Image.blend(f1, f2, ease_io((tl - 4.35) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1345 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.05) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1525 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.583) — Constitution Book with Healthy Family & Green Environment
# =====================================================================
class S6_FamilyGreenConstitution(ConstScene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৮ক'

    def __init__(self):
        super().__init__()
        # Left half: Iconic lush green Bangladesh morning nature (previewing Article 18A!)
        grn_base = load_photo_base('green_environment_bd.jpg', bright=1.08, contrast=1.08, color=1.14, headroom=0.06)
        grn_full = kb_frame(grn_base, 0.0, z0=1.03, z1=1.03, ax0=0.58, ax1=0.58)
        grn_shift = Image.new('RGB', (W, H))
        grn_shift.paste(grn_full.crop((180, 0, W, H)), (0, 0))
        grn_shift.paste(grn_full.crop((W - 180, 0, W, H)), (W - 180, 0))

        # Right half: Warm Bangladeshi mother & baby framed cleanly BESIDE (not behind!) the Constitution Book!
        fam_base = load_photo_base('healthy_family_dhaka.jpg', bright=1.08, contrast=1.07, color=1.10, headroom=0.18)
        fam_slice = kb_frame(fam_base, 0.0, z0=1.06, z1=1.06, ax0=0.50, ax1=0.50, ay0=0.22, ay1=0.22)
        # Shift right by +455px so mother's entire face sits completely clear in x = 740..1060 beside the book!
        fam_shift = Image.new('RGB', (W, H))
        fam_shift.paste(fam_slice.crop((0, 0, W - 455, H)), (455, 0))
        fam_shift.paste(fam_slice.crop((0, 0, 455, H)), (0, 0))

        x = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :, None]
        m = np.clip((x - 0.43) / 0.14, 0.0, 1.0)
        m = m * m * (3.0 - 2.0 * m)
        comb = (np.asarray(grn_shift, dtype=np.float32) * (1.0 - m) + np.asarray(fam_shift, dtype=np.float32) * m)
        self.bg_pan = Image.fromarray(np.clip(comb, 0, 255).astype(np.uint8), mode='RGB')

        self.scrim = make_scrim(430, 128, 600, 152)
        self.gl = glow(840, 840, 420, 420, 400, (255, 238, 174), 0.85, 1.5)
        self.rays = rays_sprite(1220, 18, 44, (255, 240, 186), 3.6, 12)

        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.56), int(bk.height * 0.56)), RES.LANCZOS)

        self.env_tag = make_doc_pill('সবুজ পরিবেশ', C_GREEN, GOLD, pw=260, ph=64, font_sz=29)
        self.fam_tag = make_doc_pill('সুস্থ পরিবার', C_BLUE, GOLD, pw=250, ph=64, font_sz=29)
        self.card = make_doc_card(
            'সুস্থ শরীর ও সুস্থ সমাজ গঠন',
            'অনুচ্ছেদ ১৮ — জনস্বাস্থ্য ও নৈতিকতায় রাষ্ট্রের অঙ্গীকার',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_leaf_health
        )
        self.next_pill = make_doc_pill('পরের পর্ব: অনুচ্ছেদ ১৮ক • পরিবেশ রক্ষা', C_DEEP, GOLD, pw=860, ph=82, font_sz=32)
        self.glint = [art9.make_glint(r) for r in (7, 11, 15)]
        rnd = random.Random(20)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 420), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = zoom_img(self.bg_pan, lerp(1.0, 1.06, tn), 540, 880).convert('RGBA')
        ga = clamp((tl + 0.1) / 0.9)
        blit(fr, fade(self.gl, ga * 0.72), W // 2 - 420, 810 - 420)
        blit(fr, fade(self.rays, ga * 0.65), W // 2 - 610, 810 - 610)
        fr.alpha_composite(self.scrim)

        ql = ease_out((tl - 0.55) / 0.70)
        if ql > 0.02:
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            xl = int(lerp(W / 2, 185, ql))
            xr = int(lerp(W / 2, W - 185, ql))
            d.line([(xl, 1140), (xr, 1140)], fill=(255, 224, 108, 225), width=6)
            fr.alpha_composite(ov)

        qt = ease_back((tl - 0.90) / 0.60, 1.25)
        if qt > 0.02:
            sv = _sc(self.env_tag, qt)
            sc = _sc(self.fam_tag, qt)
            blit(fr, _f(sv, clamp(qt * 1.4)), 220 - sv.width // 2, 1140 - sv.height // 2)
            blit(fr, _f(sc, clamp(qt * 1.4)), W - 220 - sc.width // 2, 1140 - sc.height // 2)

        qb = ease_back((tl - 0.25) / 0.75, 1.15)
        if qb > 0.02:
            sp = _sc(self.bsp, qb)
            bob = 5 * math.sin(tl * 1.7)
            blit(fr, _f(sp, clamp(qb * 1.4)), W // 2 - sp.width // 2, int(805 - sp.height // 2 + bob))

        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.30
            x = 540 + r * math.cos(a); y = 805 + 0.56 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.8 + tw) > 0.28:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        q1 = ease_out((tl - 1.35) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1345 - self.card.height // 2 + (1 - q1) * 44))

        qn = ease_back((tl - 4.45) / 0.65, 1.28)
        if qn > 0.02:
            pulse = 1.0 + 0.022 * math.sin(tl * 3.2) if qn > 0.95 else qn
            sp = _sc(self.next_pill, pulse)
            blit(fr, _f(sp, clamp(qn * 1.4)), W // 2 - sp.width // 2, 1525 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_Article18Book,
    S2_PublicHealth,
    S3_NutritionAndHealth,
    S4_StayAwayFromIntoxicants,
    S5_HealthySociety,
    S6_FamilyGreenConstitution,
]
