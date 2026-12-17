# Heritage 3D Mode Guide — একটা ভবন, একাধিক জীবন

High-view building-history formula (Rewind Stories style), implemented as
code-drawn isometric/2.5D low-poly scenes in `scripts/engine/vc_heritage.py`.
Use for: a familiar building/place with multiple lives across eras
(fort, palace, hall, monument, station, bridge, flag, banknote...).

**Honest limit:** this is parameterized vector 2.5D, not true 3D and not
photoreal. A landmark reads through its signature elements (domes, gate,
towers, colour). For photoreal footage use Veo mode; for real photos use
the documentary/educational mode. Never copy another channel's script or
shots — take the formula, write your own story, verify facts.

## The formula (120s, 12 cues x 10s, 9:16)

1. **Hook (0–10s)** — break a misconception: "এই ভবনটা আসলে শেষই হয়নি!"
   Present-day scene, big headline, zoom_in.
2. **Era by era (10–100s)** — one cue per beat. Each era auto-changes flag,
   clothing, vehicle, skyline and building condition. Construction beats use
   `build=(from, to)` so walls rise / scaffolding shows; a turning-point beat
   stops or damages the build.
3. **Summary (100–110s)** — "একটা ভবন, চারটা জীবন" + emotional line,
   `shot='summary_montage'` (era panels side by side).
4. **Close (110–120s)** — comment question: "আপনি কি জানতেন? কোন ভবনের
   গল্প শুনতে চান?" `shot='aerial_establishing'`, series badge.

## Shot system — the picture changes with the narration

**Rule: never repeat the same shot two cues in a row.** One building sitting
centre-frame for 120s is the fastest way to lose viewers; the demo reels cut
to a new scene every beat. Each cue picks a `shot` matching its narration:

| shot | picture | use for |
|---|---|---|
| `exterior_era` | building + era flag/vehicle/people (default) | hook, establishing |
| `riverfront` | river lower half, big boats, ghat steps, building far bank | founding by a river, trade, arrival |
| `construction` | scaffolding, workers carrying bricks, pulley crane, mortar pit | building begins / rises |
| `map_context` | parchment map, district highlight, pin, dashed route | where it is, capital moves, journey |
| `detail_closeup` | gate/dome/tomb/inscription fills frame (`variant=`) | key person/place, signature detail |
| `interior` | arched hall, columns, lamps (`variant=court/barracks/mosque/hall`) | court life, barracks, prayer, office |
| `ruin_decay` | vines, rubble, broken wall, crows, dull light | abandonment, neglect |
| `street_life` | era shops, crowd, vehicles in front, building behind | city grows around it, renaming era |
| `restoration` | scaffold, half-cleaned wall, sign board, wheelbarrow | archaeology / conservation begins |
| `museum_today` | display cases, artifacts, visitors, rope barrier | museum / heritage today |
| `night_lights` | lit windows, lamps, string lights, water reflection | emotional / festival beat |
| `summary_montage` | era panels side by side (`panels=[...]`) | "একটা ভবন, চারটা জীবন" summary |
| `aerial_establishing` | top-down plan: walls, courtyard, river, roads | opening context or closing pull-back |

Suggested 12-cue rotation (Lalbagh sample): exterior → riverfront →
construction → map → tomb closeup → ruin → street → restoration →
barracks interior → museum → montage → aerial. Adapt to the story; the
only hard rule is change every cue.

On-screen system: big yellow year + era name at top, Bangla karaoke subtitle
(word-by-word highlight) at bottom, series badge top-left. Spoken years in
words ("ষোলোশো আটাত্তর"), label in Bangla digits ("১৬৭৮").

## Commands

```bash
python scripts/gv.py init lalbagh_heritage --genre heritage --duration 120 --size 9:16 --lang bn
# edit projects/lalbagh_heritage/scenes.py (SPECS) + input.srt, set "srt": "input.srt" in project.json
python scripts/gv.py preview lalbagh_heritage 2 1,5,9     # contact sheet for one scene
python scripts/gv.py frames lalbagh_heritage 5,25,55,95,115
python scripts/gv.py all lalbagh_heritage                  # render + music + mux + verify
```

Voice: put the full voiceover path in project.json `"voice"` (parts placed at
cue marks, one TTS speed for the whole episode). Without voice, music-only
render still works. Music default: cinematic preset, -26 dB.

## Scene spec reference

`make_heritage_scenes([dict(...), ...])` — one dict per SRT cue.

| key | values | notes |
|---|---|---|
| `era` | mughal / british / pakistan / bangladesh / present | flag, clothes, vehicle, skyline, condition |
| `year` | text | big yellow top label, Bangla digits |
| `era_name` | text | small white label under year |
| `subtitle` | Bangla line | karaoke, timed across cue (length-weighted) |
| `building` | fort / palace / hall / minar / station / bridge | parameterized model |
| `build` | (from, to) 0..1 | construction progress across the scene |
| `condition` | fresh / weathered / ruined / restored | overrides era default |
| `camera` | orbit / zoom_in / zoom_out / pan / aerial / still | crop-window camera |
| `headline` | text | big hook text, first ~3.4s |
| `badge` | text | series badge top-left |
| `focus` | (x, y) 0..1 | zoom target |
| `people` | int | walking figures (era clothing) |
| `vehicle` | auto / boat / cart / vintage_car / rickshaw / car / none | auto = by era |
| `seed` | int | people/tree randomness |
| `shot` | see shot table above | scene type for this cue (default exterior_era) |
| `variant` | court/barracks/mosque/hall, gate/dome/tomb/inscription | interior / detail_closeup flavour |
| `panels` | list of dict(era, label, build, condition) | summary_montage only |

Era defaults: mughal = green standard, horse cart + river boat, no skyline;
british = Union Jack, vintage car; pakistan = Pakistan flag, rickshaw;
bangladesh/present = BD flag, rickshaw/car, growing skyline.

## Script rules

- Hook must break a belief, not ask a generic question.
- One new fact per cue; end each era beat on a small cliff ("কিন্তু তারপর...").
- Verify dates/names; disputed claims get "কথিত আছে", never stated as fact.
- Summary line counts the lives; closing line is emotional and shareable.
- Karaoke timing is length-weighted across the cue, not word-synced to voice;
  keep cue text = spoken text so highlight roughly tracks narration.

## Thumbnail

```python
from vc_heritage import heritage_thumbnail
heritage_thumbnail(SPECS[0], 'হুক লাইন!', badge='একটা ভবন, একাধিক জীবন', path='thumbnail.jpg')
```
