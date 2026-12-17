# Engine API — Gemini Universal Video Studio (`scripts/engine/`)

Standard import header for `scenes.py`:
```python
from vc_core import *
from vc_scene import *
import vc_props as P
import vc_books as B
import vc_charts as CH
import vc_comedy as CM
import vc_robotics as RB
import vc_tutorial as TU
import vc_edu as ED
```

All coordinates are output frame pixels. `W, H, FPS` come from `project.json`. Always scale sizes by `UI = min(W, H) / 1080.0` so both `9:16` and `16:9` render cleanly.

## 1. `vc_core` — Drawing, Gradients, Compositing, Layers, Text
- **Easing**: `clamp`, `lerp`, `smooth`, `ease_out(x)`, `ease_io(x)`, `ease_back(x, s=1.6)`, `mixc(a,b,t)`, `mul(rgb,f)`.
- **Canvas**: `C(w, h, ss=2, bg=(0,0,0,0))` -> `.poly(pts, fill)`, `.apoly(pts, rgba)`, `.rect(...)`, `.rrect(x0,y0,x1,y1,r,fill,outline,width)`, `.ell(cx,cy,rx,ry,fill,outline,width)`, `.line(pts,fill,width,cap)`, `.text((x,y), txt, size, fill, anchor='ls')`, `.paste(sprite,x,y)`, `.out(size=None)`.
- **Light**: `vgrad(w,h,stops)`, `hgrad`, `glow(w,h,cx,cy,r,color,a,p,ry)`, `add_glow(dst,...)`, `haze(img,color,a0,a1)`, `tone(...)`.
- **Compositing**: `blit(dst, sprite, x, y, sub=False)`, `fade(sprite, a)`, `with_shadow(sprite, blur, off, alpha, pad)`, `rrm(w,h,r)`, `zoom_img(im, z, cx, cy)`, `card(w,h,r)`.
- **Camera**: `Layer(img, z0, z1, p0, p1, anchor, roi)` + `Band(img, y, pan0, pan1)`.
- **Text**: `get_font(size)`, `make_plate(text)`, `text_sprite(text, size, color, max_w, align, shadow, stroke)`, `wrap_text`, `to_bn_digits("123")`, `fit_cover(img,w,h)`.

## 2. `vc_scene` — Base Scene & Motion Helpers
- `class Scene`: attrs `text`, `plate_grad`, `plate_fg`, `plate_dot`, `plate_cy`, `plate_delay`; methods `tn(tl)`, `plate_draw(frame, tl)`.
- Helpers: `rs(sprite, scale)`, `rays_sprite`, `soft_dot`, `tint`, `bez(p0,p1,p2,t)`, `ripple(arr,t)`, `warp_to(img, quad)`, `make_shine/apply_shine`, `load_sprite(path, max_w, max_h, radius, shadow)`, `pick_spec(rnd)`.

## 3. `vc_comedy` — Funny & Comedy Props
- `make_cartoon_face(size=320, mood='happy'|'laugh'|'shocked'|'angry'|'confused'|'cool'|'sweat', skin, outline)`
- `make_speech_bubble(text, max_w=640, bg, fg, border, tail='left'|'right', font_size=46)`
- `make_comic_burst(size=420, points=14, color, border, label=None, label_color)`
- `make_meme_badge(text, bg, fg, font_size=44)`
- `make_dizzy_stars(size=220, n=3, color)`
- `punch_shake(rgb_img, tl, start=0.0, dur=0.35, amp=18)` — comic camera shake on punchlines
- `squash_stretch(sprite, sx=1.0, sy=1.0)` — bouncy cartoon squash/stretch

