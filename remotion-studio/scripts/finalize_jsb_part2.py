"""Mux final 120s video + audio, create web-ready faststart MP4, verify specs, build contact sheet, and copy to final-output."""
import json
import re
import shutil
import subprocess
from pathlib import Path
from PIL import Image, ImageDraw

STUDIO_DIR = Path(__file__).resolve().parent.parent
WORKSPACE = STUDIO_DIR.parent.parent
OUT_DIR = STUDIO_DIR / "out"
AUDIO_WAV = STUDIO_DIR / "public" / "jsb-part2" / "audio_mix_120s.wav"
VIDEO_ONLY = OUT_DIR / "jsb_part2_video_only.mp4"
RAW_MP4 = OUT_DIR / "jsb_part2_raw.mp4"
WEB_MP4 = OUT_DIR / "jsb_part2_web.mp4"
THUMB_JPG = OUT_DIR / "jsb_part2_thumb.jpg"
VERIFY_SHEET = OUT_DIR / "jsb_part2_verify_sheet.jpg"

FINAL_VIDEO = WORKSPACE / "final-output" / "video" / "সংসদ ভবনের লুকানো রহস্য!.mp4"
FINAL_THUMB = WORKSPACE / "final-output" / "thumbnail" / "সংসদ ভবনের লুকানো রহস্য!.jpg"
FINAL_VIDEO.parent.mkdir(parents=True, exist_ok=True)
FINAL_THUMB.parent.mkdir(parents=True, exist_ok=True)

# 1. Mux raw MP4 (stream-copy CRF-16 H.264 video + AAC 224k 48kHz stereo + faststart)
subprocess.run(
    [
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(VIDEO_ONLY),
        "-i", str(AUDIO_WAV),
        "-map", "0:v:0",
        "-map", "1:a:0",
        "-c:v", "copy",
        "-c:a", "aac",
        "-b:a", "224k",
        "-ar", "48000",
        "-ac", "2",
        "-movflags", "+faststart",
        "-shortest",
        str(RAW_MP4),
    ],
    check=True,
)
print(f"Muxed RAW MP4: {RAW_MP4} ({RAW_MP4.stat().st_size / (1024 * 1024):.2f} MB)")

# 2. Build clean BT.709 faststart web MP4 (CRF 17, high profile, film tune, AAC 224k)
subprocess.run(
    [
        "ffmpeg", "-y", "-loglevel", "error",
        "-i", str(RAW_MP4),
        "-c:v", "libx264",
        "-profile:v", "high",
        "-preset", "medium",
        "-crf", "17",
        "-tune", "film",
        "-pix_fmt", "yuv420p",
        "-colorspace", "bt709",
        "-color_primaries", "bt709",
        "-color_trc", "bt709",
        "-c:a", "copy",
        "-movflags", "+faststart",
        str(WEB_MP4),
    ],
    check=True,
)
print(f"Encoded WEB MP4: {WEB_MP4} ({WEB_MP4.stat().st_size / (1024 * 1024):.2f} MB)")

# 3. Copy final video + thumbnail to final-output/
shutil.copy2(WEB_MP4, FINAL_VIDEO)
shutil.copy2(THUMB_JPG, FINAL_THUMB)
print(f"Delivered final video: {FINAL_VIDEO} ({FINAL_VIDEO.stat().st_size / (1024 * 1024):.2f} MB)")
print(f"Delivered final thumb: {FINAL_THUMB} ({FINAL_THUMB.stat().st_size / 1024:.1f} KB)")

# Remove temp test clip if present
test_clip = OUT_DIR / "jsb_part2_test_1s.mp4"
if test_clip.exists():
    test_clip.unlink()

# 4. Technical verification via ffprobe + audio loudness/peak check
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

# Check thumbnail dimensions
with Image.open(FINAL_THUMB) as tim:
    print(f"Thumbnail: {tim.format} {tim.size[0]}x{tim.size[1]} mode={tim.mode}")

# 5. Build 4x3 verification contact sheet sampled directly from FINAL_VIDEO across all 12 scenes
sample_secs = [0.7, 15.0, 24.5, 34.0, 44.0, 55.0, 62.0, 74.8, 85.0, 94.0, 104.5, 116.5]
tmp_dir = OUT_DIR / "_verify_frames"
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
cols, rows = 4, 3
sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, rows * th + (rows + 1) * pad), (14, 18, 24))
for i, im in enumerate(thumbs):
    r, c = divmod(i, cols)
    sheet.paste(im, (pad + c * (tw + pad), pad + r * (th + pad)))
sheet.save(VERIFY_SHEET, quality=92)
shutil.rmtree(tmp_dir, ignore_errors=True)
print(f"Saved 12-scene contact sheet from final MP4: {VERIFY_SHEET}")
