"""Constitution Episode 22 — Article 19 (সুযোগের সমতা — সবার জন্য সমান সুযোগ)
60-second vertical photorealistic modern documentary educational video (1080x1920, 30fps).
100% freshly AI-generated photorealistic visuals (zero external/stock images), bright & clean modern documentary look,
smooth cinematic transitions, soft very-low-volume instrumental music + attached 6-part Bangla voiceover.

6 scenes strictly frame-synced to constitution-ep22-article19.srt:
  1) 00:00:00.000 --> 00:00:09.598  (অনুচ্ছেদ ১৯) — The Constitution book open to Part II, Article 19 glowing
  2) 00:00:10.000 --> 00:00:19.606  (সবার জন্য সমান সুযোগ) — People from all walks of life moving forward together
  3) 00:00:20.000 --> 00:00:29.589  (অসাম্য দূর করা) — Village and city people working together, bridging the gap
  4) 00:00:30.000 --> 00:00:39.608  (সম্পদের সুষম বণ্টন) — Resources being shared fairly among everyone
  5) 00:00:40.000 --> 00:00:49.597  (নারীদের সমান সুযোগ) — Women studying, working and leading in different fields
  6) 00:00:50.000 --> 00:00:59.614  (পরের পর্ব: অনুচ্ছেদ ২০) — The Constitution book with people of all backgrounds walking forward together

Short, large, readable Bangla on-screen text only. Zero English text on screen."""
import math
import random
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter
from vc_core import *
import vc_books as art9
from vc_props import grad_rrect
from vc_scene import *

PROJ_DIR = Path(__file__).resolve().parent
ASSETS = PROJ_DIR / 'assets'

C_GREEN = (10, 146, 94)
C_DEEP = (6, 86, 58)
C_TEAL = (10, 134, 128)
C_FOREST = (18, 126, 76)
C_GOLD = (232, 174, 44)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# High-Res AI Photorealistic Asset Loader & Smooth Ken Burns Engine
# =====================================================================
def load_ai_photo(filename, min_w=1260, min_h=2240, bright=1.04, contrast=1.05, color=1.06, sharpen=True):
    im = Image.open(ASSETS / filename).convert('RGB')
    if bright != 1.0:
        im = ImageEnhance.Brightness(im).enhance(bright)
    if contrast != 1.0:
        im = ImageEnhance.Contrast(im).enhance(contrast)
    if color != 1.0:
        im = ImageEnhance.Color(im).enhance(color)
    sc = max(min_w / im.width, min_h / im.height)
    nw, nh = int(round(im.width * sc)), int(round(im.height * sc))
    out = im.resize((nw, nh), RES.LANCZOS)
    if sharpen:
        out = out.filter(ImageFilter.UnsharpMask(radius=1.1, percent=92, threshold=3))
    return out


def kb_frame(base_rgb, tn, z0=1.0, z1=1.10, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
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


def make_light_scrim(h_top=360, a_top=92, h_bot=420, a_bot=104):
    """Bright, airy top/bottom gradient scrims that preserve vivid documentary daylight while ensuring crisp legibility."""
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [
            (0.0, (8, 34, 24, a_top)),
            (0.60, (8, 34, 24, int(a_top * 0.42))),
            (1.0, (8, 34, 24, 0)),
        ])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [
            (0.0, (8, 28, 22, 0)),
            (0.55, (8, 28, 22, int(a_bot * 0.50))),
            (1.0, (6, 22, 18, a_bot)),
        ])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_BRIGHT = None


def get_scrim():
    global SCRIM_BRIGHT
    if SCRIM_BRIGHT is None:
        SCRIM_BRIGHT = make_light_scrim(360, 92, 420, 104)
    return SCRIM_BRIGHT


