"""Assemble exact 120.000s voice + soft low-volume documentary background music for Bhawal Rajbari."""
import subprocess
import sys
from pathlib import Path

STUDIO_DIR = Path(__file__).resolve().parent.parent
ENGINE_DIR = STUDIO_DIR.parent / "scripts" / "engine"
VOICE_SRC = STUDIO_DIR.parent.parent / "bhawal-rajbari-voice-srt-prompt"
OUT_DIR = STUDIO_DIR / "public" / "bhawal-rajbari-ep09"
OUT_DIR.mkdir(parents=True, exist_ok=True)

sys.path.insert(0, str(ENGINE_DIR))
import vc_audio  # noqa: E402

VOICE_WAV = OUT_DIR / "voice_120s.wav"
MUSIC_WAV = OUT_DIR / "music_120s.wav"
MIX_WAV = OUT_DIR / "audio_mix_120s.wav"

# 1. Place part1..part12 at exact SRT cue start times (0s, 10s, ..., 110s)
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

# 2. Synthesize soft, light, copyright-free historical documentary instrumental music (10-15% volume, no vocals)
info = vc_audio.build(
    MUSIC_WAV,
    dur=120.0,
    preset="cinematic",
    seed=1946,
    level_db=-26.5,
    fade_in=1.5,
    fade_out=3.0,
)
print(f"Built soft instrumental music: {info}")

# 3. Mix voice (100% clear, untouched) + very soft instrumental bed
mix_cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-i", str(VOICE_WAV),
    "-i", str(MUSIC_WAV),
    "-filter_complex",
    "[0:a]volume=1.0[v];[1:a]volume=0.68[m];[v][m]amix=inputs=2:duration=first:normalize=0,atrim=0:120,alimiter=limit=0.95[out]",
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
print(f"Built final 120s mix: {MIX_WAV} ({dur}s)")
