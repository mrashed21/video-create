"""বাংলাদেশের ৬৪ জেলা — পর্ব ১: ঢাকা (dhaka_ep01)
120-second vertical photorealistic modern documentary map video (1080x1920, 30fps).
12 scenes strictly frame-synced to dhaka-ep01.srt & attached female Aria voiceover (part1.mp3–part12.mp3):
  1)  0:00–0:09.60 — Hook: Bangladesh map zoom to red Dhaka + real Lalbagh Fort flash (অসমাপ্ত কেল্লা!)
  2)  0:10–0:19.60 — Name: Dhaka skyline + Buriganga + map inset (ঢাকা / ইংরেজিতে: Dhaka)
  3)  0:20–0:29.60 — Founded: 1608 Mughal Jahangirnagar & 1772 establishment (১৭৭২ সালে প্রতিষ্ঠা)
  4)  0:30–0:39.60 — Area & Borders: Real 64-district GeoJSON Dhaka map + 4 neighbors (১,৪৬৩.৬ বর্গ কিমি)
  5)  0:40–0:49.60 — Population: Bustling Dhaka rickshaws & streets + census count-up (১ কোটি ৪৭ লাখের বেশি)
  6)  0:50–0:59.60 — Lalbagh Fort: Real user reference photo Ken Burns (লালবাগ কেল্লা)
  7)  1:00–1:09.60 — Ahsan Manzil: Real user reference photo Ken Burns (আহসান মঞ্জিল)
  8)  1:10–1:19.60 — Parliament & Museum: Real user reference photos crossfade (সংসদ ভবন ও জাদুঘর)
  9)  1:20–1:29.60 — Old Dhaka: Sadarghat Buriganga -> Star Mosque -> Shaheed Minar (পুরান ঢাকা)
 10)  1:30–1:39.60 — Notable Figures 1: Nawab Salimullah, Shamsur Rahman, Bir Sreshtho Matiur Rahman (ঢাকার কৃতী সন্তান)
 11)  1:40–1:49.60 — Notable Figures 2: F. R. Khan — real Sears Tower + structural blueprint -> Dhaka skyline (এফ আর খান)
 12)  1:50–1:59.60 — Outro & Next Video Teaser: Real Lalbagh Fort at golden sunset (পরের ভিডিও: লালবাগ কেল্লা)
Bangla-only on-screen text (except the single word 'Dhaka' in Scene 2)."""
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
C_BLUE = (38, 114, 212)
C_GOLD = (226, 158, 34)
C_TEAL = (14, 146, 142)
C_DARK = (16, 28, 36)


def _f(sp, a):
    return sp if a >= 0.995 else fade(sp, a)


def _sc(sp, q):
    return sp if abs(q - 1.0) < 0.003 else rs(sp, q)


# =====================================================================
# Real Photo Loader & Smooth Ken Burns Documentary Camera
# =====================================================================
def load_photo_base(filename, min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08):
    """Load real photograph, mildly grade for bright clean documentary look, and scale cleanly for Ken Burns."""
    p = ASSETS / filename
    im = Image.open(p).convert('RGB')
    if bright != 1.0:
        im = ImageEnhance.Brightness(im).enhance(bright)
    if contrast != 1.0:
        im = ImageEnhance.Contrast(im).enhance(contrast)
    if color != 1.0:
        im = ImageEnhance.Color(im).enhance(color)
    # Keep generous aspect coverage so horizontal or vertical pans never show borders
    sc = max(min_w / im.width, min_h / im.height)
    nw, nh = int(round(im.width * sc)), int(round(im.height * sc))
    return im.resize((nw, nh), RES.LANCZOS)


def kb_frame(base_rgb, tn, z0=1.0, z1=1.12, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.5):
    """Fast smooth Ken Burns crop+resize from a pre-scaled RGB photograph into exact WxH frame."""
    z = lerp(z0, z1, tn)
    ax = lerp(ax0, ax1, tn)
    ay = lerp(ay0, ay1, tn)
    bw, bh = base_rgb.size
    # Maximum 9:16 box that fits inside base_rgb at zoom=1.0
    fit_s = min(bw / W, bh / H)
    cw = (W * fit_s) / z
    ch = (H * fit_s) / z
    x0 = clamp(ax * (bw - cw), 0, max(0, bw - cw))
    y0 = clamp(ay * (bh - ch), 0, max(0, bh - ch))
    crop = base_rgb.crop((x0, y0, x0 + cw, y0 + ch))
    return crop.resize((W, H), RES.BICUBIC)


def make_scrim(h_top=460, a_top=128, h_bot=520, a_bot=118):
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
        SCRIM_STD = make_scrim(430, 122, 540, 108)
    return SCRIM_STD


# =====================================================================
# Documentary Glass Badges, Ribbons & Info Cards
# =====================================================================
def make_doc_pill(text, bg_col=C_DEEP, border_col=GOLD, pw=None, ph=82, font_sz=38, alpha=236):
    """Crisp bright modern documentary pill badge (pure Bangla unless Scene 2 'Dhaka')."""
    f = get_font(font_sz)
    tw = int(math.ceil(f.getlength(text)))
    if pw is None:
        pw = min(W - 96, max(240, tw + 76))
    while f.getlength(text) > pw - 56 and font_sz > 24:
        font_sz -= 2
        f = get_font(font_sz)
    c = C(pw, ph, 2)
    c0 = mul(bg_col, 1.15) + (alpha,)
    c1 = mul(bg_col, 0.78) + (alpha,)
    grad_rrect(c, 4, 4, pw - 4, ph - 4, ph / 2 - 4, [(0, c0), (1, c1)])
    c.rrect(5, 5, pw - 5, ph - 5, ph / 2 - 5, None, outline=border_col[:3] + (240,), width=3.0)
    im = c.out()
    ts = text_sprite(text, font_sz, (255, 255, 255), shadow=(0, 0, 0, 115))
    im.alpha_composite(ts, (int((pw - ts.width) / 2), int((ph - ts.height) / 2) - 1))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.34, pad=18)


