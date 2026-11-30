"""Compositor: cues -> scene timeline -> frames -> ffmpeg.
Supports 15s shorts up to 5-minute+ (300s+) long videos with smooth transitions
including dissolve_zoom, fade, slide, wipe, glitch (robotic), and punch_zoom (funny)."""
import os, re, sys, math, time, subprocess, importlib.util
from pathlib import Path
import numpy as np
from vc_core import *


def parse_srt(path):
    txt = open(path, encoding='utf-8-sig').read()
    cues = []
    for m in re.finditer(r'(\d+):(\d+):(\d+)[,.](\d+)\s*-->\s*(\d+):(\d+):(\d+)[,.](\d+)', txt):
        g = list(map(int, m.groups()))
        cues.append((g[0] * 3600 + g[1] * 60 + g[2] + g[3] / 1000, g[4] * 3600 + g[5] * 60 + g[6] + g[7] / 1000))
    return cues


def srt_texts(path):
    txt = open(path, encoding='utf-8-sig').read().replace('\r', '')
    blocks = [b for b in re.split(r'\n\s*\n', txt) if '-->' in b]
    return [' '.join(l.strip() for l in b.split('\n')[2:]) for b in blocks]


def auto_cues(n, duration, gap=0.4):
    if duration <= 20:
        gap = min(gap, 0.25)
    seg = max(1.0, (duration - n * gap) / n)
    return [(k * (seg + gap), k * (seg + gap) + seg) for k in range(n)]


def load_cues(cfg, proj, n_scenes=None):
    if cfg.get('srt'):
        return parse_srt(Path(proj) / cfg['srt'])
    if cfg.get('cues'):
        return [tuple(c) for c in cfg['cues']]
    if not n_scenes:
        raise SystemExit('No srt / cues in project.json - set "cues" or provide an SRT')
    return auto_cues(n_scenes, cfg['duration'])


def load_scenes(cfg, proj, cues=None, only=None):
    spec = importlib.util.spec_from_file_location('vc_project_scenes', str(Path(proj) / cfg['scenes']))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    classes = list(mod.SCENES)
    cues = cues or load_cues(cfg, proj, len(classes))
    if len(classes) != len(cues):
        raise SystemExit(f'{len(classes)} scene classes but {len(cues)} cues - they must match 1:1')
    out = []
    for k, cls in enumerate(classes):
        if only is None or (k + 1) in only:
            s = cls(); s.dur = cues[k][1] - cues[k][0]; out.append(s)
        else:
            out.append(None)
    return out, cues


# ---------------- transitions ----------------
def tr_dissolve_zoom(a, b, p):
    e = ease_io(p)
    out = Image.blend(zoom_img(a, lerp(1.0, 1.05, e)), zoom_img(b, lerp(1.05, 1.0, e)), e)
    k = 0.28 * math.sin(math.pi * e)
    return Image.blend(out, Image.new('RGB', (W, H), (255, 252, 244)), k) if k > 0.005 else out


def tr_fade(a, b, p):
    return Image.blend(a, b, ease_io(p))


def tr_slide(a, b, p):
    off = int(W * ease_io(p)); out = Image.new('RGB', (W, H))
    out.paste(a, (-off, 0)); out.paste(b, (W - off, 0))
    return out


_wipe = {}
def tr_wipe(a, b, p):
    if 'd' not in _wipe or _wipe['d'].shape != (H, W):
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); _wipe['d'] = (xx / W + yy / H) / 2
    edge = lerp(-0.15, 1.15, ease_io(p))
    m = np.clip((edge - _wipe['d']) / 0.15, 0, 1)
    return Image.composite(b, a, Image.fromarray((m * 255).astype(np.uint8)))


def tr_punch_zoom(a, b, p):
    """Energetic comedy/shorts zoom whip cut."""
    if p < 0.5:
        z = lerp(1.0, 1.28, ease_out(p * 2))
        return zoom_img(a, z)
    z = lerp(1.25, 1.0, ease_out((p - 0.5) * 2))
    return zoom_img(b, z)


def tr_glitch(a, b, p):
    """Robotic / tech digital glitch slice + RGB shift transition."""
    base = np.array(a if p < 0.5 else b, dtype=np.uint8)
    other = np.array(b if p < 0.5 else a, dtype=np.uint8)
    strength = math.sin(math.pi * p)
    rng = np.random.default_rng(int(p * 1000) + 17)
    out = base.copy()
    slices = max(4, int(14 * strength))
    for _ in range(slices):
        y0 = int(rng.integers(0, H - 20))
        bh = int(rng.integers(10, max(20, int(H * 0.08))))
        y1 = min(H, y0 + bh)
        shift = int(rng.integers(-int(W * 0.12), int(W * 0.12)) * strength)
        src = other if rng.random() < 0.45 else base
        out[y0:y1] = np.roll(src[y0:y1], shift, axis=1)
    rgb_shift = int(12 * strength)
    if rgb_shift > 0:
        out[..., 0] = np.roll(out[..., 0], rgb_shift, axis=1)
        out[..., 2] = np.roll(out[..., 2], -rgb_shift, axis=1)
    return Image.fromarray(out)


