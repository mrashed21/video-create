import math, os, random, sys
from pathlib import Path
_DLL_DIRS = []
if sys.platform == 'win32' and hasattr(os, 'add_dll_directory'):
    for _d in (Path(__file__).resolve().parent.parent.parent / 'assets' / 'bin', Path(__file__).resolve().parent):
        if _d.is_dir():
            _DLL_DIRS.append(os.add_dll_directory(str(_d)))
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageChops

RES = getattr(Image, 'Resampling', Image)
TR = getattr(Image, 'Transpose', Image)
W = int(os.environ.get('VC_W', 1080)); H = int(os.environ.get('VC_H', 1920)); FPS = int(os.environ.get('VC_FPS', 30))
UI = min(W, H) / 1080.0                 # design scale: sizes below are authored for a 1080-short-side frame
MX, MY = int(round(W * 0.10)), int(round(H * 0.10))      # layer margins (camera room)
LW, LH = W + 2 * MX, H + 2 * MY
FONT_PATH = os.environ.get('VC_FONT', '')
PLATE_CY = int(round(H * 0.1745))

GREEN = (0, 106, 78)
RED = (244, 42, 65)


def clamp(x, a=0.0, b=1.0):
    return a if x < a else (b if x > b else x)

def lerp(a, b, t):
    return a + (b - a) * t

def smooth(x):
    x = clamp(x); return x * x * (3 - 2 * x)

def ease_out(x):
    x = clamp(x); return 1 - (1 - x) ** 3

def ease_io(x):
    x = clamp(x); return 0.5 - 0.5 * math.cos(math.pi * x)

def ease_back(x, s=1.6):
    x = clamp(x); return 1 + (s + 1) * (x - 1) ** 3 + s * (x - 1) ** 2

def mixc(a, b, t):
    return tuple(int(round(lerp(x, y, t))) for x, y in zip(a, b))

def mul(c, f):
    return tuple(max(0, min(255, int(round(v * f)))) for v in c[:3]) + tuple(c[3:])

_fc = {}
def get_font(size, path=None):
    path = path or FONT_PATH
    if not path:
        raise RuntimeError('No font configured - run: python3 <skill>/scripts/vc.py fonts --lang <code> (sets VC_FONT)')
    key = (path, int(size))
    if key not in _fc:
        try:
            f = ImageFont.truetype(path, int(size), layout_engine=ImageFont.Layout.RAQM)
        except Exception:
            f = ImageFont.truetype(path, int(size))
        try:                                   # variable fonts: pick the bold instance
            vals = []
            for ax in f.get_variation_axes():
                nm = ax['name'].decode('utf-8', 'ignore') if isinstance(ax['name'], bytes) else str(ax['name'])
                if 'eight' in nm:
                    vals.append(min(ax['maximum'], max(ax['minimum'], 700)))
                else:
                    vals.append(ax['default'])
            f.set_variation_by_axes(vals)
        except Exception:
            pass
        _fc[key] = f
    return _fc[key]


# ---------- gradients / glows ----------
def vgrad(w, h, stops):
    ys = np.linspace(0, 1, h)
    pos = [s[0] for s in stops]
    cols = np.array([s[1] for s in stops], dtype=np.float64)
    ch = cols.shape[1]
    col = np.stack([np.interp(ys, pos, cols[:, c]) for c in range(ch)], axis=1)
    col = np.clip(col + 0.5, 0, 255).astype(np.uint8)
    im = Image.fromarray(col[:, None, :])
    return im.resize((w, h), RES.NEAREST)

def hgrad(w, h, stops):
    return vgrad(h, w, stops).transpose(TR.TRANSPOSE)

def glow(w, h, cx, cy, r, color, a=1.0, p=2.0, ry=None):
    ry = ry or r
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - cx) / r) ** 2 + ((yy - cy) / ry) ** 2)
    al = np.clip(1 - d, 0, 1) ** p * a
    arr = np.empty((h, w, 4), np.uint8)
    arr[..., 0], arr[..., 1], arr[..., 2] = color[0], color[1], color[2]
    arr[..., 3] = np.clip(al * 255, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)

