"""Build mastered 240s main & 170s YouTube Shorts audio mixes for Episode 07: Rooppur Nuclear Power Plant.
Uses the exact attached Aria voice WAV files placed verbatim at 0:00, 0:10, ... (no voice regeneration or speed change),
blended with original copyright-free instrumental documentary music at ~12.5% volume under the voice.
"""
import math
import os
import shutil
import subprocess
import sys
import wave
from pathlib import Path
import numpy as np

STUDIO = Path(__file__).resolve().parent.parent
VIDEO_CREATE = STUDIO.parent
ROOT = VIDEO_CREATE.parent
EPISODE_DIR = ROOT / 'episode07-rooppur-nuclear' / 'episode07-rooppur-nuclear'
PROJECT_DIR = VIDEO_CREATE / 'projects' / 'rooppur_nuclear'
OUT_DIR = PROJECT_DIR / 'out'
FFMPEG_BIN = r'C:\Users\mrashed21\AppData\Local\Microsoft\WinGet\Packages\Gyan.FFmpeg_Microsoft.Winget.Source_8wekyb3d8bbwe\ffmpeg-9.1-full_build\bin\ffmpeg.exe'
FFMPEG = FFMPEG_BIN if os.path.exists(FFMPEG_BIN) else 'ffmpeg'

sys.path.insert(0, str(VIDEO_CREATE / 'scripts' / 'engine'))
import vc_audio  # noqa: E402

TARGET_SR = 48000


def sync_project_docs():
    PROJECT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for item in EPISODE_DIR.iterdir():
        dst = PROJECT_DIR / item.name
        if item.is_dir():
            if item.name in ('voice', 'voice-shorts'):
                dst.mkdir(parents=True, exist_ok=True)
                for f in item.glob('*.wav'):
                    if not (dst / f.name).exists():
                        shutil.copy2(f, dst / f.name)
        elif item.is_file() and item.suffix in ('.md', '.srt', '.jpg'):
            if item.name == 'thumbnail.jpg' or not dst.exists():
                shutil.copy2(item, dst)


def read_wav_resampled_48k_mono(wav_path: Path) -> np.ndarray:
    """Decode WAV cleanly to float32 mono at 48000 Hz via FFmpeg (preserves exact timing & timbre)."""
    cmd = [
        FFMPEG, '-hide_banner', '-loglevel', 'error',
        '-i', str(wav_path),
        '-ac', '1', '-ar', str(TARGET_SR),
        '-f', 'f32le', 'pipe:1',
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, check=True)
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def read_wav_resampled_48k_stereo(wav_path: Path) -> np.ndarray:
    """Decode WAV cleanly to float32 stereo (N, 2) at 48000 Hz via FFmpeg."""
    cmd = [
        FFMPEG, '-hide_banner', '-loglevel', 'error',
        '-i', str(wav_path),
        '-ac', '2', '-ar', str(TARGET_SR),
        '-f', 'f32le', 'pipe:1',
    ]
    res = subprocess.run(cmd, stdout=subprocess.PIPE, check=True)
    arr = np.frombuffer(res.stdout, dtype=np.float32).copy()
    return arr.reshape(-1, 2)


def write_stereo_wav(path: Path, data: np.ndarray, sr: int = TARGET_SR):
    pcm = (np.clip(data, -1.0, 1.0) * 32767.0).astype('<i2')
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def build_version(voice_dir: Path, count: int, voice_out: Path, music_out: Path, mix_out: Path, seed: int):
    total_sec = count * 10.0
    total_samples = int(round(total_sec * TARGET_SR))
    voice_buf = np.zeros((total_samples, 2), dtype=np.float64)

    part_rms_list = []
    for idx in range(1, count + 1):
        wav_path = voice_dir / f'part-{idx:02d}.wav'
        if not wav_path.exists():
            raise FileNotFoundError(f'Missing voice clip: {wav_path}')
        mono = read_wav_resampled_48k_mono(wav_path).astype(np.float64)
        part_rms_list.append(math.sqrt(float(np.mean(mono ** 2)) + 1e-12))
        start = int(round((idx - 1) * 10.0 * TARGET_SR))
        end = min(total_samples, start + len(mono))
        seg = mono[: end - start]
        voice_buf[start:end, 0] += seg
        voice_buf[start:end, 1] += seg

    voice_rms = float(np.mean(part_rms_list))
    voice_peak = float(np.max(np.abs(voice_buf)))
    voice_rms_db = 20.0 * math.log10(voice_rms + 1e-12)
    voice_peak_db = 20.0 * math.log10(voice_peak + 1e-12)

    # Save exact untouched voice timeline
    write_stereo_wav(voice_out, voice_buf)

    # Synthesize copyright-free instrumental documentary score (no vocals/lyrics)
    raw_music_44k = OUT_DIR / f'_tmp_{music_out.stem}_44k.wav'
    vc_audio.build(
        str(raw_music_44k),
        dur=total_sec,
        preset='cinematic',
        prog=['Dm', 'Bb', 'F', 'C'],
        bpm=78,
        seed=seed,
        level_db=-24.0,
        arp=True,
        bells=True,
        fade_in=1.5,
        fade_out=3.0,
    )
    music_48k = read_wav_resampled_48k_stereo(raw_music_44k).astype(np.float64)
    raw_music_44k.unlink(missing_ok=True)

    # Pad or trim to exact total_samples
    if len(music_48k) < total_samples:
        pad = np.zeros((total_samples - len(music_48k), 2), dtype=np.float64)
        music_48k = np.vstack([music_48k, pad])
    else:
        music_48k = music_48k[:total_samples]

    # Scale music to exactly ~12.5% of voice RMS (~ -18 dB relative to voice RMS, right inside 10-15%)
    music_rms = math.sqrt(float(np.mean(music_48k ** 2)) + 1e-12)
    target_music_rms = voice_rms * 0.125
    music_scaled = music_48k * (target_music_rms / music_rms)
    write_stereo_wav(music_out, music_scaled)

    # Blend voice (100% verbatim linear gain) + subtle instrumental bed
    mix = voice_buf + music_scaled
    mix_peak = float(np.max(np.abs(mix)))
    if mix_peak > 0.96:
        # Pure linear headroom scaling only if combined peak approaches 0 dBFS (zero distortion)
        mix = mix * (0.96 / mix_peak)
        mix_peak = float(np.max(np.abs(mix)))

    write_stereo_wav(mix_out, mix)
    mix_rms = math.sqrt(float(np.mean(mix ** 2)) + 1e-12)
    m_rms_db = 20.0 * math.log10(target_music_rms + 1e-12)
    print(
        f'[{mix_out.name}] dur={total_sec:.1f}s | voice_rms={voice_rms_db:.2f}dB peak={voice_peak_db:.2f}dB '
        f'| music_rms={m_rms_db:.2f}dB ({target_music_rms/voice_rms*100:.1f}% of voice) '
        f'| mix_rms={20*math.log10(mix_rms+1e-12):.2f}dB peak={20*math.log10(mix_peak+1e-12):.2f}dB'
    )


def main():
    sync_project_docs()
    build_version(
        EPISODE_DIR / 'voice',
        24,
        OUT_DIR / 'voice_full.wav',
        OUT_DIR / 'music.wav',
        OUT_DIR / 'audio_mix_240s.wav',
        seed=707,
    )
    build_version(
        EPISODE_DIR / 'voice-shorts',
        17,
        OUT_DIR / 'voice_shorts.wav',
        OUT_DIR / 'music_shorts.wav',
        OUT_DIR / 'audio_mix_170s.wav',
        seed=707,
    )


if __name__ == '__main__':
    main()
