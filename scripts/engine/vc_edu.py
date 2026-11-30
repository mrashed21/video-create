"""General Educational props (science, math, business, history, explainers).
Whiteboard, lightbulb, atom, rotating gear, flowchart arrow, check/cross badges, timeline node."""
import math
from vc_core import *


def make_lightbulb(size=260, lit=1.0, color=(255, 210, 55)):
    """Idea lightbulb sprite with optional warm glow (lit in 0..1)."""
    s = int(size); c = C(s, s, 2); cx = s * 0.5
    bulb_col = mixc((210, 220, 232), color, clamp(lit))
    c.ell(cx, s * 0.38, s * 0.24, s * 0.25, bulb_col + (255,), outline=(60, 72, 88, 255), width=max(3, int(s * 0.02)))
    c.rrect(cx - s * 0.12, s * 0.58, cx + s * 0.12, s * 0.74, s * 0.03, (148, 163, 184, 255))
    for k in range(3):
        yy = s * (0.62 + k * 0.04)
        c.line([(cx - s * 0.11, yy), (cx + s * 0.11, yy)], (71, 85, 105, 255), max(2, int(s * 0.014)))
    c.rrect(cx - s * 0.07, s * 0.74, cx + s * 0.07, s * 0.80, s * 0.02, (71, 85, 105, 255))
    # Rays when lit
    if lit > 0.2:
        for deg in (-150, -120, -90, -60, -30, 0, 180):
            a = math.radians(deg)
            c.line([(cx + s * 0.30 * math.cos(a), s * 0.38 + s * 0.30 * math.sin(a)),
                    (cx + s * (0.36 + 0.08 * lit) * math.cos(a), s * 0.38 + s * (0.36 + 0.08 * lit) * math.sin(a))],
                   color + (int(255 * lit),), max(3, int(s * 0.022)))
    im = c.out()
    if lit > 0.1:
        im.alpha_composite(glow(s, s, int(cx), int(s * 0.38), int(s * 0.42), color, a=0.45 * lit, p=2.0))
    return with_shadow(im, blur=16, off=(0, 12), alpha=0.25, pad=32)


def make_atom(size=300, phase=0.0, accent=(59, 130, 246), core=(244, 63, 94)):
    """Animated science atom with orbiting electrons."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2; rx, ry = s * 0.40, s * 0.16
    for k in range(3):
        rot = math.radians(k * 60)
        pts = []
        for i in range(49):
            th = i * 2 * math.pi / 48
            x0, y0 = rx * math.cos(th), ry * math.sin(th)
            pts.append((cx + x0 * math.cos(rot) - y0 * math.sin(rot), cy + x0 * math.sin(rot) + y0 * math.cos(rot)))
        c.line(pts, accent + (190,), max(3, int(s * 0.016)), cap=False)
        # Electron dot
        et = phase * 2 * math.pi + k * 2.1
        ex0, ey0 = rx * math.cos(et), ry * math.sin(et)
        ex = cx + ex0 * math.cos(rot) - ey0 * math.sin(rot)
        ey = cy + ex0 * math.sin(rot) + ey0 * math.cos(rot)
        c.ell(ex, ey, s * 0.036, s * 0.036, accent + (255,))
    c.ell(cx, cy, s * 0.085, s * 0.085, core + (255,))
    return with_shadow(c.out(), blur=14, off=(0, 10), alpha=0.25, pad=24)


def make_gear(size=220, teeth=10, color=(99, 102, 241), angle_deg=0):
    """Rotating mechanical gear for process/engineering explainers."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2
    r_out, r_in = s * 0.44, s * 0.34
    pts = []
    for i in range(teeth * 2):
        a0 = math.radians(angle_deg + i * 180 / teeth)
        a1 = math.radians(angle_deg + (i + 0.55) * 180 / teeth)
        r = r_out if i % 2 == 0 else r_in
        pts.append((cx + r * math.cos(a0), cy + r * math.sin(a0)))
        pts.append((cx + r * math.cos(a1), cy + r * math.sin(a1)))
    c.poly(pts, color + (255,))
    c.ell(cx, cy, s * 0.16, s * 0.16, (255, 255, 255, 255), outline=mul(color, 0.75) + (255,), width=max(3, int(s * 0.025)))
    return with_shadow(c.out(), blur=12, off=(0, 8), alpha=0.24, pad=22)


def make_whiteboard(w=840, h=520, title='', bullets=None, accent=(14, 132, 94)):
    """Classroom/explainer whiteboard with header & bullet points."""
    c = C(w, h, 2)
    c.rrect(8, 8, w - 8, h - 8, int(22 * UI), (255, 255, 255, 255), outline=(148, 163, 184, 255), width=max(5, int(7 * UI)))
    c.rect(24, int(92 * UI), w - 24, int(96 * UI), accent + (255,))
    im = c.out()
    if title:
        ts = text_sprite(title, int(42 * UI), accent, max_w=w - 72, align='left', shadow=False)
        im.alpha_composite(ts, (36, int(26 * UI)))
    y = int(122 * UI)
    for b in (bullets or []):
        bs = text_sprite('•  ' + b, int(34 * UI), (30, 41, 59), max_w=w - 84, align='left', shadow=False)
        im.alpha_composite(bs, (42, y))
        y += bs.height + int(22 * UI)
    return with_shadow(im, blur=22, off=(0, 16), alpha=0.26, pad=40)


def make_badge_check(size=120, ok=True):
    """Green checkmark or red cross circle badge."""
    s = int(size); c = C(s, s, 2); cx = cy = s / 2; r = s * 0.44
    col = (22, 163, 74) if ok else (239, 68, 68)
    c.ell(cx, cy, r, r, col + (255,))
    if ok:
        c.line([(cx - r * 0.42, cy + r * 0.02), (cx - r * 0.10, cy + r * 0.34), (cx + r * 0.46, cy - r * 0.32)],
               (255, 255, 255, 255), max(4, int(s * 0.09)))
    else:
        c.line([(cx - r * 0.34, cy - r * 0.34), (cx + r * 0.34, cy + r * 0.34)], (255, 255, 255, 255), max(4, int(s * 0.09)))
        c.line([(cx + r * 0.34, cy - r * 0.34), (cx - r * 0.34, cy + r * 0.34)], (255, 255, 255, 255), max(4, int(s * 0.09)))
    return with_shadow(c.out(), blur=10, off=(0, 6), alpha=0.25, pad=18)


def make_arrow(length=220, color=(37, 99, 235), direction='right'):
    """Clean flowchart connector arrow."""
    L = int(length); h = max(60, int(L * 0.36))
    c = C(L, h, 2)
    cy = h / 2
    c.line([(16, cy), (L - h * 0.42, cy)], color + (255,), max(8, int(h * 0.20)))
    c.poly([(L - 10, cy), (L - h * 0.52, cy - h * 0.36), (L - h * 0.52, cy + h * 0.36)], color + (255,))
    im = c.out()
    rot = {'right': 0, 'down': -90, 'left': 180, 'up': 90}.get(direction, 0)
    return im.rotate(rot, expand=True) if rot else im
