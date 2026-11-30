"""Robotic, AI, Tech & Sci-Fi video props.
Modular robot characters, glowing circuit backgrounds, HUD overlays, radar, neural nets, hologram cards."""
import math, random
from PIL import Image
from vc_core import *


def make_robot(h=440, body=(44, 62, 92), accent=(34, 211, 238), eye_color=(0, 245, 255),
               mood='normal', arm_l_deg=-15, arm_r_deg=20):
    """Stylized futuristic robot sprite with glowing visor, antenna, and articulated arms."""
    w = int(h * 0.85)
    c = C(w, h, 2)
    cx = w * 0.5
    # Antenna
    c.line([(cx, h * 0.14), (cx, h * 0.055)], (140, 165, 195, 255), h * 0.018)
    c.ell(cx, h * 0.048, h * 0.026, h * 0.026, accent + (255,))
    # Head
    hw, hh = h * 0.34, h * 0.24
    hx0, hy0 = cx - hw / 2, h * 0.13
    c.rrect(hx0, hy0, hx0 + hw, hy0 + hh, h * 0.055, body + (255,), outline=mul(body, 1.35) + (255,), width=h * 0.012)
    # Ear pods
    for sx in (-1, 1):
        c.rrect(cx + sx * hw * 0.50 - h * 0.022, hy0 + hh * 0.32,
                cx + sx * hw * 0.50 + h * 0.022, hy0 + hh * 0.68, h * 0.015, accent + (255,))
    # Visor screen
    vx0, vy0 = hx0 + hw * 0.12, hy0 + hh * 0.22
    vw, vh = hw * 0.76, hh * 0.56
    c.rrect(vx0, vy0, vx0 + vw, vy0 + vh, h * 0.028, (12, 20, 34, 255))
    # LED Eyes
    ey = vy0 + vh * 0.50
    for sx in (-1, 1):
        ex = cx + sx * vw * 0.22
        if mood == 'happy':
            c.line([(ex - vw * 0.10, ey + vh * 0.06), (ex, ey - vh * 0.12), (ex + vw * 0.10, ey + vh * 0.06)],
                   eye_color + (255,), h * 0.018)
        elif mood == 'alert':
            c.rrect(ex - vw * 0.11, ey - vh * 0.12, ex + vw * 0.11, ey + vh * 0.12, h * 0.01, (255, 70, 90, 255))
        elif mood == 'scan':
            c.rrect(vx0 + vw * 0.10, ey - vh * 0.07, vx0 + vw * 0.90, ey + vh * 0.07, h * 0.01, eye_color + (255,))
            break
        else:
            c.ell(ex, ey, vw * 0.11, vh * 0.24, eye_color + (255,))
            c.ell(ex - vw * 0.03, ey - vh * 0.06, vw * 0.035, vh * 0.07, (255, 255, 255, 255))

    # Neck
    c.rect(cx - h * 0.045, hy0 + hh, cx + h * 0.045, hy0 + hh + h * 0.04, (90, 112, 140, 255))

    # Arms
    ty0 = hy0 + hh + h * 0.035
    tw, th = h * 0.36, h * 0.30
    for side, deg in ((-1, arm_l_deg), (1, arm_r_deg)):
        sx0 = cx + side * (tw * 0.54)
        sy0 = ty0 + th * 0.18
        rad = math.radians(90 + side * deg)
        ex = sx0 + math.cos(rad) * h * 0.22 * (1 if side > 0 else -1) * 0.6 + side * h * 0.09
        ey2 = sy0 + math.sin(abs(rad)) * h * 0.20
        c.line([(sx0, sy0), (ex, ey2)], mul(body, 1.15) + (255,), h * 0.055)
        c.ell(sx0, sy0, h * 0.035, h * 0.035, accent + (255,))
        c.ell(ex, ey2, h * 0.038, h * 0.038, (180, 210, 235, 255))

    # Torso
    c.rrect(cx - tw / 2, ty0, cx + tw / 2, ty0 + th, h * 0.06, body + (255,), outline=mul(body, 1.35) + (255,), width=h * 0.012)
    # Chest core reactor
    cy_core = ty0 + th * 0.44
    c.ell(cx, cy_core, h * 0.068, h * 0.068, (14, 24, 42, 255), outline=accent + (255,), width=h * 0.012)
    c.ell(cx, cy_core, h * 0.034, h * 0.034, eye_color + (255,))
    # Status bars
    for k in range(3):
        bx = cx - h * 0.075 + k * h * 0.055
        c.rrect(bx, ty0 + th * 0.74, bx + h * 0.04, ty0 + th * 0.84, 4, accent + (255,))

    # Legs / hover thruster base
    ly0 = ty0 + th
    for sx in (-1, 1):
        lx = cx + sx * tw * 0.26
        c.rrect(lx - h * 0.048, ly0 - h * 0.01, lx + h * 0.048, ly0 + h * 0.18, h * 0.025, mul(body, 0.9) + (255,))
        c.rrect(lx - h * 0.065, ly0 + h * 0.15, lx + h * 0.065, ly0 + h * 0.21, h * 0.02, accent + (255,))

    im = c.out()
    # Add soft cyan glow around visor and core
    gl = glow(im.width, im.height, int(cx), int(cy_core), int(h * 0.16), eye_color, a=0.45, p=2.0)
    im.alpha_composite(gl)
    return with_shadow(im, blur=24, off=(0, 18), alpha=0.40, pad=50, color=(0, 15, 30))


