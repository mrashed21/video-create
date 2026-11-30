"""Real-Video / Google Veo Clip Stitcher & Hybrid Audio Mixer.
Stitches real camera or Veo-generated clips (15s to 5min+) with:
- Automatic aspect ratio normalization (9:16, 16:9, 1:1, 4:5)
- Smooth FFmpeg xfade transitions between clips
- Optional Bangla/English SRT subtitle burn-in
- Multi-track audio mixing: original clip audio / voiceover + background music with auto-ducking + SFX."""
import json, math, os, subprocess
from pathlib import Path


def probe_duration(path):
    cmd = ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(path)]
    out = subprocess.run(cmd, capture_output=True, text=True, check=True).stdout.strip()
    return float(out)


def has_audio(path):
    cmd = ['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=codec_type', '-of', 'csv=p=0', str(path)]
    return bool(subprocess.run(cmd, capture_output=True, text=True).stdout.strip())


def stitch_clips(clips, out_path, size=(1080, 1920), fps=30, transition='fade', trans_dur=0.45,
                 music_wav=None, voice_path=None, sfx_wav=None, music_db=-26,
                 srt_path=None, keep_clip_audio=False, quality='best'):
    """Stitch multiple real MP4/MOV/image clips into one cohesive 15s-5min+ MP4."""
    if not clips:
        raise ValueError('No clips provided to stitch.')
    w, h = size
    work = Path(out_path).parent / '_stitch_tmp'
    work.mkdir(parents=True, exist_ok=True)

    # Step 1: Normalize every clip to exact resolution, fps, yuv420p, and stereo 44.1kHz audio
    norm_files = []
    durs = []
    for k, item in enumerate(clips):
        src = Path(item['file'] if isinstance(item, dict) else item)
        if not src.exists():
            raise FileNotFoundError(f'Clip not found: {src}')
        trim_s = item.get('start') if isinstance(item, dict) else None
        trim_d = item.get('duration') if isinstance(item, dict) else None
        dst = work / f'norm_{k:03d}.mp4'
        vf = f'scale={w}:{h}:force_original_aspect_ratio=increase,crop={w}:{h},fps={fps},setsar=1,format=yuv420p'
        cmd = ['ffmpeg', '-y', '-loglevel', 'error']
        if trim_s is not None:
            cmd += ['-ss', str(trim_s)]
        cmd += ['-i', str(src)]
        if trim_d is not None:
            cmd += ['-t', str(trim_d)]
        if keep_clip_audio and has_audio(src):
            cmd += ['-vf', vf, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16',
                    '-c:a', 'aac', '-ar', '44100', '-ac', '2', '-b:a', '192k', str(dst)]
        else:
            cmd += ['-vf', vf, '-an', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', str(dst)]
        subprocess.run(cmd, check=True)
        norm_files.append(dst)
        durs.append(probe_duration(dst))

    # Step 2: Concatenate with xfade (or fast concat for 20+ clips to keep RAM low)
    stitched_v = work / 'stitched_video.mp4'
    if len(norm_files) == 1:
        stitched_v = norm_files[0]
        total_dur = durs[0]
    elif trans_dur <= 0 or len(norm_files) > 25:
        lst = work / 'concat.txt'
        lst.write_text('\n'.join(f"file '{p.resolve().as_posix()}'" for p in norm_files), encoding='utf-8')
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', str(lst),
                        '-c', 'copy', str(stitched_v)], check=True)
        total_dur = sum(durs)
    else:
        cmd = ['ffmpeg', '-y', '-loglevel', 'error']
        for p in norm_files:
            cmd += ['-i', str(p)]
        fc = []
        v_prev = '[0:v]'
        offset = durs[0] - trans_dur
        for k in range(1, len(norm_files)):
            v_out = f'[v{k}]' if k < len(norm_files) - 1 else '[vout]'
            fc.append(f'{v_prev}[{k}:v]xfade=transition={transition}:duration={trans_dur:.3f}:offset={max(0.0, offset):.3f}{v_out}')
            v_prev = v_out
            if k < len(norm_files) - 1:
                offset += durs[k] - trans_dur
        crf = '15' if quality == 'best' else ('18' if quality == 'standard' else '24')
        cmd += ['-filter_complex', ';'.join(fc), '-map', '[vout]',
                '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', str(stitched_v)]
        subprocess.run(cmd, check=True)
        total_dur = probe_duration(stitched_v)

    # Step 3: Optional subtitle burn-in
    video_in = stitched_v
    if srt_path and Path(srt_path).exists():
        subbed = work / 'stitched_sub.mp4'
        esc = str(Path(srt_path).resolve()).replace('\\', '/').replace(':', '\\:')
        style = "FontName=Hind Siliguri,FontSize=20,PrimaryColour=&H00FFFFFF,OutlineColour=&H00000000,BorderStyle=1,Outline=2,Shadow=1,MarginV=70"
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video_in),
                        '-vf', f"subtitles='{esc}':force_style='{style}'",
                        '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', str(subbed)], check=True)
        video_in = subbed

    # Step 4: Mix Audio (Voiceover + Music with auto-ducking + SFX)
    mix_audio_to_video(video_in, out_path, music_wav=music_wav, voice_path=voice_path, sfx_wav=sfx_wav, music_db=music_db)
    return {'out': str(out_path), 'clips': len(clips), 'duration': round(total_dur, 2)}


