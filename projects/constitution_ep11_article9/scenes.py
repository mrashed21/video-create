"""Constitution Episode 11 — Article 9 (জাতীয়তাবাদ)
6 scenes strictly frame-synced to input.srt (0-9.6, 10-19.6, 20-29.6, 30-39.6, 40-49.6, 50-59.6).
Bangla-only on-screen text, zero English, series continuity with Episode 10."""
import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9, vc_extra as art10
from vc_props import grad_rrect, GOLD, emblem
from vc_scene import *

# Series accent colours (Civic Green, Crimson Red, Warm Gold)
C_GREEN = (0, 150, 100)
C_RED = (228, 58, 70)
C_GOLD = (228, 162, 36)
C_DEEP = (6, 84, 58)


# =====================================================================
# Custom Episode 11 Props (all built once in __init__)
# =====================================================================
def make_art9_page_text(w=460, h=620):
    """Open right-hand Constitution page: দ্বিতীয় ভাগ -> অনুচ্ছেদ ৯ (glowing) -> জাতীয়তাবাদ."""
    out = {}
    c = C(w, h, 3)
    c.text((w / 2 + 8, 178), 'দ্বিতীয় ভাগ', 62, (8, 86, 60, 255), anchor='ms')
    c.line([(w / 2 - 96, 212), (w / 2 + 112, 212)], GOLD, 3)
    c.poly(star_pts(w / 2 + 8, 212, 10), GOLD)
    out['head'] = c.out()

    # Glowing Article 9 pill on the page
    c = C(w, h, 3)
    grad_rrect(c, w / 2 - 146, 260, w / 2 + 162, 352, 44, [(0, (24, 156, 108, 255)), (1, (6, 94, 66, 255))])
    c.rrect(w / 2 - 140, 266, w / 2 + 156, 346, 38, None, outline=GOLD, width=2.5)
    c.text((w / 2 + 8, 326), 'অনুচ্ছেদ ৯', 56, (255, 255, 255, 255), anchor='ms')
    out['art9'] = c.out()

    # Subtitle & decorative dots
    c = C(w, h, 3)
    c.text((w / 2 + 8, 434), 'জাতীয়তাবাদ', 54, (28, 48, 42, 255), anchor='ms')
    for i, col in enumerate((C_GREEN, C_GOLD, C_RED)):
        c.ell(w / 2 + 8 + (i - 1) * 58, 496, 14, 14, col + (255,))
    out['sub'] = c.out()
    out['dot_xy'] = [(w / 2 + 8 + (i - 1) * 58, 496) for i in range(3)]
    return out


