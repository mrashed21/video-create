"""বাংলাদেশের ৬৪ জেলা — আহসান মঞ্জিল (ahsan_manzil_ep03)
120-second vertical photorealistic modern documentary video (1080x1920, 30fps).
12 scenes strictly frame-synced to ahsan-manzil.srt & attached female Aria voiceover (part1.mp3–part12.mp3):
  1)  0:00–0:09.60 — 3D Spinning Earth Zoom (Space -> Bangladesh -> Dhaka -> Buriganga -> Pink Ahsan Manzil) (গোলাপি প্রাসাদ!)
  2)  0:10–0:19.60 — Kumartoli on Buriganga River + Boats + Real Pink Palace (গোলাপি প্রাসাদ)
  3)  0:20–0:29.60 — Land History: Sheikh Enayetullah -> French Traders -> 1830 Khwaja Alimullah (১৮৩০ সালে কেনা)
  4)  0:30–0:39.60 — Palace Built 1859–1872: Nawab Abdul Ghani & Nawab Ahsanullah 1880 Portrait (১৮৫৯–১৮৭২ সালে তৈরি)
  5)  0:40–0:49.60 — East Rangmahal & West Andarmahal, 125m Two-Storey Pink Palace (রংমহল | আন্দরমহল)
  6)  0:50–0:59.60 — Iconic Lotus-Bud Dome + Animated Square -> Octagon -> 27m+ Dome Blueprint (পদ্মকলি গম্বুজ)
  7)  1:00–1:09.60 — Grand Palace Interiors, Dining Hall & White/Green/Yellow Ceramic Tiles (নবাবদের অন্দরমহল)
  8)  1:10–1:19.60 — April 7, 1888 Tornado (Real 1888 Historic Photo) -> Rebuilt with Raniganj Bricks (১৮৮৮ টর্নেডো)
  9)  1:20–1:29.60 — June 12, 1897 Earthquake -> Repaired & Standing Firm at Sunset (১৮৯৭ ভূমিকম্প)
 10)  1:30–1:39.60 — Dec 30, 1906 Founding of All-India Muslim League & Nawab Salimullah (১৯০৬ মুসলিম লীগ)
 11)  1:40–1:49.60 — 1985 Acquisition, Sept 20, 1992 Museum Opening & National Museum Exhibits (১৯৯২ সাল থেকে জাদুঘর)
 12)  1:50–1:59.60 — Sunset Pink Palace Glowing + Animated Bangla Comment Box CTA (কমেন্টে লিখুন, কোন জেলা জানতে চান?)
STRICT RULES: Pure Bangla on-screen text (ZERO English text). No mid-video teaser in Scenes 1–11."""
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

C_GREEN = (0, 150, 100)
C_DEEP = (6, 84, 58)
C_RED = (222, 38, 60)
C_CRIMSON = (196, 26, 48)
C_ROSE = (212, 48, 96)
C_BLUE = (34, 118, 214)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_DARK = (16, 28, 36)
C_TERRA = (176, 68, 42)
C_STORM = (34, 42, 58)
C_SEPIA = (128, 88, 44)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Real Photo Loader, Archival Museum Frame & Smooth Ken Burns Camera
# =====================================================================
def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08,
                    warm_tint=None, tint_amt=0.0, sharpen=False, sky_pad_frac=0.0):
    """Load copyright-free photograph, grade consistently, optionally add seamless matching sky headroom
    so tall domes sit 100% clear below upper documentary plates, and prescale cleanly for Ken Burns."""
    p = ASSETS / filename
    im = Image.open(p).convert('RGB')
    if sky_pad_frac > 0.0:
        pad_h = int(round(im.height * sky_pad_frac))
        arr = np.asarray(im, dtype=np.float32)
        top_row = arr[:6, :, :].mean(axis=(0, 1))
        sky_top = np.clip(top_row * np.array([0.84, 0.91, 1.00], dtype=np.float32), 0, 255)
        t_sky = np.linspace(0.0, 1.0, pad_h, dtype=np.float32)[:, None]
        sky_grad = (sky_top * (1.0 - t_sky) + top_row * t_sky).astype(np.uint8)
        sky_arr = np.broadcast_to(sky_grad[:, None, :], (pad_h, im.width, 3)).copy()
        comb = Image.new('RGB', (im.width, im.height + pad_h))
        comb.paste(Image.fromarray(sky_arr, mode='RGB'), (0, 0))
        comb.paste(im, (0, pad_h))
        im = comb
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
        out = out.filter(ImageFilter.UnsharpMask(radius=1.2, percent=105, threshold=3))
    return out


def kb_frame(base_rgb, tn, z0=1.0, z1=1.12, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
    """Smooth Ken Burns crop+resize from a pre-scaled RGB photograph into exact WxH frame."""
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


def make_archival_frame(filename, caption, max_w=940, max_h=590, sepia=False, dark_mat=False,
                        bright=1.05, contrast=1.10, crop_box=None):
    """Mount a wide historical photograph cleanly inside a museum-grade golden exhibition frame
    preserving its exact aspect ratio (ZERO stretching, ZERO face clipping!)."""
    raw = Image.open(ASSETS / filename).convert('RGB')
    if crop_box is not None:
        raw = raw.crop(crop_box)
    if bright != 1.0:
        raw = ImageEnhance.Brightness(raw).enhance(bright)
    if contrast != 1.0:
        raw = ImageEnhance.Contrast(raw).enhance(contrast)
    if sepia:
        raw = tint(ImageEnhance.Color(raw).enhance(0.25), (176, 134, 88), 0.24)
    sc = min((max_w - 40) / raw.width, (max_h - 92) / raw.height)
    pw, ph = int(round(raw.width * sc)), int(round(raw.height * sc))
    photo = raw.resize((pw, ph), RES.LANCZOS).convert('RGBA')
    photo.putalpha(rrm(pw, ph, 14))

    fw = pw + 40
    fh = ph + 96
    c = C(fw, fh, 2)
    if dark_mat:
        grad_rrect(c, 4, 4, fw - 4, fh - 4, 24, [(0, (28, 34, 46, 246)), (1, (16, 20, 30, 248))])
        cap_col = (255, 240, 200)
    else:
        grad_rrect(c, 4, 4, fw - 4, fh - 4, 24, [(0, (254, 250, 242, 248)), (1, (240, 236, 224, 246))])
        cap_col = (24, 46, 38)
    c.rrect(4, 4, fw - 4, fh - 4, 24, None, outline=GOLD, width=3.6)
    im = c.out()
    im.alpha_composite(photo, (20, 20))
    c_sz = 28
    while get_font(c_sz).getlength(caption) > fw - 44 and c_sz > 20:
        c_sz -= 1
    ts = text_sprite(caption, c_sz, cap_col, shadow=(0, 0, 0, 80) if dark_mat else None)
    im.alpha_composite(ts, (int((fw - ts.width) / 2), ph + 28 + int((60 - ts.height) / 2)))
    return with_shadow(im, blur=20, off=(0, 12), alpha=0.45, pad=22)


def make_blurred_bg(filename, bright=0.45, color=0.80, tint_col=None, tint_amt=0.0, blur=22):
    """Create a rich, softly blurred vertical atmospheric background from a real photograph."""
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


def make_scrim(h_top=460, a_top=124, h_bot=540, a_bot=116):
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if h_top > 0:
        top = vgrad(W, h_top, [(0, (12, 22, 26, a_top)), (0.65, (12, 22, 26, int(a_top * 0.42))), (1, (12, 22, 26, 0))])
        ov.paste(top, (0, 0))
    if h_bot > 0:
        bot = vgrad(W, h_bot, [(0, (10, 20, 24, 0)), (0.55, (10, 20, 24, int(a_bot * 0.55))), (1, (8, 16, 20, a_bot))])
        ov.paste(bot, (0, H - h_bot))
    return ov


SCRIM_STD = None
def get_scrim():
    global SCRIM_STD
    if SCRIM_STD is None:
        SCRIM_STD = make_scrim(430, 122, 540, 114)
    return SCRIM_STD


# =====================================================================
# Documentary Glass Badges, Ribbons, Cards & Architectural Mini-Icons
# =====================================================================
def make_doc_pill(text, bg_col=C_DEEP, border_col=GOLD, pw=None, ph=82, font_sz=38, alpha=238):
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
                   [(0, (24, 30, 44, 240)), (1, (16, 20, 32, 242))])
        title_col = (255, 246, 220)
        sub_col = (206, 214, 232)
    else:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (254, 252, 246, 245)), (1, (238, 244, 240, 243))])
        title_col = (12, 48, 38)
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


