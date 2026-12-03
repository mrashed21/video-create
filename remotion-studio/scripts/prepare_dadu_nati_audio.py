"""Prepare audio assets & 30fps lip-sync RMS envelopes for the 60s Dadu-Nati Saatjon Pixar reel.

Outputs:
- gemini/remotion-studio/src/data/daduNatiAudioData.json  (30fps RMS lip-sync envelopes + exact timing)
- gemini/remotion-studio/public/audio/dadu_nati/music_60s.wav (copyright-free light instrumental, no vocals)
- gemini/remotion-studio/public/audio/dadu_nati/sfx_60s.wav   (subtle Pixar-comedy SFX)
- gemini/remotion-studio/public/audio/dadu_nati/clip_01_mix.wav .. clip_06_mix.wav (10.0s mixed audio per clip)
- gemini/remotion-studio/public/audio/dadu_nati/full_60s_mix.wav (60.0s full mixed audio)
- dadu_nati_saatjon_60s.srt (synced 60s Bengali subtitle file)
"""
import json
import math
import os
import subprocess
import wave
import numpy as np

ROOT = r"C:\Users\mrashed21\Downloads\files"
STUDIO = os.path.join(ROOT, "gemini", "remotion-studio")
VOICE_DIR = os.path.join(STUDIO, "public", "audio", "dadu_nati")
DATA_OUT = os.path.join(STUDIO, "src", "data", "daduNatiAudioData.json")
SRT_OUT = os.path.join(ROOT, "dadu_nati_saatjon_60s.srt")

SR = 44100
FPS = 30
TOTAL_SEC = 60.0
TOTAL_SAMPLES = int(SR * TOTAL_SEC)

# Exact 10-second clip layout (6 clips x 10s = 60s)
LINES = [
    {"id": "line01", "clip": 1, "speaker": "chotu", "file": "line01-chotu.mp3", "clipStart": 0.45,
     "text": "দাদু, পড়তে মন চাচ্ছে না, একটু টিভি দেখব?"},
    {"id": "line02", "clip": 1, "speaker": "dadu",  "file": "line02-dadu.mp3",  "clipStart": 4.15,
     "text": "টিভি থাক দাদুভাই, তুমি আমার সাথে গল্প করো।"},
    {"id": "line03", "clip": 2, "speaker": "chotu", "file": "line03-chotu.mp3", "clipStart": 0.55,
     "text": "আচ্ছা দাদু, আমাদের পরিবার কি সারাজীবন সাতজনেরই থাকবে? মানে আমি, বোন, তুমি, দাদি, বাবা-মা আর আমাদের বিড়াল ছানা ক্যাটি।"},
    {"id": "line04", "clip": 3, "speaker": "dadu",  "file": "line04-dadu.mp3",  "clipStart": 0.20,
     "text": "এবার আমরা একটা কুকুর কিনব, তখন আমরা আটজন হয়ে যাব।"},
    {"id": "line05", "clip": 3, "speaker": "chotu", "file": "line05-chotu.mp3", "clipStart": 5.10,
     "text": "কুকুরটা তো বিড়াল ছানাটিকে মেরে ফেলবে, তখন আমরা আবার সাতজন হয়ে যাব।"},
    {"id": "line06", "clip": 4, "speaker": "dadu",  "file": "line06-dadu.mp3",  "clipStart": 0.30,
     "text": "তুমি বিয়ে করে আনলে তখন আমরা আবার আটজন হয়ে যাব।"},
    {"id": "line07", "clip": 4, "speaker": "chotu", "file": "line07-chotu.mp3", "clipStart": 5.45,
     "text": "কিন্তু বোন বিয়ে করে চলে গেলে আমরা আবার সাতজন হয়ে যাব।"},
    {"id": "line08", "clip": 5, "speaker": "dadu",  "file": "line08-dadu.mp3",  "clipStart": 0.30,
     "text": "তোমার ছেলে-মেয়ে হলে আমরা আট-নয়জন হয়ে যাব।"},
    {"id": "line09", "clip": 5, "speaker": "chotu", "file": "line09-chotu.mp3", "clipStart": 4.55,
     "text": "কিন্তু তুমি আর দাদি মারা গেলে আমরা আবার সাতজন হয়ে যাব।"},
    {"id": "line10", "clip": 6, "speaker": "dadu",  "file": "line10-dadu.mp3",  "clipStart": 0.40,
     "text": "হারামজাদা, তুই যা গিয়ে টিভি দেখ।"},
]


