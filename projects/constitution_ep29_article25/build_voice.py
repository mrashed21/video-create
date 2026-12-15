"""Assemble exact 60.000s voice (part1..part6 at 0s, 10s, ..., 50s) + soft low-volume instrumental music for Constitution Ep29 (Article 25)."""
import shutil
import subprocess
import sys
import wave
import numpy as np
from pathlib import Path

PROJ = Path(__file__).resolve().parent
STUDIO = PROJ.parent.parent
ENGINE = STUDIO / "scripts" / "engine"
VOICE_SRC = STUDIO.parent / "constitution-ep29-article25-voice-srt"
PUB_DIR = STUDIO / "remotion-studio" / "public" / "ep29-article25"
OUT_DIR = PROJ / "out"
PUB_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

shutil.copy2(VOICE_SRC / "constitution-ep29-article25.srt", PROJ / "input.srt")

# Copy our AI-generated blank green Constitution book base (used for gold-foil 'অনুচ্ছেদ ২৫' embossing)
PUB_EP24 = STUDIO / "remotion-studio" / "public" / "ep24-article21"
book_base_src = PUB_EP24 / "s1_book_base.jpg"
if book_base_src.exists():
    shutil.copy2(book_base_src, PUB_DIR / "s1_book_base.jpg")

sys.path.insert(0, str(ENGINE))
import vc_audio  # noqa: E402

VOICE_WAV = OUT_DIR / "voice_full.wav"
MUSIC_WAV = OUT_DIR / "music_60s.wav"
MIX_WAV = PUB_DIR / "audio_mix_60s.wav"

cmd = ["ffmpeg", "-y", "-loglevel", "error"]
cmd += ["-f", "lavfi", "-t", "60", "-i", "anullsrc=r=44100:cl=stereo"]
fc = []
labels = ["[0:a]"]

for i in range(1, 7):
    part = VOICE_SRC / f"part{i}.mp3"
    if not part.exists():
        raise FileNotFoundError(f"Missing voice file: {part}")
    cmd += ["-i", str(part)]
    delay_ms = (i - 1) * 10000
    lbl = f"[v{i}]"
    fc.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={delay_ms}:all=1{lbl}")
    labels.append(lbl)

fc.append(f"{''.join(labels)}amix=inputs=7:duration=first:normalize=0,atrim=0:60[vout]")
cmd += [
    "-filter_complex", ";".join(fc),
    "-map", "[vout]",
    "-c:a", "pcm_s16le",
    "-ar", "44100",
    "-ac", "2",
    str(VOICE_WAV),
]
subprocess.run(cmd, check=True)
print(f"Built voice track: {VOICE_WAV}")

# Analyze pauses in each 10s part to align subtitle chunks accurately
with wave.open(str(VOICE_WAV), "rb") as wf:
    sr = wf.getframerate()
    raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).reshape(-1, wf.getnchannels()).mean(axis=1)

print("--- SPEECH PAUSE ANALYSIS (per 10s scene) ---")
win = int(sr * 0.05)  # 50ms windows
for s_idx in range(6):
    seg = raw[s_idx * 10 * sr : (s_idx + 1) * 10 * sr]
    rms = np.array([np.sqrt(np.mean(seg[j : j + win].astype(np.float64) ** 2)) for j in range(0, len(seg) - win, win)])
    thr = max(180.0, np.percentile(rms, 85) * 0.09)
    silent = rms < thr
    pauses = []
    in_s = False
    st = 0
    for k, val in enumerate(silent):
        if val and not in_s:
            in_s = True
            st = k
        elif not val and in_s:
            in_s = False
            if (k - st) * 0.05 >= 0.15 and st * 0.05 > 0.3 and k * 0.05 < 9.5:
                pauses.append((round(st * 0.05, 2), round(k * 0.05, 2), round((st + k) * 0.025, 2)))
    print(f"Scene {s_idx+1}: pauses (start, end, mid) = {pauses}")

# Soft, light copyright-free instrumental background music, very low volume (no vocals)
info = vc_audio.build(
    MUSIC_WAV,
    dur=60.0,
    preset="calm",
    seed=2025,
    level_db=-26.0,
    fade_in=1.2,
    fade_out=2.5,
)
print(f"Built soft instrumental music: {info}")

mix_cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-i", str(VOICE_WAV),
    "-i", str(MUSIC_WAV),
    "-filter_complex",
    "[0:a]volume=1.0[v];[1:a]volume=0.68[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:60,alimiter=limit=0.95[out]",
    "-map", "[out]",
    "-c:a", "pcm_s16le",
    "-ar", "44100",
    "-ac", "2",
    str(MIX_WAV),
]
subprocess.run(mix_cmd, check=True)

dur = subprocess.run(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(MIX_WAV)],
    capture_output=True, text=True, check=True,
).stdout.strip()
print(f"Built final 60s audio mix: {MIX_WAV} ({dur}s)")
