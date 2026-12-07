"""বাংলাদেশের ৬৪ জেলা — জাতীয় সংসদ ভবন, ঢাকা (jatiya_sangsad_ep04)
120-second vertical photorealistic modern documentary video (1080x1920, 30fps).
12 scenes strictly frame-synced to jatiya-sangsad-bhaban.srt & attached female Aria voiceover (part1.mp3–part12.mp3):
  1)  0:00–0:09.60 — 3D Spinning Earth Zoom (Space -> Bangladesh -> Dhaka -> Sher-e-Bangla Nagar -> Parliament) (একুশ বছর!)
  2)  0:10–0:19.60 — Dhaka Map -> Sher-e-Bangla Nagar Aerial Complex (200+ Acres) (জাতীয় সংসদ ভবন)
  3)  0:20–0:29.60 — 1959 Second Capital Decision + Blueprint Grid + Louis Kahn Portrait (১৯৫৯ সালে সিদ্ধান্ত)
  4)  0:30–0:39.60 — Muzharul Islam & Louis Kahn Mentor-Student Archival Portraits + March 1962 (লুই কান, ১৯৬২)
  5)  0:40–0:49.60 — Nine Interlocking Concrete Blocks + Animated 9-Block / 155ft Octagon Blueprint (নয় ব্লক | ১৫৫ ফুট)
  6)  0:50–0:59.60 — Concrete, White Marble Bands, Circle/Triangle/Rectangle Openings & Interior Light Play (আলো আর জ্যামিতি)
  7)  1:00–1:09.60 — Artificial Lake on Three Sides + Mirror Water Reflection (তিনদিকে হ্রদ)
  8)  1:10–1:19.60 — 1964 Real Historic Construction Photo -> 1971 Liberation War Pause -> Restart (১৯৭১ সালে থেমে গেল)
  9)  1:20–1:29.60 — 1974 Independent Bangladesh Decision + Respectful Louis Kahn Dusk Tribute (১৯৭৪ সালে কানের মৃত্যু)
 10)  1:30–1:39.60 — David Wisdom Continuity + 75%->100% Construction Progress Bar (ডেভিড উইজডম)
 11)  1:40–1:49.60 — Completed Jan 28, 1982 + Real Assembly Chamber First Session Feb 15 + $32M (১৯৮২ সালে শেষ)
 12)  1:50–1:59.60 — Aga Khan Architecture Award + Warm Sunset Lake Reflection + Bangla Comment CTA (কমেন্টে লিখুন, কোন জেলা জানতে চান?)
STRICT RULES: Pure Bangla on-screen text (ZERO English text). No political commentary. No mid-video teaser in Scenes 1–11."""
import json, math, os, random
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD
from vc_scene import *

PROJ_DIR = Path(__file__).resolve().parent
ASSETS = PROJ_DIR / 'assets'
GEOJSON_PATH = PROJ_DIR.parent.parent / 'assets' / 'maps' / 'bd_districts.geojson'