def make_alpona(size=760, col=(234, 196, 108), alpha=95):
    """Stylized Bengali alpona mandala (transparent RGBA) for gentle cultural rotation."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2
    col_a = col + (alpha,); col_b = col + (int(alpha * 0.65),)
    c.ell(cx, cy, s * 0.45, s * 0.45, (0, 0, 0, 0), outline=col_b, width=5)
    c.ell(cx, cy, s * 0.36, s * 0.36, (0, 0, 0, 0), outline=col_a, width=4)
    c.ell(cx, cy, s * 0.16, s * 0.16, (0, 0, 0, 0), outline=col_a, width=4)
    for k in range(16):
        a = k * 2 * math.pi / 16
        p0 = (cx + s * 0.17 * math.cos(a), cy + s * 0.17 * math.sin(a))
        p1 = (cx + s * 0.35 * math.cos(a), cy + s * 0.35 * math.sin(a))
        c.apoly(leaf_pts(p0, p1, s * 0.055, curve=0.04), col_b)
        px = cx + s * 0.405 * math.cos(a + math.pi / 16)
        py = cy + s * 0.405 * math.sin(a + math.pi / 16)
        c.ell(px, py, s * 0.014, s * 0.014, col_a)
    for k in range(8):
        a = k * 2 * math.pi / 8
        p0 = (cx + s * 0.04 * math.cos(a), cy + s * 0.04 * math.sin(a))
        p1 = (cx + s * 0.15 * math.cos(a), cy + s * 0.15 * math.sin(a))
        c.apoly(leaf_pts(p0, p1, s * 0.045), col_a)
    return c.out()


def make_shaheed_minar(w=660, h=420):
    """Clean sunlit stylized Shaheed Minar with crimson sun behind."""
    c = C(w, h, 2)
    cx = w / 2; by = h - 34
    # Soft crimson sun disc behind pillars
    c.ell(cx, by - 195, 118, 118, (238, 70, 82, 225))
    c.ell(cx, by - 195, 106, 106, (246, 92, 96, 180))
    # Pedestal steps
    c.rrect(46, by - 22, w - 46, by + 6, 6, (244, 240, 232, 255))
    c.rect(46, by - 22, w - 46, by - 16, (255, 255, 255, 255))
    c.rrect(22, by, w - 22, by + 26, 6, (226, 222, 212, 255))

    white = (252, 250, 246, 255); shade = (224, 220, 212, 255)
    # 4 flanking side pillars (outer shorter, inner taller)
    for sx in (-1, 1):
        for off, ph, pw in ((210, 185, 58), (124, 245, 64)):
            x0 = cx + sx * off - pw / 2
            c.rrect(x0, by - ph - 20, x0 + pw, by - 20, 4, white)
            c.rect(x0 + pw * 0.72, by - ph - 20, x0 + pw, by - 20, shade)
            # Inner vertical bars
            for bx in (0.28, 0.56):
                c.rect(x0 + pw * bx, by - ph - 4, x0 + pw * bx + 5, by - 24, (198, 194, 186, 255))
    # Central tall bent frame (iconic Shaheed Minar arch)
    mw, mh = 114, 320
    mx0 = cx - mw / 2
    top_y = by - mh - 20
    # Vertical lower columns
    c.rect(mx0, top_y + 72, mx0 + 18, by - 20, white)
    c.rect(mx0 + mw - 18, top_y + 72, mx0 + mw, by - 20, white)
    c.rect(cx - 5, top_y + 72, cx + 5, by - 20, white)
    # Bent top canopy
    c.poly([(mx0, top_y + 76), (mx0 + 22, top_y), (mx0 + mw + 22, top_y), (mx0 + mw, top_y + 76)], white)
    c.poly([(mx0 + 18, top_y + 72), (mx0 + 34, top_y + 18), (mx0 + mw + 4, top_y + 18), (mx0 + mw - 18, top_y + 72)], (232, 82, 92, 220))
    c.line([(cx, top_y + 74), (cx + 18, top_y + 16)], white, 10)
    return with_shadow(c.out(), blur=14, off=(0, 10), alpha=0.20, pad=26)


def make_letter_medallion(ch, r=84, col=C_GREEN):
    """Floating circular Bangla alphabet medallion with gold rim."""
    s = int(r * 2 + 24); c = C(s, s, 2); cx = cy = s / 2
    c.ell(cx, cy, r, r, mul(col, 0.82) + (255,))
    c.ell(cx, cy - r * 0.05, r * 0.92, r * 0.90, mul(col, 1.08) + (255,))
    c.ell(cx, cy, r * 0.90, r * 0.90, None, outline=GOLD, width=4)
    im = c.out()
    ts = text_sprite(ch, int(r * 1.05), (255, 255, 255), shadow=(0, 0, 0, 110))
    im.alpha_composite(ts, (int((s - ts.width) / 2), int((s - ts.height) / 2) - 2))
    return with_shadow(im, blur=14, off=(0, 12), alpha=0.28, pad=24)


def make_ektara(h=250):
    """Traditional Bengali ektara folk instrument sprite."""
    w = int(h * 0.56); c = C(w, h, 2); cx = w / 2
    # Bamboo arms
    c.line([(cx - 10, h * 0.10), (cx - 26, h * 0.72)], (198, 152, 84, 255), 8)
    c.line([(cx + 10, h * 0.10), (cx + 26, h * 0.72)], (180, 134, 68, 255), 8)
    # Top tuning peg
    c.rrect(cx - 18, h * 0.06, cx + 18, h * 0.16, 6, (120, 74, 38, 255))
    c.ell(cx + 24, h * 0.11, 9, 9, GOLD)
    # Single string
    c.line([(cx, h * 0.16), (cx, h * 0.78)], (246, 224, 158, 255), 3)
    # Gourd / drum resonator base
    c.ell(cx, h * 0.76, w * 0.34, h * 0.17, (176, 98, 42, 255), outline=(120, 62, 24, 255), width=4)
    c.ell(cx, h * 0.72, w * 0.28, h * 0.10, (242, 214, 158, 255), outline=GOLD, width=3)
    return with_shadow(c.out(), blur=12, off=(0, 10), alpha=0.25, pad=22)


def make_bd_map(w=640, h=780, show_year=True):
    """Geographically authentic Bangladesh map loaded from official ADM0 GeoJSON (MultiPolygon + real rivers)."""
    import json
    from pathlib import Path
    geo_path = Path(__file__).resolve().parents[2] / 'assets' / 'bd_border.geojson'
    geo = json.load(open(geo_path, encoding='utf-8'))
    geom = geo['features'][0]['geometry']
    raw_polys = geom['coordinates'] if geom['type'] == 'MultiPolygon' else [geom['coordinates']]

    cos_lat = math.cos(math.radians(23.7))
    all_lon = [pt[0] for poly in raw_polys for pt in poly[0]]
    all_lat = [pt[1] for poly in raw_polys for pt in poly[0]]
    lon0, lon1 = min(all_lon), max(all_lon)
    lat0, lat1 = min(all_lat), max(all_lat)
    span_x = (lon1 - lon0) * cos_lat
    span_y = (lat1 - lat0)
    pad = 0.06
    scale = min(w * (1 - 2 * pad) / span_x, h * (1 - 2 * pad) / span_y)
    ox = (w - span_x * scale) / 2
    oy = (h - span_y * scale) / 2

    def proj(lon, lat):
        return (ox + (lon - lon0) * cos_lat * scale, oy + (lat1 - lat) * scale)

    ss = 2
    c = C(w, h, ss)
    m_im = Image.new('L', (w * ss, h * ss), 0)
    md = ImageDraw.Draw(m_im)
    screen_rings = []
    for poly in raw_polys:
        ring = [proj(lon, lat) for lon, lat in poly[0]]
        screen_rings.append(ring)
        md.polygon([(x * ss, y * ss) for x, y in ring], fill=255)
        for hole in poly[1:]:
            hring = [proj(lon, lat) for lon, lat in hole]
            md.polygon([(x * ss, y * ss) for x, y in hring], fill=0)

    # Emerald landmass gradient clipped to exact Bangladesh boundary
    land = vgrad(w * ss, h * ss, [(0, (24, 158, 106, 255)), (0.55, (10, 124, 82, 255)), (1, (6, 86, 58, 255))])
    land.putalpha(m_im)
    c.im.alpha_composite(land)

    # Real Padma, Jamuna, and Meghna river courses (real lon/lat)
    riv = C(w, h, ss)
    rivers_geo = [
        [(89.78, 25.85), (89.72, 25.10), (89.76, 24.45), (89.78, 23.82)],
        [(88.10, 24.68), (88.62, 24.36), (89.15, 24.08), (89.78, 23.82), (90.28, 23.45), (90.62, 23.22)],
        [(92.15, 24.90), (91.45, 24.75), (90.98, 24.05), (90.68, 23.52), (90.62, 23.22), (90.82, 22.65)],
    ]
    rw_out = max(4, w * 0.015); rw_in = max(2, w * 0.006)
    for rgeo in rivers_geo:
        sp = spline([proj(lo, la) for lo, la in rgeo], 10)
        riv.line(sp, (148, 220, 248, 215), rw_out)
        riv.line(sp, (218, 246, 255, 195), rw_in)
    riv.im.putalpha(ImageChops.multiply(riv.im.getchannel('A'), m_im))
    c.im.alpha_composite(riv.im)

    # Golden geographic borders around mainland & islands
    bw_gold = max(2.2, w * 0.009)
    for ring in screen_rings:
        pts_closed = ring + [ring[0]]
        c.line(pts_closed, GOLD, bw_gold, cap=False)

    # Crimson sun emblem centered over Dhaka (90.41 E, 23.81 N)
    dx, dy = proj(90.28, 23.88)
    sr = w * (0.105 if show_year else 0.095)
    c.ell(dx, dy, sr, sr, (238, 48, 68, 240))
    c.ell(dx, dy, sr, sr, None, outline=GOLD, width=max(2, w * 0.006))

    im = c.out()
    if show_year:
        yr = text_sprite('১৯৭১', int(w * 0.082), (255, 250, 235), shadow=(0, 0, 0, 120))
        im.alpha_composite(yr, (int(dx - yr.width / 2), int(dy - yr.height / 2)))
    return with_shadow(im, blur=max(10, int(w * 0.036)), off=(0, max(6, int(w * 0.025))), alpha=0.35, pad=max(20, int(w * 0.065)), color=(10, 40, 30))


def make_triad_card(title, col, kind, w=450, h=320):
    """Luminous documentary showcase card for Scene 5 (language, culture, liberation war)."""
    c = C(w, h, 2)
    c.rrect(8, 8, w - 8, h - 8, 30, (255, 253, 248, 255), outline=col + (255,), width=5)
    # Top coloured header strip
    grad_rrect(c, 16, 16, w - 16, 86, 22, [(0, mul(col + (255,), 1.15)), (1, mul(col + (255,), 0.82))])
    im = c.out()
    ts = text_sprite(title, 44, (255, 255, 255), max_w=w - 60, shadow=(0, 0, 0, 90))
    im.alpha_composite(ts, (int((w - ts.width) / 2), int(16 + (70 - ts.height) / 2)))

    # Icon inside card body
    body_cy = int(86 + (h - 94) / 2)
    if kind == 'lang':
        bk = art9.make_law_book(220, 300, C_GREEN, label='বাংলা', k=1)
        bk = bk.resize((126, 172), RES.LANCZOS)
        im.alpha_composite(bk, (int(w * 0.28 - bk.width / 2), body_cy - bk.height // 2))
        m1 = make_letter_medallion('অ', 48, C_GOLD)
        m2 = make_letter_medallion('আ', 42, C_RED)
        im.alpha_composite(m1, (int(w * 0.64 - m1.width / 2), body_cy - m1.height // 2 - 14))
        im.alpha_composite(m2, (int(w * 0.78 - m2.width / 2), body_cy - m2.height // 2 + 28))
    elif kind == 'culture':
        alp = make_alpona(180, col=(218, 152, 34), alpha=185)
        im.alpha_composite(alp, (int(w * 0.36 - alp.width / 2), body_cy - alp.height // 2))
        ek = make_ektara(175)
        im.alpha_composite(ek, (int(w * 0.72 - ek.width / 2), body_cy - ek.height // 2))
    else:
        mp = make_bd_map(180, 220, show_year=False)
        mp = mp.resize((175, 205), RES.LANCZOS)
        im.alpha_composite(mp, (int(w * 0.36 - mp.width / 2), body_cy - mp.height // 2))
        fl = art.Flag(150).frame(0.3, amp=0.06)
        im.alpha_composite(fl, (int(w * 0.72 - fl.width / 2), body_cy - fl.height // 2))

    return with_shadow(im, blur=20, off=(0, 14), alpha=0.28, pad=34)


# =====================================================================
# Scene 1 (0:00–0:09.6) — Constitution open to Part II, Article 9 glowing
# =====================================================================
class S1_Article9Book(Scene):
    text = 'অনুচ্ছেদ ৯'
    BW, BH, CY = 460, 620, 1010

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (252, 250, 244, 255)), (0.5, (238, 246, 244, 255)), (1, (220, 234, 232, 255))])
        add_glow(bg, 540, 1000, 740, (255, 244, 212), 0.92, 1.6)
        self.bg = bg.convert('RGB')
        book = art9.make_const_book(460, 620, 1)
        self.cover_out = book.crop((60, 60, 520, 680))
        self.cover_in = art10.make_cover_in(460, 620)
        self.page = art10.make_page(460, 620)
        self.txt = make_art9_page_text(460, 620)
        self.gl = glow(920, 920, 460, 460, 440, (255, 234, 164), 0.88, 1.5)
        self.art_glow = glow(440, 220, 220, 110, 200, (255, 222, 110), 0.75, 1.6, ry=95)
        self.shadow = glow(1000, 140, 500, 70, 480, (30, 40, 40), 0.42, 1.3, ry=44)
        self.rays = rays_sprite(1300, 18, 42)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(15, c) for c in (C_GREEN, C_GOLD, C_RED)]
        rnd = random.Random(9)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(290, 430), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(22)]

    def render(self, tl):
        tn = self.tn(tl); BW, BH, CY = self.BW, self.BH, self.CY
        fr = self.bg.convert('RGBA')
        q = ease_out((tl + 0.2) / 1.2)
        oe = ease_io((tl - 1.3) / 1.9)
        th = oe * math.pi
        hx = lerp(310, 540, oe)
        cy = CY + (1 - q) * 120 + 6 * math.sin(tl * 1.3) * clamp(q)
        ga = clamp(0.38 + 0.62 * oe) * clamp(q)

        blit(fr, fade(self.shadow, clamp(q)), 540 - 500, CY + BH / 2 - 14)
        blit(fr, fade(self.gl, ga * (0.9 + 0.1 * math.sin(tl * 1.7))), 540 - 460, cy - 460)
        blit(fr, fade(self.rays, ga), 540 - 650, cy - 650)
        blit(fr, self.page if q >= 0.999 else fade(self.page, q), hx, cy - BH / 2)

        # Page content sequential reveal
        for key, t0 in (('head', 3.4), ('art9', 4.1), ('sub', 4.9)):
            a = clamp((tl - t0) / 0.6)
            if a > 0:
                if key == 'art9':
                    pulse = 0.72 + 0.28 * math.sin(tl * 3.0)
                    blit(fr, fade(self.art_glow, a * pulse), hx + BW / 2 - 212, cy - BH / 2 + 196)
                blit(fr, fade(self.txt[key], a), hx, cy - BH / 2 + (1 - a) * 18)

        # 3D perspective book cover swing
        fx = hx + BW * math.cos(th)
        grow = 1 + 0.10 * math.sin(th)
        if abs(fx - hx) > 2:
            if th < math.pi / 2:
                quad = [(hx, cy - BH / 2), (fx, cy - BH / 2 * grow), (fx, cy + BH / 2 * grow), (hx, cy + BH / 2)]; img = self.cover_out
            else:
                quad = [(fx, cy - BH / 2 * grow), (hx, cy - BH / 2), (hx, cy + BH / 2), (fx, cy + BH / 2 * grow)]; img = self.cover_in
            sp, ox, oy = warp_to(img, quad)
            blit(fr, fade(sp, q) if q < 0.999 else sp, ox, oy)

        # Rising glints from the 3 dots on Article 9 page
        if tl > 5.6:
            bx0, by0 = hx, cy - BH / 2
            for i, (dx, dy) in enumerate(self.txt['dot_xy']):
                s = ((tl - 5.6 + i * 0.55) % 2.4) / 2.4
                g = fade(self.cg[i], (1 - s) * clamp((tl - 5.6) / 0.5))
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
# Scene 2 (0:10–0:19.6) — Many people standing together under one flag
# =====================================================================
class S2_UnityFlagCrowd(Scene):
    text = 'ঐক্য আর সংহতি'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (124, 192, 242, 255)), (0.38, (194, 226, 248, 255)),
                          (0.68, (254, 245, 224, 255)), (1, (232, 242, 226, 255))])
        bg.alpha_composite(art.cloud_layer(seed=21).crop((MX, MY, MX + W, MY + H)))
        add_glow(bg, 540, 740, 620, (255, 244, 200), 0.72, 1.6)
        # Sunlit park plaza / green field ground
        blit(bg, vgrad(W, 560, [(0, (162, 208, 152, 255)), (0.32, (198, 218, 178, 255)), (1, (224, 220, 206, 255))]), 0, 1360)
        # Soft framing palms at edges
        pm = art.make_palm(540, seed=5, col=(32, 106, 70))
        blit(bg, pm, -180, 1400 - 540)
        blit(bg, pm.transpose(TR.FLIP_LEFT_RIGHT), W - pm.width + 180, 1400 - 540)
        self.bg = bg.convert('RGB')

        # Tall central flagpole + waving Bangladesh flag
        self.pole = make_pole(930, w=14)
        self.flag = art.Flag(430)
        self.birds = art.make_birds()
        self.rays = rays_sprite(1100, 16, 36)
        self.gl = glow(760, 760, 380, 380, 360, (255, 236, 160), 0.65, 1.6)

        # Diverse Bangladeshi crowd in 3 depth rows (back, mid, front)
        rnd = random.Random(19)
        self.rows = []
        row_specs = [
            (250, 1435, [150, 270, 390, 510, 630, 750, 870, 960], 0.55),
            (315, 1515, [110, 255, 400, 540, 680, 825, 970], 1.15),
            (375, 1605, [175, 355, 540, 725, 905], 1.75),
        ]
        for h_p, y_base, xs, t_row in row_specs:
            people = []
            for k, x in enumerate(xs):
                sp = pick_spec(rnd)
                if (k + len(self.rows)) % 3 == 0:
                    sp['arm'] = 'LR'
                elif k % 2 == 0:
                    sp['arm'] = 'R' if x < 540 else 'L'
                p = art.make_person(h_p, **sp)
                people.append((p['img'], x, y_base, t_row + abs(x - 540) / 900.0))
            self.rows.append(people)

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        # Soft sun rays & unity halo behind flag
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.gl, ga * (0.85 + 0.15 * math.sin(tl * 1.6))), 540 - 380, 760 - 380)
        blit(fr, fade(self.rays, ga * 0.85), 540 - 550, 760 - 550)

        # Flapping birds drifting across the sky
        bf = self.birds[int(tl * 9) % len(self.birds)]
        for k, (offx, offy, sc) in enumerate(((0, 440, 1.0), (-110, 495, 0.8), (-205, 460, 0.7))):
            bx = int(lerp(-140, W + 160, self.tn(tl))) + offx
            b_sp = rs(bf, sc) if sc != 1.0 else bf
            blit(fr, fade(b_sp, 0.72), bx, offy + int(14 * math.sin(tl * 1.4 + k)))

        # Pole + waving national flag (centered cleanly above crowd)
        pf = ease_out((tl + 0.25) / 0.9)
        pole_x = 335
        pole_y = int(lerp(660, 520, pf))
        blit(fr, self.pole, pole_x - self.pole.width // 2, pole_y)
        fl_im = self.flag.frame(tl, amp=0.075, k=2.0, spd=0.95)
        blit(fr, fade(fl_im, clamp((tl + 0.2) / 0.5)), pole_x + 4, pole_y + 18)

        # Layered crowd rising shoulder-to-shoulder
        for row in self.rows:
            for (img, x, yb, t0) in row:
                a = ease_out((tl - t0) / 0.85)
                if a > 0.02:
                    bob = 4 * math.sin(tl * 2.2 + x * 0.02) if a > 0.9 else 0
                    dy = (1 - a) * 140 + bob
                    blit(fr, fade(img, clamp(a * 1.3)), x - img.width / 2, yb - img.height + dy)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 1020)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 3 (0:20–0:29.6) — Bangla books, alphabet and cultural scenes
# =====================================================================
class S3_LanguageCulture(Scene):
    text = 'ভাষা আর সংস্কৃতি'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (254, 248, 234, 255)), (0.52, (248, 239, 218, 255)), (1, (234, 220, 194, 255))])
        add_glow(bg, 540, 880, 680, (255, 238, 188), 0.85, 1.5)
        # Warm wooden shelf at y=1440 (leaves bottom 22% clean for subtitles)
        c = C(W, H, 2)
        c.rect(0, 1445, W, 1510, (186, 140, 96, 255))
        c.rect(0, 1445, W, 1453, (224, 186, 142, 255))
        c.rect(0, 1502, W, 1510, (140, 100, 66, 255))
        c.rect(0, 1510, W, H, (238, 228, 208, 255))
        bg.alpha_composite(c.out())
        add_glow(bg, 540, 1515, 560, (40, 30, 20), 0.24, 1.4, ry=24)
        self.bg = bg.convert('RGB')

        self.alpona = make_alpona(820, col=(224, 174, 72), alpha=110)
        self.minar = make_shaheed_minar(660, 410)
        self.ektara = make_ektara(270)

        # Bangla literary books on the shelf
        book_specs = [
            ('বাংলা', (0, 134, 88), 220, 0.96, 0.4),
            ('সাহিত্য', (178, 46, 58), 430, 1.04, 0.75),
            ('কবিতা', (42, 92, 152), 645, 1.00, 1.1),
            ('গান', (196, 132, 34), 855, 0.94, 1.45),
        ]
        self.books = []
        for lbl, col, cx, sc, t0 in book_specs:
            bk = art9.make_law_book(220, 300, col, label=lbl, k=1)
            bk = bk.resize((int(bk.width * sc), int(bk.height * sc)), RES.LANCZOS)
            self.books.append((bk, cx, 1448, t0))

        # Floating Bangla alphabet medallions
        self.letters = [
            (make_letter_medallion('অ', 82, C_GREEN), 210, 650, 1.9),
            (make_letter_medallion('আ', 86, C_RED),   430, 565, 2.3),
            (make_letter_medallion('ক', 84, C_GOLD),  655, 570, 2.7),
            (make_letter_medallion('খ', 80, (46, 114, 186)), 870, 655, 3.1),
        ]
        self.glint = [art9.make_glint(r, (242, 196, 86)) for r in (8, 12, 16)]
        rnd = random.Random(31)
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(260, 440), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(16)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')

        # Slowly rotating traditional alpona mandala
        alp = self.alpona.rotate(tl * 6.0, resample=RES.BICUBIC)
        blit(fr, fade(alp, clamp((tl + 0.2) / 0.7)), 540 - alp.width // 2, 930 - alp.height // 2)

        # Sunlit Shaheed Minar backdrop rising softly
        qm = ease_out((tl + 0.1) / 1.0)
        blit(fr, fade(self.minar, qm * 0.92), 540 - self.minar.width // 2, int(745 + (1 - qm) * 40))

        # Books appearing on wooden shelf
        for bk, cx, yb, t0 in self.books:
            p = ease_back((tl - t0) / 0.65, 1.3)
            if p > 0.02:
                sp = rs(bk, p)
                blit(fr, fade(sp, clamp(p * 1.4)), cx - sp.width // 2, yb - sp.height + 16)

        # Floating Bangla alphabet medallions
        for i, (med, cx, cy, t0) in enumerate(self.letters):
            p = ease_back((tl - t0) / 0.65, 1.5)
            if p > 0.02:
                sp = rs(med, p)
                fy = cy + 10 * math.sin(tl * 2.0 + i * 1.3)
                blit(fr, fade(sp, clamp(p * 1.3)), cx - sp.width // 2, fy - sp.height // 2, sub=True)

        # Traditional ektara accent on right shelf
        qe = ease_back((tl - 2.6) / 0.65, 1.3)
        if qe > 0.02:
            ek = rs(self.ektara, qe)
            blit(fr, fade(ek, clamp(qe)), 945 - ek.width // 2, 1215 + 6 * math.sin(tl * 1.8), sub=True)

        # Warm shimmering glints
        for (ph, r, si, tw) in self.sp:
            a = ph + tl * 0.28
            x = 540 + r * math.cos(a); y = 900 + 0.55 * r * math.sin(a)
            if 0.5 + 0.5 * math.sin(tl * 2.8 + tw) > 0.35:
                g = self.glint[si]
                blit(fr, fade(g, 0.8), x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 960)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 4 (0:30–0:39.6) — Liberation War struggle + Map of Bangladesh
# =====================================================================
class S4_LiberationWarMap(Scene):
    text = 'মুক্তিযুদ্ধের সংগ্রাম'

    def __init__(self):
        super().__init__()
        # Bright golden-crimson dawn sunrise sky (liberation morning)
        bg = vgrad(W, H, [(0, (118, 178, 228, 255)), (0.32, (206, 220, 236, 255)),
                          (0.56, (254, 228, 186, 255)), (0.76, (250, 202, 152, 255)), (1, (226, 204, 174, 255))])
        add_glow(bg, 540, 880, 680, (255, 220, 148), 0.85, 1.4)
        add_glow(bg, 540, 920, 380, (246, 98, 92), 0.34, 1.6)
        blit(bg, vgrad(W, 440, [(0, (54, 108, 76, 255)), (0.35, (38, 86, 62, 255)), (1, (26, 62, 46, 255))]), 0, 1480)
        self.bg = bg.convert('RGB')

        self.rays = rays_sprite(1320, 20, 48, col=(255, 236, 172))
        self.bd_map = make_bd_map(610, 740)
        self.map_glow = glow(760, 820, 380, 410, 350, (255, 232, 150), 0.72, 1.5)
        self.pole = make_pole(520, w=11)
        self.flag = art.Flag(260)

        # United determined people line standing strong along the horizon
        rnd = random.Random(71)
        self.people = []
        for k, x in enumerate([130, 245, 365, 485, 600, 715, 835, 950]):
            sp = pick_spec(rnd)
            sp['arm'] = 'LR' if k in (1, 3, 5, 6) else ('R' if x < 540 else 'L')
            p = art.make_person(290 if k % 2 == 0 else 265, **sp)
            self.people.append((p['img'], x, 1575 + (k % 2) * 28, 0.35 + k * 0.14))

        self.glint = [art9.make_glint(r, (255, 232, 140)) for r in (8, 12, 16)]
        self.sp = [(rnd.uniform(0, 6.28), rnd.uniform(220, 380), rnd.randint(0, 2), rnd.uniform(0, 6.28)) for _ in range(18)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')
        ga = clamp((tl + 0.2) / 0.8)
        blit(fr, fade(self.rays, ga * (0.85 + 0.15 * math.sin(tl * 1.6))), 540 - 660, 860 - 660)

        # Glowing independent Bangladesh map emerging in hero centre
        qm = ease_back((tl - 0.5) / 1.1, 1.15)
        if qm > 0.02:
            blit(fr, fade(self.map_glow, clamp(qm) * (0.85 + 0.15 * math.sin(tl * 2.0))), 540 - 380, 795 - 410)
            mp = rs(self.bd_map, qm)
            my = int(795 + 6 * math.sin(tl * 1.6))
            blit(fr, fade(mp, clamp(qm * 1.4)), 540 - mp.width // 2, my - mp.height // 2, sub=True)

        # Expanding golden independence ring ripple when map settles
        tt = tl - 1.6
        if 0 <= tt < 1.3:
            rsp = art.ring_sprite(lerp(40, 480, ease_out(tt / 1.3)), (255, 236, 154), (1 - tt / 1.3) * 0.85, 8)
            blit(fr, rsp, 540 - rsp.width // 2, 795 - rsp.height // 2)

        # Waving flag held high on the right side of the united crowd
        qf = ease_out((tl - 0.7) / 0.8)
        if qf > 0.02:
            px, py = 755, int(lerp(1340, 1145, qf))
            blit(fr, fade(self.pole, qf), px - self.pole.width // 2, py)
            fl = self.flag.frame(tl, amp=0.08, k=2.2, spd=1.05)
            blit(fr, fade(fl, qf), px + 3, py + 14)

        # United determined citizens line rising below
        for img, x, yb, t0 in self.people:
            a = ease_out((tl - t0) / 0.75)
            if a > 0.02:
                blit(fr, fade(img, clamp(a * 1.3)), x - img.width // 2, yb - img.height + (1 - a) * 110)

        # Golden sparkles around the map
        if tl > 1.8:
            for (ph, r, si, tw) in self.sp:
                a = ph + tl * 0.32
                x = 540 + r * math.cos(a); y = 840 + 0.85 * r * math.sin(a)
                if 0.5 + 0.5 * math.sin(tl * 3.0 + tw) > 0.3:
                    g = self.glint[si]
                    blit(fr, g, x - g.width // 2, y - g.height // 2)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.05, tn), 540, 920)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 5 (0:40–0:49.6) — Three images together: language, culture, Liberation War
# =====================================================================
class S5_ThreeFoundations(Scene):
    text = 'জাতীয়তাবাদের ভিত্তি'

    def __init__(self):
        super().__init__()
        bg = vgrad(W, H, [(0, (244, 250, 248, 255)), (0.5, (234, 244, 242, 255)), (1, (220, 234, 228, 255))])
        ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
        d.ellipse([140, 560, 940, 1360], outline=C_GREEN + (22,), width=24)
        d.ellipse([230, 650, 850, 1270], outline=C_GOLD + (26,), width=14)
        bg.alpha_composite(ov.filter(ImageFilter.GaussianBlur(2)))
        add_glow(bg, 540, 1020, 620, (255, 246, 214), 0.78, 1.5)
        self.bg = bg.convert('RGB')

        # Three clean showcase cards
        self.c_lang = make_triad_card('ভাষা', C_GREEN, 'lang', w=440, h=300)
        self.c_cult = make_triad_card('সংস্কৃতি', C_GOLD, 'culture', w=440, h=300)
        self.c_war = make_triad_card('মুক্তিযুদ্ধ', C_RED, 'war', w=520, h=300)

        # Unified central foundation badge at the bottom of the hero zone
        self.center_badge = art10.make_plaque_c('বাঙালি জাতীয়তাবাদ', C_DEEP, pw=540, ph=118)
        self.center_glow = glow(680, 280, 340, 140, 320, (255, 228, 140), 0.72, 1.6, ry=120)
        self.glints = [art9.make_glint(14, c) for c in (C_GREEN, C_GOLD, C_RED)]

    def render(self, tl):
        tn = self.tn(tl)
        fr = self.bg.convert('RGBA')

        # Flowing golden light particles connecting the 3 cards into the central foundation badge
        if tl > 2.8:
            flow_a = clamp((tl - 2.8) / 0.7)
            targets = [
                ((290, 740), (380, 1080), (540, 1340), 0),
                ((790, 740), (700, 1080), (540, 1340), 1),
                ((540, 1130), (540, 1240), (540, 1340), 2),
            ]
            for p0, ctrl, p2, ci in targets:
                for k in range(4):
                    s = ((tl * 0.45 + k * 0.25 + ci * 0.13) % 1.0)
                    px, py = bez(p0, ctrl, p2, s)
                    g = fade(self.glints[ci], math.sin(math.pi * s) * flow_a)
                    blit(fr, g, px - g.width // 2, py - g.height // 2, sub=True)

        # Top-left: ভাষা
        q1 = ease_back((tl - 0.35) / 0.7, 1.35)
        if q1 > 0.02:
            sp = rs(self.c_lang, q1)
            blit(fr, fade(sp, clamp(q1 * 1.3)), 290 - sp.width // 2, 690 - sp.height // 2 + 6 * math.sin(tl * 1.6), sub=True)

        # Top-right: সংস্কৃতি
        q2 = ease_back((tl - 1.25) / 0.7, 1.35)
        if q2 > 0.02:
            sp = rs(self.c_cult, q2)
            blit(fr, fade(sp, clamp(q2 * 1.3)), 790 - sp.width // 2, 690 - sp.height // 2 + 6 * math.sin(tl * 1.6 + 1.5), sub=True)

        # Mid-center: মুক্তিযুদ্ধ
        q3 = ease_back((tl - 2.15) / 0.7, 1.35)
        if q3 > 0.02:
            sp = rs(self.c_war, q3)
            blit(fr, fade(sp, clamp(q3 * 1.3)), 540 - sp.width // 2, 1045 - sp.height // 2 + 6 * math.sin(tl * 1.6 + 3.0), sub=True)

        # Unified foundation badge below all 3 cards (still well above bottom 22% subtitle zone)
        qb = ease_back((tl - 3.3) / 0.75, 1.4)
        if qb > 0.02:
            blit(fr, fade(self.center_glow, clamp(qb) * (0.85 + 0.15 * math.sin(tl * 2.2))), 540 - 340, 1345 - 140)
            bd = rs(self.center_badge, qb)
            blit(fr, fade(bd, clamp(qb * 1.4)), 540 - bd.width // 2, 1345 - bd.height // 2, sub=True)

        out = zoom_img(fr.convert('RGB'), lerp(1.0, 1.04, tn), 540, 960)
        self.plate_draw(out, tl)
        return out


# =====================================================================
# Scene 6 (0:50–0:59.6) — Constitution book on three word-pillars (teaser for Article 10)
# =====================================================================
class S6_ThreePillarsClosing(Scene):
    text = 'পরের পর্ব: অনুচ্ছেদ ১০'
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
        d.ellipse([700, 360, 1240, 900], outline=RED + (24,), width=46)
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

        pillar_words = [('ঐক্য ও সংহতি', C_GREEN), ('ভাষা ও সংস্কৃতি', C_GOLD), ('মুক্তিযুদ্ধ', C_RED)]
        self.pq = [art10.make_plaque_c(word, col, 316, 114) for word, col in pillar_words]
        self.gl = glow(920, 920, 460, 460, 440, (255, 236, 170), 0.9, 1.5)
        self.rays = rays_sprite(1300, 20, 46)
        self.glint = [art9.make_glint(r) for r in (7, 11, 16)]
        self.cg = [art9.make_glint(13, col) for _, col in pillar_words]
        rnd = random.Random(11)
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
            blit(fr, rsp, 540 - rsp.width / 2, 1016 - rsp.height / 2)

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
    S1_Article9Book,
    S2_UnityFlagCrowd,
    S3_LanguageCulture,
    S4_LiberationWarMap,
    S5_ThreeFoundations,
    S6_ThreePillarsClosing,
]