# =====================================================================
# Crisp, Large, Short Bangla Documentary Text Plates & Pills (Zero English)
# =====================================================================
def make_hero_plate(text, grad=((12, 138, 92), (5, 84, 56))):
    """Large, ultra-readable rounded Bangla title plate with gold rim & soft shadow."""
    font_sz = 74
    f = get_font(font_sz)
    while f.getlength(text) > W - 160 and font_sz > 46:
        font_sz -= 2
        f = get_font(font_sz)
    tw = int(math.ceil(f.getlength(text)))
    pw = min(W - 68, max(390, tw + 124))
    ph = 122
    c = C(pw, ph, 2)
    c0 = grad[0] + (246,)
    c1 = grad[1] + (248,)
    grad_rrect(c, 4, 4, pw - 4, ph - 4, ph / 2 - 4, [(0, c0), (1, c1)])
    c.rrect(5, 5, pw - 5, ph - 5, ph / 2 - 5, None, outline=(255, 228, 138, 248), width=3.8)
    c.rrect(11, 11, pw - 11, ph - 11, ph / 2 - 11, None, outline=(255, 255, 255, 62), width=1.4)
    im = c.out()
    ts = text_sprite(text, font_sz, (255, 255, 255), shadow=(0, 0, 0, 150))
    im.alpha_composite(ts, (int((pw - ts.width) / 2), int((ph - ts.height) / 2) - 1))
    return with_shadow(im, blur=18, off=(0, 10), alpha=0.40, pad=24)


def make_short_pill(text, bg_col=C_DEEP, border_col=(255, 226, 136), font_sz=42, alpha=238):
    """Single-line sleek Bangla glass pill — concise, large, legible, non-intrusive."""
    f = get_font(font_sz)
    while f.getlength(text) > W - 140 and font_sz > 30:
        font_sz -= 2
        f = get_font(font_sz)
    tw = int(math.ceil(f.getlength(text)))
    pw = min(W - 76, max(360, tw + 96))
    ph = 88
    c = C(pw, ph, 2)
    c0 = mul(bg_col, 1.18) + (alpha,)
    c1 = mul(bg_col, 0.78) + (alpha,)
    grad_rrect(c, 4, 4, pw - 4, ph - 4, ph / 2 - 4, [(0, c0), (1, c1)])
    c.rrect(5, 5, pw - 5, ph - 5, ph / 2 - 5, None, outline=border_col[:3] + (244,), width=3.2)
    im = c.out()
    ts = text_sprite(text, font_sz, (255, 255, 255), shadow=(0, 0, 0, 130))
    im.alpha_composite(ts, (int((pw - ts.width) / 2), int((ph - ts.height) / 2) - 1))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.36, pad=20)


# =====================================================================
# Photorealistic AI Constitution Book Perspective Embossing & Extraction
# (Exact coordinates measured from s1_constitution_book_hero.jpg & open.jpg)
# =====================================================================
HERO_COVER_QUAD = [(146, 756), (596, 626), (998, 1126), (456, 1316)]
HERO_BOOK_POLY = [
    (76, 816), (78, 782), (92, 758), (114, 748),
    (600, 610), (612, 612),
    (1016, 1132), (1018, 1146), (1004, 1158), (982, 1168),
    (978, 1222), (1004, 1244), (1004, 1258), (992, 1268),
    (430, 1482), (414, 1484), (396, 1474), (372, 1440),
    (194, 1080), (84, 868), (76, 836),
]

OPEN_LEFT_PAGE_QUAD = [(148, 706), (534, 706), (536, 1256), (114, 1256)]
OPEN_RIGHT_PAGE_QUAD = [(544, 706), (934, 706), (964, 1256), (546, 1256)]


