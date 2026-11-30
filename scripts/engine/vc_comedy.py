"""Funny & Comedy video props + motion helpers.
Cartoon faces/expressions, comic speech bubbles, starbursts, meme badges, punch-shake, squash & stretch."""
import math
from PIL import Image, ImageChops
from vc_core import *


def make_cartoon_face(size=320, mood='happy', skin=(255, 224, 130), outline=(35, 28, 42)):
    """Expressive stylized cartoon face.
    mood: 'happy' | 'laugh' | 'shocked' | 'angry' | 'confused' | 'cool' | 'sweat'."""
    s = int(size)
    c = C(s, s, 2)
    cx, cy, r = s * 0.5, s * 0.52, s * 0.40
    # Base face + warm cheek highlight
    c.ell(cx, cy, r, r, skin + (255,), outline=outline + (255,), width=s * 0.025)
    c.apoly([(cx - r * 0.85, cy + r * 0.15), (cx + r * 0.85, cy + r * 0.15),
             (cx + r * 0.65, cy + r * 0.85), (cx - r * 0.65, cy + r * 0.85)], (255, 160, 80, 35))
    # Blush cheeks
    for sx in (-1, 1):
        c.ell(cx + sx * r * 0.52, cy + r * 0.16, r * 0.14, r * 0.08, (255, 120, 125, 255))

    ex, ey = r * 0.34, cy - r * 0.12
    if mood == 'happy':
        for sx in (-1, 1):
            c.ell(cx + sx * ex, ey, r * 0.11, r * 0.14, outline + (255,))
            c.ell(cx + sx * ex - r * 0.03, ey - r * 0.04, r * 0.035, r * 0.04, (255, 255, 255, 255))
        pts = [(cx - r * 0.36, cy + r * 0.22), (cx - r * 0.18, cy + r * 0.42),
               (cx + r * 0.18, cy + r * 0.42), (cx + r * 0.36, cy + r * 0.22)]
        c.line(spline(pts, 10), outline + (255,), s * 0.026)
    elif mood == 'laugh':
        for sx in (-1, 1):
            pts = [(cx + sx * ex - r * 0.14, ey + r * 0.04), (cx + sx * ex, ey - r * 0.10),
                   (cx + sx * ex + r * 0.14, ey + r * 0.04)]
            c.line(pts, outline + (255,), s * 0.026)
        # Wide open laughing mouth
        c.poly([(cx - r * 0.42, cy + r * 0.16), (cx + r * 0.42, cy + r * 0.16),
                (cx + r * 0.32, cy + r * 0.50), (cx, cy + r * 0.58), (cx - r * 0.32, cy + r * 0.50)], (180, 38, 56, 255))
        c.rect(cx - r * 0.34, cy + r * 0.16, cx + r * 0.34, cy + r * 0.27, (255, 255, 255, 255))
        c.ell(cx, cy + r * 0.48, r * 0.20, r * 0.10, (255, 118, 130, 255))
    elif mood == 'shocked':
        for sx in (-1, 1):
            c.ell(cx + sx * ex, ey, r * 0.18, r * 0.20, (255, 255, 255, 255), outline=outline + (255,), width=s * 0.02)
            c.ell(cx + sx * ex, ey, r * 0.06, r * 0.06, outline + (255,))
            c.line([(cx + sx * (ex - r * 0.14), ey - r * 0.28), (cx + sx * (ex + r * 0.14), ey - r * 0.34)],
                   outline + (255,), s * 0.022)
        c.ell(cx, cy + r * 0.36, r * 0.18, r * 0.25, (140, 26, 48, 255), outline=outline + (255,), width=s * 0.022)
    elif mood == 'angry':
        c.ell(cx, cy, r, r, (255, 148, 120, 255), outline=outline + (255,), width=s * 0.025)
        for sx in (-1, 1):
            c.ell(cx + sx * ex, ey + r * 0.04, r * 0.10, r * 0.10, outline + (255,))
            c.line([(cx + sx * (ex - r * 0.16), ey - r * 0.14), (cx + sx * (ex + r * 0.16), ey - r * 0.02)],
                   outline + (255,), s * 0.030)
        pts = [(cx - r * 0.32, cy + r * 0.42), (cx, cy + r * 0.24), (cx + r * 0.32, cy + r * 0.42)]
        c.line(spline(pts, 8), outline + (255,), s * 0.028)
    elif mood == 'confused':
        c.ell(cx - ex, ey, r * 0.15, r * 0.15, (255, 255, 255, 255), outline=outline + (255,), width=s * 0.02)
        c.ell(cx - ex + r * 0.03, ey, r * 0.06, r * 0.06, outline + (255,))
        c.ell(cx + ex, ey + r * 0.03, r * 0.09, r * 0.09, outline + (255,))
        c.line([(cx - ex - r * 0.12, ey - r * 0.24), (cx - ex + r * 0.12, ey - r * 0.30)], outline + (255,), s * 0.022)
        c.line([(cx + ex - r * 0.12, ey - r * 0.14), (cx + ex + r * 0.12, ey - r * 0.12)], outline + (255,), s * 0.022)
        pts = [(cx - r * 0.30, cy + r * 0.34), (cx - r * 0.10, cy + r * 0.26),
               (cx + r * 0.12, cy + r * 0.38), (cx + r * 0.30, cy + r * 0.28)]
        c.line(spline(pts, 8), outline + (255,), s * 0.024)
    elif mood == 'cool':
        # Sunglasses
        c.rrect(cx - r * 0.62, ey - r * 0.16, cx - r * 0.06, ey + r * 0.18, r * 0.08, (24, 28, 38, 255))
        c.rrect(cx + r * 0.06, ey - r * 0.16, cx + r * 0.62, ey + r * 0.18, r * 0.08, (24, 28, 38, 255))
        c.line([(cx - r * 0.08, ey - r * 0.04), (cx + r * 0.08, ey - r * 0.04)], (24, 28, 38, 255), s * 0.024)
        c.line([(cx - r * 0.50, ey - r * 0.08), (cx - r * 0.32, ey + r * 0.06)], (255, 255, 255, 255), s * 0.015)
        c.line([(cx + r * 0.18, ey - r * 0.08), (cx + r * 0.36, ey + r * 0.06)], (255, 255, 255, 255), s * 0.015)
        c.line(spline([(cx - r * 0.24, cy + r * 0.32), (cx + r * 0.08, cy + r * 0.38), (cx + r * 0.34, cy + r * 0.22)], 8),
               outline + (255,), s * 0.026)
    else:  # sweat / awkward
        for sx in (-1, 1):
            c.ell(cx + sx * ex, ey, r * 0.11, r * 0.12, outline + (255,))
        c.line([(cx - r * 0.32, cy + r * 0.32), (cx + r * 0.32, cy + r * 0.32)], outline + (255,), s * 0.025)
        # Blue sweat drop
        dx, dy = cx + r * 0.62, cy - r * 0.45
        c.poly([(dx, dy - r * 0.22), (dx + r * 0.13, dy + r * 0.06), (dx - r * 0.13, dy + r * 0.06)], (70, 190, 255, 255))
        c.ell(dx, dy + r * 0.08, r * 0.13, r * 0.13, (70, 190, 255, 255))

    return with_shadow(c.out(), blur=18, off=(0, 14), alpha=0.28, pad=40)