def blit(dst, src, x, y, sub=False):
    """alpha-composite src onto dst at (x, y). sub=True keeps sub-pixel position (smooth slow motion)."""
    if sub:
        ix, iy = math.floor(x), math.floor(y); fx, fy = x - ix, y - iy
        if fx > 0.03 or fy > 0.03:
            im = src if src.mode == 'RGBA' else src.convert('RGBA')
            cv = Image.new('RGBA', (im.width + 2, im.height + 2), (0, 0, 0, 0)); cv.paste(im, (1, 1))
            cv = cv.convert('RGBa').transform(cv.size, getattr(Image, 'Transform', Image).AFFINE, (1, 0, -fx, 0, 1, -fy), RES.BICUBIC).convert('RGBA')
            return blit(dst, cv, ix - 1, iy - 1)
    x = int(round(x)); y = int(round(y))
    sw, sh = src.size
    x0 = max(x, 0); y0 = max(y, 0); x1 = min(x + sw, dst.width); y1 = min(y + sh, dst.height)
    if x0 >= x1 or y0 >= y1:
        return
    s = src.crop((x0 - x, y0 - y, x1 - x, y1 - y))
    if s.mode == 'RGB':
        dst.paste(s, (x0, y0))
        return
    if s.mode != 'RGBA':
        s = s.convert('RGBA')
    if dst.mode == 'RGBA':
        dst.alpha_composite(s, (x0, y0))
    else:
        dst.paste(s, (x0, y0), s)

def add_glow(dst, cx, cy, r, color, a=1.0, p=2.0, ry=None):
    ry = ry or r
    x0 = int(cx - r); y0 = int(cy - ry)
    g = glow(int(2 * r) + 1, int(2 * ry) + 1, cx - x0, cy - y0, r, color, a, p, ry)
    blit(dst, g, x0, y0)

def fade(im, a):
    if a >= 0.999:
        return im
    r, g, b, al = im.convert('RGBA').split()
    al = al.point([int(i * max(a, 0)) for i in range(256)])
    return Image.merge('RGBA', (r, g, b, al))

def tone(img, top=1.0, bot=1.0, left=1.0, right=1.0):
    a = np.asarray(img).astype(np.float32)
    h, w = a.shape[:2]
    f = (np.linspace(top, bot, h)[:, None] * np.linspace(left, right, w)[None, :])[:, :, None]
    a[..., :3] *= f
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

def haze(img, color, a0, a1):
    """blend a haze colour over opaque parts: alpha from a0 (top) to a1 (bottom)"""
    w, h = img.size
    hz = vgrad(w, h, [(0, color + (int(255 * a0),)), (1, color + (int(255 * a1),))])
    al = ImageChops.multiply(hz.getchannel('A'), img.getchannel('A'))
    hz.putalpha(al)
    out = img.copy(); out.alpha_composite(hz)
    return out

def rrm(w, h, r, ss=3):
    m = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], radius=r * ss, fill=255)
    return m.resize((w, h), RES.LANCZOS)

def with_shadow(sprite, blur=22, off=(0, 18), alpha=0.35, pad=70, color=(30, 40, 40)):
    w, h = sprite.size
    out = Image.new('RGBA', (w + 2 * pad, h + 2 * pad), (0, 0, 0, 0))
    sh = Image.new('L', out.size, 0)
    sh.paste(sprite.getchannel('A'), (pad + off[0], pad + off[1]))
    sh = sh.filter(ImageFilter.GaussianBlur(blur)).point([int(i * alpha) for i in range(256)])
    shadow = Image.new('RGBA', out.size, color + (0,))
    shadow.putalpha(sh)
    out.alpha_composite(shadow)
    out.alpha_composite(sprite, (pad, pad))
    return out

def zoom_img(im, z, cx=W / 2, cy=H / 2):
    if abs(z - 1) < 1e-4:
        return im
    return im.resize((W, H), RES.BICUBIC, box=(cx - cx / z, cy - cy / z, cx + (W - cx) / z, cy + (H - cy) / z))


# ---------- geometry ----------
def spline(pts, n=18):
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for k in range(n):
            t = k / n; t2 = t * t; t3 = t2 * t
            out.append(tuple(0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2
                                    + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3) for j in (0, 1)))
    out.append(tuple(pts[-1]))
    return out

def star_pts(cx, cy, r, n=5, inner=0.42, rot=-90):
    pts = []
    for i in range(2 * n):
        rr = r if i % 2 == 0 else r * inner
        a = math.radians(rot + i * 180 / n)
        pts.append((cx + rr * math.cos(a), cy + rr * math.sin(a)))
    return pts

def leaf_pts(p0, p1, w, curve=0.0, n=14):
    x0, y0 = p0; x1, y1 = p1
    dx, dy = x1 - x0, y1 - y0
    L = math.hypot(dx, dy) or 1
    nx, ny = -dy / L, dx / L
    left = []; right = []
    for i in range(n + 1):
        t = i / n
        bx = x0 + dx * t + nx * curve * L * math.sin(math.pi * t)
        by = y0 + dy * t + ny * curve * L * math.sin(math.pi * t)
        hw = w / 2 * math.sin(math.pi * t) ** 0.8
        left.append((bx + nx * hw, by + ny * hw)); right.append((bx - nx * hw, by - ny * hw))
    return left + right[::-1]

