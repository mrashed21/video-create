#!/usr/bin/env python3
"""Gemini Universal Video Studio CLI (gv.py)
Supports 15s shorts up to 5-minute+ (300s+) videos in ANY genre (Funny, Educational, Robotic, Tutorial, Real/Veo, Heritage 3D building-history).
Portable across Windows, Linux, macOS, and Google Colab.

Usage: python scripts/gv.py <command> ...
  doctor                            check python/Pillow(raqm)/numpy/ffmpeg/fonts/CPU/disk
  srt FILE                          inspect SRT cues, frames, gaps, and suggested duration
  fonts --lang bn [--test TXT]      resolve bold font for any language + render test PNG
  init NAME [options]               create a new project (animated OR real-video/Veo mode)
  plan --duration 180 --topic ...   generate a 15s-to-5min scene/Veo clip plan JSON
  preview PROJECT SCENE T1,T2       render scene-local frames -> contact sheet PNG
  frames PROJECT T1,T2              render global-time frames (incl. transitions) -> PNG
  render PROJECT [--start --end]    render silent video (supports chunked long renders)
  music PROJECT                     synthesize original background music WAV
  sfx PROJECT                       synthesize Sound Effects WAV from project.json sfx events
  mux PROJECT                       mix video + music + optional voiceover (auto-duck) + SFX
  stitch PROJECT                    stitch real/Veo MP4 clips + transitions + music + voice + subs
  verify PROJECT                    ffprobe/loudness/boundary-frame verification
  all PROJECT                       render + music + sfx + mux + verify
"""
import argparse, json, math, os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

sys.dont_write_bytecode = True
ROOT = Path(__file__).resolve().parent.parent
ENGINE = ROOT / 'scripts' / 'engine'
sys.path.insert(0, str(ENGINE))
_DLL_DIRS = []
if sys.platform == 'win32' and hasattr(os, 'add_dll_directory'):
    for _d in (ROOT / 'assets' / 'bin', ENGINE):
        if _d.is_dir():
            _DLL_DIRS.append(os.add_dll_directory(str(_d)))
WORK = Path(os.environ.get('GV_WORK', str(ROOT / 'projects')))

GENRE_DEFAULTS = {
    'educational': dict(transition='dissolve_zoom', music_preset='warm', end='white', scanlines=False),
    'funny':       dict(transition='punch_zoom',    music_preset='quirky', end='white', scanlines=False),
    'robotic':     dict(transition='glitch',        music_preset='cyber', end='black', scanlines=True),
    'tutorial':    dict(transition='slide',         music_preset='lofi', end='white', scanlines=False),
    'real':        dict(transition='fade',          music_preset='cinematic', end='black', scanlines=False),
    'heritage':    dict(transition='dissolve_zoom', music_preset='cinematic', end='black', scanlines=False),
}

DEFAULTS = dict(
    name='video', genre='educational', mode='animated', size=[1080, 1920], fps=30, duration=60,
    lang='bn', srt=None, cues=None, scenes='scenes.py', voice=None, sfx=[],
    transition='dissolve_zoom', end='white', post=dict(vignette=0.075, grain=1.4, scanlines=False),
    quality='best', tune='animation',
    music=dict(enabled=True, preset='warm', level_db=-26, bpm=None, seed=1, prog=None),
    clips=[], out=None,
)

SIZES = {
    'vertical': (1080, 1920), '9:16': (1080, 1920),
    'landscape': (1920, 1080), '16:9': (1920, 1080),
    'square': (1080, 1080), '1:1': (1080, 1080),
    '4:5': (1080, 1350),
}


def proj_dir(p):
    d = Path(p)
    return d if d.is_dir() else WORK / p


def load_cfg(proj):
    f = proj / 'project.json'
    if not f.exists():
        raise SystemExit(f'{f} not found - run: python scripts/gv.py init <name>')
    user = json.load(open(f, encoding='utf-8'))
    cfg = json.loads(json.dumps(DEFAULTS))
    for k, v in user.items():
        if isinstance(v, dict) and isinstance(cfg.get(k), dict):
            cfg[k].update(v)
        else:
            cfg[k] = v
    return cfg