TRANSITIONS = {
    'dissolve_zoom': tr_dissolve_zoom,
    'fade': tr_fade,
    'slide': tr_slide,
    'wipe': tr_wipe,
    'punch_zoom': tr_punch_zoom,
    'glitch': tr_glitch,
}


class Comp:
    def __init__(self, scenes, cues, cfg):
        self.sc = scenes; self.fps = cfg['fps']
        self.cf = [(int(round(s * self.fps)), int(round(e * self.fps))) for s, e in cues]
        self.n = int(round(cfg['duration'] * self.fps))
        self.trans = TRANSITIONS.get(cfg.get('transition', 'dissolve_zoom'), tr_dissolve_zoom)
        self.end = cfg.get('end', 'white')
        post = cfg.get('post', {}) or {}
        vs = post.get('vignette', 0.075); self.grain = post.get('grain', 1.4)
        self.scanlines = bool(post.get('scanlines', False))
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = ((xx - W / 2) / (W / 2)) ** 2 + ((yy - H / 2) / (H / 2)) ** 2
        v = np.clip(255 * (1 - vs * d / 2), 0, 255).astype(np.uint8)
        if self.scanlines:
            v[::4, :] = (v[::4, :].astype(np.float32) * 0.90).astype(np.uint8)
        self.vig = Image.merge('RGB', (Image.fromarray(v),) * 3)
        rng = np.random.default_rng(1)
        self.noise = np.clip(rng.normal(128, max(self.grain, 0.01), (H + 64, W + 64)), 0, 255).astype(np.uint8)
        self.rng = np.random.default_rng(2)

    def post(self, img):
        img = ImageChops.multiply(img, self.vig)
        if self.grain > 0:
            dx, dy = self.rng.integers(0, 64, 2)
            n = Image.fromarray(np.ascontiguousarray(self.noise[dy:dy + H, dx:dx + W]))
            img = ImageChops.add(img, Image.merge('RGB', (n, n, n)), 1.0, -128)
        return img

    def raw(self, i):
        cf, fps = self.cf, self.fps
        for k, (sf, ef) in enumerate(cf):
            if sf <= i < ef:
                return self.sc[k].render((i - sf) / fps)
            if k + 1 < len(cf) and ef <= i < cf[k + 1][0]:
                nsf = cf[k + 1][0]
                if nsf - ef < 3:
                    return self.sc[k + 1].render((i - nsf) / fps) if i >= (ef + nsf) // 2 else self.sc[k].render((i - cf[k][0]) / fps)
                a = self.sc[k].render((i - sf) / fps); b = self.sc[k + 1].render((i - nsf) / fps)
                return self.trans(a, b, (i - ef) / (nsf - ef))
        sf, ef = cf[-1]
        a = self.sc[-1].render((i - sf) / fps)
        if self.end == 'none' or self.n - ef < 2:
            return a
        p = ease_io(min(1.0, (i - ef + 1) / max(1, self.n - ef)))
        return Image.blend(a, Image.new('RGB', (W, H), (255, 253, 247) if self.end == 'white' else (0, 0, 0)), p)

    def frame(self, i):
        return self.post(self.raw(i))


QUALITY = {'draft': ('ultrafast', 26), 'standard': ('faster', 18), 'best': ('slow', 15)}


def encode_cmd(cfg, out_path):
    q = cfg.get('quality', 'best'); preset, crf = QUALITY.get(q, QUALITY['best'])
    if q == 'best' and (os.cpu_count() or 1) < 2:
        preset = 'medium'
    cmd = ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(cfg['fps']), '-i', '-',
           '-vf', 'scale=in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p',
           '-c:v', 'libx264', '-preset', preset, '-crf', str(crf)]
    if q != 'draft' and cfg.get('tune'):
        cmd += ['-tune', cfg['tune']]
    return cmd + ['-profile:v', 'high', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-movflags', '+faststart', str(out_path)]


def render(cfg, scenes, cues, out_path, log=print, start_sec=None, end_sec=None):
    comp = Comp(scenes, cues, cfg)
    f0 = 0 if start_sec is None else max(0, int(round(start_sec * comp.fps)))
    f1 = comp.n if end_sec is None else min(comp.n, int(round(end_sec * comp.fps)))
    proc = subprocess.Popen(encode_cmd(cfg, out_path), stdin=subprocess.PIPE)
    t0 = time.time()
    total = f1 - f0
    for idx, i in enumerate(range(f0, f1)):
        proc.stdin.write(comp.frame(i).tobytes())
        if idx % 30 == 0:
            pct = 100.0 * idx / max(1, total)
            log(f'frame {idx}/{total} ({pct:.1f}%)  {time.time() - t0:.0f}s')
    proc.stdin.close(); rc = proc.wait()
    log(f'DONE render rc={rc} {time.time() - t0:.0f}s')
    if rc != 0:
        raise SystemExit('ffmpeg failed')
    return comp


def contact_sheet(imgs, path, scale=0.4, cols=None):
    w, h = int(W * scale), int(H * scale); cols = cols or len(imgs)
    rows = (len(imgs) + cols - 1) // cols
    sh = Image.new('RGB', (w * cols, h * rows), (30, 30, 30))
    for i, im in enumerate(imgs):
        sh.paste(im.resize((w, h), RES.LANCZOS), ((i % cols) * w, (i // cols) * h))
    sh.save(path)