# Clean geometric heritage icons
def ic_palace(c, cx, cy):
    c.rrect(cx - 22, cy - 2, cx + 22, cy + 18, 3, (255, 236, 242, 255))
    c.ell(cx, cy - 10, 12, 12, (255, 224, 128, 255))
    c.rrect(cx - 5, cy + 4, cx + 5, cy + 18, 4, (148, 26, 62, 255))


def ic_crown(c, cx, cy):
    c.poly([(cx - 20, cy + 12), (cx - 22, cy - 8), (cx - 8, cy + 2),
            (cx, cy - 15), (cx + 8, cy + 2), (cx + 22, cy - 8), (cx + 20, cy + 12)],
           (255, 234, 150, 255))
    c.rrect(cx - 20, cy + 12, cx + 20, cy + 18, 3, (255, 255, 255, 240))


def ic_river(c, cx, cy):
    c.line([(cx - 20, cy - 8), (cx - 6, cy - 12), (cx + 6, cy - 4), (cx + 20, cy - 8)], (220, 246, 255, 255), 3.6)
    c.line([(cx - 20, cy + 3), (cx - 6, cy - 1), (cx + 6, cy + 7), (cx + 20, cy + 3)], (170, 232, 255, 250), 3.6)
    c.line([(cx - 20, cy + 14), (cx - 6, cy + 10), (cx + 6, cy + 18), (cx + 20, cy + 14)], (220, 246, 255, 240), 3.2)


def ic_tiles(c, cx, cy):
    # White, green & yellow ceramic floor tiles icon!
    cols = [(250, 250, 244, 255), (28, 174, 108, 255), (246, 206, 58, 255)]
    sz = 12
    for r in range(3):
        for col_i in range(3):
            x0 = cx - 18 + col_i * sz
            y0 = cy - 18 + r * sz
            c.rrect(x0 + 1, y0 + 1, x0 + sz - 1, y0 + sz - 1, 2, cols[(r + col_i) % 3])


def ic_storm(c, cx, cy):
    # Tornado funnel + lightning bolt
    c.poly([(cx - 18, cy - 16), (cx + 18, cy - 16), (cx + 7, cy + 2), (cx - 3, cy + 18), (cx - 9, cy + 2)],
           (224, 234, 248, 245))
    c.line([(cx + 8, cy - 8), (cx + 2, cy + 2), (cx + 10, cy + 2), (cx + 4, cy + 16)], (255, 224, 96, 255), 3.2)