def mix_audio_to_video(video_path, out_path, music_wav=None, voice_path=None, sfx_wav=None, music_db=-26):
    """Mux video with optional voiceover, background music (auto-ducked when voice exists), and SFX."""
    inputs = ['-i', str(video_path)]
    idx_music = idx_voice = idx_sfx = None
    cur = 1
    if music_wav and Path(music_wav).exists():
        inputs += ['-i', str(music_wav)]; idx_music = cur; cur += 1
    if voice_path and Path(voice_path).exists():
        inputs += ['-i', str(voice_path)]; idx_voice = cur; cur += 1
    if sfx_wav and Path(sfx_wav).exists():
        inputs += ['-i', str(sfx_wav)]; idx_sfx = cur; cur += 1

    Path(out_path).parent.mkdir(parents=True, exist_ok=True)
    if cur == 1:
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', str(video_path),
                        '-c', 'copy', '-movflags', '+faststart', str(out_path)], check=True)
        return

    fc = []
    mix_labels = []
    if idx_voice is not None:
        fc.append(f'[{idx_voice}:a]aresample=44100,aformat=channel_layouts=stereo,alimiter=limit=0.95[vo]')
        if idx_music is not None:
            # Sidechain duck music under voiceover
            fc.append(f'[{idx_music}:a]aresample=44100,aformat=channel_layouts=stereo,volume=-4dB[m0]')
            fc.append('[vo]asplit=2[vo_out][vo_sc]')
            fc.append('[m0][vo_sc]sidechaincompress=threshold=0.04:ratio=6:attack=30:release=350[m_duck]')
            mix_labels += ['[vo_out]', '[m_duck]']
        else:
            mix_labels.append('[vo]')
    elif idx_music is not None:
        fc.append(f'[{idx_music}:a]aresample=44100,aformat=channel_layouts=stereo[m_only]')
        mix_labels.append('[m_only]')

    if idx_sfx is not None:
        fc.append(f'[{idx_sfx}:a]aresample=44100,aformat=channel_layouts=stereo[sfx]')
        mix_labels.append('[sfx]')

    if len(mix_labels) == 1:
        amap = mix_labels[0]
    else:
        fc.append(f"{''.join(mix_labels)}amix=inputs={len(mix_labels)}:duration=first:normalize=0,alimiter=limit=0.95[aout]")
        amap = '[aout]'

    cmd = ['ffmpeg', '-y', '-loglevel', 'error'] + inputs + [
        '-filter_complex', ';'.join(fc), '-map', '0:v', '-map', amap,
        '-c:v', 'copy', '-c:a', 'aac', '-b:a', '224k', '-shortest', '-movflags', '+faststart', str(out_path)
    ]
    subprocess.run(cmd, check=True)


def generate_veo_plan(duration_sec, topic, genre='cinematic', aspect='9:16', clip_len=8):
    """Build a chaptered 15s-to-5min Veo / Real-video clip plan blueprint."""
    n_clips = max(2, int(math.ceil(duration_sec / clip_len)))
    acts = (
        [('Hook', 1), ('Payoff / CTA', max(1, n_clips - 1))] if duration_sec <= 20
        else [('Hook', 1), ('Setup', max(1, n_clips // 4)), ('Core Story', max(1, n_clips // 2)),
              ('Climax & CTA', max(1, n_clips - 1 - n_clips // 4 - n_clips // 2))]
    )
    clips = []
    t = 0.0; k = 1
    for act_name, count in acts:
        for _ in range(count):
            if k > n_clips:
                break
            d = min(clip_len, max(4.0, round(duration_sec - t, 1)))
            clips.append({
                'clip': k, 'act': act_name, 'start': round(t, 1), 'end': round(min(duration_sec, t + d), 1),
                'duration': d, 'file': f'clips/clip_{k:02d}.mp4',
                'prompt': f'[{act_name}] Cinematic real-life shot for "{topic}" ({genre}), consistent lighting & character, {aspect}, 24fps, smooth camera move.'
            })
            t += d; k += 1
    return {'topic': topic, 'genre': genre, 'aspect': aspect, 'target_duration': duration_sec, 'clips': clips}