def build_embossed_hero_book_image():
    """Return 1080x1920 RGB of s1_constitution_book_hero.jpg with gold-foil 'সংবিধান' perspective-embossed on cover."""
    im = Image.open(ASSETS / 's1_constitution_book_hero.jpg').convert('RGB').resize((W, H), RES.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.05)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.08)

    # High-res cover embossing layer (cleanly positioned on lower half below the gold laurel wreath)
    cw, ch = 600, 800
    c = C(cw, ch, 2)
    # Subtle dark engraved deboss shadow
    c.text((cw / 2 + 4, ch * 0.67 + 5), 'সংবিধান', 106, (6, 30, 20, 175), anchor='ms')
    # Luminous embossed gold-foil text
    c.text((cw / 2, ch * 0.67), 'সংবিধান', 106, (245, 216, 130, 248), anchor='ms')
    # Fine gold ornamental bar + 3 tiny gold stars below
    c.line([(cw / 2 - 138, ch * 0.745), (cw / 2 + 138, ch * 0.745)], (238, 206, 120, 236), 4.0)
    c.poly(star_pts(cw / 2, ch * 0.82, 16), (244, 214, 128, 240))
    for sg in (-1, 1):
        c.poly(star_pts(cw / 2 + sg * 62, ch * 0.82, 10), (238, 206, 120, 228))
    emb = c.out()

    warped = art9.quad_warp(emb, HERO_COVER_QUAD, (W, H))
    out = im.convert('RGBA')
    out.alpha_composite(warped)
    return out.convert('RGB')


def extract_hero_book_sprite(target_w=375):
    """Extract the photorealistic AI Constitution book (with embossed 'সংবিধান') cleanly as an RGBA sprite."""
    hero_rgb = build_embossed_hero_book_image()
    ss = 3
    m = Image.new('L', (W * ss, H * ss), 0)
    md = ImageDraw.Draw(m)
    md.polygon([(x * ss, y * ss) for x, y in HERO_BOOK_POLY], fill=255)
    m = m.resize((W, H), RES.LANCZOS).filter(ImageFilter.GaussianBlur(radius=1.0))
    rgba = hero_rgb.convert('RGBA')
    rgba.putalpha(m)
    bbox = rgba.getbbox()
    crop = rgba.crop(bbox)
    sc = target_w / crop.width
    resized = crop.resize((int(round(crop.width * sc)), int(round(crop.height * sc))), RES.LANCZOS)
    return with_shadow(resized, blur=24, off=(10, 18), alpha=0.44, pad=42)


