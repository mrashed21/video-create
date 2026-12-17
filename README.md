# Gemini Universal Video Studio (`gemini/`)

**Google Gemini**-র জন্য তৈরি একটি সম্পূর্ণ কাস্টম ভিডিও স্টুডিও। এটি দিয়ে আপনি **১৫ সেকেন্ড থেকে ৫ মিনিট (বা তারও বেশি)** দৈর্ঘ্যের **যেকোনো ধরনের ভিডিও** বানাতে পারবেন —

- **Real Video / Google Veo Mode**: রিয়েলিস্টিক/সিনেমাটিক AI ভিডিও ক্লিপ (Veo 3 / ক্যামেরা ফুটেজ) + অটো-স্টিচিং, ট্রানজিশন, ভয়েসওভার অটো-ডাকিং, মিউজিক ও সাবটাইটেল।
- **Funny / Comedy Mode**: কার্টুন ফেস এক্সপ্রেশন, কমিক স্পিচ বাবল, পাঞ্চলাইন ক্যামেরা শেক, মিম ব্যাজ, ফানি SFX (`boing`, `pop`, `buzzer`)।
- **Robotic / AI / Sci-Fi Mode**: মডুলার রোবট ক্যারেক্টার, সার্কিট ব্যাকগ্রাউন্ড, HUD/রাডার, নিউরাল নেটওয়ার্ক, গ্লিচ ট্রানজিশন, স্ক্যানলাইন, সাইবার মিউজিক ও SFX (`beep`, `servo`, `glitch`, `zap`)।
- **Tutorial / How-To Mode**: মোবাইল/ব্রাউজার/টার্মিনাল মকআপ, অ্যানিমেটেড মাউস কার্সর + ক্লিক রিপল, কিবোর্ড কি-ক্যাপ, স্টেপ কার্ড, হাইলাইট রিং, লো-ফাই মিউজিক ও `click`/`ding` SFX।
- **Educational / Explainer Mode (ডিফল্ট 2D ডকুমেন্টারি ইঞ্জিন — `gv.py`)**: সংবিধান, তথ্যচিত্র ও শিক্ষামূলক ভিডিওর জন্য আগের মতোই পরিচ্ছন্ন 2D ডকুমেন্টারি স্টাইল — হোয়াইটবোর্ড, সংবিধান বই, দাঁড়িপাল্লা, ভোটবাক্স, চার্ট/ইনফোগ্রাফিক, প্যারালাক্স ব্যাকগ্রাউন্ড ও অরিজিনাল মিউজিক।
- **Heritage 3D Mode (`--genre heritage`)**: "একটা ভবন, একাধিক জীবন" — পরিচিত ভবন/জায়গার যুগে যুগে বদলে যাওয়া গল্প। Isometric 2.5D low-poly ভবন, যুগ অনুযায়ী পতাকা/পোশাক/যান বদল, উপরে বড় হলুদ বছর-label, নিচে karaoke subtitle, নির্মাণ build-up animation ও aerial শেষ দৃশ্য। ফর্মুলা: ভুল ধারণা ভাঙা হুক → যুগে যুগে গল্প → সারসংক্ষেপ → আবেগের শেষ → কমেন্ট প্রশ্ন (১২০ সেকেন্ড, 9:16)। গাইড: `references/heritage-guide.md`, টপিক: `references/heritage-topics.md`, sample: `projects/lalbagh_heritage/`।
- **Funny / Story / Character 3D Mode (ডিফল্ট রিয়েল 3D স্টুডিও — `remotion-studio/`)**: ফানি, কমেডি, ইমোশনাল ও ক্যারেক্টার-ভিত্তিক ভিডিওর জন্য **Remotion + Three.js + React Three Fiber** — রিয়েল ৩ডি রিগড হিউম্যান (`.glb`), ১২টি রিয়েল মোক্যাপ মুভমেন্ট, ARKit ফেস এক্সপ্রেশন ও অটো-সিন ডিরেক্টর।

---

## ফোল্ডার স্ট্রাকচার

| ফাইল / ফোল্ডার | কাজ |
|---|---|
| `remotion-studio/` | **High-End 3D Remotion + Three.js স্টুডিও** (রিয়েল ৩ডি রিগড হিউম্যান `.glb` ক্যারেক্টার, সিনেমা লাইটিং ও 3D অ্যানিমেশন) |
| `GEM_INSTRUCTIONS.md` | Google Gemini **Custom Gem**-এর Instructions বক্সে সরাসরি কপি-পেস্ট করার প্রম্পট |
| `GEMINI_MEMORY.txt` | Gemini **Saved Info / Memory**-তে সেভ করার শর্ট রুলস |
| `SKILL.md` | Antigravity / Gemini Agent-এর জন্য মূল স্কিল ফাইল |
| `colab_runner.ipynb` | Google Colab-এ ফ্রি Linux + FFmpeg + বাংলা ফন্টসহ ভিডিও রেন্ডার করার নোটবুক |
| `scripts/gv.py` | মেইন CLI (`doctor`, `init`, `plan`, `preview`, `render`, `music`, `sfx`, `mux`, `stitch`, `verify`, `all`) |
| `scripts/engine/` | সম্পূর্ণ ভিডিও, প্রপস, মিউজিক, SFX ও রিয়েল-ক্লিপ স্টিচার ইঞ্জিন |
| `references/` | Gem Knowledge-এ আপলোড করার জন্য API, ডিজাইন সিস্টেম, সিন রেসিপি ও Veo রিয়েল-ভিডিও গাইড |
| `examples/` | রেডি উদাহরণ (`funny-15s`, `robot-60s`, `tutorial-90s`, `realvideo-veo-template`) |