def make_circuit_bg(w=None, h=None, base=(8, 16, 32), trace=(22, 120, 175), node=(34, 211, 238), seed=7):
    """Dark sci-fi circuit board background (RGB) ready for robotic/AI scenes."""
    w, h = w or W, h or H
    bg = vgrad(w, h, [(0, base), (0.55, mul(base, 1.35)), (1, (6, 12, 24))]).convert('RGBA')
    c = C(w, h, 1)
    rng = random.Random(seed)
    step = max(60, int(90 * UI))
    # Subtle grid
    for x in range(0, w, step):
        c.line([(x, 0), (x, h)], trace + (30,), 1, cap=False)
    for y in range(0, h, step):
        c.line([(0, y), (w, y)], trace + (30,), 1, cap=False)
    # Circuit traces with 45-degree bends
    for _ in range(28):
        x = rng.randrange(0, w, step); y = rng.randrange(0, h, step)
        pts = [(x, y)]
        for _ in range(rng.randint(2, 4)):
            dx = rng.choice([-2, -1, 0, 1, 2]) * step
            dy = rng.choice([-2, -1, 0, 1, 2]) * step
            x = max(0, min(w, x + dx)); y = max(0, min(h, y + dy))
            pts.append((x, y))
        c.line(pts, trace + (110,), max(2, int(3 * UI)))
        c.ell(pts[-1][0], pts[-1][1], 6 * UI, 6 * UI, node + (180,))
    bg.alpha_composite(c.out())
    add_glow(bg, int(w * 0.5), int(h * 0.42), int(min(w, h) * 0.55), node, a=0.18, p=2.2)
    return bg.convert('RGB')


def make_hud_frame(w=None, h=None, color=(34, 211, 238), label='SYS // ONLINE'):
    """Transparent sci-fi HUD corner brackets & telemetry overlay."""
    w, h = w or W, h or H
    c = C(w, h, 1)
    m = int(38 * UI); L = int(75 * UI); lw = max(3, int(4 * UI))
    col = color + (190,)
    # 4 corner brackets
    c.line([(m, m + L), (m, m), (m + L, m)], col, lw)
    c.line([(w - m - L, m), (w - m, m), (w - m, m + L)], col, lw)
    c.line([(m, h - m - L), (m, h - m), (m + L, h - m)], col, lw)
    c.line([(w - m - L, h - m), (w - m, h - m), (w - m, h - m - L)], col, lw)
    im = c.out()
    if label:
        ts = text_sprite(label, int(26 * UI), color, max_w=int(w * 0.5), align='left', shadow=False)
        im.alpha_composite(ts, (m + int(18 * UI), m + int(12 * UI)))
    return im


