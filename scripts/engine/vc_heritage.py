"""Heritage 3D mode — "একটা ভবন, একাধিক জীবন" (one building, many lives).

Code-drawn isometric / 2.5D low-poly heritage scenes in the style of the
high-view building-history reels: one familiar building whose story advances
era by era. Per era the flag, clothing, vehicles, sky and building condition
change; a big yellow year/era label sits at the top and Bangla karaoke
subtitles (word-by-word highlight) run at the bottom.

This is NOT true 3D and NOT photoreal: buildings are parameterized vector
models (fort / palace / hall / minar / station / bridge silhouettes drawn
with shaded polygons), so a specific landmark is recognizable by its
signature elements (domes, gate, towers, colour) rather than exact geometry.
For photoreal clips use Veo mode; for real photos use the documentary mode.

Authoring (see references/heritage-guide.md):

    from vc_heritage import make_heritage_scenes
    SCENES = make_heritage_scenes([
        dict(era='mughal', year='১৬৭৮', era_name='মোগল আমল',
             subtitle='...', build=(0.0, 0.55), camera='zoom_in'),
        ...
    ])

Scene spec keys:
  era        mughal | british | pakistan | bangladesh | present
  year       big top label text (Bangla digits recommended)
  era_name   small label under the year
  subtitle   full Bangla line for karaoke (timed across the cue)
  building   fort | palace | hall | minar | station | bridge  (default fort)
  build      (from, to) construction progress 0..1 across the scene
  condition  fresh | weathered | ruined | restored (default by era)
  camera     orbit | zoom_in | zoom_out | pan | aerial | still
  headline   optional big hook text shown in the first seconds
  badge      optional series badge, top-left small plate
  focus      (x, y) camera focus in 0..1 world coords (default centre)
  people     number of walking figures (default 6)
  vehicle    auto (by era) | boat | cart | vintage_car | rickshaw | car | none
  shot       exterior_era (default) | aerial_establishing | construction |
             interior | detail_closeup | street_life | riverfront |
             ruin_decay | restoration | museum_today | map_context |
             night_lights | summary_montage
             RULE: the picture must change with the narration — never repeat
             the same shot two cues in a row.
  variant    interior: court|barracks|mosque|hall; detail_closeup:
             gate|dome|tomb|inscription
  panels     summary_montage only: list of dict(era=, label=, build=, condition=)
"""
import math, random
from PIL import Image, ImageDraw, ImageFilter
from vc_core import *
from vc_scene import Scene, rs

# ---------------------------------------------------------------- eras
ERAS = {
    'mughal': dict(
        sky=((86, 150, 196), (196, 226, 238)), sun=(255, 214, 120), ground=(104, 152, 84),
        plaza=(196, 168, 124), river=(62, 128, 160), flag='mughal', vehicle='cart',
        clothes=[(238, 232, 214), (214, 196, 158), (150, 60, 52), (60, 96, 140), (240, 220, 190)],
        condition='fresh', haze=(255, 226, 170), skyline=0.0),
    'british': dict(
        sky=((96, 138, 178), (206, 220, 228)), sun=(255, 226, 160), ground=(96, 140, 82),
        plaza=(188, 164, 128), river=(70, 124, 150), flag='british', vehicle='vintage_car',
        clothes=[(240, 238, 230), (52, 54, 66), (150, 52, 52), (70, 96, 130), (232, 226, 210)],
        condition='weathered', haze=(226, 214, 190), skyline=0.25),
    'pakistan': dict(
        sky=((88, 152, 200), (200, 230, 240)), sun=(255, 220, 130), ground=(100, 150, 84),
        plaza=(192, 170, 130), river=(64, 130, 158), flag='pakistan', vehicle='rickshaw',
        clothes=[(238, 236, 228), (120, 170, 200), (200, 90, 110), (90, 150, 120), (240, 220, 180)],
        condition='weathered', haze=(230, 226, 200), skyline=0.45),
    'bangladesh': dict(
        sky=((80, 156, 210), (204, 234, 244)), sun=(255, 224, 130), ground=(96, 156, 82),
        plaza=(198, 174, 134), river=(58, 132, 166), flag='bangladesh', vehicle='rickshaw',
        clothes=[(240, 120, 60), (30, 140, 110), (200, 60, 90), (60, 90, 170), (250, 210, 90), (238, 236, 228)],
        condition='restored', haze=(220, 238, 220), skyline=0.65),
    'present': dict(
        sky=((76, 160, 216), (210, 238, 248)), sun=(255, 228, 140), ground=(92, 158, 80),
        plaza=(202, 178, 138), river=(54, 136, 172), flag='bangladesh', vehicle='car',
        clothes=[(240, 120, 60), (30, 140, 110), (200, 60, 90), (60, 90, 170), (250, 210, 90), (120, 90, 180)],
        condition='restored', haze=(216, 240, 226), skyline=0.9),
}

CONDITION_TINT = {  # multiply building colours
    'fresh': 1.06, 'weathered': 0.86, 'ruined': 0.74, 'restored': 1.0,
}


def _shade(col, f):
    return tuple(max(0, min(255, int(round(c * f)))) for c in col[:3])


# ---------------------------------------------------------------- flags
def draw_flag(d, x, y, w, h, kind, phase=0.0):
    """Waving flag hanging from (x, y) top-left; simple era-correct designs."""
    seg = 14
    def pt(u, v):
        wave = math.sin(u * 5.2 - phase * 6.0) * h * 0.10 * u
        return (x + u * w, y + v * h + wave + u * u * h * 0.06)
    def band(v0, v1, col):
        pts = [pt(i / seg, v0) for i in range(seg + 1)] + [pt(i / seg, v1) for i in range(seg, -1, -1)]
        d.polygon(pts, fill=col)
    if kind == 'mughal':            # green standard, gold crescent + sun disc
        band(0, 1, (10, 96, 60))
        cx, cy = pt(0.42, 0.5); r = h * 0.30
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(244, 196, 72))
        d.ellipse([cx - r * 0.55, cy - r * 0.92, cx + r * 1.25, cy + r * 0.92], fill=(10, 96, 60))
        sx, sy = pt(0.72, 0.5)
        d.ellipse([sx - r * 0.34, sy - r * 0.34, sx + r * 0.34, sy + r * 0.34], fill=(244, 196, 72))
    elif kind == 'british':         # simplified Union Jack
        band(0, 1, (32, 48, 116))
        for v0, v1 in ((0, 0.16), (0.84, 1)):
            band(v0, v1, (240, 240, 244))
        pts = [pt(0, 0.42), pt(1, 0.42), pt(1, 0.58), pt(0, 0.58)]
        d.polygon(pts, fill=(240, 240, 244))
        pts = [pt(0.44, 0), pt(0.58, 0), pt(0.58, 1), pt(0.44, 1)]
        d.polygon(pts, fill=(240, 240, 244))
        pts = [pt(0, 0.45), pt(1, 0.45), pt(1, 0.55), pt(0, 0.55)]
        d.polygon(pts, fill=(196, 30, 46))
        pts = [pt(0.47, 0), pt(0.55, 0), pt(0.55, 1), pt(0.47, 1)]
        d.polygon(pts, fill=(196, 30, 46))
        for u0, v0, u1, v1 in ((0, 0, 0.44, 0.42), (0.58, 0, 1, 0.42), (0, 0.58, 0.44, 1), (0.58, 0.58, 1, 1)):
            d.line([pt(u0, v0), pt(u1, v1)], fill=(240, 240, 244), width=max(2, int(h * 0.07)))
    elif kind == 'pakistan':
        pts = [pt(0, 0), pt(0.25, 0), pt(0.25, 1), pt(0, 1)]
        d.polygon(pts, fill=(244, 244, 240))
        pts = [pt(0.25, 0), pt(1, 0), pt(1, 1), pt(0.25, 1)]
        d.polygon(pts, fill=(8, 84, 48))
        cx, cy = pt(0.62, 0.5); r = h * 0.30
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(244, 244, 240))
        d.ellipse([cx - r * 0.5, cy - r * 0.95, cx + r * 1.3, cy + r * 0.95], fill=(8, 84, 48))
        d.polygon(star_pts(cx + r * 0.95, cy - r * 0.55, r * 0.42), fill=(244, 244, 240))
    else:                            # bangladesh
        band(0, 1, (0, 106, 78))
        cx, cy = pt(0.45, 0.5); r = h * 0.32
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(244, 42, 65))
    # shading folds
    for i in range(1, 6):
        u = i / 6
        d.line([pt(u, 0), pt(u, 1)], fill=(0, 0, 0, 28), width=max(2, int(w * 0.02)))


# ---------------------------------------------------------------- people / vehicles
def draw_person(d, x, y, h, col, phase, skin=(176, 124, 92), dress=False):
    """Small low-poly walking figure; y = feet."""
    swing = math.sin(phase * 7.0) * h * 0.16
    hip_y = y - h * 0.48; sh_y = y - h * 0.82
    leg = _shade(col, 0.55)
    d.line([(x, hip_y), (x + swing, y)], fill=leg, width=max(3, int(h * 0.09)))
    d.line([(x, hip_y), (x - swing, y)], fill=_shade(leg, 0.8), width=max(3, int(h * 0.09)))
    if dress:
        d.polygon([(x - h * 0.20, y - h * 0.06), (x + h * 0.20, y - h * 0.06),
                   (x + h * 0.11, sh_y), (x - h * 0.11, sh_y)], fill=col)
    else:
        d.polygon([(x - h * 0.16, hip_y), (x + h * 0.16, hip_y),
                   (x + h * 0.13, sh_y), (x - h * 0.13, sh_y)], fill=col)
    d.line([(x - h * 0.13, sh_y + h * 0.04), (x - h * 0.13 - swing * 0.7, hip_y + h * 0.05)],
           fill=_shade(col, 0.85), width=max(3, int(h * 0.08)))
    d.line([(x + h * 0.13, sh_y + h * 0.04), (x + h * 0.13 + swing * 0.7, hip_y + h * 0.05)],
           fill=_shade(col, 0.85), width=max(3, int(h * 0.08)))
    r = h * 0.115
    d.ellipse([x - r, sh_y - 2 * r, x + r, sh_y], fill=skin)
    d.pieslice([x - r, sh_y - 2.15 * r, x + r, sh_y - 0.15 * r], 180, 360, fill=(30, 26, 24))


def draw_vehicle(d, kind, x, y, s, phase):
    """Side-view era vehicle; (x, y) = ground centre, s = scale (~width/300)."""
    if kind == 'cart':  # horse cart
        d.ellipse([x - 95 * s, y - 62 * s, x - 35 * s, y - 2 * s], outline=(90, 60, 36), width=max(3, int(7 * s)))
        d.ellipse([x + 30 * s, y - 62 * s, x + 90 * s, y - 2 * s], outline=(90, 60, 36), width=max(3, int(7 * s)))
        d.polygon([(x - 110 * s, y - 95 * s), (x + 105 * s, y - 95 * s), (x + 85 * s, y - 58 * s),
                   (x - 90 * s, y - 58 * s)], fill=(150, 96, 54))
        d.polygon([(x - 105 * s, y - 95 * s), (x - 60 * s, y - 150 * s), (x + 55 * s, y - 150 * s),
                   (x + 100 * s, y - 95 * s)], fill=(226, 204, 160))
        hx = x + 150 * s; bob = math.sin(phase * 7) * 4 * s
        d.polygon([(hx - 55 * s, y - 105 * s + bob), (hx + 45 * s, y - 112 * s + bob),
                   (hx + 60 * s, y - 72 * s + bob), (hx - 40 * s, y - 66 * s + bob)], fill=(120, 82, 52))
        d.polygon([(hx + 40 * s, y - 112 * s + bob), (hx + 88 * s, y - 138 * s + bob),
                   (hx + 100 * s, y - 112 * s + bob), (hx + 58 * s, y - 84 * s + bob)], fill=(110, 74, 46))
        for lx, sw in ((-40, 1), (-18, -1), (38, -1), (56, 1)):
            d.line([(hx + lx * s, y - 70 * s), (hx + (lx + sw * 16 * math.sin(phase * 7)) * s, y)],
                   fill=(96, 64, 40), width=max(3, int(8 * s)))
    elif kind in ('vintage_car', 'car'):
        body = (44, 44, 52) if kind == 'vintage_car' else (214, 60, 52)
        d.rounded_rectangle([x - 130 * s, y - 78 * s, x + 130 * s, y - 26 * s], radius=22 * s, fill=body)
        if kind == 'vintage_car':
            d.rounded_rectangle([x - 78 * s, y - 138 * s, x + 62 * s, y - 72 * s], radius=16 * s, fill=_shade(body, 1.15))
            d.rectangle([x - 64 * s, y - 128 * s, x - 6 * s, y - 84 * s], fill=(176, 206, 222))
            d.rectangle([x + 4 * s, y - 128 * s, x + 50 * s, y - 84 * s], fill=(176, 206, 222))
        else:
            d.polygon([(x - 84 * s, y - 74 * s), (x - 44 * s, y - 122 * s), (x + 52 * s, y - 122 * s),
                       (x + 96 * s, y - 74 * s)], fill=_shade(body, 1.1))
            d.polygon([(x - 66 * s, y - 80 * s), (x - 36 * s, y - 114 * s), (x - 4 * s, y - 114 * s),
                       (x - 4 * s, y - 80 * s)], fill=(176, 216, 234))
            d.polygon([(x + 4 * s, y - 80 * s), (x + 4 * s, y - 114 * s), (x + 44 * s, y - 114 * s),
                       (x + 78 * s, y - 80 * s)], fill=(176, 216, 234))
        for wx in (-82, 82):
            d.ellipse([x + (wx - 27) * s, y - 54 * s, x + (wx + 27) * s, y], fill=(26, 26, 30))
            d.ellipse([x + (wx - 11) * s, y - 38 * s, x + (wx + 11) * s, y - 16 * s], fill=(200, 204, 208))
    elif kind == 'rickshaw':
        d.ellipse([x - 105 * s, y - 58 * s, x - 47 * s, y], outline=(40, 40, 44), width=max(3, int(6 * s)))
        d.ellipse([x + 55 * s, y - 58 * s, x + 113 * s, y], outline=(40, 40, 44), width=max(3, int(6 * s)))
        d.polygon([(x - 118 * s, y - 88 * s), (x + 30 * s, y - 88 * s), (x + 18 * s, y - 52 * s),
                   (x - 104 * s, y - 52 * s)], fill=(226, 140, 40))
        d.pieslice([x - 128 * s, y - 178 * s, x + 42 * s, y - 40 * s], 180, 300, fill=(196, 40, 60))
        d.line([(x + 18 * s, y - 60 * s), (x + 84 * s, y - 30 * s)], fill=(60, 60, 64), width=max(3, int(6 * s)))
        draw_person(d, x + 52 * s, y - 6 * s, 118 * s, (60, 150, 110), phase)
    elif kind == 'boat':
        bob = math.sin(phase * 2.2) * 5 * s
        d.polygon([(x - 150 * s, y - 30 * s + bob), (x + 150 * s, y - 30 * s + bob),
                   (x + 105 * s, y + 16 * s + bob), (x - 105 * s, y + 16 * s + bob)], fill=(128, 84, 48))
        d.polygon([(x - 150 * s, y - 30 * s + bob), (x - 186 * s, y - 66 * s + bob),
                   (x - 118 * s, y - 44 * s + bob)], fill=(110, 70, 40))
        d.polygon([(x + 150 * s, y - 30 * s + bob), (x + 186 * s, y - 66 * s + bob),
                   (x + 118 * s, y - 44 * s + bob)], fill=(110, 70, 40))
        d.line([(x, y - 30 * s + bob), (x, y - 190 * s + bob)], fill=(90, 62, 38), width=max(3, int(7 * s)))
        d.polygon([(x + 6 * s, y - 186 * s + bob), (x + 6 * s, y - 44 * s + bob),
                   (x + 104 * s, y - 44 * s + bob)], fill=(244, 238, 222))


