"""Post-render verification: ffprobe metadata, loudness, and boundary-frame contact sheet.
Handles short (15s) to long-form (5min+) videos cleanly."""
import json, re, subprocess, os
from pathlib import Path
from PIL import Image, ImageDraw


def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', str(path)],
                         capture_output=True, text=True).stdout
    return json.loads(out)


def loudness(path):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', str(path), '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    i = re.findall(r'\n\s+I:\s+(-?[\d.]+) LUFS', r); pk = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', r)
    return (float(i[-1]) if i else None, float(pk[-1]) if pk else None)


def frame_at(video, t, dst):
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{t:.3f}', '-i', str(video), '-frames:v', '1', str(dst)], check=True)


def boundary_sheet(video, cues, dur, out_png, work, fps=30, max_frames=42):
    times = [0.0]
    for k in range(len(cues) - 1):
        e, s = cues[k][1], cues[k + 1][0]
        times += [max(0, e - 0.1)] + ([(e + s) / 2] if s - e > 0.08 else []) + [s]
    times += [max(0, dur - 0.5), max(0, dur - 1.0 / fps * 2)]
    if len(times) > max_frames:
        step = len(times) / max_frames
        times = [times[int(i * step)] for i in range(max_frames - 1)] + [times[-1]]
    Path(work).mkdir(parents=True, exist_ok=True)
    ims = []
    for t in times:
        p = Path(work) / f'f_{t:.2f}.png'
        frame_at(video, t, p)
        ims.append((t, Image.open(p).convert('RGB')))
    w0, h0 = ims[0][1].size
    tw = 216 if h0 >= w0 else 320; th = int(tw * h0 / w0)
    cols = 7; rows = (len(ims) + cols - 1) // cols
    sh = Image.new('RGB', (tw * cols, (th + 20) * rows), (25, 25, 25)); d = ImageDraw.Draw(sh)
    for i, (t, im) in enumerate(ims):
        x = (i % cols) * tw; y = (i // cols) * (th + 20)
        sh.paste(im.resize((tw, th)), (x, y + 20)); d.text((x + 6, y + 4), f't={t:.2f}s', fill=(255, 255, 255))
    sh.save(out_png)
    return out_png


def check(cfg, video, cues):
    res = []
    info = probe(video)
    v = [s for s in info['streams'] if s['codec_type'] == 'video'][0]
    a = [s for s in info['streams'] if s['codec_type'] == 'audio']
    dur = float(info['format']['duration'])
    res.append(('resolution', (v['width'], v['height']) == tuple(cfg['size']), f"{v['width']}x{v['height']}"))
    fr = v['r_frame_rate'].split('/'); fps = float(fr[0]) / float(fr[1])
    res.append(('fps', abs(fps - cfg['fps']) < 0.05, f'{fps:g}'))
    res.append(('duration', abs(dur - cfg['duration']) < 0.25, f'{dur:.3f}s (target {cfg["duration"]})'))
    res.append(('codec', v['codec_name'] == 'h264' and v.get('pix_fmt') == 'yuv420p', f"{v['codec_name']}/{v.get('pix_fmt')}"))
    has_audio_cfg = cfg.get('music', {}).get('enabled', True) or bool(cfg.get('voice')) or bool(cfg.get('sfx'))
    if has_audio_cfg:
        res.append(('audio track', bool(a), a[0]['codec_name'] if a else 'missing'))
        if a:
            lufs, pk = loudness(video)
            res.append(('audio length', abs(float(a[0].get('duration', dur)) - dur) < 0.35, str(a[0].get('duration'))))
            max_lufs = -10.0 if cfg.get('voice') else -14.0
            res.append(('loudness', lufs is not None and lufs < max_lufs, f'{lufs} LUFS, peak {pk} dBFS'))
    size_limit = 800e6 if cfg['duration'] > 120 else 400e6
    res.append(('size', os.path.getsize(video) < size_limit, f'{os.path.getsize(video) / 1e6:.1f} MB'))
    return res