def make_doc_card(title, subtitle='', accent=C_GREEN, w=880, h=148, icon_fn=None):
    """Sleek frosted-ivory documentary overlay card for timeline beats & notable figure tributes."""
    c = C(w, h, 2)
    grad_rrect(c, 6, 6, w - 6, h - 6, 22,
               [(0, (254, 252, 246, 242)), (1, (238, 244, 240, 240))])
    c.rrect(6, 6, w - 6, h - 6, 22, None, outline=GOLD, width=3.2)
    # Left accent bar
    c.rrect(14, 18, 28, h - 18, 6, accent + (255,))
    tx0 = 52
    if icon_fn is not None:
        icx, icy = 86, h / 2
        c.ell(icx, icy, 44, 44, accent + (255,), outline=GOLD, width=3.0)
        icon_fn(c, icx, icy)
        tx0 = 154
    im = c.out()
    t_sz = 42 if subtitle else 46
    while get_font(t_sz).getlength(title) > (w - tx0 - 34) and t_sz > 28:
        t_sz -= 2
    ts1 = text_sprite(title, t_sz, (12, 48, 38), shadow=None)
    if subtitle:
        s_sz = 29
        while get_font(s_sz).getlength(subtitle) > (w - tx0 - 34) and s_sz > 22:
            s_sz -= 2
        ts2 = text_sprite(subtitle, s_sz, (56, 76, 72), shadow=None)
        im.alpha_composite(ts1, (tx0, int(h * 0.28 - ts1.height / 2 + 4)))
        im.alpha_composite(ts2, (tx0, int(h * 0.70 - ts2.height / 2)))
    else:
        im.alpha_composite(ts1, (tx0, int((h - ts1.height) / 2)))
    return with_shadow(im, blur=16, off=(0, 10), alpha=0.32, pad=20)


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
                  show_grid=True, border_w=2.0, dhaka_outline_w=5.0, ss=2):
    """Render crisp cartographic map from official 64-district Bangladesh GeoJSON.
    Returns (RGBA Image, project_fn(lon, lat) -> (x, y), centroids_dict)."""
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
        bg_stops = [(0, (226, 242, 250, 255)), (0.55, (238, 247, 250, 255)), (1, (198, 228, 244, 255))]
    c.im.paste(vgrad(w * ss, h * ss, bg_stops), (0, 0))

    if show_grid:
        step = 0.5 if (lon1 - lon0) < 2.2 else 1.0
        gx = math.floor(lon0 / step) * step
        while gx <= lon1 + step:
            p0, p1 = proj(gx, lat0 - 1), proj(gx, lat1 + 1)
            c.line([p0, p1], (200, 224, 236, 175), 1.4, cap=False)
            gx += step
        gy = math.floor(lat0 / step) * step
        while gy <= lat1 + step:
            p0, p1 = proj(lon0 - 1, gy), proj(lon1 + 1, gy)
            c.line([p0, p1], (200, 224, 236, 175), 1.4, cap=False)
            gy += step

    # Soft shadow under Bangladesh landmass
    sh = C(w, h, ss)
    for feat in feats:
        for ring in _iter_rings(feat['geometry']):
            pts = [proj(lon, lat) for lon, lat in ring[::2]]
            if len(pts) >= 3:
                sh.poly([(x + 6, y + 10) for x, y in pts], (24, 58, 72, 42))
    c.im.alpha_composite(sh.im.filter(ImageFilter.GaussianBlur(8)))

    # Draw non-highlighted districts first, then highlighted districts on top!
    centroids = {}
    base_land = (196, 226, 206, 255)
    base_land_alt = (182, 218, 196, 255)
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
                    out_c = (255, 255, 255, 255) if not is_hi else (255, 246, 210, 255)
                    ow = dhaka_outline_w if name == 'Dhaka' else (3.4 if is_hi else border_w)
                    c.line(pts + [pts[0]], out_c, ow, cap=False)
                    all_xy.extend(pts)
            if all_xy:
                centroids[name] = (sum(p[0] for p in all_xy) / len(all_xy),
                                   sum(p[1] for p in all_xy) / len(all_xy))
    return c.out(), proj, centroids


