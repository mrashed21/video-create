"""Assemble exact 60.000s voice (part1..part6 at 0s, 10s, ..., 50s) + soft low-volume instrumental music for Constitution Ep20 (Article 18)."""
import shutil
import subprocess
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parent
STUDIO = PROJ.parent.parent
ENGINE = STUDIO / "scripts" / "engine"
VOICE_SRC = STUDIO.parent / "constitution-ep20-article18-repost-package"
PUB_DIR = STUDIO / "remotion-studio" / "public" / "ep20-article18"
OUT_DIR = PROJ / "out"
PUB_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

shutil.copy2(VOICE_SRC / "constitution-ep20-article18.srt", PROJ / "input.srt")

# Copy our own AI-generated blank green Constitution book base (used for gold-foil 'অনুচ্ছেদ ১৮' embossing)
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

# Soft, light copyright-free instrumental background music, very low volume (~12%, no vocals)
info = vc_audio.build(
    MUSIC_WAV,
    dur=60.0,
    preset="calm",
    seed=2018,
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
    "[0:a]volume=1.0[v];[1:a]volume=0.70[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:60,alimiter=limit=0.95[out]",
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