def ic_museum(c, cx, cy):
    # Classical museum columns & pediment
    c.poly([(cx, cy - 18), (cx + 22, cy - 6), (cx - 22, cy - 6)], (255, 230, 140, 255))
    for dx in (-14, -5, 5, 14):
        c.rrect(cx + dx - 2.5, cy - 4, cx + dx + 2.5, cy + 14, 1, (255, 250, 240, 255))
    c.rrect(cx - 22, cy + 14, cx + 22, cy + 19, 2, (255, 230, 140, 255))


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
                               highlight_cols={'Dhaka': C_ROSE}, show_grid=False,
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
        d.ellipse([dx - 6, dy - 6, dx + 6, dy + 6], fill=C_ROSE + (255,))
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
# Real-Time 3D Spinning Earth Renderer (NASA Blue Marble Equirectangular)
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
        rnd = random.Random(1872)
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
        self.bd_tag = make_doc_pill('বাংলাদেশ', C_ROSE, GOLD, pw=232, ph=64, font_sz=32)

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

        bd_lat = math.radians(23.71)
        dlon = math.radians(90.41 - lon0_deg)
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
                    rr = art.ring_sprite(lerp(18, 145, s), (255, 80, 126), (1.0 - s) * 0.95 * vis, 6)
                    blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
                dot = soft_dot(14, (255, 92, 134), 0.95 * vis)
                blit(fr, dot, sx - dot.width // 2, sy - dot.height // 2)
                if tl > 0.35:
                    ta = clamp((tl - 0.35) / 0.35) * vis
                    blit(fr, _f(self.bd_tag, ta), sx - self.bd_tag.width // 2, sy + 28)
                im = fr.convert('RGB')
        return im


# =====================================================================
# Shared Base Class for Ahsan Manzil Documentary (STYLE LOCK)
# =====================================================================
class AhsanScene(Scene):
    plate_cy = 265
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.60) — 3D EARTH SPINNING ZOOM -> BANGLADESH -> DHAKA -> BURIGANGA -> PINK PALACE
# =====================================================================
class S1_EarthZoomPinkPalace(AhsanScene):
    text = 'গোলাপি প্রাসাদ!'
    plate_grad = ((220, 42, 94), (146, 18, 56))
    plate_delay = -0.85  # 100% sharp & centered on Frame 1 (tl = 0.0)!

    def __init__(self):
        super().__init__()
        self.earth = Earth3DRenderer()
        self.map_hi, _, ctr = render_bd_map(
            W * 2, H * 2, (87.75, 92.95), (20.45, 26.85),
            highlight_cols={'Dhaka': C_ROSE},
            bg_stops=[(0, (12, 42, 78, 255)), (0.55, (18, 62, 102, 255)), (1, (10, 38, 72, 255))],
            land_cols=((46, 134, 88, 255), (38, 120, 78, 255)),
            show_grid=True, border_w=2.2, dhaka_outline_w=7.0, ss=1
        )
        self.map_hi = self.map_hi.convert('RGB')
        self.dhaka_xy = ctr.get('Dhaka', (W, H))
        self.pin = art.make_pin()
        self.dhaka_tag = make_doc_pill('ঢাকা • আহসান মঞ্জিল', C_ROSE, GOLD, pw=410, ph=70, font_sz=32)

        # REAL copyright-free Ahsan Manzil photograph
        self.palace = load_photo_base('ahsan_manzil.jpg', min_w=1400, min_h=2480,
                                      bright=1.04, contrast=1.07, color=1.10, sharpen=True, sky_pad_frac=0.24)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(216, 260)
        self.series_tag = make_doc_pill('বাংলাদেশের ৬৪ জেলা • ঢাকা', C_DARK, GOLD, pw=540, ph=68, font_sz=30)
        self.sub_pill = make_doc_pill('বুড়িগঙ্গার তীরে • নবাবদের গোলাপি প্রাসাদ', C_DEEP, GOLD, pw=780, ph=82, font_sz=33)

    def _render_bd_zoom(self, tl):
        p = ease_io(clamp((tl - 1.38) / 1.45))
        z = lerp(1.0, 4.15, p)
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
            rr = art.ring_sprite(lerp(28, 240, s), (255, 86, 134), (1.0 - s) * 0.95, 7)
            blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
        ps = ease_back((tl - 1.55) / 0.40, 1.35)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.88)
            blit(fr, pin_s, sx - pin_s.width // 2, sy - pin_s.height + 10)
            blit(fr, _f(self.dhaka_tag, clamp(ps * 1.5)), sx - self.dhaka_tag.width // 2, sy + 28)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 1.68:
            p = clamp(tl / 1.62)
            lon0 = lerp(42.0, 90.41, ease_out(p))
            lat0 = lerp(14.0, 23.71, ease_out(p))
            rad = 395.0 * (4.25 ** (p * p * 0.85 + p * 0.15))
            cy = lerp(1035.0, 960.0, p)
            earth_fr = self.earth.render(lon0, lat0, rad, cx=540.0, cy=cy, tl=tl)
            if tl > 1.38:
                out = Image.blend(earth_fr, self._render_bd_zoom(tl), ease_io((tl - 1.38) / 0.30))
            else:
                out = earth_fr
        elif tl < 2.82:
            out = self._render_bd_zoom(tl)
        else:
            t3 = clamp((tl - 2.82) / 7.0)
            fr = kb_frame(self.palace, t3, z0=1.06, z1=1.20, ax0=0.44, ax1=0.50, ay0=0.48, ay1=0.44).convert('RGBA')
            fr.alpha_composite(self.scrim)

            qt = ease_out((tl - 3.10) / 0.55)
            if qt > 0.02:
                blit(fr, _f(self.series_tag, clamp(qt * 1.3)),
                     W // 2 - self.series_tag.width // 2, 396 + int((1 - qt) * 18))

            qm = ease_back((tl - 3.15) / 0.55, 1.25)
            if qm > 0.02:
                sp = _sc(self.mini_map, qm)
                blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 34, 1210 - sp.height // 2)

            qs = ease_back((tl - 3.35) / 0.60, 1.3)
            if qs > 0.02:
                sp = _sc(self.sub_pill, qs)
                blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
            out = fr.convert('RGB')

        if 2.64 <= tl <= 3.14:
            fa = ease_io((tl - 2.64) / 0.18) if tl < 2.82 else (1.0 - ease_out((tl - 2.82) / 0.32))
            out = Image.blend(out, Image.new('RGB', (W, H), (255, 248, 244)), clamp(fa * 0.90))

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.60) — KUMARTOLI ON BURIGANGA RIVER + BOATS + REAL PINK PALACE
# =====================================================================
class S2_BurigangaKumartoli(AhsanScene):
    text = 'গোলাপি প্রাসাদ'

    def __init__(self):
        super().__init__()
        mp, proj, _ = render_bd_map(
            W, H, (89.82, 90.82), (23.38, 24.32),
            highlight_cols={'Dhaka': C_GREEN, 'Narayanganj': (158, 204, 182), 'Munshiganj': (158, 204, 182),
                            'Manikganj': (168, 210, 188), 'Gazipur': (168, 210, 188)},
            show_grid=True, border_w=2.0, dhaka_outline_w=5.5, ss=2
        )
        riv = C(W, H, 2)
        river_geo = [
            (90.22, 23.81), (90.29, 23.77), (90.34, 23.735),
            (90.378, 23.712), (90.406, 23.704), (90.445, 23.672), (90.49, 23.62)
        ]
        r_pts = [proj(lon, lat) for lon, lat in river_geo]
        riv.line(r_pts, (140, 212, 255, 195), 24, cap=True)
        riv.line(r_pts, (36, 138, 224, 250), 13, cap=True)
        mp.alpha_composite(riv.out())
        self.dhaka_map = mp.convert('RGB')
        self.manzil_xy = proj(90.406, 23.7085)  # Exact Ahsan Manzil Kumartoli GPS!
        self.river_xy = proj(90.355, 23.718)
        self.pin = art.make_pin()
        self.compass = make_bangla_compass(108)
        self.river_lbl = make_doc_pill('বুড়িগঙ্গা নদী', C_BLUE, (220, 244, 255), pw=290, ph=62, font_sz=30)
        self.pal_lbl = make_doc_pill('আহসান মঞ্জিল • কুমারটুলি', C_ROSE, GOLD, pw=460, ph=68, font_sz=31)

        self.boats = load_photo_base('sadarghat_boats.jpg', min_w=1380, min_h=2450,
                                     bright=1.04, contrast=1.06, color=1.08)
        self.palace = load_photo_base('ahsan_manzil.jpg', min_w=1400, min_h=2480,
                                      bright=1.04, contrast=1.07, color=1.10, sharpen=True, sky_pad_frac=0.24)
        self.scrim = get_scrim()
        self.loc_card = make_doc_card(
            'কুমারটুলি • বুড়িগঙ্গা নদীর পাড়ে',
            'ঢাকার নবাবদের ঐতিহাসিক গোলাপি প্রাসাদ',
            accent=C_ROSE, w=890, h=144, icon_fn=ic_river
        )
        self.river_pill = make_doc_pill('নদী থেকে দেখলেই চোখে পড়ে গোলাপি প্রাসাদ', C_DEEP, GOLD, pw=840, ph=80, font_sz=32)

    def _map_beat(self, tl):
        p = ease_io(clamp(tl / 3.0))
        z = lerp(1.0, 1.26, p)
        cw, ch = W / z, H / z
        cx = lerp(W / 2, self.manzil_xy[0], p * 0.65)
        cy = lerp(H / 2, self.manzil_xy[1], p * 0.65)
        x0 = clamp(cx - cw / 2, 0, W - cw)
        y0 = clamp(cy - ch / 2, 0, H - ch)
        fr = self.dhaka_map.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
        fx = (self.manzil_xy[0] - x0) * (W / cw)
        fy = (self.manzil_xy[1] - y0) * (H / ch)
        rx = (self.river_xy[0] - x0) * (W / cw)
        ry = (self.river_xy[1] - y0) * (H / ch)
        for k in range(2):
            s = (tl * 1.5 + k * 0.5) % 1.0
            rr = art.ring_sprite(lerp(24, 195, s), C_ROSE, (1.0 - s) * 0.9, 6)
            blit(fr, rr, fx - rr.width // 2, fy - rr.height // 2)
        ps = ease_back((tl - 0.15) / 0.48, 1.3)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.86)
            blit(fr, pin_s, fx - pin_s.width // 2, fy - pin_s.height + 8)
            blit(fr, _f(self.pal_lbl, clamp(ps * 1.4)),
                 clamp(fx - self.pal_lbl.width // 2, 30, W - self.pal_lbl.width - 30), fy - pin_s.height - 76)
        qr = ease_out((tl - 0.50) / 0.45)
        if qr > 0.05:
            blit(fr, _f(self.river_lbl, qr),
                 clamp(rx - self.river_lbl.width // 2 - 40, 28, W - self.river_lbl.width - 28), ry + 50)
        blit(fr, self.compass, W - self.compass.width - 34, 395)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 2.85:
            out = self._map_beat(tl)
        elif tl < 3.55:
            b_fr = kb_frame(self.boats, clamp((tl - 2.85) / 3.2), z0=1.04, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.52, ay1=0.48)
            out = Image.blend(self._map_beat(tl), b_fr, ease_io((tl - 2.85) / 0.70))
        elif tl < 5.30:
            fr = kb_frame(self.boats, clamp((tl - 2.85) / 3.2), z0=1.04, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.52, ay1=0.48).convert('RGBA')
            fr.alpha_composite(self.scrim)
            q1 = ease_out((tl - 3.30) / 0.55)
            if q1 > 0.02:
                blit(fr, _f(self.loc_card, clamp(q1 * 1.4)),
                     W // 2 - self.loc_card.width // 2, int(1275 - self.loc_card.height // 2 + (1 - q1) * 40))
            out = fr.convert('RGB')
        elif tl < 6.05:
            b_fr = kb_frame(self.boats, clamp((tl - 2.85) / 3.2), z0=1.04, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.52, ay1=0.48)
            p_fr = kb_frame(self.palace, clamp((tl - 5.30) / 4.6), z0=1.04, z1=1.16, ax0=0.42, ax1=0.52, ay0=0.48, ay1=0.45)
            fr = Image.blend(b_fr, p_fr, ease_io((tl - 5.30) / 0.75)).convert('RGBA')
            fr.alpha_composite(self.scrim)
            blit(fr, self.loc_card, W // 2 - self.loc_card.width // 2, 1275 - self.loc_card.height // 2)
            out = fr.convert('RGB')
        else:
            fr = kb_frame(self.palace, clamp((tl - 5.30) / 4.6), z0=1.04, z1=1.16, ax0=0.42, ax1=0.52, ay0=0.48, ay1=0.45).convert('RGBA')
            fr.alpha_composite(self.scrim)
            blit(fr, self.loc_card, W // 2 - self.loc_card.width // 2, 1275 - self.loc_card.height // 2)
            q2 = ease_back((tl - 6.15) / 0.60, 1.25)
            if q2 > 0.02:
                sp = _sc(self.river_pill, q2)
                blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
            out = fr.convert('RGB')

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.60) — LAND HISTORY: SHEIKH ENAYETULLAH -> FRENCH -> 1830 KHWAJA ALIMULLAH
# =====================================================================
class S3_LandHistory1830(AhsanScene):
    text = '১৮৩০ সালে কেনা'

    def __init__(self):
        super().__init__()
        self.garden_house = load_photo_base('mughal_dhaka.jpg', min_w=1320, min_h=2340,
                                            bright=1.04, contrast=1.07, color=0.95,
                                            warm_tint=(246, 212, 162), tint_amt=0.14)
        self.palace_lawn = load_photo_base('ahsan_saad_1.jpg', min_w=1320, min_h=2340,
                                           bright=1.08, contrast=1.08, color=1.04,
                                           warm_tint=(248, 224, 184), tint_amt=0.10)
        self.scrim = get_scrim()
        self.era_pill = make_doc_pill('জমির ইতিহাস • বাগানবাড়ি থেকে প্রাসাদ', C_SEPIA, GOLD, pw=720, ph=72, font_sz=32)
        self.card1 = make_doc_card(
            'শেখ এনায়েতউল্লাহর বাগানবাড়ি',
            'পরে ফরাসি বণিকরা কিনে বানাল বাণিজ্যকুঠি',
            accent=C_SEPIA, w=910, h=148, icon_fn=ic_palace
        )
        self.card2 = make_doc_card(
            '১৮৩০ সালে কিনলেন খাজা আলিমুল্লাহ',
            'সেই ঐতিহাসিক জমিতেই পরে গড়ে উঠল আহসান মঞ্জিল',
            accent=C_DEEP, w=910, h=148, icon_fn=ic_crown
        )

    def render(self, tl):
        t1 = clamp(tl / 5.4)
        t2 = clamp((tl - 4.7) / 5.2)
        f1 = kb_frame(self.garden_house, t1, z0=1.02, z1=1.14, ax0=0.48, ax1=0.52, ay0=0.52, ay1=0.45)
        f2 = kb_frame(self.palace_lawn, t2, z0=1.05, z1=1.18, ax0=0.42, ax1=0.48, ay0=0.50, ay1=0.44)
        if tl < 4.75:
            base = f1
        elif tl < 5.55:
            base = Image.blend(f1, f2, ease_io((tl - 4.75) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        qp = ease_back((tl - 0.45) / 0.55, 1.2)
        if qp > 0.02:
            sp = _sc(self.era_pill, qp)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 432 - sp.height // 2)

        q1 = ease_out((tl - 1.15) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1210 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_out((tl - 4.85) / 0.65)
        if q2 > 0.02:
            blit(fr, _f(self.card2, clamp(q2 * 1.4)),
                 W // 2 - self.card2.width // 2, int(1410 - self.card2.height // 2 + (1 - q2) * 44))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.60) — BUILT 1859–1872: NAWAB ABDUL GHANI & NAWAB AHSANULLAH
# =====================================================================
class S4_Built1859To1872(AhsanScene):
    text = '১৮৫৯–১৮৭২ সালে তৈরি'

    def __init__(self):
        super().__init__()
        self.bg = make_blurred_bg('ahsan_manzil.jpg', bright=0.52, color=0.88,
                                  tint_col=(240, 214, 180), tint_amt=0.14, blur=18)
        self.rays = rays_sprite(1200, 14, 38, (255, 232, 184), 4.2, 14)
        # REAL 1880 historic portrait of Nawab Khwaja Abdul Ghani & Nawab Ahsanullah — uncropped museum frame!
        self.portrait = make_archival_frame(
            'nawab_ghani_ahsanullah.jpg',
            'নবাব খাজা আব্দুল গনি ও পুত্র নবাব আহসানুল্লাহ (১৮৮০)',
            max_w=860, max_h=640, sepia=True, dark_mat=False, bright=1.06, contrast=1.12
        )
        self.card1 = make_doc_card(
            'খাজা আব্দুল গনির স্বপ্নের প্রাসাদ',
            '১৮৫৯ সালে নির্মাণ শুরু — ১৮৭২ সালে সমাপ্তি',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_crown
        )
        self.name_pill = make_doc_pill('ছেলে খাজা আহসানুল্লাহর নামে: আহসান মঞ্জিল', C_ROSE, GOLD, pw=840, ph=80, font_sz=33)

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        blit(fr, fade(self.rays, 0.55), W // 2 - 600, 360 - 600)

        # Archival 1880 museum portrait gently breathing
        qp = ease_back((tl - 0.35) / 0.65, 1.15)
        if qp > 0.02:
            breath = lerp(0.985, 1.025, self.tn(tl))
            sp = _sc(self.portrait, qp * breath)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 760 - sp.height // 2)

        q1 = ease_out((tl - 1.25) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1255 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.10) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.name_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.60) — EAST RANGMAHAL & WEST ANDARMAHAL, 125M TWO-STOREY PALACE
# =====================================================================
class S5_RangmahalAndarmahal(AhsanScene):
    text = 'রংমহল | আন্দরমহল'
    plate_grad = ((204, 42, 88), (138, 18, 54))

    def __init__(self):
        super().__init__()
        self.palace = load_photo_base('ahsan_manzil.jpg', min_w=1440, min_h=2560,
                                      bright=1.05, contrast=1.07, color=1.10, sharpen=True, sky_pad_frac=0.24)
        self.scrim = make_scrim(430, 126, 600, 146)
        self.compass = make_bangla_compass(106)
        self.west_tag = make_doc_pill('পশ্চিমে: আন্দরমহল', C_TEAL, GOLD, pw=420, ph=74, font_sz=32)
        self.east_tag = make_doc_pill('পূর্বে: রংমহল (গম্বুজ)', C_ROSE, GOLD, pw=430, ph=74, font_sz=32)
        self.dim_card = make_doc_card(
            'দোতলা প্রাসাদ • ১ মিটার উঁচু ভিত',
            'লম্বায় ১২৫ মিটার — টানা খিলানযুক্ত প্রশস্ত বারান্দা',
            accent=C_ROSE, w=910, h=148, icon_fn=ic_palace
        )
        self.span_pill = make_doc_pill('পশ্চিম — ১২৫ মিটার বিশাল প্রাসাদ — পূর্ব', C_DEEP, GOLD, pw=840, ph=76, font_sz=32)

    def render(self, tl):
        tn = self.tn(tl)
        # Wide sweeping pan across the long pink palace wings!
        fr = kb_frame(self.palace, tn, z0=1.02, z1=1.14, ax0=0.22, ax1=0.72, ay0=0.48, ay1=0.46).convert('RGBA')
        fr.alpha_composite(self.scrim)
        blit(fr, self.compass, W - self.compass.width - 34, 390)

        # Animated golden architectural measurement bar across middle-lower canvas
        qa = ease_out((tl - 0.85) / 0.70)
        if qa > 0.02:
            ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            d = ImageDraw.Draw(ov)
            xl = int(lerp(W / 2, 76, qa))
            xr = int(lerp(W / 2, W - 76, qa))
            d.line([(xl, 1110), (xr, 1110)], fill=(255, 224, 108, 240), width=7)
            d.line([(xl, 1090), (xl, 1130)], fill=(255, 224, 108, 240), width=6)
            d.line([(xr, 1090), (xr, 1130)], fill=(255, 224, 108, 240), width=6)
            d.line([(W // 2, 1095), (W // 2, 1125)], fill=(255, 255, 255, 230), width=4)
            fr.alpha_composite(ov)

        # Synchronized wing tags: East Rangmahal (t ~ 1.6s), West Andarmahal (t ~ 3.2s)
        qe = ease_back((tl - 1.55) / 0.60, 1.25)
        if qe > 0.02:
            sp = _sc(self.east_tag, qe)
            blit(fr, _f(sp, clamp(qe * 1.4)), W - sp.width - 28, 1042 - sp.height // 2)

        qw = ease_back((tl - 3.05) / 0.60, 1.25)
        if qw > 0.02:
            sp = _sc(self.west_tag, qw)
            blit(fr, _f(sp, clamp(qw * 1.4)), 28, 1042 - sp.height // 2)

        qd = ease_out((tl - 4.40) / 0.65)
        if qd > 0.02:
            blit(fr, _f(self.dim_card, clamp(qd * 1.4)),
                 W // 2 - self.dim_card.width // 2, int(1275 - self.dim_card.height // 2 + (1 - qd) * 44))

        qs = ease_back((tl - 5.90) / 0.60, 1.2)
        if qs > 0.02:
            sp = _sc(self.span_pill, qs)
            blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.60) — LOTUS-BUD DOME + ANIMATED SQUARE -> OCTAGON -> 27M+ DOME
# =====================================================================
def render_dome_blueprint(stage_p, w=326, h=390):
    """Animated architectural geometry widget:
    stage_p in 0..1: square room (0..0.35) -> octagon drum (0.35..0.68) -> lotus-bud dome 27m+ (0.68..1.0)."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 22, [(0, (254, 252, 246, 244)), (1, (240, 244, 246, 242))])
    c.rrect(4, 4, w - 4, h - 4, 22, None, outline=GOLD, width=3.2)

    cx = w / 2
    # Step 1: Square base room (always draws cleanly at bottom)
    p1 = clamp(stage_p / 0.30)
    if p1 > 0.02:
        sw = 152 * ease_out(p1)
        sh = 70 * ease_out(p1)
        c.rrect(cx - sw / 2, 286 - sh, cx + sw / 2, 286, 6, (252, 194, 212, 235),
                outline=(180, 42, 82, 245), width=2.8)
        # Small arch doors on square room
        c.rrect(cx - 14, 246, cx + 14, 286, 10, (148, 32, 68, 225))

    # Step 2: Octagonal drum rising above the square room!
    p2 = clamp((stage_p - 0.30) / 0.32)
    if p2 > 0.02:
        dh = 74 * ease_out(p2)
        dw = 114
        # Octagonal prism elevation (3 visible faceted panels)
        y_bot = 216
        y_top = y_bot - dh
        c.rrect(cx - dw / 2, y_top, cx + dw / 2, y_bot, 4, (248, 152, 184, 245),
                outline=(168, 34, 74, 245), width=2.6)
        c.line([(cx - 26, y_top), (cx - 26, y_bot)], (168, 34, 74, 215), 2.2)
        c.line([(cx + 26, y_top), (cx + 26, y_bot)], (168, 34, 74, 215), 2.2)
        # Tiny top-down octagon badge on left corner
        ox, oy, orad = 56, 98, 26 * ease_out(p2)
        oct_pts = [(ox + orad * math.cos(math.radians(a + 22.5)),
                    oy + orad * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
        c.poly(oct_pts, (220, 62, 108, 220))

    # Step 3: Iconic Lotus-Bud Dome & spire rising to 27m+!
    p3 = clamp((stage_p - 0.62) / 0.34)
    if p3 > 0.02:
        ep = ease_out(p3)
        dome_h = 86 * ep
        y_base = 142
        # Pointed lotus-bud silhouette polygon
        pts = []
        n_seg = 24
        for i in range(n_seg + 1):
            t = i / n_seg
            ang = t * math.pi
            # Lotus-bud profile (wider base, graceful pointed crown)
            xr = 54 * math.sin(ang) * (1.0 - 0.22 * (1.0 - math.sin(ang)))
            yr = y_base - dome_h * (math.sin(ang * 0.5) if t <= 0.5 else math.sin((1 - t) * math.pi * 0.5))
            # Cleaner explicit left-to-right curve:
            pts.append((cx - 54 * math.cos(ang), y_base - dome_h * (math.sin(ang) ** 0.78)))
        # Add pointed lotus tip at center top
        tip_y = y_base - dome_h - 14 * ep
        poly_pts = [(cx - 54, y_base)] + [
            (cx - 54 * math.cos(a), y_base - dome_h * (math.sin(a) ** 0.72))
            for a in np.linspace(0.05, math.pi / 2 - 0.08, 12)
        ] + [(cx, tip_y)] + [
            (cx - 54 * math.cos(a), y_base - dome_h * (math.sin(a) ** 0.72))
            for a in np.linspace(math.pi / 2 + 0.08, math.pi - 0.05, 12)
        ] + [(cx + 54, y_base)]
        c.poly(poly_pts, (242, 118, 158, 250))
        c.line(poly_pts, (158, 26, 68, 250), 2.6, cap=False)
        # Spire finial
        c.line([(cx, tip_y), (cx, tip_y - 18 * ep)], (158, 26, 68, 255), 3.0)
        # Vertical 27m+ height guide on right side
        c.line([(w - 48, 286), (w - 48, tip_y)], (16, 122, 86, 235), 3.0)
        c.line([(w - 58, 286), (w - 38, 286)], (16, 122, 86, 235), 3.0)
        c.line([(w - 58, tip_y), (w - 38, tip_y)], (16, 122, 86, 235), 3.0)

    im = c.out()
    hdr = text_sprite('গম্বুজের স্থাপত্য নকশা', 23, (14, 62, 46), shadow=None)
    im.alpha_composite(hdr, (int((w - hdr.width) / 2), 14))

    if stage_p < 0.34:
        lbl_txt = '১. চারকোনা মূল ঘর'
    elif stage_p < 0.66:
        lbl_txt = '২. অষ্টভুজ ড্রাম'
    else:
        lbl_txt = '৩. পদ্মকলি গম্বুজ (২৭+ মি.)'
    ftr = text_sprite(lbl_txt, 22, C_ROSE, shadow=None)
    im.alpha_composite(ftr, (int((w - ftr.width) / 2), h - 42))
    return with_shadow(im, blur=16, off=(0, 8), alpha=0.36, pad=16)


class S6_LotusBudDome(AhsanScene):
    text = 'পদ্মকলি গম্বুজ'
    plate_grad = ((212, 44, 92), (144, 18, 56))

    def __init__(self):
        super().__init__()
        # Sharp high-res real Ahsan Manzil with natural sky headroom so entire lotus-bud dome gleams below top plate!
        self.palace = load_photo_base('ahsan_manzil.jpg', min_w=1600, min_h=2840,
                                      bright=1.05, contrast=1.08, color=1.12, sharpen=True, sky_pad_frac=0.28)
        self.scrim = get_scrim()
        self.card = make_doc_card(
            'চারকোনা ঘর • অষ্টভুজ • পদ্মকলি গম্বুজ',
            'উচ্চতা ২৭ মিটারের বেশি — প্রাসাদের সবচেয়ে চেনা চিহ্ন',
            accent=C_ROSE, w=910, h=148, icon_fn=ic_palace
        )
        self.height_pill = make_doc_pill('উচ্চতা: ২৭ মিটারের বেশি • আইকনিক গম্বুজ', C_DEEP, GOLD, pw=780, ph=78, font_sz=33)
        # Pre-render 24 smooth steps of the architectural dome animation for instant frame rendering!
        self.bp_steps = [render_dome_blueprint(i / 23.0) for i in range(24)]

    def render(self, tl):
        tn = self.tn(tl)
        # Frame tightly on the pink lotus-bud dome gleaming cleanly right below top plate!
        fr = kb_frame(self.palace, tn, z0=1.15, z1=1.28, ax0=0.45, ax1=0.48, ay0=0.04, ay1=0.10).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Animated geometric blueprint (Square -> Octagon -> Lotus-Bud Dome) cleanly on right side below dome peak!
        qb = ease_back((tl - 1.15) / 0.65, 1.2)
        if qb > 0.02:
            stage = clamp((tl - 1.50) / 5.2)
            idx = int(round(stage * (len(self.bp_steps) - 1)))
            sp = _sc(self.bp_steps[idx], qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), W - sp.width - 18, 690)

        q1 = ease_out((tl - 1.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1275 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.30) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.height_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 7 (1:00–1:09.60) — GRAND INTERIORS, DINING HALL & 3-COLOR CERAMIC TILES
# =====================================================================
def make_tile_swatch_strip(w=620, h=74):
    """Visual ceramic tile bar showcasing the famous white, green & yellow floor tiles of Ahsan Manzil."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 20, [(0, (254, 252, 246, 244)), (1, (238, 244, 240, 242))])
    c.rrect(4, 4, w - 4, h - 4, 20, None, outline=GOLD, width=3.0)
    # 3 crisp tile color diamonds/squares
    swatches = [((248, 248, 242, 255), 'সাদা'), ((22, 158, 98, 255), 'সবুজ'), ((244, 198, 44, 255), 'হলুদ')]
    x_positions = [56, 242, 428]
    for (col, _), xp in zip(swatches, x_positions):
        c.rrect(xp, 17, xp + 40, h - 17, 8, col, outline=(52, 68, 62, 220), width=2.4)
    im = c.out()
    for (_, name), xp in zip(swatches, x_positions):
        ts = text_sprite(name, 30, (18, 52, 42), shadow=None)
        im.alpha_composite(ts, (xp + 54, int((h - ts.height) / 2) - 1))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.34, pad=16)


class S7_PalaceInteriors(AhsanScene):
    text = 'নবাবদের অন্দরমহল'

    def __init__(self):
        super().__init__()
        # REAL Dining Hall inside Ahsan Manzil (brightened cleanly so chandelier, table & room shine warmly!)
        self.dining = load_photo_base('dining_hall.jpg', min_w=1380, min_h=2450,
                                      bright=1.24, contrast=1.08, color=1.10, sharpen=True)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            'ড্রয়িং রুম • লাইব্রেরি • কার্ড রুম',
            'অতিথিদের ঘর, রাজকীয় দরবার হল ও বিশাল খাবার ঘর',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_crown
        )
        self.card2 = make_doc_card(
            'সাদা, সবুজ ও হলুদ সিরামিক টালি',
            'দরবার ও খাবার ঘরের মেঝেতে রঙিন টালির কারুকাজ',
            accent=C_GREEN, w=910, h=148, icon_fn=ic_tiles
        )
        self.tile_bar = make_tile_swatch_strip(620, 74)
        self.music_pill = make_doc_pill('আরও আছে: রাজকীয় বলরুম ও মিউজিক রুম', C_ROSE, GOLD, pw=780, ph=78, font_sz=33)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.dining, tn, z0=1.03, z1=1.16, ax0=0.38, ax1=0.62, ay0=0.52, ay1=0.46).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Tile color swatch bar cleanly below top plate when Aria talks about the 3-color floor tiles!
        qt = ease_back((tl - 3.60) / 0.60, 1.25)
        if qt > 0.02:
            sp = _sc(self.tile_bar, qt)
            blit(fr, _f(sp, clamp(qt * 1.4)), W // 2 - sp.width // 2, 434 - sp.height // 2)

        # Beat 1 card transitions neatly into Beat 2 ceramic tiles card + ballroom/music pill!
        if tl < 4.40:
            q1 = ease_out((tl - 0.55) / 0.60) * (1.0 - clamp((tl - 3.80) / 0.55))
            if q1 > 0.02:
                blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                     W // 2 - self.card1.width // 2, int(1340 - self.card1.height // 2 + (1 - clamp(q1)) * 34))

        if tl > 3.95:
            q2 = ease_out((tl - 4.05) / 0.60)
            if q2 > 0.02:
                blit(fr, _f(self.card2, clamp(q2 * 1.4)),
                     W // 2 - self.card2.width // 2, int(1265 - self.card2.height // 2 + (1 - q2) * 42))

            qm = ease_back((tl - 6.60) / 0.60, 1.25)
            if qm > 0.02:
                sp = _sc(self.music_pill, qm)
                blit(fr, _f(sp, clamp(qm * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 8 (1:10–1:19.60) — APRIL 7, 1888 TORNADO (REAL 1888 PHOTO) -> REBUILT WITH RANIGANJ BRICKS
# =====================================================================
class S8_Tornado1888(AhsanScene):
    text = '১৮৮৮ টর্নেডো'
    plate_grad = ((54, 64, 88), (26, 32, 48))

    def __init__(self):
        super().__init__()
        self.storm_bg = make_blurred_bg('ahsan_1888.jpg', bright=0.38, color=0.30,
                                        tint_col=(28, 38, 56), tint_amt=0.45, blur=20)
        # AUTHENTIC 1888 Johnston & Hoffmann historical photo of tornado-damaged Ahsan Manzil!
        self.ruin_frame = make_archival_frame(
            'ahsan_1888.jpg',
            '৭ এপ্রিল ১৮৮৮ • টর্নেডোয় বিধ্বস্ত আহসান মঞ্জিল (আসল ছবি)',
            max_w=950, max_h=600, sepia=True, dark_mat=True, bright=1.06, contrast=1.14
        )
        # Restored bright pink palace for the hopeful rebuilding beat
        self.restored = load_photo_base('ahsan_manzil.jpg', min_w=1400, min_h=2480,
                                        bright=1.06, contrast=1.08, color=1.12,
                                        warm_tint=(255, 224, 186), tint_amt=0.06, sharpen=True, sky_pad_frac=0.24)
        self.scrim = get_scrim()
        self.storm_card = make_doc_card(
            '৭ এপ্রিল ১৮৮৮ • ভয়াবহ টর্নেডো',
            'আন্দরমহল প্রায় ধ্বংস — ভেঙে পড়ল প্রাসাদের দেয়াল',
            accent=C_CRIMSON, w=910, h=148, icon_fn=ic_storm, dark=True
        )
        self.rebuild_card = make_doc_card(
            'রানীগঞ্জের ইটে নতুন করে নির্মাণ',
            'নবাব আহসানুল্লাহ আবার গড়ে তুললেন রাজকীয় প্রাসাদ',
            accent=C_TERRA, w=910, h=148, icon_fn=ic_palace
        )
        self.hope_pill = make_doc_pill('ধ্বংসস্তূপ থেকে আবার প্রাণ ফিরে পেল প্রাসাদ', C_DEEP, GOLD, pw=830, ph=78, font_sz=32)

        rnd = random.Random(1888)
        self.rain = [(rnd.uniform(0, W), rnd.uniform(0, H), rnd.uniform(48, 92), rnd.uniform(750, 1250)) for _ in range(36)]

    def _storm_beat(self, tl):
        fr = self.storm_bg.copy().convert('RGBA')
        # Subtle atmospheric angled wind/rain streaks
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        d = ImageDraw.Draw(ov)
        for (rx, ry, rl, spd) in self.rain:
            x = (rx - tl * spd * 0.42) % W
            y = (ry + tl * spd) % H
            d.line([(x, y), (x - rl * 0.36, y + rl)], fill=(190, 212, 238, 62), width=2)
        fr.alpha_composite(ov)

        qp = ease_back((tl - 0.25) / 0.60, 1.15)
        if qp > 0.02:
            breath = lerp(0.985, 1.03, clamp(tl / 5.2))
            sp = _sc(self.ruin_frame, qp * breath)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 765 - sp.height // 2)

        q1 = ease_out((tl - 0.90) / 0.60)
        if q1 > 0.02:
            blit(fr, _f(self.storm_card, clamp(q1 * 1.4)),
                 W // 2 - self.storm_card.width // 2, int(1295 - self.storm_card.height // 2 + (1 - q1) * 42))
        return fr.convert('RGB')

    def _hope_beat(self, tl):
        t2 = clamp((tl - 4.9) / 4.9)
        fr = kb_frame(self.restored, t2, z0=1.08, z1=1.18, ax0=0.44, ax1=0.52, ay0=0.48, ay1=0.44).convert('RGBA')
        fr.alpha_composite(self.scrim)
        q2 = ease_out((tl - 5.30) / 0.65)
        if q2 > 0.02:
            blit(fr, _f(self.rebuild_card, clamp(q2 * 1.4)),
                 W // 2 - self.rebuild_card.width // 2, int(1265 - self.rebuild_card.height // 2 + (1 - q2) * 44))
        q3 = ease_back((tl - 6.60) / 0.60, 1.25)
        if q3 > 0.02:
            sp = _sc(self.hope_pill, q3)
            blit(fr, _f(sp, clamp(q3 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 4.95:
            out = self._storm_beat(tl)
        elif tl < 5.75:
            out = Image.blend(self._storm_beat(tl), self._hope_beat(tl), ease_io((tl - 4.95) / 0.80))
        else:
            out = self._hope_beat(tl)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 9 (1:20–1:29.60) — JUNE 12, 1897 EARTHQUAKE -> STANDING FIRM AT SUNSET
# =====================================================================
class S9_Earthquake1897(AhsanScene):
    text = '১৮৯৭ ভূমিকম্প'
    plate_grad = ((156, 62, 42), (96, 32, 22))

    def __init__(self):
        super().__init__()
        self.quake_bg = load_photo_base('ahsan_manzil.jpg', min_w=1440, min_h=2560,
                                        bright=0.86, contrast=1.12, color=0.68,
                                        warm_tint=(92, 82, 78), tint_amt=0.18, sky_pad_frac=0.26)
        self.sunset_bg = load_photo_base('ahsan_manzil.jpg', min_w=1440, min_h=2560,
                                         bright=1.05, contrast=1.08, color=1.16,
                                         warm_tint=(255, 178, 96), tint_amt=0.16, sharpen=True, sky_pad_frac=0.26)
        self.rays = rays_sprite(1200, 16, 46, (255, 220, 146), 3.8, 12)
        self.scrim = get_scrim()
        self.date_pill = make_doc_pill('১২ জুন ১৮৯৭ • প্রবল ভূমিকম্পের আঘাত', C_TERRA, GOLD, pw=720, ph=74, font_sz=32)
        self.card1 = make_doc_card(
            'আবার ক্ষতিগ্রস্ত হলো আহসান মঞ্জিল',
            'নবাব আহসানুল্লাহ পুনরায় মেরামত করে বাঁচালেন প্রাসাদ',
            accent=C_TERRA, w=910, h=148, icon_fn=ic_palace
        )
        self.firm_pill = make_doc_pill('তবু নবাবদের প্রাসাদ হার মানেনি — গম্বুজ আজও অটুট', C_DEEP, GOLD, pw=880, ph=80, font_sz=31)

    def render(self, tl):
        tn = self.tn(tl)
        # Brief subtle seismic tremor in first 2.6 seconds, then steady triumphant sunset reveal!
        if tl < 2.9:
            decay = math.exp(-max(0.0, tl) * 1.15)
            dx = 0.012 * decay * math.sin(tl * 44.0)
            dy = 0.008 * decay * math.cos(tl * 37.0)
            f_q = kb_frame(self.quake_bg, tn, z0=1.08, z1=1.16, ax0=0.48 + dx, ax1=0.48 + dx, ay0=0.38 + dy, ay1=0.38 + dy)
        else:
            f_q = kb_frame(self.quake_bg, tn, z0=1.08, z1=1.16, ax0=0.48, ax1=0.48, ay0=0.38, ay1=0.38)

        f_s = kb_frame(self.sunset_bg, tn, z0=1.06, z1=1.18, ax0=0.46, ax1=0.50, ay0=0.34, ay1=0.28)
        if tl < 3.40:
            base = f_q
        elif tl < 4.40:
            base = Image.blend(f_q, f_s, ease_io((tl - 3.40) / 1.0))
        else:
            base = f_s

        fr = base.convert('RGBA')
        if tl < 3.40:
            # Subtle seismic epicenter shock rings during quake beat
            for k in range(2):
                s = (tl * 1.5 + k * 0.5) % 1.0
                rr = art.ring_sprite(lerp(40, 320, s), (236, 98, 66), (1.0 - s) * 0.72 * (1.0 - clamp((tl - 2.4) / 1.0)), 6)
                blit(fr, rr, W // 2 - rr.width // 2, 780 - rr.height // 2)
        if tl > 3.60:
            ra = clamp((tl - 3.60) / 1.0)
            blit(fr, fade(self.rays, 0.65 * ra), W // 2 - 600, 480 - 600)

        fr.alpha_composite(self.scrim)

        qp = ease_back((tl - 0.45) / 0.55, 1.2)
        if qp > 0.02:
            sp = _sc(self.date_pill, qp)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 432 - sp.height // 2)

        q1 = ease_out((tl - 2.35) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1265 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.65) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.firm_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 10 (1:30–1:39.60) — DEC 30, 1906 ALL-INDIA MUSLIM LEAGUE & NAWAB SALIMULLAH
# =====================================================================
class S10_MuslimLeague1906(AhsanScene):
    text = '১৯০৬ মুসলিম লীগ'

    def __init__(self):
        super().__init__()
        self.bg = make_blurred_bg('dining_hall.jpg', bright=0.62, color=0.85,
                                  tint_col=(244, 212, 166), tint_amt=0.18, blur=18)
        self.rays = rays_sprite(1200, 14, 36, (255, 232, 180), 4.2, 14)
        # AUTHENTIC 1906 Dhaka historical photograph of All-India Muslim League founders with Nawab Salimullah!
        self.historic_1906 = make_archival_frame(
            'aiml_dhaka_1906.jpg',
            '৩০ ডিসেম্বর ১৯০৬ • ঢাকায় ঐতিহাসিক সম্মেলন ও নবাব সলিমুল্লাহ',
            max_w=950, max_h=580, sepia=True, dark_mat=False, bright=1.08, contrast=1.14
        )
        self.card1 = make_doc_card(
            'নিখিল ভারত মুসলিম লীগের জন্ম',
            '৩০ ডিসেম্বর ১৯০৬ — আহসান মঞ্জিলের দরবার হলে ঐতিহাসিক সভা',
            accent=C_DEEP, w=910, h=148, icon_fn=ic_crown
        )
        self.salim_pill = make_doc_pill('নবাব স্যার সলিমুল্লাহর পৃষ্ঠপোষকতায় ইতিহাস রচনা', C_SEPIA, GOLD, pw=860, ph=80, font_sz=31)

    def render(self, tl):
        fr = self.bg.copy().convert('RGBA')
        blit(fr, fade(self.rays, 0.52), W // 2 - 600, 360 - 600)

        qp = ease_back((tl - 0.35) / 0.65, 1.15)
        if qp > 0.02:
            breath = lerp(0.985, 1.028, self.tn(tl))
            sp = _sc(self.historic_1906, qp * breath)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 760 - sp.height // 2)

        q1 = ease_out((tl - 1.25) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1255 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 4.80) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.salim_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 11 (1:40–1:49.60) — 1985 ACQUISITION, SEPT 20, 1992 MUSEUM & EXHIBITS
# =====================================================================
class S11_MuseumSince1992(AhsanScene):
    text = '১৯৯২ সাল থেকে জাদুঘর'

    def __init__(self):
        super().__init__()
        # Beat 1: Real bright daylight garden of Ahsan Manzil with visitors walking & Buriganga palms!
        self.visitors = load_photo_base('ahsan_museum_2.jpg', min_w=1320, min_h=2340,
                                        bright=1.06, contrast=1.07, color=1.10, sharpen=True)
        # Beat 2: Real Mughal-era royal steel armor inside Ahsan Manzil Museum!
        self.armor = load_photo_base('interior_01.jpg', min_w=1320, min_h=2340,
                                     bright=1.08, contrast=1.08, color=1.08, sharpen=True)
        # Crisp glass-case artifacts inset (top 68% crop excludes lower-right museum placard 100%!)
        self.artifact_inset = make_archival_frame(
            'museum_artifacts.jpg',
            'নবাব আমলের ঐতিহাসিক নিদর্শন',
            max_w=460, max_h=340, sepia=False, dark_mat=False,
            bright=1.08, contrast=1.08, crop_box=(40, 20, 1220, 640)
        )
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            '১৯৮৫ সালে সরকারি অধিগ্রহণ ও সংস্কার',
            '২০ সেপ্টেম্বর ১৯৯২ — দর্শনার্থীদের জন্য জাদুঘর উদ্বোধন',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_museum
        )
        self.nat_pill = make_doc_pill('বর্তমানে বাংলাদেশ জাতীয় জাদুঘরের অধীনে', C_DEEP, GOLD, pw=820, ph=80, font_sz=33)

    def render(self, tl):
        t1 = clamp(tl / 5.0)
        t2 = clamp((tl - 4.2) / 5.6)
        f1 = kb_frame(self.visitors, t1, z0=1.02, z1=1.14, ax0=0.48, ax1=0.52, ay0=0.55, ay1=0.45)
        f2 = kb_frame(self.armor, t2, z0=1.02, z1=1.14, ax0=0.50, ax1=0.50, ay0=0.46, ay1=0.40)
        if tl < 4.25:
            base = f1
        elif tl < 5.05:
            base = Image.blend(f1, f2, ease_io((tl - 4.25) / 0.80))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Museum glass-case artifacts inset floating neatly on upper-right during Beat 2!
        if tl > 4.65:
            qa = ease_back((tl - 4.80) / 0.65, 1.2)
            if qa > 0.02:
                sp = _sc(self.artifact_inset, qa)
                blit(fr, _f(sp, clamp(qa * 1.4)), W - sp.width - 20, 395)

        q1 = ease_out((tl - 0.85) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1265 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.95) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.nat_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 12 (1:50–1:59.60) — SUNSET PINK PALACE GLOWING + ANIMATED BANGLA COMMENT BOX CTA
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


class S12_SunsetCommentCTA(AhsanScene):
    text = 'কমেন্টে লিখুন, কোন জেলা জানতে চান?'
    plate_grad = ((212, 42, 90), (144, 18, 54))

    def __init__(self):
        super().__init__()
        # Real Ahsan Manzil warmly sunset-graded with natural sky headroom so dome gleams clear below plate!
        self.palace = load_photo_base('ahsan_manzil.jpg', min_w=1420, min_h=2520,
                                      bright=1.04, contrast=1.08, color=1.18,
                                      warm_tint=(255, 174, 112), tint_amt=0.18, sharpen=True, sky_pad_frac=0.24)
        self.sunset_glow = glow(W, 960, W / 2, 420, 490, (255, 196, 118), 0.34, 1.4)
        self.rays = rays_sprite(1240, 16, 48, (255, 224, 152), 3.6, 12)
        self.scrim = make_scrim(430, 128, 600, 144)
        self.cta_pill = make_doc_pill('আজই কমেন্ট করুন! আপনার জেলার বিখ্যাত স্থান জানান', C_DEEP, GOLD, pw=880, ph=84, font_sz=31)
        self.glint = [soft_dot(r, (255, 232, 160), 0.72) for r in (7, 11, 16)]
        rnd = random.Random(1872)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(180, 440), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

        self.typing_steps = [
            '',
            'আমার',
            'আমার জেলা:',
            'আমার জেলা: চ',
            'আমার জেলা: চট্টগ্রাম',
            'আমার জেলা: চট্টগ্রাম / ',
            'আমার জেলা: চট্টগ্রাম / সিলেট',
            'আমার জেলা: চট্টগ্রাম / সিলেট / ',
            'আমার জেলা: চট্টগ্রাম / সিলেট / বরিশাল...',
        ]
        self.comment_frames_on = [render_comment_widget(s, True) for s in self.typing_steps]
        self.comment_frames_off = [render_comment_widget(s, False) for s in self.typing_steps]

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.palace, tn, z0=1.15, z1=1.02, ax0=0.45, ax1=0.50, ay0=0.44, ay1=0.50).convert('RGBA')
        blit(fr, self.sunset_glow, 0, 170)
        blit(fr, fade(self.rays, 0.72), W // 2 - 620, 560 - 620)
        fr.alpha_composite(self.scrim)

        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.25
            x = 540 + r * math.cos(a)
            y = 840 + 0.55 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.5 + tw) > 0.30:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        qw = ease_out((tl - 1.45) / 0.70)
        if qw > 0.02:
            n_steps = len(self.typing_steps)
            step_idx = int(clamp((tl - 2.25) / 5.2) * (n_steps - 1))
            cursor_on = (int(tl * 2.4) % 2) == 0
            box = self.comment_frames_on[step_idx] if cursor_on else self.comment_frames_off[step_idx]
            blit(fr, _f(box, clamp(qw * 1.4)),
                 W // 2 - box.width // 2, int(1245 - box.height // 2 + (1 - qw) * 48))

        qc = ease_back((tl - 3.20) / 0.65, 1.32)
        if qc > 0.02:
            pulse = 1.0 + 0.024 * math.sin(tl * 3.2) if qc > 0.95 else qc
            sp = _sc(self.cta_pill, pulse)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_EarthZoomPinkPalace,
    S2_BurigangaKumartoli,
    S3_LandHistory1830,
    S4_Built1859To1872,
    S5_RangmahalAndarmahal,
    S6_LotusBudDome,
    S7_PalaceInteriors,
    S8_Tornado1888,
    S9_Earthquake1897,
    S10_MuslimLeague1906,
    S11_MuseumSince1992,
    S12_SunsetCommentCTA,
]
