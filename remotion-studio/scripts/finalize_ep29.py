"""Mux final 60s Ep29 video + audio, encode crisp BT.709 faststart MP4, copy video + thumbnail to final-output, verify specs & build contact sheet."""
import json
import shutil
import subprocess
from pathlib import Path
from PIL import Image

STUDIO_DIR = Path(__file__).resolve().parent.parent
WORKSPACE = STUDIO_DIR.parent.parent
PROJ_OUT = STUDIO_DIR.parent / "projects" / "constitution_ep29_article25" / "out"
AUDIO_WAV = STUDIO_DIR / "public" / "ep29-article25" / "audio_mix_60s.wav"
VIDEO_ONLY = PROJ_OUT / "video_only.mp4"
RAW_MP4 = PROJ_OUT / "video_raw.mp4"
THUMB_JPG = PROJ_OUT / "thumbnail.jpg"
VERIFY_SHEET = PROJ_OUT / "verify_sheet.jpg"

FINAL_VIDEO = WORKSPACE / "final-output" / "video" / "অন্য দেশে নাক গলালে.mp4"
FINAL_THUMB = WORKSPACE / "final-output" / "thumbnail" / "অন্য দেশে নাক গলালে.jpg"
FINAL_VIDEO.parent.mkdir(parents=True, exist_ok=True)
FINAL_THUMB.parent.mkdir(parents=True, exist_ok=True)

# 1. Mux raw MP4 (stream-copy CRF-17 H.264 video + AAC 192k 44.1kHz stereo + faststart)
subprocess.run(
    [
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(VIDEO_ONLY),
        "-i", str(AUDIO_WAV),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "192k",
        "-ar", "44100",
        "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(RAW_MP4),
    ],
    check=True,
)
print(f"Muxed RAW MP4: {RAW_MP4} ({RAW_MP4.stat().st_size / (1024 * 1024):.2f} MB)")

# 2. Build clean BT.709 faststart web MP4 (CRF 19, high profile, film tune, AAC copy)
subprocess.run(
    [
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(RAW_MP4),
        "-c:v", "libx264",
        "-profile:v", "high",
        "-preset", "medium",
        "-crf", "19",
        "-tune", "film",
        "-pix_fmt", "yuv420p",
        "-colorspace", "bt709",
        "-color_primaries", "bt709",
        "-color_trc", "bt709",
        "-c:a", "copy",
        "-movflags", "+faststart",
        str(FINAL_VIDEO),
    ],
    check=True,
)
print(f"Delivered final video: {FINAL_VIDEO} ({FINAL_VIDEO.stat().st_size / (1024 * 1024):.2f} MB)")

# 3. Copy thumbnail to final-output/thumbnail/
shutil.copy2(THUMB_JPG, FINAL_THUMB)
print(f"Delivered final thumb: {FINAL_THUMB} ({FINAL_THUMB.stat().st_size / 1024:.1f} KB)")

# 4. Clean up temporary video_only.mp4
if VIDEO_ONLY.exists():
    VIDEO_ONLY.unlink()

# 5. Technical verification via ffprobe + audio volumedetect
probe = subprocess.run(
    [
        "ffprobe", "-v", "error",
        "-show_format", "-show_streams",
        "-of", "json",
        str(FINAL_VIDEO),
    ],
    capture_output=True, text=True, check=True,
)
meta = json.loads(probe.stdout)
print("--- FFPROBE VERIFICATION ---")
print(f"Format duration: {meta['format']['duration']}s, size: {int(meta['format']['size']):,} bytes")
for st in meta["streams"]:
    if st["codec_type"] == "video":
        print(
            f"Video: {st['codec_name']} ({st.get('profile')}), {st['width']}x{st['height']}, "
            f"fps={st['r_frame_rate']}, pix_fmt={st['pix_fmt']}, color_space={st.get('color_space')}, "
            f"nb_frames={st.get('nb_frames')}, dur={st.get('duration')}s"
        )
    elif st["codec_type"] == "audio":
        print(
            f"Audio: {st['codec_name']}, {st['sample_rate']}Hz, ch={st['channels']}, "
            f"bitrate={st.get('bit_rate')}, dur={st.get('duration')}s"
        )

vol = subprocess.run(
    ["ffmpeg", "-i", str(FINAL_VIDEO), "-af", "volumedetect", "-f", "null", "-"],
    capture_output=True, text=True,
)
for ln in vol.stderr.splitlines():
    if "mean_volume" in ln or "max_volume" in ln:
        print(ln.strip())

with Image.open(FINAL_THUMB) as tim:
    print(f"Thumbnail: {tim.format} {tim.size[0]}x{tim.size[1]} mode={tim.mode}")

# 6. Build 4x2 verification contact sheet directly from FINAL_VIDEO across all 6 scenes (8 key beats)
sample_secs = [1.2, 8.0, 13.0, 22.0, 28.0, 34.0, 44.2, 53.0]
tmp_dir = PROJ_OUT / "_verify_frames"
tmp_dir.mkdir(exist_ok=True)
thumbs = []
tw, th = 270, 480
for idx, sec in enumerate(sample_secs, 1):
    fp = tmp_dir / f"s{idx:02d}.jpg"
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-ss", f"{sec:.2f}",
            "-i", str(FINAL_VIDEO),
            "-frames:v", "1",
            "-q:v", "3",
            str(fp),
        ],
        check=True,
    )
    im = Image.open(fp).resize((tw, th), Image.Resampling.LANCZOS)
    thumbs.append(im)

pad = 12
cols, rows = 4, 2
sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * th + (rows + 1) * pad), (12, 18, 16))
for i, im in enumerate(thumbs):
    r, c = divmod(i, cols)
    sheet.paste(im, (pad + c * (tw + pad), pad + r * (th + pad)))
sheet.save(VERIFY_SHEET, quality=92)
shutil.rmtree(tmp_dir, ignore_errors=True)
print(f"Saved 8-beat contact sheet from final MP4: {VERIFY_SHEET}")
