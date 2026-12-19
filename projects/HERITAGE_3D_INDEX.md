# Heritage 3D Series — Complete Asset Index (`video-create`)

All 8 Three.js Heritage 3D episodes have their full source documents, voice parts, SRTs, captions, audio mixes, 3D TSX compositions, render scripts, preview frames, contact sheets, thumbnails, and final compressed MP4s organized under `video-create/`.

| Ep | Title / Topic | Project Folder | Composition & Render Script | Final MP4 & Thumbnail |
|---|---|---|---|---|
| 1 | **Lalbagh Fort (লালবাগ কেল্লা)** | `video-create/projects/lalbagh_heritage/` | `src/compositions/LalbaghHeritage3D.tsx` · `scripts/render_lalbagh_3d.mjs` | `out/lalbagh_heritage_3d.mp4` · `out/lalbagh_heritage_3d_thumb.jpg` |
| 2 | **Curzon Hall (কার্জন হল)** | `video-create/projects/curzon_hall/` | `src/compositions/CurzonHallHeritage3D.tsx` · `scripts/render_curzon_3d.mjs` | `out/curzon_hall_3d.mp4` · `out/curzon_hall_3d_thumb.jpg` |
| 3 | **Ahsan Manzil (আহসান মঞ্জিল)** | `video-create/projects/ahsan_manzil/` | `src/compositions/AhsanManzilHeritage3D.tsx` · `scripts/render_ahsan_3d.mjs` | `out/ahsan_manzil_3d.mp4` · `out/ahsan_manzil_3d_thumb.jpg` |
| 4 | **Kamalapur Railway Station (কমলাপুর স্টেশন)** | `video-create/projects/kamalapur_station/` | `src/compositions/KamalapurStationHeritage3D.tsx` · `scripts/render_kamalapur_3d.mjs` | `out/kamalapur_station_3d.mp4` · `out/kamalapur_station_3d_thumb.jpg` |
| 5 | **HSIA Terminal 3 (হজরত শাহজালাল বিমানবন্দর টার্মিনাল ৩)** | `video-create/projects/hsia_terminal3/` | `src/compositions/HsiaTerminal3Heritage3D.tsx` · `scripts/render_hsia_3d.mjs` | `out/hsia_terminal3_3d.mp4` · `out/hsia_terminal3_3d_thumb.jpg` |
| 6 | **Padma Bridge (পদ্মা সেতু)** | `video-create/projects/padma_bridge/` | `src/compositions/PadmaBridgeHeritage3D.tsx` · `scripts/render_padma_3d.mjs` | `out/padma_bridge_3d.mp4` · `out/padma_bridge_3d_thumb.jpg` |
| 7 | **Rooppur Nuclear Power Plant (রূপপুর পারমাণবিক বিদ্যুৎকেন্দ্র)** | `video-create/projects/rooppur_nuclear/` | `src/compositions/RooppurNuclearHeritage3D.tsx` · `scripts/render_rooppur_3d.mjs` | `out/rooppur_nuclear_3d.mp4` (240s) · `out/rooppur_nuclear_shorts_3d.mp4` (170s) · `out/rooppur_nuclear_3d_thumb.jpg` |
| 8 | **Dhaka Metro Rail MRT Line 6 (ঢাকার মেট্রোরেল)** | `video-create/projects/dhaka_metrorail/` | `src/compositions/DhakaMetroHeritage3D.tsx` · `scripts/render_metro_3d.mjs` | `out/dhaka_metrorail_3d.mp4` (240s) · `out/dhaka_metrorail_shorts_3d.mp4` (170s) · `out/dhaka_metrorail_3d_thumb.jpg` |

## Shared 3D Heritage Engine (`video-create/remotion-studio/src/components/3d/heritage/` & `ui/`)
- `HeritageProps3D.tsx`, `heritageTextures.ts`, `HeritageSpecialScenes3D.tsx`
- `LalbaghFort3D.tsx`
- `CurzonHall3D.tsx`, `CurzonSpecialScenes3D.tsx`, `curzonTextures.ts`
- `AhsanManzil3D.tsx`, `AhsanSpecialScenes3D.tsx`, `ahsanTextures.ts`
- `KamalapurStation3D.tsx`, `KamalapurSpecialScenes3D.tsx`, `kamalapurTextures.ts`
- `HsiaTerminal3D.tsx`, `HsiaSpecialScenes3D.tsx`, `hsiaTextures.ts`
- `PadmaBridge3D.tsx`, `PadmaSpecialScenes3D.tsx`, `padmaTextures.ts`
- `RooppurPlant3D.tsx`, `RooppurSpecialScenes3D.tsx`, `rooppurTextures.ts`
- `DhakaMetro3D.tsx`, `MetroSpecialScenes3D.tsx`, `metroTextures.ts`
- `RealisticHeritagePerson3D.tsx`, `HeritageMocapPerson3D.tsx`
- `src/components/ui/HeritageOverlays.tsx`
