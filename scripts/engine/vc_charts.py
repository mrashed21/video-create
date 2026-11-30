"""Antialiased animated charts as RGBA sprites. p = reveal progress 0..1 (items stagger in)."""
import math
from vc_core import *

PALETTE = [(0, 150, 100), (228, 58, 70), (52, 122, 222), (240, 168, 36), (140, 90, 200), (30, 170, 190)]


def _stag(p, i, n, spread=0.45):
    s = i / max(n, 1) * spread
    return ease_out(clamp((p - s) / (1 - spread + 1e-6)))


def _num(v, fmt='{:g}', digits=None):
    t = fmt.format(round(v) if float(v).is_integer() or abs(v) >= 100 else round(v, 1))
    return to_bn_digits(t) if digits == 'bn' else t


def count_up(v, p, fmt='{:g}', digits=None):
    """text for a number that counts up with progress p"""
    return _num(v * ease_out(clamp(p)), fmt, digits)


def bar_chart(values, labels, w, h, p=1.0, colors=None, label_size=34, value_size=38, max_val=None, fmt='{:g}',
              digits=None, text_color=(40, 52, 60), axis_color=(150, 160, 168), bar_ratio=0.62):
    c = C(w, h, 2)
    n = len(values); mv = max_val or max(values) * 1.15
    colors = colors or PALETTE
    bottom = h - label_size * 1.9; top = value_size * 1.5
    slot = w / n; bw = slot * bar_ratio
    c.rect(0, bottom, w, bottom + 3, tuple(axis_color) + (255,))
    for i, v in enumerate(values):
        e = _stag(p, i, n)
        bh = (bottom - top) * (v / mv) * e
        x0 = i * slot + (slot - bw) / 2
        if bh > 1:
            c.rrect(x0, bottom - bh, x0 + bw, bottom, min(16, bw / 3), tuple(colors[i % len(colors)]) + (255,))
            c.text((x0 + bw / 2, bottom - bh - value_size * 0.35), _num(v * e, fmt, digits), value_size, tuple(text_color) + (255,), anchor='ms')
        c.text((x0 + bw / 2, bottom + label_size * 1.35), labels[i], label_size, tuple(text_color) + (255,), anchor='ms')
    return c.out()


def line_chart(values, w, h, p=1.0, color=(52, 122, 222), labels=None, label_size=30, fill=True, markers=True,
               grid=True, max_val=None, min_val=0, text_color=(40, 52, 60)):
    c = C(w, h, 2)
    n = len(values); lo = min_val if min_val is not None else min(values); hi = max_val or max(values) * 1.1
    left, right = 14, w - 14; bottom = h - (label_size * 1.9 if labels else 10); top = 14
    pts = [(left + (right - left) * i / max(n - 1, 1), bottom - (bottom - top) * (v - lo) / (hi - lo)) for i, v in enumerate(values)]
    if grid:
        for g in range(5):
            yy = top + (bottom - top) * g / 4
            c.rect(0, yy, w, yy + 1.5, (225, 230, 234, 255))
    sp = spline(pts, 14) if n > 2 else pts
    m = max(1, int((len(sp) - 1) * ease_io(clamp(p))))
    line = sp[:m + 1]
    if fill and len(line) > 1:
        c.apoly(line + [(line[-1][0], bottom), (line[0][0], bottom)], tuple(color) + (70,))
    if len(line) > 1:
        c.line(line, tuple(color) + (255,), 7)
    for i, (x, y) in enumerate(pts):
        if markers and x <= line[-1][0] + 0.5:
            c.ell(x, y, 11, 11, (255, 255, 255, 255), outline=tuple(color) + (255,), width=5)
        if labels and i < len(labels):
            c.text((x, bottom + label_size * 1.35), labels[i], label_size, tuple(text_color) + (255,), anchor='ms')
    return c.out()


def donut_chart(values, w, h, p=1.0, colors=None, hole=0.58, gap_deg=2.0, start=-90):
    c = C(w, h, 2); ss = c.ss
    tot = float(sum(values)); cx, cy = w / 2, h / 2; r = min(w, h) / 2 - 4
    colors = colors or PALETTE
    sweep = 360 * ease_out(clamp(p)); a0 = start; used = 0
    for i, v in enumerate(values):
        span = 360 * v / tot
        take = max(0.0, min(span, sweep - used))
        if take > 0.2:
            c.d.pieslice([(cx - r) * ss, (cy - r) * ss, (cx + r) * ss, (cy + r) * ss], a0, a0 + take - (gap_deg if take >= span - 0.01 else 0),
                         fill=tuple(colors[i % len(colors)]) + (255,))
        a0 += span; used += span
    rr = r * hole
    c.d.ellipse([(cx - rr) * ss, (cy - rr) * ss, (cx + rr) * ss, (cy + rr) * ss], fill=(0, 0, 0, 0))
    return c.out()
