"""Constitution Episode 19 — Article 17 (অবৈতনিক ও বাধ্যতামূলক শিক্ষা)
60-second vertical photorealistic modern documentary educational video (1080x1920, 30fps).
6 scenes strictly frame-synced to constitution-ep19-article17.srt:
  1) 00:00:00.000 --> 00:00:09.596  (অনুচ্ছেদ ১৭) — Constitution Book open to Part II, Article 17 glowing
  2) 00:00:10.000 --> 00:00:19.610  (সবার জন্য শিক্ষা) — Children from a village school studying together in a classroom
  3) 00:00:20.000 --> 00:00:29.611  (অবৈতনিক ও বাধ্যতামূলক শিক্ষা) — Children receiving free books & studying in class
  4) 00:00:30.000 --> 00:00:39.617  (সমাজের প্রয়োজনে শিক্ষা) — Trained young people working for their community
  5) 00:00:40.000 --> 00:00:49.596  (নিরক্ষরতা দূর করা) — Adults learning to read and write in a literacy class
  6) 00:00:50.000 --> 00:00:59.609  (পরের পর্ব: অনুচ্ছেদ ১৮) — Constitution book with a school & children studying beside it
Bangla-only on-screen text, zero English, series continuity with Episodes 11–18."""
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
C_RED = (224, 54, 68)
C_BLUE = (30, 114, 206)
C_NAVY = (18, 66, 134)
C_GOLD = (226, 158, 34)
C_TEAL = (12, 142, 138)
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
    # Feather seam gently over 36px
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
# Crisp Documentary Glass Pills, Info Cards & Education Icons (Bangla Only)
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
def ic_school_equal(c, cx, cy):
    c.poly([(cx - 19, cy + 10), (cx, cy + 15), (cx + 19, cy + 10),
            (cx + 17, cy - 9), (cx, cy - 4), (cx - 17, cy - 9)], (255, 252, 242, 255))
    c.line([(cx, cy - 4), (cx, cy + 15)], (30, 114, 206, 255), 3.0)
    c.ell(cx, cy - 15, 5, 5, (255, 236, 134, 255))


def ic_free_books(c, cx, cy):
    c.rrect(cx - 18, cy + 4, cx + 18, cy + 14, 3, (255, 236, 150, 255))
    c.rrect(cx - 16, cy - 7, cx + 16, cy + 3, 3, (255, 255, 255, 255))
    c.rrect(cx - 14, cy - 18, cx + 14, cy - 8, 3, (214, 248, 224, 255))


def ic_skill_youth(c, cx, cy):
    c.poly(star_pts(cx, cy, 18, 8, 5), (255, 238, 146, 255))
    c.ell(cx, cy, 6, 6, (255, 255, 255, 255))


def ic_literacy_pen(c, cx, cy):
    c.rrect(cx - 15, cy - 17, cx + 11, cy + 17, 3, (255, 252, 244, 255))
    for dy in (-9, -1, 7):
        c.line([(cx - 10, cy + dy), (cx + 6, cy + dy)], (186, 78, 42, 210), 2.4)
    c.line([(cx + 3, cy + 12), (cx + 19, cy - 12)], (255, 224, 116, 255), 4.2)


def ic_edu_pillar(c, cx, cy):
    c.rrect(cx - 18, cy + 4, cx - 7, cy + 16, 2, (236, 252, 198, 255))
    c.rrect(cx - 5, cy - 5, cx + 6, cy + 16, 2, (255, 236, 150, 255))
    c.rrect(cx + 8, cy - 14, cx + 19, cy + 16, 2, (255, 255, 255, 255))