def make_radar(size=360, angle_deg=0, color=(34, 211, 238)):
    """Animated scanning radar disc (pass angle_deg = tl * 120)."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2; r = s * 0.44
    c.ell(cx, cy, r, r, (10, 26, 44, 200), outline=color + (200,), width=3)
    for k in (0.33, 0.66):
        c.ell(cx, cy, r * k, r * k, (0, 0, 0, 0), outline=color + (110,), width=2)
    c.line([(cx - r, cy), (cx + r, cy)], color + (90,), 2)
    c.line([(cx, cy - r), (cx, cy + r)], color + (90,), 2)
    # Sweep wedge
    a0 = math.radians(angle_deg); a1 = math.radians(angle_deg - 42)
    pts = [(cx, cy)] + [(cx + r * math.cos(lerp(a1, a0, i / 12)), cy + r * math.sin(lerp(a1, a0, i / 12))) for i in range(13)]
    c.apoly(pts, color + (105,))
    c.line([(cx, cy), (cx + r * math.cos(a0), cy + r * math.sin(a0))], color + (255,), 4)
    return c.out()


def make_neural_net(w=640, h=420, layers=(3, 5, 4, 2), pulse=0.0, node_col=(34, 211, 238), active_col=(244, 114, 182)):
    """Animated AI neural network diagram (pulse = tl % 1.0)."""
    c = C(w, h, 2)
    xs = [lerp(w * 0.12, w * 0.88, i / max(1, len(layers) - 1)) for i in range(len(layers))]
    coords = []
    for li, cnt in enumerate(layers):
        ys = [lerp(h * 0.18, h * 0.82, j / max(1, cnt - 1)) if cnt > 1 else h * 0.5 for j in range(cnt)]
        coords.append([(xs[li], y) for y in ys])
    # Connections
    for li in range(len(layers) - 1):
        for p0 in coords[li]:
            for p1 in coords[li + 1]:
                c.line([p0, p1], node_col + (75,), max(2, int(2.5 * UI)))
                # Moving signal dot
                t = (pulse + (li * 0.27)) % 1.0
                sx = lerp(p0[0], p1[0], t); sy = lerp(p0[1], p1[1], t)
                c.ell(sx, sy, 4 * UI, 4 * UI, active_col + (220,))
    # Nodes
    r = max(14, int(18 * UI))
    for li, pts in enumerate(coords):
        col = active_col if int(pulse * len(layers)) == li else node_col
        for (x, y) in pts:
            c.ell(x, y, r, r, (14, 26, 46, 255), outline=col + (255,), width=max(3, int(4 * UI)))
            c.ell(x, y, r * 0.45, r * 0.45, col + (255,))
    return c.out()


def make_holo_card(w, h, title, body='', accent=(34, 211, 238)):
    """Semi-transparent holographic data card."""
    c = C(w, h, 2)
    c.rrect(6, 6, w - 6, h - 6, int(22 * UI), (12, 28, 52, 210), outline=accent + (235,), width=max(3, int(4 * UI)))
    c.rect(24, int(22 * UI), w - 24, int(26 * UI), accent + (220,))
    im = c.out()
    t1 = text_sprite(title, int(42 * UI), accent, max_w=w - 56, align='left', shadow=False)
    im.alpha_composite(t1, (28, int(42 * UI)))
    if body:
        t2 = text_sprite(body, int(32 * UI), (225, 240, 255), max_w=w - 56, align='left', shadow=False)
        im.alpha_composite(t2, (28, int(42 * UI) + t1.height + int(18 * UI)))
    return with_shadow(im, blur=20, off=(0, 12), alpha=0.40, pad=36, color=(0, 40, 60))