def boot(p):
    proj = proj_dir(p); cfg = load_cfg(proj)
    os.environ['VC_W'], os.environ['VC_H'] = str(cfg['size'][0]), str(cfg['size'][1])
    os.environ['VC_FPS'] = str(cfg['fps'])
    import vc_fonts
    os.environ['VC_FONT'] = vc_fonts.resolve(cfg['lang'])
    (proj / 'out').mkdir(parents=True, exist_ok=True)
    return cfg, proj


def parse_times(s):
    return [float(x) for x in s.split(',') if x.strip()]


def final_path(cfg, proj):
    if cfg.get('out'):
        o = Path(cfg['out'])
        return o if o.is_absolute() else proj / o
    return proj / 'out' / f'{cfg["name"]}.mp4'


# ------------------------------------------------------------------ commands
def cmd_doctor(a):
    bad = 0
    def line(name, good, detail, fix=''):
        nonlocal bad
        bad += 0 if good else 1
        print(('PASS  ' if good else 'FAIL  ') + f'{name}: {detail}' + ('' if good or not fix else f'\n      fix: {fix}'))

    line('python', sys.version_info >= (3, 8), sys.version.split()[0], 'install python 3.8+')
    try:
        import PIL
        from PIL import features
        line('Pillow', True, PIL.__version__)
        raqm = features.check('raqm')
        line('raqm (Bangla/Hindi/Arabic shaping)', raqm, str(raqm),
             'Linux/Colab: apt-get install -y libraqm0 libfribidi0 libharfbuzz0b | Windows: pip install --upgrade pillow')
    except Exception as e:
        line('Pillow', False, str(e), 'pip install pillow')
    try:
        import numpy
        line('numpy', True, numpy.__version__)
    except Exception as e:
        line('numpy', False, str(e), 'pip install numpy')
    ff = shutil.which('ffmpeg')
    line('ffmpeg', bool(ff), ff or 'not found',
         'Windows: winget install Gyan.FFmpeg | Linux/Colab: apt-get install -y ffmpeg')
    if ff:
        enc = subprocess.run([ff, '-hide_banner', '-encoders'], capture_output=True, text=True).stdout
        line('libx264 + aac', 'libx264' in enc and ' aac ' in enc, 'ok' if 'libx264' in enc else 'missing')
    cpu = os.cpu_count() or 1
    line('cpu cores', True, f'{cpu}')
    free = shutil.disk_usage(tempfile.gettempdir()).free / 1e9
    line('temp disk free', free > 2.0, f'{free:.1f} GB', 'free up disk space')
    import vc_fonts
    for lang in ('bn', 'en'):
        p = vc_fonts.resolve(lang)
        line(f'font [{lang}]', os.path.exists(p), p)
    print('\nREADY' if bad == 0 else f'\n{bad} issue(s) found - apply the fix hints above')


def cmd_fonts(a):
    import vc_fonts
    p = vc_fonts.resolve(a.lang)
    print(p)
    if a.test:
        os.environ['VC_FONT'] = p
        from PIL import Image, ImageDraw, ImageFont
        try:
            f = ImageFont.truetype(p, 88, layout_engine=ImageFont.Layout.RAQM)
        except Exception:
            f = ImageFont.truetype(p, 88)
        im = Image.new('RGB', (1500, 220), 'white')
        ImageDraw.Draw(im).text((20, 150), a.test, font=f, fill='black', anchor='ls')
        dst = Path(tempfile.gettempdir()) / 'gv_font_test.png'
        im.save(dst); print('shaping test saved:', dst)


def cmd_srt(a):
    import vc_compose as VC
    cues = VC.parse_srt(a.file); texts = VC.srt_texts(a.file); fps = a.fps
    for k, (s, e) in enumerate(cues):
        gap = (cues[k + 1][0] - e) if k + 1 < len(cues) else None
        print(f'{k + 1:>2}  {s:7.2f}-{e:7.2f}s  frames {round(s * fps):>5}-{round(e * fps):>5}  dur {e - s:5.2f}s  gap {("%.2fs" % gap) if gap is not None else "-":>6}  {texts[k][:65] if k < len(texts) else ""}')
    print(f'{len(cues)} cues; suggested duration {math.ceil(cues[-1][1] + 0.3)}s')