# =====================================================================
# Open Constitution Book Page Text for Article 17 (Series Continuity!)
# =====================================================================
def make_art17_page_text(w=460, h=620):
    """Open Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ১৭ (glowing emerald & gold) -> অবৈতনিক ও বাধ্যতামূলক শিক্ষা."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 174), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 208), (w / 2 + 112, 208)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 208, 10), GOLD)
    out['head'] = c.out()

    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 154, 256, w / 2 + 170, 348, 44, [(0, (14, 162, 108, 255)), (1, (6, 98, 66, 255))])
    c.rrect(w / 2 - 148, 262, w / 2 + 164, 342, 38, None, outline=(255, 238, 168, 255), width=2.8)
    c.text((w / 2 + 8, 322), 'অনুচ্ছেদ ১৭', 54, (255, 255, 255, 255), anchor='ms')
    out['art17'] = c.out()

    c = C(w, h, 3)
    c.text((w / 2 + 8, 418), 'অবৈতনিক ও', 46, (20, 56, 44, 255), anchor='ms')
    c.text((w / 2 + 8, 474), 'বাধ্যতামূলক শিক্ষা', 44, (10, 102, 68, 255), anchor='ms')
    cols = (C_BLUE, C_GREEN, C_GOLD, C_TEAL, C_TERRA)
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
# Scene 1 (0:00–0:09.596) — Open Bangladesh Constitution Book -> Article 17 Glowing
# =====================================================================
class S1_Article17Book(ConstScene):
    text = 'অনুচ্ছেদ ১৭'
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
        self.txt = make_art17_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 162), 0.88, 1.5)
        self.art_glow = glow(460, 220, 230, 110, 210, (124, 238, 186), 0.92, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (26, 42, 36), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(14, c) for c in (C_BLUE, C_GREEN, C_GOLD, C_TEAL, C_TERRA)]
        self.sub_pill = make_doc_pill('অবৈতনিক ও বাধ্যতামূলক শিক্ষা • সবার জন্য শিক্ষা', C_DEEP, GOLD, pw=860, ph=78, font_sz=31)
        rnd = random.Random(17)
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

        for key, t0 in (('head', 3.0), ('art17', 3.7), ('sub', 4.5)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art17':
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
# Scene 2 (0:10–0:19.610) — Village School Children Studying Together in Classroom
# =====================================================================
class S2_EducationForAll(ConstScene):
    text = 'সবার জন্য শিক্ষা'
    plate_grad = ((24, 114, 198), (12, 68, 134))

    def __init__(self):
        super().__init__()
        # Beat 1: Real Bangladesh primary school classroom with Bangla vowels mural & students
        self.cls_bd = load_photo_base('classroom_bd.jpg', min_w=1380, min_h=2450,
                                      bright=1.10, contrast=1.08, color=1.10, headroom=0.0)
        # Beat 2: Bright village school classroom full of attentive rural children studying together
        self.cls_vil = load_photo_base('classroom_village.jpg', min_w=1380, min_h=2450,
                                       bright=1.12, contrast=1.08, color=1.10, headroom=0.16)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'সবার জন্য সমান শিক্ষা ব্যবস্থা',
            'একই পদ্ধতিতে সবার কাছে শিক্ষা পৌঁছানো রাষ্ট্রের কাজ',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_school_equal
        )
        self.pill = make_doc_pill('আইন অনুযায়ী সবার জন্য সমানভাবে শিক্ষার সুযোগ', C_NAVY, GOLD, pw=860, ph=78, font_sz=31)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.cls_bd, t1, z0=1.06, z1=1.16, ax0=0.42, ax1=0.52, ay0=0.26, ay1=0.34)
        f2 = kb_frame(self.cls_vil, t2, z0=1.02, z1=1.12, ax0=0.44, ax1=0.54, ay0=0.40, ay1=0.46)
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
# Scene 3 (0:20–0:29.611) — Children Receiving Free Books & Studying in Class
# =====================================================================
class S3_FreeCompulsoryEducation(ConstScene):
    text = 'অবৈতনিক ও বাধ্যতামূলক শিক্ষা'
    plate_grad = ((14, 136, 94), (6, 84, 56))

    def __init__(self):
        super().__init__()
        # Beat 1: Bangladeshi village children receiving books from librarian with authentic Bangla shelves
        self.books_dist = load_photo_base('free_books_dist.jpg', min_w=1420, min_h=2520,
                                          bright=1.12, contrast=1.08, color=1.12, headroom=0.18)
        # Beat 2: Bangladeshi schoolgirls studying intently with open books at classroom desk
        self.books_study = load_photo_base('free_books_study.jpg', min_w=1380, min_h=2450,
                                           bright=1.12, contrast=1.08, color=1.10, headroom=0.16)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'সব শিশুর জন্য বিনা খরচে শিক্ষা',
            'আইন নির্ধারিত স্তর পর্যন্ত অবৈতনিক ও বাধ্যতামূলক পাঠদান',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_free_books
        )
        self.pill = make_doc_pill('বিনা খরচে নতুন বই • সবার শিক্ষার অধিকার', C_DEEP, GOLD, pw=840, ph=78, font_sz=32)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.books_dist, t1, z0=1.02, z1=1.12, ax0=0.48, ax1=0.58, ay0=0.42, ay1=0.48)
        f2 = kb_frame(self.books_study, t2, z0=1.02, z1=1.13, ax0=0.38, ax1=0.48, ay0=0.40, ay1=0.46)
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
# Scene 4 (0:30–0:39.617) — Trained Young People Working for Their Community
# =====================================================================
class S4_EducationForSociety(ConstScene):
    text = 'সমাজের প্রয়োজনে শিক্ষা'
    plate_grad = ((14, 134, 134), (8, 82, 86))

    def __init__(self):
        super().__init__()
        # Beat 1: Skilled young Bangladeshi technical instructor training youth hands-on
        self.tech = load_photo_base('youth_tech_training.jpg', min_w=1380, min_h=2450,
                                    bright=1.08, contrast=1.08, color=1.10, headroom=0.22)
        # Beat 2: Trained young Bangladeshi community health worker helping local family
        self.comm = load_photo_base('youth_community_work.jpg', min_w=1380, min_h=2450,
                                    bright=1.08, contrast=1.08, color=1.10, headroom=0.22)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'প্রশিক্ষিত ও উদ্যমী নাগরিক গঠন',
            'সমাজের প্রয়োজনের সঙ্গে সংগতিপূর্ণ বাস্তবমুখী শিক্ষা',
            accent=C_TEAL, w=910, h=148, icon_fn=ic_skill_youth
        )
        self.pill = make_doc_pill('দক্ষ তরুণ প্রজন্ম • সমাজ ও দেশের কল্যাণে', C_DEEP, GOLD, pw=840, ph=78, font_sz=32)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.tech, t1, z0=1.00, z1=1.08, ax0=0.48, ax1=0.58, ay0=0.22, ay1=0.34)
        f2 = kb_frame(self.comm, t2, z0=1.00, z1=1.07, ax0=0.34, ax1=0.68, ay0=0.22, ay1=0.32)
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
# Scene 5 (0:40–0:49.596) — Adults Learning to Read & Write in Literacy Class
# =====================================================================
class S5_RemoveIlliteracy(ConstScene):
    text = 'নিরক্ষরতা দূর করা'
    plate_grad = ((188, 76, 42), (124, 42, 22))

    def __init__(self):
        super().__init__()
        # Authentic adult literacy class with zero foreign script:
        # Beat 1 -> wide view of adult village learners gathered together
        # Beat 2 -> intimate close-up of learning to write in open notebook with pen
        self.write_cls = load_photo_base('adult_literacy_write.jpg', min_w=1480, min_h=2620,
                                         bright=1.10, contrast=1.08, color=1.10, headroom=0.18)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'নির্ধারিত সময়ে নিরক্ষরতা দূরীকরণ',
            'পড়তে ও লিখতে শিখবে সবাই — এটাই রাষ্ট্রের দায়িত্ব',
            accent=C_TERRA, w=910, h=148, icon_fn=ic_literacy_pen
        )
        self.pill = make_doc_pill('কেউ পেছনে থাকবে না • সবাই এগিয়ে যাবে', C_DEEP, GOLD, pw=820, ph=78, font_sz=33)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.write_cls, t1, z0=1.00, z1=1.09, ax0=0.20, ax1=0.44, ay0=0.24, ay1=0.34)
        f2 = kb_frame(self.write_cls, t2, z0=1.22, z1=1.35, ax0=0.58, ax1=0.68, ay0=0.82, ay1=0.92)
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
# Scene 6 (0:50–0:59.609) — Constitution Book with School & Children Studying Beside It
# =====================================================================
class S6_SchoolChildrenConstitution(ConstScene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১৮'

    def __init__(self):
        super().__init__()
        # Left half: Sunlit rural Bangladesh primary school cleanly framed at x = 0..540
        sch_base = load_photo_base('village_school_road.jpg', bright=1.06, contrast=1.06, color=1.10, headroom=0.06)
        sch_full = kb_frame(sch_base, 0.0, z0=1.02, z1=1.02, ax0=0.45, ax1=0.45)
        # Shift school slightly left so the building stands clearly beside the book
        sch_shift = Image.new('RGB', (W, H))
        sch_shift.paste(sch_full.crop((140, 0, W, H)), (0, 0))
        sch_shift.paste(sch_full.crop((W - 140, 0, W, H)), (W - 140, 0))

        # Right half: Smiling Bangladeshi schoolchildren studying/standing clearly visible at x = 580..1080!
        kids_base = load_photo_base('schoolchildren_smiling.jpg', bright=1.08, contrast=1.06, color=1.10, headroom=0.22)
        # Crop a vertical slice showing the two smiling children in school uniforms cleanly on the right side
        kids_slice = kb_frame(kids_base, 0.0, z0=1.05, z1=1.05, ax0=0.22, ax1=0.22, ay0=0.18, ay1=0.18)
        # Place the smiling children cleanly into the right half (shifted right by +240px so they sit BESIDE the book!)
        kids_shift = Image.new('RGB', (W, H))
        kids_shift.paste(kids_slice.crop((0, 0, W - 240, H)), (240, 0))
        kids_shift.paste(kids_slice.crop((0, 0, 240, H)), (0, 0))

        x = np.linspace(0.0, 1.0, W, dtype=np.float32)[None, :, None]
        m = np.clip((x - 0.43) / 0.14, 0.0, 1.0)
        m = m * m * (3.0 - 2.0 * m)
        comb = (np.asarray(sch_shift, dtype=np.float32) * (1.0 - m) + np.asarray(kids_shift, dtype=np.float32) * m)
        self.bg_pan = Image.fromarray(np.clip(comb, 0, 255).astype(np.uint8), mode='RGB')

        self.scrim = make_scrim(430, 128, 600, 152)
        self.gl = glow(840, 840, 420, 420, 400, (255, 238, 174), 0.85, 1.5)
        self.rays = rays_sprite(1220, 18, 44, (255, 240, 186), 3.6, 12)

        bk = art9.make_const_book(460, 620, 1)
        self.bsp = bk.resize((int(bk.width * 0.56), int(bk.height * 0.56)), RES.LANCZOS)

        self.sch_tag = make_doc_pill('বিদ্যালয়', C_GREEN, GOLD, pw=230, ph=64, font_sz=29)
        self.stu_tag = make_doc_pill('শিক্ষার্থী', C_BLUE, GOLD, pw=230, ph=64, font_sz=29)
        self.card = make_doc_card(
            'সবার শিক্ষা ও নিরক্ষরতা দূরীকরণ',
            'অনুচ্ছেদ ১৭ — শিক্ষিত জাতি গঠনে রাষ্ট্রের অঙ্গীকার',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_edu_pillar
        )
        self.next_pill = make_doc_pill('পরের পর্ব: অনুচ্ছেদ ১৮ • জনস্বাস্থ্য ও নৈতিকতা', C_DEEP, GOLD, pw=880, ph=82, font_sz=31)
        self.glint = [art9.make_glint(r) for r in (7, 11, 15)]
        rnd = random.Random(19)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 420), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = zoom_img(self.bg_pan, lerp(1.0, 1.06, tn), 540, 880).convert('RGBA')
        ga = clamp((tl + 0.1) / 0.9)
        blit(fr, fade(self.gl, ga * 0.72), W // 2 - 420, 810 - 420)
        blit(fr, fade(self.rays, ga * 0.65), W // 2 - 610, 810 - 610)
        fr.alpha_composite(self.scrim)

        # Glowing golden bridge connecting School (left) & Students (right) below the book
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
            sv = _sc(self.sch_tag, qt)
            sc = _sc(self.stu_tag, qt)
            blit(fr, _f(sv, clamp(qt * 1.4)), 220 - sv.width // 2, 1140 - sv.height // 2)
            blit(fr, _f(sc, clamp(qt * 1.4)), W - 220 - sc.width // 2, 1140 - sc.height // 2)

        # Floating Constitution Book centered neatly between the school (left) & smiling students (right)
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
    S1_Article17Book,
    S2_EducationForAll,
    S3_FreeCompulsoryEducation,
    S4_EducationForSociety,
    S5_RemoveIlliteracy,
    S6_SchoolChildrenConstitution,
]
