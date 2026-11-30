# Real Video & Google Veo Production Guide (15s to 5min+)

When you want **true photorealistic / live-action real video** (real humans, real streets, realistic robots, cinematic comedy skits, documentary visuals) with **Google Gemini + Veo 3** (or real camera footage), use **Real Mode (`--mode real`)**.

## How 15s to 5min Real Videos Work with Veo
Google Veo generates ultra-realistic clips of **6 to 8 seconds** each. To make a cohesive **15s, 1min, 3min, or 5min** video without visual inconsistency:

1. **Generate the Clip Plan**
   ```bash
   python scripts/gv.py init my_real_movie --mode real --genre real --duration 180 --size 9:16 --lang bn
   ```
   This creates `projects/my_real_movie/clips_plan.json` and `clips/` folder.
   - **15 sec** -> 2–3 clips
   - **1 min (60s)** -> 8 clips
   - **3 min (180s)** -> 23 clips (4 chapters)
   - **5 min (300s)** -> 38 clips (5 chapters)

2. **Use a Character & Style Consistency Bible (Crucial!)**
   Always paste the **exact same Consistency Block** at the start of every Veo prompt so characters, lighting, and lenses stay identical across all clips:
   - **Subject**: *"A 26-year-old Bangladeshi man with short wavy black hair, wearing an olive casual jacket over a white tee..."*
   - **Environment**: *"Modern Dhaka rooftop at golden hour sunset, warm amber sunlight, shallow depth of field..."*
   - **Camera & Look**: *"Shot on 35mm cinema lens, natural film grain, realistic motion, 24fps, color-graded teal-and-warm-amber, no text, no watermarks."*

3. **Prompt Formula per 8-Second Clip (Under 110 words)**
   `[Consistency Block] + [Shot Type & Camera Move] + [Specific Action over 6-8s] + [Ambient Sound/Mood]`
   - Example (Robotic Real Video):
     *"Photorealistic cinema shot, 35mm lens, moody blue lab lighting. A sleek humanoid white-and-carbon-fiber robot with glowing cyan eyes stands at a workbench. Slow dolly-in as the robot gently picks up a glass coffee cup with articulated metallic fingers, steam rising softly, reflections on visor. Realistic servo hum and quiet lab ambience, no text, no watermarks."*
   - Example (Funny Real Video):
     *"Natural handheld comedy style, bright modern office morning light. A sleepy young Bangladeshi office worker in a wrinkled blue shirt tries to pour coffee into his mug while staring blankly at a laptop, accidentally pouring coffee onto his notebook, eyes widening in comical shock. Crisp natural lighting, realistic comedy timing, no text."*

4. **Generate Clips & Drop into `clips/`**
   Save generated Veo clips (or your own smartphone/stock footage) as:
   `clips/clip_01.mp4`, `clips/clip_02.mp4`, ..., `clips/clip_38.mp4`.

5. **Auto-Stitch into Final 15s–5min MP4**
   Add your optional Bangla/English voiceover (`voice.mp3`) and subtitles (`input.srt`) to `project.json`, then run:
   ```bash
   python scripts/gv.py all my_real_movie
   ```
   `gv.py` automatically:
   - Scales & crops every clip cleanly to exact `1080x1920` (9:16) or `1920x1080` (16:9) at `30fps`
   - Joins clips with smooth `xfade` transitions
   - Synthesizes original copyright-free background music (`cinematic`, `quirky`, `cyber`, `lofi`, etc.)
   - Mixes your voiceover with **automatic sidechain music ducking** + SFX
   - Optionally burns clean Bangla/English subtitles from `input.srt`
   - Verifies resolution, codec, loudness, and duration!