def draw_tree(d, x, y, h, col=(52, 128, 66), seed=1):
    rnd = random.Random(seed)
    d.polygon([(x - h * 0.045, y), (x + h * 0.045, y), (x + h * 0.02, y - h * 0.42),
               (x - h * 0.02, y - h * 0.42)], fill=(104, 74, 48))
    for _ in range(7):
        cx = x + rnd.uniform(-0.30, 0.30) * h; cy = y - h * rnd.uniform(0.55, 0.98)
        r = h * rnd.uniform(0.17, 0.27)
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=_shade(col, rnd.uniform(0.8, 1.18)))


# ---------------------------------------------------------------- buildings
def _dome(d, cx, base_y, r, col, finial=True):
    """Onion-ish dome sitting on base_y."""
    pts = []
    for i in range(25):
        a = math.pi * i / 24
        rr = r * (0.72 + 0.38 * math.sin(a) ** 0.7)
        pts.append((cx + rr * math.cos(a), base_y - r * 1.55 * math.sin(a) ** 0.85))
    d.polygon(pts, fill=col)
    d.polygon([(cx, base_y - r * 1.55)] + [(cx + (p[0] - cx) * 0.45, p[1]) for p in pts[12:]],
               fill=_shade(col, 1.14))
    if finial:
        d.line([(cx, base_y - r * 1.55), (cx, base_y - r * 1.95)], fill=(196, 158, 66),
               width=max(2, int(r * 0.07)))
        d.ellipse([cx - r * 0.09, base_y - r * 2.02, cx + r * 0.09, base_y - r * 1.84], fill=(226, 184, 84))


def _arch(d, cx, base_y, w, h, col):
    d.rectangle([cx - w / 2, base_y - h + w / 2, cx + w / 2, base_y], fill=col)
    d.pieslice([cx - w / 2, base_y - h, cx + w / 2, base_y - h + w], 180, 360, fill=col)


def draw_fort(d, cx, base_y, w, build, tint, era):
    """Lalbagh-style Mughal fort: curtain wall, corner bastions, south gate,
    three-domed mosque, domed tomb. build 0..1 raises walls then roofs."""
    brick = _shade((168, 92, 62), tint); brick_d = _shade(brick, 0.78); brick_l = _shade(brick, 1.14)
    plaster = _shade((240, 232, 214), tint); plaster_d = _shade(plaster, 0.84)
    wall_h = w * 0.37 * clamp(build / 0.55)
    roof = clamp((build - 0.45) / 0.55)
    x0, x1 = cx - w / 2, cx + w / 2
    depth = w * 0.16
    # inner courtyard buildings first (behind front wall)
    if build > 0.25:
        mh = w * 0.25 * clamp((build - 0.25) / 0.5)
        mx = cx - w * 0.27
        d.rectangle([mx - w * 0.17, base_y - wall_h * 0.55 - mh, mx + w * 0.17, base_y - wall_h * 0.55],
                    fill=plaster)
        for i, dx in enumerate((-0.11, 0.0, 0.11)):
            r = w * (0.075 if i == 1 else 0.058) * roof
            if r > 4:
                _dome(d, mx + dx * w, base_y - wall_h * 0.55 - mh, r, plaster_d)
        for dx in (-0.185, 0.185):  # minarets
            tx = mx + dx * w; th = mh * 1.5 * roof
            if th > 6:
                d.rectangle([tx - w * 0.016, base_y - wall_h * 0.55 - th, tx + w * 0.016,
                             base_y - wall_h * 0.55], fill=plaster_d)
                _dome(d, tx, base_y - wall_h * 0.55 - th, w * 0.026, plaster)
        # tomb (Pari Bibi) centre-right
        tx = cx + w * 0.20; th = w * 0.17 * clamp((build - 0.3) / 0.5)
        d.rectangle([tx - w * 0.13, base_y - wall_h * 0.5 - th, tx + w * 0.13, base_y - wall_h * 0.5],
                    fill=_shade((214, 196, 170), tint))
        if roof > 0.05:
            _dome(d, tx, base_y - wall_h * 0.5 - th, w * 0.095 * roof, _shade((196, 168, 128), tint))
            for dx in (-0.13, 0.13):
                _dome(d, tx + dx * w, base_y - wall_h * 0.5 - th, w * 0.04 * roof,
                      _shade((196, 168, 128), tint), finial=False)
    # side walls (isometric depth)
    d.polygon([(x0, base_y), (x0 + depth * 0.55, base_y - depth * 0.42),
               (x0 + depth * 0.55, base_y - depth * 0.42 - wall_h), (x0, base_y - wall_h)], fill=brick_d)
    d.polygon([(x1, base_y), (x1 - depth * 0.55, base_y - depth * 0.42),
               (x1 - depth * 0.55, base_y - depth * 0.42 - wall_h), (x1, base_y - wall_h)], fill=brick_d)
    # front curtain wall
    d.rectangle([x0, base_y - wall_h, x1, base_y], fill=brick)
    d.rectangle([x0, base_y - wall_h, x1, base_y - wall_h + w * 0.018], fill=brick_l)
    # brick courses + arched niches
    if wall_h > 30:
        for i in range(1, 5):
            yy = base_y - wall_h * i / 5
            d.line([(x0, yy), (x1, yy)], fill=_shade(brick, 0.88), width=max(2, int(w * 0.004)))
        for i in range(9):
            nx = x0 + w * (0.08 + i * 0.105)
            if abs(nx - cx) < w * 0.11:
                continue
            _arch(d, nx, base_y - wall_h * 0.12, w * 0.045, wall_h * 0.52, _shade(brick, 0.8))
    # battlements
    if build > 0.5:
        bw = w * 0.035
        for i in range(int(w / (bw * 1.7))):
            bx = x0 + i * bw * 1.7
            d.rectangle([bx, base_y - wall_h - bw * 0.8, bx + bw, base_y - wall_h], fill=brick_l)
    # corner bastions
    for bx in (x0 + w * 0.02, x1 - w * 0.02):
        bh = wall_h * 1.28; br = w * 0.055
        d.rectangle([bx - br, base_y - bh, bx + br, base_y], fill=_shade(brick, 0.94))
        d.ellipse([bx - br, base_y - bh - br * 0.5, bx + br, base_y - bh + br * 0.5], fill=brick_l)
        if roof > 0.1:
            _dome(d, bx, base_y - bh - br * 0.3, br * 0.95 * roof, brick_d, finial=False)
    # south gate
    gh = wall_h * 1.45; gw = w * 0.20
    d.rectangle([cx - gw / 2, base_y - gh, cx + gw / 2, base_y], fill=_shade(brick, 1.05))
    d.rectangle([cx - gw / 2, base_y - gh, cx + gw / 2, base_y - gh + w * 0.02], fill=brick_l)
    _arch(d, cx, base_y, gw * 0.52, gh * 0.72, (52, 36, 30))
    _arch(d, cx, base_y, gw * 0.40, gh * 0.64, (30, 22, 20))
    for dx in (-0.36, 0.36):
        _arch(d, cx + dx * gw, base_y - gh * 0.18, gw * 0.16, gh * 0.4, _shade(brick, 0.8))
    if roof > 0.05:
        _dome(d, cx, base_y - gh, gw * 0.30 * roof, plaster_d)
        for dx in (-0.42, 0.42):
            _dome(d, cx + dx * gw, base_y - gh, gw * 0.15 * roof, plaster_d, finial=False)
    # scaffolding while building
    if 0.03 < build < 0.97:
        sc = (120, 92, 60)
        for i in range(7):
            sx = x0 + w * (0.06 + i * 0.15)
            d.line([(sx, base_y), (sx, base_y - wall_h - w * 0.10)], fill=sc, width=max(2, int(w * 0.006)))
        for f in (0.35, 0.7, 1.0):
            yy = base_y - (wall_h + w * 0.10) * f
            d.line([(x0 + w * 0.04, yy), (x1 - w * 0.04, yy)], fill=sc, width=max(2, int(w * 0.005)))


def draw_palace(d, cx, base_y, w, build, tint, era, colour=(232, 170, 178), dome=True, columns=True):
    """Colonial / nawab palace: two storeys, colonnade, central dome, wings."""
    wall = _shade(colour, tint); wall_d = _shade(wall, 0.8); wall_l = _shade(wall, 1.1)
    h = w * 0.42 * clamp(build / 0.6); roof = clamp((build - 0.5) / 0.5)
    x0, x1 = cx - w / 2, cx + w / 2
    d.rectangle([x0, base_y - h, x1, base_y], fill=wall)
    d.rectangle([x0 - w * 0.02, base_y - h - w * 0.025, x1 + w * 0.02, base_y - h], fill=wall_l)
    if h > 40:
        for row, fy in enumerate((0.72, 0.34)):
            for i in range(9):
                wx = x0 + w * (0.07 + i * 0.107)
                _arch(d, wx, base_y - h * fy + h * 0.16, w * 0.045, h * 0.30, (70, 96, 116))
        d.line([(x0, base_y - h * 0.52), (x1, base_y - h * 0.52)], fill=wall_d, width=max(2, int(w * 0.008)))
    if columns and build > 0.55:
        for i in range(7):
            px = cx + (i - 3) * w * 0.085
            d.rectangle([px - w * 0.016, base_y - h * 0.98, px + w * 0.016, base_y], fill=_shade((246, 242, 232), tint))
    _arch(d, cx, base_y, w * 0.09, h * 0.42, (52, 40, 38))
    if dome and roof > 0.05:
        d.rectangle([cx - w * 0.13, base_y - h - w * 0.09 * roof, cx + w * 0.13, base_y - h], fill=wall)
        _dome(d, cx, base_y - h - w * 0.09 * roof, w * 0.11 * roof, _shade(colour, tint * 0.92))
        for dx in (-0.34, 0.34):
            _dome(d, cx + dx * w, base_y - h - w * 0.02, w * 0.05 * roof, wall_d, finial=False)


def draw_minar(d, cx, base_y, w, build, tint, era):
    """Shaheed-Minar-style monument: tall tapering pillars of rising height."""
    col = _shade((238, 236, 228), tint); col_d = _shade(col, 0.82)
    d.ellipse([cx - w * 0.46, base_y - w * 0.07, cx + w * 0.46, base_y + w * 0.07], fill=_shade((150, 170, 150), tint))
    heights = [0.34, 0.52, 0.78, 1.0, 0.66, 0.44, 0.28]
    for i, hf in enumerate(heights):
        px = cx + (i - 3) * w * 0.115
        ph = w * 0.95 * hf * clamp(build * 1.4 - i * 0.06)
        if ph < 6:
            continue
        lean = (i - 3) * w * 0.012
        d.polygon([(px - w * 0.035, base_y), (px + w * 0.035, base_y),
                   (px + lean + w * 0.012, base_y - ph), (px + lean - w * 0.012, base_y - ph)], fill=col)
        d.polygon([(px, base_y), (px + w * 0.035, base_y),
                   (px + lean + w * 0.012, base_y - ph), (px + lean, base_y - ph)], fill=col_d)
    if build > 0.8:  # red sun disc behind tallest pillar
        r = w * 0.10
        d.ellipse([cx - r, base_y - w * 0.86 - r, cx + r, base_y - w * 0.86 + r], fill=(222, 48, 60))


