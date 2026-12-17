---
name: gemini-video-studio
description: Create publish-ready videos (15 seconds to 5+ minutes) in any genre — Real/Veo cinematic footage, Funny/Comedy, Robotic/AI/Sci-Fi, Tutorial/How-To, Educational explainers, and Heritage 3D building-history reels (একটা ভবন, একাধিক জীবন: one building, many lives across eras) — in any language (Bangla, English, Hindi, Arabic, etc.) and aspect ratio (9:16, 16:9, 1:1, 4:5). Supports both full code-rendered motion graphics with synthesized music + SFX and Real-Video / Google Veo prompt planning + automated FFmpeg stitching with voiceover auto-ducking and subtitles.
---

# Gemini Universal Video Studio

Portable, self-contained video creation system built for **Google Gemini** (Custom Gem, Antigravity local skill, and Google Colab).
CLI entry point: `python scripts/gv.py <command>` (works on Windows, Linux, macOS, and Google Colab).

## Four Production Modes (Auto-Routing Rule)

1. **High-End Auto-3D Cinema Mode (`remotion-studio/`)** — **DEFAULT for Funny, Comedy, Emotional, Character & Story videos**:
   - Powered by **Remotion + Three.js + React Three Fiber** with **7 rigged 3D `.glb` characters** (`avatarsdk.glb`, `avaturn.glb`, `brunette.glb`, `Michelle.glb`, `Soldier.glb`, `Xbot.glb`, `RobotExpressive.glb`, plus `CuteRobot3D`), **12 real motion-capture `.glb` animations** (`walk`, `talk_explain`, `talk_discuss`, `talk_passionate`, `express_happy`, `express_laugh`, `express_wave`, `idle`, `dance`, `jog`), and **8 auto-selected 3D environments** (`dhaka_street`, `sunset_street`, `tech_studio`, `economy_market`, `constitution_hall`, `voting_booth`, `justice_court`, `policy_office`).
   - Run 1 command to auto-select scenes, characters, real mocap movements & camera angles directly from SRT, JSON spec, or prompt:
     `node remotion-studio/scripts/generate-3d.mjs --srt <file.srt> --out <output.mp4>` (or `--spec <file.json>` / `--prompt "Scene 1 | Scene 2"` / `--preview`).

2. **Animated Motion-Graphics Mode (`--mode animated`, `gv.py`)** — **DEFAULT for Educational, Constitution, Documentary & Explainer videos** (keeps the clean modern documentary 2D style!):
   - Genres with dedicated prop libraries:
     - `educational` -> `vc_edu`, `vc_props`, `vc_books`, `vc_charts` (preferred default for Constitution & educational explainers!)
     - `tutorial` -> `vc_tutorial` (phone/browser/terminal mockups, animated cursor + click ripple, keycaps, step cards, progress bar)
     - `robotic` -> `vc_robotics` (robots, circuits, HUD, radar, neural net, holo cards, glitch transition, scanlines)
     - `funny` -> `vc_comedy` (2D fallback when lightweight render is requested)
   - Built-in synthesized background music (`vc_audio`: 13 mood presets) + synthesized SFX (`vc_sfx`: 12 effects) + voiceover mixing (`--voice`).

3. **Heritage 3D Mode (`--genre heritage`, `scripts/engine/vc_heritage.py`)** — **DEFAULT for building/place history, heritage, "একটা ভবন, একাধিক জীবন" topics** (fort, palace, hall, monument, station, bridge, flag, banknote):
   - Code-drawn isometric/2.5D low-poly building that lives through eras: flag, clothing, vehicles, skyline and building condition change per era; construction build-up animation; big yellow year/era label at top; Bangla karaoke subtitles (word-by-word highlight); camera orbit/zoom/aerial.
   - Formula (120s, 12 cues x 10s, 9:16): misconception-breaking hook -> era by era -> summary line ("একটা ভবন, চারটা জীবন") -> emotional close -> comment question. Author specs with `make_heritage_scenes([...])` (one dict per SRT cue). Guide: `references/heritage-guide.md`; topics: `references/heritage-topics.md`; sample: `projects/lalbagh_heritage/`.
   - Honest limit: parameterized vector 2.5D, not true 3D/photoreal. Never copy another channel's script/shots; verify facts, disputed claims = "কথিত আছে".

