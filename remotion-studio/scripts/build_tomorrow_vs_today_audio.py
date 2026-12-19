"""Synthesize a custom 40.000s light emotional instrumental soundtrack (felt piano + warm ambient strings + subtle rain shimmer in Scene 4).
Low volume, no vocals, mathematically aligned to 72 BPM (12 bars = 40.000s) for seamless looping."""
import math
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 40.0
STUDIO_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = STUDIO_DIR / "out"
PROJECT_DIR = STUDIO_DIR.parent.parent / "tomorrow-vs-today-10min"
OUT_DIR.mkdir(parents=True, exist_ok=True)
PROJECT_DIR.mkdir(parents=True, exist_ok=True)

OUT_WAV = OUT_DIR / "tomorrow_vs_today_40s.wav"
PROJECT_WAV = PROJECT_DIR / "tomorrow_vs_today_40s.wav"


def midi_freq(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def felt_piano_note(freq: float, dur: float, vel: float = 0.8) -> np.ndarray:
    """Warm, intimate felt-piano tone with soft hammer attack and gentle harmonic decay."""
    n = int((dur + 1.6) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    # Soft felt hammer attack (14 ms)
    att = max(1, int(0.014 * SR))
    env_att = np.ones(n, dtype=np.float64)
    env_att[:att] = np.sin(np.linspace(0, math.pi / 2, att)) ** 1.6

    # Slight inharmonicity + warm overtones that decay faster than fundamental
    sig = (
        1.00 * np.sin(2 * math.pi * freq * t) * np.exp(-t * 1.45)
        + 0.34 * np.sin(2 * math.pi * freq * 2.001 * t) * np.exp(-t * 2.6)
        + 0.12 * np.sin(2 * math.pi * freq * 3.003 * t) * np.exp(-t * 4.1)
        + 0.045 * np.sin(2 * math.pi * freq * 4.007 * t) * np.exp(-t * 6.0)
        + 0.018 * np.sin(2 * math.pi * freq * 0.5 * t) * np.exp(-t * 1.9)
    )
    # Soft release tail
    rel = max(1, int(0.8 * SR))
    sig[-rel:] *= np.cos(np.linspace(0, math.pi / 2, rel)) ** 2
    return sig * env_att * (vel / 1.45)


def warm_string_pad(freq: float, dur: float, att_s: float = 1.1, rel_s: float = 1.6) -> np.ndarray:
    """Lush detuned cello/viola warm pad."""
    n = int((dur + rel_s) * SR)
    t = np.arange(n, dtype=np.float64) / SR
    env = np.ones(n, dtype=np.float64)
    a = min(n, max(1, int(att_s * SR)))
    r = min(n, max(1, int(rel_s * SR)))
    env[:a] = np.sin(np.linspace(0, math.pi / 2, a)) ** 2
    env[-r:] *= np.cos(np.linspace(0, math.pi / 2, r)) ** 2

    vib = 1.0 + 0.0018 * np.sin(2 * math.pi * 4.6 * t)
    y = np.zeros(n, dtype=np.float64)
    for det_cents, amp in ((-7.0, 0.55), (0.0, 1.0), (7.0, 0.55)):
        ff = freq * (2.0 ** (det_cents / 1200.0)) * vib
        ph = 2 * math.pi * np.cumsum(ff) / SR
        y += amp * (
            0.78 * np.sin(ph)
            + 0.24 * np.sin(2 * ph)
            + 0.09 * np.sin(3 * ph)
            + 0.03 * np.sin(4 * ph)
        )
    return (y / 2.3) * env


def bell_harmonic(freq: float, dur: float = 2.2, vel: float = 0.4) -> np.ndarray:
    """Delicate glass/celesta overtone for sunrise & milestone moments."""
    n = int(dur * SR)
    t = np.arange(n, dtype=np.float64) / SR
    att = max(1, int(0.008 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:att] = np.linspace(0, 1, att)
    y = (
        np.sin(2 * math.pi * freq * t) * np.exp(-t * 2.4)
        + 0.22 * np.sin(2 * math.pi * freq * 2.0 * t) * np.exp(-t * 5.0)
    )
    return y * env * vel


def add_stereo(L: np.ndarray, R: np.ndarray, sig: np.ndarray, start_s: float, pan: float = 0.0, gain: float = 1.0):
    i0 = int(round(start_s * SR))
    if i0 < 0:
        sig = sig[-i0:]
        i0 = 0
    if i0 >= len(L) or len(sig) == 0:
        return
    n = min(len(sig), len(L) - i0)
    gl = gain * math.cos((pan + 1.0) * math.pi / 4.0)
    gr = gain * math.sin((pan + 1.0) * math.pi / 4.0)
    L[i0:i0 + n] += sig[:n] * gl
    R[i0:i0 + n] += sig[:n] * gr


def fft_convolve(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    n = len(x) + len(ir) - 1
    N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]


def lowpass(x: np.ndarray, cutoff_hz: float) -> np.ndarray:
    F = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    F /= (1.0 + (f / cutoff_hz) ** 4)
    return np.fft.irfft(F, len(x))


def bandpass_rain(dur_s: float, seed: int = 404) -> tuple[np.ndarray, np.ndarray]:
    """Very gentle filtered rain shimmer for Scene 4 (15s-20s)."""
    rng = np.random.default_rng(seed)
    n = int(dur_s * SR)
    t = np.arange(n, dtype=np.float64) / SR
    noise_l = rng.normal(0, 1, n)
    noise_r = rng.normal(0, 1, n)

    def shape(ns: np.ndarray) -> np.ndarray:
        F = np.fft.rfft(ns)
        f = np.fft.rfftfreq(n, 1.0 / SR)
        # Keep gentle warm rain band 450 Hz - 3200 Hz
        hp = (f / 450.0) ** 2 / (1.0 + (f / 450.0) ** 2)
        lp = 1.0 / (1.0 + (f / 2800.0) ** 3)
        return np.fft.irfft(F * hp * lp, n)

    rl = shape(noise_l)
    rr = shape(noise_r)
    # Smooth 1.2s fade-in and 1.3s fade-out across the 5.5s window
    env = np.ones(n, dtype=np.float64)
    fi = int(1.2 * SR)
    fo = int(1.3 * SR)
    env[:fi] = np.sin(np.linspace(0, math.pi / 2, fi)) ** 2
    env[-fo:] = np.cos(np.linspace(0, math.pi / 2, fo)) ** 2
    # Gentle organic swell
    env *= 0.85 + 0.15 * np.sin(2 * math.pi * 0.35 * t)
    return rl * env, rr * env


def main():
    # 72 BPM -> beat = 0.833333s -> 4/4 bar = 3.333333s -> 12 bars = 40.000s exact!
    bpm = 72.0
    beat = 60.0 / bpm
    bar = 4.0 * beat  # 3.3333333s

    total_samples = int((DUR + 4.0) * SR)
    L = np.zeros(total_samples, dtype=np.float64)
    R = np.zeros(total_samples, dtype=np.float64)

    # 12-bar emotional progression:
    # Bars 0-3 (0s - 13.33s, Scenes 1-3): Reflective & intimate (Am9 -> Fmaj7 -> Cmaj7 -> G6)
    # Bars 4-5 (13.33s - 20.0s, Scene 3 end & Scene 4 Rainy Night): Deep emotional resolve (Dm9 -> Am7 -> Fmaj7 -> Gsus4)
    # Bars 6-8 (20.0s - 30.0s, Scenes 5-6 Certificate & Day 30 Bloom): Blooming warmth (Cmaj7 -> G/B -> Am7 -> Fmaj7 -> C/E -> G)
    # Bars 9-11 (30.0s - 40.0s, Scenes 7-8 Turning Point & Sunrise Together): Hopeful sunrise uplift (Fmaj7 -> Cmaj7 -> Gadd9)
    chords = [
        # (bass_midi, pad_voicing, arp_melody_midis, intensity)
        (45, [57, 60, 64, 67], [69, 72, 76, 74], 0.62),  # Bar 0: Am7 (0.0 - 3.33s)
        (41, [53, 57, 60, 64], [69, 72, 76, 79], 0.65),  # Bar 1: Fmaj7 (3.33 - 6.67s)
        (48, [55, 60, 64, 67], [72, 76, 79, 76], 0.68),  # Bar 2: Cmaj7 (6.67 - 10.0s)
        (43, [55, 59, 62, 67], [71, 74, 79, 74], 0.66),  # Bar 3: G (10.0 - 13.33s)
        (50, [53, 57, 62, 65], [69, 74, 77, 76], 0.70),  # Bar 4: Dm7 (13.33 - 16.67s - into Rain)
        (45, [57, 60, 64, 69], [72, 76, 81, 79], 0.74),  # Bar 5: Am (16.67 - 20.0s - Rain lamp warmth)
        (41, [53, 60, 64, 69], [72, 76, 79, 81], 0.80),  # Bar 6: Fmaj7 (20.0 - 23.33s - Day 21 Certificate)
        (48, [55, 60, 64, 71], [76, 79, 84, 83], 0.85),  # Bar 7: Cmaj7 (23.33 - 26.67s - Day 30 transition)
        (43, [55, 59, 62, 69], [74, 79, 83, 86], 0.92),  # Bar 8: G6 (26.67 - 30.0s - Day 30 Flowers & Sunrise!)
        (41, [53, 57, 60, 69], [77, 81, 84, 81], 0.94),  # Bar 9: Fmaj7 (30.0 - 33.33s - Scene 7 Starts Today!)
        (48, [55, 60, 64, 72], [76, 79, 84, 88], 0.96),  # Bar 10: Cmaj7 (33.33 - 36.67s - Scene 8 Both Reading)
        (43, [55, 59, 62, 67], [79, 76, 74, 71], 0.78),  # Bar 11: G -> gentle cadence back to Am (36.67 - 40.0s)
    ]

    for b_idx, (bass_m, pad_notes, arp_notes, inten) in enumerate(chords):
        t0 = b_idx * bar

        # 1. Warm ambient cello/string pad
        for k, pm in enumerate(pad_notes):
            pan = -0.45 + 0.9 * (k / max(1, len(pad_notes) - 1))
            sig = warm_string_pad(midi_freq(pm), bar + 0.4, att_s=0.95, rel_s=1.5)
            add_stereo(L, R, sig, t0, pan=pan, gain=0.14 * inten)

        # Deep warm bass note
        bass_sig = warm_string_pad(midi_freq(bass_m), bar + 0.3, att_s=0.5, rel_s=1.2)
        add_stereo(L, R, bass_sig, t0, pan=0.0, gain=0.18 * inten)

        # Left-hand felt piano root + fifth on beat 1 and beat 3
        lh_root = felt_piano_note(midi_freq(bass_m + 12), beat * 2.4, vel=0.68 * inten)
        add_stereo(L, R, lh_root, t0, pan=-0.18, gain=0.22)
        lh_fifth = felt_piano_note(midi_freq(bass_m + 19), beat * 2.0, vel=0.56 * inten)
        add_stereo(L, R, lh_fifth, t0 + beat * 1.0, pan=-0.10, gain=0.18)

        # Right-hand expressive felt piano arpeggio / motif across 8 eighth-notes
        pattern = [
            (0.0, arp_notes[0], 0.78),
            (0.5, arp_notes[1], 0.62),
            (1.0, arp_notes[2], 0.85),
            (2.0, arp_notes[3], 0.82),
            (2.5, arp_notes[1], 0.58),
            (3.0, arp_notes[2], 0.74),
        ]
        for beat_off, note_m, vel_mul in pattern:
            # Slight human micro-timing (6-14ms) for emotional realism
            human_off = 0.008 * math.sin(b_idx * 1.7 + beat_off * 2.3)
            p_sig = felt_piano_note(midi_freq(note_m), beat * 1.9, vel=vel_mul * inten)
            pan = 0.08 + 0.22 * math.sin(beat_off * 1.3)
            add_stereo(L, R, p_sig, t0 + beat_off * beat + human_off, pan=pan, gain=0.25)

        # Delicate high celesta shimmer on hopeful moments (Bars 6..10: Day 21, Day 30, Start Today, Both Reading)
        if 6 <= b_idx <= 10:
            b_sig = bell_harmonic(midi_freq(arp_notes[2] + 12), dur=2.4, vel=0.35 * inten)
            add_stereo(L, R, b_sig, t0 + beat * 2.0, pan=0.28, gain=0.11)

    # Subtle rainy night atmosphere tucked gently under Scene 4 (14.7s to 20.3s)
    rain_l, rain_r = bandpass_rain(5.6, seed=2026)
    r_start = int(14.7 * SR)
    rn = min(len(rain_l), len(L) - r_start)
    L[r_start:r_start + rn] += rain_l[:rn] * 0.022
    R[r_start:r_start + rn] += rain_r[:rn] * 0.022

    # Lush warm concert-hall stereo reverb
    rng = np.random.default_rng(77)
    ir_len = int(1.65 * SR)
    t_ir = np.arange(ir_len, dtype=np.float64) / SR
    ir_l = rng.normal(0, 1, ir_len) * np.exp(-t_ir * 3.1)
    ir_r = rng.normal(0, 1, ir_len) * np.exp(-t_ir * 3.25)
    ir_l[0] = 1.0
    ir_r[0] = 1.0
    ir_l /= np.linalg.norm(ir_l) + 1e-9
    ir_r /= np.linalg.norm(ir_r) + 1e-9

    L = 0.72 * L + 0.28 * fft_convolve(L, ir_l)
    R = 0.72 * R + 0.28 * fft_convolve(R, ir_r)

    # Trim to exact 40.000s and warm low-pass at 5,400 Hz so it stays intimate and soft
    exact_n = int(DUR * SR)
    L = lowpass(L[:exact_n], 5400.0)
    R = lowpass(R[:exact_n], 5400.0)

    # Smooth fade-in (0.9s) and loop-friendly fade-out (1.6s)
    fi = int(0.9 * SR)
    fo = int(1.6 * SR)
    L[:fi] *= np.sin(np.linspace(0, math.pi / 2, fi)) ** 1.5
    R[:fi] *= np.sin(np.linspace(0, math.pi / 2, fi)) ** 1.5
    L[-fo:] *= np.cos(np.linspace(0, math.pi / 2, fo)) ** 1.5
    R[-fo:] *= np.cos(np.linspace(0, math.pi / 2, fo)) ** 1.5

    # Normalize to low background volume (-22.0 dBFS RMS) as requested ("low volume, no vocals")
    rms = math.sqrt(float(np.mean(L ** 2 + R ** 2)) / 2.0 + 1e-12)
    target_rms = 10.0 ** (-22.0 / 20.0)
    scale = target_rms / rms
    peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R)))) * scale
    if peak > 0.85:
        scale *= 0.85 / peak
    L *= scale
    R *= scale

    stereo = np.stack([L, R], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype("<i2")

    for dst in (OUT_WAV, PROJECT_WAV):
        with wave.open(str(dst), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())

    final_rms_db = 20.0 * math.log10(math.sqrt(float(np.mean(L ** 2 + R ** 2)) / 2.0 + 1e-12))
    print(f"Generated 40.000s emotional instrumental music: {OUT_WAV} (RMS={final_rms_db:.1f} dBFS)")


if __name__ == "__main__":
    main()
