"""Constitution Episode 23 — Article 20 (কাজের অধিকার ও কর্তব্য)
60-second vertical photorealistic modern documentary educational video (1080x1920, 30fps).
100% freshly AI-generated photorealistic visuals (zero external/stock images), bright & clean modern documentary style,
smooth cinematic transitions, soft very-low-volume instrumental music + attached 6-part Bangla voiceover.

Every scene carries:
  - One VERY LARGE, bold Bangla headline (>= 320px height = >= 1/6 of 1920px frame height)
  - Crisp, correctly spelled bottom Bangla subtitles of the exact SRT voice line (readable with sound off)
  - ZERO English text anywhere on screen

6 scenes strictly frame-synced to constitution-ep23-article20.srt:
  1) 00:00:00.000 --> 00:00:09.600  (কাজ না করে আয়?)        — Hardworking people at work + Constitution book appearing at end
  2) 00:00:10.000 --> 00:00:19.594  (কাজের অধিকার)            — Farmer, worker, teacher, and office people busy at work
  3) 00:00:20.000 --> 00:00:29.604  (কাজ অনুযায়ী পারিশ্রমিক)  — Worker receiving fair payment in hand after finishing work
  4) 00:00:30.000 --> 00:00:39.584  (বিনা পরিশ্রমে আয় নয়)    — People earning through hard work, nobody sitting idle
  5) 00:00:40.000 --> 00:00:49.588  (সব কাজই সম্মানের)        — Craftsman working with hands + person thinking and writing
  6) 00:00:50.000 --> 00:00:59.590  (পরের পর্ব: অনুচ্ছেদ ২১)   — The Constitution book beside proud working people
"""
import math
import random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont
from vc_core import *
import vc_books as art9
from vc_scene import *

PROJ_DIR = Path(__file__).resolve().parent
ASSETS = PROJ_DIR / 'assets'
STUDIO_DIR = PROJ_DIR.parent.parent
FONT_BOLD = STUDIO_DIR / 'assets' / 'fonts' / 'HindSiliguri-Bold.ttf'

C_GOLD = (255, 224, 54)
C_WHITE = (255, 255, 255)
C_DEEP = (6, 28, 20)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


def _load_font_raqm(sz):
    try:
        return ImageFont.truetype(str(FONT_BOLD), int(round(sz)), layout_engine=ImageFont.Layout.RAQM)
    except Exception:
        return get_font(int(round(sz)))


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


def kb_frame(base_rgb, tn, z0=1.0, z1=1.09, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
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


def make_doc_scrim(h_top=520, a_top=148, h_bot=460, a_bot=168):
    """Bright daylight-preserving top/bottom gradient scrims for ultra-legible giant headline + bottom subtitles."""
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [
            (0.0, (5, 24, 17, a_top)),
            (0.55, (5, 24, 17, int(a_top * 0.62))),
            (0.82, (5, 24, 17, int(a_top * 0.22))),
            (1.0, (5, 24, 17, 0)),
        ])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [
            (0.0, (5, 20, 15, 0)),
            (0.32, (5, 20, 15, int(a_bot * 0.34))),
            (0.68, (5, 20, 15, int(a_bot * 0.78))),
            (1.0, (4, 16, 12, a_bot)),
        ])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_DOC = None


def get_doc_scrim():
    global SCRIM_DOC
    if SCRIM_DOC is None:
        SCRIM_DOC = make_doc_scrim(520, 148, 460, 168)
    return SCRIM_DOC