# Unified modern documentary palette (<= 5 core colors + architectural neutrals)
C_GREEN = (0, 150, 100)
C_DEEP = (6, 84, 58)
C_RED = (222, 38, 60)
C_CRIMSON = (196, 26, 48)
C_BLUE = (24, 118, 206)
C_TEAL = (14, 142, 138)
C_GOLD = (224, 156, 34)
C_SLATE = (44, 62, 74)
C_DARK = (16, 28, 36)
C_SEPIA = (126, 88, 46)
C_DUSK = (144, 72, 38)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Real Photo Loader, Archival Museum Frame & Smooth Ken Burns Camera
# =====================================================================
def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08,
                    warm_tint=None, tint_amt=0.0, sharpen=False, sky_pad_frac=0.0):
    """Load copyright-free Wikimedia Commons photo, grade consistently, optionally add seamless
    sky headroom so architectural tops stay 100% unobstructed below upper documentary plates."""
    p = ASSETS / filename
    im = Image.open(p).convert('RGB')
    if sky_pad_frac > 0.0:
        pad_h = int(round(im.height * sky_pad_frac))
        arr = np.asarray(im, dtype=np.float32)
        # Column-wise sky color sampling smoothed horizontally so clouds/gradients join invisibly!
        top_strip = Image.fromarray(np.clip(arr[:6, :, :].mean(axis=0, keepdims=True), 0, 255).astype(np.uint8))
        top_strip = top_strip.resize((max(8, im.width // 24), 1), RES.BILINEAR).resize((im.width, 1), RES.BICUBIC)
        top_row = np.asarray(top_strip, dtype=np.float32)[0]  # (W, 3)
        sky_top = np.clip(top_row * np.array([0.82, 0.88, 0.98], dtype=np.float32), 0, 255)
        t_sky = np.linspace(0.0, 1.0, pad_h, dtype=np.float32)[:, None, None]
        sky_arr = np.clip(sky_top[None, :, :] * (1.0 - t_sky) + top_row[None, :, :] * t_sky, 0, 255).astype(np.uint8)
        comb = Image.new('RGB', (im.width, im.height + pad_h))
        comb.paste(Image.fromarray(sky_arr, mode='RGB'), (0, 0))
        comb.paste(im, (0, pad_h))
        # Smooth 36px cosine feather across the join so seam is 100% invisible
        c_arr = np.asarray(comb, dtype=np.float32)
        blend_n = min(36, im.height // 4)
        for dy in range(blend_n):
            a = 0.5 - 0.5 * math.cos(math.pi * dy / float(blend_n))
            c_arr[pad_h + dy] = c_arr[pad_h + dy] * (0.45 + 0.55 * a) + top_row * (0.55 * (1.0 - a))
        im = Image.fromarray(np.clip(c_arr, 0, 255).astype(np.uint8), mode='RGB')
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
        out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=108, threshold=3))
    return out


def kb_frame(base_rgb, tn, z0=1.0, z1=1.12, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
    """Smooth Ken Burns crop+resize preserving exact aspect ratio (ZERO distortion)."""
    z = lerp(z0, z1, tn)
    ax = lerp(ax0, ax1, tn)
    ay = lerp(ay0, ay1, tn)
    bw, bh = base_rgb.size
    fit_s = min(bw / W, bh / H)
    cw = (W * fit_s) / z
    ch = (H * fit_s) / z
    x0 = clamp(ax * (bw - cw), 0, max(0, bw - cw))
    y0 = clamp(ay * (bh - ch), 0, max(0, bh - ch))
    crop = base_rgb.crop((x0, y0, x0 + cw, y0 + ch))
    return crop.resize((W, H), RES.BICUBIC)


def make_archival_frame(filename, caption, max_w=920, max_h=600, sepia=False, dark_mat=False,
                        bright=1.05, contrast=1.10, crop_box=None, sharpen=True):
    """Mount a photo inside a museum-grade golden exhibition frame preserving exact aspect ratio."""
    raw = Image.open(ASSETS / filename).convert('RGB')
    if crop_box is not None:
        raw = raw.crop(crop_box)
    if bright != 1.0:
        raw = ImageEnhance.Brightness(raw).enhance(bright)
    if contrast != 1.0:
        raw = ImageEnhance.Contrast(raw).enhance(contrast)
    if sepia:
        raw = tint(ImageEnhance.Color(raw).enhance(0.22), (176, 134, 88), 0.22)
    sc = min((max_w - 40) / raw.width, (max_h - 92) / raw.height)
    pw, ph = int(round(raw.width * sc)), int(round(raw.height * sc))
    photo = raw.resize((pw, ph), RES.LANCZOS)
    if sharpen:
        photo = photo.filter(ImageFilter.UnsharpMask(radius=1.1, percent=115, threshold=2))
    photo = photo.convert('RGBA')
    photo.putalpha(rrm(pw, ph, 14))

    fw = pw + 40
    fh = ph + 94
    c = C(fw, fh, 2)
    if dark_mat:
        grad_rrect(c, 4, 4, fw - 4, fh - 4, 24, [(0, (26, 34, 44, 246)), (1, (14, 18, 26, 248))])
        cap_col = (255, 240, 200)
    else:
        grad_rrect(c, 4, 4, fw - 4, fh - 4, 24, [(0, (254, 250, 242, 248)), (1, (240, 236, 224, 246))])
        cap_col = (22, 44, 38)
    c.rrect(4, 4, fw - 4, fh - 4, 24, None, outline=GOLD, width=3.5)
    im = c.out()
    im.alpha_composite(photo, (20, 20))
    c_sz = 28
    while get_font(c_sz).getlength(caption) > fw - 40 and c_sz > 19:
        c_sz -= 1
    ts = text_sprite(caption, c_sz, cap_col, shadow=(0, 0, 0, 80) if dark_mat else None)
    im.alpha_composite(ts, (int((fw - ts.width) / 2), ph + 26 + int((58 - ts.height) / 2)))
    return with_shadow(im, blur=20, off=(0, 12), alpha=0.45, pad=22)


def make_blurred_bg(filename, bright=0.45, color=0.80, tint_col=None, tint_amt=0.0, blur=22):
    raw = Image.open(ASSETS / filename).convert('RGB')
    sc = max(W / raw.width, H / raw.height)
    rw, rh = int(round(raw.width * sc)), int(round(raw.height * sc))
    bg = raw.resize((rw, rh), RES.LANCZOS)
    bg = bg.crop(((rw - W) // 2, (rh - H) // 2, (rw + W) // 2, (rh + H) // 2))
    bg = bg.filter(ImageFilter.GaussianBlur(blur))
    bg = ImageEnhance.Color(bg).enhance(color)
    bg = ImageEnhance.Brightness(bg).enhance(bright)
    if tint_col is not None and tint_amt > 0:
        bg = tint(bg, tint_col, tint_amt)
    return bg


def make_scrim(h_top=430, a_top=124, h_bot=560, a_bot=126):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [(0, (12, 22, 26, a_top)), (0.65, (12, 22, 26, int(a_top * 0.42))), (1, (12, 22, 26, 0))])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [(0, (10, 20, 24, 0)), (0.55, (10, 20, 24, int(a_bot * 0.56))), (1, (8, 16, 20, a_bot))])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_STD = None
def get_scrim():
    global SCRIM_STD
    if SCRIM_STD is None:
        SCRIM_STD = make_scrim(430, 122, 560, 122)
    return SCRIM_STD


# =====================================================================
# Documentary Glass Pills, Cards & Architectural Vector Icons
# =====================================================================
def make_doc_pill(text, bg_col=C_DEEP, border_col=GOLD, pw=None, ph=80, font_sz=36, alpha=240):
    f = get_font(font_sz)
    tw = int(math.ceil(f.getlength(text)))
    if pw is None:
        pw = min(W - 84, max(240, tw + 76))
    while f.getlength(text) > pw - 50 and font_sz > 22:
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
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.36, pad=18)


def make_doc_card(title, subtitle='', accent=C_GREEN, w=910, h=148, icon_fn=None, dark=False):
    c = C(w, h, 2)
    if dark:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (24, 32, 44, 242)), (1, (14, 18, 28, 244))])
        title_col = (255, 246, 218)
        sub_col = (206, 216, 232)
    else:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (254, 252, 246, 246)), (1, (238, 244, 240, 244))])
        title_col = (12, 48, 38)
        sub_col = (52, 72, 68)
    c.rrect(6, 6, w - 6, h - 6, 22, None, outline=GOLD, width=3.2)
    c.rrect(14, 18, 28, h - 18, 6, accent + (255,))
    tx0 = 52
    if icon_fn is not None:
        icx, icy = 86, h / 2
        c.ell(icx, icy, 44, 44, accent + (255,), outline=GOLD, width=3.0)
        icon_fn(c, icx, icy)
        tx0 = 152
    im = c.out()
    t_sz = 39 if subtitle else 43
    while get_font(t_sz).getlength(title) > (w - tx0 - 30) and t_sz > 24:
        t_sz -= 2
    ts1 = text_sprite(title, t_sz, title_col, shadow=(0, 0, 0, 80) if dark else None)
    if subtitle:
        s_sz = 28
        while get_font(s_sz).getlength(subtitle) > (w - tx0 - 30) and s_sz > 20:
            s_sz -= 2
        ts2 = text_sprite(subtitle, s_sz, sub_col, shadow=None)
        im.alpha_composite(ts1, (tx0, int(h * 0.29 - ts1.height / 2 + 2)))
        im.alpha_composite(ts2, (tx0, int(h * 0.71 - ts2.height / 2)))
    else:
        im.alpha_composite(ts1, (tx0, int((h - ts1.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.35, pad=20)


# Architectural & Documentary Vector Mini-Icons
def ic_parliament(c, cx, cy):
    # Minimal iconic silhouette of Jatiya Sangsad Bhaban with circle & triangle cutouts!
    c.rrect(cx - 22, cy - 8, cx + 22, cy + 16, 3, (236, 240, 242, 255))
    c.rrect(cx - 11, cy - 16, cx + 11, cy + 16, 2, (250, 252, 252, 255))
    c.rrect(cx - 4, cy - 5, cx + 4, cy + 16, 1, (30, 50, 58, 255))
    c.ell(cx - 16, cy + 4, 4.2, 4.2, (30, 50, 58, 255))
    c.poly([(cx + 16, cy - 3), (cx + 20, cy + 9), (cx + 12, cy + 9)], (30, 50, 58, 255))
    c.line([(cx - 22, cy + 16), (cx + 22, cy + 16)], (150, 224, 255, 255), 3.0)


def ic_blueprint(c, cx, cy):
    # Drafting square & architectural compass
    c.rrect(cx - 18, cy - 15, cx + 18, cy + 15, 3, (242, 248, 255, 245))
    c.line([(cx - 12, cy - 6), (cx + 12, cy - 6)], (24, 92, 160, 235), 2.5)
    c.line([(cx - 12, cy + 2), (cx + 8, cy + 2)], (24, 92, 160, 235), 2.5)
    c.line([(cx - 12, cy + 9), (cx + 4, cy + 9)], (24, 92, 160, 235), 2.5)
    c.ell(cx + 8, cy + 7, 5, 5, (232, 174, 48, 255))


def ic_architect(c, cx, cy):
    # Architect triangle ruler & pencil
    c.poly([(cx - 18, cy + 14), (cx - 18, cy - 16), (cx + 16, cy + 14)], (255, 236, 164, 255))
    c.poly([(cx - 12, cy + 8), (cx - 12, cy - 4), (cx + 2, cy + 8)], (28, 66, 56, 255))
    c.line([(cx - 4, cy - 14), (cx + 18, cy - 2)], (255, 255, 255, 255), 4.0)


def ic_octagon(c, cx, cy):
    # Octagon core + 4 corner block dots
    pts = [(cx + 14 * math.cos(math.radians(a + 22.5)), cy + 14 * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
    c.poly(pts, (255, 224, 118, 255))
    for dx, dy in [(-18, -16), (18, -16), (-18, 16), (18, 16)]:
        c.rrect(cx + dx - 4, cy + dy - 4, cx + dx + 4, cy + dy + 4, 1.5, (255, 255, 255, 240))


def ic_geometry(c, cx, cy):
    # Circle, triangle & rectangle — Louis Kahn's signature cutouts!
    c.ell(cx - 12, cy - 6, 7.5, 7.5, (255, 246, 220, 255))
    c.poly([(cx + 11, cy - 15), (cx + 20, cy + 1), (cx + 2, cy + 1)], (255, 220, 92, 255))
    c.rrect(cx - 14, cy + 6, cx + 14, cy + 16, 2, (210, 240, 255, 255))


def ic_lake(c, cx, cy):
    c.line([(cx - 20, cy - 8), (cx - 6, cy - 12), (cx + 6, cy - 4), (cx + 20, cy - 8)], (220, 248, 255, 255), 3.6)
    c.line([(cx - 20, cy + 3), (cx - 6, cy - 1), (cx + 6, cy + 7), (cx + 20, cy + 3)], (170, 234, 255, 250), 3.6)
    c.line([(cx - 20, cy + 14), (cx - 6, cy + 10), (cx + 6, cy + 18), (cx + 20, cy + 14)], (220, 248, 255, 240), 3.2)


def ic_crane(c, cx, cy):
    # Construction tower crane icon
    c.line([(cx - 10, cy + 16), (cx - 10, cy - 14)], (255, 228, 130, 255), 4.0)
    c.line([(cx - 18, cy - 12), (cx + 20, cy - 12)], (255, 228, 130, 255), 3.5)
    c.line([(cx - 10, cy - 16), (cx + 14, cy - 12)], (255, 255, 255, 220), 2.0)
    c.line([(cx + 12, cy - 12), (cx + 12, cy + 4)], (255, 255, 255, 230), 2.2)
    c.rrect(cx + 6, cy + 4, cx + 18, cy + 14, 2, (238, 244, 248, 255))


def ic_award(c, cx, cy):
    # Golden architectural award medal / star
    pts = []
    for k in range(10):
        ang = math.radians(-90 + k * 36)
        r = 19 if k % 2 == 0 else 9
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    c.poly(pts, (255, 226, 102, 255))
    c.ell(cx, cy, 5, 5, (255, 250, 220, 255))


# =====================================================================
# Official 64-District Bangladesh GeoJSON Cartography Engine
# =====================================================================
_GEO_CACHE = None

def _load_geo():
    global _GEO_CACHE
    if _GEO_CACHE is None:
        _GEO_CACHE = json.load(open(GEOJSON_PATH, encoding='utf-8'))['features']
    return _GEO_CACHE


def _iter_rings(geom):
    if geom['type'] == 'Polygon':
        yield geom['coordinates'][0]
    elif geom['type'] == 'MultiPolygon':
        for poly in geom['coordinates']:
            yield poly[0]


def render_bd_map(w, h, lon_bounds, lat_bounds, highlight_cols=None, bg_stops=None,
                  land_cols=None, show_grid=True, border_w=2.0, dhaka_outline_w=5.0, ss=2):
    feats = _load_geo()
    highlight_cols = highlight_cols or {'Dhaka': C_RED}
    lon0, lon1 = lon_bounds; lat0, lat1 = lat_bounds
    cos_lat = math.cos(math.radians((lat0 + lat1) / 2))
    span_x = (lon1 - lon0) * cos_lat
    span_y = (lat1 - lat0)
    sc = min((w * 0.90) / span_x, (h * 0.90) / span_y)
    ox = (w - span_x * sc) / 2
    oy = (h - span_y * sc) / 2

    def proj(lon, lat):
        x = ox + (lon - lon0) * cos_lat * sc
        y = oy + (lat1 - lat) * sc
        return (x, y)

    c = C(w, h, ss)
    if bg_stops is None:
        bg_stops = [(0, (220, 239, 250, 255)), (0.55, (234, 245, 249, 255)), (1, (190, 224, 242, 255))]
    c.im.paste(vgrad(w * ss, h * ss, bg_stops), (0, 0))

    if show_grid:
        step = 0.25 if (lon1 - lon0) < 1.2 else (0.5 if (lon1 - lon0) < 2.2 else 1.0)
        gx = math.floor(lon0 / step) * step
        while gx <= lon1 + step:
            p0, p1 = proj(gx, lat0 - 1), proj(gx, lat1 + 1)
            c.line([p0, p1], (186, 212, 226, 155), 1.4, cap=False)
            gx += step
        gy = math.floor(lat0 / step) * step
        while gy <= lat1 + step:
            p0, p1 = proj(lon0 - 1, gy), proj(lon1 + 1, gy)
            c.line([p0, p1], (186, 212, 226, 155), 1.4, cap=False)
            gy += step

    sh = C(w, h, ss)
    for feat in feats:
        for ring in _iter_rings(feat['geometry']):
            pts = [proj(lon, lat) for lon, lat in ring[::2]]
            if len(pts) >= 3:
                sh.poly([(x + 6, y + 10) for x, y in pts], (24, 54, 68, 42))
    c.im.alpha_composite(sh.im.filter(ImageFilter.GaussianBlur(8)))

    centroids = {}
    if land_cols is None:
        base_land = (188, 224, 198, 255)
        base_land_alt = (174, 214, 188, 255)
    else:
        base_land, base_land_alt = land_cols

    for pass_hi in (False, True):
        for idx, feat in enumerate(feats):
            name = feat['properties'].get('NAME_2', '')
            is_hi = name in highlight_cols
            if is_hi != pass_hi:
                continue
            col = (highlight_cols[name] + (255,)) if is_hi else (base_land if idx % 2 == 0 else base_land_alt)
            all_xy = []
            for ring in _iter_rings(feat['geometry']):
                step_r = 1 if is_hi else 2
                pts = [proj(lon, lat) for lon, lat in ring[::step_r]]
                if len(pts) >= 3:
                    c.poly(pts, col)
                    out_c = (255, 255, 255, 245) if not is_hi else (255, 244, 202, 255)
                    ow = dhaka_outline_w if name == 'Dhaka' else (3.4 if is_hi else border_w)
                    c.line(pts + [pts[0]], out_c, ow, cap=False)
                    all_xy.extend(pts)
            if all_xy:
                centroids[name] = (sum(p[0] for p in all_xy) / len(all_xy),
                                   sum(p[1] for p in all_xy) / len(all_xy))
    return c.out(), proj, centroids


def make_mini_map_badge(w=216, h=260):
    mp, _, ctr = render_bd_map(w - 20, h - 54, (87.85, 92.85), (20.6, 26.8),
                               highlight_cols={'Dhaka': C_RED}, show_grid=False,
                               border_w=1.0, dhaka_outline_w=2.4, ss=2)
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 20, [(0, (254, 252, 246, 242)), (1, (236, 246, 244, 242))])
    c.rrect(4, 4, w - 4, h - 4, 20, None, outline=GOLD, width=3.0)
    im = c.out()
    mp.putalpha(ImageChops.multiply(mp.getchannel('A'), rrm(mp.width, mp.height, 14)))
    im.alpha_composite(mp, (10, 10))
    if 'Dhaka' in ctr:
        dx, dy = int(ctr['Dhaka'][0] + 10), int(ctr['Dhaka'][1] + 10)
        d = ImageDraw.Draw(im)
        d.ellipse([dx - 11, dy - 11, dx + 11, dy + 11], outline=(255, 255, 255, 235), width=3)
        d.ellipse([dx - 6, dy - 6, dx + 6, dy + 6], fill=C_RED + (255,))
    lbl = text_sprite('ঢাকা জেলা', 24, (10, 74, 54), shadow=None)
    im.alpha_composite(lbl, (int((w - lbl.width) / 2), h - 40 + int((34 - lbl.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.35, pad=16)


def make_bangla_compass(sz=108):
    c = C(sz, sz, 2); cx = cy = sz / 2; r = sz * 0.42
    c.ell(cx, cy, r + 4, r + 4, (254, 252, 246, 242), outline=GOLD, width=3)
    c.poly([(cx, cy - r * 0.36), (cx + 10, cy + 12), (cx - 10, cy + 12)], C_RED + (255,))
    c.poly([(cx, cy + r * 0.72), (cx + 10, cy + 12), (cx - 10, cy + 12)], (146, 162, 174, 255))
    c.ell(cx, cy + 12, 5, 5, GOLD)
    im = c.out()
    ts = text_sprite('উ', 24, C_CRIMSON, shadow=None)
    im.alpha_composite(ts, (int(cx - ts.width / 2), 11))
    return with_shadow(im, blur=10, off=(0, 6), alpha=0.28, pad=12)


# =====================================================================
# Real-Time 3D Spinning Earth Renderer (NASA Blue Marble)
# =====================================================================
class Earth3DRenderer:
    def __init__(self):
        raw = Image.open(ASSETS / 'earth_nasa.jpg').convert('RGB')
        raw = ImageEnhance.Brightness(raw).enhance(1.10)
        raw = ImageEnhance.Contrast(raw).enhance(1.12)
        raw = ImageEnhance.Color(raw).enhance(1.18)
        raw = raw.resize((2048, 1024), RES.LANCZOS)
        self.tex = np.asarray(raw, dtype=np.float32)
        self.th, self.tw = self.tex.shape[:2]

        bg = np.zeros((H, W, 3), dtype=np.float32)
        yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
        xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
        bg[:, :, 0] = 4.0 + 10.0 * np.exp(-((xx - 0.5) ** 2 / 0.35 + (yy - 0.54) ** 2 / 0.25))
        bg[:, :, 1] = 8.0 + 18.0 * np.exp(-((xx - 0.5) ** 2 / 0.38 + (yy - 0.54) ** 2 / 0.28))
        bg[:, :, 2] = 18.0 + 36.0 * np.exp(-((xx - 0.5) ** 2 / 0.40 + (yy - 0.54) ** 2 / 0.30))
        space_im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode='RGB')
        sd = ImageDraw.Draw(space_im)
        rnd = random.Random(1982)
        for _ in range(320):
            sx = rnd.randint(0, W - 1)
            sy = rnd.randint(0, H - 1)
            rad = rnd.choice([1, 1, 1, 2, 2, 3])
            br = rnd.randint(150, 255)
            tint_c = rnd.choice([(br, br, br), (int(br * 0.85), int(br * 0.92), br), (br, int(br * 0.95), int(br * 0.82))])
            if rad == 1:
                sd.point((sx, sy), fill=tint_c)
            else:
                sd.ellipse([sx - rad // 2, sy - rad // 2, sx + rad // 2, sy + rad // 2], fill=tint_c)
        self.space_base = np.asarray(space_im, dtype=np.float32)

        L = np.array([-0.34, 0.24, 0.91], dtype=np.float32)
        self.L = L / np.linalg.norm(L)
        self.bd_tag = make_doc_pill('বাংলাদেশ', C_RED, GOLD, pw=232, ph=64, font_sz=32)

    def render(self, lon0_deg, lat0_deg, radius, cx=540.0, cy=1030.0, tl=0.0):
        out = self.space_base.copy()
        R = float(radius)
        pad = R * 1.15
        x0 = max(0, int(math.floor(cx - pad)))
        x1 = min(W, int(math.ceil(cx + pad)))
        y0 = max(0, int(math.floor(cy - pad)))
        y1 = min(H, int(math.ceil(cy + pad)))
        if x1 <= x0 or y1 <= y0:
            return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode='RGB')

        xs = (np.arange(x0, x1, dtype=np.float32) - cx) / R
        ys = -(np.arange(y0, y1, dtype=np.float32) - cy) / R
        nx = xs[None, :]
        ny = ys[:, None]
        r2 = nx * nx + ny * ny
        r_dist = np.sqrt(r2)
        roi = out[y0:y1, x0:x1]

        halo_mask = (r_dist >= 0.94) & (r_dist <= 1.15)
        if np.any(halo_mask):
            d_out = np.maximum(0.0, r_dist[halo_mask] - 1.0)
            h_int = np.exp(-(d_out / 0.048) ** 2) * 0.92
            roi[halo_mask, 0] = np.clip(roi[halo_mask, 0] + 62.0 * h_int, 0, 255)
            roi[halo_mask, 1] = np.clip(roi[halo_mask, 1] + 158.0 * h_int, 0, 255)
            roi[halo_mask, 2] = np.clip(roi[halo_mask, 2] + 255.0 * h_int, 0, 255)

        aa_rad = 1.0 + 1.6 / max(R, 10.0)
        inside = r_dist <= aa_rad
        if np.any(inside):
            nx_i = np.broadcast_to(nx, r2.shape)[inside]
            ny_i = np.broadcast_to(ny, r2.shape)[inside]
            r2_i = np.minimum(r2[inside], 1.0)
            nz_i = np.sqrt(np.maximum(0.0, 1.0 - r2_i))

            lat0 = math.radians(lat0_deg)
            c_lat = math.cos(lat0)
            s_lat = math.sin(lat0)
            ex = nx_i
            ey = ny_i * c_lat + nz_i * s_lat
            ez = -ny_i * s_lat + nz_i * c_lat

            lat_d = np.degrees(np.arcsin(np.clip(ey, -1.0, 1.0)))
            lon_d = lon0_deg + np.degrees(np.arctan2(ex, ez))

            u = (((lon_d + 180.0) % 360.0) / 360.0 * (self.tw - 1)).astype(np.int32)
            v = np.clip(((90.0 - lat_d) / 180.0 * (self.th - 1)), 0, self.th - 1).astype(np.int32)
            rgb = self.tex[v, u]

            ndotl = np.clip(nx_i * self.L[0] + ny_i * self.L[1] + nz_i * self.L[2], 0.0, 1.0)
            shade = (0.28 + 0.86 * ndotl)[:, None]
            shaded = rgb * shade

            rim = (np.power(1.0 - nz_i, 2.8) * 0.68)[:, None]
            atmo_col = np.array([76.0, 174.0, 255.0], dtype=np.float32)
            shaded = shaded * (1.0 - rim * 0.52) + atmo_col * rim

            edge_a = np.clip((1.0 - r_dist[inside]) * R * 0.7 + 0.8, 0.0, 1.0)[:, None]
            roi[inside] = shaded * edge_a + roi[inside] * (1.0 - edge_a)

        im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode='RGB')

        # Target Sher-e-Bangla Nagar, Dhaka (23.7625°N, 90.3785°E)
        bd_lat = math.radians(23.7625)
        dlon = math.radians(90.3785 - lon0_deg)
        ex_t = math.cos(bd_lat) * math.sin(dlon)
        ey_t = math.sin(bd_lat)
        ez_t = math.cos(bd_lat) * math.cos(dlon)
        lat0 = math.radians(lat0_deg)
        nx_t = ex_t
        ny_t = ey_t * math.cos(lat0) - ez_t * math.sin(lat0)
        nz_t = ey_t * math.sin(lat0) + ez_t * math.cos(lat0)

        if nz_t > 0.20 and tl > 0.12:
            sx = cx + nx_t * R
            sy = cy - ny_t * R
            if -60 < sx < W + 60 and -60 < sy < H + 60:
                fr = im.convert('RGBA')
                vis = clamp((nz_t - 0.20) / 0.35)
                for k in range(2):
                    s = (tl * 2.0 + k * 0.5) % 1.0
                    rr = art.ring_sprite(lerp(18, 145, s), (255, 80, 102), (1.0 - s) * 0.95 * vis, 6)
                    blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
                dot = soft_dot(14, (255, 92, 114), 0.95 * vis)
                blit(fr, dot, sx - dot.width // 2, sy - dot.height // 2)
                if tl > 0.35:
                    ta = clamp((tl - 0.35) / 0.35) * vis
                    blit(fr, _f(self.bd_tag, ta), sx - self.bd_tag.width // 2, sy + 28)
                im = fr.convert('RGB')
        return im


# =====================================================================
# Shared Documentary Base Class (STYLE LOCK across all 12 scenes)
# =====================================================================
class SangsadScene(Scene):
    plate_cy = 265
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.60) — 3D EARTH ZOOM + HOOK: একুশ বছর!
# =====================================================================
class S1_EarthZoomParliament(SangsadScene):
    text = 'একুশ বছর!'
    plate_grad = ((222, 38, 60), (146, 16, 36))
    plate_delay = -0.85  # 100% sharp & bold on Frame 0!

    def __init__(self):
        super().__init__()
        self.earth = Earth3DRenderer()
        self.map_hi, _, ctr = render_bd_map(
            W * 2, H * 2, (87.75, 92.95), (20.45, 26.85),
            highlight_cols={'Dhaka': C_RED},
            bg_stops=[(0, (12, 42, 78, 255)), (0.55, (18, 62, 102, 255)), (1, (10, 38, 72, 255))],
            land_cols=((46, 134, 88, 255), (38, 120, 78, 255)),
            show_grid=True, border_w=2.2, dhaka_outline_w=7.0, ss=1
        )
        self.map_hi = self.map_hi.convert('RGB')
        self.dhaka_xy = ctr.get('Dhaka', (W, H))
        self.pin = art.make_pin()
        self.dhaka_tag = make_doc_pill('ঢাকা • জাতীয় সংসদ ভবন', C_RED, GOLD, pw=450, ph=70, font_sz=31)

        # REAL Wikimedia Commons main Wikipedia photo (held crisp & clean throughout reveal!)
        self.main_photo = load_photo_base('parliament_main.jpg', min_w=1440, min_h=2560,
                                          bright=1.06, contrast=1.08, color=1.09, sharpen=True, sky_pad_frac=0.22)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(216, 260)
        self.series_tag = make_doc_pill('বাংলাদেশের ৬৪ জেলা • ঢাকা', C_DARK, GOLD, pw=540, ph=68, font_sz=30)
        self.sub_pill = make_doc_pill('২১ বছরে তৈরি • স্থপতি শেষ দেখে যেতে পারেননি', C_DEEP, GOLD, pw=860, ph=82, font_sz=31)

    def _render_bd_zoom(self, tl):
        p = ease_io(clamp((tl - 1.38) / 1.44))
        z = lerp(1.0, 4.20, p)
        cx = lerp(W, self.dhaka_xy[0], ease_out(p))
        cy = lerp(H, self.dhaka_xy[1], ease_out(p))
        cw = (W * 2) / z
        ch = (H * 2) / z
        x0 = clamp(cx - cw / 2, 0, W * 2 - cw)
        y0 = clamp(cy - ch / 2, 0, H * 2 - ch)
        fr = self.map_hi.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
        sx = (self.dhaka_xy[0] - x0) * (W / cw)
        sy = (self.dhaka_xy[1] - y0) * (H / ch)
        for k in range(2):
            s = (tl * 1.9 + k * 0.5) % 1.0
            rr = art.ring_sprite(lerp(28, 240, s), (255, 82, 106), (1.0 - s) * 0.95, 7)
            blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
        ps = ease_back((tl - 1.55) / 0.40, 1.35)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.88)
            blit(fr, pin_s, sx - pin_s.width // 2, sy - pin_s.height + 10)
            blit(fr, _f(self.dhaka_tag, clamp(ps * 1.5)), sx - self.dhaka_tag.width // 2, sy + 28)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 1.66:
            p = clamp(tl / 1.60)
            lon0 = lerp(42.0, 90.38, ease_out(p))
            lat0 = lerp(14.0, 23.76, ease_out(p))
            rad = 395.0 * (4.25 ** (p * p * 0.85 + p * 0.15))
            cy = lerp(1035.0, 960.0, p)
            earth_fr = self.earth.render(lon0, lat0, rad, cx=540.0, cy=cy, tl=tl)
            if tl > 1.38:
                out = Image.blend(earth_fr, self._render_bd_zoom(tl), ease_io((tl - 1.38) / 0.28))
            else:
                out = earth_fr
        elif tl < 2.82:
            out = self._render_bd_zoom(tl)
        else:
            t3 = clamp((tl - 2.82) / 6.9)
            fr = kb_frame(self.main_photo, t3, z0=1.04, z1=1.18, ax0=0.47, ax1=0.52, ay0=0.54, ay1=0.48).convert('RGBA')
            fr.alpha_composite(self.scrim)

            qt = ease_out((tl - 3.05) / 0.55)
            if qt > 0.02:
                blit(fr, _f(self.series_tag, clamp(qt * 1.3)),
                     W // 2 - self.series_tag.width // 2, 396 + int((1 - qt) * 18))

            qm = ease_back((tl - 3.15) / 0.55, 1.25)
            if qm > 0.02:
                sp = _sc(self.mini_map, qm)
                blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 34, 1210 - sp.height // 2)

            qs = ease_back((tl - 3.45) / 0.60, 1.3)
            if qs > 0.02:
                sp = _sc(self.sub_pill, qs)
                blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
            out = fr.convert('RGB')

        if 2.64 <= tl <= 3.14:
            fa = ease_io((tl - 2.64) / 0.18) if tl < 2.82 else (1.0 - ease_out((tl - 2.82) / 0.32))
            out = Image.blend(out, Image.new('RGB', (W, H), (252, 250, 246)), clamp(fa * 0.90))

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.60) — LOCATION & SCALE: SHER-E-BANGLA NAGAR, 200+ ACRES
# =====================================================================
class S2_LocationScale(SangsadScene):
    text = 'জাতীয় সংসদ ভবন'

    def __init__(self):
        super().__init__()
        mp, proj, _ = render_bd_map(
            W, H, (89.82, 90.82), (23.38, 24.32),
            highlight_cols={'Dhaka': C_GREEN, 'Narayanganj': (158, 204, 182), 'Munshiganj': (158, 204, 182),
                            'Manikganj': (168, 210, 188), 'Gazipur': (168, 210, 188)},
            show_grid=True, border_w=2.0, dhaka_outline_w=5.5, ss=2
        )
        self.dhaka_map = mp.convert('RGB')
        # Exact Sher-e-Bangla Nagar GPS coordinates!
        self.sangsad_xy = proj(90.3785, 23.7625)
        self.pin = art.make_pin()
        self.compass = make_bangla_compass(108)
        self.loc_lbl = make_doc_pill('শেরে বাংলা নগর • ঢাকা', C_RED, GOLD, pw=430, ph=68, font_sz=31)

        # REAL aerial drone view of the entire 200+ acre Parliament complex!
        self.aerial = load_photo_base('parliament_aerial.jpg', min_w=1480, min_h=2620,
                                      bright=1.05, contrast=1.08, color=1.10, sharpen=True, sky_pad_frac=0.14)
        self.pano = load_photo_base('parliament_pano.jpg', min_w=1400, min_h=2480,
                                    bright=1.05, contrast=1.07, color=1.09, sharpen=True, sky_pad_frac=0.0)
        self.scrim = get_scrim()
        self.scale_card = make_doc_card(
            'শেরে বাংলা নগর • ২০০+ একর কমপ্লেক্স',
            'পৃথিবীর অন্যতম বৃহৎ ও দৃষ্টিনন্দন আইনসভা ভবন',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_parliament
        )
        self.scale_pill = make_doc_pill('সবুজ উদ্যান, কৃত্রিম হ্রদ ও বিশাল কংক্রিট স্থাপত্য', C_DEEP, GOLD, pw=860, ph=80, font_sz=31)

    def _map_beat(self, tl):
        p = ease_io(clamp(tl / 3.0))
        z = lerp(1.0, 1.28, p)
        cw, ch = W / z, H / z
        cx = lerp(W / 2, self.sangsad_xy[0], p * 0.65)
        cy = lerp(H / 2, self.sangsad_xy[1], p * 0.65)
        x0 = clamp(cx - cw / 2, 0, W - cw)
        y0 = clamp(cy - ch / 2, 0, H - ch)
        fr = self.dhaka_map.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
        fx = (self.sangsad_xy[0] - x0) * (W / cw)
        fy = (self.sangsad_xy[1] - y0) * (H / ch)
        for k in range(2):
            s = (tl * 1.5 + k * 0.5) % 1.0
            rr = art.ring_sprite(lerp(24, 195, s), C_RED, (1.0 - s) * 0.9, 6)
            blit(fr, rr, fx - rr.width // 2, fy - rr.height // 2)
        ps = ease_back((tl - 0.15) / 0.48, 1.3)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.86)
            blit(fr, pin_s, fx - pin_s.width // 2, fy - pin_s.height + 8)
            blit(fr, _f(self.loc_lbl, clamp(ps * 1.4)),
                 clamp(fx - self.loc_lbl.width // 2, 30, W - self.loc_lbl.width - 30), fy - pin_s.height - 76)
        blit(fr, self.compass, W - self.compass.width - 34, 395)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 2.75:
            out = self._map_beat(tl)
        elif tl < 3.45:
            a_fr = kb_frame(self.aerial, clamp((tl - 2.75) / 4.2), z0=1.02, z1=1.18, ax0=0.47, ax1=0.48, ay0=0.52, ay1=0.44)
            out = Image.blend(self._map_beat(tl), a_fr, ease_io((tl - 2.75) / 0.70))
        elif tl < 6.40:
            fr = kb_frame(self.aerial, clamp((tl - 2.75) / 4.2), z0=1.02, z1=1.18, ax0=0.47, ax1=0.48, ay0=0.52, ay1=0.44).convert('RGBA')
            fr.alpha_composite(self.scrim)
            q1 = ease_out((tl - 3.30) / 0.55)
            if q1 > 0.02:
                blit(fr, _f(self.scale_card, clamp(q1 * 1.4)),
                     W // 2 - self.scale_card.width // 2, int(1268 - self.scale_card.height // 2 + (1 - q1) * 40))
            out = fr.convert('RGB')
        elif tl < 7.10:
            a_fr = kb_frame(self.aerial, clamp((tl - 2.75) / 4.2), z0=1.02, z1=1.18, ax0=0.47, ax1=0.48, ay0=0.52, ay1=0.44)
            p_fr = kb_frame(self.pano, clamp((tl - 6.40) / 3.4), z0=1.08, z1=1.18, ax0=0.46, ax1=0.54, ay0=0.78, ay1=0.70)
            fr = Image.blend(a_fr, p_fr, ease_io((tl - 6.40) / 0.70)).convert('RGBA')
            fr.alpha_composite(self.scrim)
            blit(fr, self.scale_card, W // 2 - self.scale_card.width // 2, 1268 - self.scale_card.height // 2)
            out = fr.convert('RGB')
        else:
            fr = kb_frame(self.pano, clamp((tl - 6.40) / 3.4), z0=1.08, z1=1.18, ax0=0.46, ax1=0.54, ay0=0.78, ay1=0.70).convert('RGBA')
            fr.alpha_composite(self.scrim)
            blit(fr, self.scale_card, W // 2 - self.scale_card.width // 2, 1268 - self.scale_card.height // 2)
            q2 = ease_back((tl - 6.95) / 0.55, 1.25)
            if q2 > 0.02:
                sp = _sc(self.scale_pill, q2)
                blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
            out = fr.convert('RGB')

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.60) — 1959 DECISION + ARCHITECTURAL BLUEPRINT + LOUIS KAHN
# =====================================================================
def make_blueprint_overlay(w=W, h=H):
    """Crisp translucent architectural drafting grid & master-plan rings (zero English text)."""
    ov = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    for x in range(0, w, 60):
        a = 34 if x % 240 == 0 else 16
        d.line([(x, 0), (x, h)], fill=(255, 232, 172, a), width=2 if x % 240 == 0 else 1)
    for y in range(0, h, 60):
        a = 34 if y % 240 == 0 else 16
        d.line([(0, y), (w, y)], fill=(255, 232, 172, a), width=2 if y % 240 == 0 else 1)
    # Architectural compass arcs in center-top
    cx, cy = w // 2, 760
    for rad in (220, 320, 410):
        d.ellipse([cx - rad, cy - rad, cx + rad, cy + rad], outline=(255, 224, 144, 34), width=2)
    d.line([(cx - 450, cy), (cx + 450, cy)], fill=(255, 224, 144, 30), width=2)
    d.line([(cx, cy - 450), (cx, cy + 450)], fill=(255, 224, 144, 30), width=2)
    return ov


def make_plan_sheet_card(w=860, h=520):
    """Archival 1959 Dhaka master-plan drafting sheet graphic (pure Bangla, zero English)."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 24, [(0, (24, 52, 82, 244)), (1, (14, 34, 58, 248))])
    c.rrect(4, 4, w - 4, h - 4, 24, None, outline=GOLD, width=3.4)
    # Fine blueprint inner border & grid
    c.rrect(22, 22, w - 22, h - 22, 14, None, outline=(160, 210, 255, 110), width=1.8)
    for gx in range(60, w - 40, 50):
        c.line([(gx, 30), (gx, h - 90)], (140, 196, 248, 34), 1.0, cap=False)
    for gy in range(60, h - 90, 50):
        c.line([(30, gy), (w - 30, gy)], (140, 196, 248, 34), 1.0, cap=False)

    # Stylized top-down architectural masterplan of parliament & crescent lake!
    cx, cy = w / 2, 222
    # Artificial lake U-shape around three sides (solid RGBA fill so alpha stays opaque)
    c.rrect(cx - 216, cy - 118, cx + 216, cy + 124, 34, (36, 98, 146, 255), outline=(146, 218, 255, 230), width=2.8)
    # South Plaza axis neatly below the blocks (zero overlap!)
    c.rrect(cx - 106, cy + 102, cx + 106, cy + 148, 8, (166, 92, 62, 255), outline=(255, 224, 152, 230), width=2.2)
    # 8 outer geometric blocks + central octagon
    offsets = [(-66, -64), (0, -76), (66, -64), (-78, 0), (78, 0), (-66, 64), (0, 76), (66, 64)]
    for dx, dy in offsets:
        c.rrect(cx + dx - 20, cy + dy - 20, cx + dx + 20, cy + dy + 20, 4,
                (212, 228, 240, 255), outline=(255, 244, 200, 245), width=2.0)
    oct_pts = [(cx + 40 * math.cos(math.radians(a + 22.5)), cy + 40 * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
    c.poly(oct_pts, (255, 214, 96, 255))
    c.line(oct_pts + [oct_pts[0]], (255, 255, 255, 255), 2.8, cap=False)

    im = c.out()
    hdr = text_sprite('দ্বিতীয় রাজধানী পরিকল্পনা • ঢাকা ১৯৫৯', 32, (255, 236, 170), shadow=(0, 0, 0, 90))
    im.alpha_composite(hdr, (int((w - hdr.width) / 2), 34))
    ftr = text_sprite('জাতীয় পরিষদ ভবনের প্রাথমিক নকশা ও পরিকল্পনা', 27, (218, 238, 255), shadow=None)
    im.alpha_composite(ftr, (int((w - ftr.width) / 2), h - 66))
    return with_shadow(im, blur=20, off=(0, 12), alpha=0.45, pad=22)


class S3_Decision1959(SangsadScene):
    text = '১৯৫৯ সালে সিদ্ধান্ত'
    plate_grad = ((118, 82, 42), (74, 48, 22))

    def __init__(self):
        super().__init__()
        self.bg = make_blurred_bg('parliament_south_plaza.jpg', bright=0.48, color=0.52,
                                  tint_col=(214, 178, 128), tint_amt=0.28, blur=18)
        self.bp_grid = make_blueprint_overlay()
        self.plan_sheet = make_plan_sheet_card(860, 520)
        # Authentic archival solo portrait of Louis I. Kahn (cropped cleanly!)
        self.kahn_frame = make_archival_frame(
            'louis_kahn_portrait.jpg',
            'স্থপতি লুই আই. কান (১৯০১–১৯৭৪)',
            max_w=680, max_h=600, sepia=True, dark_mat=False, bright=1.06, contrast=1.12,
            crop_box=(195, 20, 955, 1320)
        )
        self.card1 = make_doc_card(
            '১৯৫৯ • ঢাকায় দ্বিতীয় রাজধানীর সিদ্ধান্ত',
            'পূর্ব বাংলায় জাতীয় সংসদ ভবন নির্মাণের পরিকল্পনা গ্রহণ',
            accent=C_SEPIA, w=910, h=148, icon_fn=ic_blueprint
        )
        self.kahn_pill = make_doc_pill('স্থপতি খুঁজতে গিয়ে উঠে এল লুই কানের নাম', C_DEEP, GOLD, pw=850, ph=80, font_sz=32)

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        fr.alpha_composite(self.bp_grid)

        # Beat 1 (0..4.9s): 1959 Dhaka architectural master-plan sheet; Beat 2 (4.6..9.6s): Louis Kahn portrait!
        if tl < 5.35:
            q_in = ease_back((tl - 0.30) / 0.65, 1.15)
            q_out = 1.0 - clamp((tl - 4.65) / 0.65)
            qa = q_in * q_out
            if qa > 0.02:
                sp = _sc(self.plan_sheet, lerp(0.97, 1.02, clamp(tl / 5.0)) * clamp(q_in, 0.2, 1.05))
                blit(fr, _f(sp, clamp(qa * 1.4)), W // 2 - sp.width // 2, 760 - sp.height // 2)

        if tl > 4.65:
            qk = ease_back((tl - 4.80) / 0.65, 1.18)
            if qk > 0.02:
                breath = lerp(0.985, 1.025, clamp((tl - 4.80) / 5.0))
                sp = _sc(self.kahn_frame, qk * breath)
                blit(fr, _f(sp, clamp(qk * 1.4)), W // 2 - sp.width // 2, 760 - sp.height // 2)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1265 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.35) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.kahn_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.60) — MUZHARUL ISLAM & LOUIS KAHN, MARCH 1962
# =====================================================================
class S4_LouisKahn1962(SangsadScene):
    text = 'লুই কান, ১৯৬২'

    def __init__(self):
        super().__init__()
        self.bg = make_blurred_bg('parliament_pano.jpg', bright=0.46, color=0.72,
                                  tint_col=(236, 212, 172), tint_amt=0.18, blur=20)
        self.rays = rays_sprite(1200, 14, 34, (255, 232, 180), 4.2, 14)

        # Dual museum portraits side-by-side: Muzharul Islam (left) & Louis Kahn (right)!
        self.muzharul = make_archival_frame(
            'muzharul_islam.jpg', 'মুজহারুল ইসলাম',
            max_w=440, max_h=540, sepia=False, dark_mat=False, bright=1.04, contrast=1.10
        )
        self.kahn = make_archival_frame(
            'louis_kahn_alt.jpg', 'লুই আই. কান',
            max_w=440, max_h=540, sepia=True, dark_mat=False, bright=1.06, contrast=1.12
        )
        self.mentor_pill = make_doc_pill('ইয়েল বিশ্ববিদ্যালয়ের শিক্ষক ও ছাত্র', C_SEPIA, GOLD, pw=660, ph=68, font_sz=30)
        self.card1 = make_doc_card(
            'মার্চ ১৯৬২ • আনুষ্ঠানিক দায়িত্ব গ্রহণ',
            'তার আগেই ১৯৬১ সালে অধিগ্রহণ করা হয় ২০৮ একর জমি',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_architect
        )
        self.student_pill = make_doc_pill('মুজহারুল ইসলামই ডেকে আনলেন তাঁর শিক্ষক কানকে', C_DEEP, GOLD, pw=880, ph=80, font_sz=30)

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        blit(fr, fade(self.rays, 0.50), W // 2 - 600, 360 - 600)

        # Left portrait: Muzharul Islam (enters right as Aria says "মুজহারুল ইসলামই...")
        qm = ease_back((tl - 0.25) / 0.60, 1.15)
        if qm > 0.02:
            sp = _sc(self.muzharul, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), 285 - sp.width // 2, 745 - sp.height // 2)

        # Right portrait: Louis Kahn (enters as Aria mentions him)
        qk = ease_back((tl - 1.35) / 0.60, 1.15)
        if qk > 0.02:
            sp = _sc(self.kahn, qk)
            blit(fr, _f(sp, clamp(qk * 1.4)), W - 285 - sp.width // 2, 745 - sp.height // 2)

        # Connecting golden badge below portraits
        qb = ease_back((tl - 2.25) / 0.55, 1.2)
        if qb > 0.02:
            sp = _sc(self.mentor_pill, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), W // 2 - sp.width // 2, 1085 - sp.height // 2)

        q1 = ease_out((tl - 2.95) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1275 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 6.10) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.student_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.60) — NINE BLOCKS & 155 FT CENTRAL OCTAGON
# =====================================================================
def render_nine_blocks_blueprint(stage_p, w=346, h=382):
    """Animated 9-block architectural plan diagram (100% solid opaque fills — zero alpha punch-through!):
    stage_p 0.00..0.48 -> 8 peripheral blocks (110 ft) appear symmetrically
    stage_p 0.48..1.00 -> tall central octagonal assembly block (155 ft) crowns the center!"""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 22, [(0, (254, 252, 246, 252)), (1, (238, 244, 244, 252))])
    c.rrect(4, 4, w - 4, h - 4, 22, None, outline=GOLD, width=3.2)

    cx, cy = w / 2, 194
    # Solid opaque water frame inside card (alpha=255 prevents RGBA hole!)
    c.rrect(cx - 134, cy - 110, cx + 134, cy + 110, 18, (216, 238, 250, 255), outline=(92, 174, 214, 255), width=2.2)

    # 8 outer blocks positioned around the central octagon
    outer = [
        (-68, -68), (0, -82), (68, -68),
        (-82, 0),             (82, 0),
        (-68, 68),  (0, 82),  (68, 68),
    ]
    for idx, (dx, dy) in enumerate(outer):
        bp = clamp((stage_p - idx * 0.048) / 0.14)
        if bp > 0.02:
            ep = ease_back(bp, 1.2)
            hs = 20 * ep
            c.rrect(cx + dx - hs, cy + dy - hs, cx + dx + hs, cy + dy + hs, 4,
                    (174, 192, 198, 255), outline=(42, 68, 76, 255), width=2.4)
            c.line([(cx + dx - hs * 0.6, cy + dy), (cx + dx + hs * 0.6, cy + dy)], (255, 255, 255, 255), 1.8)

    # Tall central octagonal main block (155 ft!)
    p_oct = clamp((stage_p - 0.44) / 0.36)
    if p_oct > 0.02:
        ep = ease_back(p_oct, 1.25)
        orad = 49 * ep
        oct_pts = [(cx + orad * math.cos(math.radians(a + 22.5)),
                    cy + orad * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
        c.poly(oct_pts, (14, 138, 96, 255))
        c.line(oct_pts + [oct_pts[0]], (255, 216, 84, 255), 3.6, cap=False)
        c.ell(cx, cy, 22 * ep, 22 * ep, (255, 224, 114, 255), outline=(255, 255, 255, 255), width=2.0)

    im = c.out()
    hdr = text_sprite('নয় ব্লকের স্থাপত্য বিন্যাস', 23, (14, 62, 48), shadow=None)
    im.alpha_composite(hdr, (int((w - hdr.width) / 2), 14))

    if stage_p < 0.45:
        ftr_txt = 'চারপাশে ৮টি ব্লক (১১০ ফুট)'
        ftr_col = C_SLATE
    else:
        ftr_txt = 'মাঝখানে অষ্টভুজ • ১৫৫ ফুট'
        ftr_col = C_DEEP
    ftr = text_sprite(ftr_txt, 22, ftr_col, shadow=None)
    im.alpha_composite(ftr, (int((w - ftr.width) / 2), h - 40))
    return with_shadow(im, blur=16, off=(0, 8), alpha=0.38, pad=16)


class S5_NineBlocks155ft(SangsadScene):
    text = 'নয় ব্লক | ১৫৫ ফুট'
    plate_grad = ((24, 118, 178), (12, 68, 116))

    def __init__(self):
        super().__init__()
        # Tight, crisp aerial shot highlighting the 9 interlocking blocks & octagonal crown!
        self.aerial = load_photo_base('parliament_aerial.jpg', min_w=1600, min_h=2840,
                                      bright=1.06, contrast=1.10, color=1.10, sharpen=True, sky_pad_frac=0.14)
        self.scrim = get_scrim()
        self.bp_steps = [render_nine_blocks_blueprint(i / 23.0) for i in range(24)]
        self.card1 = make_doc_card(
            '৯টি স্বতন্ত্র কংক্রিট ব্লকের সমন্বয়',
            'মাঝখানে অষ্টভুজ আকৃতির মূল ভবন — উচ্চতা ১৫৫ ফুট',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_octagon
        )
        self.blocks_pill = make_doc_pill('চারপাশে ৮টি ব্লক • উচ্চতা ১১০ ফুট করে', C_DEEP, GOLD, pw=810, ph=78, font_sz=32)

    def render(self, tl):
        tn = self.tn(tl)
        # Zoom cleanly onto the 9-block architectural island framed slightly lower-left so upper-right blueprint sits over lawn!
        fr = kb_frame(self.aerial, tn, z0=1.14, z1=1.30, ax0=0.53, ax1=0.55, ay0=0.22, ay1=0.18).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Animated 9-block architectural blueprint cleanly on upper-right over green lawn (ZERO overlap with building!)
        qb = ease_back((tl - 0.65) / 0.60, 1.2)
        if qb > 0.02:
            stage = clamp((tl - 0.90) / 5.4)
            idx = int(round(stage * (len(self.bp_steps) - 1)))
            sp = _sc(self.bp_steps[idx], qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), W - sp.width - 18, 376)

        q1 = ease_out((tl - 1.30) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1268 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.45) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.blocks_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.60) — CONCRETE, WHITE MARBLE BANDS, GEOMETRIC OPENINGS & LIGHT
# =====================================================================
def make_geometry_strip(w=780, h=76):
    """Visual strip showcasing Louis Kahn's 3 signature cutouts: Circle, Triangle, Rectangle."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 20, [(0, (254, 252, 246, 245)), (1, (238, 244, 242, 243))])
    c.rrect(4, 4, w - 4, h - 4, 20, None, outline=GOLD, width=3.0)
    # 1) Circle icon
    c.ell(70, h / 2, 19, 19, C_SLATE + (255,), outline=GOLD, width=2.4)
    # 2) Triangle icon
    c.poly([(298, 18), (319, h - 18), (277, h - 18)], C_SLATE + (255,))
    # 3) Rectangle icon
    c.rrect(520, 20, 560, h - 20, 4, C_SLATE + (255,), outline=GOLD, width=2.2)
    im = c.out()
    for lbl, xp in [('বৃত্ত', 102), ('ত্রিভুজ', 332), ('আয়তক্ষেত্র', 574)]:
        ts = text_sprite(lbl, 30, (18, 52, 42), shadow=None)
        im.alpha_composite(ts, (xp, int((h - ts.height) / 2) - 1))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.35, pad=16)


class S6_ConcreteMarbleLight(SangsadScene):
    text = 'আলো আর জ্যামিতি'
    plate_grad = ((44, 72, 92), (22, 40, 56))

    def __init__(self):
        super().__init__()
        # Beat 1: Crisp exterior close-up showing concrete walls, white marble bands & huge circle/triangle/rect openings!
        self.close_ext = load_photo_base('parliament_close.jpg', min_w=1440, min_h=2560,
                                         bright=1.06, contrast=1.10, color=1.08, sharpen=True, sky_pad_frac=0.14)
        # Beat 2: Dramatic REAL interior sunlight pouring through monumental geometric concrete openings!
        self.ambulatory = load_photo_base('ambulatory_light.jpg', min_w=1340, min_h=2380,
                                          bright=1.16, contrast=1.10, color=1.08, sharpen=True)
        # Crisp interior skylight & geometric cutout inset!
        self.geom_inset = make_archival_frame(
            'geom_window.jpg', 'ভেতরের জ্যামিতিক আলো',
            max_w=410, max_h=450, sepia=False, dark_mat=True, bright=1.12, contrast=1.10
        )
        self.rays = rays_sprite(1200, 14, 42, (255, 240, 200), 4.0, 14)
        self.scrim = get_scrim()
        self.geom_bar = make_geometry_strip(780, 76)
        self.card1 = make_doc_card(
            'কংক্রিটের দেয়ালে সাদা মার্বেলের ব্যান্ড',
            'বড় বৃত্ত, ত্রিভুজ ও আয়তক্ষেত্রের ফাঁকা দিয়ে ঢোকে আলো',
            accent=C_SLATE, w=910, h=148, icon_fn=ic_geometry
        )
        self.light_pill = make_doc_pill('ভবনের ভেতরে সারাদিন চলে আলো-ছায়ার খেলা', C_DEEP, GOLD, pw=850, ph=80, font_sz=31)

    def render(self, tl):
        t1 = clamp(tl / 5.1)
        t2 = clamp((tl - 4.4) / 5.4)
        f1 = kb_frame(self.close_ext, t1, z0=1.02, z1=1.16, ax0=0.44, ax1=0.56, ay0=0.45, ay1=0.42)
        f2 = kb_frame(self.ambulatory, t2, z0=1.02, z1=1.14, ax0=0.50, ax1=0.50, ay0=0.48, ay1=0.42)
        if tl < 4.45:
            base = f1
        elif tl < 5.25:
            base = Image.blend(f1, f2, ease_io((tl - 4.45) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        if tl > 4.65:
            ra = clamp((tl - 4.65) / 0.85)
            blit(fr, fade(self.rays, 0.45 * ra), W // 2 - 420, 420 - 600)
        fr.alpha_composite(self.scrim)

        # Geometric shape strip cleanly below top plate during Beat 1 & holding smoothly
        qg = ease_back((tl - 0.55) / 0.55, 1.2)
        if qg > 0.02:
            sp = _sc(self.geom_bar, qg)
            blit(fr, _f(sp, clamp(qg * 1.4)), W // 2 - sp.width // 2, 430 - sp.height // 2)

        # Geometric window skylight inset floating cleanly on right during Beat 2
        if tl > 5.10:
            qi = ease_back((tl - 5.25) / 0.60, 1.2)
            if qi > 0.02:
                sp = _sc(self.geom_inset, qi)
                blit(fr, _f(sp, clamp(qi * 1.4)), W - sp.width - 22, 540)

        q1 = ease_out((tl - 1.15) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1268 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.85) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.light_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 7 (1:00–1:09.60) — ARTIFICIAL LAKE ON THREE SIDES & WATER REFLECTION
# =====================================================================
class S7_ThreeSidedLake(SangsadScene):
    text = 'তিনদিকে হ্রদ'
    plate_grad = ((18, 124, 178), (8, 72, 114))

    def __init__(self):
        super().__init__()
        # Beat 1: Crystal-clear daylight lake reflection (low sky pad so water mirror fills lower half!)
        self.lake_day = load_photo_base('lake_reflection.jpg', min_w=1440, min_h=2560,
                                        bright=1.06, contrast=1.09, color=1.12, sharpen=True, sky_pad_frac=0.08)
        # Beat 2: Stunning red-brick arches framing the calm artificial lake & concrete parliament!
        self.lake_arches = load_photo_base('sunset_flickr_1.jpg', min_w=1380, min_h=2460,
                                           bright=1.08, contrast=1.08, color=1.10, sharpen=True)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            'তিনদিকে ঘিরে আছে কৃত্রিম হ্রদ',
            'পানিতে ভবনের ছায়া — নদীমাতৃক বাংলাদেশের চিরন্তন প্রতীক',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_lake
        )
        self.lake_pill = make_doc_pill('এই হ্রদই বাড়িয়েছে ভবনের অনন্য সৌন্দর্য', C_TEAL, GOLD, pw=820, ph=80, font_sz=32)

        # Gentle water shimmer glints over the lake surface
        self.glint = [soft_dot(r, (230, 248, 255), 0.58) for r in (6, 9, 13)]
        rnd = random.Random(707)
        self.sparkles = [(rnd.uniform(110, W - 110), rnd.uniform(900, 1160), rnd.randint(0, 2), rnd.uniform(0, 6.28))
                         for _ in range(16)]

    def render(self, tl):
        t1 = clamp(tl / 5.3)
        t2 = clamp((tl - 4.6) / 5.2)
        f1 = kb_frame(self.lake_day, t1, z0=1.04, z1=1.14, ax0=0.44, ax1=0.56, ay0=0.64, ay1=0.58)
        f2 = kb_frame(self.lake_arches, t2, z0=1.02, z1=1.15, ax0=0.50, ax1=0.50, ay0=0.52, ay1=0.45)
        if tl < 4.65:
            base = f1
        elif tl < 5.45:
            base = Image.blend(f1, f2, ease_io((tl - 4.65) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        # Subtle shimmering reflection sparkles across water zone
        for (sx, sy, si, ph) in self.sparkles:
            tw = 0.5 + 0.5 * math.sin(tl * 3.1 + ph)
            if tw > 0.45:
                g = self.glint[si]
                blit(fr, _f(g, (tw - 0.45) * 1.4), sx - g.width // 2, sy - g.height // 2)

        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.75) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1268 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.25) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.lake_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 8 (1:10–1:19.60) — 1964 CONSTRUCTION START -> 1971 WAR PAUSE -> RESTART
# =====================================================================
class S8_ConstructionWar1971(SangsadScene):
    text = '১৯৭১ সালে থেমে গেল'
    plate_grad = ((54, 64, 84), (24, 30, 44))

    def __init__(self):
        super().__init__()
        self.hist_bg = make_blurred_bg('parliament_vert_1.jpg', bright=0.38, color=0.20,
                                       tint_col=(36, 44, 56), tint_amt=0.38, blur=18)
        # AUTHENTIC 1960s historical construction photo of Jatiya Sangsad Bhaban with tower crane & scaffolding!
        self.const_frame = make_archival_frame(
            'construction_hist.jpg',
            '১৯৬৪ • জাতীয় সংসদ ভবনের নির্মাণকাজ (ঐতিহাসিক ছবি)',
            max_w=860, max_h=560, sepia=True, dark_mat=True, bright=1.08, contrast=1.16
        )
        # Quiet monochrome concrete shell over still water for the 1971 silent pause!
        self.war_silent = load_photo_base('parliament_vert_3.jpg', min_w=1340, min_h=2380,
                                          bright=0.88, contrast=1.14, color=0.18,
                                          warm_tint=(42, 50, 64), tint_amt=0.22, sharpen=True)
        self.scrim = make_scrim(430, 134, 580, 146)
        self.card_1964 = make_doc_card(
            '১৯৬৪ সালে শুরু হলো মূল নির্মাণকাজ',
            'ধীরে ধীরে উঠতে থাকল বিশাল কংক্রিটের কাঠামো',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_crane, dark=True
        )
        self.card_1971 = make_doc_card(
            '১৯৭১ • মুক্তিযুদ্ধে থেমে গেল নির্মাণ',
            'ভবন তখন অসমাপ্ত — যুদ্ধ শেষে আবার শুরু হলো কাজ',
            accent=C_CRIMSON, w=910, h=148, icon_fn=ic_parliament, dark=True
        )
        self.restart_pill = make_doc_pill('যুদ্ধ শেষে স্বাধীন দেশে আবার শুরু হলো কাজ', C_DEEP, GOLD, pw=840, ph=80, font_sz=31)

        rnd = random.Random(1971)
        self.motes = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(30, 68), rnd.uniform(220, 420)) for _ in range(28)]

    def _beat_1964(self, tl):
        fr = self.hist_bg.copy().convert('RGBA')
        qp = ease_back((tl - 0.25) / 0.60, 1.15)
        if qp > 0.02:
            breath = lerp(0.985, 1.03, clamp(tl / 4.6))
            sp = _sc(self.const_frame, qp * breath)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 765 - sp.height // 2)
        q1 = ease_out((tl - 0.80) / 0.60)
        if q1 > 0.02:
            blit(fr, _f(self.card_1964, clamp(q1 * 1.4)),
                 W // 2 - self.card_1964.width // 2, int(1285 - self.card_1964.height // 2 + (1 - q1) * 40))
        return fr.convert('RGB')

    def _beat_1971(self, tl):
        t2 = clamp((tl - 4.1) / 5.7)
        fr = kb_frame(self.war_silent, t2, z0=1.04, z1=1.15, ax0=0.50, ax1=0.50, ay0=0.48, ay1=0.42).convert('RGBA')
        # Subtle quiet drifting rain/mist lines conveying the silent paused site
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for (rx, ry, rl, spd) in self.motes:
            x = (rx - tl * spd * 0.16) % W
            y = (ry + tl * spd) % H
            d.line([(x, y), (x - rl * 0.14, y + rl)], fill=(200, 214, 232, 42), width=2)
        fr.alpha_composite(ov)
        fr.alpha_composite(self.scrim)

        q2 = ease_out((tl - 4.45) / 0.60)
        if q2 > 0.02:
            blit(fr, _f(self.card_1971, clamp(q2 * 1.4)),
                 W // 2 - self.card_1971.width // 2, int(1268 - self.card_1971.height // 2 + (1 - q2) * 42))

        q3 = ease_back((tl - 6.75) / 0.60, 1.25)
        if q3 > 0.02:
            sp = _sc(self.restart_pill, q3)
            blit(fr, _f(sp, clamp(q3 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 4.15:
            out = self._beat_1964(tl)
        elif tl < 4.95:
            out = Image.blend(self._beat_1964(tl), self._beat_1971(tl), ease_io((tl - 4.15) / 0.80))
        else:
            out = self._beat_1971(tl)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 9 (1:20–1:29.60) — 1974 DECISION & RESPECTFUL LOUIS KAHN DUSK TRIBUTE
# =====================================================================
class S9_Decision1974KahnDeath(SangsadScene):
    text = '১৯৭৪ সালে কানের মৃত্যু'
    plate_grad = ((126, 62, 38), (74, 34, 22))

    def __init__(self):
        super().__init__()
        # Dusk-graded Parliament silhouette as respectful background
        self.dusk_bg = make_blurred_bg('parliament_sunset_alt.jpg', bright=0.44, color=0.72,
                                       tint_col=(186, 118, 68), tint_amt=0.22, blur=16)
        self.dusk_glow = glow(W, 880, W / 2, 420, 460, (255, 192, 116), 0.24, 1.4)
        # Respectful dark-mat museum solo tribute portrait of Louis Kahn
        self.tribute = make_archival_frame(
            'louis_kahn_portrait.jpg',
            'স্থপতি লুই আই. কান (১৯০১–১৯৭৪)',
            max_w=680, max_h=600, sepia=True, dark_mat=True, bright=1.05, contrast=1.12,
            crop_box=(195, 20, 955, 1320)
        )
        self.card1 = make_doc_card(
            '১৯৭৪ • মূল নকশা না বদলে শেষ করার সিদ্ধান্ত',
            'স্বাধীন বাংলাদেশের সরকার অটুট রাখল লুই কানের নকশা',
            accent=C_DUSK, w=910, h=148, icon_fn=ic_blueprint, dark=True
        )
        self.tribute_pill = make_doc_pill('১৭ মার্চ ১৯৭৪ • শেষ না দেখেই চলে গেলেন কান', C_DARK, GOLD, pw=880, ph=80, font_sz=31)

    def render(self, tl):
        fr = self.dusk_bg.copy().convert('RGBA')
        blit(fr, self.dusk_glow, 0, 220)

        qp = ease_back((tl - 0.35) / 0.65, 1.12)
        if qp > 0.02:
            breath = lerp(0.985, 1.022, self.tn(tl))
            sp = _sc(self.tribute, qp * breath)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 755 - sp.height // 2)

        q1 = ease_out((tl - 0.90) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1265 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 4.75) / 0.65, 1.2)
        if q2 > 0.02:
            sp = _sc(self.tribute_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 10 (1:30–1:39.60) — DAVID WISDOM CONTINUES KAHN'S ORIGINAL DESIGN
# =====================================================================
def render_progress_bar(pct, w=820, h=110):
    """Architectural completion progress widget: 75% (at Kahn's passing) rising cleanly toward 100%."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 22, [(0, (254, 252, 246, 244)), (1, (238, 244, 240, 242))])
    c.rrect(4, 4, w - 4, h - 4, 22, None, outline=GOLD, width=3.0)
    # Track
    tx0, ty0, tx1, ty1 = 38, 60, w - 38, 86
    c.rrect(tx0, ty0, tx1, ty1, 13, (210, 222, 218, 255))
    fill_x = tx0 + max(26, (tx1 - tx0) * clamp(pct))
    grad_rrect(c, tx0, ty0, fill_x, ty1, 13, [(0, C_GREEN + (255,)), (1, C_DEEP + (255,))])
    # 75% marker notch
    m75 = tx0 + (tx1 - tx0) * 0.75
    c.line([(m75, ty0 - 4), (m75, ty1 + 4)], C_GOLD + (255,), 3.5)
    im = c.out()

    bn_pct = to_bn_digits(str(int(round(pct * 100))))
    if pct < 0.79:
        phase = 'কানের প্রয়াণের সময়'
    elif pct < 0.93:
        phase = 'ডেভিড উইজডমের নেতৃত্বে'
    else:
        phase = 'মূল নকশায় সমাপ্তির পথে'
    hdr = text_sprite(f'নির্মাণ অগ্রগতি: {bn_pct}% ({phase})', 27, (14, 62, 46), shadow=None)
    im.alpha_composite(hdr, (38, 16))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.35, pad=16)


class S10_DavidWisdom(SangsadScene):
    text = 'ডেভিড উইজডম'

    def __init__(self):
        super().__init__()
        # Beat 1: Monumental rising concrete walls (assembly_geom.jpg)
        self.concrete_rise = load_photo_base('assembly_geom.jpg', min_w=1340, min_h=2380,
                                             bright=1.10, contrast=1.08, color=1.06, sharpen=True)
        # Beat 2: Bright monumental South Plaza view looking up at the rising concrete blocks!
        self.south_plaza = load_photo_base('parliament_south_plaza.jpg', min_w=1440, min_h=2560,
                                           bright=1.06, contrast=1.08, color=1.10, sharpen=True, sky_pad_frac=0.0)
        self.scrim = get_scrim()
        self.prog_steps = [render_progress_bar(lerp(0.75, 0.98, i / 19.0)) for i in range(20)]
        self.card1 = make_doc_card(
            'দায়িত্ব নিলেন সহকর্মী ডেভিড উইজডম',
            'কানের মৃত্যুর সময় কাজ প্রায় তিনভাগ শেষ হয়েছিল',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_architect
        )
        self.design_pill = make_doc_pill('মূল নকশা অটুট রেখেই এগিয়ে চলল নির্মাণ', C_DEEP, GOLD, pw=840, ph=80, font_sz=32)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.3) / 5.5)
        f1 = kb_frame(self.concrete_rise, t1, z0=1.02, z1=1.14, ax0=0.50, ax1=0.50, ay0=0.56, ay1=0.42)
        f2 = kb_frame(self.south_plaza, t2, z0=1.12, z1=1.22, ax0=0.47, ax1=0.53, ay0=0.80, ay1=0.72)
        if tl < 4.35:
            base = f1
        elif tl < 5.15:
            base = Image.blend(f1, f2, ease_io((tl - 4.35) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Animated progress widget cleanly below top plate
        qp = ease_back((tl - 0.55) / 0.55, 1.18)
        if qp > 0.02:
            idx = int(round(clamp((tl - 1.2) / 6.5) * (len(self.prog_steps) - 1)))
            sp = _sc(self.prog_steps[idx], qp)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 446 - sp.height // 2)

        q1 = ease_out((tl - 1.45) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1268 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.35) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.design_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 11 (1:40–1:49.60) — COMPLETED JAN 28, 1982 + REAL ASSEMBLY CHAMBER + $32M
# =====================================================================
class S11_Completed1982(SangsadScene):
    text = '১৯৮২ সালে শেষ'
    plate_grad = ((12, 146, 102), (4, 88, 60))

    def __init__(self):
        super().__init__()
        # Beat 1: Bright completed Parliament building in gleaming daylight
        self.completed = load_photo_base('parliament_main.jpg', min_w=1440, min_h=2560,
                                         bright=1.08, contrast=1.08, color=1.10, sharpen=True, sky_pad_frac=0.18)
        # Beat 2: REAL Assembly Chamber interior filled with members during session!
        self.chamber = load_photo_base('chamber_interior.jpg', min_w=1400, min_h=2480,
                                       bright=1.08, contrast=1.08, color=1.10, sharpen=True)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            '২৮ জানুয়ারি ১৯৮২ • নির্মাণ সমাপ্তি',
            '১৫ ফেব্রুয়ারি ১৯৮২ — বসল প্রথম সংসদ অধিবেশন',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_parliament
        )
        self.cost_pill = make_doc_pill('মোট নির্মাণ ব্যয়: ৩২ মিলিয়ন মার্কিন ডলার', C_GOLD, (255, 248, 224), pw=830, ph=80, font_sz=32)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.completed, t1, z0=1.06, z1=1.16, ax0=0.48, ax1=0.52, ay0=0.66, ay1=0.60)
        # Keep right-balcony digital clock 100% outside frame (zero English digits!)
        f2 = kb_frame(self.chamber, t2, z0=1.08, z1=1.18, ax0=0.28, ax1=0.44, ay0=0.52, ay1=0.46)
        if tl < 4.25:
            base = f1
        elif tl < 5.05:
            base = Image.blend(f1, f2, ease_io((tl - 4.25) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.70) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1268 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.45) / 0.60, 1.25)
        if q2 > 0.02:
            sp = _sc(self.cost_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 12 (1:50–1:59.60) — AGA KHAN AWARD + SUNSET LAKE GLOW + BANGLA COMMENT CTA
# =====================================================================
def render_comment_widget(typed_text, cursor_on=True, w=880, h=204):
    c = C(w, h, 2)
    grad_rrect(c, 6, 6, w - 6, h - 6, 28,
               [(0, (254, 252, 246, 246)), (1, (240, 246, 242, 244))])
    c.rrect(6, 6, w - 6, h - 6, 28, None, outline=GOLD, width=3.4)
    c.rrect(34, 76, w - 134, h - 30, 22, (255, 255, 255, 255), outline=(188, 206, 198, 255), width=2.6)
    scx, scy = w - 74, 76 + (h - 106) / 2
    c.ell(scx, scy, 40, 40, C_GREEN + (255,), outline=GOLD, width=3.0)
    c.poly([(scx - 16, scy - 12), (scx + 18, scy), (scx - 16, scy + 12), (scx - 9, scy)],
           (255, 255, 255, 255))
    im = c.out()

    hdr = text_sprite('আপনার মতামত কমেন্টে লিখুন', 30, (14, 78, 56), shadow=None)
    im.alpha_composite(hdr, (40, 22))
    disp = typed_text + ('|' if cursor_on else '')
    if disp:
        ts = text_sprite(disp, 34, (22, 34, 32), shadow=None)
        im.alpha_composite(ts, (56, 76 + int((h - 106 - ts.height) / 2) - 1))
    return with_shadow(im, blur=18, off=(0, 10), alpha=0.38, pad=20)


class S12_AwardAndCommentCTA(SangsadScene):
    text = 'কমেন্টে লিখুন, কোন জেলা জানতে চান?'
    plate_grad = ((220, 38, 60), (144, 16, 36))

    def __init__(self):
        super().__init__()
        # Beat 1: Real golden sunset Parliament glow over lawn
        self.sunset_ext = load_photo_base('parliament_sunset_alt.jpg', min_w=1440, min_h=2560,
                                          bright=1.08, contrast=1.08, color=1.18,
                                          warm_tint=(255, 182, 104), tint_amt=0.14, sharpen=True, sky_pad_frac=0.22)
        # Beat 2: Warm sunset-graded concrete building & mirror reflection in the lake!
        self.sunset_lake = load_photo_base('lake_reflection.jpg', min_w=1440, min_h=2560,
                                           bright=1.04, contrast=1.08, color=1.18,
                                           warm_tint=(255, 174, 96), tint_amt=0.22, sharpen=True, sky_pad_frac=0.08)
        self.sunset_glow = glow(W, 960, W / 2, 420, 490, (255, 198, 118), 0.34, 1.4)
        self.rays = rays_sprite(1240, 16, 46, (255, 224, 152), 3.6, 12)
        self.scrim = make_scrim(430, 128, 600, 146)

        self.award_badge = make_doc_pill('আগা খান স্থাপত্য পুরস্কার বিজয়ী • বাংলাদেশের প্রতীক', C_GOLD, (255, 250, 224), pw=890, ph=74, font_sz=30)
        self.cta_pill = make_doc_pill('আজই কমেন্ট করুন! কোন জায়গা বা জেলা জানতে চান?', C_DEEP, GOLD, pw=890, ph=84, font_sz=31)
        self.glint = [soft_dot(r, (255, 232, 160), 0.72) for r in (7, 11, 16)]
        rnd = random.Random(1982)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(180, 440), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

        self.typing_steps = [
            '',
            'আমার',
            'আমার জেলা:',
            'আমার জেলা: সি',
            'আমার জেলা: সিলেট',
            'আমার জেলা: সিলেট / ',
            'আমার জেলা: সিলেট / চট্টগ্রাম',
            'আমার জেলা: সিলেট / চট্টগ্রাম / ',
            'আমার জেলা: সিলেট / চট্টগ্রাম / রাজশাহী...',
        ]
        self.comment_frames_on = [render_comment_widget(s, True) for s in self.typing_steps]
        self.comment_frames_off = [render_comment_widget(s, False) for s in self.typing_steps]

    def render(self, tl):
        t1 = clamp(tl / 4.4)
        t2 = clamp((tl - 3.6) / 6.2)
        f1 = kb_frame(self.sunset_ext, t1, z0=1.04, z1=1.16, ax0=0.48, ax1=0.52, ay0=0.46, ay1=0.44)
        f2 = kb_frame(self.sunset_lake, t2, z0=1.14, z1=1.04, ax0=0.45, ax1=0.52, ay0=0.58, ay1=0.64)
        if tl < 3.65:
            base = f1
        elif tl < 4.45:
            base = Image.blend(f1, f2, ease_io((tl - 3.65) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        blit(fr, self.sunset_glow, 0, 170)
        blit(fr, fade(self.rays, 0.70), W // 2 - 620, 560 - 620)
        fr.alpha_composite(self.scrim)

        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.25
            x = 540 + r * math.cos(a)
            y = 840 + 0.55 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.5 + tw) > 0.30:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        # Aga Khan Award badge right below top plate (visible right when Aria mentions Aga Khan Award!)
        qa = ease_back((tl - 0.35) / 0.55, 1.2)
        if qa > 0.02:
            sp = _sc(self.award_badge, qa)
            blit(fr, _f(sp, clamp(qa * 1.4)), W // 2 - sp.width // 2, 426 - sp.height // 2)

        # Animated Bangla comment box CTA
        qw = ease_out((tl - 2.35) / 0.70)
        if qw > 0.02:
            n_steps = len(self.typing_steps)
            step_idx = int(clamp((tl - 3.10) / 5.0) * (n_steps - 1))
            cursor_on = (int(tl * 2.4) % 2) == 0
            box = self.comment_frames_on[step_idx] if cursor_on else self.comment_frames_off[step_idx]
            blit(fr, _f(box, clamp(qw * 1.4)),
                 W // 2 - box.width // 2, int(1245 - box.height // 2 + (1 - qw) * 48))

        qc = ease_back((tl - 3.85) / 0.65, 1.30)
        if qc > 0.02:
            pulse = 1.0 + 0.024 * math.sin(tl * 3.2) if qc > 0.95 else qc
            sp = _sc(self.cta_pill, pulse)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_EarthZoomParliament,
    S2_LocationScale,
    S3_Decision1959,
    S4_LouisKahn1962,
    S5_NineBlocks155ft,
    S6_ConcreteMarbleLight,
    S7_ThreeSidedLake,
    S8_ConstructionWar1971,
    S9_Decision1974KahnDeath,
    S10_DavidWisdom,
    S11_Completed1982,
    S12_AwardAndCommentCTA,
]