def cmd_init(a):
    import vc_compose
    proj = Path(a.root) / a.name if a.root else WORK / a.name
    (proj / 'out').mkdir(parents=True, exist_ok=True)
    if a.mode == 'real':
        (proj / 'clips').mkdir(parents=True, exist_ok=True)
    size = SIZES.get(a.size) or tuple(int(x) for x in a.size.lower().split('x'))
    gd = GENRE_DEFAULTS.get(a.genre, GENRE_DEFAULTS['educational'])
    dur = a.duration or 60
    cfg = dict(
        name=a.name, genre=a.genre, mode=a.mode, size=list(size), fps=a.fps, lang=a.lang,
        scenes='scenes.py', quality=a.quality, transition=gd['transition'], end=gd['end'],
        post=dict(vignette=0.075, grain=1.4, scanlines=gd['scanlines']),
        music=dict(enabled=not a.no_music, preset=a.music or gd['music_preset'], level_db=a.music_db),
        voice=a.voice, sfx=[],
    )
    if a.srt:
        shutil.copy(a.srt, proj / 'input.srt'); cfg['srt'] = 'input.srt'
        cues = vc_compose.parse_srt(proj / 'input.srt')
        cfg['duration'] = a.duration or math.ceil(cues[-1][1] + 0.3)
    else:
        cfg['duration'] = dur
        n_sc = a.scenes or (max(3, round(dur / 4.5)) if dur <= 20 else max(5, round(dur / 8.0)))
        cfg['cues'] = [[round(s, 3), round(e, 3)] for s, e in vc_compose.auto_cues(n_sc, dur)]
    json.dump(cfg, open(proj / 'project.json', 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
    if a.mode == 'animated' and not (proj / 'scenes.py').exists():
        tpl = 'heritage_scene_template.py' if a.genre == 'heritage' else 'scene_template.py'
        shutil.copy(ROOT / 'assets' / tpl, proj / 'scenes.py')
    if not (proj / 'storyboard.md').exists():
        sb = 'heritage_storyboard_template.md' if a.genre == 'heritage' else 'storyboard_template.md'
        shutil.copy(ROOT / 'assets' / sb, proj / 'storyboard.md')
    if a.mode == 'real' and not (proj / 'clips_plan.json').exists():
        import vc_stitch
        plan = vc_stitch.generate_veo_plan(dur, a.name, genre=a.genre, aspect=a.size)
        json.dump(plan, open(proj / 'clips_plan.json', 'w', encoding='utf-8'), indent=2, ensure_ascii=False)
    print(f'project created: {proj}  (mode={a.mode}, genre={a.genre}, dur={cfg["duration"]}s)')


def cmd_plan(a):
    import vc_stitch
    plan = vc_stitch.generate_veo_plan(a.duration, a.topic, genre=a.genre, aspect=a.aspect, clip_len=a.clip_len)
    txt = json.dumps(plan, indent=2, ensure_ascii=False)
    if a.out:
        Path(a.out).write_text(txt, encoding='utf-8'); print('plan saved:', a.out)
    else:
        print(txt)


def build(a, only=None):
    cfg, proj = boot(a.project)
    import vc_compose as VC
    scenes, cues = VC.load_scenes(cfg, proj, only=only)
    return cfg, proj, VC, scenes, cues


def cmd_preview(a):
    cfg, proj, VC, scenes, cues = build(a, only=[a.scene])
    comp = VC.Comp(scenes, cues, cfg); s = scenes[a.scene - 1]
    imgs = []
    for t in parse_times(a.times):
        t0 = time.time(); imgs.append(comp.post(s.render(t)))
        print(f't={t}s  render {time.time() - t0:.2f}s')
    out = proj / 'out' / f'preview_s{a.scene}.png'
    VC.contact_sheet(imgs, out, a.scale)
    print('sheet:', out, f'(scene {a.scene}: cue {cues[a.scene - 1][0]:.2f}-{cues[a.scene - 1][1]:.2f}s)')


def cmd_frames(a):
    cfg, proj, VC, scenes, cues = build(a)
    comp = VC.Comp(scenes, cues, cfg)
    imgs = [comp.frame(int(round(t * cfg['fps']))) for t in parse_times(a.times)]
    out = proj / 'out' / 'frames.png'
    VC.contact_sheet(imgs, out, a.scale, cols=a.cols)
    print('sheet:', out)


def cmd_render(a):
    cfg, proj, VC, scenes, cues = build(a)
    if a.quality:
        cfg['quality'] = a.quality
    out = proj / 'out' / (f'chunk_{a.start}_{a.end}.mp4' if a.start is not None or a.end is not None else 'video_silent.mp4')
    print(f'render {cfg["size"][0]}x{cfg["size"][1]} @{cfg["fps"]} {cfg["duration"]}s quality={cfg["quality"]} scenes={len(scenes)}', flush=True)
    VC.render(cfg, scenes, cues, out, log=lambda m: print(m, flush=True), start_sec=a.start, end_sec=a.end)
    print('silent video:', out, flush=True)


def cmd_music(a):
    cfg, proj = boot(a.project)
    import vc_audio
    m = cfg['music']
    if not m.get('enabled', True):
        print('music disabled'); return
    info = vc_audio.build(str(proj / 'out' / 'music.wav'), cfg['duration'], preset=m.get('preset', 'warm'),
                          prog=m.get('prog'), bpm=m.get('bpm'), seed=m.get('seed', 1), level_db=m.get('level_db', -26))
    print('music:', info)


def cmd_sfx(a):
    cfg, proj = boot(a.project)
    events = cfg.get('sfx') or []
    if not events:
        print('no sfx events in project.json'); return
    import vc_sfx
    info = vc_sfx.render_sfx_track(proj / 'out' / 'sfx.wav', cfg['duration'], events)
    print('sfx:', info)


def cmd_mux(a):
    cfg, proj = boot(a.project)
    import vc_stitch
    sil = proj / 'out' / 'video_silent.mp4'
    wav = proj / 'out' / 'music.wav' if cfg['music'].get('enabled', True) else None
    sfx = proj / 'out' / 'sfx.wav' if (proj / 'out' / 'sfx.wav').exists() else None
    vo = (proj / cfg['voice']) if cfg.get('voice') and not Path(cfg['voice']).is_absolute() else (Path(cfg['voice']) if cfg.get('voice') else None)
    out = final_path(cfg, proj)
    vc_stitch.mix_audio_to_video(sil, out, music_wav=wav, voice_path=vo, sfx_wav=sfx, music_db=cfg['music'].get('level_db', -26))
    print('final video:', out)


def cmd_stitch(a):
    cfg, proj = boot(a.project)
    import vc_stitch
    clips = cfg.get('clips') or []
    plan_file = proj / 'clips_plan.json'
    if not clips and plan_file.exists():
        clips = json.load(open(plan_file, encoding='utf-8')).get('clips', [])
    resolved = []
    for c in clips:
        if isinstance(c, dict):
            p = Path(c['file'])
            c2 = dict(c); c2['file'] = str(p if p.is_absolute() else proj / p)
            resolved.append(c2)
        else:
            p = Path(c); resolved.append(str(p if p.is_absolute() else proj / p))
    wav = proj / 'out' / 'music.wav'
    if cfg['music'].get('enabled', True) and not wav.exists():
        cmd_music(a)
    vo = (proj / cfg['voice']) if cfg.get('voice') and not Path(cfg['voice']).is_absolute() else (Path(cfg['voice']) if cfg.get('voice') else None)
    srt = (proj / cfg['srt']) if cfg.get('srt') and a.burn_sub else None
    out = final_path(cfg, proj)
    info = vc_stitch.stitch_clips(
        resolved, out, size=tuple(cfg['size']), fps=cfg['fps'],
        transition=a.transition or 'fade', trans_dur=a.trans_dur,
        music_wav=wav if cfg['music'].get('enabled', True) and wav.exists() else None,
        voice_path=vo, sfx_wav=proj / 'out' / 'sfx.wav' if (proj / 'out' / 'sfx.wav').exists() else None,
        srt_path=srt, keep_clip_audio=a.keep_clip_audio, quality=cfg.get('quality', 'best'),
    )
    print('stitched real video:', info)


def cmd_verify(a):
    cfg, proj = boot(a.project)
    import vc_verify, vc_compose as VC
    video = Path(a.video) if a.video else final_path(cfg, proj)
    cues = VC.load_cues(cfg, proj, None) if (cfg.get('srt') or cfg.get('cues')) else []
    allok = True
    for name, ok, detail in vc_verify.check(cfg, video, cues):
        print(('PASS  ' if ok else 'FAIL  ') + f'{name}: {detail}'); allok &= ok
    if cues:
        sheet = vc_verify.boundary_sheet(video, cues, cfg['duration'], proj / 'out' / 'verify_sheet.png', proj / 'out' / 'vframes', cfg['fps'])
        print('boundary sheet:', sheet)
    print('VERIFIED' if allok else 'CHECKS FAILED')


def cmd_all(a):
    t0 = time.time()
    cfg, _ = boot(a.project)
    if cfg.get('mode') == 'real':
        cmd_music(a); cmd_sfx(a)
        cmd_stitch(argparse.Namespace(project=a.project, transition='fade', trans_dur=0.45, burn_sub=bool(cfg.get('srt')), keep_clip_audio=False))
    else:
        cmd_render(a); cmd_music(a); cmd_sfx(a); cmd_mux(a)
    cmd_verify(argparse.Namespace(project=a.project, video=None))
    print(f'ALL DONE {time.time() - t0:.0f}s', flush=True)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest='cmd', required=True)
    sp.add_parser('doctor').set_defaults(f=cmd_doctor)
    p = sp.add_parser('srt'); p.add_argument('file'); p.add_argument('--fps', type=int, default=30); p.set_defaults(f=cmd_srt)
    p = sp.add_parser('fonts'); p.add_argument('--lang', default='bn'); p.add_argument('--test'); p.set_defaults(f=cmd_fonts)

    p = sp.add_parser('init'); p.add_argument('name')
    p.add_argument('--genre', choices=['educational', 'funny', 'robotic', 'tutorial', 'real', 'heritage'], default='educational')
    p.add_argument('--mode', choices=['animated', 'real'], default='animated')
    p.add_argument('--size', default='vertical'); p.add_argument('--fps', type=int, default=30)
    p.add_argument('--duration', type=float, default=60); p.add_argument('--lang', default='bn')
    p.add_argument('--srt'); p.add_argument('--scenes', type=int); p.add_argument('--voice')
    p.add_argument('--quality', default='best'); p.add_argument('--music'); p.add_argument('--music-db', type=float, default=-26)
    p.add_argument('--no-music', action='store_true'); p.add_argument('--root'); p.set_defaults(f=cmd_init)

    p = sp.add_parser('plan'); p.add_argument('--topic', required=True); p.add_argument('--duration', type=float, default=60)
    p.add_argument('--genre', default='cinematic'); p.add_argument('--aspect', default='9:16')
    p.add_argument('--clip-len', type=int, default=8); p.add_argument('--out'); p.set_defaults(f=cmd_plan)

    p = sp.add_parser('preview'); p.add_argument('project'); p.add_argument('scene', type=int); p.add_argument('times')
    p.add_argument('--scale', type=float, default=0.4); p.set_defaults(f=cmd_preview)
    p = sp.add_parser('frames'); p.add_argument('project'); p.add_argument('times')
    p.add_argument('--scale', type=float, default=0.3); p.add_argument('--cols', type=int); p.set_defaults(f=cmd_frames)

    for n, fn in (('render', cmd_render), ('all', cmd_all)):
        p = sp.add_parser(n); p.add_argument('project'); p.add_argument('--quality', choices=['draft', 'standard', 'best'])
        p.add_argument('--start', type=float); p.add_argument('--end', type=float); p.set_defaults(f=fn)
    for n, fn in (('music', cmd_music), ('sfx', cmd_sfx), ('mux', cmd_mux)):
        p = sp.add_parser(n); p.add_argument('project'); p.set_defaults(f=fn)

    p = sp.add_parser('stitch'); p.add_argument('project'); p.add_argument('--transition', default='fade')
    p.add_argument('--trans-dur', type=float, default=0.45); p.add_argument('--burn-sub', action='store_true')
    p.add_argument('--keep-clip-audio', action='store_true'); p.set_defaults(f=cmd_stitch)

    p = sp.add_parser('verify'); p.add_argument('project'); p.add_argument('--video'); p.set_defaults(f=cmd_verify)
    a = ap.parse_args(); a.f(a)


if __name__ == '__main__':
    main()