def make_mini_map_badge(w=240, h=286):
    """Consistent miniature Bangladesh map locator card with Dhaka highlighted in red."""
    mp, _, ctr = render_bd_map(w - 20, h - 54, (87.85, 92.85), (20.6, 26.8),
                               highlight_cols={'Dhaka': C_RED}, show_grid=False, border_w=1.0, dhaka_outline_w=2.4, ss=2)
    c = C(w, h, 2)
    grad_rrect(c, 4, 4, w - 4, h - 4, 20, [(0, (254, 252, 246, 242)), (1, (236, 246, 244, 242))])
    c.rrect(4, 4, w - 4, h - 4, 20, None, outline=GOLD, width=3.0)
    im = c.out()
    mp.putalpha(ImageChops.multiply(mp.getchannel('A'), rrm(mp.width, mp.height, 14)))
    im.alpha_composite(mp, (10, 10))
    # Tiny glowing red dot on Dhaka
    if 'Dhaka' in ctr:
        dx, dy = int(ctr['Dhaka'][0] + 10), int(ctr['Dhaka'][1] + 10)
        d = ImageDraw.Draw(im)
        d.ellipse([dx - 11, dy - 11, dx + 11, dy + 11], outline=(255, 255, 255, 235), width=3)
        d.ellipse([dx - 6, dy - 6, dx + 6, dy + 6], fill=C_RED + (255,))
    # Bottom Bangla label ("ঢাকা জেলা")
    lbl = text_sprite('ঢাকা জেলা', 24, (10, 74, 54), shadow=None)
    im.alpha_composite(lbl, (int((w - lbl.width) / 2), h - 40 + int((34 - lbl.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 8), alpha=0.35, pad=16)


def make_bangla_compass(sz=116):
    """Clean documentary compass rose with Bangla North label 'উ' (ZERO English!)."""
    c = C(sz, sz, 2); cx = cy = sz / 2; r = sz * 0.42
    c.ell(cx, cy, r + 4, r + 4, (254, 252, 246, 240), outline=GOLD, width=3)
    c.poly([(cx, cy - r * 0.36), (cx + 10, cy + 12), (cx - 10, cy + 12)], C_RED + (255,))
    c.poly([(cx, cy + r * 0.72), (cx + 10, cy + 12), (cx - 10, cy + 12)], (146, 162, 174, 255))
    c.ell(cx, cy + 12, 5, 5, GOLD)
    im = c.out()
    ts = text_sprite('উ', 24, C_CRIMSON, shadow=None)
    im.alpha_composite(ts, (int(cx - ts.width / 2), 11))
    return with_shadow(im, blur=10, off=(0, 6), alpha=0.25, pad=12)


# =====================================================================
# Shared Base Class for Dhaka Series (STYLE LOCK)
# =====================================================================
class DhakaScene(Scene):
    plate_cy = 265
    plate_delay = 0.20
    plate_grad = ((14, 132, 94), (5, 80, 56))


# =====================================================================
# Scene 1 (0:00–0:09.60) — HOOK: Fast Bangladesh Map Zoom -> Red Dhaka -> Real Lalbagh Fort Flash
# =====================================================================
class S1_HookUnfinishedFort(DhakaScene):
    text = 'অসমাপ্ত কেল্লা!'
    plate_grad = ((216, 36, 56), (144, 16, 32))
    plate_delay = 0.05

    def __init__(self):
        super().__init__()
        # High-res 2x Bangladesh map so rapid zoom into red Dhaka stays razor-sharp!
        self.map_hi, _, ctr = render_bd_map(W * 2, H * 2, (87.75, 92.95), (20.45, 26.85),
                                            highlight_cols={'Dhaka': C_RED}, show_grid=True, border_w=2.4, dhaka_outline_w=6.0, ss=1)
        self.map_hi = self.map_hi.convert('RGB')
        self.dhaka_xy = ctr.get('Dhaka', (W, H))
        self.pin = art.make_pin()
        self.dhaka_tag = make_doc_pill('ঢাকা', C_CRIMSON, GOLD, pw=180, ph=64, font_sz=34)

        # REAL Lalbagh Fort photograph (user reference photo)
        self.fort_photo = load_photo_base('lalbagh_fort.jpg', min_w=1350, min_h=2400, bright=1.02, contrast=1.06, color=1.06)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(216, 260)
        self.sub_pill = make_doc_pill('৪০০ বছর ধরে অসমাপ্ত • লালবাগ কেল্লা', C_DEEP, GOLD, pw=720, ph=82, font_sz=34)
        self.series_tag = make_doc_pill('বাংলাদেশের ৬৪ জেলা • পর্ব ১', C_DARK, GOLD, pw=540, ph=68, font_sz=30)

    def render(self, tl):
        # Beat 1 (0.0s .. 2.05s): Fast exhilarating zoom on Bangladesh map straight into red Dhaka District!
        if tl < 2.05:
            p = ease_io(clamp(tl / 1.95))
            z = lerp(1.0, 3.65, p)
            # Interpolate camera center from full map center straight to Dhaka District centroid
            cx = lerp(W, self.dhaka_xy[0], ease_out(p))
            cy = lerp(H, self.dhaka_xy[1], ease_out(p))
            cw = (W * 2) / z
            ch = (H * 2) / z
            x0 = clamp(cx - cw / 2, 0, W * 2 - cw)
            y0 = clamp(cy - ch / 2, 0, H * 2 - ch)
            fr = self.map_hi.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), RES.BICUBIC).convert('RGBA')
            # Screen position of Dhaka centroid for live pulsing radar rings & pin
            sx = (self.dhaka_xy[0] - x0) * (W / cw)
            sy = (self.dhaka_xy[1] - y0) * (H / ch)
            for k in range(2):
                s = (tl * 1.4 + k * 0.5) % 1.0
                rr = art.ring_sprite(lerp(28, 220, s), C_RED, (1 - s) * 0.9, 7)
                blit(fr, rr, sx - rr.width // 2, sy - rr.height // 2)
            # Red pin & Bangla label "ঢাকা"
            ps = ease_back((tl - 0.15) / 0.45, 1.4)
            if ps > 0.05:
                pin_s = _sc(self.pin, ps * 0.85)
                blit(fr, pin_s, sx - pin_s.width // 2, sy - pin_s.height + 10)
                blit(fr, _f(self.dhaka_tag, clamp(ps * 1.4)), sx - self.dhaka_tag.width // 2, sy + 26)
            out = fr.convert('RGB')
        else:
            # Beat 2 (2.05s .. 9.60s): REAL Lalbagh Fort photograph with smooth Ken Burns push!
            t2 = clamp((tl - 2.05) / 7.8)
            fr = kb_frame(self.fort_photo, t2, z0=1.08, z1=1.22, ax0=0.49, ax1=0.51, ay0=0.50, ay1=0.46).convert('RGBA')
            fr.alpha_composite(self.scrim)

            # Mini Bangladesh map badge (Dhaka in red) cleanly in lower-right above safe zone
            qm = ease_back((tl - 2.4) / 0.6, 1.25)
            if qm > 0.02:
                sp = _sc(self.mini_map, qm)
                blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 36, 1210 - sp.height // 2)

            # Hook sub-badge + Series tag cleanly positioned
            qs = ease_back((tl - 2.55) / 0.65, 1.3)
            if qs > 0.02:
                sp = _sc(self.sub_pill, qs)
                blit(fr, _f(sp, clamp(qs * 1.4)), W // 2 - sp.width // 2, 1465 - sp.height // 2)

            qt = ease_out((tl - 3.6) / 0.65)
            if qt > 0.02:
                blit(fr, _f(self.series_tag, clamp(qt * 1.3)), W // 2 - self.series_tag.width // 2, 375 + int((1 - qt) * 20))
            out = fr.convert('RGB')

        # Bright luminous cinematic flash right at map-to-Lalbagh-Fort cut (t = 1.90s .. 2.38s)!
        if 1.85 <= tl <= 2.42:
            if tl < 2.05:
                fa = ease_io((tl - 1.85) / 0.20)
            else:
                fa = 1.0 - ease_out((tl - 2.05) / 0.37)
            out = Image.blend(out, Image.new('RGB', (W, H), (255, 250, 236)), clamp(fa * 0.92))

        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 2 (0:10–0:19.60) — Name: Dhaka city skyline, capital city, Buriganga river
# =====================================================================
class S2_DhakaNameCapital(DhakaScene):
    text = 'ঢাকা'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('dhaka_skyline.jpg', min_w=1320, min_h=2340, bright=1.03, contrast=1.05, color=1.06)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(232, 278)
        # ONLY English word allowed in the entire 120s video: 'Dhaka' in Scene 2!
        self.en_pill = make_doc_pill('ইংরেজিতে: Dhaka', C_DARK, GOLD, pw=460, ph=78, font_sz=38)
        self.cap_pill = make_doc_pill('বাংলাদেশের রাজধানী • সবচেয়ে ঘন জেলা', C_DEEP, GOLD, pw=780, ph=84, font_sz=34)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.14, ax0=0.46, ax1=0.55, ay0=0.52, ay1=0.44).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Clean English name pill right beneath top title plate (y=390)
        q1 = ease_back((tl - 0.55) / 0.65, 1.3)
        if q1 > 0.02:
            sp = _sc(self.en_pill, q1)
            blit(fr, _f(sp, clamp(q1 * 1.4)), W // 2 - sp.width // 2, 392 - sp.height // 2)

        # Signature Bangladesh-to-Dhaka red locator map badge
        qm = ease_back((tl - 1.15) / 0.65, 1.25)
        if qm > 0.02:
            sp = _sc(self.mini_map, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 36, 1185 - sp.height // 2)

        # Bottom documentary identity ribbon safely above subtitle safe zone
        q2 = ease_out((tl - 1.75) / 0.7)
        if q2 > 0.02:
            blit(fr, _f(self.cap_pill, clamp(q2 * 1.4)), W // 2 - self.cap_pill.width // 2, 1460 - self.cap_pill.height // 2 + int((1 - q2) * 35))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.60) — Founded: 1772 & 1608 Mughal Capital Jahangirnagar
# =====================================================================
class S3_MughalHistory(DhakaScene):
    text = '১৭৭২ সালে প্রতিষ্ঠা'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('mughal_dhaka.jpg', min_w=1320, min_h=2340, bright=1.04, contrast=1.06, color=1.08)
        self.scrim = get_scrim()
        self.rays = rays_sprite(1100, 16, 34, col=(255, 232, 174))

        def _ic_year(yr):
            def _draw(c, cx, cy):
                c.text((cx, cy + 11), yr, 28, (255, 255, 255, 255), anchor='ms')
            return _draw

        self.card_1772 = make_doc_card('১৭৭২ সালে ঢাকা জেলা প্রতিষ্ঠা', 'আধুনিক জেলা প্রশাসনের সূচনা', C_GREEN, w=860, h=144, icon_fn=_ic_year('১৭৭২'))
        self.card_1608 = make_doc_card('১৬০৮: মুঘল বাংলার রাজধানী', 'তৎকালীন ঐতিহাসিক নাম — জাহাঙ্গীরনগর', C_GOLD, w=860, h=144, icon_fn=_ic_year('১৬০৮'))

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.15, ax0=0.50, ax1=0.50, ay0=0.54, ay1=0.45).convert('RGBA')
        blit(fr, fade(self.rays, 0.55), W // 2 - 550, 620 - 550)
        fr.alpha_composite(self.scrim)

        # Beat 1 (t=0.7s): 1772 establishment card
        q1 = ease_out((tl - 0.70) / 0.75)
        if q1 > 0.02:
            blit(fr, _f(self.card_1772, clamp(q1 * 1.4)), W // 2 - self.card_1772.width // 2, int(1245 - self.card_1772.height // 2 + (1 - q1) * 55))

        # Beat 2 (t=3.0s): 1608 Mughal capital Jahangirnagar card synced with voiceover!
        q2 = ease_out((tl - 2.95) / 0.75)
        if q2 > 0.02:
            blit(fr, _f(self.card_1608, clamp(q2 * 1.4)), W // 2 - self.card_1608.width // 2, int(1430 - self.card_1608.height // 2 + (1 - q2) * 55))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.60) — Area & Borders: Real GeoJSON Map of Dhaka + 4 Labeled Neighbors
# =====================================================================
class S4_DhakaAreaBordersMap(DhakaScene):
    text = '১,৪৬৩.৬ বর্গ কিমি'

    def __init__(self):
        super().__init__()
        # Zoomed real GeoJSON map centered cleanly on Dhaka District + all 4 real neighboring districts!
        hi = {
            'Dhaka':       C_RED,
            'Gazipur':     (66, 178, 128),
            'Munshiganj':  (76, 154, 224),
            'Narayanganj': (236, 178, 62),
            'Manikganj':   (232, 124, 78),
        }
        mp, _, ctr = render_bd_map(W, H, (89.38, 91.12), (22.65, 24.92),
                                   highlight_cols=hi, show_grid=True, border_w=2.5, dhaka_outline_w=6.5, ss=2)
        self.map_bg = mp.convert('RGB')
        self.ctr = ctr
        self.dhaka_c = ctr.get('Dhaka', (540, 960))
        self.compass = make_bangla_compass(114)
        self.dhaka_lbl = make_doc_pill('ঢাকা', C_CRIMSON, (255, 246, 210), pw=190, ph=68, font_sz=38)

        # 4 Neighboring District Callout Pills placed cleanly around Dhaka with zero overlap!
        # Narration order: উত্তরে গাজীপুর -> দক্ষিণে মুন্সীগঞ্জ -> পূর্বে নারায়ণগঞ্জ -> পশ্চিমে মানিকগঞ্জ
        self.neighbors = [
            ('Gazipur',     make_doc_pill('উত্তরে: গাজীপুর',     (16, 124, 84),  GOLD, pw=340, ph=72, font_sz=32), (565, 555),  2.60),
            ('Munshiganj',  make_doc_pill('দক্ষিণে: মুন্সীগঞ্জ',  (36, 102, 186), GOLD, pw=370, ph=72, font_sz=32), (555, 1390), 4.00),
            ('Narayanganj', make_doc_pill('পূর্বে: নারায়ণগঞ্জ',  (192, 124, 18), GOLD, pw=375, ph=72, font_sz=32), (835, 1110), 5.30),
            ('Manikganj',   make_doc_pill('পশ্চিমে: মানিকগঞ্জ',   (194, 76, 42),  GOLD, pw=365, ph=72, font_sz=32), (245, 780),  6.60),
        ]
        self.area_sub = make_doc_pill('আয়তন: ১,৪৬৩.৬ বর্গ কিলোমিটার', C_DARK, GOLD, pw=660, ph=74, font_sz=32)

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.map_bg.convert('RGBA')
        dx, dy = self.dhaka_c

        # Pulsing red radar rings emanating from Dhaka District center
        for k in range(2):
            s = (tl * 0.55 + k * 0.5) % 1.0
            rr = art.ring_sprite(lerp(36, 210, s), C_RED, (1 - s) * 0.78, 6)
            blit(fr, rr, dx - rr.width // 2, dy - rr.height // 2)

        # Clean Bangla compass rose in upper-right corner
        blit(fr, self.compass, W - self.compass.width - 36, 370)

        # Crisp center label on Dhaka District
        qd = ease_back((tl - 0.25) / 0.6, 1.35)
        if qd > 0.02:
            sp = _sc(self.dhaka_lbl, qd)
            blit(fr, _f(sp, clamp(qd * 1.4)), dx - sp.width // 2, dy - sp.height // 2)

        # Animated callout leader lines & Bangla neighbor pills in exact narration order!
        d = ImageDraw.Draw(fr)
        for key, pill, (px, py), t0 in self.neighbors:
            q = ease_back((tl - t0) / 0.65, 1.3)
            if q > 0.02:
                tx, ty = self.ctr.get(key, (px, py))
                a_line = clamp(q * 1.5)
                d.line([(tx, ty), (px, py)], fill=(24, 48, 44, int(215 * a_line)), width=5)
                d.ellipse([tx - 9, ty - 9, tx + 9, ty + 9], fill=(255, 255, 255, int(255 * a_line)), outline=(24, 48, 44, int(255 * a_line)), width=3)
                sp = _sc(pill, q)
                blit(fr, _f(sp, clamp(q * 1.4)), px - sp.width // 2, py - sp.height // 2)

        # Crisp bottom area bar safely above subtitle zone
        qa = ease_out((tl - 0.85) / 0.7)
        if qa > 0.02:
            blit(fr, _f(self.area_sub, clamp(qa * 1.4)), W // 2 - self.area_sub.width // 2, 1500 - self.area_sub.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), dx, dy)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.60) — Population: Crowded Dhaka Streets, Rickshaws & Live Count-Up
# =====================================================================
class S5_PopulationBustlingDhaka(DhakaScene):
    text = '১ কোটি ৪৭ লাখের বেশি'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('rickshaws_dhaka.jpg', min_w=1350, min_h=2400, bright=1.05, contrast=1.06, color=1.08)
        self.scrim = get_scrim()
        self.sub_pill = make_doc_pill('দেশের সবচেয়ে ঘনবসতিপূর্ণ জেলা', C_CRIMSON, GOLD, pw=720, ph=80, font_sz=34)

        # Pre-render frosted census stat card base
        cw, ch = 760, 210
        c = C(cw, ch, 2)
        grad_rrect(c, 6, 6, cw - 6, ch - 6, 26, [(0, (254, 252, 246, 242)), (1, (238, 246, 242, 242))])
        c.rrect(6, 6, cw - 6, ch - 6, 26, None, outline=GOLD, width=3.6)
        c.rrect(cw // 2 - 175, 18, cw // 2 + 175, 68, 24, C_DEEP + (255,), outline=GOLD, width=2.2)
        im = c.out()
        hdr = text_sprite('২০২২ সালের আদমশুমারি', 30, (255, 255, 255), shadow=(0, 0, 0, 80))
        im.alpha_composite(hdr, (int((cw - hdr.width) / 2), 18 + int((50 - hdr.height) / 2)))
        self.card_base = with_shadow(im, blur=16, off=(0, 10), alpha=0.34, pad=20)

        # Pre-cache 25 crisp count-up frames (১০ লাখ -> ১ কোটি ৪৭ লাখ+) for ultra-fast rendering!
        self.num_sprites = []
        for k in range(25):
            val = int(round(lerp(12, 147, k / 24.0)))
            if val < 100:
                s_txt = f'{to_bn_digits(str(val))} লাখ'
            else:
                cr = val // 100
                lk = val % 100
                s_txt = f'{to_bn_digits(str(cr))} কোটি {to_bn_digits(f"{lk:02d}")} লাখ+'
            self.num_sprites.append(text_sprite(s_txt, 74, C_CRIMSON, shadow=(0, 0, 0, 60)))

    def render(self, tl):
        tn = self.tn(tl)
        # Smooth documentary pan across colorful Bangladeshi rickshaws & pedestrians
        fr = kb_frame(self.photo, tn, z0=1.04, z1=1.15, ax0=0.35, ax1=0.65, ay0=0.58, ay1=0.50).convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Animated census card with smooth live Bangla count-up!
        qc = ease_back((tl - 0.55) / 0.70, 1.25)
        if qc > 0.02:
            card = self.card_base.copy()
            idx = int(round(ease_out(clamp((tl - 0.65) / 2.2)) * 24))
            ns = self.num_sprites[idx]
            card.alpha_composite(ns, (int((card.width - ns.width) / 2), 104 + int((96 - ns.height) / 2)))
            sp = _sc(card, qc)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 1295 - sp.height // 2)

        qs = ease_out((tl - 2.65) / 0.7)
        if qs > 0.02:
            blit(fr, _f(self.sub_pill, clamp(qs * 1.4)), W // 2 - self.sub_pill.width // 2, 1480 - self.sub_pill.height // 2 + int((1 - qs) * 30))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.60) — Lalbagh Fort (REAL USER REFERENCE PHOTO)
# =====================================================================
class S6_LalbaghFortReal(DhakaScene):
    text = 'লালবাগ কেল্লা'

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('lalbagh_fort.jpg', min_w=1350, min_h=2400, bright=1.02, contrast=1.05, color=1.04)
        self.scrim = get_scrim()
        self.mini_map = make_mini_map_badge(216, 260)
        self.card = make_doc_card('১৬৭৮ সালে শুরু হওয়া মুঘল কেল্লা', 'চারশো বছরেও আজও অসমাপ্ত ঐতিহাসিক স্থাপনা', C_CRIMSON, w=860, h=142)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.18, ax0=0.50, ax1=0.50, ay0=0.54, ay1=0.44).convert('RGBA')
        fr.alpha_composite(self.scrim)

        qm = ease_back((tl - 0.85) / 0.65, 1.25)
        if qm > 0.02:
            sp = _sc(self.mini_map, qm)
            blit(fr, _f(sp, clamp(qm * 1.4)), W - sp.width - 36, 1185 - sp.height // 2)

        qc = ease_out((tl - 1.2) / 0.75)
        if qc > 0.02:
            blit(fr, _f(self.card, clamp(qc * 1.4)), W // 2 - self.card.width // 2, int(1445 - self.card.height // 2 + (1 - qc) * 45))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 7 (1:00–1:09.60) — Ahsan Manzil (REAL USER REFERENCE PHOTO)
# =====================================================================
class S7_AhsanManzilReal(DhakaScene):
    text = 'আহসান মঞ্জিল'
    plate_grad = ((196, 46, 108), (132, 22, 68))

    def __init__(self):
        super().__init__()
        self.photo = load_photo_base('ahsan_manzil.jpg', min_w=1350, min_h=2400, bright=1.02, contrast=1.05, color=1.05)
        self.scrim = get_scrim()
        self.card = make_doc_card('গোলাপি প্রাসাদ • বুড়িগঙ্গার তীরে', 'ঢাকার নবাবদের ঐতিহাসিক বাড়ি ও আজকের জাদুঘর', (196, 46, 108), w=860, h=142)

    def render(self, tl):
        tn = self.tn(tl)
        # Smooth documentary sweep showcasing the pink dome, grand staircase & facade
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.16, ax0=0.44, ax1=0.56, ay0=0.48, ay1=0.44).convert('RGBA')
        fr.alpha_composite(self.scrim)

        qc = ease_out((tl - 0.9) / 0.75)
        if qc > 0.02:
            blit(fr, _f(self.card, clamp(qc * 1.4)), W // 2 - self.card.width // 2, int(1445 - self.card.height // 2 + (1 - qc) * 45))

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 8 (1:10–1:19.60) — Jatiya Sangsad Bhaban -> National Museum (BOTH REAL PHOTOS)
# =====================================================================
class S8_ParliamentAndMuseumReal(DhakaScene):
    text = 'সংসদ ভবন ও জাদুঘর'

    def __init__(self):
        super().__init__()
        self.sangsad = load_photo_base('sangsad_bhaban.jpg', min_w=1350, min_h=2400, bright=1.03, contrast=1.06, color=1.05)
        self.museum = load_photo_base('national_museum.jpg', min_w=1350, min_h=2400, bright=1.05, contrast=1.06, color=1.05)
        self.scrim = get_scrim()
        self.pill_parl = make_doc_pill('জাতীয় সংসদ ভবন • বিশ্বখ্যাত স্থাপত্য', C_DEEP, GOLD, pw=770, ph=82, font_sz=34)
        self.pill_mus = make_doc_pill('বাংলাদেশ জাতীয় জাদুঘর • শাহবাগ', C_BLUE, GOLD, pw=770, ph=82, font_sz=34)

    def render(self, tl):
        # Smooth crossfade between REAL Parliament (0–4.6s) and REAL National Museum (4.6–9.6s) synced to narration!
        t_cut = 4.65; fade_d = 0.65
        if tl < t_cut:
            t1 = clamp(tl / (t_cut + fade_d))
            base = kb_frame(self.sangsad, t1, z0=1.02, z1=1.14, ax0=0.48, ax1=0.52, ay0=0.48, ay1=0.45)
        elif tl < t_cut + fade_d:
            p = ease_io((tl - t_cut) / fade_d)
            a = kb_frame(self.sangsad, 1.0, z0=1.02, z1=1.14, ax0=0.48, ax1=0.52, ay0=0.48, ay1=0.45)
            b = kb_frame(self.museum, 0.0, z0=1.04, z1=1.16, ax0=0.44, ax1=0.56, ay0=0.46, ay1=0.44)
            base = Image.blend(a, b, p)
        else:
            t2 = clamp((tl - t_cut) / 5.2)
            base = kb_frame(self.museum, t2, z0=1.04, z1=1.16, ax0=0.44, ax1=0.56, ay0=0.46, ay1=0.44)

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Beat 1 pill -> fades out cleanly into Beat 2 pill
        a1 = clamp((tl - 0.45) / 0.5) * (1.0 - clamp((tl - (t_cut - 0.2)) / 0.45))
        if a1 > 0.02:
            blit(fr, _f(self.pill_parl, a1), W // 2 - self.pill_parl.width // 2, 1455 - self.pill_parl.height // 2)
        a2 = clamp((tl - (t_cut + 0.15)) / 0.55)
        if a2 > 0.02:
            blit(fr, _f(self.pill_mus, a2), W // 2 - self.pill_mus.width // 2, 1455 - self.pill_mus.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 9 (1:20–1:29.60) — Old Dhaka: Sadarghat Buriganga -> Star Mosque -> Shaheed Minar
# =====================================================================
class S9_OldDhakaTour(DhakaScene):
    text = 'পুরান ঢাকা'

    def __init__(self):
        super().__init__()
        self.sadar = load_photo_base('sadarghat_boats.jpg', min_w=1350, min_h=2400, bright=1.05, contrast=1.06, color=1.06)
        self.mosque = load_photo_base('star_mosque.jpg', min_w=1350, min_h=2400, bright=1.14, contrast=1.10, color=1.10)
        self.minar = load_photo_base('shaheed_minar.jpg', min_w=1320, min_h=2340, bright=1.02, contrast=1.05, color=1.05)
        self.scrim = get_scrim()
        self.p1 = make_doc_pill('সদরঘাট • বুড়িগঙ্গা নদী', C_BLUE, GOLD, pw=580, ph=80, font_sz=36)
        self.p2 = make_doc_pill('তারা মসজিদ • পুরান ঢাকা', C_TEAL, GOLD, pw=580, ph=80, font_sz=36)
        self.p3 = make_doc_pill('কেন্দ্রীয় শহীদ মিনার', C_CRIMSON, GOLD, pw=560, ph=80, font_sz=36)

    def render(self, tl):
        # 3-shot heritage montage synced to narration ("সদরঘাটের বুড়িগঙ্গা, তারা মসজিদ আর শহীদ মিনার")
        c1, c2, fd = 3.15, 6.25, 0.50
        if tl < c1:
            base = kb_frame(self.sadar, clamp(tl / 3.4), z0=1.03, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.48, ay1=0.42)
        elif tl < c1 + fd:
            p = ease_io((tl - c1) / fd)
            a = kb_frame(self.sadar, 1.0, z0=1.03, z1=1.14, ax0=0.45, ax1=0.55, ay0=0.48, ay1=0.42)
            # Crop Star Mosque cleanly on right/center gleaming mosaic arches (ax=0.72) so left grey box is outside frame!
            b = kb_frame(self.mosque, 0.0, z0=1.05, z1=1.16, ax0=0.76, ax1=0.68, ay0=0.50, ay1=0.46)
            base = Image.blend(a, b, p)
        elif tl < c2:
            base = kb_frame(self.mosque, clamp((tl - c1) / 3.3), z0=1.05, z1=1.16, ax0=0.76, ax1=0.68, ay0=0.50, ay1=0.46)
        elif tl < c2 + fd:
            p = ease_io((tl - c2) / fd)
            a = kb_frame(self.mosque, 1.0, z0=1.05, z1=1.16, ax0=0.76, ax1=0.68, ay0=0.50, ay1=0.46)
            b = kb_frame(self.minar, 0.0, z0=1.02, z1=1.13, ax0=0.50, ax1=0.50, ay0=0.52, ay1=0.46)
            base = Image.blend(a, b, p)
        else:
            base = kb_frame(self.minar, clamp((tl - c2) / 3.5), z0=1.02, z1=1.13, ax0=0.50, ax1=0.50, ay0=0.52, ay1=0.46)

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        a1 = clamp((tl - 0.25) / 0.45) * (1.0 - clamp((tl - (c1 - 0.15)) / 0.4))
        a2 = clamp((tl - (c1 + 0.1)) / 0.45) * (1.0 - clamp((tl - (c2 - 0.15)) / 0.4))
        a3 = clamp((tl - (c2 + 0.1)) / 0.45)
        for sp, al in ((self.p1, a1), (self.p2, a2), (self.p3, a3)):
            if al > 0.02:
                blit(fr, _f(sp, al), W // 2 - sp.width // 2, 1455 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 10 (1:30–1:39.60) — Notable Figures 1: Respectful Heritage Tribute Cards
# =====================================================================
class S10_NotableFiguresTribute(DhakaScene):
    text = 'ঢাকার কৃতী সন্তান'

    def __init__(self):
        super().__init__()
        # Soft sunlit Old Dhaka heritage backdrop (warmly softened so the 3 tribute cards shine!)
        raw = load_photo_base('mughal_dhaka.jpg', min_w=1320, min_h=2340, bright=0.88, contrast=1.02, color=0.90)
        self.photo = raw.filter(ImageFilter.GaussianBlur(5))
        self.scrim = make_scrim(460, 150, 560, 130)
        self.rays = rays_sprite(1200, 18, 36, col=(255, 232, 168))

        def _ic_palace(c, cx, cy):
            # Heritage dome crest (Nawab Salimullah)
            c.ell(cx, cy - 6, 20, 18, (186, 126, 26, 255))
            c.rrect(cx - 24, cy - 4, cx + 24, cy + 20, 4, (14, 122, 86, 255), outline=GOLD, width=2)
            c.line([(cx, cy - 24), (cx, cy - 32)], GOLD, 3)

        def _ic_pen(c, cx, cy):
            # Golden poetry quill & book (Poet Shamsur Rahman)
            c.rrect(cx - 22, cy + 4, cx + 22, cy + 22, 4, (44, 114, 204, 255), outline=GOLD, width=2)
            c.poly([(cx - 4, cy + 6), (cx + 22, cy - 26), (cx + 12, cy - 10), (cx + 4, cy + 8)], GOLD)
            c.line([(cx - 4, cy + 6), (cx + 20, cy - 24)], (146, 94, 18, 255), 3)

        def _ic_star(c, cx, cy):
            # Golden Bir Sreshtho star medal & wings (Bir Sreshtho Matiur Rahman)
            c.poly([(cx - 30, cy - 4), (cx - 10, cy - 10), (cx - 10, cy + 6)], (196, 36, 54, 255))
            c.poly([(cx + 30, cy - 4), (cx + 10, cy - 10), (cx + 10, cy + 6)], (196, 36, 54, 255))
            c.poly(star_pts(cx, cy, 22), GOLD)

        self.cards = [
            (make_doc_card('নবাব সলিমুল্লাহ', 'ঢাকা বিশ্ববিদ্যালয় প্রতিষ্ঠার অগ্রদূত', C_GREEN, w=890, h=172, icon_fn=_ic_palace), 735, 0.55),
            (make_doc_card('কবি শামসুর রাহমান', 'আধুনিক বাংলা কবিতার অন্যতম শ্রেষ্ঠ কবি', C_BLUE, w=890, h=172, icon_fn=_ic_pen), 975, 2.25),
            (make_doc_card('বীরশ্রেষ্ঠ মতিউর রহমান', 'মুক্তিযুদ্ধের অকুতোভয় বীরশ্রেষ্ঠ', C_CRIMSON, w=890, h=172, icon_fn=_ic_star), 1215, 3.95),
        ]
        self.footer = make_doc_pill('তাঁরা সবাই ঢাকার গর্ব, বাংলাদেশের গর্ব', C_DEEP, GOLD, pw=760, ph=80, font_sz=34)

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.02, z1=1.10, ax0=0.5, ax1=0.5, ay0=0.5, ay1=0.47).convert('RGBA')
        blit(fr, fade(self.rays, 0.65), W // 2 - 600, 920 - 600)
        fr.alpha_composite(self.scrim)

        for idx, (sp, cy, t0) in enumerate(self.cards):
            q = ease_out((tl - t0) / 0.78)
            if q > 0.02:
                dx = int((1 - q) * (-120 if idx % 2 == 0 else 120))
                blit(fr, _f(sp, clamp(q * 1.4)), W // 2 - sp.width // 2 + dx, cy - sp.height // 2)

        qf = ease_back((tl - 5.3) / 0.7, 1.3)
        if qf > 0.02:
            sp = _sc(self.footer, qf)
            blit(fr, _f(sp, clamp(qf * 1.4)), W // 2 - sp.width // 2, 1465 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 11 (1:40–1:49.60) — F. R. Khan: Real Sears Tower + Blueprint Grid -> Dhaka Skyline
# =====================================================================
class S11_FRKhanSearsTower(DhakaScene):
    text = 'এফ আর খান'
    plate_grad = ((32, 98, 186), (16, 56, 122))

    def __init__(self):
        super().__init__()
        self.sears = load_photo_base('sears_tower.jpg', min_w=1320, min_h=2340, bright=1.03, contrast=1.08, color=1.06)
        self.dhaka = load_photo_base('dhaka_skyline.jpg', min_w=1320, min_h=2340, bright=1.03, contrast=1.05, color=1.06)
        self.scrim = get_scrim()
        self.bp_card = self._make_blueprint_card(350, 420)
        self.p1 = make_doc_card('সিয়ার্স টাওয়ার • শিকাগো', 'বিশ্ববিখ্যাত গগনচুম্বী ভবনের স্থপতি এফ আর খান', C_BLUE, w=880, h=144)
        self.p2 = make_doc_pill('ঢাকার সন্তান, বিশ্বজয়ী প্রকৌশলী', C_DEEP, GOLD, pw=720, ph=84, font_sz=35)

    def _make_blueprint_card(self, w=350, h=420):
        """Clean architectural bundled-tube blueprint sketch card (pure visual + Bangla caption)."""
        c = C(w, h, 2)
        grad_rrect(c, 6, 6, w - 6, h - 6, 20, [(0, (16, 54, 108, 224)), (1, (10, 34, 72, 228))])
        c.rrect(6, 6, w - 6, h - 6, 20, None, outline=(136, 206, 255, 220), width=3)
        # Fine blueprint drafting grid
        for gx in range(28, w - 20, 26):
            c.line([(gx, 24), (gx, h - 78)], (96, 168, 232, 55), 1.2, cap=False)
        for gy in range(28, h - 76, 26):
            c.line([(24, gy), (w - 24, gy)], (96, 168, 232, 55), 1.2, cap=False)
        # Iconic Sears Tower 9-tube stepped silhouette in crisp glowing cyan-white lines
        bx, by = w / 2, h - 86
        tubes = [(-66, 200), (-22, 268), (22, 268), (-44, 152), (44, 152)]
        for dx, th in tubes:
            c.rrect(bx + dx - 22, by - th, bx + dx + 22, by, 2, (118, 206, 255, 42), outline=(186, 232, 255, 235), width=2.4)
            for fl in range(26, th, 26):
                c.line([(bx + dx - 20, by - fl), (bx + dx + 20, by - fl)], (146, 214, 255, 130), 1.4, cap=False)
        # Twin white broadcast spires
        c.line([(bx - 16, by - 268), (bx - 16, by - 318)], GOLD, 3.2)
        c.line([(bx + 16, by - 268), (bx + 16, by - 318)], GOLD, 3.2)
        im = c.out()
        lbl = text_sprite('স্থাপত্য নকশা', 28, (255, 244, 196), shadow=(0, 0, 0, 100))
        im.alpha_composite(lbl, (int((w - lbl.width) / 2), h - 62 + int((44 - lbl.height) / 2)))
        return with_shadow(im, blur=16, off=(0, 10), alpha=0.36, pad=18)

    def render(self, tl):
        c_cut, fd = 6.25, 0.65
        if tl < c_cut:
            base = kb_frame(self.sears, clamp(tl / 6.7), z0=1.04, z1=1.16, ax0=0.38, ax1=0.42, ay0=0.62, ay1=0.32)
        elif tl < c_cut + fd:
            p = ease_io((tl - c_cut) / fd)
            a = kb_frame(self.sears, 1.0, z0=1.04, z1=1.16, ax0=0.38, ax1=0.42, ay0=0.62, ay1=0.32)
            b = kb_frame(self.dhaka, 0.0, z0=1.04, z1=1.14, ax0=0.50, ax1=0.54, ay0=0.52, ay1=0.44)
            base = Image.blend(a, b, p)
        else:
            base = kb_frame(self.dhaka, clamp((tl - c_cut) / 3.5), z0=1.04, z1=1.14, ax0=0.50, ax1=0.54, ay0=0.52, ay1=0.44)

        fr = base.convert('RGBA')
        fr.alpha_composite(self.scrim)

        # Blueprint sketch card slides in on right during Sears Tower beat
        a_bp = ease_out(clamp((tl - 0.9) / 0.75)) * (1.0 - clamp((tl - (c_cut - 0.15)) / 0.45))
        if a_bp > 0.02:
            blit(fr, _f(self.bp_card, a_bp), W - self.bp_card.width - 34 + int((1 - a_bp) * 60), 820)

        a1 = clamp((tl - 0.5) / 0.55) * (1.0 - clamp((tl - (c_cut - 0.15)) / 0.45))
        if a1 > 0.02:
            blit(fr, _f(self.p1, a1), W // 2 - self.p1.width // 2, 1445 - self.p1.height // 2)

        a2 = clamp((tl - (c_cut + 0.15)) / 0.55)
        if a2 > 0.02:
            blit(fr, _f(self.p2, a2), W // 2 - self.p2.width // 2, 1455 - self.p2.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 12 (1:50–1:59.60) — Outro & Next Video Teaser: Real Lalbagh Fort at Golden Sunset
# =====================================================================
class S12_OutroLalbaghSunset(DhakaScene):
    text = 'পরের ভিডিও: লালবাগ কেল্লা'
    plate_grad = ((204, 114, 24), (138, 62, 12))

    def __init__(self):
        super().__init__()
        # Grade real Lalbagh Fort photo with rich warm golden-hour sunset atmosphere!
        base = load_photo_base('lalbagh_fort.jpg', min_w=1350, min_h=2400, bright=0.98, contrast=1.08, color=1.18)
        arr = np.asarray(base, dtype=np.float32)
        arr[..., 0] = np.clip(arr[..., 0] * 1.16 + 14, 0, 255)
        arr[..., 1] = np.clip(arr[..., 1] * 1.02 + 4, 0, 255)
        arr[..., 2] = np.clip(arr[..., 2] * 0.80, 0, 255)
        self.photo = Image.fromarray(arr.astype(np.uint8))

        self.sunset_glow = glow(1080, 960, 540, 320, 620, (255, 198, 94), 0.52, 1.6)
        self.rays = rays_sprite(1240, 18, 42, col=(255, 224, 148))
        self.scrim = get_scrim()
        self.teaser_card = make_doc_card('আগামী পর্বে: লালবাগ কেল্লার পুরো ইতিহাস', '৪০০ বছরের অসমাপ্ত কেল্লার অজানা গল্প', C_GOLD, w=880, h=144)
        self.cta_pill = make_doc_pill('এখনই ফলো করে রাখুন', C_CRIMSON, GOLD, pw=540, ph=82, font_sz=38)
        self.glint = [art9.make_glint(r, (255, 226, 134)) for r in (7, 11, 15)]
        rnd = random.Random(64)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(180, 440), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = kb_frame(self.photo, tn, z0=1.16, z1=1.02, ax0=0.50, ax1=0.50, ay0=0.45, ay1=0.52).convert('RGBA')
        blit(fr, self.sunset_glow, 0, 180)
        blit(fr, fade(self.rays, 0.72), W // 2 - 620, 580 - 620)
        fr.alpha_composite(self.scrim)

        # Warm floating golden sunset dust motes
        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.25
            x = 540 + r * math.cos(a)
            y = 860 + 0.55 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.6 + tw) > 0.30:
                g = self.glint[si]
                blit(fr, g, x - g.width // 2, y - g.height // 2)

        # Next episode teaser card
        qt = ease_out((tl - 0.85) / 0.75)
        if qt > 0.02:
            blit(fr, _f(self.teaser_card, clamp(qt * 1.4)), W // 2 - self.teaser_card.width // 2, int(1290 - self.teaser_card.height // 2 + (1 - qt) * 45))

        # Gentle pulsing Follow CTA pill safely above bottom safe zone
        qc = ease_back((tl - 2.3) / 0.7, 1.35)
        if qc > 0.02:
            pulse = 1.0 + 0.025 * math.sin(tl * 3.2) if qc > 0.95 else qc
            sp = _sc(self.cta_pill, pulse)
            blit(fr, _f(sp, clamp(qc * 1.4)), W // 2 - sp.width // 2, 1468 - sp.height // 2)

        out = fr.convert('RGB')
        self.plate_draw(out, tl)
        return out


SCENES = [
    S1_HookUnfinishedFort,
    S2_DhakaNameCapital,
    S3_MughalHistory,
    S4_DhakaAreaBordersMap,
    S5_PopulationBustlingDhaka,
    S6_LalbaghFortReal,
    S7_AhsanManzilReal,
    S8_ParliamentAndMuseumReal,
    S9_OldDhakaTour,
    S10_NotableFiguresTribute,
    S11_FRKhanSearsTower,
    S12_OutroLalbaghSunset,
]