def frond_pts(x0, y0, a, L, droop, w, n=16):
    spine = [(x0 + math.cos(a) * L * (i / n), y0 + math.sin(a) * L * (i / n) + droop * L * (i / n) ** 2) for i in range(n + 1)]
    left = []; right = []
    for i, (x, y) in enumerate(spine):
        s = i / n
        if i < n:
            tx, ty = spine[i + 1][0] - x, spine[i + 1][1] - y
        else:
            tx, ty = x - spine[i - 1][0], y - spine[i - 1][1]
        l = math.hypot(tx, ty) or 1
        nx, ny = -ty / l, tx / l
        hw = w / 2 * math.sin(math.pi * min(1, s * 1.04)) ** 0.6
        left.append((x + nx * hw, y + ny * hw)); right.append((x - nx * hw, y - ny * hw))
    return left + right[::-1]


# ---------- supersampled canvas ----------
class C:
    def __init__(self, w, h, ss=2, bg=(0, 0, 0, 0)):
        self.w, self.h, self.ss = w, h, ss
        self.im = Image.new('RGBA', (int(w * ss), int(h * ss)), bg)
        self.d = ImageDraw.Draw(self.im)

    def P(self, pts):
        s = self.ss
        return [(x * s, y * s) for x, y in pts]

    def poly(self, pts, fill):
        self.d.polygon(self.P(pts), fill=fill)

    def apoly(self, pts, fill):
        p = self.P(pts)
        xs = [q[0] for q in p]; ys = [q[1] for q in p]
        x0 = max(int(min(xs)) - 1, 0); y0 = max(int(min(ys)) - 1, 0)
        x1 = min(int(max(xs)) + 2, self.im.width); y1 = min(int(max(ys)) + 2, self.im.height)
        if x1 <= x0 or y1 <= y0:
            return
        ov = Image.new('RGBA', (x1 - x0, y1 - y0), (0, 0, 0, 0))
        ImageDraw.Draw(ov).polygon([(x - x0, y - y0) for x, y in p], fill=fill)
        self.im.alpha_composite(ov, (x0, y0))

    def rect(self, x0, y0, x1, y1, fill):
        s = self.ss
        self.d.rectangle([x0 * s, y0 * s, max(x1 * s - 1, x0 * s), max(y1 * s - 1, y0 * s)], fill=fill)

    def rrect(self, x0, y0, x1, y1, r, fill, outline=None, width=0):
        s = self.ss
        self.d.rounded_rectangle([x0 * s, y0 * s, max(x1 * s - 1, x0 * s + 1), max(y1 * s - 1, y0 * s + 1)],
                                 radius=r * s, fill=fill, outline=outline, width=int(width * s))

    def ell(self, cx, cy, rx, ry, fill, outline=None, width=0):
        s = self.ss
        self.d.ellipse([(cx - rx) * s, (cy - ry) * s, (cx + rx) * s, (cy + ry) * s], fill=fill, outline=outline,
                       width=int(width * s))

    def line(self, pts, fill, width, cap=True):
        s = self.ss
        p = self.P(pts)
        self.d.line(p, fill=fill, width=max(1, int(width * s)), joint='curve')
        if cap:
            r = width * s / 2
            for (x, y) in (p[0], p[-1]):
                self.d.ellipse([x - r, y - r, x + r, y + r], fill=fill)

    def text(self, xy, txt, size, fill, anchor='ls'):
        s = self.ss
        self.d.text((xy[0] * s, xy[1] * s), txt, font=get_font(size * s), fill=fill, anchor=anchor)

    def paste(self, sprite, x, y):
        s = self.ss
        sp = sprite.resize((int(sprite.width * s), int(sprite.height * s)), RES.LANCZOS)
        self.im.alpha_composite(sp, (int(x * s), int(y * s)))

    def out(self, size=None):
        return self.im.resize(size or (int(self.w), int(self.h)), RES.LANCZOS)


