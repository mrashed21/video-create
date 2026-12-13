# Remotion + Three.js Auto-3D Cinema Studio (`gemini/remotion-studio/`)

**High-End 3D ভিডিও আউটপুট, রিয়েল ৩ডি হিউম্যান ক্যারেক্টার, রিয়েল মোশন-ক্যাপচার (Mocap) মুভমেন্ট এবং সিন অনুযায়ী অটো-সিলেক্ট ডিরেক্টর**সহ `gemini/` মেইন প্রোজেক্টের ভেতর তৈরি সম্পূর্ণ **Remotion + Three.js + React Three Fiber** ভিডিও স্টুডিও।

---

## যা যা আগে থেকেই তৈরি করে রাখা হয়েছে

### ১. অটো-সিন ডিরেক্টর (`src/director/autoDirector.ts`)
আপনি শুধু **SRT ফাইল**, **সিন লিস্ট (JSON)** অথবা **প্রম্পট** দিলেই ডিরেক্টর বাংলা ও ইংরেজি কিওয়ার্ড বিশ্লেষণ করে প্রতিটি সিনের জন্য **নিজে নিজেই অটো-সিলেক্ট** করে নেয়:
- উপযুক্ত **3D এনভায়রনমেন্ট ও হিরো 3D প্রপ**
- উপযুক্ত **রিয়েল 3D মানুষ (ছেলে/মেয়ে) ও রোবট কাস্ট**
- **রিয়েল মোক্যাপ বডি মুভমেন্ট** (হাঁটা, হাত নেড়ে বোঝানো, আলোচনা, হাসি, ওয়েভ, ড্যান্স) + **ARKit ফেসিয়াল এক্সপ্রেশন** (হাসি, কথা বলার লিপ-সিঙ্ক, চোখের পাতা পড়া)
- **সিনেমাটিক 3D ক্যামেরা মুভমেন্ট** (`dolly_in`, `pan_right`, `orbit_slow`, `hero_rise`, `pan_left`, `comedy_shake`)

### ২. ৮টি রেডি 3D এনভায়রনমেন্ট ও অ্যানিমেটেড প্রপ (`src/components/3d/SceneEnvironments3D.tsx`)
| এনভায়রনমেন্ট আইডি | দৃশ্য ও 3D প্রপ | যেসব বাংলা/ইংরেজি কথায় অটো-সিলেক্ট হয় |
|---|---|---|
| `constitution_hall` | গ্র্যান্ড মার্বেল হল, পিলার, উজ্জ্বল খোলা 3D সংবিধান বই | সংবিধান, অনুচ্ছেদ, মূলনীতি, পরের পর্ব, স্তম্ভ, constitution, article |
| `voting_booth` | সিভিক ভোটকেন্দ্র ও অ্যানিমেটেড 3D ব্যালট বক্স (ভোট পড়া) | ভোট, গণতন্ত্র, ব্যালট, নির্বাচন, vote, ballot, democracy |
| `justice_court` | কোর্টরুম হল ও দুলতে থাকা সোনালি 3D ন্যায়বিচারের দাঁড়িপাল্লা | ন্যায়, শোষণ, সমতা, মর্যাদা, আইন, বিচার, justice, balance, scale |
| `policy_office` | মিনিস্টেরিয়াল টেবিল, খোলা নীতি বই ও লাইভ 3D চার্ট | নীতি, প্রশাসন, নির্বাচিত প্রতিনিধি, সরকার, policy, office, table |
| `economy_market` | বাজারের স্টল ও প্রোডিউস ক্রেটসহ উজ্জ্বল অর্থনীতির দৃশ্য | অর্থনীতি, বাজার, কৃষক, শ্রমিক, কারখানা, সমাজতন্ত্র, economy, market |
| `dhaka_street` | ঢাকার ব্যস্ত রাস্তা, স্কাইলাইন, ফুচকা গাড়ি ও প্লেট | ঢাকা, ফুচকা, ঝাল, রাস্তা, হাসাহাসি, মজার, dhaka, funny, street |
| `sunset_street` | সোনালি সূর্যাস্তের রাস্তা, সান গ্লো ও বোকেহ পার্টিকেল | সূর্যাস্ত, ভালোবাসা, বন্ধুত্ব, মিষ্টি, শেয়ার, sunset, warm, emotional |
| `tech_studio` | নিওন রিং ও হোলোগ্রাফিক 3D সিনেমা স্টেজ | রোবট, এআই, প্রযুক্তি, কোডিং, স্টুডিও, টিউটোরিয়াল, robot, ai, tech |

