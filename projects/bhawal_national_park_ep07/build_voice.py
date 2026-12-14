"""Assemble exact 120.000s voice (part1..part12 at 0s, 10s, ..., 110s) + soft low-volume instrumental music for Bhawal National Park (Ep07)."""
import subprocess
import sys
from pathlib import Path

PROJ = Path(__file__).resolve().parent
STUDIO = PROJ.parent.parent
ENGINE = STUDIO / "scripts" / "engine"
VOICE_SRC = STUDIO.parent / "bhawal-national-park-voice-srt-prompt"
PUB_DIR = STUDIO / "remotion-studio" / "public" / "bhawal-ep07"
OUT_DIR = PROJ / "out"
PUB_DIR.mkdir(parents=True, exist_ok=True)
OUT_DIR.mkdir(parents=True, exist_ok=True)

sys.path.insert(0, str(ENGINE))
import vc_audio  # noqa: E402

VOICE_WAV = OUT_DIR / "voice_full.wav"
MUSIC_WAV = OUT_DIR / "music_120s.wav"
MIX_WAV = PUB_DIR / "audio_mix_120s.wav"

cmd = ["ffmpeg", "-y", "-loglevel", "error"]
cmd += ["-f", "lavfi", "-t", "120", "-i", "anullsrc=r=44100:cl=stereo"]
fc = []
labels = ["[0:a]"]

for i in range(1, 13):
    part = VOICE_SRC / f"part{i}.mp3"
    if not part.exists():
        raise FileNotFoundError(f"Missing voice file: {part}")
    cmd += ["-i", str(part)]
    delay_ms = (i - 1) * 10000
    lbl = f"[v{i}]"
    fc.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={delay_ms}:all=1{lbl}")
    labels.append(lbl)

fc.append(f"{''.join(labels)}amix=inputs=13:duration=first:normalize=0,atrim=0:120[vout]")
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

# Soft, light copyright-free instrumental music, very low volume (~10-15%, no vocals)
info = vc_audio.build(
    MUSIC_WAV,
    dur=120.0,
    preset="calm",
    seed=1982,
    level_db=-26.0,
    fade_in=1.5,
    fade_out=3.0,
)
print(f"Built soft instrumental music: {info}")

mix_cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-i", str(VOICE_WAV),
    "-i", str(MUSIC_WAV),
    "-filter_complex",
    "[0:a]volume=1.0[v];[1:a]volume=0.72[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:120,alimiter=limit=0.95[out]",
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
print(f"Built final 120s audio mix: {MIX_WAV} ({dur}s)")
