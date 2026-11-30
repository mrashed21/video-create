import math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageChops
from vc_core import *
import vc_props as art, vc_books as art9


def tint(img, color, a):
    arr = np.asarray(img).astype(np.float32)
    arr[..., :3] = arr[..., :3] * (1 - a) + np.array(color, np.float32) * a
    return Image.fromarray(arr.astype(np.uint8))


def ripple(arr, t, amp=5.0, wl=0.10, speed=1.3):
    h, w, _ = arr.shape
    y = np.arange(h)
    sh = (amp * (0.25 + y / h) * np.sin(y * wl - t * speed * 2)).astype(np.int32)
    cols = (np.arange(w)[None, :] - sh[:, None]) % w
    return arr[y[:, None], cols]


def bez(p0, p1, p2, t):
    u = 1 - t
    return (u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1])


def make_pole(L, w=11):
    L = int(L)
    c = C(w + 6, L + 16, 3)
    c.rrect(3, 12, 3 + w, L + 16, w / 2, (176, 132, 70, 255))
    c.rrect(3 + w * 0.55, 12, 3 + w, L + 16, 2, (146, 104, 52, 255))
    c.ell(3 + w / 2, 10, w * 0.8, w * 0.8, (238, 192, 84, 255))
    return c.out()


def make_shine(w, h):
    sw = w * 3
    m = Image.new('L', (sw, h), 0)
    bx = sw // 2
    ImageDraw.Draw(m).polygon([(bx - 50, 0), (bx + 60, 0), (bx - 60, h), (bx - 170, h)], fill=255)
    return m.filter(ImageFilter.GaussianBlur(20))


def apply_shine(fr, sprite, x, y, strip, phase, strength=0.45):
    w, h = sprite.size
    off = int(lerp(strip.width - w, 0, clamp(phase)))
    win = strip.crop((off, 0, off + w, h))
    a = ImageChops.multiply(win, sprite.getchannel('A')).point([int(i * strength) for i in range(256)])
    sh = Image.new('RGBA', (w, h), (255, 255, 255, 0)); sh.putalpha(a)
    blit(fr, sh, x, y)


def soft_dot(r, color, a):
    s = int(r * 2 + 2)
    return glow(s, s, s / 2, s / 2, r, color, a, 0.7)


class Scene:
    """Base class for one video scene. The compositor sets self.dur (cue length) and calls render(tl) with the
    scene-local time in seconds (tl can be slightly negative / beyond dur while a transition is running)."""
    dur = 9.6
    text = ''                       # caption plate text ('' = no plate); 'A \u2022 B' draws a coloured dot between words
    plate_grad = ((14, 132, 94), (5, 84, 60)); plate_fg = (255, 255, 255); plate_dot = None
    plate_cy = None                 # plate centre y (default: upper area, keeps the bottom free for subtitles)
    plate_delay = 0.3

    def __init__(self):
        self.plate = make_plate(self.text, grad=self.plate_grad, fg=self.plate_fg, dot_color=self.plate_dot) if self.text else None

    def tn(self, tl):
        """normalised camera time 0..1 that also covers the 0.4 s transition on both sides"""
        return clamp((tl + 0.4) / (self.dur + 0.8))

    def plate_draw(self, fr, tl, t0=None):
        if self.plate is None:
            return
        t0 = self.plate_delay if t0 is None else t0
        a = clamp((tl - t0) / 0.45)
        if a <= 0:
            return
        p = ease_back((tl - t0) / 0.8, 1.2)
        sp = fade(self.plate, a)
        blit(fr, sp, W / 2 - sp.width / 2, (self.plate_cy or PLATE_CY) - sp.height / 2 + (1 - p) * 60 * UI)


def warp_to(img, quad):
    xs = [p[0] for p in quad]; ys = [p[1] for p in quad]
    x0, y0 = int(math.floor(min(xs))) - 2, int(math.floor(min(ys))) - 2
    x1, y1 = int(math.ceil(max(xs))) + 2, int(math.ceil(max(ys))) + 2
    return art9.quad_warp(img, [(x - x0, y - y0) for x, y in quad], (x1 - x0, y1 - y0)), x0, y0


