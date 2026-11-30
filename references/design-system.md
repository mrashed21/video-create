# Design System — All Genres (Gemini Universal Video Studio)

## 1. Genre Palettes (<= 5 colors + neutrals)

| Genre | Background | Primary | Secondary / Accent | Text / Ink | Default Transition | Music Preset |
|---|---|---|---|---|---|---|
| **Funny / Comedy** | `#FFFBEB` / `#FEF3C7` | `#F42A41` (Red) | `#FACC15` (Yellow), `#8B5CF6` (Violet) | `#1C1917` | `punch_zoom` | `quirky` / `playful` |
| **Robotic / AI / Sci-Fi** | `#081020` / `#0F172A` | `#22D3EE` (Cyan) | `#F472B6` (Neon Pink), `#6366F1` (Indigo) | `#E2E8F0` | `glitch` | `cyber` / `tech` |
| **Tutorial / How-To** | `#F8FAFC` / `#EFF6FF` | `#2563EB` (Blue) | `#10B981` (Green), `#F59E0B` (Amber) | `#0F172A` | `slide` | `lofi` |
| **Educational / Explainer** | `#F6F1E4` / `#E0F2FE` | `#0E845E` (Green) | `#EEC054` (Gold), `#F42A41` (Red) | `#1E293B` | `dissolve_zoom` | `warm` / `calm` |
| **Real / Cinematic (Veo)** | Natural Film | Warm Highlights | Teal/Deep Shadows | High-contrast white + outline | `fade` | `cinematic` / `epic` |

## 2. Layout Safe Zones
- **9:16 Vertical (`1080x1920`)**: Top title plate at `16–18%` height; main hero zone `25–72%`; keep bottom `22%` clean for Reels/Shorts UI & captions.
- **16:9 Landscape (`1920x1080`)**: Top-center or top-left header at `12–15%`; hero center `22–82%`; lower third reserved for subtitles/step bars.
- **1:1 Square (`1080x1080`)**: Top plate `14%`, centered hero.

## 3. Typography Rules
- **Bangla (`lang: "bn"`)**: Uses bundled `HindSiliguri-Bold.ttf` (supports both Bangla and Latin). Convert digits with `to_bn_digits("123")` when writing Bangla.
- **English (`lang: "en"`)**: Uses bundled `Poppins-Bold.ttf`.
- Keep headlines crisp (3–6 words max per plate). Never draw secondary labels smaller than `26 * UI`.

## 4. Motion Rhythm by Genre
- **Funny**: Fast `ease_back` pops (`0.35–0.5s`), squash & stretch, `punch_shake` on the punchline + `boing`/`pop`/`buzzer` SFX.
- **Robotic**: Crisp mechanical timing (`0.4–0.6s`), rotating radar, flowing neural pulses, `post.scanlines = true`, `glitch` transitions + `beep`/`servo`/`glitch` SFX.
- **Tutorial**: Smooth `ease_out` slides (`0.5–0.8s`), animated cursor traveling to button -> `make_click_ripple` + `click` SFX -> `make_highlight_ring` -> step progress bar advancing.
- **Educational**: Calm `ease_io` builds (`0.8–1.4s`), staggered reveals (`0.2s`), gentle floating hold + slow 4–6% camera push.