def decode_audio_mono(path):
    """Decode audio file to float32 mono array at SR using ffmpeg."""
    cmd = [
        "ffmpeg", "-v", "error", "-i", path,
        "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"
    ]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32).copy()


def write_wav_stereo(path, L, R):
    L = np.clip(L, -0.98, 0.98)
    R = np.clip(R, -0.98, 0.98)
    stereo = np.stack([L, R], axis=1)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def add_stereo(L, R, sig, start_sec, pan=0.0, gain=1.0):
    i0 = int(round(start_sec * SR))
    if i0 >= len(L):
        return
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    n = min(len(sig), len(L) - i0)
    if n <= 0:
        return
    ang = (pan + 1.0) * math.pi / 4.0
    L[i0:i0 + n] += sig[:n] * (gain * math.cos(ang))
    R[i0:i0 + n] += sig[:n] * (gain * math.sin(ang))


def midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def dotara_pluck(freq, dur=0.75, vel=1.0):
    """Warm folk acoustic plucked string (dotara / ukulele vibe) — cheerful rural warmth."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Warm fundamental + woody 2nd/3rd harmonics + subtle string shimmer
    y = (
        0.72 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 4.2)
        + 0.34 * np.sin(2 * np.pi * 2.0 * freq * t + 0.3) * np.exp(-t * 7.5)
        + 0.14 * np.sin(2 * np.pi * 3.005 * freq * t) * np.exp(-t * 12.0)
        + 0.06 * np.sin(2 * np.pi * 4.01 * freq * t) * np.exp(-t * 17.0)
    )
    att = min(n, max(1, int(0.004 * SR)))
    y[:att] *= np.linspace(0.0, 1.0, att)
    rel = min(n, int(0.05 * SR))
    y[-rel:] *= np.linspace(1.0, 0.0, rel)
    return y * vel


def warm_flute_note(freq, dur=1.2, vel=0.5):
    """Soft gentle bamboo bansuri-like breathy flute tone."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    vib = 1.0 + 0.0045 * np.sin(2 * np.pi * 5.1 * t) * np.clip(t / 0.35, 0, 1)
    phase = 2 * np.pi * np.cumsum(freq * vib) / SR
    y = 0.85 * np.sin(phase) + 0.12 * np.sin(2 * phase) + 0.03 * np.sin(3 * phase)
    env = np.ones(n)
    a = min(n, int(0.14 * SR))
    r = min(n, int(0.24 * SR))
    env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return y * env * vel


def soft_pad_chord(freqs, dur=2.6, vel=0.22):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.ones(n)
    a = min(n, int(0.45 * SR))
    r = min(n, int(0.65 * SR))
    env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    y = np.zeros(n)
    for f in freqs:
        y += np.sin(2 * np.pi * f * t) + 0.14 * np.sin(2 * np.pi * 2 * f * t)
    return (y / max(1, len(freqs))) * env * vel


def tabla_soft_tap(high=True, vel=0.35):
    dur = 0.16 if high else 0.24
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    if high:
        f = 340.0 * np.exp(-t * 10.0) + 210.0
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 22.0)
    else:
        f = 138.0 * np.exp(-t * 14.0) + 78.0
        y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 11.5)
    att = min(n, int(0.003 * SR))
    y[:att] *= np.linspace(0, 1, att)
    return y * vel