### ৩. ৭টি রেডি 3D রিগড ক্যারেক্টার (`public/models/`)
- `avatarsdk.glb` — ফটোরিয়ালিস্টিক পুরুষ 3D মানুষ (লোগো-মুক্ত ক্লিন 3D ফ্যাব্রিক শার্ট + ARKit ফেস)
- `avaturn.glb` — ফটোরিয়ালিস্টিক নারী 3D মানুষ (ব্লেজার + ১৮৭টি ARKit ফেস ব্লেন্ডশেপ)
- `brunette.glb` — ক্যাজুয়াল নারী 3D মানুষ (চশমা + ২৮৮টি ফেস ও লিপ-সিঙ্ক ব্লেন্ডশেপ)
- `Michelle.glb` — স্পোর্টি 3D মানুষ (স্কেলেটাল অ্যানিমেশনসহ)
- `Soldier.glb` / `Xbot.glb` — অতিরিক্ত রিগড 3D হিউম্যানয়েড
- `RobotExpressive.glb` + `CuteRobot3D` — রিগড ও গ্লসি ক্লিয়ারকোট 3D রোবট

### ৪. ১২টি রিয়েল মোশন-ক্যাপচার (Mocap) অ্যানিমেশন (`public/animations/`)
`idle`, `idle_relaxed`, `talk_explain`, `talk_discuss`, `talk_passionate`, `express_happy`, `express_laugh`, `express_wave`, `walk`, `walk_confident`, `dance`, `jog` — সবগুলোই যেকোনো হিউম্যানয়েড `.glb` অ্যাভাটারে স্বয়ংক্রিয়ভাবে রিটার্গেট হয়ে চলে (সাথে রিয়েল হাঁটার পাথ `walkFrom -> position` + `autoBlink`)।

---

## ১ কমান্ডেই অটো-সিলেক্ট 3D ভিডিও বানান

### ১. সরাসরি বাংলা SRT ফাইল থেকে অটো-3D ভিডিও:
```powershell
cd C:\Users\mrashed21\Downloads\files\gemini\remotion-studio
node scripts/generate-3d.mjs --srt ..\..\constitution-ep13-article11.srt --music public/audio/fuchka_music.wav --out out/my_auto_3d.mp4
```

### ২. JSON সিন লিস্ট থেকে অটো-3D ভিডিও (প্রিভিউ বা ফাইনাল MP4):
```powershell
# শুধু প্রিভিউ PNG চেক করতে:
node scripts/generate-3d.mjs --spec examples/constitution_auto_3d.json --preview

# ফাইনাল Full HD 3D MP4 রেন্ডার করতে:
node scripts/generate-3d.mjs --spec examples/constitution_auto_3d.json --out out/constitution_3d.mp4
```

### ৩. সরাসরি প্রম্পট লাইন থেকে (পাইপ `|` দিয়ে সিন ভাগ করে):
```powershell
node scripts/generate-3d.mjs --prompt "অনুচ্ছেদ ১১ সংবিধান বই | ভোটকেন্দ্রে ব্যালট বক্স | সূর্যাস্তের আলোয় বন্ধুত্ব" --out out/prompt_3d.mp4
```
*(16:9 YouTube ল্যান্ডস্কেপের জন্য `--landscape` এবং বাংলা সাবটাইটেল বারের জন্য `--subtitles` যোগ করুন।)*

### ৪. ব্রাউজারে লাইভ 3D স্টুডিও এডিটর খুলতে:
```powershell
npm run studio
```

## নিজের আরও কাস্টম রিয়েল 3D মানুষ যোগ করতে (ফ্রি!)
**Avaturn**, **Mixamo**, **MakeHuman/MPFB2 (Blender)** অথবা **Meshy/Tripo3D** থেকে `.glb` মডেল `public/models/`-এ রাখলেই `GLBCharacter3D` এবং আমাদের ১২টি রিয়েল মোক্যাপ অ্যানিমেশন সেটির সাথে সরাসরি কাজ করবে।