def rays_sprite(size=1300, n=18, a=60, col=(255, 240, 190), half=3.2, blur=10):
    """soft radial light rays (RGBA, square) - blit centred on a light source"""
    im = Image.new('RGBA', (size, size), (0, 0, 0, 0)); d = ImageDraw.Draw(im); c0 = size / 2
    for ang in np.linspace(0, 360, n + 1)[:-1]:
        pts = [(c0, c0)] + [(c0 + c0 * math.cos(math.radians(ang + da)), c0 + c0 * math.sin(math.radians(ang + da))) for da in (-half, half)]
        d.polygon(pts, fill=tuple(col) + (a,))
    return im.filter(ImageFilter.GaussianBlur(blur))


def rs(sp, s):
    """resize a sprite by factor s"""
    return sp.resize((max(2, int(sp.width * s)), max(2, int(sp.height * s))), RES.BICUBIC)


def load_sprite(path, max_w=None, max_h=None, radius=0, shadow=False):
    """load a user image (logo / photo) as an RGBA sprite, optionally fitted, rounded and shadowed"""
    im = Image.open(path).convert('RGBA')
    sc = min((max_w or 10 ** 9) / im.width, (max_h or 10 ** 9) / im.height)
    if sc != 1:
        im = im.resize((max(2, int(im.width * sc)), max(2, int(im.height * sc))), RES.LANCZOS)
    if radius:
        im.putalpha(ImageChops.multiply(im.getchannel('A'), rrm(im.width, im.height, radius)))
    return with_shadow(im) if shadow else im


PAL_TOP = [(60, 110, 170), (200, 80, 70), (240, 200, 80), (70, 150, 110), (150, 90, 170), (230, 130, 60), (60, 170, 190), (220, 220, 225)]
PAL_BOT = [(40, 44, 64), (70, 62, 56), (52, 70, 96), (90, 86, 78)]


def pick_spec(rnd):
    """random-but-tasteful kwargs for vc_props.make_person (South-Asian clothing mix) - for crowds"""
    kind = rnd.choice(['shirt', 'shirt', 'panjabi', 'sari', 'sari', 'kameez', 'uniform_boy', 'uniform_girl', 'lungi'])
    d = dict(kind=kind, skin=rnd.choice(art.SKINS), hair=rnd.choice([(28, 24, 22), (40, 30, 26), (20, 20, 24)]),
             top=rnd.choice(PAL_TOP), bottom=rnd.choice(PAL_BOT))
    if kind == 'panjabi':
        d['top'] = rnd.choice([(238, 232, 214), (120, 170, 200), (210, 190, 150), (150, 190, 150)]); d['bottom'] = (236, 234, 226)
        if rnd.random() < 0.3:
            d['hair'] = (205, 205, 205)
    elif kind == 'sari':
        d['bottom'] = rnd.choice([(30, 140, 110), (200, 60, 90), (60, 90, 170), (230, 150, 40), (150, 70, 150)])
        d['hs'] = rnd.choice(['bun', 'long']); d['accent'] = rnd.choice([(250, 210, 90), (255, 255, 255), (220, 60, 60)])
    elif kind == 'kameez':
        d['bottom'] = (240, 232, 214); d['hs'] = 'long'; d['accent'] = rnd.choice([(240, 120, 60), (250, 210, 90), (230, 80, 110)])
    elif kind == 'uniform_boy':
        d['top'] = (255, 255, 255); d['bottom'] = (30, 50, 100); d['accent'] = (200, 40, 40)
    elif kind == 'uniform_girl':
        d['top'] = (255, 255, 255); d['bottom'] = (30, 50, 100); d['hs'] = 'braid'
    elif kind == 'lungi':
        d['bottom'] = rnd.choice([(60, 100, 150), (150, 60, 60), (70, 120, 80)])
    return d