---

## Google Gemini-তে সেটআপ করবেন কীভাবে?

### ধাপ ১: Gemini Saved Info (Memory)-তে সেভ করুন
1. `gemini.google.com` -> **Settings** -> **Saved Info** খুলুন।
2. `GEMINI_MEMORY.txt`-এর লাইনগুলো একে একে যোগ করুন।

### ধাপ ২: একটি Custom Gem তৈরি করুন
1. `gemini.google.com` -> **Gem Manager** -> **New Gem**।
2. নাম দিন: **Gemini Universal Video Studio**।
3. **Instructions** বক্সে `GEM_INSTRUCTIONS.md`-এর পুরো লেখা কপি-পেস্ট করুন।
4. **Knowledge (Files)**-এ নিচের ফাইলগুলো আপলোড করুন:
   - `SKILL.md`
   - `references/engine-api.md`
   - `references/design-system.md`
   - `references/scene-recipes.md`
   - `references/veo-realvideo-guide.md`
   - `references/heritage-guide.md`
   - `references/heritage-topics.md`
   - `references/workflow.md`
   - `assets/scene_template.py`
   - `scripts/gv.py`
   - `examples/funny-15s/scenes.py`
   - `examples/robot-60s/scenes.py`

### ধাপ ৩: ভিডিও বানানো শুরু করুন!
Gem-এ গিয়ে যেকোনো ভাষায় (বাংলা বা English) শুধু বলুন:
- *"১৫ সেকেন্ডের একটা মজার (Funny) বাংলা রিল বানাও — টপিক: অফিসের সোমবার সকাল"*
- *"৩ মিনিটের একটা Real Video বানাও (Veo Mode) — টপিক: ভবিষ্যতের স্মার্ট ঢাকা শহর"*
- *"৯০ সেকেন্ডের একটা Python Tutorial ভিডিও বানাও 16:9 ফরম্যাটে"*
- *"৫ মিনিটের একটা Robotic/AI Documentary বানাও"*
- *"লালবাগ কেল্লা নিয়ে Heritage 3D ভিডিও বানাও — একটা ভবন, একাধিক জীবন"*

---

## পিসি (Windows/Linux) বা Google Colab-এ রেন্ডার করা

### লোকাল পিসিতে:
```bash
python scripts/gv.py doctor
python scripts/gv.py init my_short --genre funny --duration 15 --size 9:16 --lang bn
python scripts/gv.py preview my_short 1 0.5,2.0,3.8
python scripts/gv.py all my_short
```

### Real Video / Veo ক্লিপ জোড়া লাগাতে (১৫ সেকেন্ড – ৫ মিনিট):
```bash
python scripts/gv.py init my_real_vid --mode real --genre real --duration 180 --size 9:16 --lang bn
# clips/ ফোল্ডারে Veo বা ক্যামেরার clip_01.mp4, clip_02.mp4 ... রাখুন
python scripts/gv.py all my_real_vid
```

### Heritage 3D ভিডিও (ভবনের ইতিহাস):
```bash
python scripts/gv.py init lalbagh_heritage --genre heritage --duration 120 --size 9:16 --lang bn
# projects/lalbagh_heritage/scenes.py-তে SPECS + input.srt সম্পাদনা করুন
python scripts/gv.py frames lalbagh_heritage 5,25,55,95,115
python scripts/gv.py all lalbagh_heritage
```

### High-End অটো-3D সিনেমা ভিডিও (Remotion + Three.js + Real Mocap):
```powershell
cd remotion-studio
# সরাসরি SRT বা JSON থেকে সিন অটো-সিলেক্ট করে 3D ভিডিও:
node scripts/generate-3d.mjs --spec examples/constitution_auto_3d.json --out out/constitution_3d.mp4
# ব্রাউজারে লাইভ 3D স্টুডিও এডিটর খুলতে:
npm run studio
```

### Google Colab-এ:
1. পুরো `gemini/` ফোল্ডারটি Google Drive-এ (`MyDrive/gemini`) আপলোড করুন।
2. `colab_runner.ipynb` Google Colab-এ ওপেন করে সেলগুলো রান করুন।
