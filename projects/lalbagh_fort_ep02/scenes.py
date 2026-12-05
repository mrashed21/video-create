"""বাংলাদেশের ৬৪ জেলা — লালবাগ কেল্লা (lalbagh_fort_ep02)
120-second vertical photorealistic modern documentary video (1080x1920, 30fps).
12 scenes strictly frame-synced to lalbagh-fort-v2.srt & attached female Aria voiceover (part1.mp3–part12.mp3):
  1)  0:00–0:09.60 — 3D Spinning Earth Zoom (Space -> Bangladesh -> Dhaka -> Real Lalbagh Fort) (অসমাপ্ত কেল্লা!)
  2)  0:10–0:19.60 — Location, Buriganga River, Old Dhaka SW, 18 Acres Real Fort (১৮ একর জুড়ে)
  3)  0:20–0:29.60 — 1678 Prince Muhammad Azam, Mughal Aurangabad Fort (১৬৭৮ সালে শুরু)
  4)  0:30–0:39.60 — Recalled after 15 months, Unfinished Ramparts, Subahdar Shaista Khan (অসমাপ্ত রয়ে গেল)
  5)  0:40–0:49.60 — 1684 Pari Bibi Passing, Quiet Dusk Garden, Work Halted (পরী বিবি, ১৬৮৪)
  6)  0:50–0:59.60 — Real Tomb of Pari Bibi + 8-Room Hasht-Bihisht Plan (পরী বিবির সমাধি)
  7)  1:00–1:09.60 — Three Main Buildings in One Straight West-East Line (তিনটি মূল ভবন)
  8)  1:10–1:19.16 — Real Double-Storeyed Diwan-i-Aam & Attached Single-Storeyed Hammam (দিওয়ান-ই-আম ও হাম্মাম)
  9)  1:20–1:29.60 — Real Three-Domed Mosque, Ablution Tank & Mughal Water System (পানি ব্যবস্থা)
 10)  1:30–1:39.60 — Archaeological Excavations: 26–27 Structures & Sultanate Relics (২৬/২৭টি স্থাপনা)
 11)  1:40–1:49.60 — Vintage Dhaka Map -> 1844 Lalbagh Red Garden & Dept. of Archaeology (লালবাগ মানে লাল বাগান)
 12)  1:50–1:59.60 — Sunset Visitors at Lalbagh Fort + Animated Bangla Comment Box CTA (কমেন্টে লিখুন, কোন জেলা জানতে চান?)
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
C_BLUE = (34, 118, 214)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_DARK = (16, 28, 36)
C_TERRA = (176, 68, 42)
C_DUSK = (28, 34, 62)
C_SEPIA = (128, 88, 44)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Real Photo Loader & Smooth Ken Burns Documentary Camera
# =====================================================================
def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08,
                    warm_tint=None, tint_amt=0.0):
    """Load real photograph, grade cleanly for consistent documentary aesthetic, and prescale for Ken Burns."""
    p = ASSETS / filename
    im = Image.open(p).convert('RGB')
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
    return im.resize((nw, nh), RES.LANCZOS)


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


def make_scrim(h_top=460, a_top=124, h_bot=540, a_bot=112):
    """Subtle top & bottom documentary gradient scrim so bright photos stay vivid while text stays 100% crisp."""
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
        SCRIM_STD = make_scrim(430, 122, 540, 112)
    return SCRIM_STD


# =====================================================================
# Documentary Glass Badges, Ribbons, Cards & Architectural Mini-Icons
# =====================================================================
def make_doc_pill(text, bg_col=C_DEEP, border_col=GOLD, pw=None, ph=82, font_sz=38, alpha=238):
    """Crisp bright modern documentary pill badge (pure Bangla)."""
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
    """Sleek frosted-ivory (or dusk-slate) documentary overlay card."""
    c = C(w, h, 2)
    if dark:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (24, 30, 50, 236)), (1, (16, 20, 36, 238))])
        title_col = (255, 246, 220)
        sub_col = (206, 214, 232)
    else:
        grad_rrect(c, 6, 6, w - 6, h - 6, 22,
                   [(0, (254, 252, 246, 244)), (1, (238, 244, 240, 242))])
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


# Clean geometric heritage icons (drawn inside circular badges)
def ic_fort(c, cx, cy):
    # Mughal battlement + central dome
    c.rrect(cx - 22, cy - 4, cx + 22, cy + 18, 3, (255, 250, 236, 255))
    c.ell(cx, cy - 8, 12, 10, (255, 224, 128, 255))
    c.rrect(cx - 22, cy - 12, cx - 12, cy - 2, 2, (255, 250, 236, 255))
    c.rrect(cx + 12, cy - 12, cx + 22, cy - 2, 2, (255, 250, 236, 255))
    c.rrect(cx - 6, cy + 4, cx + 6, cy + 18, 4, (22, 62, 48, 255))


def ic_crown(c, cx, cy):
    c.poly([(cx - 20, cy + 12), (cx - 22, cy - 8), (cx - 8, cy + 2),
            (cx, cy - 15), (cx + 8, cy + 2), (cx + 22, cy - 8), (cx + 20, cy + 12)],
           (255, 234, 150, 255))
    c.rrect(cx - 20, cy + 12, cx + 20, cy + 18, 3, (255, 255, 255, 240))


def ic_flame(c, cx, cy):
    # Soft respectful memorial candle/lamp
    c.rrect(cx - 6, cy + 2, cx + 6, cy + 20, 3, (255, 248, 234, 245))
    c.poly([(cx, cy - 18), (cx + 9, cy - 3), (cx, cy + 4), (cx - 9, cy - 3)], (255, 212, 92, 255))
    c.ell(cx, cy - 3, 4, 5, (255, 252, 230, 255))


def ic_water(c, cx, cy):
    # Fountain water droplet + waves
    c.poly([(cx, cy - 18), (cx + 11, cy + 1), (cx, cy + 10), (cx - 11, cy + 1)], (232, 250, 255, 255))
    c.ell(cx, cy + 3, 10, 9, (232, 250, 255, 255))
    c.line([(cx - 18, cy + 16), (cx - 6, cy + 13), (cx + 6, cy + 17), (cx + 18, cy + 14)],
           (168, 230, 255, 245), 3.2)


def ic_excavate(c, cx, cy):
    # Archaeological brick layers & archway
    c.rrect(cx - 20, cy + 6, cx + 20, cy + 16, 2, (255, 236, 194, 255))
    c.rrect(cx - 16, cy - 6, cx + 16, cy + 4, 2, (255, 248, 232, 255))
    c.rrect(cx - 10, cy - 17, cx + 10, cy - 8, 2, (255, 224, 146, 255))


def ic_flower(c, cx, cy):
    # Red Mughal garden flower (Lalbagh)
    for ang in range(0, 360, 60):
        px = cx + 11 * math.cos(math.radians(ang))
        py = cy + 11 * math.sin(math.radians(ang))
        c.ell(px, py, 8, 8, (255, 220, 226, 255))
    c.ell(cx, cy, 8, 8, (255, 218, 66, 255))


# =====================================================================
# Real Official 64-District Bangladesh GeoJSON Cartography Engine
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
    """Render crisp cartographic map from official 64-district Bangladesh GeoJSON."""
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


def make_mini_map_badge(w=220, h=264):
    """Consistent miniature Bangladesh map locator card with Dhaka highlighted in red."""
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


def make_bangla_compass(sz=114):
    """Clean documentary compass rose with Bangla North label 'উ' (ZERO English!)."""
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
    """Fast vectorized NumPy orthographic 3D planet renderer with realistic sunlight,
    Fresnel cyan atmosphere, deep-space starfield, and live geo-coordinate targeting."""

    def __init__(self):
        raw = Image.open(ASSETS / 'earth_nasa.jpg').convert('RGB')
        # Boost vibrancy slightly so Earth looks vivid, bright, modern-documentary sharp
        raw = ImageEnhance.Brightness(raw).enhance(1.10)
        raw = ImageEnhance.Contrast(raw).enhance(1.12)
        raw = ImageEnhance.Color(raw).enhance(1.18)
        raw = raw.resize((2048, 1024), RES.LANCZOS)
        self.tex = np.asarray(raw, dtype=np.float32)  # (1024, 2048, 3)
        self.th, self.tw = self.tex.shape[:2]

        # Pre-render deep starry space background (1080x1920)
        bg = np.zeros((H, W, 3), dtype=np.float32)
        yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
        xx = np.linspace(0, 1, W, dtype=np.float32)[None, :]
        # Deep cosmic indigo-navy gradient + subtle milky nebula glow
        bg[:, :, 0] = 4.0 + 10.0 * np.exp(-((xx - 0.5) ** 2 / 0.35 + (yy - 0.54) ** 2 / 0.25))
        bg[:, :, 1] = 8.0 + 18.0 * np.exp(-((xx - 0.5) ** 2 / 0.38 + (yy - 0.54) ** 2 / 0.28))
        bg[:, :, 2] = 18.0 + 36.0 * np.exp(-((xx - 0.5) ** 2 / 0.40 + (yy - 0.54) ** 2 / 0.30))
        space_im = Image.fromarray(np.clip(bg, 0, 255).astype(np.uint8), mode='RGB')
        sd = ImageDraw.Draw(space_im)
        rnd = random.Random(1678)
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

        # Sunlight vector in view space (bright upper-left-front sun)
        L = np.array([-0.34, 0.24, 0.91], dtype=np.float32)
        self.L = L / np.linalg.norm(L)
        self.bd_tag = make_doc_pill('বাংলাদেশ', C_CRIMSON, GOLD, pw=232, ph=64, font_sz=32)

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

        # 1. Outer atmospheric cyan-blue halo (r in 0.96 .. 1.15)
        halo_mask = (r_dist >= 0.94) & (r_dist <= 1.15)
        if np.any(halo_mask):
            d_out = np.maximum(0.0, r_dist[halo_mask] - 1.0)
            h_int = np.exp(-(d_out / 0.048) ** 2) * 0.92
            roi[halo_mask, 0] = np.clip(roi[halo_mask, 0] + 62.0 * h_int, 0, 255)
            roi[halo_mask, 1] = np.clip(roi[halo_mask, 1] + 158.0 * h_int, 0, 255)
            roi[halo_mask, 2] = np.clip(roi[halo_mask, 2] + 255.0 * h_int, 0, 255)

        # 2. 3D Textured Planet Sphere (r <= 1.0 + aa)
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

            # Directional sunlight + gentle ambient + Fresnel atmospheric blue edge
            ndotl = np.clip(nx_i * self.L[0] + ny_i * self.L[1] + nz_i * self.L[2], 0.0, 1.0)
            shade = (0.28 + 0.86 * ndotl)[:, None]
            shaded = rgb * shade

            rim = (np.power(1.0 - nz_i, 2.8) * 0.68)[:, None]
            atmo_col = np.array([76.0, 174.0, 255.0], dtype=np.float32)
            shaded = shaded * (1.0 - rim * 0.52) + atmo_col * rim

            # Anti-aliased boundary against outer halo
            edge_a = np.clip((1.0 - r_dist[inside]) * R * 0.7 + 0.8, 0.0, 1.0)[:, None]
            roi[inside] = shaded * edge_a + roi[inside] * (1.0 - edge_a)

        im = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8), mode='RGB')

        # 3. Live geo-projected Bangladesh target pulse on the spinning 3D globe!
        bd_lat = math.radians(23.72)
        dlon = math.radians(90.38 - lon0_deg)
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
                    rr = art.ring_sprite(lerp(18, 145, s), (255, 62, 78), (1.0 - s) * 0.95 * vis, 6)
                    blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
                # Glowing pinpoint dot
                dot = soft_dot(14, (255, 80, 90), 0.95 * vis)
                blit(fr, dot, sx - dot.width // 2, sy - dot.height // 2)
                if tl > 0.35:
                    ta = clamp((tl - 0.35) / 0.35) * vis
                    blit(fr, _f(self.bd_tag, ta), sx - self.bd_tag.width // 2, sy + 28)
                im = fr.convert('RGB')
        return im


# =====================================================================
# Shared Base Class for Lalbagh Fort Documentary (STYLE LOCK)
# =====================================================================
class LalbaghScene(Scene):
    plate_cy = 265
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.60) — 3D EARTH SPINNING ZOOM -> BANGLADESH -> DHAKA -> LALBAGH FORT
# =====================================================================
class S1_EarthZoomHook(LalbaghScene):
    text = 'অসমাপ্ত কেল্লা!'
    plate_grad = ((216, 34, 54), (144, 16, 32))
    # Negative plate_delay ensures 'অসমাপ্ত কেল্লা!' is 100% bold, centered & visible right on Frame 1 (tl = 0.0)!
    plate_delay = -0.85

    def __init__(self):
        super().__init__()
        self.earth = Earth3DRenderer()
        # High-res 2x satellite-styled Bangladesh map for fast zoom into red Dhaka!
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
        self.dhaka_tag = make_doc_pill('ঢাকা • লালবাগ কেল্লা', C_CRIMSON, GOLD, pw=410, ph=70, font_sz=32)

        # REAL Lalbagh Fort photograph
        self.fort_photo = load_photo_base('lalbagh_fort.jpg', min_w=1360, min_h=2420,
                                          bright=1.04, contrast=1.07, color=1.09)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(216, 260)
        self.series_tag = make_doc_pill('বাংলাদেশের ৬৪ জেলা • ঢাকা', C_DARK, GOLD, pw=540, ph=68, font_sz=30)
        self.sub_pill = make_doc_pill('৪০০ বছরেও অসমাপ্ত • লালবাগ কেল্লা', C_DEEP, GOLD, pw=750, ph=82, font_sz=34)

    def _render_bd_zoom(self, tl):
        # Fast satellite zoom from all of Bangladesh straight into crimson Dhaka (t = 1.40 .. 2.85)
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
            rr = art.ring_sprite(lerp(28, 240, s), (255, 72, 86), (1.0 - s) * 0.95, 7)
            blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
        ps = ease_back((tl - 1.55) / 0.40, 1.35)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.88)
            blit(fr, pin_s, sx - pin_s.width // 2, sy - pin_s.height + 10)
            blit(fr, _f(self.dhaka_tag, clamp(ps * 1.5)), sx - self.dhaka_tag.width // 2, sy + 28)
        return fr.convert('RGB')

    def render(self, tl):
        # Stage 1 (0.00s .. 1.65s): 3D spinning Earth in space rapidly zooming into South Asia / Bangladesh!
        if tl < 1.68:
            p = clamp(tl / 1.62)
            lon0 = lerp(42.0, 90.38, ease_out(p))
            lat0 = lerp(14.0, 23.72, ease_out(p))
            # Exponential zoom punch for dramatic fast space-to-satellite dive
            rad = 395.0 * (4.25 ** (p * p * 0.85 + p * 0.15))
            cy = lerp(1035.0, 960.0, p)
            earth_fr = self.earth.render(lon0, lat0, rad, cx=540.0, cy=cy, tl=tl)
            if tl > 1.38:
                bd_fr = self._render_bd_zoom(tl)
                a = ease_io((tl - 1.38) / 0.30)
                out = Image.blend(earth_fr, bd_fr, a)
            else:
                out = earth_fr
        # Stage 2 (1.68s .. 2.82s): Fast satellite map dive straight into Dhaka & Lalbagh Fort!
        elif tl < 2.82:
            out = self._render_bd_zoom(tl)
        # Stage 3 (2.82s .. 9.60s): REAL vibrant Lalbagh Fort reveal with smooth Ken Burns push!
        else:
            t3 = clamp((tl - 2.82) / 7.0)
            fr = kb_frame(self.fort_photo, t3, z0=1.08, z1=1.22, ax0=0.49, ax1=0.51, ay0=0.50, ay1=0.45).convert('RGBA')
            fr.alpha_composite(self.scrim)

            # Top series tag cleanly below hook plate
            qt = ease_out((tl - 3.10) / 0.55)
            if qt > 0.02:
                blit(fr, _f(self.series_tag, clamp(qt * 1.3)),
                     W // 2 - self.series_tag.width // 2, 396 + int((1 - qt) * 18))

            # Miniature Bangladesh locator badge (Dhaka in red)
            qm = ease_back((tl - 3.15) / 0.55, 1.25)
            if qm > 0.02:
                sp = _sc(self.mini_map, qm)
                blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 36, 1210 - sp.height // 2)

            # Bottom subtitle badge safely above safe zone
            qs = ease_back((tl - 3.35) / 0.60, 1.3)
            if qs > 0.02:
                sp = _sc(self.sub_pill, qs)
                blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
            out = fr.convert('RGB')

        # Bright luminous cinematic flash right at Dhaka-to-Lalbagh-Fort cut (t = 2.66s .. 3.12s)!
        if 2.64 <= tl <= 3.14:
            if tl < 2.82:
                fa = ease_io((tl - 2.64) / 0.18)
            else:
                fa = 1.0 - ease_out((tl - 2.82) / 0.32)
            out = Image.blend(out, Image.new('RGB', (W, H), (255, 250, 236)), clamp(fa * 0.90))

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.60) — LOCATION: BURIGANGA RIVER, OLD DHAKA SW, 18 ACRES REAL FORT
# =====================================================================
class S2_LocationBuriganga(LalbaghScene):
    text = '১৮ একর জুড়ে'

    def __init__(self):
        super().__init__()
        # Detailed Dhaka GeoJSON map centered on Old Dhaka & Buriganga river bank
        mp, proj, ctr = render_bd_map(
            W, H, (89.82, 90.82), (23.38, 24.32),
            highlight_cols={'Dhaka': C_GREEN, 'Narayanganj': (158, 204, 182), 'Munshiganj': (158, 204, 182),
                            'Manikganj': (168, 210, 188), 'Gazipur': (168, 210, 188)},
            show_grid=True, border_w=2.0, dhaka_outline_w=5.5, ss=2
        )
        # Overlay crisp stylized Buriganga River curving right along South-West Old Dhaka!
        riv = C(W, H, 2)
        river_geo = [
            (90.22, 23.81), (90.29, 23.77), (90.34, 23.735),
            (90.378, 23.712), (90.408, 23.702), (90.445, 23.672), (90.49, 23.62)
        ]
        r_pts = [proj(lon, lat) for lon, lat in river_geo]
        riv.line(r_pts, (140, 212, 255, 195), 24, cap=True)
        riv.line(r_pts, (36, 138, 224, 250), 13, cap=True)
        mp.alpha_composite(riv.out())
        self.dhaka_map = mp.convert('RGB')
        self.fort_xy = proj(90.388, 23.719)  # Exact Lalbagh Fort GPS coordinates!
        self.river_xy = proj(90.345, 23.720)
        self.pin = art.make_pin()
        self.compass = make_bangla_compass(108)
        self.river_lbl = make_doc_pill('বুড়িগঙ্গা নদী', C_BLUE, (220, 244, 255), pw=290, ph=62, font_sz=30)
        self.fort_lbl = make_doc_pill('লালবাগ কেল্লা • পুরান ঢাকা', C_CRIMSON, GOLD, pw=460, ph=68, font_sz=31)

        # REAL Lalbagh Fort garden & walls photograph
        self.fort_photo = load_photo_base('lalbagh_fort.jpg', min_w=1380, min_h=2450,
                                          bright=1.05, contrast=1.07, color=1.10)
        self.scrim = get_scrim()
        self.loc_card = make_doc_card(
            'বুড়িগঙ্গার তীরে • পুরান ঢাকা',
            'ঢাকার দক্ষিণ-পশ্চিমে ঐতিহাসিক অবস্থান',
            accent=C_BLUE, w=880, h=144, icon_fn=ic_water
        )
        self.acre_pill = make_doc_pill('১৮ একর জুড়ে • ঢাকার সবচেয়ে বিখ্যাত মুঘল কেল্লা', C_DEEP, GOLD, pw=880, ph=82, font_sz=32)

    def _map_beat(self, tl):
        p = ease_io(clamp(tl / 3.8))
        # Subtle smooth zoom into Old Dhaka south-west
        z = lerp(1.0, 1.24, p)
        cw, ch = W / z, H / z
        cx = lerp(W / 2, self.fort_xy[0], p * 0.65)
        cy = lerp(H / 2, self.fort_xy[1], p * 0.65)
        x0 = clamp(cx - cw / 2, 0, W - cw)
        y0 = clamp(cy - ch / 2, 0, H - ch)
        fr = self.dhaka_map.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
        fx = (self.fort_xy[0] - x0) * (W / cw)
        fy = (self.fort_xy[1] - y0) * (H / ch)
        rx = (self.river_xy[0] - x0) * (W / cw)
        ry = (self.river_xy[1] - y0) * (H / ch)
        for k in range(2):
            s = (tl * 1.4 + k * 0.5) % 1.0
            rr = art.ring_sprite(lerp(24, 195, s), C_RED, (1.0 - s) * 0.9, 6)
            blit(fr, rr, fx - rr.width // 2, fy - rr.height // 2)
        ps = ease_back((tl - 0.15) / 0.5, 1.3)
        if ps > 0.05:
            pin_s = _sc(self.pin, ps * 0.86)
            blit(fr, pin_s, fx - pin_s.width // 2, fy - pin_s.height + 8)
            blit(fr, _f(self.fort_lbl, clamp(ps * 1.4)), clamp(fx - self.fort_lbl.width // 2, 30, W - self.fort_lbl.width - 30), fy - pin_s.height - 76)
        qr = ease_out((tl - 0.55) / 0.5)
        if qr > 0.05:
            blit(fr, _f(self.river_lbl, qr), clamp(rx - self.river_lbl.width // 2 - 40, 28, W - self.river_lbl.width - 28), ry + 48)
        blit(fr, self.compass, W - self.compass.width - 36, 395)
        return fr.convert('RGB')

    def _photo_beat(self, tl):
        t2 = clamp((tl - 3.3) / 6.6)
        fr = kb_frame(self.fort_photo, t2, z0=1.02, z1=1.16, ax0=0.44, ax1=0.56, ay0=0.50, ay1=0.47).convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 3.75) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.loc_card, clamp(q1 * 1.4)),
                 W // 2 - self.loc_card.width // 2, int(1275 - self.loc_card.height // 2 + (1 - q1) * 42))

        q2 = ease_back((tl - 5.1) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.acre_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1465 - sp.height // 2)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 3.35:
            out = self._map_beat(tl)
        elif tl < 4.10:
            a = ease_io((tl - 3.35) / 0.75)
            out = Image.blend(self._map_beat(tl), self._photo_beat(tl), a)
        else:
            out = self._photo_beat(tl)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.60) — 1678 PRINCE MUHAMMAD AZAM & AURANGABAD FORT
# =====================================================================
class S3_PrinceAzam1678(LalbaghScene):
    text = '১৬৭৮ সালে শুরু'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('mughal_dhaka.jpg', min_w=1320, min_h=2340,
                                     bright=1.05, contrast=1.07, color=1.10,
                                     warm_tint=(255, 224, 175), tint_amt=0.07)
        self.scrim = get_scrim()
        self.rays = rays_sprite(1200, 14, 42, (255, 232, 176), 4.0, 14)
        self.year_pill = make_doc_pill('১৬৭৮ খ্রিস্টাব্দ • মুঘল সাম্রাজ্য', C_TERRA, GOLD, pw=580, ph=74, font_sz=33)
        self.card1 = make_doc_card(
            'যুবরাজ মুহাম্মদ আজম',
            'সম্রাট আওরঙ্গজেবের পুত্র • কেল্লার নির্মাণ শুরু করেন',
            accent=C_GOLD, w=900, h=148, icon_fn=ic_crown
        )
        self.card2 = make_doc_card(
            'আদি নাম: আওরঙ্গাবাদ কেল্লা',
            'লাল-ইটের রাজকীয় মুঘল দুর্গ হিসেবে পরিকল্পনা',
            accent=C_TERRA, w=900, h=148, icon_fn=ic_fort
        )

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.15, ax0=0.48, ax1=0.53, ay0=0.52, ay1=0.44).convert('RGBA')
        blit(fr, fade(self.rays, 0.52), W // 2 - 600, 320 - 600)
        fr.alpha_composite(self.scrim)

        qy = ease_back((tl - 0.50) / 0.60, 1.25)
        if qy > 0.02:
            sp = _sc(self.year_pill, qy)
            blit(fr, _f(sp, clamp(qy * 1.4)), W // 2 - sp.width // 2, 432 - sp.height // 2)

        q1 = ease_out((tl - 1.35) / 0.65)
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
# Scene 4 (0:30–0:39.60) — UNFINISHED WALLS, RECALLED AFTER 15 MONTHS, SHAISTA KHAN
# =====================================================================
class S4_UnfinishedShaistaKhan(LalbaghScene):
    text = 'অসমাপ্ত রয়ে গেল'
    plate_grad = ((154, 62, 42), (98, 34, 24))

    def __init__(self):
        super().__init__()
        # REAL weathered South Gate & unfinished red-brick ramparts (muted historical grading)
        # IMPORTANT: We keep ax in 0.14..0.34 & z >= 1.08 so the far upper-right modern sign is 100% outside frame!
        self.photo = load_photo_base('south_gate.jpg', min_w=1380, min_h=2450,
                                     bright=0.98, contrast=1.08, color=0.76,
                                     warm_tint=(120, 114, 112), tint_amt=0.10)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            '১৫ মাস পর ডাক • মারাঠা বিদ্রোহ',
            'বাবার নির্দেশে ফিরে গেলেন যুবরাজ আজম — কাজ অসমাপ্ত',
            accent=C_CRIMSON, w=910, h=148, icon_fn=ic_fort
        )
        self.card2 = make_doc_card(
            'দায়িত্ব নিলেন সুবাহদার শায়েস্তা খান',
            'তিনি ঢাকায় থাকলেন আরও ১০ বছর',
            accent=C_DEEP, w=910, h=148, icon_fn=ic_crown
        )

    def render(self, tl):
        tn = self.tn(tl)
        # Strict center-left crop (ax = 0.22 -> 0.36, z = 1.12 -> 1.22) keeps both edges 100% clean!
        fr = kb_frame(self.photo, tn, z0=1.12, z1=1.22, ax0=0.22, ax1=0.36, ay0=0.56, ay1=0.48).convert('RGBA')
        fr.alpha_composite(self.scrim)

        q1 = ease_out((tl - 0.65) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1210 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_out((tl - 4.45) / 0.65)
        if q2 > 0.02:
            blit(fr, _f(self.card2, clamp(q2 * 1.4)),
                 W // 2 - self.card2.width // 2, int(1410 - self.card2.height // 2 + (1 - q2) * 44))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.60) — 1684 PARI BIBI PASSING, QUIET DUSK GARDEN, WORK HALTED
# =====================================================================
class S5_PariBibi1684Dusk(LalbaghScene):
    text = 'পরী বিবি, ১৬৮৪'
    plate_grad = ((42, 54, 96), (22, 28, 56))

    def __init__(self):
        super().__init__()
        # Quiet dusk-graded real Lalbagh Fort garden & tomb
        self.photo = load_photo_base('fort_overview.jpg', min_w=1380, min_h=2450,
                                     bright=0.72, contrast=1.10, color=0.72,
                                     warm_tint=(34, 46, 86), tint_amt=0.34)
        self.dusk_glow = glow(W, 860, W / 2, 430, 440, (255, 194, 118), 0.24, 1.5)
        self.scrim = make_scrim(450, 150, 560, 165)
        self.pill = make_doc_pill('১৬৮৪ খ্রিস্টাব্দ • শোকের অধ্যায়', C_DUSK, GOLD, pw=580, ph=74, font_sz=33)
        self.card1 = make_doc_card(
            'পরী বিবির অকাল প্রয়াণ',
            'শায়েস্তা খানের কন্যা ও যুবরাজ আজমের বাগদত্তা',
            accent=C_GOLD, w=910, h=148, icon_fn=ic_flame, dark=True
        )
        self.card2 = make_doc_card(
            'শোকে থেমে গেল নির্মাণ',
            'কন্যাশোকে কেল্লার কাজ চিরতরে বন্ধ করেন শায়েস্তা খান',
            accent=C_CRIMSON, w=910, h=148, icon_fn=ic_fort, dark=True
        )
        self.mote = [soft_dot(r, (255, 228, 176), 0.65) for r in (7, 11, 15)]
        rnd = random.Random(1684)
        self.pts = [(rnd.uniform(90, W - 90), rnd.uniform(420, 1300), rnd.randint(0, 2),
                     rnd.uniform(0, 6.28), rnd.uniform(12, 26)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.06, z1=1.16, ax0=0.45, ax1=0.52, ay0=0.50, ay1=0.46).convert('RGBA')
        blit(fr, self.dusk_glow, 0, 340)
        fr.alpha_composite(self.scrim)

        # Gentle drifting dusk fireflies / memorial light motes
        for (bx, by, mi, ph, spd) in self.pts:
            x = bx + 22 * math.sin(tl * 0.7 + ph)
            y = by - tl * spd
            tw = 0.45 + 0.55 * math.sin(tl * 2.1 + ph)
            if tw > 0.25:
                m = _f(self.mote[mi], tw * 0.8)
                blit(fr, m, x - m.width // 2, y - m.height // 2)

        qp = ease_back((tl - 0.50) / 0.60, 1.2)
        if qp > 0.02:
            sp = _sc(self.pill, qp)
            blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 432 - sp.height // 2)

        q1 = ease_out((tl - 1.35) / 0.70)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1210 - self.card1.height // 2 + (1 - q1) * 42))

        q2 = ease_out((tl - 5.20) / 0.70)
        if q2 > 0.02:
            blit(fr, _f(self.card2, clamp(q2 * 1.4)),
                 W // 2 - self.card2.width // 2, int(1410 - self.card2.height // 2 + (1 - q2) * 42))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.60) — REAL TOMB OF PARI BIBI + 8-ROOM ARCHITECTURAL PLAN
# =====================================================================
def make_pari_bibi_plan(w=292, h=312):
    """Crisp vector architectural floor-plan inset of the Tomb of Pari Bibi:
    central marble chamber + 8 surrounding rooms + octagonal dome motif (pure Bangla!)."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 22, [(0, (254, 252, 246, 242)), (1, (238, 244, 240, 242))])
    c.rrect(4, 4, w - 4, h - 4, 22, None, outline=GOLD, width=3.2)

    # 3x3 Hasht-Bihisht room grid (central room + 8 surrounding rooms)
    cell = 68
    gx0 = int((w - cell * 3) / 2)
    gy0 = 54
    for row in range(3):
        for col in range(3):
            x0 = gx0 + col * cell
            y0 = gy0 + row * cell
            is_center = (row == 1 and col == 1)
            fill = (212, 52, 66, 235) if is_center else (208, 228, 218, 240)
            c.rrect(x0 + 4, y0 + 4, x0 + cell - 4, y0 + cell - 4, 7, fill,
                    outline=(18, 86, 62, 240), width=2.2)
            if is_center:
                cx, cy, r = x0 + cell / 2, y0 + cell / 2, 19
                oct_pts = [(cx + r * math.cos(math.radians(a + 22.5)),
                            cy + r * math.sin(math.radians(a + 22.5))) for a in range(0, 360, 45)]
                c.poly(oct_pts, (255, 224, 128, 245))
                c.ell(cx, cy, 7, 7, (40, 46, 52, 255))
    im = c.out()
    hdr = text_sprite('নকশা: ১ মাঝের + ৮ ঘর', 22, (12, 62, 46), shadow=None)
    im.alpha_composite(hdr, (int((w - hdr.width) / 2), 14))
    ftr = text_sprite('অষ্টভুজ গম্বুজ', 22, C_CRIMSON, shadow=None)
    im.alpha_composite(ftr, (int((w - ftr.width) / 2), h - 38))
    return with_shadow(im, blur=16, off=(0, 8), alpha=0.35, pad=16)