def make_speech_bubble(text, max_w=640, bg=(255, 255, 255), fg=(28, 24, 36), border=(28, 24, 36),
                       tail='left', font_size=46):
    """Comic speech bubble with crisp outline, tail, and shaped text."""
    ts = text_sprite(text, int(font_size * UI), fg, max_w=int(max_w - 80 * UI), align='center', shadow=False)
    bw = max(int(220 * UI), ts.width + int(84 * UI))
    bh = max(int(110 * UI), ts.height + int(56 * UI))
    tail_h = int(42 * UI)
    c = C(bw + 24, bh + tail_h + 24, 2)
    x0, y0, x1, y1 = 12, 12, 12 + bw, 12 + bh
    # Tail behind box
    tx = x0 + bw * (0.24 if tail == 'left' else 0.76)
    tip = (tx - 32 * UI, y1 + tail_h) if tail == 'left' else (tx + 32 * UI, y1 + tail_h)
    c.poly([(tx - 24 * UI, y1 - 8), (tx + 24 * UI, y1 - 8), tip], border + (255,))
    c.rrect(x0, y0, x1, y1, int(30 * UI), bg + (255,), outline=border + (255,), width=max(4, int(6 * UI)))
    c.poly([(tx - 16 * UI, y1 - 12), (tx + 16 * UI, y1 - 12), (tip[0], tip[1] - 8)], bg + (255,))
    im = c.out()
    im.alpha_composite(ts, (int(x0 + (bw - ts.width) / 2), int(y0 + (bh - ts.height) / 2)))
    return with_shadow(im, blur=16, off=(6, 12), alpha=0.28, pad=36)


