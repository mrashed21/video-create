# Storyboard & Voiceover Script — নিজের VPS-এ Custom Domain Mail Server (90s)

- **Mode**: `animated` (`gv.py` 2D Motion-Graphics Tutorial/Documentary Mode — also compatible with `remotion-studio` & Veo Mode A)
- **Genre**: `tutorial`
- **Duration**: `90s` (`9` cues × `10s`, `0.4s` slide transition gap)
- **Format**: `9:16` Vertical (`1080x1920`), `30 fps`
- **Language**: `bn` (Bangla narration & captions + English technical terms)
- **Font**: `Hind Siliguri Bold` (Bangla) + `Poppins Bold` (English tech badges/terminal)
- **Palette**: Deep Navy `#0B132B`, Slate Card `#1C2541`, Electric Cyan `#00D4FF`, Emerald Pass `#10B981`, Alert Coral `#F43F5E`, Warm Ivory `#F8FAFC`
- **Music Preset**: `lofi` (`-30 dB` RMS so user voiceover sits clearly on top)
- **Safe Area**: Bottom `22%` kept clear for Bangla subtitles / Reels & Shorts UI.

---

## Visual Consistency Bible
- **Look**: Clean modern dark-mode DevOps explainer inspired by high-end tech shorts — glowing terminal windows, floating DNS record cards, animated network packets, crisp green check badges (`PASS`), smooth slide transitions.
- **Layout**: Top 15% step badge/progress bar (`Step 1/7` ...), Center 60% hero visual (terminal / browser / architecture cards / mobile phone mockup), Bottom 22% reserved for Bangla caption plate.

---

## Scene & Cue Plan (Storyboard)

| # | Chapter | Time (`start–end`) | On-Screen Headline (Verbatim) | Hero Visual (`vc_tutorial` / `vc_edu`) | Motion / SFX |
|---|---|---|---|---|---|
| 1 | Hook | `0:00–0:09.6` | VPS-এ ফ্রি কাস্টম ইমেইল! | Red crossed-out `\$6/user` paid mail badge slides away; glowing VPS server rack spawns floating custom envelopes (`info@`, `support@`, `sales@`) with cyan light trails. | `whoosh` (`0.3s`), `pop` |
| 2 | Step 1: Pre-Flight | `0:10–0:19.6` | ৩টা বাধ্যতামূলক Pre-Check | Terminal window mockup (`vc_tutorial`) typing checks one-by-one with popping green badges: `Port 25: OPEN ✓`, `MXToolbox: 0 Blacklist ✓`, `4GB RAM + 4GB Swap ✓`. | `click` (`10.3s`), `ding` |
| 3 | Step 2: Clean & UFW | `0:20–0:29.6` | Port 80/443 ফ্রি + Firewall | Split graphic: old `PM2` & `Host Nginx` icons fade out to free `80/443`; glowing UFW shield rises lighting up ports `25`, `465`, `587`, `993`, `80`, `443`. | `whoosh` (`20.3s`) |
| 4 | Step 3: DNS & MX | `0:30–0:39.6` | DNS + Namecheap Custom MX | Browser mockup showing DNS table cards (`A mail`, `autoconfig`, `autodiscover`, `SPF`, `DMARC`) sliding in; coral highlight ring zooms onto `MAIL SETTINGS → Custom MX` with animated cursor click ripple. | `pop` (`30.3s`), `click` |
| 5 | Step 4: Mailcow | `0:40–0:49.6` | Docker + Mailcow + Auto SSL | Docker whale / container grid (`18 containers UP`) builds up; RAM gauge drops `1.5 GB` as `SKIP_CLAMD=y` toggles on; `IPv4 Only` tag + golden Let's Encrypt padlock locks onto `mail.domain`. | `click` (`40.3s`), `ding` |
| 6 | Step 5: Admin & DKIM | `0:50–0:59.6` | `/admin` + Auto 2048-bit DKIM | Browser address bar highlights `mail.domain/admin`; green `Key valid · 2048-bit DKIM` card copies into DNS card; `info@` mailbox card pops with `Full Name` checkmark. | `ding` (`50.3s`), `pop` |
| 7 | Step 6: Spam Fix | `1:00–1:09.6` | Spam → Primary Inbox ফিক্স | Left: envelope hits `Spam` folder (`PTR Mismatch` badge); glowing switch flips to two solution cards: `1. PTR + Warm-up` and `2. Free Brevo SMTP Relay (587)` → envelope flies straight into green `Primary Inbox ✓`. | `pop` (`60.3s`), `chime` |
| 8 | Step 7: Clients | `1:10–1:19.6` | Gmail, Outlook ও Node.js | Central `mail.domain` hub (`IMAP 993` / `SMTP 465·587`) sends glowing sync beams to 4 clean device/app cards: `SOGo Webmail`, `Gmail App`, `Outlook`, and `Node.js nodemailer`. | `click` (`70.3s`) |
| 9 | Outro & Scale | `1:20–1:29.6` | ১ VPS = আনলিমিটেড ডোমেইন | Clean architecture diagram: `Web VPS (Frontend/Backend/Admin)` separate from `Mail VPS` powering multiple company domains (`domain1`, `domain2`, `domain3`) with `\$0/month extra` golden badge & follow CTA. | `chime` (`80.3s`) |