# =====================================================================
# Crisp 2x Supersampled Outlined Bangla Text (Zero Conjunct Artifacts)
# =====================================================================
def render_outlined_bangla(
    text,
    font_sz,
    fill_rgb,
    outline_px=13,
    outline_rgb=(5, 20, 14),
    shadow_off=(0, 12),
    shadow_blur=18,
    shadow_alpha=0.72,
    ss=2,
):
    """Render crystal-clear RAQM-shaped Bangla text with exact circular Euclidean outline + soft shadow."""
    pad = (outline_px + shadow_blur + max(abs(shadow_off[0]), abs(shadow_off[1])) + 14) * ss
    f = _load_font_raqm(font_sz * ss)
    tmp = Image.new('RGBA', (10, 10), (0, 0, 0, 0))
    td = ImageDraw.Draw(tmp)
    bbox = td.textbbox((0, 0), text, font=f)
    tw = max(1, bbox[2] - bbox[0])
    th = max(1, bbox[3] - bbox[1])
    cw = tw + 2 * pad
    ch = th + 2 * pad

    mask_im = Image.new('L', (cw, ch), 0)
    md = ImageDraw.Draw(mask_im)
    md.text((pad - bbox[0], pad - bbox[1]), text, font=f, fill=255)

    arr = np.asarray(mask_im, dtype=np.float32) / 255.0
    r = int(round(outline_px * ss))
    if r > 0:
        fg = arr >= 0.45
        INF = 1e9
        dt = np.where(fg, 0.0, INF).astype(np.float32)

        def edt1d(f_arr):
            out = f_arr.copy()
            for k in range(1, r + 3):
                k2 = float(k * k)
                up = np.empty_like(f_arr)
                up[:-k] = f_arr[k:] + k2
                up[-k:] = INF
                dn = np.empty_like(f_arr)
                dn[k:] = f_arr[:-k] + k2
                dn[:k] = INF
                np.minimum(out, up, out=out)
                np.minimum(out, dn, out=out)
            return out

        dt = edt1d(dt)
        dt = edt1d(dt.T).T
        dist = np.sqrt(dt)
        out_alpha = np.clip((r + 0.8 - dist) / 1.6, 0.0, 1.0)
        out_alpha = np.maximum(out_alpha, arr)
    else:
        out_alpha = arr

    out_mask = Image.fromarray(np.clip(out_alpha * 255.0, 0, 255).astype(np.uint8), mode='L')
    canvas = Image.new('RGBA', (cw, ch), (0, 0, 0, 0))

    if shadow_alpha > 0:
        sh_mask = out_mask.filter(ImageFilter.GaussianBlur(shadow_blur * ss))
        sh_a = sh_mask.point(lambda v: int(v * shadow_alpha))
        sh_layer = Image.new('RGBA', (cw, ch), (0, 0, 0, 255))
        sh_layer.putalpha(sh_a)
        canvas.alpha_composite(sh_layer, (int(shadow_off[0] * ss), int(shadow_off[1] * ss)))

    if r > 0:
        ol_layer = Image.new('RGBA', (cw, ch), outline_rgb + (255,))
        ol_layer.putalpha(out_mask)
        canvas.alpha_composite(ol_layer, (0, 0))

    fill_layer = Image.new('RGBA', (cw, ch), fill_rgb + (255,))
    fill_layer.putalpha(mask_im)
    canvas.alpha_composite(fill_layer, (0, 0))

    res = canvas.resize((cw // ss, ch // ss), RES.LANCZOS)
    return res, (tw // ss, th // ss, pad // ss)


def make_giant_headline_sprite(line1, line2, accent_first=False, max_w=960):
    """Build a HUGE bold 2-line Bangla headline sprite >= 330px tall (>= 1/6 of 1920px frame height)."""
    sz1 = 152
    while _load_font_raqm(sz1).getlength(line1) > max_w and sz1 > 98:
        sz1 -= 2
    sz2 = 156
    while _load_font_raqm(sz2).getlength(line2) > max_w and sz2 > 98:
        sz2 -= 2

    c1 = C_GOLD if accent_first else C_WHITE
    c2 = C_WHITE if accent_first else C_GOLD

    im1, (w1, h1, p1) = render_outlined_bangla(
        line1, sz1, c1, outline_px=14, outline_rgb=(5, 22, 15), shadow_off=(0, 11), shadow_blur=18, shadow_alpha=0.76
    )
    im2, (w2, h2, p2) = render_outlined_bangla(
        line2, sz2, c2, outline_px=15, outline_rgb=(5, 22, 15), shadow_off=(0, 12), shadow_blur=18, shadow_alpha=0.78
    )

    line_gap = 20
    bar_gap = 28
    bar_h = 10
    content_h = h1 + line_gap + h2 + bar_gap + bar_h
    # Guarantee visible block is >= 332px (> 320px = 1/6 of 1920px frame height)
    extra_pad = max(0, (336 - content_h) // 2)
    total_w = W
    total_h = content_h + extra_pad * 2 + 120

    sp = Image.new('RGBA', (total_w, total_h), (0, 0, 0, 0))
    y1 = 56 + extra_pad
    y2 = y1 + h1 + line_gap
    sp.alpha_composite(im1, ((total_w - w1) // 2 - p1, y1 - p1))
    sp.alpha_composite(im2, ((total_w - w2) // 2 - p2, y2 - p2))

    # Crisp golden-emerald accent bar directly beneath the giant headline
    bar_w = min(560, max(300, max(w1, w2) - 80))
    bx0 = (total_w - bar_w) // 2
    by0 = y2 + h2 + bar_gap
    d = ImageDraw.Draw(sp)
    d.rounded_rectangle([bx0 - 2, by0 - 2, bx0 + bar_w + 2, by0 + bar_h + 2], radius=6, fill=(5, 22, 15, 220))
    d.rounded_rectangle([bx0, by0, bx0 + bar_w, by0 + bar_h], radius=5, fill=(255, 222, 66, 248))
    return sp


def make_subtitle_card(lines, font_sz=52, max_w=960):
    """Sleek frosted dark-emerald Bangla subtitle card at bottom, 100% readable with sound off."""
    # Auto-fit longest line safely within max_w
    sz = font_sz
    while max(_load_font_raqm(sz).getlength(ln) for ln in lines) > max_w - 56 and sz > 32:
        sz -= 2

    rendered = []
    for ln in lines:
        im, (tw, th, pad) = render_outlined_bangla(
            ln, sz, (255, 255, 255),
            outline_px=3, outline_rgb=(4, 18, 12),
            shadow_off=(0, 3), shadow_blur=4, shadow_alpha=0.50,
            ss=2,
        )
        rendered.append((im, tw, th, pad))

    line_gap = 16
    inner_w = max(r[1] for r in rendered)
    inner_h = sum(r[2] for r in rendered) + line_gap * (len(rendered) - 1)
    pad_x = 46
    pad_y = 26
    box_w = min(W - 64, max(440, inner_w + pad_x * 2))
    box_h = inner_h + pad_y * 2

    # 2x supersampled glass pill background with golden hairline border
    ss = 2
    bg = Image.new('RGBA', (box_w * ss, box_h * ss), (0, 0, 0, 0))
    y = np.linspace(0.0, 1.0, box_h * ss, dtype=np.float32)[:, None]
    c0 = np.array([7, 36, 26, 228], dtype=np.float32)
    c1 = np.array([4, 22, 16, 238], dtype=np.float32)
    grad = (c0 * (1.0 - y) + c1 * y).astype(np.uint8)
    grad_im = Image.fromarray(np.broadcast_to(grad[:, None, :], (box_h * ss, box_w * ss, 4)).copy(), mode='RGBA')

    mask = Image.new('L', (box_w * ss, box_h * ss), 0)
    md = ImageDraw.Draw(mask)
    rad = 28 * ss
    md.rounded_rectangle([3, 3, box_w * ss - 4, box_h * ss - 4], radius=rad, fill=255)
    grad_im.putalpha(Image.fromarray(
        ((np.asarray(grad_im.getchannel('A'), dtype=np.float32) *
          np.asarray(mask, dtype=np.float32)) / 255.0).astype(np.uint8),
        mode='L',
    ))
    bg.alpha_composite(grad_im)
    bd = ImageDraw.Draw(bg)
    bd.rounded_rectangle([3, 3, box_w * ss - 4, box_h * ss - 4], radius=rad, outline=(255, 226, 128, 210), width=5)
    card = bg.resize((box_w, box_h), RES.LANCZOS)

    cy = pad_y
    for (im, tw, th, pad) in rendered:
        card.alpha_composite(im, ((box_w - tw) // 2 - pad, cy - pad))
        cy += th + line_gap

    return with_shadow(card, blur=16, off=(0, 8), alpha=0.45, pad=22)


# =====================================================================
# Photorealistic AI Constitution Book Perspective Embossing & Extraction
# (Exact pixel coordinates measured from s1_constitution_book_ep20.jpg)
# =====================================================================
BOOK_COVER_QUAD = [(210, 742), (598, 636), (900, 1172), (478, 1304)]
BOOK_OUTER_POLY = [
    (56, 756), (58, 728), (72, 706), (102, 696),
    (636, 560), (648, 562), (654, 574),
    (1034, 1208), (1036, 1222), (1024, 1234), (1000, 1244),
    (998, 1296), (1018, 1312), (1016, 1328), (1002, 1336),
    (402, 1528), (384, 1526), (366, 1506), (356, 1468),
    (184, 1088), (62, 796), (56, 756),
]

_CACHED_BOOK_IMG = None
_CACHED_BOOK_SPRITE = {}


def build_embossed_constitution_book():
    """Return 1080x1920 RGB of s1_constitution_book_ep20.jpg with gold-foil 'বাংলাদেশের সংবিধান · অনুচ্ছেদ ২০' embossed on cover."""
    global _CACHED_BOOK_IMG
    if _CACHED_BOOK_IMG is not None:
        return _CACHED_BOOK_IMG

    im = Image.open(ASSETS / 's1_constitution_book_ep20.jpg').convert('RGB').resize((W, H), RES.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(1.05)
    im = ImageEnhance.Contrast(im).enhance(1.06)
    im = ImageEnhance.Color(im).enhance(1.07)

    cw, ch = 640, 860
    c = C(cw, ch, 2)

    # Gold crest star & ornamental line at top
    c.poly(star_pts(cw / 2, ch * 0.21, 24), (246, 218, 132, 242))
    for sg in (-1, 1):
        c.poly(star_pts(cw / 2 + sg * 68, ch * 0.21, 12), (238, 208, 122, 224))
    c.line([(cw / 2 - 175, ch * 0.275), (cw / 2 + 175, ch * 0.275)], (240, 210, 124, 232), 4.2)

    # Embossed Bangla cover title: "বাংলাদেশের সংবিধান"
    c.text((cw / 2 + 3, ch * 0.40 + 4), 'বাংলাদেশের', 64, (4, 24, 16, 175), anchor='ms')
    c.text((cw / 2, ch * 0.40), 'বাংলাদেশের', 64, (246, 220, 138, 246), anchor='ms')

    c.text((cw / 2 + 4, ch * 0.535 + 5), 'সংবিধান', 112, (4, 24, 16, 185), anchor='ms')
    c.text((cw / 2, ch * 0.535), 'সংবিধান', 112, (250, 224, 140, 252), anchor='ms')

    # Decorative gold divider
    c.line([(cw / 2 - 160, ch * 0.615), (cw / 2 + 160, ch * 0.615)], (242, 212, 126, 236), 4.0)

    # Luminous Article 20 plaque embossed directly on cover
    c.rrect(cw / 2 - 196, ch * 0.665, cw / 2 + 196, ch * 0.805, 52, (10, 74, 50, 210),
            outline=(252, 228, 146, 250), width=4.6)
    c.text((cw / 2 + 3, ch * 0.76 + 3), 'অনুচ্ছেদ ২০', 66, (4, 22, 15, 170), anchor='ms')
    c.text((cw / 2, ch * 0.76), 'অনুচ্ছেদ ২০', 66, (255, 242, 184, 255), anchor='ms')

    # Small bottom stars
    for sg in (-1, 0, 1):
        r = 14 if sg == 0 else 9
        c.poly(star_pts(cw / 2 + sg * 54, ch * 0.875, r), (242, 214, 128, 232))

    warped = art9.quad_warp(c.out(), BOOK_COVER_QUAD, (W, H))
    out = im.convert('RGBA')
    out.alpha_composite(warped)
    _CACHED_BOOK_IMG = out.convert('RGB')
    return _CACHED_BOOK_IMG


def extract_constitution_book_sprite(target_w=360):
    """Extract our freshly AI-generated & embossed Constitution book cleanly as an RGBA sprite."""
    if target_w in _CACHED_BOOK_SPRITE:
        return _CACHED_BOOK_SPRITE[target_w]
    hero_rgb = build_embossed_constitution_book()
    ss = 3
    m = Image.new('L', (W * ss, H * ss), 0)
    md = ImageDraw.Draw(m)
    md.polygon([(x * ss, y * ss) for x, y in BOOK_OUTER_POLY], fill=255)
    m = m.resize((W, H), RES.LANCZOS).filter(ImageFilter.GaussianBlur(radius=1.0))
    rgba = hero_rgb.convert('RGBA')
    rgba.putalpha(m)
    bbox = rgba.getbbox()
    crop = rgba.crop(bbox)
    sc = target_w / crop.width
    resized = crop.resize((int(round(crop.width * sc)), int(round(crop.height * sc))), RES.LANCZOS)
    sp = with_shadow(resized, blur=24, off=(10, 18), alpha=0.45, pad=42)
    _CACHED_BOOK_SPRITE[target_w] = sp
    return sp


# =====================================================================
# Base Documentary Scene Class: Giant Bangla Headline + Synced Bottom Subtitles
# =====================================================================
class Ep20DocScene(Scene):
    headline_lines = ('', '')
    accent_first = False
    headline_y = 62
    subtitle_beats = []  # list of (t_start, t_end, [line1, line2])
    subtitle_cy = 1690

    def __init__(self):
        self.text = ''  # Disable default small plate_draw; we draw our giant >= 1/6-height Bangla headline!
        self.scrim = get_doc_scrim()
        l1, l2 = self.headline_lines
        self.headline_sp = make_giant_headline_sprite(l1, l2, accent_first=self.accent_first)
        self.sub_sprites = [
            (t0, t1, make_subtitle_card(lines))
            for (t0, t1, lines) in self.subtitle_beats
        ]

    def draw_overlays(self, fr_rgba, tl):
        fr_rgba.alpha_composite(self.scrim)

        # Giant bold Bangla headline (>= 1/6 frame height) — visible immediately from cue start with crisp spring-in!
        hp = ease_out(clamp(tl / 0.32))
        hy_off = int(round((1.0 - hp) * -28))
        ha = clamp(tl / 0.18 + 0.15)
        blit(fr_rgba, _f(self.headline_sp, ha), 0, self.headline_y + hy_off)

        # Synchronized bottom Bangla subtitles of the exact voice line (strictly bounded within cue!)
        for (t0, t1, sp) in self.sub_sprites:
            if t0 <= tl <= t1:
                a_in = clamp((tl - t0) / 0.18)
                a_out = clamp((t1 - tl) / 0.16)
                a = min(a_in, a_out)
                if a > 0.02:
                    slide_y = int(round((1.0 - ease_out(a_in)) * 18))
                    blit(
                        fr_rgba,
                        _f(sp, a),
                        W // 2 - sp.width // 2,
                        self.subtitle_cy - sp.height // 2 + slide_y,
                    )
                break

        return fr_rgba.convert('RGB')


# =====================================================================
# Scene 1 (0:00.000–0:09.600) — Hardworking People at Work -> Constitution Book Appearing at End
# =====================================================================
class S1_WorkAndConstitution(Ep20DocScene):
    headline_lines = ('কাজ না করে', 'আয়?')
    accent_first = False
    subtitle_beats = [
        (0.00, 2.35, ['কাজ না করে আয় করা যায়?']),
        (2.35, 6.45, ['অনুচ্ছেদ উনিশের পর এবার অনুচ্ছেদ বিশ,', 'কাজের অধিকার ও কর্তব্য।']),
        (6.45, 9.60, ['চলো, আজকের পর্বে', 'সহজ করে জেনে নিই।']),
    ]

    def __init__(self):
        super().__init__()
        self.workers = load_ai_photo('s1_hardworking_people.jpg', bright=1.05, contrast=1.06, color=1.08)
        book_rgb = build_embossed_constitution_book()
        self.book_hi = book_rgb.resize((1260, 2240), RES.LANCZOS)
        self.aura_gold = glow(680, 680, 340, 340, 320, (255, 228, 120), 0.78, 1.45)
        self.rays = rays_sprite(920, 18, 38, (255, 242, 182), 3.4, 12)
        self.glints = [art9.make_glint(r, (255, 242, 182)) for r in (7, 10, 14)]
        rnd = random.Random(201)
        self.motes = [
            (rnd.uniform(220, 860), rnd.uniform(760, 1340), rnd.uniform(0.6, 1.4), rnd.uniform(0, 6.28), rnd.randint(0, 2))
            for _ in range(14)
        ]

    def _render_book_beat(self, tl):
        tb = clamp((tl - 5.10) / 4.50)
        base = kb_frame(self.book_hi, ease_io(tb), z0=1.01, z1=1.10, ax0=0.50, ax1=0.52, ay0=0.50, ay1=0.52)
        fr = base.convert('RGBA')
        ga = clamp((tl - 5.40) / 0.80)
        if ga > 0.02:
            pulse = 0.82 + 0.18 * math.sin(tl * 3.0)
            blit(fr, fade(self.rays, ga * 0.48 * pulse), 540 - 460, 1020 - 460)
            blit(fr, fade(self.aura_gold, ga * 0.56 * pulse), 540 - 340, 1020 - 340)
            for (mx, my, spd, ph, gi) in self.motes:
                s = ((tl - 5.2) * 0.25 * spd + ph * 0.15) % 1.0
                px = mx + 20 * math.sin(s * 5.8 + ph)
                py = my - 220 * s
                tw = (0.4 + 0.6 * math.sin(tl * 3.4 + ph)) * math.sin(s * math.pi) * ga
                if tw > 0.08:
                    g = self.glints[gi]
                    blit(fr, fade(g, tw * 0.85), px - g.width / 2, py - g.height / 2)
        return fr.convert('RGB')

    def render(self, tl):
        # 0.00–5.20s: Hardworking farmer, potter craftsman & technician at work
        # 5.20–6.10s: Smooth luminous dissolve into the Constitution book (Article 20)
        # 6.10–9.60s: Sunlit embossed Constitution book appearing at the end of Scene 1
        f_work = kb_frame(self.workers, clamp(tl / 6.10), z0=1.00, z1=1.09, ax0=0.50, ax1=0.48, ay0=0.52, ay1=0.54)
        if tl < 5.20:
            base = f_work
        elif tl < 6.10:
            f_book = self._render_book_beat(tl)
            base = Image.blend(f_work, f_book, ease_io((tl - 5.20) / 0.90))
        else:
            base = self._render_book_beat(tl)
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 2 (0:10.000–0:19.594) — Farmer, Worker, Teacher & Office People Busy at Work
# =====================================================================
class S2_RightToWork(Ep20DocScene):
    headline_lines = ('কাজের', 'অধিকার')
    accent_first = True
    subtitle_beats = [
        (0.00, 3.40, ['অনুচ্ছেদ বিশ বলছে, কাজ করা', 'প্রত্যেক নাগরিকের অধিকার,']),
        (3.40, 6.80, ['কর্তব্য আর সম্মানের বিষয়,', 'যে কাজ করতে পারে।']),
        (6.80, 9.59, ['এটাই সবচেয়ে বড় কথা,', 'মনে রেখো।']),
    ]

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s2_farmer_and_worker.jpg', bright=1.04, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s2_teacher_and_office.jpg', bright=1.04, contrast=1.05, color=1.07)

    def render(self, tl):
        f1 = kb_frame(self.shot1, clamp(tl / 5.2), z0=1.00, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.50, ay1=0.53)
        f2 = kb_frame(self.shot2, clamp((tl - 4.4) / 5.4), z0=1.01, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.50, ay1=0.53)
        if tl < 4.40:
            base = f1
        elif tl < 5.20:
            base = Image.blend(f1, f2, ease_io((tl - 4.40) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 3 (0:20.000–0:29.604) — Worker Receiving Fair Payment in Hand After Finishing Work
# =====================================================================
class S3_FairPayment(Ep20DocScene):
    headline_lines = ('কাজ অনুযায়ী', 'পারিশ্রমিক')
    accent_first = False
    subtitle_beats = [
        (0.00, 3.20, ['আর প্রত্যেকে তার কাজের', 'পারিশ্রমিক পাবে, এই নীতিতে,']),
        (3.20, 6.50, ['যার যেমন সামর্থ্য, সে তেমন দেবে,', 'আর কাজ অনুযায়ী পাবে।']),
        (6.50, 9.60, ['এই নীতিটাই এখানে', 'সবচেয়ে বড় কথা।']),
    ]

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s3_fair_payment_hand.jpg', bright=1.05, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s3_happy_worker_wage.jpg', bright=1.05, contrast=1.05, color=1.07)

    def render(self, tl):
        f1 = kb_frame(self.shot1, clamp(tl / 5.3), z0=1.00, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.48, ay1=0.52)
        f2 = kb_frame(self.shot2, clamp((tl - 4.5) / 5.3), z0=1.00, z1=1.08, ax0=0.48, ax1=0.52, ay0=0.48, ay1=0.52)
        if tl < 4.50:
            base = f1
        elif tl < 5.30:
            base = Image.blend(f1, f2, ease_io((tl - 4.50) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 4 (0:30.000–0:39.584) — People Earning Through Hard Work, Nobody Sitting Idle
# =====================================================================
class S4_NoUnearnedIncome(Ep20DocScene):
    headline_lines = ('বিনা পরিশ্রমে', 'আয় নয়')
    accent_first = True
    subtitle_beats = [
        (0.00, 3.30, ['তারপর, রাষ্ট্র এমন অবস্থা', 'তৈরির চেষ্টা করবে,']),
        (3.30, 6.75, ['যাতে বিনা পরিশ্রমে আয় ভোগ', 'করা না যায়, কাজই হয় আসল।']),
        (6.75, 9.58, ['এটাই এই অনুচ্ছেদের কথা।']),
    ]

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s4_active_earners_workshop.jpg', bright=1.05, contrast=1.06, color=1.07)
        self.shot2 = load_ai_photo('s4_honest_effort_team.jpg', bright=1.04, contrast=1.05, color=1.07)

    def render(self, tl):
        f1 = kb_frame(self.shot1, clamp(tl / 5.2), z0=1.00, z1=1.08, ax0=0.48, ax1=0.52, ay0=0.52, ay1=0.55)
        f2 = kb_frame(self.shot2, clamp((tl - 4.4) / 5.4), z0=1.00, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.52, ay1=0.55)
        if tl < 4.40:
            base = f1
        elif tl < 5.20:
            base = Image.blend(f1, f2, ease_io((tl - 4.40) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 5 (0:40.000–0:49.588) — Craftsman Working With Hands + Person Thinking and Writing
# =====================================================================
class S5_DignityOfAllWork(Ep20DocScene):
    headline_lines = ('সব কাজই', 'সম্মানের')
    accent_first = False
    subtitle_beats = [
        (0.00, 3.20, ['আর বুদ্ধির কাজ হোক', 'বা শরীরের কাজ,']),
        (3.20, 6.80, ['সব কাজই যেন মানুষের সৃজনশীলতা', 'আর ব্যক্তিত্বের প্রকাশ হয়।']),
        (6.80, 9.59, ['সব কাজেরই সমান মূল্য আছে।']),
    ]

    def __init__(self):
        super().__init__()
        self.shot1 = load_ai_photo('s5_craftsman_hands.jpg', bright=1.06, contrast=1.05, color=1.07)
        self.shot2 = load_ai_photo('s5_creative_writer_thinker.jpg', bright=1.04, contrast=1.05, color=1.06)

    def render(self, tl):
        f1 = kb_frame(self.shot1, clamp(tl / 5.2), z0=1.00, z1=1.08, ax0=0.50, ax1=0.52, ay0=0.48, ay1=0.52)
        f2 = kb_frame(self.shot2, clamp((tl - 4.4) / 5.4), z0=1.00, z1=1.08, ax0=0.52, ax1=0.48, ay0=0.48, ay1=0.52)
        if tl < 4.40:
            base = f1
        elif tl < 5.20:
            base = Image.blend(f1, f2, ease_io((tl - 4.40) / 0.80))
        else:
            base = f2
        return self.draw_overlays(base.convert('RGBA'), tl)


# =====================================================================
# Scene 6 (0:50.000–0:59.590) — The Constitution Book Beside Working People
# =====================================================================
class S6_ConstitutionBesideWorkers(Ep20DocScene):
    headline_lines = ('পরের পর্ব:', 'অনুচ্ছেদ ২১')
    accent_first = False
    subtitle_beats = [
        (0.00, 3.60, ['তাই অনুচ্ছেদ বিশ, কাজ মানেই', 'অধিকার, কর্তব্য আর সম্মান।']),
        (3.60, 7.00, ['পরের পর্বে অনুচ্ছেদ একুশ,', 'নাগরিকের কর্তব্য।']),
        (7.00, 9.59, ['সঙ্গে থাকো, দেখা হবে।']),
    ]

    def __init__(self):
        super().__init__()
        self.people = load_ai_photo('s6_working_people_hero.jpg', bright=1.04, contrast=1.06, color=1.08)
        self.book_sp = extract_constitution_book_sprite(target_w=310)
        self.book_glow = glow(540, 540, 270, 270, 250, (255, 240, 174), 0.74, 1.5)
        self.rays = rays_sprite(720, 16, 32, (255, 244, 192), 3.4, 12)
        self.glints = [art9.make_glint(r, (255, 242, 178)) for r in (6, 10, 13)]
        rnd = random.Random(206)
        self.sp = [
            (rnd.uniform(0, 6.28), rnd.uniform(118, 205), rnd.randint(0, 2), rnd.uniform(0, 6.28))
            for _ in range(12)
        ]

    def render(self, tl):
        tn = self.tn(tl)
        base = kb_frame(self.people, tn, z0=1.00, z1=1.05, ax0=0.40, ax1=0.46, ay0=0.50, ay1=0.48)
        fr = base.convert('RGBA')

        # Place our freshly AI-generated & gold-embossed Constitution book cleanly on the sunlit left beside the 4 workers!
        bx, by = 168, 1185
        qb = ease_back((tl - 0.18) / 0.70, 1.12)
        if qb > 0.02:
            ga = clamp(qb * 1.2)
            bob = 5.5 * math.sin(tl * 1.6)
            blit(fr, fade(self.book_glow, ga * 0.64), bx - 270, int(by - 270 + bob))
            blit(fr, fade(self.rays, ga * 0.42), bx - 360, int(by - 360 + bob))
            sp = _sc(self.book_sp, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), bx - sp.width // 2, int(by - sp.height // 2 + bob))

            for (ph, r, si, tw) in self.sp:
                ang = ph + tl * 0.34
                gx = bx + r * math.cos(ang)
                gy = by + 0.75 * r * math.sin(ang) + bob
                if 0.5 + 0.5 * math.sin(tl * 2.8 + tw) > 0.34:
                    g = self.glints[si]
                    blit(fr, fade(g, ga * 0.85), gx - g.width / 2, gy - g.height / 2)

        return self.draw_overlays(fr, tl)


SCENES = [
    S1_WorkAndConstitution,
    S2_RightToWork,
    S3_FairPayment,
    S4_NoUnearnedIncome,
    S5_DignityOfAllWork,
    S6_ConstitutionBesideWorkers,
]
