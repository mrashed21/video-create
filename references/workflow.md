# Workflow & CLI Reference (`scripts/gv.py`)

Works identically on **Windows**, **Linux**, **macOS**, and **Google Colab**.
Set `GV_WORK` env var to change default project folder (defaults to `gemini/projects/`).

## Commands

| Command | Purpose |
|---|---|
| `python scripts/gv.py doctor` | Check Python, Pillow/RAQM, NumPy, FFmpeg, fonts, disk |
| `python scripts/gv.py init NAME --genre funny --duration 15 --size 9:16 --lang bn` | Create animated project (15s to 300s+) |
| `python scripts/gv.py init NAME --mode real --genre real --duration 180 --size 16:9` | Create Real/Veo stitch project with `clips_plan.json` |
| `python scripts/gv.py plan --topic "..." --duration 300 --genre robotic` | Print a 5-min chaptered clip/scene blueprint JSON |
| `python scripts/gv.py srt input.srt` | Print SRT cue timings, frame counts, and gaps |
| `python scripts/gv.py fonts --lang bn --test "বাংলা টেস্ট"` | Test font & complex-script shaping |
| `python scripts/gv.py preview NAME 1 0.5,2.0,3.8` | Render 3 frames of Scene 1 into `out/preview_s1.png` |
| `python scripts/gv.py frames NAME 3.8,4.0,4.2` | Inspect transitions across global timestamps |
| `python scripts/gv.py render NAME [--quality draft\|standard\|best] [--start 0 --end 60]` | Render full or chunked silent MP4 |
| `python scripts/gv.py music NAME` / `sfx NAME` / `mux NAME` | Build music, SFX, and final mixed MP4 |
| `python scripts/gv.py stitch NAME [--burn-sub] [--keep-clip-audio]` | Stitch real/Veo MP4 clips into final MP4 |
| `python scripts/gv.py verify NAME` | Verify resolution, fps, duration, loudness & boundary sheet |
| `python scripts/gv.py all NAME` | Run the entire pipeline end-to-end |

## `project.json` Schema

```json
{
  "name": "my_video",
  "genre": "funny",
  "mode": "animated",
  "size": [1080, 1920],
  "fps": 30,
  "duration": 60,
  "lang": "bn",
  "srt": null,
  "cues": [[0.0, 9.6], [10.0, 19.6]],
  "scenes": "scenes.py",
  "voice": null,
  "sfx": [
    {"t": 0.3, "kind": "pop", "gain": 0.8},
    {"t": 5.2, "kind": "boing", "gain": 0.9}
  ],
  "transition": "punch_zoom",
  "end": "white",
  "post": {"vignette": 0.075, "grain": 1.4, "scanlines": false},
  "quality": "best",
  "tune": "animation",
  "music": {"enabled": true, "preset": "quirky", "level_db": -26, "bpm": null, "seed": 1},
  "clips": [],
  "out": null
}
```

## Long Video (3–5 Minute) Tips
- **Test fast first**: Run `--quality draft` (`ultrafast`, CRF 26) to check full pacing in 1/4 the time, then `--quality best` for final publish.
- **Chunked rendering**: For a 5-minute (300s) animated video on slower machines, render 60s chunks (`--start 0 --end 60`, `--start 60 --end 120`, ...) and concat with FFmpeg, OR run directly in `colab_runner.ipynb`.
- **Voiceover + Music**: Put your `.mp3`/`.wav` path in `"voice": "voice.mp3"`. `gv.py mux` and `gv.py stitch` automatically apply **sidechain compression** so background music ducks smoothly whenever you speak!