def build_open_book_layers():
    """Return 1080x1920 base photo + perspective-warped Bangla book pages (left page + right page Part II / glowing Article 19)."""
    base = Image.open(ASSETS / 's1_constitution_book_open.jpg').convert('RGB').resize((W, H), RES.LANCZOS)
    base = ImageEnhance.Brightness(base).enhance(1.05)
    base = ImageEnhance.Contrast(base).enhance(1.05)
    base = ImageEnhance.Color(base).enhance(1.07)

    # Left page: dignified Bangladesh Constitution title & decorative ruled lines
    pw, ph = 520, 680
    cl = C(pw, ph, 2)
    cl.rrect(28, 30, pw - 28, ph - 30, 10, None, outline=(194, 158, 76, 165), width=3.0)
    cl.text((pw / 2, 168), 'বাংলাদেশের', 52, (16, 76, 52, 232), anchor='ms')
    cl.text((pw / 2, 236), 'সংবিধান', 68, (8, 92, 60, 245), anchor='ms')
    cl.line([(pw / 2 - 112, 278), (pw / 2 + 112, 278)], (210, 166, 62, 215), 4.0)
    cl.poly(star_pts(pw / 2, 278, 12), (218, 174, 64, 228))
    cl.text((pw / 2, 360), 'রাষ্ট্র পরিচালনার', 38, (42, 76, 60, 206), anchor='ms')
    cl.text((pw / 2, 412), 'মূলনীতি', 46, (12, 96, 64, 222), anchor='ms')
    for k, ly in enumerate((478, 510, 542, 574)):
        hw = 148 if k < 3 else 104
        cl.line([(pw / 2 - hw, ly), (pw / 2 + hw, ly)], (156, 146, 126, 132), 4.5)
    left_warped = art9.quad_warp(cl.out(), OPEN_LEFT_PAGE_QUAD, (W, H))

    # Right page: Part II header
    cr_head = C(pw, ph, 2)
    cr_head.rrect(28, 30, pw - 28, ph - 30, 10, None, outline=(194, 158, 76, 178), width=3.0)
    cr_head.text((pw / 2, 168), 'দ্বিতীয় ভাগ', 68, (8, 88, 58, 248), anchor='ms')
    cr_head.line([(pw / 2 - 124, 214), (pw / 2 + 124, 214)], (220, 172, 56, 238), 4.5)
    cr_head.poly(star_pts(pw / 2, 214, 14), (232, 182, 58, 248))
    right_head = art9.quad_warp(cr_head.out(), OPEN_RIGHT_PAGE_QUAD, (W, H))

    # Right page: Glowing Article 19 badge with warm golden outer halo
    cr_art = C(pw, ph, 2)
    cr_art.rrect(pw / 2 - 198, 256, pw / 2 + 198, 404, 68, (255, 224, 92, 95))
    cr_art.rrect(pw / 2 - 192, 262, pw / 2 + 192, 398, 62, (255, 234, 134, 140))
    grad_rrect(cr_art, pw / 2 - 186, 268, pw / 2 + 186, 392, 56,
               [(0, (14, 178, 114, 252)), (1, (6, 108, 70, 254))])
    cr_art.rrect(pw / 2 - 180, 274, pw / 2 + 180, 386, 50, None, outline=(255, 242, 164, 255), width=4.4)
    cr_art.text((pw / 2, 352), 'অনুচ্ছেদ ১৯', 68, (255, 255, 255, 255), anchor='ms')
    right_art = art9.quad_warp(cr_art.out(), OPEN_RIGHT_PAGE_QUAD, (W, H))

    # Right page: Subtitle below glowing Article 19
    cr_sub = C(pw, ph, 2)
    cr_sub.text((pw / 2, 476), 'সুযোগের সমতা', 52, (16, 62, 46, 242), anchor='ms')
    cr_sub.text((pw / 2, 538), 'সবার জন্য সমান সুযোগ', 36, (8, 106, 68, 245), anchor='ms')
    for i, col in enumerate((C_GREEN, C_TEAL, C_GOLD, C_FOREST)):
        cr_sub.ell(pw / 2 + (i - 1.5) * 48, 598, 12, 12, col + (235,))
    right_sub = art9.quad_warp(cr_sub.out(), OPEN_RIGHT_PAGE_QUAD, (W, H))

    return base, left_warped, right_head, right_art, right_sub