class S6_TombOfPariBibi(LalbaghScene):
    text = 'পরী বিবির সমাধি'

    def __init__(self):
        super().__init__()
        # REAL bright photograph of the Tomb of Pari Bibi
        self.photo = load_photo_base('pari_bibi.jpg', min_w=1380, min_h=2450,
                                     bright=1.06, contrast=1.07, color=1.10)
        self.scrim = get_scrim()
        self.plan_inset = make_pari_bibi_plan(292, 312)
        self.card = make_doc_card(
            'মাঝের ঘরের চারপাশে ৮টি ঘর',
            'উপরে অষ্টভুজ গম্বুজ • সাদা মার্বেল ও কালো পাথরে মোড়া',
            accent=C_DEEP, w=910, h=148, icon_fn=ic_fort
        )
        self.pill = make_doc_pill('কেল্লার ঠিক মাঝখানে • অনন্য মুঘল স্থাপত্য', C_TERRA, GOLD, pw=760, ph=78, font_sz=33)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.04, z1=1.17, ax0=0.47, ax1=0.53, ay0=0.52, ay1=0.46).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Crisp architectural 8-room Hasht-Bihisht floor plan inset (upper right, clear of central dome!)
        qp = ease_back((tl - 2.15) / 0.65, 1.25)
        if qp > 0.02:
            sp = _sc(self.plan_inset, qp)
            blit(fr, _f(sp, clamp(qp * 1.4)), W - sp.width - 18, 412)

        q1 = ease_out((tl - 1.25) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card, clamp(q1 * 1.4)),
                 W // 2 - self.card.width // 2, int(1265 - self.card.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.20) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 7 (1:00–1:09.60) — THREE MAIN BUILDINGS IN ONE STRAIGHT WEST-EAST LINE