## 4. `vc_robotics` — Robotic, AI & Sci-Fi Props
- `make_robot(h=440, body, accent, eye_color, mood='normal'|'happy'|'alert'|'scan', arm_l_deg=-15, arm_r_deg=20)`
- `make_circuit_bg(w=None, h=None, base, trace, node, seed=7)` -> RGB circuit board background
- `make_hud_frame(w=None, h=None, color, label='SYS // ONLINE')` -> transparent HUD corners
- `make_radar(size=360, angle_deg=0, color)` -> animated rotating radar
- `make_neural_net(w=640, h=420, layers=(3,5,4,2), pulse=0.0, node_col, active_col)`
- `make_holo_card(w, h, title, body='', accent)`

## 5. `vc_tutorial` — Tutorial & How-To Props
- `make_phone_mockup(w=440, h=860, screen_bg, frame_col, title='', items=None)`
- `make_browser_window(w=860, h=540, url='https://...', bg, body_lines=None)`
- `make_terminal_window(w=860, h=480, title='terminal', lines=None)`
- `make_step_card(num, title, desc='', w=820, accent)`
- `make_cursor(size=72)` + `make_click_ripple(p, max_r=90, color)`
- `make_keycap(label='Ctrl', size=90)`
- `make_highlight_ring(w, h, color, pulse=0.0)`
- `make_progress_bar(w, p, h=22, bg, fg)`

## 6. `vc_edu` + `vc_props` + `vc_books` + `vc_charts` — Educational & General
- `vc_edu`: `make_lightbulb(size, lit=1.0)`, `make_atom(size, phase)`, `make_gear(size, teeth, color, angle_deg)`, `make_whiteboard(w, h, title, bullets, accent)`, `make_badge_check(size, ok=True)`, `make_arrow(length, color, direction)`.
- `vc_charts`: `bar_chart`, `line_chart`, `donut_chart`, `count_up`.
- `vc_props` / `vc_books`: `make_person`, `Flag`, `make_skyline`, `make_rickshaw/car/bus`, `make_pillar`, `make_law_book`, `make_orb`, `make_map`, `quad_warp`, `fwd_map`.

## 7. `vc_audio`, `vc_sfx`, & `vc_stitch`
- **Music presets (`project.json -> music.preset`)**: `warm`, `bright`, `calm`, `hopeful`, `tender`, `epic`, `serious`, `playful`, `quirky` (funny), `cyber` (robotic), `tech`, `lofi` (tutorial), `cinematic` (real video).
- **SFX events (`project.json -> sfx`)**: list of `{"t": 1.2, "kind": "pop", "gain": 0.8}` where `kind` is one of:
  `pop`, `whoosh`, `boing`, `ding`, `chime`, `buzzer`, `click`, `type`, `beep`, `servo`, `glitch`, `zap`.
- **Transitions (`project.json -> transition`)**: `dissolve_zoom`, `fade`, `slide`, `wipe`, `punch_zoom`, `glitch`.
- **Real Video Stitcher (`gv.py stitch`)**: Normalizes all clips to target `size` & `fps`, applies FFmpeg `xfade`, burns optional `.srt`, mixes music + SFX + voiceover with automatic sidechain ducking.

## 8. `vc_heritage` — Heritage 3D (একটা ভবন, একাধিক জীবন)
- `make_heritage_scenes(specs)` — one spec dict per SRT cue -> SCENES list. Keys: `era` (mughal/british/pakistan/bangladesh/present), `year`, `era_name`, `subtitle` (karaoke), `building` (fort/palace/hall/minar/station/bridge), `build` (from,to), `condition`, `camera` (orbit/zoom_in/zoom_out/pan/aerial/still), `headline`, `badge`, `focus`, `people`, `vehicle`, `seed`, `voice_frac`.
- `HeritageScene` — base scene class (spec via class attr or constructor).
- `Karaoke(text)` — word-by-word highlighted subtitle sprite, `render(p)`.
- `year_label(year, era_name)` — big yellow year + era sprite.
- `heritage_thumbnail(spec, headline, badge=None, path=None)` — 1080x1920 thumbnail.
- Genre wiring: `gv.py init NAME --genre heritage` (cinematic music, dissolve_zoom, heritage templates). Guide: `references/heritage-guide.md`.