def build_village_comedy_music():
    """Compose a 60s original copyright-free lighthearted golden-afternoon Bangladeshi village acoustic bed."""
    L = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    R = np.zeros(TOTAL_SAMPLES, dtype=np.float64)

    bpm = 104.0
    beat = 60.0 / bpm
    bar = 4 * beat
    # Bright warm G-major / folk pentatonic progression (G - D - Em - C)
    chords = [
        ([55, 59, 62], [67, 71, 74, 76, 79], 43),  # G
        ([50, 54, 57], [62, 66, 69, 71, 74], 38),  # D
        ([52, 55, 59], [64, 67, 71, 74, 76], 40),  # Em
        ([48, 52, 55], [60, 64, 67, 69, 72], 48),  # C
    ]
    # Pentatonic motif steps (lighthearted playful village afternoon feel)
    arp_pattern = [0, 2, 1, 3, 2, 4, 3, 1]
    flute_phrases = [
        [(0.0, 74, 0.9), (1.0, 76, 0.7), (2.0, 79, 1.2)],
        [(0.5, 74, 0.8), (1.5, 71, 0.8), (2.5, 67, 1.1)],
        [(0.0, 71, 0.9), (1.0, 74, 0.8), (2.0, 76, 1.1)],
        [(0.5, 72, 0.7), (1.5, 71, 0.7), (2.5, 67, 1.3)],
    ]

    nbars = int(math.ceil(TOTAL_SEC / bar))
    for b in range(nbars):
        t0 = b * bar
        voicing, arp_notes, bass_m = chords[b % len(chords)]

        # Pause music briefly during the dramatic shock freeze (48.25s - 50.15s) for comic timing!
        in_shock_pause = (48.2 <= t0 <= 50.0)
        finale_boost = 1.35 if t0 >= 53.5 else 1.0

        # Soft warm pad
        if not in_shock_pause:
            pad = soft_pad_chord([midi_hz(m) for m in voicing], dur=bar + 0.35, vel=0.14 * finale_boost)
            add_stereo(L, R, pad, t0, pan=0.0, gain=1.0)

        # Warm acoustic bass note on beats 1 and 3
        for bi, bvel in [(0.0, 0.32), (2.0, 0.24)]:
            tb = t0 + bi * beat
            if 48.25 <= tb <= 50.15:
                continue
            add_stereo(L, R, dotara_pluck(midi_hz(bass_m), dur=1.1, vel=bvel * finale_boost), tb, pan=-0.12)

        # Playful dotara/ukulele eighth-note plucks
        for step in range(8):
            ts = t0 + step * (beat * 0.5)
            if ts >= TOTAL_SEC - 0.5 or (48.25 <= ts <= 50.15):
                continue
            note_m = arp_notes[arp_pattern[(step + b) % len(arp_pattern)] % len(arp_notes)]
            vel = (0.28 if step % 2 == 0 else 0.19) * finale_boost
            pan = -0.35 if step % 2 == 0 else 0.35
            add_stereo(L, R, dotara_pluck(midi_hz(note_m), dur=0.55, vel=vel), ts, pan=pan)

        # Gentle acoustic folk tap (light playful groove)
        for bi, is_hi, v in [(0.0, False, 0.20), (1.0, True, 0.14), (2.0, False, 0.17), (3.0, True, 0.16), (3.5, True, 0.10)]:
            tp = t0 + bi * beat
            if tp >= TOTAL_SEC - 0.4 or (48.25 <= tp <= 50.15):
                continue
            add_stereo(L, R, tabla_soft_tap(high=is_hi, vel=v * finale_boost), tp, pan=0.18 if is_hi else -0.15)

        # Gentle bamboo flute motif on alternating bars and finale
        if (b % 2 == 0 or t0 >= 53.5) and not in_shock_pause:
            for offset_beats, fm, fdur in flute_phrases[b % len(flute_phrases)]:
                tf = t0 + offset_beats * beat
                if tf < TOTAL_SEC - 1.2 and not (48.2 <= tf <= 50.2):
                    add_stereo(
                        L, R,
                        warm_flute_note(midi_hz(fm), dur=fdur * beat, vel=0.18 * finale_boost),
                        tf, pan=0.22
                    )

    # Smooth gentle low-pass warmth & fade in/out
    fade_in = int(1.0 * SR)
    fade_out = int(1.8 * SR)
    L[:fade_in] *= np.linspace(0, 1, fade_in)
    R[:fade_in] *= np.linspace(0, 1, fade_in)
    L[-fade_out:] *= np.linspace(1, 0, fade_out)
    R[-fade_out:] *= np.linspace(1, 0, fade_out)

    # Normalize music to -23.5 dB RMS (gentle, low volume, crystal-clear room for voices!)
    rms = math.sqrt(float(np.mean(0.5 * (L ** 2 + R ** 2))) + 1e-12)
    target_rms = 10.0 ** (-23.5 / 20.0)
    scale = target_rms / rms
    L *= scale
    R *= scale
    return L, R