def draw_station(d, cx, base_y, w, build, tint, era):
    """Railway station: long shed roof, arched openings, platform, train hint."""
    wall = _shade((216, 196, 168), tint); roof_c = _shade((120, 130, 140), tint)
    h = w * 0.34 * clamp(build / 0.6); x0, x1 = cx - w / 2, cx + w / 2
    d.rectangle([x0, base_y - h, x1, base_y], fill=wall)
    if h > 30:
        for i in range(7):
            _arch(d, x0 + w * (0.09 + i * 0.135), base_y, w * 0.075, h * 0.78, (66, 58, 52))
    if build > 0.5:
        rh = w * 0.16 * clamp((build - 0.5) / 0.5)
        d.polygon([(x0 - w * 0.04, base_y - h), (cx, base_y - h - rh), (x1 + w * 0.04, base_y - h)], fill=roof_c)
        d.rectangle([cx - w * 0.05, base_y - h - rh - w * 0.07, cx + w * 0.05, base_y - h - rh * 0.4], fill=wall)
        _dome(d, cx, base_y - h - rh - w * 0.07, w * 0.045, roof_c, finial=False)


def draw_bridge(d, cx, base_y, w, build, tint, era):
    """Long truss/beam bridge over water with piers appearing as it builds."""
    steel = _shade((96, 116, 132), tint); deck_y = base_y - w * 0.30
    n = 7
    for i in range(n):
        px = cx - w / 2 + w * (i + 0.5) / n
        ph = (base_y - deck_y) * clamp(build * 1.5 - i * 0.08)
        if ph > 4:
            d.rectangle([px - w * 0.022, base_y - ph, px + w * 0.022, base_y], fill=_shade(steel, 0.8))
    seg = clamp(build / 0.8)
    d.rectangle([cx - w / 2, deck_y - w * 0.03, cx - w / 2 + w * seg, deck_y], fill=steel)
    for i in range(int(n * seg)):
        x_a = cx - w / 2 + w * i / n; x_b = cx - w / 2 + w * (i + 1) / n
        d.line([(x_a, deck_y), (x_b, deck_y - w * 0.13)], fill=steel, width=max(3, int(w * 0.008)))
        d.line([(x_a, deck_y - w * 0.13), (x_b, deck_y)], fill=steel, width=max(3, int(w * 0.008)))
    d.line([(cx - w / 2, deck_y - w * 0.13), (cx - w / 2 + w * seg, deck_y - w * 0.13)],
           fill=steel, width=max(3, int(w * 0.01)))


BUILDINGS = {'fort': draw_fort, 'palace': draw_palace, 'hall': draw_palace,
             'minar': draw_minar, 'station': draw_station, 'bridge': draw_bridge}


