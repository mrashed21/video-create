# Scene Recipes & Duration Blueprints (15s to 5min+)

## 1. Duration & Pacing Structure

### 15 Seconds (Ultra-Short / Viral Hook)
- **Scenes**: 3–4 scenes (3.5–4.5s each), gap `0.2–0.25s`.
- **Arc**: `0–3.5s` Shock/Question Hook -> `3.8–10.5s` Core Twist or 1 Tip -> `10.8–15s` Punchline / Payoff.
- **Best for**: Funny skits, 1-trick tutorials, quick AI/tech facts, Veo cinematic micro-teasers (2 clips).

### 30–60 Seconds (Standard Reel / Short)
- **Scenes**: 6–9 scenes (6–8s each), gap `0.35–0.4s`.
- **Arc**: Hook (6s) -> Problem/Setup (8s) -> 3–4 Core Beats (35s) -> Payoff + CTA (8s).

### 2–3 Minutes (Mini-Explainer / Full Tutorial / Short Story)
- **Scenes**: 16–24 scenes grouped into **3–4 Chapters** (each chapter starts with a 4s chapter card).
- **Rule**: Change visual composition every 20–25s (e.g., alternate full-screen hero -> split comparison -> chart/mockup -> close-up) to maintain retention.

### 4–5 Minutes (Deep-Dive Episode / Documentary / Full Lesson)
- **Scenes**: 30–42 scenes grouped into **5 Chapters**:
  1. `0:00–0:25` Cold Open Hook + Title
  2. `0:25–1:30` Chapter 1 (Foundation / Problem)
  3. `1:30–2:45` Chapter 2 (Core Mechanism / Demo)
  4. `2:45–4:15` Chapter 3 (Examples / Conflict / Deep Insight)
  5. `4:15–5:00` Chapter 4 (Key Takeaways + Outro CTA)
- **Code Efficiency**: In `scenes.py`, create 4–6 parameterized **Scene Factory classes** (e.g., `ChapterCardScene(title, num)`, `StepDemoScene(...)`, `QuoteBeatScene(...)`) instead of duplicating 40 giant classes.

---

## 2. Genre Scene Recipes

### Funny / Comedy (`vc_comedy`)
| Beat | Visual Recipe | SFX |
|---|---|---|
| Setup / POV | `make_meme_badge("POV: ...")` + `make_cartoon_face(mood='happy')` + `make_speech_bubble(...)` | `pop` |
| Plot Twist | `make_cartoon_face(mood='shocked')` + `make_comic_burst(label='WAIT!')` + `punch_shake` | `boing` |
| Awkward Silence | `make_cartoon_face(mood='sweat')` + slow zoom-in (`1.0 -> 1.18`) | `buzzer` |
| Laugh Payoff | `make_cartoon_face(mood='laugh')` + `squash_stretch` bounce + orbiting `make_dizzy_stars` | `chime` |

### Robotic / AI / Sci-Fi (`vc_robotics`)
| Beat | Visual Recipe | SFX |
|---|---|---|
| System Boot | `make_circuit_bg()` + `make_hud_frame(label='BOOT // v4.0')` + `make_robot(mood='scan')` | `servo`, `beep` |
| AI Thinking | `make_neural_net(pulse=tl*0.6)` + glowing `make_holo_card` telemetry | `beep` |
| Radar Scan | `make_radar(angle_deg=tl*120)` + floating data callouts | `zap` |
| Alert / Warning | `make_robot(mood='alert')` + `glitch` transition | `glitch` |

### Tutorial / How-To (`vc_tutorial`)
| Beat | Visual Recipe | SFX |
|---|---|---|
| Intro Goal | `make_step_card` overview + `make_progress_bar(W*0.7, 0.15)` | `whoosh` |
| Mobile/Web Action | `make_phone_mockup` or `make_browser_window` + `make_cursor` gliding to target -> `make_click_ripple` | `click` |
| Shortcut / Coding | `make_terminal_window(lines=...)` + `make_keycap('Ctrl')` + `make_keycap('C')` | `type`, `ding` |
| Step Done / Recap | `make_badge_check(ok=True)` + `make_progress_bar(..., 1.0)` | `chime` |

### Educational / Explainer (`vc_edu` + `vc_charts` + `vc_props`)
| Beat | Visual Recipe | SFX |
|---|---|---|
| Big Idea | `make_lightbulb(lit=ease_out(tl))` + `rays_sprite` | `ding` |
| Science / Process | `make_atom(phase=tl*0.5)` or interlocking `make_gear` + `make_arrow` | `whoosh` |
| Key Points | `make_whiteboard(title=..., bullets=...)` + staggered reveal | `pop` |
| Data Proof | `vc_charts.bar_chart` / `donut_chart` / `count_up` | `chime` |

### Heritage 3D / Building History (`vc_heritage`)
**Shot rule: change the scene every cue — never repeat a shot back-to-back.**
| Beat | Shot + Visual Recipe | SFX |
|---|---|---|
| Hook (misconception) | `exterior_era`, present era, `headline`, camera `zoom_in`, year label "আজকের ঢাকা" | `whoosh` |
| Founding / arrival | `riverfront` (boats, ghat) or `map_context` (district, pin, route) | `pop` |
| Construction | `construction`, `build=(0.4, 0.75)`, scaffolding, workers, pulley crane | `pop` |
| Key person / detail | `detail_closeup` (`variant='tomb'/'gate'/'dome'/'inscription'`) or `interior` (`variant='court'`) | `ding` |
| Abandonment | `ruin_decay`, vines/rubble/crows, `condition='ruined'` | — |
| City grows / renaming | `street_life`, era shops + crowd + vehicle, building behind | `whoosh` |
| Conservation | `restoration`, scaffold, half-cleaned wall, sign board | `pop` |
| Occupied / reused | `interior` (`variant='barracks'/'mosque'/'hall'`) | — |
| Today | `museum_today` (cases, visitors) or `night_lights` (emotional beat) | `chime` |
| Summary | `summary_montage`, era panels, "একটা ভবন, চারটা জীবন" | `chime` |
| Comment question | `aerial_establishing` pull-back, badge + question year-label | `pop` |
Era change also swaps flag/clothes/vehicle/skyline automatically via `era`.
Full shot table: `references/heritage-guide.md`.