---

## Full Bangla Voiceover Script (Recording Sheet)

*(Target reading pace: ~2.1–2.3 words/sec — natural, energetic, clear pause between cues.)*

**[0:00 – 0:09.6] — Cue 1 (Hook)**
> প্রতি মাসে **পেইড মেইল** ছাড়াই নিজের **VPS** আর **ডোমেইন** দিয়ে আনলিমিটেড প্রফেশনাল ইমেইল বানানো সম্ভব। আজ হাতে-কলমে সেটাই শিখলাম।

**[0:10 – 0:19.6] — Cue 2 (Pre-Flight Check)**
> শুরুতেই VPS-এ **৩টা জিনিস** চেক করতে হয় — **Outbound Port 25** খোলা আছে কিনা, **IP Blacklist** ক্লিন কিনা, আর **৪ জিবি Swap**।

**[0:20 – 0:29.6] — Cue 3 (Clean Ports & Firewall)**
> পুরোনো **PM2** আর **Host Nginx** বন্ধ করে পোর্ট **80 ও 443** ফ্রি করতে হয়, আর **UFW Firewall**-এ সব মেইল পোর্ট ওপেন রাখতে হয়।

**[0:30 – 0:39.6] — Cue 4 (DNS & Namecheap Gotcha)**
> DNS-এ **A mail**, **autoconfig**, **autodiscover**, **SPF** আর **DMARC** বসাতে হয়। মনে রাখবে, **Namecheap**-এ আলাদা **MAIL SETTINGS** থেকে **Custom MX** অন করতে হয়।

**[0:40 – 0:49.6] — Cue 5 (Docker + Mailcow)**
> এরপর **Docker** দিয়ে **Mailcow** ইনস্টল করলাম। **`SKIP_CLAMD=y`** দিয়ে **১.৫ জিবি RAM** বাঁচিয়ে Postfix **IPv4-only** করলাম, আর **SSL** অটো হয়ে গেল।

**[0:50 – 0:59.6] — Cue 6 (Admin Panel & Auto DKIM)**
> একটা বড় টিপস — Admin লগইন থাকে **`/admin`** লিংকে। ডোমেইন অ্যাড করলেই **2048-bit DKIM** অটো তৈরি হয়, সেটা DNS-এ বসিয়ে মেইলবক্স বানালাম।

**[1:00 – 1:09.6] — Cue 7 (Fixing Spam → Primary Inbox)**
> প্রথম টেস্টে **Receive** হলো, কিন্তু **Send** গেল **Spam**-এ! সমাধান — **PTR ফিক্স ও Warm-up**, অথবা Mailcow-এ ফ্রি **Brevo SMTP Relay** লাগানো।

**[1:10 – 1:19.6] — Cue 8 (Gmail, Outlook & Node.js)**
> শুধু Webmail না — **IMAP Port 993** আর **SMTP 465 বা 587** দিয়ে **Gmail App**, **Outlook** আর **Node.js nodemailer**-এও ফুল লগইন করা যায়।

**[1:20 – 1:29.6] — Cue 9 (Outro — Multi-Domain Architecture)**
> আর সবচেয়ে সেরা সুবিধা — ওয়েবসাইট **অন্য VPS-এ** রেখে এই **একটা Mail VPS** দিয়েই আনলিমিটেড ডোমেইনের অফিসিয়াল ইমেইল ফ্রি চালাতে পারবে!