# =====================================================================
def make_building_thumb_card(photo_name, dir_label, title_line, accent, w=304, h=376, bright=1.08):
    """Real photo inset card for the 3-building axial site-plan alignment in Scene 7."""
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 22, [(0, (254, 252, 246, 246)), (1, (238, 244, 240, 244))])
    c.rrect(4, 4, w - 4, h - 4, 22, None, outline=GOLD, width=3.2)
    # Direction header strip
    grad_rrect(c, 12, 12, w - 12, 62, 14, [(0, mul(accent, 1.12) + (255,)), (1, mul(accent, 0.82) + (255,))])
    im = c.out()

    # Crisp real cropped photo inset
    raw = Image.open(ASSETS / photo_name).convert('RGB')
    if bright != 1.0:
        raw = ImageEnhance.Brightness(raw).enhance(bright)
    raw = ImageEnhance.Contrast(raw).enhance(1.08)
    raw = ImageEnhance.Color(raw).enhance(1.12)
    pw, ph = w - 28, 198
    sc = max(pw / raw.width, ph / raw.height)
    rw, rh = int(round(raw.width * sc)), int(round(raw.height * sc))
    rs_im = raw.resize((rw, rh), RES.LANCZOS)
    crop = rs_im.crop(((rw - pw) // 2, (rh - ph) // 2, (rw + pw) // 2, (rh + ph) // 2)).convert('RGBA')
    crop.putalpha(rrm(pw, ph, 14))
    im.alpha_composite(crop, (14, 74))

    d_ts = text_sprite(dir_label, 28, (255, 255, 255), shadow=(0, 0, 0, 90))
    im.alpha_composite(d_ts, (int((w - d_ts.width) / 2), 12 + int((50 - d_ts.height) / 2)))

    # Title below photo (handles two lines cleanly if separated by \n)
    lines = title_line.split('\n')
    y_start = 286 if len(lines) > 1 else 306
    for i, ln in enumerate(lines):
        sz = 27
        while get_font(sz).getlength(ln) > w - 28 and sz > 20:
            sz -= 1
        t_ts = text_sprite(ln, sz, (14, 52, 40), shadow=None)
        im.alpha_composite(t_ts, (int((w - t_ts.width) / 2), y_start + i * 36))

    return with_shadow(im, blur=16, off=(0, 8), alpha=0.38, pad=16)


class S7_ThreeBuildingsAxial(LalbaghScene):
    text = 'তিনটি মূল ভবন'

    def __init__(self):
        super().__init__()
        # Real wide-angle fort complex plaza showing Pari Bibi + Mosque axis
        self.photo = load_photo_base('fort_complex.jpg', min_w=1320, min_h=2340,
                                     bright=1.02, contrast=1.06, color=1.08)
        self.scrim = make_scrim(430, 130, 620, 148)
        self.compass = make_bangla_compass(106)
        self.c_west = make_building_thumb_card('fort_mosque.jpg', 'পশ্চিমে', 'তিন গম্বুজ\nমসজিদ', C_BLUE, bright=1.22)
        self.c_mid = make_building_thumb_card('pari_bibi.jpg', 'মাঝে', 'পরী বিবির\nসমাধি', C_CRIMSON, bright=1.06)
        self.c_east = make_building_thumb_card('diwan_i_aam.jpg', 'পূর্বে', 'দিওয়ান-ই-আম\nও হাম্মাম', C_TERRA, bright=1.04)
        self.axis_pill = make_doc_pill('পশ্চিম — এক সরলরেখায় আসল নকশা — পূর্ব', C_DEEP, GOLD, pw=880, ph=78, font_sz=32)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.13, ax0=0.50, ax1=0.50, ay0=0.38, ay1=0.46).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Bangla compass rose upper-right
        blit(fr, self.compass, W - self.compass.width - 34, 385)

        # Glowing golden West-East axial guide line connecting the 3 buildings
        qa = ease_out((tl - 0.85) / 0.70)
        if qa > 0.02:
            line_ov = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            ld = ImageDraw.Draw(line_ov)
            x_l = int(lerp(W / 2, 70, qa))
            x_r = int(lerp(W / 2, W - 70, qa))
            ld.line([(x_l, 1140), (x_r, 1140)], fill=(255, 220, 96, 235), width=8)
            fr.alpha_composite(line_ov)

        # Synchronized reveal with Aria's voice:
        # West mosque (t ~ 2.0s), East Diwan-i-Aam (t ~ 4.2s), Center Pari Bibi Tomb (t ~ 6.1s)
        cards = [
            (self.c_west, 186, 1.95),
            (self.c_mid,  540, 5.85),
            (self.c_east, 894, 4.05),
        ]
        for card, cx, t_in in cards:
            q = ease_back((tl - t_in) / 0.65, 1.25)
            if q > 0.02:
                # Subtle emphasis pulse while being named
                emph = 1.0 + 0.04 * math.sin(clamp((tl - t_in) / 1.8) * math.pi)
                sp = _sc(card, q * emph)
                blit(fr, _f(sp, clamp(q * 1.4)), int(cx - sp.width / 2), int(1135 - sp.height / 2))

        qb = ease_back((tl - 1.15) / 0.60, 1.2)
        if qb > 0.02:
            sp = _sc(self.axis_pill, qb)
            blit(fr, _f(sp, clamp(qb * 1.4)), W // 2 - sp.width // 2, 1472 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 8 (1:10–1:19.165) — REAL DIWAN-I-AAM (2-STOREY) & ATTACHED HAMMAM (1-STOREY)
# =====================================================================
class S8_DiwanAndHammam(LalbaghScene):
    text = 'দিওয়ান-ই-আম ও হাম্মাম'

    def __init__(self):
        super().__init__()
        # Beat 1: Real double-storeyed pink-terracotta Diwan-i-Aam
        self.diwan = load_photo_base('diwan_i_aam.jpg', min_w=1380, min_h=2450,
                                     bright=1.04, contrast=1.06, color=1.09)
        # Beat 2: Real attached single-storeyed Hammam & Bangla garden lawn
        self.hammam = load_photo_base('hammam.jpg', min_w=1380, min_h=2450,
                                      bright=1.05, contrast=1.06, color=1.08)
        self.scrim = get_scrim()
        self.diwan_card = make_doc_card(
            'দোতলা দিওয়ান-ই-আম',
            'সুবাহদারের রাজকীয় দরবার হল ও বাসভবন',
            accent=C_TERRA, w=880, h=144, icon_fn=ic_fort
        )
        self.hammam_card = make_doc_card(
            'পশ্চিমে লাগোয়া একতলা হাম্মাম',
            'মুঘল স্থাপত্যের বিরল ও আধুনিক স্নানাগার',
            accent=C_TEAL, w=880, h=144, icon_fn=ic_water
        )
        self.feat_pill = make_doc_pill('গোসলখানা • রান্নাঘর • চুলা • পানি গরমের ঘর', C_DEEP, GOLD, pw=880, ph=80, font_sz=32)

    def render(self, tl):
        # Beat 1 (0.0 .. 4.35s): Diwan-i-Aam -> smooth crossfade -> Beat 2 (4.35 .. 9.17s): Hammam
        t1 = clamp(tl / 4.8)
        t2 = clamp((tl - 3.9) / 5.4)
        f1 = kb_frame(self.diwan, t1, z0=1.03, z1=1.15, ax0=0.58, ax1=0.42, ay0=0.50, ay1=0.47)
        f2 = kb_frame(self.hammam, t2, z0=1.04, z1=1.16, ax0=0.46, ax1=0.55, ay0=0.52, ay1=0.48)
        if tl < 3.95:
            base = f1
        elif tl < 4.70:
            base = Image.blend(f1, f2, ease_io((tl - 3.95) / 0.75))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Beat 1 card (fades out cleanly as Hammam enters)
        if tl < 4.65:
            q1 = ease_out((tl - 0.55) / 0.55) * (1.0 - clamp((tl - 4.00) / 0.55))
            if q1 > 0.02:
                blit(fr, _f(self.diwan_card, clamp(q1 * 1.4)),
                     W // 2 - self.diwan_card.width // 2, int(1340 - self.diwan_card.height // 2 + (1 - clamp(q1)) * 32))

        # Beat 2 Hammam card + 4 room features chip bar
        if tl > 4.25:
            q2 = ease_out((tl - 4.35) / 0.60)
            if q2 > 0.02:
                blit(fr, _f(self.hammam_card, clamp(q2 * 1.4)),
                     W // 2 - self.hammam_card.width // 2, int(1265 - self.hammam_card.height // 2 + (1 - q2) * 40))

            qf = ease_back((tl - 5.45) / 0.60, 1.25)
            if qf > 0.02:
                sp = _sc(self.feat_pill, qf)
                blit(fr, _f(sp, clamp(qf * 1.4)), W // 2 - sp.width // 2, 1465 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 9 (1:20–1:29.60) — THREE-DOMED MOSQUE, ABLUTION TANK & WATER SYSTEM
# =====================================================================
class S9_MosqueWaterSystem(LalbaghScene):
    text = 'পানি ব্যবস্থা'

    def __init__(self):
        super().__init__()
        # Beat 1: Real Three-Domed Fort Mosque (brightened cleanly for vivid documentary look)
        self.mosque = load_photo_base('fort_mosque.jpg', min_w=1380, min_h=2450,
                                      bright=1.18, contrast=1.08, color=1.14)
        # Beat 2: Real Lalbagh Fort turquoise water channels, terracotta fountains & raised gardens
        self.fountain = load_photo_base('lalbagh_fort.jpg', min_w=1420, min_h=2520,
                                        bright=1.05, contrast=1.08, color=1.12)
        self.scrim = get_scrim()
        self.mosque_card = make_doc_card(
            'তিন গম্বুজ মসজিদ ও ওযুর ট্যাংক',
            'পশ্চিম প্রান্তে ঐতিহাসিক মুঘল মসজিদ ও পবিত্র ওযুখানা',
            accent=C_BLUE, w=910, h=148, icon_fn=ic_fort
        )
        self.water_card = make_doc_card(
            'নিখুঁত পানি সরবরাহ ও নর্দমা ব্যবস্থা',
            'পোড়ামাটির পাইপ • ছাদ-বাগান ও ফোয়ারা',
            accent=C_TEAL, w=910, h=148, icon_fn=ic_water
        )
        self.drop_pill = make_doc_pill('মুঘল যুগের বিস্ময়কর জলপ্রকৌশল', C_BLUE, GOLD, pw=660, ph=78, font_sz=33)

    def render(self, tl):
        t1 = clamp(tl / 4.9)
        t2 = clamp((tl - 4.1) / 5.7)
        f1 = kb_frame(self.mosque, t1, z0=1.04, z1=1.16, ax0=0.45, ax1=0.55, ay0=0.48, ay1=0.45)
        # Focus closely on the dramatic turquoise fountain pool & raised garden axis!
        f2 = kb_frame(self.fountain, t2, z0=1.24, z1=1.08, ax0=0.50, ax1=0.50, ay0=0.72, ay1=0.54)
        if tl < 4.15:
            base = f1
        elif tl < 4.90:
            base = Image.blend(f1, f2, ease_io((tl - 4.15) / 0.75))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        if tl < 4.85:
            q1 = ease_out((tl - 0.55) / 0.55) * (1.0 - clamp((tl - 4.20) / 0.55))
            if q1 > 0.02:
                blit(fr, _f(self.mosque_card, clamp(q1 * 1.4)),
                     W // 2 - self.mosque_card.width // 2, int(1340 - self.mosque_card.height // 2 + (1 - clamp(q1)) * 32))

        if tl > 4.45:
            q2 = ease_out((tl - 4.55) / 0.60)
            if q2 > 0.02:
                blit(fr, _f(self.water_card, clamp(q2 * 1.4)),
                     W // 2 - self.water_card.width // 2, int(1265 - self.water_card.height // 2 + (1 - q2) * 40))

            qp = ease_back((tl - 6.10) / 0.60, 1.25)
            if qp > 0.02:
                sp = _sc(self.drop_pill, qp)
                blit(fr, _f(sp, clamp(qp * 1.4)), W // 2 - sp.width // 2, 1465 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 10 (1:30–1:39.60) — ARCHAEOLOGICAL EXCAVATIONS: 26–27 STRUCTURES & SULTANATE RELICS
# =====================================================================
class S10_Excavations2627(LalbaghScene):
    text = '২৬/২৭টি স্থাপনা'

    def __init__(self):
        super().__init__()
        # Bright daylight real excavation ruins & ancient gateway (strict left/center crop — ZERO right sign!)
        self.ruins = load_photo_base('south_gate.jpg', min_w=1380, min_h=2450,
                                     bright=1.10, contrast=1.07, color=1.10)
        self.complex = load_photo_base('fort_complex.jpg', min_w=1340, min_h=2380,
                                       bright=1.06, contrast=1.07, color=1.10)
        self.scrim = get_scrim()
        self.card1 = make_doc_card(
            '২৬–২৭টি পুরনো স্থাপনার চিহ্ন',
            'দেওয়াল, ফটক ও ছাদের বাগান — এক পূর্ণ শহর',
            accent=C_TERRA, w=910, h=148, icon_fn=ic_excavate
        )
        self.sultan_pill = make_doc_pill('সুলতানি আমলের নিদর্শনও মিলেছে', C_DEEP, GOLD, pw=720, ph=80, font_sz=34)
        self._cnt_cache = {}

    def render(self, tl):
        t1 = clamp(tl / 5.4)
        t2 = clamp((tl - 4.7) / 5.1)
        # Strict left-center crop (ax = 0.32 -> 0.16, z = 1.12 -> 1.24) excludes far upper-right background sign 100%!
        f1 = kb_frame(self.ruins, t1, z0=1.12, z1=1.24, ax0=0.32, ax1=0.16, ay0=0.58, ay1=0.50)
        f2 = kb_frame(self.complex, t2, z0=1.04, z1=1.15, ax0=0.45, ax1=0.56, ay0=0.46, ay1=0.42)
        if tl < 4.75:
            base = f1
        elif tl < 5.50:
            base = Image.blend(f1, f2, ease_io((tl - 4.75) / 0.75))
        else:
            base = f2

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Animated archaeological count-up pill right beneath top plate
        qc = ease_back((tl - 0.55) / 0.60, 1.25)
        if qc > 0.02:
            cnt = int(round(lerp(1, 27, ease_out(clamp((tl - 0.6) / 2.2)))))
            if cnt not in self._cnt_cache:
                bn_digits = str(cnt).translate(str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯'))
                self._cnt_cache[cnt] = make_doc_pill(f'খননে আবিষ্কৃত: {bn_digits}টি প্রাচীন নিদর্শন', C_DARK, GOLD, pw=660, ph=72, font_sz=32)
            badge = self._cnt_cache[cnt]
            sp = _sc(badge, qc)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 432 - sp.height // 2)

        q1 = ease_out((tl - 1.45) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card1, clamp(q1 * 1.4)),
                 W // 2 - self.card1.width // 2, int(1265 - self.card1.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 5.95) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.sultan_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 11 (1:40–1:49.60) — VINTAGE DHAKA MAP -> 1844 LALBAGH RED GARDEN
# =====================================================================
class S11_LalbaghRedGarden(LalbaghScene):
    text = 'লালবাগ মানে লাল বাগান'
    plate_grad = ((192, 36, 56), (128, 18, 34))

    def __init__(self):
        super().__init__()
        # Beat 1: Vintage parchment antique map of Old Dhaka
        mp, proj, _ = render_bd_map(
            W, H, (89.70, 90.95), (23.25, 24.35),
            highlight_cols={'Dhaka': (176, 68, 48)},
            bg_stops=[(0, (242, 228, 198, 255)), (0.55, (234, 214, 176, 255)), (1, (216, 192, 148, 255))],
            land_cols=((218, 198, 158, 255), (206, 186, 146, 255)),
            show_grid=True, border_w=1.8, dhaka_outline_w=5.0, ss=2
        )
        self.old_map = mp.convert('RGB')
        self.fort_xy = proj(90.388, 23.719)
        self.compass = make_bangla_compass(108)
        self.old_name_pill = make_doc_pill('আগে নাম ছিল: আওরঙ্গাবাদ কেল্লা', C_SEPIA, GOLD, pw=720, ph=80, font_sz=34)

        # Beat 2: Lush warm red-brick & green garden Lalbagh Fort view
        self.garden = load_photo_base('lalbagh_fort.jpg', min_w=1380, min_h=2450,
                                      bright=1.06, contrast=1.08, color=1.18,
                                      warm_tint=(255, 206, 186), tint_amt=0.07)
        self.scrim = get_scrim()
        self.card_1844 = make_doc_card(
            '১৮৪৪ সালে নাম হয়: লালবাগ',
            'লালবাগ শব্দের অর্থ — লাল বাগান',
            accent=C_CRIMSON, w=880, h=144, icon_fn=ic_flower
        )
        self.dept_pill = make_doc_pill('বর্তমান তত্ত্বাবধানে: বাংলাদেশ প্রত্নতত্ত্ব বিভাগ', C_DEEP, GOLD, pw=860, ph=80, font_sz=32)

        # Subtle floating crimson rose petals for the red-garden transition
        self.petals = []
        for sz, col in [(18, (226, 48, 70, 215)), (24, (242, 76, 94, 205)), (14, (252, 128, 138, 195))]:
            pc = C(sz * 2, sz * 2, 2)
            pc.ell(sz, sz, sz * 0.72, sz * 0.42, col)
            self.petals.append(pc.out())
        rnd = random.Random(1844)
        self.p_data = [(rnd.uniform(60, W - 60), rnd.uniform(350, 1400),
                        rnd.randint(0, 2), rnd.uniform(0, 6.28), rnd.uniform(35, 65)) for _ in range(16)]

    def _map_beat(self, tl):
        p = ease_io(clamp(tl / 3.6))
        z = lerp(1.0, 1.22, p)
        cw, ch = W / z, H / z
        x0 = clamp(self.fort_xy[0] - cw / 2, 0, W - cw)
        y0 = clamp(self.fort_xy[1] - ch / 2, 0, H - ch)
        fr = self.old_map.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
        fx = (self.fort_xy[0] - x0) * (W / cw)
        fy = (self.fort_xy[1] - y0) * (H / ch)
        rr = art.ring_sprite(lerp(30, 150, (tl * 1.1) % 1.0), C_CRIMSON, 0.85, 5)
        blit(fr, rr, fx - rr.width // 2, fy - rr.height // 2)
        blit(fr, self.compass, W - self.compass.width - 36, 390)
        q = ease_back((tl - 0.45) / 0.55, 1.2)
        if q > 0.02:
            sp = _sc(self.old_name_pill, q)
            blit(fr, _f(sp, clamp(q * 1.4)), W // 2 - sp.width // 2, 1350 - sp.height // 2)
        return fr.convert('RGB')

    def _garden_beat(self, tl):
        t2 = clamp((tl - 3.0) / 6.8)
        fr = kb_frame(self.garden, t2, z0=1.04, z1=1.16, ax0=0.52, ax1=0.47, ay0=0.52, ay1=0.46).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Gentle drifting red floral petals
        dt = max(0.0, tl - 3.0)
        for (bx, by, pi, ph, spd) in self.p_data:
            x = (bx + 48 * math.sin(dt * 1.1 + ph) + dt * 18) % W
            y = 320 + ((by - 320 + dt * spd) % 1180)
            rot = (ph * 57.3 + dt * 45) % 360
            pet = self.petals[pi].rotate(rot, expand=True, resample=RES.BICUBIC)
            blit(fr, pet, x - pet.width // 2, y - pet.height // 2)

        q1 = ease_out((tl - 3.60) / 0.65)
        if q1 > 0.02:
            blit(fr, _f(self.card_1844, clamp(q1 * 1.4)),
                 W // 2 - self.card_1844.width // 2, int(1265 - self.card_1844.height // 2 + (1 - q1) * 44))

        q2 = ease_back((tl - 6.15) / 0.65, 1.25)
        if q2 > 0.02:
            sp = _sc(self.dept_pill, q2)
            blit(fr, _f(sp, clamp(q2 * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)
        return fr.convert('RGB')

    def render(self, tl):
        if tl < 3.10:
            out = self._map_beat(tl)
        elif tl < 3.95:
            out = Image.blend(self._map_beat(tl), self._garden_beat(tl), ease_io((tl - 3.10) / 0.85))
        else:
            out = self._garden_beat(tl)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 12 (1:50–1:59.60) — SUNSET VISITORS + ANIMATED BANGLA COMMENT BOX CTA
# =====================================================================
def render_comment_widget(typed_text, cursor_on=True, w=880, h=204):
    """Animated modern Bangla comment-box UI widget cleanly rendered for Scene 12."""
    c = C(w, h, 2)
    grad_rrect(c, 6, 6, w - 6, h - 6, 28,
               [(0, (254, 252, 246, 246)), (1, (240, 246, 242, 244))])
    c.rrect(6, 6, w - 6, h - 6, 28, None, outline=GOLD, width=3.4)
    # Input box well inside card
    c.rrect(34, 76, w - 134, h - 30, 22, (255, 255, 255, 255), outline=(188, 206, 198, 255), width=2.6)
    # Vibrant emerald send button circle on the right
    scx, scy = w - 74, 76 + (h - 106) / 2
    c.ell(scx, scy, 40, 40, C_GREEN + (255,), outline=GOLD, width=3.0)
    # Paper-plane send arrow icon inside circle
    c.poly([(scx - 16, scy - 12), (scx + 18, scy), (scx - 16, scy + 12), (scx - 9, scy)],
           (255, 255, 255, 255))
    im = c.out()

    # Header prompt label
    hdr = text_sprite('আপনার মতামত কমেন্টে লিখুন', 30, (14, 78, 56), shadow=None)
    im.alpha_composite(hdr, (40, 22))

    # Animated typed Bangla text + blinking cursor
    disp = typed_text + ('|' if cursor_on else '')
    if disp:
        ts = text_sprite(disp, 34, (22, 34, 32), shadow=None)
        im.alpha_composite(ts, (56, 76 + int((h - 106 - ts.height) / 2) - 1))
    return with_shadow(im, blur=18, off=(0, 10), alpha=0.38, pad=20)


class S12_SunsetCommentCTA(LalbaghScene):
    text = 'কমেন্টে লিখুন, কোন জেলা জানতে চান?'
    plate_grad = ((204, 34, 54), (138, 16, 32))

    def __init__(self):
        super().__init__()
        # Real sunlit Lalbagh Fort with visitors strolling in the garden, warmly sunset-graded
        self.photo = load_photo_base('fort_overview.jpg', min_w=1380, min_h=2450,
                                     bright=1.04, contrast=1.08, color=1.18,
                                     warm_tint=(255, 178, 92), tint_amt=0.18)
        self.sunset_glow = glow(W, 960, W / 2, 420, 490, (255, 198, 96), 0.34, 1.4)
        self.rays = rays_sprite(1240, 16, 46, (255, 224, 146), 3.6, 12)
        self.scrim = make_scrim(430, 128, 600, 144)
        self.cta_pill = make_doc_pill('আজই কমেন্ট করুন! আপনার জেলার বিখ্যাত স্থান জানান', C_DEEP, GOLD, pw=880, ph=84, font_sz=31)
        self.glint = [soft_dot(r, (255, 232, 152), 0.72) for r in (7, 11, 16)]
        rnd = random.Random(64)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(180, 440), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

        # Pre-render typing steps of the Bangla comment box cleanly for blazing-fast rendering!
        self.typing_steps = [
            '',
            'আমার',
            'আমার জেলা:',
            'আমার জেলা: সি',
            'আমার জেলা: সিলেট',
            'আমার জেলা: সিলেট / ',
            'আমার জেলা: সিলেট / রাজশাহী',
            'আমার জেলা: সিলেট / রাজশাহী / ',
            'আমার জেলা: সিলেট / রাজশাহী / খুলনা...',
        ]
        self.comment_frames_on = [render_comment_widget(s, True) for s in self.typing_steps]
        self.comment_frames_off = [render_comment_widget(s, False) for s in self.typing_steps]

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.14, z1=1.02, ax0=0.46, ax1=0.52, ay0=0.46, ay1=0.52).convert('RGBA')
        blit(fr, self.sunset_glow, 0, 170)
        blit(fr, fade(self.rays, 0.72), W // 2 - 620, 560 - 620)
        fr.alpha_composite(self.scrim)

        # Warm floating golden sunset dust motes
        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.25
            x = 540 + r * math.cos(a)
            y = 840 + 0.55 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.5 + tw) > 0.30:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        # Animated Bangla comment-box UI sliding up smoothly & typing out viewer prompt!
        qw = ease_out((tl - 1.45) / 0.70)
        if qw > 0.02:
            n_steps = len(self.typing_steps)
            step_idx = int(clamp((tl - 2.25) / 5.2) * (n_steps - 1))
            cursor_on = (int(tl * 2.4) % 2) == 0
            box = self.comment_frames_on[step_idx] if cursor_on else self.comment_frames_off[step_idx]
            blit(fr, _f(box, clamp(qw * 1.4)),
                 W // 2 - box.width // 2, int(1245 - box.height // 2 + (1 - qw) * 48))

        # Gentle pulsing bottom CTA pill safely above safe zone
        qc = ease_back((tl - 3.20) / 0.65, 1.32)
        if qc > 0.02:
            pulse = 1.0 + 0.024 * math.sin(tl * 3.2) if qc > 0.95 else qc
            sp = _sc(self.cta_pill, pulse)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_EarthZoomHook,
    S2_LocationBuriganga,
    S3_PrinceAzam1678,
    S4_UnfinishedShaistaKhan,
    S5_PariBibi1684Dusk,
    S6_TombOfPariBibi,
    S7_ThreeBuildingsAxial,
    S8_DiwanAndHammam,
    S9_MosqueWaterSystem,
    S10_Excavations2627,
    S11_LalbaghRedGarden,
    S12_SunsetCommentCTA,
]
