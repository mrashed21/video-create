# Real-Video / Veo Prompt Pack (Example — Scale to 15s, 1min, 3min, or 5min)

## Character & Visual Consistency Bible
- **Look**: Photorealistic 35mm cinema film, golden hour warm amber highlights, subtle teal shadows, natural motion blur, no on-screen text, no watermarks.
- **Aspect**: `9:16` vertical (change to `16:9` for YouTube 3–5 min videos).

## How to Render This Real Video
1. Generate `clip_01.mp4`, `clip_02.mp4`, `clip_03.mp4` in **Google Gemini / Veo** using the prompts in `clips_plan.json` (or drop your own real camera clips into `clips/`).
2. *(Optional)* Add your Bangla/English voiceover file (`voice.mp3`) and set `"voice": "voice.mp3"` in `project.json`.
3. Run:
   ```bash
   python scripts/gv.py all examples/realvideo-veo-template
   ```
4. For a **5-minute (300s) real video**, generate a full 38-clip plan automatically:
   ```bash
   python scripts/gv.py plan --topic "আপনার টপিক" --duration 300 --genre cinematic --aspect 16:9 --out clips_plan.json
   ```
