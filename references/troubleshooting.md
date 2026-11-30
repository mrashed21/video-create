# Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `No font configured` | run `VC fonts --lang xx`; `vc.py` sets `VC_FONT` automatically for project commands |
| Bangla/Hindi/Arabic letters disconnected or boxes | Pillow without raqm: `apt-get install -y libraqm0 libfribidi0 libharfbuzz0b` (or use a Pillow wheel with raqm); font lacks glyphs -> other font via `--lang` |
| `ffmpeg: command not found` | `apt-get install -y ffmpeg`, or `pip install imageio-ffmpeg` and symlink `imageio_ffmpeg.get_ffmpeg_exe()` to `/usr/local/bin/ffmpeg` |
| ffmpeg error about libx264 | use a build with libx264 (`ffmpeg -encoders | grep x264`) |
| process killed / MemoryError | frame too large or too many big sprites: render at 1080p not 4K, free memory, keep sprites < 1500 px, delete unused layers |
| render slower than ~0.3 s/frame | profile with `VC preview` timings; remove per-frame full-frame RGBA work, use `roi`, cache sprites, reduce blur radius; as last resort `--quality standard` |
| tool call times out | never wait >2 min in one call; run `all` detached with `setsid nohup ... &` and poll the log |
| `SystemExit: N scene classes but M cues` | `SCENES` must have exactly one class per cue |
| `ValueError: box can't exceed original image size` | zoom/pan beyond layer margins: lower `z1`/pan or enlarge margins |
| `ValueError: Destination must be non-negative` | use `blit()` instead of `alpha_composite` for off-screen positions |
| dark outlines around blurred sprites | blur from a `(255,255,255,0)` canvas |
| colours washed out in a player | engine tags BT.709; do not re-encode with default ffmpeg matrix |
| text looks blurry | render text via `C.text`/`text_sprite` (2x supersampled); never scale a small text sprite up |
| first frames empty | background must be drawn at `tl <= 0`; animate elements from `tl >= 0` |
| audio longer/shorter | `mux` uses `-shortest`; confirm `music` duration = project duration (verify prints it) |
| preview fine but final differs | transitions/post only appear in `frames`/final; check with `VC frames` |