# ---------------------------------------------------------------- text overlays
def year_label(year, era_name):
    """Big yellow year + era name sprite (top of frame)."""
    big = text_sprite(str(year), int(118 * UI), color=(255, 206, 40), stroke=int(7 * UI),
                      stroke_color=(38, 28, 10), shadow=(0, 0, 0, 110))
    if not era_name:
        return big
    small = text_sprite(str(era_name), int(54 * UI), color=(255, 255, 255), stroke=int(4 * UI),
                        stroke_color=(20, 34, 30), shadow=(0, 0, 0, 100))
    w = max(big.width, small.width); h = big.height + small.height - int(18 * UI)
    cv = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    cv.alpha_composite(big, ((w - big.width) // 2, 0))
    cv.alpha_composite(small, ((w - small.width) // 2, big.height - int(18 * UI)))
    return cv


class Karaoke:
    """Word-by-word highlighted subtitle timed across the cue duration.
    Word weights ~ character count so long words hold slightly longer.
    Exact voice sync needs word timings; without them this is an even,
    length-weighted approximation across the cue."""

    def __init__(self, text, size=None, max_w=None):
        self.words = [w for w in str(text).split() if w]
        self.size = size or int(56 * UI)
        self.max_w = max_w or int(W * 0.90)
        self._layout()
        weights = [max(2.0, len(w)) for w in self.words]
        tot = sum(weights) or 1
        self.spans, acc = [], 0.0
        for wt in weights:
            self.spans.append((acc / tot, (acc + wt) / tot)); acc += wt
        self._cache = {}

    def _layout(self):
        f = get_font(self.size)
        space = f.getlength(' ')
        lines, cur, cur_w = [], [], 0.0
        for i, w in enumerate(self.words):
            ww = f.getlength(w)
            if cur and cur_w + space + ww > self.max_w:
                lines.append(cur); cur, cur_w = [], 0.0
            cur.append((i, w, ww)); cur_w += (space if len(cur) > 1 else 0) + ww
        if cur:
            lines.append(cur)
        self.lines = lines
        self.line_h = int(self.size * 1.34)
        self.height = self.line_h * len(lines) + int(36 * UI)

    def render(self, p):
        """p = 0..1 through the cue. Returns RGBA sprite (full width band)."""
        key = int(clamp(p) * 60)
        if key in self._cache:
            return self._cache[key]
        ss = 2
        f = get_font(self.size * ss); space = f.getlength(' ')
        cv = Image.new('RGBA', (W * ss, self.height * ss), (0, 0, 0, 0))
        d = ImageDraw.Draw(cv)
        d.rounded_rectangle([int(W * 0.035) * ss, 0, int(W * 0.965) * ss, self.height * ss],
                            radius=int(30 * UI) * ss, fill=(8, 18, 22, 168))
        for li, line in enumerate(self.lines):
            total = sum(ww for _, _, ww in line) * ss + space * (len(line) - 1)
            x = (W * ss - total) / 2
            y = int(18 * UI) * ss + li * self.line_h * ss + self.size * ss * 0.92
            for idx, w, ww in line:
                s0, s1 = self.spans[idx]
                if p >= s1:
                    col = (255, 255, 255, 255)
                elif p >= s0:
                    col = (255, 206, 40, 255)
                else:
                    col = (255, 255, 255, 150)
                d.text((x, y), w, font=f, fill=col, anchor='ls',
                       stroke_width=int(3 * UI) * ss, stroke_fill=(0, 0, 0, 200))
                x += ww * ss + space
        out = cv.resize((W, self.height), RES.LANCZOS)
        if len(self._cache) < 80:
            self._cache[key] = out
        return out


# ---------------------------------------------------------------- shot system
# Every cue picks a SHOT so the picture changes with the narration instead of
# one building sitting centre-frame for 120s. Rule: never repeat the same
# shot two cues in a row; change shot whenever the story beat changes.
SHOT_TYPES = ('exterior_era', 'aerial_establishing', 'construction', 'interior',
              'detail_closeup', 'street_life', 'riverfront', 'ruin_decay',
              'restoration', 'museum_today', 'map_context', 'night_lights',
              'summary_montage')


def _sky_ground(sc, tl, WW, HH, horizon=0.56, dark=0.0, ground=True):
    era = sc.era
    sky_t = _shade(era['sky'][0], 1 - dark * 0.72)
    sky_b = _shade(era['sky'][1], 1 - dark * 0.55)
    stops = [(0, sky_t), (horizon, sky_b)]
    if ground:
        stops += [(horizon + 0.01, _shade(era['ground'], 1 - dark * 0.6)),
                  (1, _shade(era['ground'], 0.82 - dark * 0.5))]
    img = vgrad(WW, HH, stops).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    if dark > 0.5:  # moon + stars
        rnd = random.Random(9)
        for _ in range(90):
            x, y = rnd.uniform(0, WW), rnd.uniform(0, HH * horizon * 0.9)
            r = rnd.uniform(1.5, 3.5) * UI
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 240, rnd.randint(90, 230)))
        mx, my = WW * 0.80, HH * 0.15
        add_glow(img, mx, my, 170 * UI, (240, 244, 220), 0.5)
        d = ImageDraw.Draw(img, 'RGBA')
        d.ellipse([mx - 46 * UI, my - 46 * UI, mx + 46 * UI, my + 46 * UI], fill=(246, 244, 226, 255))
        d.ellipse([mx - 18 * UI, my - 58 * UI, mx + 58 * UI, my + 34 * UI], fill=sky_t + (255,))
    else:
        sx, sy = WW * 0.80, HH * 0.16
        add_glow(img, sx, sy, 190 * UI, era['sun'], 0.55)
        d = ImageDraw.Draw(img, 'RGBA')
        d.ellipse([sx - 52 * UI, sy - 52 * UI, sx + 52 * UI, sy + 52 * UI], fill=era['sun'] + (255,))
        for i in range(6):
            cx = ((i * 0.23 + tl * 0.006) % 1.25 - 0.12) * WW
            cy = HH * (0.07 + 0.05 * (i % 3)); cw = WW * (0.13 + 0.03 * (i % 2))
            for dx, dy, r in ((-0.3, 0.1, 0.32), (0, -0.12, 0.42), (0.32, 0.08, 0.3)):
                d.ellipse([cx + dx * cw - r * cw, cy + dy * cw * 0.4 - r * cw * 0.42,
                           cx + dx * cw + r * cw, cy + dy * cw * 0.4 + r * cw * 0.42],
                          fill=(255, 255, 255, 215))
    if era['skyline'] > 0 and ground:
        rnd = random.Random(42)
        for i in range(int(26 * era['skyline'])):
            bx = rnd.uniform(0, WW); bw = rnd.uniform(34, 86) * UI
            bh = rnd.uniform(60, 260) * UI * era['skyline']
            col = _shade((150, 168, 182), rnd.uniform(0.8, 1.05) * (1 - dark * 0.55))
            d.rectangle([bx, HH * horizon - bh, bx + bw, HH * horizon], fill=col + (190,))
            if dark > 0.5:
                for _ in range(7):
                    wx, wy = bx + rnd.uniform(4, bw - 10), HH * horizon - rnd.uniform(8, bh)
                    d.rectangle([wx, wy, wx + 6 * UI, wy + 8 * UI], fill=(255, 214, 120, 235))
    return img, d


def _people_row(sc, d, WW, y, h, tl, n=7, x0=0.05, x1=0.95, seed=3):
    rnd = random.Random(seed + hash(sc.era_key) % 97)
    for i in range(n):
        px = rnd.uniform(x0, x1); direction = rnd.choice([-1, 1])
        speed = rnd.uniform(0.5, 1.0)
        x = ((px + direction * tl * 0.012 * speed) % 1.06 - 0.03) * WW
        draw_person(d, x, y + rnd.uniform(-8, 14) * UI, h * rnd.uniform(0.85, 1.1),
                    rnd.choice(sc.era['clothes']), tl * speed + px * 9,
                    dress=rnd.random() < 0.4)


def _scaffold(d, x0, x1, base_y, top_y, levels=4):
    sc = (122, 94, 62)
    n = max(3, int((x1 - x0) / (150 * UI)))
    for i in range(n + 1):
        sx = x0 + (x1 - x0) * i / n
        d.line([(sx, base_y), (sx, top_y)], fill=sc, width=max(3, int(7 * UI)))
    for f in range(levels + 1):
        yy = base_y - (base_y - top_y) * f / levels
        d.line([(x0, yy), (x1, yy)], fill=sc, width=max(3, int(6 * UI)))
        d.rectangle([x0, yy - 8 * UI, x1, yy], fill=(168, 132, 88))
    for i in range(n):
        xa = x0 + (x1 - x0) * i / n; xb = x0 + (x1 - x0) * (i + 1) / n
        d.line([(xa, base_y), (xb, top_y)], fill=_shade(sc, 0.85), width=max(2, int(4 * UI)))


def _brick_pile(d, x, y, s, rows=4):
    for r in range(rows):
        for i in range(rows - r + 2):
            bx = x + (i - (rows - r + 1) / 2) * 46 * s
            by = y - r * 20 * s
            d.rectangle([bx, by - 18 * s, bx + 42 * s, by], fill=(172, 96, 64),
                        outline=(120, 64, 42), width=max(1, int(2 * s)))


def _worker(d, x, y, h, col, phase, load=True):
    draw_person(d, x, y, h, col, phase)
    if load:  # basket of bricks on head
        by = y - h * 1.04
        d.polygon([(x - h * 0.20, by), (x + h * 0.20, by), (x + h * 0.14, by - h * 0.16),
                   (x - h * 0.14, by - h * 0.16)], fill=(150, 110, 66))
        for i in range(3):
            d.rectangle([x - h * 0.15 + i * h * 0.11, by - h * 0.24, x - h * 0.05 + i * h * 0.11,
                         by - h * 0.16], fill=(172, 96, 64))


def _flag_pole(sc, d, fx, base_y, HH, tl, hfrac=0.30):
    d.line([(fx, base_y), (fx, base_y - HH * hfrac)], fill=(96, 96, 102), width=max(3, int(7 * UI)))
    d.ellipse([fx - 8 * UI, base_y - HH * hfrac - 16 * UI, fx + 8 * UI, base_y - HH * hfrac],
              fill=(226, 184, 84))
    draw_flag(d, fx, base_y - HH * hfrac + 6 * UI, 190 * UI, HH * 0.052, sc.era['flag'], phase=tl)


def _shot_aerial(sc, tl, p, WW, HH):
    """Top-down plan view: courtyard walls, river, roads, trees, city blocks."""
    img = vgrad(WW, HH, [(0, (96, 150, 86)), (1, (78, 132, 72))]).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    rnd = random.Random(31)
    for _ in range(46):  # fields / plots
        x, y = rnd.uniform(0, WW), rnd.uniform(0, HH)
        w, h = rnd.uniform(90, 300) * UI, rnd.uniform(70, 220) * UI
        d.rectangle([x, y, x + w, y + h], fill=_shade((110, 162, 92), rnd.uniform(0.8, 1.2)) + (120,))
    # river sweeping along the bottom
    river = [(0, HH * 0.86), (WW * 0.3, HH * 0.80), (WW * 0.62, HH * 0.86), (WW, HH * 0.78),
             (WW, HH), (0, HH)]
    d.polygon(river, fill=sc.era['river'] + (255,))
    for i in range(30):
        rx = ((i * 0.161 + tl * 0.018) % 1.05) * WW
        ry = HH * (0.86 + 0.11 * ((i * 7) % 10) / 10)
        d.line([(rx, ry), (rx + WW * 0.04, ry)], fill=(255, 255, 255, 95), width=max(2, int(3 * UI)))
    for i in range(4):  # tiny boats from above
        bx = ((0.15 + i * 0.24 + tl * 0.008 * (1 + i % 2)) % 1.1 - 0.05) * WW
        by = HH * (0.88 + 0.035 * i)
        d.polygon([(bx - 44 * UI, by), (bx + 44 * UI, by), (bx + 26 * UI, by + 16 * UI),
                   (bx - 26 * UI, by + 16 * UI)], fill=(128, 84, 48))
        d.rectangle([bx - 12 * UI, by - 8 * UI, bx + 12 * UI, by + 6 * UI], fill=(244, 238, 222))
    # roads
    for pts in ([(0, HH * 0.30), (WW * 0.42, HH * 0.44), (WW, HH * 0.36)],
                [(WW * 0.18, 0), (WW * 0.30, HH * 0.5), (WW * 0.24, HH * 0.84)]):
        d.line(pts, fill=(88, 90, 96), width=int(34 * UI), joint='curve')
        d.line(pts, fill=(244, 240, 220), width=max(2, int(3 * UI)))
    # city blocks by era density
    for _ in range(int(90 * sc.era['skyline']) + 12):
        x, y = rnd.uniform(0, WW), rnd.uniform(0, HH * 0.72)
        if WW * 0.28 < x < WW * 0.72 and HH * 0.34 < y < HH * 0.68:
            continue
        w, h = rnd.uniform(36, 96) * UI, rnd.uniform(30, 80) * UI
        d.rectangle([x, y, x + w, y + h], fill=_shade((206, 196, 182), rnd.uniform(0.75, 1.1)))
        d.rectangle([x, y, x + w, y + 7 * UI], fill=(150, 140, 128))
    # the fort from above: curtain walls, courtyard, mosque/tomb roofs
    cx, cy = WW / 2, HH * 0.52
    fw, fh = WW * 0.56, HH * 0.30
    d.rectangle([cx - fw / 2 - 26 * UI, cy - fh / 2 - 26 * UI, cx + fw / 2 + 26 * UI, cy + fh / 2 + 26 * UI],
                fill=(120, 168, 96))
    wall = _shade((168, 92, 62), sc.tint)
    d.rectangle([cx - fw / 2, cy - fh / 2, cx + fw / 2, cy + fh / 2], fill=wall)
    d.rectangle([cx - fw / 2 + 30 * UI, cy - fh / 2 + 30 * UI, cx + fw / 2 - 30 * UI, cy + fh / 2 - 30 * UI],
                fill=(140, 182, 104))
    for bx, by in ((-0.5, -0.5), (0.5, -0.5), (-0.5, 0.5), (0.5, 0.5)):
        r = 44 * UI
        d.ellipse([cx + bx * fw - r, cy + by * fh - r, cx + bx * fw + r, cy + by * fh + r], fill=_shade(wall, 0.85))
    d.rectangle([cx - 52 * UI, cy + fh / 2 - 34 * UI, cx + 52 * UI, cy + fh / 2 + 40 * UI], fill=_shade(wall, 1.08))
    for dx, dy, r in ((-0.26, -0.12, 58), (-0.26, 0.14, 44), (0.16, -0.05, 66), (0.34, 0.16, 40)):
        x, y = cx + dx * fw, cy + dy * fh
        d.rectangle([x - r * 1.5, y - r * 1.1, x + r * 1.5, y + r * 1.1], fill=(240, 232, 214))
        d.ellipse([x - r, y - r, x + r, y + r], fill=(214, 196, 170))
        d.ellipse([x - r * 0.45, y - r * 0.45, x + r * 0.45, y + r * 0.45], fill=(196, 168, 128))
    for _ in range(70):  # tree canopies
        x, y = rnd.uniform(0, WW), rnd.uniform(0, HH * 0.8)
        r = rnd.uniform(16, 40) * UI
        d.ellipse([x - r, y - r, x + r, y + r], fill=_shade((56, 128, 68), rnd.uniform(0.8, 1.25)) + (235,))
    # soft cloud shadows drifting
    for i in range(3):
        x = ((i * 0.37 + tl * 0.01) % 1.3 - 0.15) * WW
        d.ellipse([x - 260 * UI, HH * (0.18 + 0.2 * i) - 90 * UI, x + 260 * UI, HH * (0.18 + 0.2 * i) + 90 * UI],
                  fill=(30, 60, 40, 42))
    return img


def _shot_construction(sc, tl, p, WW, HH):
    """Ground-level building site: rising wall, scaffolding, workers, crane."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.52)
    base_y = HH * 0.84
    d.rectangle([0, HH * 0.80, WW, HH], fill=_shade(sc.era['plaza'], 0.94) + (255,))
    build = lerp(sc.build_from, sc.build_to, smooth(p))
    # half-built fort behind, offset left and smaller
    BUILDINGS.get(sc.building, draw_fort)(d, WW * 0.40, base_y, WW * 0.98, build, sc.tint, sc.era_key)
    # foreground wall under construction, right side, bricks appearing
    wx0, wx1 = WW * 0.58, WW * 1.02
    wall_h = HH * (0.16 + 0.30 * build)
    brick = _shade((172, 96, 64), sc.tint)
    d.rectangle([wx0, base_y - wall_h, wx1, base_y], fill=brick)
    rows = int(wall_h / (26 * UI))
    for r in range(rows):
        yy = base_y - r * 26 * UI
        d.line([(wx0, yy), (wx1, yy)], fill=_shade(brick, 0.82), width=max(2, int(3 * UI)))
        off = 34 * UI if r % 2 else 0
        for i in range(8):
            xx = wx0 + off + i * 68 * UI
            d.line([(xx, yy - 26 * UI), (xx, yy)], fill=_shade(brick, 0.82), width=max(2, int(3 * UI)))
    # jagged unfinished top
    rnd = random.Random(5)
    for i in range(9):
        xx = wx0 + i * (wx1 - wx0) / 9
        hh = rnd.uniform(0, 54) * UI * (0.4 + build)
        d.rectangle([xx, base_y - wall_h - hh, xx + (wx1 - wx0) / 9 - 4 * UI, base_y - wall_h], fill=brick)
    _scaffold(d, wx0 - 30 * UI, wx1 - 10 * UI, base_y, base_y - wall_h - HH * 0.10, levels=5)
    # pulley crane lifting a brick bundle, swinging
    cxp = WW * 0.80; top = base_y - wall_h - HH * 0.20
    d.line([(cxp, base_y), (cxp, top)], fill=(110, 82, 54), width=max(4, int(10 * UI)))
    d.line([(cxp - 190 * UI, top + 30 * UI), (cxp + 60 * UI, top - 6 * UI)], fill=(110, 82, 54),
           width=max(4, int(9 * UI)))
    swing = math.sin(tl * 0.9) * 26 * UI
    lift = (0.5 + 0.5 * math.sin(tl * 0.55)) * HH * 0.10
    lx, ly = cxp - 170 * UI + swing, top + 26 * UI + HH * 0.13 - lift
    d.line([(cxp - 170 * UI, top + 24 * UI), (lx, ly)], fill=(70, 58, 44), width=max(2, int(4 * UI)))
    _brick_pile(d, lx, ly + 40 * UI, 0.85 * UI, rows=3)
    # workers: carrying, mixing mortar, on scaffold
    for i in range(6):
        px = 0.08 + i * 0.15
        x = ((px + tl * 0.010 * (1 if i % 2 else -1)) % 1.05 - 0.02) * WW
        _worker(d, x, HH * (0.885 + 0.025 * (i % 3)), 150 * UI, sc.era['clothes'][i % len(sc.era['clothes'])],
                tl + i * 2.1, load=(i % 3 != 2))
    for i, fx in enumerate((0.66, 0.86)):
        _worker(d, WW * fx, base_y - wall_h * 0.62, 118 * UI,
                sc.era['clothes'][(i + 2) % len(sc.era['clothes'])], tl * 0.4 + i, load=False)
    _brick_pile(d, WW * 0.16, HH * 0.92, 1.15 * UI, rows=5)
    _brick_pile(d, WW * 0.47, HH * 0.905, 0.9 * UI, rows=4)
    # mortar pit + water jars
    d.ellipse([WW * 0.30, HH * 0.895, WW * 0.44, HH * 0.93], fill=(150, 140, 128))
    d.ellipse([WW * 0.325, HH * 0.902, WW * 0.415, HH * 0.922], fill=(176, 168, 154))
    for i in range(3):
        jx = WW * (0.90 + i * 0.045)
        d.ellipse([jx - 24 * UI, HH * 0.885, jx + 24 * UI, HH * 0.93], fill=(156, 92, 60))
    # dust puffs
    for i in range(8):
        x = ((i * 0.17 + tl * 0.02) % 1.1 - 0.05) * WW
        y = HH * (0.80 + 0.05 * ((i * 3) % 4) / 4)
        r = (26 + 14 * math.sin(tl * 2 + i)) * UI
        d.ellipse([x - r, y - r * 0.5, x + r, y + r * 0.5], fill=(226, 204, 170, 60))
    return img


def _shot_interior(sc, tl, p, WW, HH):
    """Inside the building: arched hall, columns, era furniture/people.
    variant: court (throne/darbar) | barracks (beds) | mosque (prayer rows) |
             hall (generic)."""
    variant = sc.sp.get('variant', 'hall')
    wall_c = {'mughal': (236, 222, 196), 'british': (224, 214, 196), 'pakistan': (216, 220, 210),
               'bangladesh': (238, 230, 214), 'present': (240, 234, 220)}[sc.era_key]
    img = vgrad(WW, HH, [(0, _shade(wall_c, 0.82)), (0.62, wall_c),
                         (0.63, _shade((168, 128, 96), 1.0)), (1, (128, 94, 68))]).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    floor_y = HH * 0.63
    # back wall arches with daylight
    for i in range(5):
        ax = WW * (0.14 + i * 0.18)
        _arch(d, ax, floor_y, WW * 0.115, HH * 0.40, _shade(wall_c, 0.78))
        _arch(d, ax, floor_y, WW * 0.092, HH * 0.375, (196, 226, 238))
        d.line([(ax, floor_y - HH * 0.375), (ax, floor_y)], fill=_shade(wall_c, 0.7), width=max(3, int(6 * UI)))
        # light shaft
        d.polygon([(ax - WW * 0.04, floor_y - HH * 0.34), (ax + WW * 0.04, floor_y - HH * 0.34),
                   (ax + WW * 0.10, HH * 0.92), (ax - WW * 0.02, HH * 0.92)], fill=(255, 240, 190, 26))
    # ceiling beams + hanging lamps
    d.rectangle([0, 0, WW, HH * 0.10], fill=_shade(wall_c, 0.66))
    for i in range(4):
        bx = WW * (0.16 + i * 0.23)
        d.rectangle([bx - 16 * UI, 0, bx + 16 * UI, HH * 0.13], fill=(110, 80, 54))
        ly = HH * (0.20 + 0.012 * math.sin(tl * 1.6 + i))
        d.line([(bx, HH * 0.10), (bx, ly)], fill=(80, 66, 50), width=max(2, int(4 * UI)))
        add_glow(img, bx, ly + 26 * UI, 120 * UI, (255, 214, 130), 0.5)
        d = ImageDraw.Draw(img, 'RGBA')
        d.polygon([(bx - 30 * UI, ly + 44 * UI), (bx + 30 * UI, ly + 44 * UI), (bx + 12 * UI, ly),
                   (bx - 12 * UI, ly)], fill=(196, 158, 66))
        d.ellipse([bx - 13 * UI, ly + 30 * UI, bx + 13 * UI, ly + 56 * UI], fill=(255, 224, 150))
    # side columns (perspective framing)
    for fx, s in ((0.045, 1.25), (0.955, 1.25), (0.16, 0.8), (0.84, 0.8)):
        x = WW * fx; wcol = 54 * UI * s
        d.rectangle([x - wcol / 2, HH * 0.10, x + wcol / 2, HH * 0.94], fill=_shade(wall_c, 0.9))
        d.rectangle([x - wcol * 0.72, HH * 0.10, x + wcol * 0.72, HH * 0.16], fill=_shade(wall_c, 0.76))
        d.rectangle([x - wcol * 0.72, HH * 0.88, x + wcol * 0.72, HH * 0.94], fill=_shade(wall_c, 0.76))
    # tiled floor perspective lines
    for i in range(9):
        x = WW * (i / 8)
        d.line([(WW / 2 + (x - WW / 2) * 0.45, floor_y), (x, HH)], fill=(110, 82, 60, 160),
               width=max(2, int(3 * UI)))
    for f in (0.68, 0.76, 0.86, 0.97):
        d.line([(0, HH * f), (WW, HH * f)], fill=(110, 82, 60, 130), width=max(2, int(3 * UI)))
    if variant == 'court':
        # raised throne platform centre, courtiers either side
        d.polygon([(WW * 0.34, HH * 0.80), (WW * 0.66, HH * 0.80), (WW * 0.60, HH * 0.68),
                   (WW * 0.40, HH * 0.68)], fill=(150, 44, 52))
        d.polygon([(WW * 0.40, HH * 0.68), (WW * 0.60, HH * 0.68), (WW * 0.57, HH * 0.645),
                   (WW * 0.43, HH * 0.645)], fill=(196, 158, 66))
        tx, ty = WW / 2, HH * 0.645
        d.rectangle([tx - 62 * UI, ty - 150 * UI, tx + 62 * UI, ty], fill=(120, 36, 44))
        _arch(d, tx, ty - 60 * UI, 150 * UI, 190 * UI, (150, 44, 52))
        d.ellipse([tx - 30 * UI, ty - 268 * UI, tx + 30 * UI, ty - 208 * UI], fill=(226, 184, 84))
        draw_person(d, tx, ty - 6 * UI, 168 * UI, (238, 232, 214), 0.0)
        d.polygon([(tx - 26 * UI, ty - 196 * UI), (tx + 26 * UI, ty - 196 * UI), (tx + 14 * UI, ty - 236 * UI),
                   (tx - 14 * UI, ty - 236 * UI)], fill=(226, 184, 84))  # turban/crown hint
        for i, fx in enumerate((0.24, 0.32, 0.68, 0.76)):
            draw_person(d, WW * fx, HH * 0.86, 190 * UI, sc.era['clothes'][i % len(sc.era['clothes'])],
                        tl * 0.25 + i * 1.7, dress=(i % 2 == 0))
        for fx in (0.20, 0.80):  # standards
            d.line([(WW * fx, HH * 0.86), (WW * fx, HH * 0.42)], fill=(96, 72, 48), width=max(3, int(6 * UI)))
            draw_flag(d, WW * fx, HH * 0.42, 130 * UI, HH * 0.045, sc.era['flag'], phase=tl)
    elif variant == 'barracks':
        for row, fy in enumerate((0.655, 0.745)):
            for i in range(4):
                bx = WW * (0.13 + i * 0.21); bw, bh = WW * 0.17, HH * 0.055
                d.rectangle([bx, HH * fy, bx + bw, HH * fy + bh], fill=(96, 110, 84))
                d.rectangle([bx, HH * fy, bx + bw * 0.3, HH * fy + bh * 0.55], fill=(240, 238, 230))
                d.rectangle([bx + bw * 0.32, HH * fy + bh * 0.18, bx + bw, HH * fy + bh], fill=(120, 134, 102))
                for lx in (bx + 8 * UI, bx + bw - 14 * UI):
                    d.rectangle([lx, HH * fy + bh, lx + 7 * UI, HH * fy + bh + 26 * UI], fill=(70, 70, 74))
        for i, fx in enumerate((0.30, 0.55, 0.78)):
            draw_person(d, WW * fx, HH * 0.96, 205 * UI, (96, 110, 84), tl * 0.6 + i * 2.0)
        _flag_pole(sc, d, WW * 0.90, HH * 0.80, HH, tl, hfrac=0.34)
    elif variant == 'mosque':
        d.rectangle([WW * 0.16, HH * 0.70, WW * 0.84, HH * 0.94], fill=(30, 110, 84))
        d.rectangle([WW * 0.16, HH * 0.70, WW * 0.84, HH * 0.94], outline=(226, 184, 84), width=int(5 * UI))
        for row in range(3):
            for i in range(6):
                x = WW * (0.23 + i * 0.108); y = HH * (0.78 + row * 0.07)
                draw_person(d, x, y, 120 * UI, sc.era['clothes'][(i + row) % len(sc.era['clothes'])], 0.0)
    else:
        _people_row(sc, d, WW, HH * 0.90, 185 * UI, tl, n=6, seed=8)
    return img


def _shot_detail(sc, tl, p, WW, HH):
    """Extreme close-up: gate / dome / tomb / inscription filling the frame.
    variant: gate | dome | tomb | inscription."""
    variant = sc.sp.get('variant', 'gate')
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.60)
    base_y = HH * 0.90
    d.rectangle([0, HH * 0.86, WW, HH], fill=sc.era['plaza'] + (255,))
    brick = _shade((168, 92, 62), sc.tint)
    if variant == 'tomb':
        # Pari-Bibi-style domed tomb, huge, centred; visitors small at base
        tw = WW * 0.92; th = HH * 0.34
        x0 = WW / 2 - tw / 2
        body = _shade((222, 206, 182), sc.tint)
        d.rectangle([x0, base_y - th, x0 + tw, base_y], fill=body)
        for i in range(5):
            ax = x0 + tw * (0.14 + i * 0.18)
            _arch(d, ax, base_y, tw * 0.10, th * 0.72, _shade(body, 0.72))
            _arch(d, ax, base_y, tw * 0.075, th * 0.64, (64, 52, 46))
        d.rectangle([x0 - 18 * UI, base_y - th - 22 * UI, x0 + tw + 18 * UI, base_y - th], fill=_shade(body, 0.88))
        _dome(d, WW / 2, base_y - th - 20 * UI, tw * 0.30, _shade((206, 178, 138), sc.tint))
        for dx in (-0.40, 0.40):
            _dome(d, WW / 2 + dx * tw, base_y - th - 20 * UI, tw * 0.115, _shade((206, 178, 138), sc.tint),
                  finial=False)
        for dx in (-0.485, 0.485):  # corner turrets
            tx = WW / 2 + dx * tw
            d.rectangle([tx - 26 * UI, base_y - th * 1.12, tx + 26 * UI, base_y], fill=_shade(body, 0.94))
            _dome(d, tx, base_y - th * 1.12, 34 * UI, _shade((206, 178, 138), sc.tint), finial=False)
        # carved band + calligraphy-like strokes
        d.rectangle([x0, base_y - th * 0.88, x0 + tw, base_y - th * 0.78], fill=_shade(body, 0.84))
        rnd = random.Random(4)
        for i in range(26):
            xx = x0 + tw * (0.04 + i * 0.037)
            d.arc([xx, base_y - th * 0.875, xx + 30 * UI, base_y - th * 0.79], 200, 520,
                  fill=(120, 96, 70), width=max(2, int(4 * UI)))
        _people_row(sc, d, WW, HH * 0.945, 128 * UI, tl, n=5, seed=12)
    elif variant == 'dome':
        BUILDINGS.get(sc.building, draw_fort)(d, WW / 2, base_y + HH * 0.16, WW * 1.9, 1.0, sc.tint, sc.era_key)
        for i in range(7):  # pigeons bursting
            bx = WW * (0.3 + 0.06 * i) + math.sin(tl * 1.4 + i) * 30 * UI
            by = HH * (0.30 - 0.02 * i) + math.cos(tl * 2 + i) * 16 * UI
            flap = math.sin(tl * 11 + i * 2) * 12 * UI
            d.line([(bx - 24 * UI, by + flap), (bx, by), (bx + 24 * UI, by + flap)],
                   fill=(70, 76, 88), width=max(2, int(5 * UI)))
    elif variant == 'inscription':
        d.rectangle([WW * 0.08, HH * 0.30, WW * 0.92, HH * 0.88], fill=brick)
        for r in range(16):
            yy = HH * 0.30 + r * HH * 0.037
            d.line([(WW * 0.08, yy), (WW * 0.92, yy)], fill=_shade(brick, 0.82), width=max(2, int(3 * UI)))
        d.rounded_rectangle([WW * 0.20, HH * 0.40, WW * 0.80, HH * 0.72], radius=int(24 * UI),
                            fill=(240, 234, 220), outline=(150, 124, 92), width=int(6 * UI))
        rnd = random.Random(6)
        for row in range(4):
            yy = HH * (0.455 + row * 0.062)
            x = WW * 0.27
            while x < WW * 0.70:
                wlen = rnd.uniform(26, 64) * UI
                d.arc([x, yy - 20 * UI, x + wlen, yy + 16 * UI], 190, 540, fill=(90, 70, 52),
                      width=max(3, int(6 * UI)))
                x += wlen + 18 * UI
        draw_tree(d, WW * 0.10, HH * 0.92, 330 * UI, seed=21)
        draw_tree(d, WW * 0.93, HH * 0.92, 300 * UI, seed=22)
    else:  # gate, monumental
        gw, gh = WW * 0.86, HH * 0.58
        x0 = WW / 2 - gw / 2
        d.rectangle([x0, base_y - gh, x0 + gw, base_y], fill=_shade(brick, 1.04))
        for r in range(14):
            yy = base_y - r * gh / 14
            d.line([(x0, yy), (x0 + gw, yy)], fill=_shade(brick, 0.86), width=max(2, int(3 * UI)))
        d.rectangle([x0 - 20 * UI, base_y - gh - 26 * UI, x0 + gw + 20 * UI, base_y - gh], fill=_shade(brick, 1.14))
        _arch(d, WW / 2, base_y, gw * 0.46, gh * 0.78, (58, 40, 34))
        _arch(d, WW / 2, base_y, gw * 0.36, gh * 0.70, (28, 20, 18))
        d.rectangle([WW / 2 - gw * 0.18, base_y - gh * 0.70, WW / 2 + gw * 0.18, base_y], fill=(44, 30, 26))
        for dx in (-0.36, 0.36):
            _arch(d, WW / 2 + dx * gw, base_y - gh * 0.14, gw * 0.15, gh * 0.42, _shade(brick, 0.8))
            _arch(d, WW / 2 + dx * gw, base_y - gh * 0.62, gw * 0.12, gh * 0.24, (196, 226, 238))
        _dome(d, WW / 2, base_y - gh - 24 * UI, gw * 0.24, _shade((240, 232, 214), sc.tint))
        for dx in (-0.40, 0.40):
            _dome(d, WW / 2 + dx * gw, base_y - gh - 24 * UI, gw * 0.11, _shade((240, 232, 214), sc.tint),
                  finial=False)
        _flag_pole(sc, d, WW * 0.90, base_y, HH, tl, hfrac=0.42)
        _people_row(sc, d, WW, HH * 0.945, 140 * UI, tl, n=6, seed=14)
    return img


def _shot_street(sc, tl, p, WW, HH):
    """Era street in front: shops/houses, crowd, vehicles; building behind."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.50)
    build = lerp(sc.build_from, sc.build_to, smooth(p))
    BUILDINGS.get(sc.building, draw_fort)(d, WW * 0.50, HH * 0.66, WW * 0.72, build, sc.tint, sc.era_key)
    _flag_pole(sc, d, WW * 0.82, HH * 0.66, HH, tl, hfrac=0.26)
    # row of era shops/houses across the middle
    rnd = random.Random(17)
    shop_cols = [(226, 196, 160), (214, 170, 150), (196, 206, 196), (232, 214, 178), (206, 182, 196)]
    x = -20 * UI
    i = 0
    while x < WW:
        sw = rnd.uniform(200, 310) * UI; sh = rnd.uniform(360, 500) * UI
        base = HH * 0.815
        col = _shade(shop_cols[i % len(shop_cols)], 0.92)
        d.rectangle([x, base - sh, x + sw, base], fill=col)
        d.polygon([(x - 12 * UI, base - sh), (x + sw / 2, base - sh - 62 * UI), (x + sw + 12 * UI, base - sh)],
                  fill=_shade((150, 84, 60), 0.95))
        d.rectangle([x + sw * 0.12, base - sh * 0.42, x + sw * 0.88, base], fill=(70, 56, 48))
        # awning + sign board
        d.polygon([(x + sw * 0.06, base - sh * 0.46), (x + sw * 0.94, base - sh * 0.46),
                   (x + sw * 0.86, base - sh * 0.34), (x + sw * 0.14, base - sh * 0.34)],
                  fill=[(196, 60, 60), (40, 130, 110), (240, 160, 40), (70, 100, 180)][i % 4])
        d.rectangle([x + sw * 0.18, base - sh * 0.66, x + sw * 0.82, base - sh * 0.52], fill=(246, 240, 224))
        for s in range(4):
            sx = x + sw * (0.24 + s * 0.15)
            d.arc([sx, base - sh * 0.645, sx + 34 * UI, base - sh * 0.54], 200, 520,
                  fill=(90, 70, 52), width=max(2, int(4 * UI)))
        for wx in (0.22, 0.62):
            d.rectangle([x + sw * wx, base - sh * 0.92, x + sw * wx + 44 * UI, base - sh * 0.72],
                        fill=(150, 190, 210))
        x += sw + 14 * UI; i += 1
    # street + traffic + crowd (foreground, big)
    d.rectangle([0, HH * 0.80, WW, HH * 0.93], fill=(76, 78, 84))
    for i in range(12):
        dx = (i / 12 + (tl * 0.02) % (1 / 12)) * WW
        d.rectangle([dx, HH * 0.862, dx + WW * 0.035, HH * 0.87], fill=(244, 240, 220))
    veh = sc.vehicle if sc.vehicle not in ('auto', 'boat') else sc.era['vehicle']
    if veh == 'boat':
        veh = 'cart'
    vx = ((tl * 0.055) % 1.4 - 0.2) * WW
    draw_vehicle(d, veh, vx, HH * 0.925, 1.25 * UI, tl)
    vx2 = WW - ((tl * 0.04 + 0.4) % 1.4 - 0.2) * WW
    draw_vehicle(d, 'rickshaw' if sc.era_key in ('pakistan', 'bangladesh', 'present') else 'cart',
                 vx2, HH * 0.855, 0.8 * UI, tl + 3)
    _people_row(sc, d, WW, HH * 0.955, 168 * UI, tl, n=9, seed=19)
    for fx in (0.06, 0.94):
        draw_tree(d, WW * fx, HH * 0.83, 300 * UI, seed=int(fx * 100))
    return img


def _shot_riverfront(sc, tl, p, WW, HH):
    """River fills the lower half; boats big in front, building on far bank."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.46)
    build = lerp(sc.build_from, sc.build_to, smooth(p))
    # far bank strip + building
    d.rectangle([0, HH * 0.44, WW, HH * 0.54], fill=_shade(sc.era['ground'], 0.95) + (255,))
    BUILDINGS.get(sc.building, draw_fort)(d, WW * 0.46, HH * 0.545, WW * 0.80, build, sc.tint, sc.era_key)
    _flag_pole(sc, d, WW * 0.84, HH * 0.545, HH, tl, hfrac=0.24)
    for tx, ts, seed in sc.trees:
        if 0.18 < tx < 0.74:
            continue
        draw_tree(d, tx * WW, HH * 0.55, 190 * UI * ts, seed=seed)
    _people_row(sc, d, WW, HH * 0.565, 84 * UI, tl, n=6, seed=23)
    # ghat steps down to water
    for i in range(5):
        yy = HH * (0.545 + i * 0.016)
        d.rectangle([WW * (0.30 - i * 0.012), yy, WW * (0.62 + i * 0.012), yy + HH * 0.016],
                    fill=_shade((178, 164, 146), 1 - i * 0.07))
    # river
    d.rectangle([0, HH * 0.625, WW, HH], fill=sc.era['river'] + (255,))
    for i in range(40):
        rx = ((i * 0.137 + tl * 0.022 * (1 + i % 3)) % 1.1 - 0.05) * WW
        ry = HH * (0.65 + 0.32 * ((i * 7) % 10) / 10)
        d.line([(rx, ry), (rx + WW * 0.045, ry)], fill=(255, 255, 255, 90), width=max(2, int(3 * UI)))
    # big foreground boats with boatmen + cargo
    for i, (fy, s, sp) in enumerate(((0.72, 1.45, 0.030), (0.845, 1.8, -0.022), (0.665, 0.9, 0.045))):
        bx = ((0.25 + i * 0.33 + tl * sp) % 1.45 - 0.22) * WW
        draw_vehicle(d, 'boat', bx, HH * fy, s * UI, tl + i * 2)
        draw_person(d, bx - 70 * s * UI, HH * fy - 26 * s * UI, 96 * s * UI,
                    sc.era['clothes'][i % len(sc.era['clothes'])], tl + i)
        for c in range(3):
            d.ellipse([bx + (10 + c * 42) * s * UI, HH * fy - 58 * s * UI,
                       bx + (52 + c * 42) * s * UI, HH * fy - 22 * s * UI], fill=(196, 168, 120))
    return img


def _shot_ruin(sc, tl, p, WW, HH):
    """Abandoned: broken wall, vines, rubble, crows, dull light, no crowd."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.54, dark=0.35)
    base_y = HH * 0.82
    d.rectangle([0, HH * 0.78, WW, HH], fill=_shade((132, 150, 96), 0.9) + (255,))
    BUILDINGS.get(sc.building, draw_fort)(d, WW / 2, base_y, WW * 0.92,
                                          lerp(sc.build_from, sc.build_to, smooth(p)),
                                          CONDITION_TINT['ruined'], sc.era_key)
    # broken foreground wall chunk + rubble
    brick = _shade((158, 88, 60), 0.8)
    pts = [(WW * 0.02, base_y + HH * 0.10), (WW * 0.30, base_y + HH * 0.10),
           (WW * 0.30, base_y - HH * 0.06), (WW * 0.24, base_y - HH * 0.13),
           (WW * 0.17, base_y - HH * 0.05), (WW * 0.10, base_y - HH * 0.16),
           (WW * 0.02, base_y - HH * 0.09)]
    d.polygon(pts, fill=brick)
    for r in range(6):
        yy = base_y + HH * 0.10 - r * HH * 0.038
        d.line([(WW * 0.02, yy), (WW * 0.30, yy)], fill=_shade(brick, 0.8), width=max(2, int(3 * UI)))
    rnd = random.Random(27)
    for _ in range(42):
        x, y = rnd.uniform(0, WW), rnd.uniform(HH * 0.84, HH * 0.97)
        s = rnd.uniform(14, 52) * UI
        d.polygon([(x, y), (x + s, y - s * 0.4), (x + s * 1.3, y + s * 0.2), (x + s * 0.3, y + s * 0.35)],
                  fill=_shade((170, 120, 92), rnd.uniform(0.7, 1.05)))
    # vines crawling over walls
    for i in range(26):
        x = WW * rnd.uniform(0.06, 0.94); y0 = base_y - HH * rnd.uniform(0.05, 0.30)
        pts = [(x + math.sin(tl * 0.8 + i + k) * 8 * UI, y0 + k * HH * 0.035) for k in range(6)]
        d.line(pts, fill=(52, 110, 60), width=max(2, int(5 * UI)))
        for (lx, ly) in pts[::2]:
            r = rnd.uniform(12, 26) * UI
            d.ellipse([lx - r, ly - r * 0.7, lx + r, ly + r * 0.7],
                      fill=_shade((64, 132, 72), rnd.uniform(0.8, 1.2)))
    # wild grass tufts + a lone goat-like grazer (simple)
    for _ in range(60):
        x, y = rnd.uniform(0, WW), rnd.uniform(HH * 0.82, HH * 0.98)
        for k in range(3):
            d.line([(x, y), (x + (k - 1) * 10 * UI, y - rnd.uniform(24, 52) * UI)],
                   fill=(70, 140, 76), width=max(2, int(3 * UI)))
    # crows circling
    for i in range(6):
        a = tl * 0.5 + i * 1.05
        bx = WW / 2 + math.cos(a) * WW * 0.30
        by = HH * 0.30 + math.sin(a) * HH * 0.05
        flap = math.sin(tl * 8 + i * 2) * 10 * UI
        d.line([(bx - 26 * UI, by + flap), (bx, by), (bx + 26 * UI, by + flap)],
               fill=(34, 36, 42), width=max(2, int(5 * UI)))
    draw_tree(d, WW * 0.08, HH * 0.86, 360 * UI, col=(62, 116, 66), seed=33)
    draw_tree(d, WW * 0.94, HH * 0.86, 320 * UI, col=(62, 116, 66), seed=34)
    return img


def _shot_restoration(sc, tl, p, WW, HH):
    """Conservation work: scaffold, half-cleaned wall, workers, sign board."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.52)
    base_y = HH * 0.84
    d.rectangle([0, HH * 0.80, WW, HH], fill=sc.era['plaza'] + (255,))
    build = lerp(sc.build_from, sc.build_to, smooth(p))
    BUILDINGS.get(sc.building, draw_fort)(d, WW * 0.44, base_y, WW * 0.94, build,
                                          CONDITION_TINT['weathered'], sc.era_key)
    # cleaned patch growing on the wall (bright rectangle w/ soft edge)
    cw = WW * (0.10 + 0.30 * p)
    d.rectangle([WW * 0.30, base_y - HH * 0.20, WW * 0.30 + cw, base_y - HH * 0.03],
                fill=(196, 128, 92, 235))
    for r in range(7):
        yy = base_y - HH * 0.03 - r * HH * 0.024
        d.line([(WW * 0.30, yy), (WW * 0.30 + cw, yy)], fill=(160, 100, 70, 200), width=max(2, int(3 * UI)))
    _scaffold(d, WW * 0.24, WW * 0.72, base_y, base_y - HH * 0.34, levels=4)
    for i, fx in enumerate((0.34, 0.52, 0.66)):
        _worker(d, WW * fx, base_y - HH * (0.17 + 0.085 * (i % 2)), 122 * UI,
                sc.era['clothes'][i % len(sc.era['clothes'])], tl * 0.5 + i * 1.9, load=False)
    _people_row(sc, d, WW, HH * 0.915, 142 * UI, tl, n=5, seed=29)
    # sign board
    sx, sy = WW * 0.80, HH * 0.66
    d.line([(sx, HH * 0.88), (sx, sy)], fill=(96, 72, 48), width=max(4, int(8 * UI)))
    d.rounded_rectangle([sx - 150 * UI, sy - 96 * UI, sx + 150 * UI, sy + 10 * UI], radius=int(14 * UI),
                        fill=(246, 240, 224), outline=(120, 96, 70), width=int(5 * UI))
    for row in range(3):
        yy = sy - 70 * UI + row * 34 * UI
        x = sx - 118 * UI
        rnd = random.Random(row + 3)
        while x < sx + 78 * UI:
            wlen = rnd.uniform(24, 52) * UI
            d.arc([x, yy - 14 * UI, x + wlen, yy + 12 * UI], 200, 520, fill=(90, 70, 52),
                  width=max(2, int(5 * UI)))
            x += wlen + 14 * UI
    # wheelbarrow + brick stacks + ladder
    bx, by = WW * 0.16, HH * 0.90
    d.polygon([(bx - 80 * UI, by - 52 * UI), (bx + 80 * UI, by - 52 * UI), (bx + 52 * UI, by - 8 * UI),
               (bx - 52 * UI, by - 8 * UI)], fill=(90, 110, 96))
    d.ellipse([bx - 26 * UI, by - 26 * UI, bx + 26 * UI, by + 26 * UI], fill=(40, 40, 44))
    _brick_pile(d, bx, by - 44 * UI, 0.8 * UI, rows=3)
    _brick_pile(d, WW * 0.62, HH * 0.915, 1.0 * UI, rows=4)
    lx = WW * 0.76
    for off in (-26, 26):
        d.line([(lx + off * UI, base_y), (lx + off * UI - 60 * UI, base_y - HH * 0.30)],
               fill=(140, 104, 66), width=max(3, int(7 * UI)))
    for i in range(7):
        f = i / 6
        d.line([(lx - 26 * UI - 60 * UI * f, base_y - HH * 0.30 * f),
                (lx + 26 * UI - 60 * UI * f, base_y - HH * 0.30 * f)], fill=(140, 104, 66),
               width=max(2, int(5 * UI)))
    return img


def _shot_museum(sc, tl, p, WW, HH):
    """Museum interior: display cases, artifacts, visitors, rope barrier."""
    img = vgrad(WW, HH, [(0, (232, 224, 206)), (0.60, (240, 234, 220)),
                         (0.61, (176, 148, 118)), (1, (140, 114, 88))]).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    floor_y = HH * 0.61
    for i in range(4):  # arched windows
        ax = WW * (0.18 + i * 0.215)
        _arch(d, ax, floor_y, WW * 0.12, HH * 0.38, (206, 196, 178))
        _arch(d, ax, floor_y, WW * 0.095, HH * 0.355, (204, 232, 244))
    # framed paintings / old photos on wall
    for i, fx in enumerate((0.30, 0.52, 0.74)):
        x, y, w, h = WW * fx - 115 * UI, HH * 0.26, 230 * UI, 180 * UI
        d.rectangle([x - 10 * UI, y - 10 * UI, x + w + 10 * UI, y + h + 10 * UI], fill=(120, 90, 58))
        d.rectangle([x, y, x + w, y + h], fill=[(214, 196, 170), (196, 210, 204), (222, 206, 186)][i])
        BUILDINGS.get(sc.building, draw_fort)(d, x + w / 2, y + h * 0.92, w * 0.86, 1.0, 0.9, sc.era_key)
    # display cases with artifacts
    artifacts = ('cannon', 'sword', 'coins')
    for i, fx in enumerate((0.20, 0.50, 0.80)):
        cx = WW * fx; base = HH * 0.762; cw, ch = WW * 0.26, HH * 0.175
        d.rectangle([cx - cw / 2, base - ch * 0.42, cx + cw / 2, base], fill=(104, 80, 60))
        d.rectangle([cx - cw / 2, base - ch, cx + cw / 2, base - ch * 0.42], fill=(190, 224, 236, 120),
                    outline=(120, 140, 150), width=int(4 * UI))
        ay = base - ch * 0.46
        if artifacts[i] == 'cannon':
            d.polygon([(cx - 86 * UI, ay - 26 * UI), (cx + 92 * UI, ay - 52 * UI), (cx + 96 * UI, ay - 30 * UI),
                       (cx - 80 * UI, ay - 2 * UI)], fill=(52, 54, 60))
            for wx in (-52, 52):
                d.ellipse([cx + (wx - 30) * UI, ay - 34 * UI, cx + (wx + 30) * UI, ay + 26 * UI],
                          outline=(96, 72, 48), width=int(9 * UI))
        elif artifacts[i] == 'sword':
            d.line([(cx - 92 * UI, ay - 6 * UI), (cx + 78 * UI, ay - 74 * UI)], fill=(206, 214, 220),
                   width=int(13 * UI))
            d.line([(cx + 58 * UI, ay - 88 * UI), (cx + 92 * UI, ay - 44 * UI)], fill=(226, 184, 84),
                   width=int(11 * UI))
            d.ellipse([cx + 84 * UI, ay - 96 * UI, cx + 112 * UI, ay - 68 * UI], fill=(196, 44, 56))
        else:
            for r in range(3):
                for c in range(5 - r):
                    x = cx + (c - (4 - r) / 2) * 44 * UI; y = ay - 16 * UI - r * 30 * UI
                    d.ellipse([x - 20 * UI, y - 20 * UI, x + 20 * UI, y + 20 * UI], fill=(232, 190, 84),
                              outline=(176, 138, 52), width=int(3 * UI))
        # label card
        d.rectangle([cx - 56 * UI, base - ch * 0.36, cx + 56 * UI, base - ch * 0.36 + 34 * UI],
                    fill=(248, 246, 238))
        d.line([(cx - 40 * UI, base - ch * 0.36 + 12 * UI), (cx + 40 * UI, base - ch * 0.36 + 12 * UI)],
               fill=(120, 110, 96), width=max(2, int(4 * UI)))
        d.line([(cx - 28 * UI, base - ch * 0.36 + 24 * UI), (cx + 28 * UI, base - ch * 0.36 + 24 * UI)],
               fill=(150, 140, 124), width=max(2, int(4 * UI)))
    # rope barrier
    posts = [WW * f for f in (0.08, 0.36, 0.64, 0.92)]
    for x in posts:
        d.line([(x, HH * 0.905), (x, HH * 0.845)], fill=(150, 124, 72), width=max(4, int(8 * UI)))
        d.ellipse([x - 11 * UI, HH * 0.838, x + 11 * UI, HH * 0.86], fill=(226, 184, 84))
    for a, b in zip(posts, posts[1:]):
        pts = [(a + (b - a) * t, HH * 0.85 + math.sin(t * math.pi) * HH * 0.022) for t in
               [i / 16 for i in range(17)]]
        d.line(pts, fill=(170, 36, 48), width=max(4, int(9 * UI)))
    # visitors, one taking a photo
    _people_row(sc, d, WW, HH * 0.965, 175 * UI, tl, n=6, seed=37)
    vx = WW * 0.50
    draw_person(d, vx, HH * 0.975, 195 * UI, (240, 120, 60), 0.0)
    d.rectangle([vx + 34 * UI, HH * 0.975 - 205 * UI, vx + 72 * UI, HH * 0.975 - 150 * UI],
                fill=(30, 32, 38))
    d.rectangle([vx + 39 * UI, HH * 0.975 - 200 * UI, vx + 67 * UI, HH * 0.975 - 158 * UI],
                fill=(170, 210, 230))
    if int(tl * 2) % 4 == 0:
        add_glow(img, vx + 53 * UI, HH * 0.975 - 178 * UI, 90 * UI, (255, 255, 240), 0.8)
    return img


def _shot_map(sc, tl, p, WW, HH):
    """Parchment map: river, highlighted district, route, pin, building icon."""
    img = vgrad(WW, HH, [(0, (238, 228, 200)), (1, (226, 210, 176))]).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    rnd = random.Random(41)
    for _ in range(26):  # land patches
        x, y = rnd.uniform(0, WW), rnd.uniform(0, HH)
        r = rnd.uniform(60, 200) * UI
        d.ellipse([x - r, y - r * 0.6, x + r, y + r * 0.6],
                  fill=_shade((206, 220, 178), rnd.uniform(0.85, 1.1)) + (110,))
    # graticule
    for i in range(1, 8):
        d.line([(WW * i / 8, 0), (WW * i / 8, HH)], fill=(180, 164, 132, 90), width=2)
        d.line([(0, HH * i / 8), (WW, HH * i / 8)], fill=(180, 164, 132, 90), width=2)
    # river curve
    river_pts = [(WW * (0.06 + 0.10 * math.sin(t * 5.2)), HH * t) for t in
                 [i / 40 for i in range(41)]]
    d.line(river_pts, fill=(96, 160, 196), width=int(64 * UI), joint='curve')
    d.line(river_pts, fill=(140, 196, 224), width=int(40 * UI), joint='curve')
    # district blob highlighted
    cx, cy = WW * 0.56, HH * 0.52
    blob = []
    for i in range(28):
        a = i / 28 * math.pi * 2
        r = (0.30 + 0.05 * math.sin(a * 3 + 1.2)) * WW
        blob.append((cx + math.cos(a) * r, cy + math.sin(a) * r * 1.25))
    pulse = 0.5 + 0.5 * math.sin(tl * 3.2)
    d.polygon(blob, fill=(250, 206, 92, int(120 + 70 * pulse)))
    d.line(blob + [blob[0]], fill=(196, 120, 40), width=int(7 * UI), joint='curve')
    # roads + neighbouring towns
    for tx, ty in ((0.24, 0.24), (0.84, 0.30), (0.80, 0.78), (0.30, 0.82)):
        d.line([(cx, cy), (WW * tx, HH * ty)], fill=(190, 170, 140), width=int(16 * UI))
        d.line([(cx, cy), (WW * tx, HH * ty)], fill=(246, 240, 224), width=max(2, int(3 * UI)))
        d.ellipse([WW * tx - 17 * UI, HH * ty - 17 * UI, WW * tx + 17 * UI, HH * ty + 17 * UI],
                  fill=(150, 124, 92))
        d.ellipse([WW * tx - 8 * UI, HH * ty - 8 * UI, WW * tx + 8 * UI, HH * ty + 8 * UI],
                  fill=(246, 240, 224))
    # animated dashed route (departure / journey)
    route = [(cx, cy), (WW * 0.72, HH * 0.40), (WW * 0.86, HH * 0.26)]
    for seg in range(26):
        t0 = seg / 26
        if (t0 * 3 - tl * 0.35) % 1 > 0.55:
            continue
        def rp(t):
            # quadratic bezier through route points
            a, b, c = route
            return ((1 - t) ** 2 * a[0] + 2 * (1 - t) * t * b[0] + t * t * c[0],
                    (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * b[1] + t * t * c[1])
        d.line([rp(t0), rp(t0 + 1 / 26)], fill=(196, 44, 56), width=int(8 * UI))
    # building icon on the district + pin
    BUILDINGS.get(sc.building, draw_fort)(d, cx, cy + HH * 0.075, WW * 0.44, 1.0, sc.tint, sc.era_key)
    pin_y = cy - HH * 0.16 - abs(math.sin(tl * 2.4)) * 22 * UI
    d.polygon([(cx - 34 * UI, pin_y), (cx + 34 * UI, pin_y), (cx, pin_y + 74 * UI)], fill=(220, 44, 60))
    d.ellipse([cx - 38 * UI, pin_y - 66 * UI, cx + 38 * UI, pin_y + 10 * UI], fill=(220, 44, 60))
    d.ellipse([cx - 17 * UI, pin_y - 45 * UI, cx + 17 * UI, pin_y - 11 * UI], fill=(255, 255, 255))
    # compass
    comp_x, comp_y = WW * 0.86, HH * 0.86
    d.ellipse([comp_x - 62 * UI, comp_y - 62 * UI, comp_x + 62 * UI, comp_y + 62 * UI],
              outline=(150, 124, 92), width=int(4 * UI))
    d.polygon(star_pts(comp_x, comp_y, 54 * UI, n=4, inner=0.22), fill=(150, 124, 92))
    d.polygon(star_pts(comp_x, comp_y - 40 * UI, 20 * UI, n=4, inner=0.3), fill=(196, 44, 56))
    return img


def _shot_night(sc, tl, p, WW, HH):
    """Night: lit windows, lamps, moon, reflection in foreground water."""
    img, d = _sky_ground(sc, tl, WW, HH, horizon=0.58, dark=0.85)
    base_y = HH * 0.80
    d.rectangle([0, HH * 0.76, WW, HH * 0.86], fill=(52, 66, 58, 255))
    BUILDINGS.get(sc.building, draw_fort)(d, WW / 2, base_y, WW * 0.90,
                                          lerp(sc.build_from, sc.build_to, smooth(p)),
                                          sc.tint * 0.72, sc.era_key)
    # warm lit windows scattered on the facade
    rnd = random.Random(43)
    for _ in range(30):
        x = WW * rnd.uniform(0.14, 0.86); y = base_y - HH * rnd.uniform(0.03, 0.30)
        flick = 200 + int(45 * math.sin(tl * 7 + x))
        d.rectangle([x, y, x + 22 * UI, y + 32 * UI], fill=(255, 204, 110, flick))
    # string lights across the plaza
    for row, fy in enumerate((0.60, 0.66)):
        pts = [(WW * t, HH * fy + math.sin(t * math.pi) * HH * 0.035) for t in
               [i / 30 for i in range(31)]]
        d.line(pts, fill=(30, 34, 40), width=max(2, int(3 * UI)))
        for i in range(13):
            t = i / 12
            x, y = WW * t, HH * fy + math.sin(t * math.pi) * HH * 0.035
            col = [(255, 206, 92), (255, 120, 90), (120, 220, 180), (140, 180, 255)][(i + row) % 4]
            add_glow(img, x, y + 14 * UI, 44 * UI, col, 0.75)
            d = ImageDraw.Draw(img, 'RGBA')
            d.ellipse([x - 9 * UI, y + 4 * UI, x + 9 * UI, y + 24 * UI], fill=col + (255,))
    # street lamps
    for fx in (0.10, 0.90):
        x = WW * fx
        d.line([(x, HH * 0.86), (x, HH * 0.64)], fill=(40, 44, 50), width=max(4, int(8 * UI)))
        add_glow(img, x, HH * 0.625, 130 * UI, (255, 214, 130), 0.8)
        d = ImageDraw.Draw(img, 'RGBA')
        d.ellipse([x - 17 * UI, HH * 0.608, x + 17 * UI, HH * 0.642], fill=(255, 226, 160))
    _flag_pole(sc, d, WW * 0.82, base_y, HH, tl, hfrac=0.30)
    _people_row(sc, d, WW, HH * 0.855, 118 * UI, tl, n=5, seed=47)
    # foreground water with shimmering reflections
    d.rectangle([0, HH * 0.86, WW, HH], fill=(24, 52, 76, 255))
    for i in range(36):
        rx = ((i * 0.149 + tl * 0.012) % 1.05) * WW
        ry = HH * (0.88 + 0.10 * ((i * 7) % 10) / 10)
        col = [(255, 206, 92), (255, 150, 110), (170, 210, 240)][i % 3]
        d.line([(rx, ry), (rx + WW * 0.035, ry)], fill=col + (130,), width=max(2, int(4 * UI)))
    return img


def _shot_montage(sc, tl, p, WW, HH):
    """Summary: era panels side by side, each mini scene + flag + year."""
    panels = sc.sp.get('panels') or [
        dict(era='mughal', label='১৬৭৮'), dict(era='british', label='১৮৪৪'),
        dict(era='pakistan', label='১৯৪৭'), dict(era='present', label='আজ')]
    img = vgrad(WW, HH, [(0, (24, 44, 48)), (1, (12, 28, 34))]).convert('RGBA')
    d = ImageDraw.Draw(img, 'RGBA')
    n = len(panels)
    cols = 2 if n > 2 else n
    rows = math.ceil(n / cols)
    pad = 34 * UI
    pw = (WW - pad * (cols + 1)) / cols
    ph = (HH * 0.575 - pad * (rows + 1)) / rows
    top = HH * 0.155
    for i, pan in enumerate(panels):
        era = ERAS.get(pan.get('era', 'present'), ERAS['present'])
        reveal = clamp(p * n * 1.6 - i * 0.7)
        if reveal <= 0:
            continue
        cx0 = pad + (i % cols) * (pw + pad)
        cy0 = top + (i // cols) * (ph + pad)
        # panel sky/ground
        panel = vgrad(int(pw), int(ph), [(0, era['sky'][0]), (0.58, era['sky'][1]),
                                         (0.59, era['ground']), (1, _shade(era['ground'], 0.85))]).convert('RGBA')
        pd = ImageDraw.Draw(panel, 'RGBA')
        cond = pan.get('condition', era['condition'])
        BUILDINGS.get(sc.building, draw_fort)(pd, pw / 2, ph * 0.82, pw * 0.92,
                                              pan.get('build', 1.0), CONDITION_TINT.get(cond, 1.0),
                                              pan.get('era', 'present'))
        draw_flag(pd, pw * 0.76, ph * 0.16, pw * 0.20, ph * 0.085, era['flag'], phase=tl + i)
        pd.rectangle([pw * 0.76 - 3 * UI, ph * 0.16, pw * 0.76 + 3 * UI, ph * 0.82], fill=(96, 96, 102))
        for k in range(3):
            draw_person(pd, pw * (0.2 + 0.28 * k), ph * 0.90, ph * 0.16,
                        era['clothes'][k % len(era['clothes'])], tl + k + i, dress=(k == 1))
        # rounded frame + label
        frame = Image.new('RGBA', (int(pw), int(ph)), (0, 0, 0, 0))
        fd = ImageDraw.Draw(frame)
        fd.rounded_rectangle([0, 0, pw, ph], radius=int(30 * UI), fill=(255, 255, 255, 255))
        panel.putalpha(frame.split()[3])
        if reveal < 1:
            panel = fade(rs(panel, 0.7 + 0.3 * ease_back(reveal, 1.4)), reveal)
        blit(img, panel, cx0 + (pw - panel.width) / 2, cy0 + (ph - panel.height) / 2)
        d.rounded_rectangle([cx0, cy0, cx0 + pw, cy0 + ph], radius=int(30 * UI),
                            outline=(255, 206, 40, 255), width=int(5 * UI))
        lab = text_sprite(str(pan.get('label', '')), int(64 * UI), color=(255, 206, 40),
                          stroke=int(5 * UI), stroke_color=(30, 24, 8), shadow=(0, 0, 0, 120))
        blit(img, fade(lab, reveal), cx0 + pw / 2 - lab.width / 2, cy0 + ph - lab.height - 12 * UI)
    return img


SHOT_DRAW = {
    'aerial_establishing': _shot_aerial,
    'construction': _shot_construction,
    'interior': _shot_interior,
    'detail_closeup': _shot_detail,
    'street_life': _shot_street,
    'riverfront': _shot_riverfront,
    'ruin_decay': _shot_ruin,
    'restoration': _shot_restoration,
    'museum_today': _shot_museum,
    'map_context': _shot_map,
    'night_lights': _shot_night,
    'summary_montage': _shot_montage,
    # 'exterior_era' handled by HeritageScene._world_exterior (original shot)
}


# ---------------------------------------------------------------- scene
class HeritageScene(Scene):
    """One era beat of a heritage video. Configure via class attrs or spec dict."""
    spec = {}
    text = ''  # no caption plate; year label + karaoke instead

    def __init__(self, spec=None):
        sp = dict(self.spec); sp.update(spec or {})
        self.sp = sp
        self.era_key = sp.get('era', 'present')
        self.era = ERAS.get(self.era_key, ERAS['present'])
        self.building = sp.get('building', 'fort')
        self.build_from, self.build_to = sp.get('build', (1.0, 1.0))
        self.camera = sp.get('camera', 'orbit')
        self.condition = sp.get('condition', self.era['condition'])
        self.tint = CONDITION_TINT.get(self.condition, 1.0)
        self.focus = sp.get('focus', (0.5, 0.52))
        self.n_people = int(sp.get('people', 6))
        self.vehicle = sp.get('vehicle', 'auto')
        self.shot = sp.get('shot', 'exterior_era')
        if self.vehicle == 'auto':
            self.vehicle = self.era['vehicle']
        self.rnd = random.Random(sp.get('seed', 7))
        self.year_sprite = year_label(sp.get('year', ''), sp.get('era_name', '')) if sp.get('year') else None
        self.headline_sprite = (text_sprite(sp['headline'], int(92 * UI), color=(255, 255, 255),
                                            max_w=int(W * 0.9), stroke=int(6 * UI),
                                            stroke_color=(16, 40, 34), shadow=(0, 0, 0, 120))
                                if sp.get('headline') else None)
        self.badge_sprite = (make_plate(sp['badge'], grad=((10, 96, 60), (6, 64, 40)))
                             if sp.get('badge') else None)
        self.karaoke = Karaoke(sp['subtitle']) if sp.get('subtitle') else None
        self.people = [(self.rnd.uniform(0.06, 0.94), self.rnd.choice([-1, 1]),
                        self.rnd.uniform(0.5, 1.0), self.rnd.choice(self.era['clothes']),
                        self.rnd.random() < 0.4) for _ in range(self.n_people)]
        self.trees = [(self.rnd.uniform(0.03, 0.97), self.rnd.uniform(0.55, 1.0), self.rnd.randint(1, 999))
                      for _ in range(9)]
        super().__init__()

    # world is drawn on a canvas larger than the frame; camera crops it
    def _world(self, tl, p):
        fn = SHOT_DRAW.get(self.shot)
        if fn is None:  # exterior_era (default, backward compatible)
            return self._world_exterior(tl, p)
        return fn(self, tl, p, int(W * 1.30), int(H * 1.16))

    def _world_exterior(self, tl, p):
        WW, HH = int(W * 1.30), int(H * 1.16)
        era = self.era
        img = vgrad(WW, HH, [(0, era['sky'][0]), (0.55, era['sky'][1]),
                             (0.56, era['ground']), (1, _shade(era['ground'], 0.82))]).convert('RGBA')
        d = ImageDraw.Draw(img, 'RGBA')
        horizon = HH * 0.56
        # sun + clouds
        sx, sy = WW * 0.80, HH * 0.16
        add_glow(img, sx, sy, 190 * UI, era['sun'], 0.55)
        d = ImageDraw.Draw(img, 'RGBA')
        d.ellipse([sx - 52 * UI, sy - 52 * UI, sx + 52 * UI, sy + 52 * UI], fill=era['sun'] + (255,))
        for i in range(6):
            cx = ((i * 0.23 + tl * 0.006) % 1.25 - 0.12) * WW
            cy = HH * (0.07 + 0.05 * (i % 3)); cw = WW * (0.13 + 0.03 * (i % 2))
            for dx, dy, r in ((-0.3, 0.1, 0.32), (0, -0.12, 0.42), (0.32, 0.08, 0.3)):
                d.ellipse([cx + dx * cw - r * cw, cy + dy * cw * 0.4 - r * cw * 0.42,
                           cx + dx * cw + r * cw, cy + dy * cw * 0.4 + r * cw * 0.42],
                          fill=(255, 255, 255, 215))
        # distant skyline by era density
        if era['skyline'] > 0:
            rnd = random.Random(42)
            n = int(26 * era['skyline'])
            for i in range(n):
                bx = rnd.uniform(0, WW); bw = rnd.uniform(34, 86) * UI
                bh = rnd.uniform(60, 260) * UI * era['skyline']
                col = _shade((150, 168, 182), rnd.uniform(0.8, 1.05))
                d.rectangle([bx, horizon - bh, bx + bw, horizon], fill=col + (190,))
        for i in range(16):
            tx = (i + 0.5) / 16 * WW
            if 0.32 < tx / WW < 0.68:
                continue
            draw_tree(d, tx, horizon + 6 * UI, 150 * UI, col=(70, 130, 84), seed=100 + i)
        # plaza + road
        d.polygon([(WW * 0.06, HH * 0.80), (WW * 0.94, HH * 0.80), (WW * 1.0, HH * 0.90),
                   (0, HH * 0.90)], fill=era['plaza'] + (255,))
        d.rectangle([0, HH * 0.885, WW, HH * 0.925], fill=(74, 76, 82, 255))
        for i in range(14):
            dx = (i / 14 + (tl * 0.01) % (1 / 14)) * WW
            d.rectangle([dx, HH * 0.902, dx + WW * 0.03, HH * 0.908], fill=(244, 240, 220, 255))
        # river foreground
        d.rectangle([0, HH * 0.925, WW, HH], fill=era['river'] + (255,))
        for i in range(26):
            rx = ((i * 0.173 + tl * 0.02 * (1 + i % 3)) % 1.1 - 0.05) * WW
            ry = HH * (0.94 + 0.05 * ((i * 7) % 10) / 10)
            d.line([(rx, ry), (rx + WW * 0.035, ry)], fill=(255, 255, 255, 90), width=max(2, int(3 * UI)))
        # trees behind building
        for tx, ts, seed in self.trees:
            if 0.30 < tx < 0.70:
                continue
            draw_tree(d, tx * WW, HH * 0.80, 230 * UI * ts, seed=seed)
        # building
        build = lerp(self.build_from, self.build_to, smooth(p))
        base_y = HH * 0.775
        bw = WW * 0.88
        # soft ground shadow
        d.ellipse([WW / 2 - bw * 0.56, base_y - 26 * UI, WW / 2 + bw * 0.56, base_y + 44 * UI],
                  fill=(30, 50, 36, 70))
        BUILDINGS.get(self.building, draw_fort)(d, WW / 2, base_y, bw, build, self.tint, self.era_key)
        # flag pole beside gate (appears once mostly built)
        if build > 0.75:
            fx, fy = WW * 0.735, base_y
            d.line([(fx, fy), (fx, fy - HH * 0.30)], fill=(96, 96, 102), width=max(3, int(7 * UI)))
            d.ellipse([fx - 8 * UI, fy - HH * 0.30 - 16 * UI, fx + 8 * UI, fy - HH * 0.30], fill=(226, 184, 84))
            draw_flag(d, fx, fy - HH * 0.30 + 6 * UI, WW * 0.135, HH * 0.052, era['flag'], phase=tl)
        # foreground trees
        for tx, ts, seed in self.trees:
            if tx <= 0.30 or tx >= 0.70:
                draw_tree(d, tx * WW, HH * 0.845, 270 * UI * ts, seed=seed + 5)
        # people on plaza
        for px, direction, speed, col, dress in self.people:
            x = ((px + direction * tl * 0.012 * speed) % 1.06 - 0.03) * WW
            y = HH * (0.825 + 0.03 * speed)
            draw_person(d, x, y, 108 * UI * (0.8 + 0.3 * speed), col, tl * speed + px * 9, dress=dress)
        # vehicle: road for land vehicles, river for boat
        if self.vehicle and self.vehicle != 'none':
            vx = ((tl * 0.045) % 1.35 - 0.18) * WW
            if self.vehicle == 'boat':
                draw_vehicle(d, 'boat', WW - vx, HH * 0.972, 0.95 * UI, tl)
            else:
                draw_vehicle(d, self.vehicle, vx, HH * 0.918, 0.92 * UI, tl)
            if self.era_key in ('mughal', 'british'):
                draw_vehicle(d, 'boat', (WW * 0.30 + tl * 14 * UI) % (WW * 1.2) - WW * 0.1,
                             HH * 0.968, 0.8 * UI, tl + 2)
        # birds
        for i in range(5):
            bx = ((i * 0.19 + tl * 0.014) % 1.2 - 0.1) * WW
            by = HH * (0.20 + 0.03 * (i % 3)) + math.sin(tl * 2 + i) * 8 * UI
            flap = math.sin(tl * 9 + i * 2) * 9 * UI
            d.line([(bx - 20 * UI, by + flap), (bx, by), (bx + 20 * UI, by + flap)],
                   fill=(40, 52, 60, 200), width=max(2, int(4 * UI)))
        return img

    def render(self, tl):
        p = clamp(tl / max(0.1, self.dur))
        world = self._world(max(0.0, tl), p)
        WW, HH = world.size
        # camera: crop window moves/scales over the world
        if self.camera == 'zoom_in':
            z = lerp(1.0, 1.22, ease_io(p)); cx = lerp(0.5, self.focus[0], p); cy = lerp(0.5, self.focus[1], p)
        elif self.camera == 'zoom_out':
            z = lerp(1.22, 1.0, ease_io(p)); cx = lerp(self.focus[0], 0.5, p); cy = lerp(self.focus[1], 0.5, p)
        elif self.camera == 'aerial':
            z = lerp(1.18, 0.92, ease_io(p)); cx, cy = 0.5, lerp(0.52, 0.46, p)
        elif self.camera == 'pan':
            z = 1.12; cx = lerp(0.42, 0.58, ease_io(p)); cy = 0.5
        elif self.camera == 'still':
            z, cx, cy = 1.05, 0.5, 0.5
        else:  # orbit feel: slow lateral drift + gentle breathing zoom
            z = 1.10 + 0.05 * math.sin(p * math.pi)
            cx = 0.5 + 0.045 * math.sin(p * math.pi * 1.15)
            cy = 0.5 + 0.012 * math.sin(p * math.pi * 2)
        cw, ch = WW / z, HH / z
        # keep frame aspect: crop width from height ratio
        cw = min(WW, ch * W / H); ch = cw * H / W
        if ch > HH:
            ch = HH; cw = ch * W / H
        x0 = clamp(cx * WW - cw / 2, 0, WW - cw); y0 = clamp(cy * HH - ch / 2, 0, HH - ch)
        fr = world.crop((int(x0), int(y0), int(x0 + cw), int(y0 + ch))).resize((W, H), RES.BICUBIC)
        fr = fr.convert('RGBA')
        # era haze wash
        hz = Image.new('RGBA', (W, H), self.era['haze'] + (26,))
        fr.alpha_composite(hz)
        # badge top-left
        if self.badge_sprite is not None:
            b = rs(self.badge_sprite, 0.42)
            blit(fr, fade(b, clamp(tl / 0.5)), int(W * 0.03), int(H * 0.022))
        # year label top-centre, pop-in
        if self.year_sprite is not None:
            q = ease_back(clamp(tl / 0.55), 1.5)
            if q > 0.03:
                sp = fade(rs(self.year_sprite, max(0.05, q)), clamp(tl / 0.35))
                blit(fr, sp, W / 2 - sp.width / 2, int(H * 0.045))
        # headline (hook) first ~3.2s
        if self.headline_sprite is not None and tl < 3.4:
            a = clamp(tl / 0.4) * clamp((3.4 - tl) / 0.5)
            sp = fade(self.headline_sprite, a)
            blit(fr, sp, W / 2 - sp.width / 2, int(H * 0.30))
        # karaoke subtitle bottom (above platform UI zone)
        if self.karaoke is not None:
            sp = self.karaoke.render(clamp(p / float(self.sp.get('voice_frac', 0.82))))
            blit(fr, sp, 0, int(H * 0.815) - sp.height // 2)
        return fr.convert('RGB')


def make_heritage_scenes(specs):
    """Build SCENES list from spec dicts (one per SRT cue)."""
    out = []
    for i, sp in enumerate(specs):
        cls = type(f'HeritageScene{i + 1:02d}', (HeritageScene,), {'spec': dict(sp)})
        out.append(cls)
    return out


def heritage_thumbnail(spec, headline, badge=None, path=None):
    """1080x1920 thumbnail: era scene frame + big headline + badge."""
    clean = {k: v for k, v in spec.items() if k not in ('badge', 'year', 'era_name', 'subtitle', 'headline')}
    clean['camera'] = 'still'
    sc = HeritageScene(clean); sc.dur = 10.0
    fr = sc.render(6.0).convert('RGBA')
    d = ImageDraw.Draw(fr, 'RGBA')
    for i in range(40):
        yy = int(H * (0.60 + 0.40 * i / 40))
        d.rectangle([0, yy, W, yy + int(H * 0.011) + 1], fill=(6, 26, 22, int(190 * i / 40)))
    sp = text_sprite(headline, int(118 * UI), color=(255, 255, 255), max_w=int(W * 0.92),
                     stroke=int(8 * UI), stroke_color=(10, 44, 34), shadow=(0, 0, 0, 140))
    blit(fr, sp, W / 2 - sp.width / 2, int(H * 0.74))
    if badge:
        b = rs(make_plate(badge, grad=((10, 96, 60), (6, 64, 40))), 0.62)
        blit(fr, b, W / 2 - b.width / 2, int(H * 0.055))
    out = fr.convert('RGB')
    if path:
        out.save(path, quality=92)
    return out