# ---------- camera layer ----------
class Layer:
    """RGBA layer drawn in 'layer coords' (canvas coords + (MX,MY)); zoom/pan camera."""
    def __init__(self, img=None, z0=1.0, z1=1.0, p0=(0, 0), p1=(0, 0), anchor=(W / 2, H / 2), roi=None):
        self.img = img if img is not None else Image.new('RGBA', (LW, LH), (0, 0, 0, 0))
        self.z0, self.z1, self.p0, self.p1, self.anchor = z0, z1, p0, p1, anchor
        self.roi = roi or (-MX, -MY, W + MX, H + MY)

    def put(self, sprite, x, y):
        blit(self.img, sprite, x + MX, y + MY)

    def cam(self, tn):
        z = lerp(self.z0, self.z1, tn)
        return z, lerp(self.p0[0], self.p1[0], tn), lerp(self.p0[1], self.p1[1], tn)

    def map(self, x, y, tn):
        z, px, py = self.cam(tn)
        ax, ay = self.anchor
        return ax + (x - ax) * z + px, ay + (y - ay) * z + py, z

    def render(self, frame, tn):
        z, px, py = self.cam(tn)
        ax, ay = self.anchor
        rx0, ry0, rx1, ry1 = self.roi
        sx0 = ax + (rx0 - ax) * z + px; sx1 = ax + (rx1 - ax) * z + px
        sy0 = ay + (ry0 - ay) * z + py; sy1 = ay + (ry1 - ay) * z + py
        dx0 = max(0, int(math.floor(sx0))); dx1 = min(W, int(math.ceil(sx1)))
        dy0 = max(0, int(math.floor(sy0))); dy1 = min(H, int(math.ceil(sy1)))
        if dx1 <= dx0 or dy1 <= dy0:
            return
        cx0 = ax + (dx0 - ax - px) / z + MX; cx1 = ax + (dx1 - ax - px) / z + MX
        cy0 = ay + (dy0 - ay - py) / z + MY; cy1 = ay + (dy1 - ay - py) / z + MY
        cx0, cy0 = max(cx0, 0), max(cy0, 0); cx1, cy1 = min(cx1, LW), min(cy1, LH)
        v = self.img.resize((dx1 - dx0, dy1 - dy0), RES.BICUBIC, box=(cx0, cy0, cx1, cy1))
        blit(frame, v, dx0, dy0)


class Band:
    """horizontally panning band (screen space)"""
    def __init__(self, img, y, pan0, pan1):
        self.img, self.y, self.p0, self.p1 = img, y, pan0, pan1

    def off(self, tn):
        return lerp(self.p0, self.p1, tn)

    def render(self, frame, tn):
        off = self.off(tn)
        w, h = self.img.size
        off = clamp(off, 0, w - W)
        v = self.img.resize((W, h), RES.BICUBIC, box=(off, 0, off + W, h))
        blit(frame, v, 0, self.y)