def sfx_pop(f0=420, f1=760, dur=0.12, vel=0.28):
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    f = f0 + (f1 - f0) * (t / dur)
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24.0)
    return y * vel


def sfx_kitten_meow(vel=0.24):
    """Cute soft stylized kitten meow pitch-contour chime."""
    dur = 0.42
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    u = t / dur
    f = 680.0 + 360.0 * np.sin(np.pi * np.clip(u * 1.15, 0, 1)) - 180.0 * (u ** 2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = 0.7 * np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    env = np.sin(np.pi * u) ** 1.3
    return y * env * vel


def sfx_shock_freeze(vel=0.40):
    """Crisp comedic freeze/shock sting for Scene 5 Dadu's wide-eyed moment."""
    dur = 0.85
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Quick downward cartoon slide + tense comic plucked chord
    slide_n = int(0.16 * SR)
    ts = t[:slide_n]
    fs = 980.0 * np.exp(-ts * 7.5) + 170.0
    y = np.zeros(n)
    y[:slide_n] += 0.65 * np.sin(2 * np.pi * np.cumsum(fs) / SR) * np.exp(-ts * 5.0)
    # Diminished comedic stinger bell at 0.06s
    for freq in [293.66, 349.23, 415.30, 587.33]:
        y += 0.22 * np.sin(2 * np.pi * freq * t) * np.exp(-t * 4.5)
    return y * vel


def sfx_happy_run_patter(vel=0.22):
    """Cute cartoon scamper + joyful marimba flourish for Scene 6 running to TV."""
    dur = 2.4
    n = int(dur * SR)
    y = np.zeros(n)
    # Rapid playful tip-toe xylophone steps
    notes = [67, 69, 71, 74, 71, 74, 76, 79, 76, 79, 83, 86]
    for idx, m in enumerate(notes):
        t0 = idx * 0.14
        i0 = int(t0 * SR)
        sig = dotara_pluck(midi_hz(m), dur=0.18, vel=0.55)
        k = min(len(sig), n - i0)
        if k > 0:
            y[i0:i0 + k] += sig[:k]
    return y * vel


def build_sfx_track():
    L = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    R = np.zeros(TOTAL_SAMPLES, dtype=np.float64)

    # Scene 2: Cute kitten Katty meow near end of Chotu's count
    add_stereo(L, R, sfx_kitten_meow(0.24), 18.85, pan=-0.25)

    # Scene 3: Playful pop on dog idea & gentle pop on hugging Katty
    add_stereo(L, R, sfx_pop(380, 660, 0.12, 0.20), 20.15, pan=-0.2)
    add_stereo(L, R, sfx_pop(540, 340, 0.14, 0.20), 25.05, pan=0.2)

    # Scene 4: Playful wink twinkle when Dadu winks
    add_stereo(L, R, dotara_pluck(midi_hz(83), 0.35, 0.22), 30.25, pan=-0.2)
    add_stereo(L, R, dotara_pluck(midi_hz(86), 0.35, 0.20), 30.40, pan=-0.1)

    # Scene 5: THE BIG COMEDY SHOCK STING when Chotu finishes the lethal math!
    add_stereo(L, R, sfx_shock_freeze(0.36), 48.28, pan=0.0)

    # Scene 6: Chotu & Katty scamper happily toward TV + joyful comedy ending chime!
    add_stereo(L, R, sfx_happy_run_patter(0.28), 53.95, pan=0.15)
    add_stereo(L, R, sfx_kitten_meow(0.20), 55.15, pan=0.30)
    # Warm happy comedy finale chord at 57.6s
    for idx, m in enumerate([67, 71, 74, 79]):
        add_stereo(L, R, dotara_pluck(midi_hz(m), 1.4, 0.24), 57.60 + idx * 0.07, pan=-0.2 + idx * 0.14)

    return L, R


def fmt_srt_time(sec):
    ms = int(round(sec * 1000))
    h = ms // 3600000
    ms %= 3600000
    m = ms // 60000
    ms %= 60000
    s = ms // 1000
    ms %= 1000
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main():
    print("1. Decoding voice lines & extracting 30fps lip-sync RMS envelopes...")
    voice_L = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    voice_R = np.zeros(TOTAL_SAMPLES, dtype=np.float64)

    # Per-frame speaking envelopes for Dadu and Chotu across 1800 frames (60s @ 30fps)
    total_frames = int(TOTAL_SEC * FPS)
    dadu_env = np.zeros(total_frames, dtype=np.float64)
    chotu_env = np.zeros(total_frames, dtype=np.float64)

    line_meta = []
    srt_entries = []

    for idx, item in enumerate(LINES, start=1):
        fpath = os.path.join(VOICE_DIR, item["file"])
        sig = decode_audio_mono(fpath).astype(np.float64)
        dur = len(sig) / SR
        # Normalize each voice line cleanly to -14 dB RMS so both Dadu & Chotu sound crisp & balanced
        rms = math.sqrt(float(np.mean(sig ** 2)) + 1e-12)
        target = 10.0 ** (-14.0 / 20.0)
        sig = np.clip(sig * (target / rms), -0.92, 0.92)

        global_start = (item["clip"] - 1) * 10.0 + item["clipStart"]
        global_end = global_start + dur

        # Slight stereo presence (Dadu gently left, Chotu gently right)
        pan = -0.10 if item["speaker"] == "dadu" else 0.10
        add_stereo(voice_L, voice_R, sig, global_start, pan=pan, gain=1.0)

        # Compute 30fps RMS envelope for lip-sync
        spf = SR / FPS
        n_line_frames = int(math.ceil(dur * FPS))
        raw_env = np.zeros(n_line_frames, dtype=np.float64)
        for fi in range(n_line_frames):
            a = int(fi * spf)
            b = min(len(sig), int((fi + 1) * spf))
            if b > a:
                raw_env[fi] = math.sqrt(float(np.mean(sig[a:b] ** 2)))
        # Normalize against 92nd percentile so syllables cleanly swing 0..1
        p92 = float(np.percentile(raw_env, 92)) if np.any(raw_env > 0) else 1.0
        norm_env = np.clip((raw_env - 0.08 * p92) / max(1e-6, 0.88 * p92), 0.0, 1.0)
        # Light 3-tap temporal smoothing for natural jaw movement
        if len(norm_env) >= 3:
            norm_env = np.convolve(norm_env, [0.2, 0.6, 0.2], mode="same")

        f0 = int(round(global_start * FPS))
        target_arr = dadu_env if item["speaker"] == "dadu" else chotu_env
        for fi, val in enumerate(norm_env):
            gf = f0 + fi
            if 0 <= gf < total_frames:
                target_arr[gf] = max(target_arr[gf], float(val))

        line_meta.append({
            "id": item["id"],
            "clip": item["clip"],
            "speaker": item["speaker"],
            "clipStart": round(item["clipStart"], 3),
            "clipEnd": round(item["clipStart"] + dur, 3),
            "globalStart": round(global_start, 3),
            "globalEnd": round(global_end, 3),
            "duration": round(dur, 3),
            "text": item["text"],
        })
        speaker_bn = "ছোটু" if item["speaker"] == "chotu" else "দাদু"
        srt_entries.append(
            f"{idx}\n{fmt_srt_time(global_start)} --> {fmt_srt_time(global_end)}\n{speaker_bn}: {item['text']}\n"
        )
        print(f"   {item['id']} ({item['speaker']}): clip {item['clip']} [{item['clipStart']:.2f}s - {item['clipStart']+dur:.2f}s] global [{global_start:.2f}s - {global_end:.2f}s]")

    print("2. Synthesizing copyright-free light village instrumental music (no vocals)...")
    music_L, music_R = build_village_comedy_music()
    write_wav_stereo(os.path.join(VOICE_DIR, "music_60s.wav"), music_L, music_R)

    print("3. Synthesizing subtle Pixar-comedy SFX track...")
    sfx_L, sfx_R = build_sfx_track()
    write_wav_stereo(os.path.join(VOICE_DIR, "sfx_60s.wav"), sfx_L, sfx_R)

    # Auto-duck music gently by -4 dB wherever voices are speaking!
    voice_mono = 0.5 * (np.abs(voice_L) + np.abs(voice_R))
    win = int(0.18 * SR)
    kernel = np.ones(win) / win
    # Fast downsample envelope for smooth ducking
    step = 200
    v_ds = voice_mono[::step]
    k_ds = max(1, win // step)
    v_env_ds = np.convolve(v_ds, np.ones(k_ds) / k_ds, mode="same")
    v_env = np.interp(np.arange(TOTAL_SAMPLES), np.arange(len(v_env_ds)) * step, v_env_ds)
    duck = np.where(v_env > 0.015, 0.65, 1.0)
    # Smooth ducking curve
    duck_ds = duck[::step]
    duck_smooth_ds = np.convolve(duck_ds, np.ones(max(1, k_ds * 2)) / max(1, k_ds * 2), mode="same")
    duck_smooth = np.interp(np.arange(TOTAL_SAMPLES), np.arange(len(duck_smooth_ds)) * step, duck_smooth_ds)

    mix_L = voice_L + music_L * duck_smooth + sfx_L
    mix_R = voice_R + music_R * duck_smooth + sfx_R

    # Gentle soft limiter
    peak = max(float(np.max(np.abs(mix_L))), float(np.max(np.abs(mix_R))), 1e-6)
    if peak > 0.94:
        mix_L *= 0.94 / peak
        mix_R *= 0.94 / peak

    full_mix_path = os.path.join(VOICE_DIR, "full_60s_mix.wav")
    write_wav_stereo(full_mix_path, mix_L, mix_R)
    print(f"   Wrote {full_mix_path}")

    # Write individual 10-second clip mixes (with tiny 40ms edge fades so standalone clips never click)
    clip_samples = int(10.0 * SR)
    edge = int(0.04 * SR)
    for c in range(1, 7):
        s0 = (c - 1) * clip_samples
        s1 = c * clip_samples
        cL = mix_L[s0:s1].copy()
        cR = mix_R[s0:s1].copy()
        cL[:edge] *= np.linspace(0, 1, edge)
        cR[:edge] *= np.linspace(0, 1, edge)
        cL[-edge:] *= np.linspace(1, 0, edge)
        cR[-edge:] *= np.linspace(1, 0, edge)
        cpath = os.path.join(VOICE_DIR, f"clip_0{c}_mix.wav")
        write_wav_stereo(cpath, cL, cR)
    print("   Wrote clip_01_mix.wav .. clip_06_mix.wav")

    # Write JSON lip-sync data
    out_json = {
        "fps": FPS,
        "totalFrames": total_frames,
        "totalSec": TOTAL_SEC,
        "lines": line_meta,
        "daduEnv": [round(float(x), 3) for x in dadu_env],
        "chotuEnv": [round(float(x), 3) for x in chotu_env],
    }
    os.makedirs(os.path.dirname(DATA_OUT), exist_ok=True)
    with open(DATA_OUT, "w", encoding="utf-8") as f:
        json.dump(out_json, f, ensure_ascii=False)
    print(f"   Wrote {DATA_OUT}")

    # Write synced 60s SRT
    with open(SRT_OUT, "w", encoding="utf-8") as f:
        f.write("\n".join(srt_entries))
    print(f"   Wrote {SRT_OUT}")


if __name__ == "__main__":
    main()