def make_comic_burst(size=420, points=14, color=(255, 214, 46), border=(25, 20, 35), label=None, label_color=(230, 36, 54)):
    """Pop-art comic starburst for punchlines ("BOOM!", "WAIT!", "LOL")."""
    s = int(size)
    c = C(s, s, 2)
    pts_out = star_pts(s / 2, s / 2, s * 0.46, n=points, inner=0.64, rot=-15)
    pts_in = star_pts(s / 2, s / 2, s * 0.42, n=points, inner=0.62, rot=-15)
    c.poly(pts_out, border + (255,))
    c.poly(pts_in, color + (255,))
    im = c.out()
    if label:
        ts = text_sprite(label, int(s * 0.19), label_color, max_w=int(s * 0.65), align='center', shadow=(0, 0, 0, 110))
        im.alpha_composite(ts, (int((s - ts.width) / 2), int((s - ts.height) / 2)))
    return with_shadow(im, blur=18, off=(4, 12), alpha=0.30, pad=36)


def make_meme_badge(text, bg=(244, 42, 65), fg=(255, 255, 255), font_size=44):
    """Bold pill badge for reaction tags ("REALITY", "EXPECTATION", "POV")."""
    ts = text_sprite(text, int(font_size * UI), fg, max_w=int(W * 0.72), align='center', shadow=False)
    bw = ts.width + int(68 * UI); bh = ts.height + int(34 * UI)
    c = C(bw + 16, bh + 16, 2)
    c.rrect(8, 8, 8 + bw, 8 + bh, bh // 2, bg + (255,), outline=(255, 255, 255, 255), width=max(3, int(4 * UI)))
    im = c.out()
    im.alpha_composite(ts, (int(8 + (bw - ts.width) / 2), int(8 + (bh - ts.height) / 2)))
    return with_shadow(im, blur=14, off=(0, 10), alpha=0.30, pad=28)


def make_dizzy_stars(size=220, n=3, color=(255, 220, 50)):
    """Orbiting cartoon stars sprite (rotate over time)."""
    s = int(size); c = C(s, s, 2)
    for k in range(n):
        a = k * 2 * math.pi / n
        x = s / 2 + s * 0.34 * math.cos(a)
        y = s / 2 + s * 0.16 * math.sin(a)
        c.poly(star_pts(x, y, s * 0.12, n=5, inner=0.45), color + (255,))
    return c.out()


def punch_shake(img, t, start=0.0, dur=0.35, amp=18):
    """Apply comic camera shake to an RGB frame at punchline moment."""
    dt = t - start
    if dt < 0 or dt > dur:
        return img
    decay = (1.0 - dt / dur) ** 1.5
    dx = int(round(amp * UI * decay * math.sin(dt * 58)))
    dy = int(round(amp * 0.7 * UI * decay * math.cos(dt * 71)))
    return ImageChops.offset(img, dx, dy)


def squash_stretch(sprite, sx=1.0, sy=1.0):
    """Cartoon squash & stretch resize (keep sx * sy approx 1.0)."""
    nw = max(2, int(round(sprite.width * sx)))
    nh = max(2, int(round(sprite.height * sy)))
    return sprite.resize((nw, nh), RES.BICUBIC)
