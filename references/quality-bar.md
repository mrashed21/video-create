# Quality bar - read before delivering

## Technical spec (automatic, but confirm in `VC verify`)
Exact W x H and fps; H.264 High, yuv420p, BT.709 tagged; CRF 15 + `-tune animation` (flat art) or `film` (photos); AAC 224k stereo; faststart; duration = project duration; audio length = video length; music RMS at the planned level, true peak below -3 dBFS; file < 400 MB.

## Look at the pixels (mandatory)
1. `VC preview` every scene at >= 3 times: just after cue start, mid, near the end.
2. View at least one frame per scene at full size when text/props are small.
3. `VC frames` around two transitions.
4. After the render: view `out/verify_sheet.png`.
Do not deliver on the strength of "the code ran".

## Visual checklist
- One hero per scene; eye path obvious in 1 s. Hero between 25% and 72% of frame height (vertical).
- No element cut by the frame edge unless intentional (flags, people, text). No overlap of caption plate with the hero.
- Bottom ~22% (vertical) / lower third (landscape) calm and free for subtitles.
- Consistent light direction, soft shadows under floating things, haze on far layers, glow only on light sources.
- Palette <= 5 colours + neutrals; no muddy overlaps from stacking translucent layers.
- Props proportioned plausibly (people vs books vs buildings); no stretched emblems/text.

## Motion checklist
- Everything eased; entrances staggered; final state holds >= 1.5 s with gentle life (float +-5 px, glints, pulse).
- Camera moves slowly and continuously, also across the transition; push 3-8% or parallax.
- Slow movers use `blit(..., sub=True)` (no 1-px stair-stepping).
- Nothing pops in at a random time; first frame of a scene already has its background.
- Transitions never reveal a half-built next scene with text already half-way.

## Typography checklist
- Text copied from the brief character-for-character; conjuncts and matras render correctly (view a full-size frame).
- Plate font >= ~9% of the short side; white on a dark/brand plate; one line; <= 3-4 words ideal.
- No text in a language the user excluded (e.g. "no English on screen"), including prop labels.

## Audio checklist
- Original/synthesized only; fades in (2.5 s) and out (3.5 s); no clipping; level as planned; no vocals if told so.

## Common defects -> fixes
| Defect | Fix |
|---|---|
| dark halo around blurred sprites | create the RGBA canvas with `bg=(255,255,255,0)` before blur, not transparent black |
| translucent shape punches a hole | `ImageDraw` on RGBA overwrites alpha: use `C.apoly`, or draw on an overlay and `alpha_composite` |
| text hidden behind the hero | move the hero (>= 60 px below the plate) or set `plate_cy` |
| wavy flag disc looks like a blob | amplitude <= 0.05 of height for big flags |
| banding in sky gradient | keep grain >= 1.2 (post) |
| jitter in slow float | `sub=True`, avoid `int()` on positions |
| scene feels static | add one continuous motion (camera push, glints, flow particles) |
| content spills beyond the frame at zoom | `Layer` margins (`MX/MY`) or crop-safe composition; zoom <= 1.08 |
| tofu/boxes or disconnected letters | raqm missing or font lacks glyphs -> `VC doctor`, `VC fonts --test` |
| transition flashes white too long | use `fade` or `slide` for dark scenes |
