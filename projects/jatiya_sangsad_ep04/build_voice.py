"""Assemble exact 120.000s voice_full.wav placing part1.mp3..part12.mp3 at exact SRT start times (0s, 10s, ..., 110s)."""
import subprocess
from pathlib import Path

SRC_DIR = Path(r"d:\video-generate\jatiya-sangsad-bhaban-voice-srt-prompt")
OUT_WAV = Path(__file__).resolve().parent / "out" / "voice_full.wav"
OUT_WAV.parent.mkdir(parents=True, exist_ok=True)

cmd = ["ffmpeg", "-y", "-loglevel", "error"]
fc = []
labels = []

# Base 120.000s silence track at 44100 Hz stereo so total duration is exact 120.000s
cmd += ["-f", "lavfi", "-t", "120", "-i", "anullsrc=r=44100:cl=stereo"]
labels.append("[0:a]")

for i in range(1, 13):
    part = SRC_DIR / f"part{i}.mp3"
    if not part.exists():
        raise FileNotFoundError(f"Missing voice part: {part}")
    cmd += ["-i", str(part)]
    delay_ms = (i - 1) * 10000
    lbl = f"[p{i}]"
    fc.append(f"[{i}:a]aresample=44100,aformat=channel_layouts=stereo,adelay={delay_ms}:all=1{lbl}")
    labels.append(lbl)

fc.append(f"{''.join(labels)}amix=inputs=13:duration=first:normalize=0,atrim=0:120[out]")

cmd += [
    "-filter_complex", ";".join(fc),
    "-map", "[out]",
    "-c:a", "pcm_s16le",
    "-ar", "44100",
    "-ac", "2",
    str(OUT_WAV),
]

subprocess.run(cmd, check=True)
dur = subprocess.run(
    ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", str(OUT_WAV)],
    capture_output=True, text=True, check=True,
).stdout.strip()
print(f"Built {OUT_WAV} -> duration={dur}s, size={OUT_WAV.stat().st_size:,} bytes")