# =====================================================================
# Base Documentary Scene Class (Bright, Clean, Short Bangla Text Only)
# =====================================================================
class DocScene(Scene):
    plate_cy = 220
    plate_delay = 0.12
    plate_grad = ((12, 138, 92), (5, 84, 56))
    pill_text = ''
    pill_col = C_DEEP
    pill_cy = 1715
    pill_delay = 0.70

    def __init__(self):
        self.plate = make_hero_plate(self.text, grad=self.plate_grad) if self.text else None
        self.pill = make_short_pill(self.pill_text, bg_col=self.pill_col) if self.pill_text else None
        self.scrim = get_scrim()

    def draw_overlays(self, fr_rgba, tl):
        fr_rgba.alpha_composite(self.scrim)
        if self.pill is not None:
            qp = ease_back((tl - self.pill_delay) / 0.60, 1.20)
            if qp > 0.02:
                sp = _sc(self.pill, qp)
                blit(fr_rgba, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, self.pill_cy - sp.height // 2)
        out = fr_rgba.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 1 (0:00.000–0:09.598) — Constitution Book Open to Part II, Article 19 Glowing
# =====================================================================
class S1_Article19Book(DocScene):
    text = 'অনুচ্ছেদ ১৯'
    plate_grad = ((10, 144, 94), (4, 86, 56))
    pill_text = 'সবার জন্য সমান সুযোগ'
    pill_col = C_DEEP
    pill_cy = 1715
    pill_delay = 1.25

    def __init__(self):
        super().__init__()
        hero = build_embossed_hero_book_image()
        self.hero_hi = hero.resize((1260, 2240), RES.LANCZOS)

        base, left_w, r_head, r_art, r_sub = build_open_book_layers()
        self.open_base = base
        self.left_w = left_w
        self.r_head = r_head
        self.r_art = r_art
        self.r_sub = r_sub

        # Glowing golden-emerald aura centered directly over Article 19 on the open right page (x≈748, y≈980)
        self.aura_gold = glow(720, 720, 360, 360, 340, (255, 228, 118), 0.90, 1.45)
        self.aura_em = glow(540, 380, 270, 190, 255, (124, 250, 190), 0.82, 1.55, ry=165)
        self.rays = rays_sprite(1100, 18, 42, (255, 242, 182), 3.4, 12)
        self.glints = [art9.make_glint(r, (255, 242, 180)) for r in (7, 11, 15)]
        self.em_glints = [art9.make_glint(r, (140, 250, 198)) for r in (6, 10)]
        rnd = random.Random(191)
        self.motes = [
            (rnd.uniform(575, 920), rnd.uniform(860, 1120), rnd.uniform(0.6, 1.6),
             rnd.uniform(0, 6.28), rnd.randint(0, 4))
            for _ in range(18)
        ]

    def _render_open_book(self, tl):
        fr = self.open_base.convert('RGBA')
        # Progressive luminous reveal on the open pages
        a_left = clamp((tl - 1.35) / 0.60)
        a_head = clamp((tl - 1.65) / 0.60)
        a_art = clamp((tl - 2.05) / 0.65)
        a_sub = clamp((tl - 2.80) / 0.65)

        if a_left > 0.01:
            fr.alpha_composite(_f(self.left_w, a_left))
        if a_head > 0.01:
            fr.alpha_composite(_f(self.r_head, a_head))

        if a_art > 0.01:
            pulse = 0.80 + 0.20 * math.sin((tl - 2.05) * 3.1)
            blit(fr, fade(self.rays, a_art * 0.68 * pulse), 748 - 550, 980 - 550)
            blit(fr, fade(self.aura_gold, a_art * 0.88 * pulse), 748 - 360, 980 - 360)
            blit(fr, fade(self.aura_em, a_art * 0.86 * pulse), 748 - 270, 980 - 190)
            fr.alpha_composite(_f(self.r_art, a_art))

        if a_sub > 0.01:
            fr.alpha_composite(_f(self.r_sub, a_sub))

        # Gently rising sunlit golden & emerald bokeh motes from the glowing Article 19
        if tl > 2.25:
            ma = clamp((tl - 2.25) / 0.7)
            for (mx, my, spd, ph, gi) in self.motes:
                s = ((tl - 2.25) * 0.24 * spd + ph * 0.15) % 1.0
                px = mx + 22 * math.sin(s * 6.0 + ph)
                py = my - 280 * s
                tw = (0.4 + 0.6 * math.sin(tl * 3.4 + ph)) * math.sin(s * math.pi) * ma
                if tw > 0.08:
                    g = self.glints[gi] if gi < 3 else self.em_glints[gi - 3]
                    blit(fr, fade(g, tw * 0.85), px - g.width / 2, py - g.height / 2)

        # Gentle cinematic zoom toward the glowing open right page
        t_open = clamp((tl - 1.35) / 8.2)
        z = lerp(1.00, 1.12, ease_io(t_open))
        cx = lerp(540, 615, ease_io(t_open))
        cy = lerp(985, 985, ease_io(t_open))
        return zoom_img(fr.convert('RGB'), z, cx, cy)

    def render(self, tl):
        # Beat 1 (0.0–1.35s): Photorealistic emerald-gold Constitution book on sunlit oak desk
        # Smooth luminous dissolve (1.35–2.05s) -> Beat 2 (2.05–9.60s): Open Constitution book, Part II Article 19 glowing!
        if tl < 1.35:
            base = kb_frame(self.hero_hi, clamp(tl / 2.1), z0=1.01, z1=1.08, ax0=0.50, ax1=0.52, ay0=0.48, ay1=0.52)
        elif tl < 2.05:
            f1 = kb_frame(self.hero_hi, clamp(tl / 2.1), z0=1.01, z1=1.08, ax0=0.50, ax1=0.52, ay0=0.48, ay1=0.52)
            f2 = self._render_open_book(tl)
            e = ease_io((tl - 1.35) / 0.70)
            base = Image.blend(f1, f2, e)
        else:
            base = self._render_open_book(tl)

        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 2 (0:10.000–0:19.606) — People From All Walks of Life Moving Forward Together
# =====================================================================
class S2_EqualOpportunity(DocScene):
    text = 'সবার জন্য সমান সুযোগ'
    plate_grad = ((10, 148, 92), (5, 88, 56))
    pill_text = 'সমান সুযোগ মানেই ন্যায়'
    pill_col = C_DEEP

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s2_people_moving_forward.jpg', bright=1.04, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s2_students_farmers_workers.jpg', bright=1.04, contrast=1.05, color=1.07)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.shot1, t1, z0=1.00, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.50, ay1=0.54)
        f2 = kb_frame(self.shot2, t2, z0=1.01, z1=1.09, ax0=0.48, ax1=0.52, ay0=0.50, ay1=0.54)
        if tl < 4.30:
            base = f1
        elif tl < 5.10:
            base = Image.blend(f1, f2, ease_io((tl - 4.30) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 3 (0:20.000–0:29.589) — Village and City People Working Together, Bridging the Gap
# =====================================================================
class S3_BridgeInequality(DocScene):
    text = 'অসাম্য দূর করা'
    plate_grad = ((14, 138, 124), (7, 84, 78))
    pill_text = 'ধনী-গরিবের ফারাক কমানো'
    pill_col = (8, 78, 74)

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s3_village_city_together.jpg', bright=1.04, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s3_bridging_gap_teamwork.jpg', bright=1.04, contrast=1.05, color=1.07)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.shot1, t1, z0=1.00, z1=1.08, ax0=0.48, ax1=0.52, ay0=0.48, ay1=0.52)
        f2 = kb_frame(self.shot2, t2, z0=1.00, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.46, ay1=0.50)
        if tl < 4.30:
            base = f1
        elif tl < 5.10:
            base = Image.blend(f1, f2, ease_io((tl - 4.30) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 4 (0:30.000–0:39.608) — Resources Being Shared Fairly Among Everyone
# =====================================================================
class S4_FairDistribution(DocScene):
    text = 'সম্পদের সুষম বণ্টন'
    plate_grad = ((16, 144, 114), (8, 86, 70))
    pill_text = 'সম্পদ সবার, সুযোগ সবার'
    pill_col = C_DEEP

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s4_fair_resources_community.jpg', bright=1.04, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s4_shared_prosperity_infra.jpg', bright=1.04, contrast=1.05, color=1.07)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.shot1, t1, z0=1.00, z1=1.08, ax0=0.48, ax1=0.52, ay0=0.48, ay1=0.52)
        f2 = kb_frame(self.shot2, t2, z0=1.01, z1=1.09, ax0=0.50, ax1=0.50, ay0=0.50, ay1=0.46)
        if tl < 4.30:
            base = f1
        elif tl < 5.10:
            base = Image.blend(f1, f2, ease_io((tl - 4.30) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 5 (0:40.000–0:49.597) — Women Studying, Working and Leading in Different Fields
# =====================================================================
class S5_WomenOpportunity(DocScene):
    text = 'নারীদের সমান সুযোগ'
    plate_grad = ((18, 136, 98), (9, 82, 58))
    pill_text = 'নারীর অগ্রগতিই দেশের অগ্রগতি'
    pill_col = (8, 76, 56)

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s5_women_studying.jpg', bright=1.04, contrast=1.05, color=1.06)
        self.shot2 = load_ai_photo('s5_women_working_leading.jpg', bright=1.04, contrast=1.05, color=1.06)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.shot1, t1, z0=1.00, z1=1.08, ax0=0.48, ax1=0.52, ay0=0.50, ay1=0.52)
        f2 = kb_frame(self.shot2, t2, z0=1.00, z1=1.08, ax0=0.52, ax1=0.48, ay0=0.48, ay1=0.50)
        if tl < 4.30:
            base = f1
        elif tl < 5.10:
            base = Image.blend(f1, f2, ease_io((tl - 4.30) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 6 (0:50.000–0:59.614) — Constitution Book with People of All Backgrounds Walking Forward Together
# =====================================================================
class S6_ConstitutionAndPeople(DocScene):
    text = 'পরের পর্ব: অনুচ্ছেদ ২০'
    plate_grad = ((10, 140, 94), (5, 82, 56))
    pill_text = 'সমান সুযোগ মানেই সবার সমান পথ'
    pill_col = C_DEEP
    pill_cy = 1720
    pill_delay = 0.85

    def __init__(self):
        super().__init__()
        self.people = load_ai_photo('s6_people_walking_forward_hero.jpg', bright=1.04, contrast=1.05, color=1.07)
        self.book_sp = extract_hero_book_sprite(target_w=314)
        self.book_glow = glow(540, 540, 270, 270, 250, (255, 240, 174), 0.74, 1.5)
        self.rays = rays_sprite(720, 16, 32, (255, 244, 192), 3.4, 12)
        self.glints = [art9.make_glint(r, (255, 242, 178)) for r in (6, 10, 13)]
        rnd = random.Random(22)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(118, 210), rnd.randint(0, 2), rnd.uniform(0, 6.28))
                   for _ in range(12)]
        self.scrim = make_light_scrim(350, 92, 360, 114)

    def render(self, tl):
        tn = self.tn(tl)
        # Keep the 5 smiling people cleanly framed center-to-right while opening generous sunlit road space on the left
        base = kb_frame(self.people, tn, z0=1.00, z1=1.045, ax0=0.40, ax1=0.48, ay0=0.48, ay1=0.46)
        fr = base.convert('RGBA')

        # Photorealistic AI Constitution book placed cleanly beside the walking people on the left (center x=174, y=1155)
        bx, by = 174, 1155
        qb = ease_back((tl - 0.22) / 0.72, 1.12)
        if qb > 0.02:
            ga = clamp(qb * 1.2)
            bob = 5.5 * math.sin(tl * 1.6)
            blit(fr, fade(self.book_glow, ga * 0.64), bx - 270, int(by - 270 + bob))
            blit(fr, fade(self.rays, ga * 0.44), bx - 360, int(by - 360 + bob))
            sp = _sc(self.book_sp, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), bx - sp.width // 2, int(by - sp.height // 2 + bob))

            for (ph, r, si, tw) in self.sp:
                ang = ph + tl * 0.34
                gx = bx + r * math.cos(ang)
                gy = by + 0.75 * r * math.sin(ang) + bob
                if 0.5 + 0.5 * math.sin(tl * 2.8 + tw) > 0.32:
                    g = self.glints[si]
                    blit(fr, fade(g, ga * 0.85), gx - g.width / 2, gy - g.height / 2)

        return self.draw_overlays(fr, tl)


SCENES = [
    S1_Article19Book,
    S2_EqualOpportunity,
    S3_BridgeInequality,
    S4_FairDistribution,
    S5_WomenOpportunity,
    S6_ConstitutionAndPeople,
]
