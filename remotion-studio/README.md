# Remotion + Three.js 3D Cinema Video Studio (`gemini/remotion-studio/`)

**High-End 3D ভিডিও আউটপুট এবং রিয়েল ৩ডি হিউম্যান ক্যারেক্টার** বানানোর জন্য `gemini/` মেইন প্রোজেক্টের ভেতর সেটআপ করা **Remotion + React Three Fiber + Three.js** স্টুডিও।

## কেন এই আপগ্রেডটি বিশেষ?
- **রিয়েল 3D রিগড হিউম্যান ক্যারেক্টার (`GLBCharacter3D`)**: ফটোরিয়ালিস্টিক `.glb` / `.gltf` 3D মানুষ সরাসরি লোড করে Remotion-এর ফ্রেম-বাই-ফ্রেম টাইমলাইনের সাথে নিখুঁতভাবে অ্যানিমেট করা যায়।
- **বিল্ট-ইন ARKit ফেসিয়াল এক্সপ্রেশন ও হিউম্যানয়েড পোজ ইঞ্জিন**: `expression="smile" | "laugh" | "warm" | "surprised"` এবং `pose="idle" | "walk" | "laugh" | "offer" | "wave"` দিয়ে স্বয়ংক্রিয় হাসি, চোখের পাতা পড়া (`autoBlink`), শ্বাস-প্রশ্বাস, হাঁটা ও হাতের ভঙ্গি চালানো যায়।
- **৬টি রেডি 3D রিগড মডেল আগে থেকেই বান্ডেল করা আছে (`public/models/`)**:
  - `avaturn.glb` — ফটোরিয়ালিস্টিক 3D মানুষ (১৮৭টি ARKit ফেসিয়াল ব্লেন্ডশেপসহ)
  - `brunette.glb` — রিয়েলিস্টিক 3D মানুষ (২৮৮টি ফেসিয়াল ও লিপ-সিঙ্ক ব্লেন্ডশেপসহ)
  - `Michelle.glb` — টেক্সচার্ড রিগড 3D মানুষ (স্কেলেটাল অ্যানিমেশনসহ)
  - `Soldier.glb` — রিগড 3D মানুষ (`Idle`, `Walk`, `Run` ক্লিপসহ)
  - `Xbot.glb` — রিগড হিউম্যানয়েড (`idle`, `walk`, `run`, `agree`, `headShake`, `sad_pose`)
  - `RobotExpressive.glb` — রিগড এক্সপ্রেসিভ 3D রোবট (`Wave`, `Idle`, `Dance`, `Jump`)
- **সিনেমাটিক ৩-পয়েন্ট লাইটিং ও রিয়েল শ্যাডো**: `ContactShadows`, সূর্যাস্তের ওয়ার্ম রিম-লাইট, গ্লসি ক্লিয়ারকোট PBR ম্যাটেরিয়াল ও 3D ক্যামেরা ডলি মুভ।
- **১০০% নিখুঁত বাংলা টেক্সট**: Google Chrome-এর DirectWrite/HarfBuzz ইঞ্জিন ও লোকাল `HindSiliguri-Bold.ttf` ফন্টে বাংলা যুক্তবর্ণ ঝকঝকে আসে।

## কীভাবে ব্যবহার করবেন?

### ১. লাইভ প্রিভিউ স্টুডিও খুলতে (ব্রাউজারে)
```powershell
cd C:\Users\mrashed21\Downloads\files\gemini\remotion-studio
npm run studio
```

### ২. স্টিল ফ্রেম প্রিভিউ (PNG) নিতে
```powershell
npm run still:fuchka
npm run still:sunset
npm run still:avatar
```

### ৩. ফাইনাল High-End MP4 ভিডিও রেন্ডার করতে
```powershell
npm run render:fuchka3d
npm run render:avatar
```

## নিজের কাস্টম রিয়েল 3D মানুষ যোগ করবেন কীভাবে? (ফ্রি!)
1. নিচের যেকোনো ফ্রি টুল থেকে আপনার পছন্দের রিয়েল 3D মানুষের `.glb` ডাউনলোড করুন (চাইলে বাংলাদেশি পোশাক, ছেলে/মেয়ে বা নিজের ছবি থেকে 3D অ্যাভাটার):
   - **[Avaturn](https://avaturn.me/)** — নিজের ছবি বা কাস্টমাইজার থেকে ফটোরিয়ালিস্টিক `.glb` মানুষ (ARKit ফেস এক্সপ্রেশনসহ)
   - **[Mixamo](https://www.mixamo.com/)** — ফ্রি 3D হিউম্যান ক্যারেক্টার + শত শত হাঁটা, কথা বলা, হাসা ও ড্যান্স অ্যানিমেশন (Blender দিয়ে `.glb` এক্সপোর্ট)
   - **[MakeHuman / MPFB2 (Blender)](https://static.makehumancommunity.org/mpfb.html)** — ১০০% ফ্রি ও CC0 কমার্শিয়াল-সেফ রিয়েলিস্টিক 3D মানুষ
   - **[Meshy](https://www.meshy.ai/) / [Tripo3D](https://www.tripo3d.ai/)** — বাংলা/ইংরেজি প্রম্পট বা ছবি থেকে সরাসরি 3D `.glb` ক্যারেক্টার জেনারেট
2. ডাউনলোড করা ফাইলটি `public/models/` ফোল্ডারে রাখুন (যেমন `public/models/my_character.glb`)।
3. যেকোনো সিনে মাত্র ১ লাইনে ব্যবহার করুন:
   ```tsx
   <GLBCharacter3D
     modelPath="models/my_character.glb"
     pose="idle"
     expression="warm"
     position={[0, 0, 0]}
     scale={1.05}
   />
   ```