# ---------- text plate ----------
def make_plate(text, maxw=None, grad=((14, 132, 94), (5, 84, 60)), fg=(255, 255, 255), dot_color=None):
    """Rounded caption plate (RGBA, with soft shadow margin). 'A • B' draws a coloured dot between words."""
    ss = 2
    maxw = maxw or int(W * 0.87); dot_color = dot_color or RED
    parts = [p.strip() for p in text.split('•')]
    size = int(122 * UI); smin = int(56 * UI); step = max(2, int(4 * UI))
    while True:
        f = get_font(size * ss)
        ws = [f.getlength(p) for p in parts]
        dot = size * ss * 0.20; gap = size * ss * 0.42
        total = sum(ws) + (len(parts) - 1) * (dot + 2 * gap)
        padx = size * ss * 0.62
        if (total + 2 * padx) / ss <= maxw or size <= smin:
            break
        size -= step
    bb = f.getbbox(' '.join(parts), anchor='ls')
    pady = size * ss * 0.36
    pw = int(total + 2 * padx); ph = int((bb[3] - bb[1]) + 2 * pady)
    m = int(70 * UI * ss)
    cv = Image.new('RGBA', (pw + 2 * m, ph + 2 * m), (0, 0, 0, 0))
    rad = int(ph * 0.40)
    sh = Image.new('L', cv.size, 0)
    ImageDraw.Draw(sh).rounded_rectangle([m, m + 14 * UI * ss, m + pw, m + ph + 14 * UI * ss], radius=rad, fill=120)
    sh = sh.filter(ImageFilter.GaussianBlur(16 * UI * ss))
    shadow = Image.new('RGBA', cv.size, mul(grad[1], 0.45) + (0,)); shadow.putalpha(sh)
    cv.alpha_composite(shadow)
    mask = Image.new('L', cv.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([m, m, m + pw, m + ph], radius=rad, fill=255)
    gimg = vgrad(pw, ph, [(0, tuple(grad[0])), (1, tuple(grad[1]))]).convert('RGBA')
    plate = Image.new('RGBA', cv.size, (0, 0, 0, 0)); plate.paste(gimg, (m, m))
    plate.putalpha(mask)
    cv.alpha_composite(plate)
    d = ImageDraw.Draw(cv)
    d.rounded_rectangle([m, m, m + pw, m + ph], radius=rad, outline=(255, 255, 255, 90), width=max(2, int(3 * ss * UI // 2) + 1))
    base_y = m + pady - bb[1]
    x = m + padx
    for i, p in enumerate(parts):
        d.text((x, base_y + 4 * UI), p, font=f, fill=(0, 30, 20, 130), anchor='ls')
        d.text((x, base_y), p, font=f, fill=tuple(fg) + (255,), anchor='ls')
        x += ws[i]
        if i < len(parts) - 1:
            cx = x + gap + dot / 2; cy = base_y - size * ss * 0.30
            d.ellipse([cx - dot * 0.62, cy - dot * 0.62, cx + dot * 0.62, cy + dot * 0.62], fill=tuple(dot_color) + (255,),
                      outline=(255, 255, 255, 255), width=ss * 2)
            x += dot + 2 * gap
    return cv.resize((cv.width // ss, cv.height // ss), RES.LANCZOS)


# ---------------- text / image helpers ----------------
BN_DIGITS = str.maketrans('0123456789', '০১২৩৪৫৬৭৮৯')
def to_bn_digits(x):
    return str(x).translate(BN_DIGITS)


def wrap_text(text, size, max_w, font=None):
    """greedy word wrap; returns list of lines (respects explicit newlines)"""
    f = font or get_font(size)
    lines = []
    for para in str(text).split('\n'):
        cur = ''
        for wd in para.split(' '):
            t = (cur + ' ' + wd).strip()
            if f.getlength(t) <= max_w or not cur:
                cur = t
            else:
                lines.append(cur); cur = wd
        lines.append(cur)
    return lines


def text_sprite(text, size, color=(255, 255, 255), max_w=None, align='center', line_h=1.28, shadow=(0, 0, 0, 90),
                shadow_off=(0, 4), stroke=0, stroke_color=(0, 0, 0), pad=None):
    """antialiased RGBA text sprite (any script, optional wrapping / shadow / outline) for kinetic-typography etc."""
    if shadow is True:
        shadow = (0, 0, 0, 90)
    ss = 2
    f = get_font(size * ss)
    lines = wrap_text(text, size * ss, (max_w or 10 ** 6) * ss, f)
    pad = int((pad if pad is not None else size * 0.4) * ss)
    bbs = [f.getbbox(l or ' ', anchor='ls') for l in lines]
    wmax = max(f.getlength(l) for l in lines)
    asc = max(-b[1] for b in bbs); desc = max(b[3] for b in bbs)
    lh = size * ss * line_h
    cw = int(wmax + 2 * pad); ch = int(asc + desc + lh * (len(lines) - 1) + 2 * pad)
    cv = Image.new('RGBA', (cw, ch), (0, 0, 0, 0)); d = ImageDraw.Draw(cv)
    for i, l in enumerate(lines):
        lw_ = f.getlength(l)
        x = pad + (wmax - lw_) / 2 if align == 'center' else (pad if align == 'left' else pad + wmax - lw_)
        y = pad + asc + i * lh
        if shadow and shadow[3] > 0:
            d.text((x + shadow_off[0] * ss, y + shadow_off[1] * ss), l, font=f, fill=tuple(shadow), anchor='ls',
                   stroke_width=int(stroke * ss), stroke_fill=tuple(shadow))
        d.text((x, y), l, font=f, fill=tuple(color) + (255,), anchor='ls', stroke_width=int(stroke * ss),
               stroke_fill=tuple(stroke_color) + (255,))
    return cv.resize((max(2, cw // ss), max(2, ch // ss)), RES.LANCZOS)


def fit_cover(img, w, h):
    """scale+centre-crop an image so it exactly covers w x h"""
    sc = max(w / img.width, h / img.height)
    im = img.resize((max(w, int(round(img.width * sc))), max(h, int(round(img.height * sc)))), RES.LANCZOS)
    x0 = (im.width - w) // 2; y0 = (im.height - h) // 2
    return im.crop((x0, y0, x0 + w, y0 + h))


def card(w, h, r=28, fill=(255, 255, 255, 255), border=None, shadow=True):
    """rounded UI card sprite (stat boxes, chart backgrounds) with optional soft shadow"""
    c = C(w, h, 2)
    c.rrect(0, 0, w, h, r, fill, outline=border, width=2 if border else 0)
    sp = c.out()
    return with_shadow(sp, blur=18 * UI, off=(0, int(12 * UI)), alpha=0.22, pad=int(50 * UI)) if shadow else sp