4. **Real Video / Veo Mode (`--mode real`, `gv.py`)** — For photorealistic/live-action videos from **15s to 5min+**:
   - Plan chapters and 6–8s shots with `gv.py plan --duration <sec> --topic "<topic>"`
   - Write Character Consistency Bible + Veo prompts (`references/veo-realvideo-guide.md`)
   - Put generated Veo clips or real footage into `clips/clip_01.mp4 ...`
   - Stitch into one cohesive MP4 with transitions, original music, SFX, auto-ducked voiceover, and optional subtitles: `gv.py all <project>`

## Duration Scaling Rules (15s to 5min+)

| Target Length | Mode A (Real/Veo Clips) | Mode B (Animated Scenes) | Aspect Default |
|---|---|---|---|
| **15 sec** | 2–3 clips (5–8s each) | 3–4 scenes (3.5–4.5s each) | `9:16` |
| **30–60 sec** | 5–8 clips (7–8s each) | 6–10 scenes (5–9s each) | `9:16` |
| **2–3 min** | 16–24 clips (3–4 chapters) | 16–24 scenes (chaptered) | `16:9` or `9:16` |
| **4–5 min** | 30–38 clips (5 chapters) | 30–40 scenes (reusable factories) | `16:9` |

## Standard Workflow
1. Check environment: `python scripts/gv.py doctor`
2. Initialize project:
   - Animated: `python scripts/gv.py init NAME --genre funny|robotic|tutorial|educational|heritage --duration 60 --size 9:16 --lang bn`
   - Real/Veo: `python scripts/gv.py init NAME --mode real --genre real --duration 180 --size 16:9 --lang bn`
3. Write `storyboard.md` first (cues, captions, hero visuals, SFX moments).
4. Author `scenes.py` (animated) OR generate Veo clips into `clips/` (real).
5. Preview frames (`gv.py preview NAME 1 0.5,2,4` and `gv.py frames NAME ...`).
6. Render & verify (`gv.py all NAME`). For 3–5 min animated videos on slow CPUs, render in chunks (`--start 0 --end 60`, etc.) or use `colab_runner.ipynb`.
7. **Mandatory Finalization (Compress → Final Output → Push to Panel)**: Run `C:\Users\mrashed21\AppData\Local\Python\bin\python.exe d:\video-generate\social-publisher\scripts\push-to-panel.py --video <rendered.mp4> --thumb <thumb.jpg> --final-name "<name>.mp4" --title "<title>" --action DRAFT` so the final video is FFmpeg-compressed (CRF 22, crisp 1080p, `+faststart`), saved cleanly into `d:\video-generate\final-output\`, and pushed to the Social Publisher panel (`https://www.rawdahfoods.me`).

## Reference Map
- `references/engine-api.md` — Full Python API for all modules (`vc_core`, `vc_comedy`, `vc_robotics`, `vc_tutorial`, `vc_edu`, `vc_sfx`, `vc_stitch`)
- `references/design-system.md` — Palettes, typography, layout, and transitions for all 5 genres
- `references/scene-recipes.md` — Visual metaphors and pacing recipes per genre
- `references/veo-realvideo-guide.md` — Making seamless 15s–5min Real Videos with Gemini + Veo
- `references/workflow.md` — Complete CLI commands, `project.json` schema, and long-video tips
- `references/quality-bar.md` & `references/troubleshooting.md` — QA checklist and fixes
- `references/heritage-guide.md` — Heritage 3D mode: formula, scene spec, era system, karaoke
- `references/heritage-topics.md` — Heritage topic bank with hook angles
