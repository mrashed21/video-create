"""Synthesize a custom 28.000s ultra-soft monochrome contemplative ambient soundtrack
for '05 — অদেখা কান্না ও নীরব দোয়া' (Unseen Tears & Silent Dua).

Audio design:
- Purely instrumental ambient pad + gentle warm bowed/flute-like instrumental hum.
- NO words, NO vocals/lyrics, NO adhan-like vocal formants or melodic calls.
- Faint warm night-room silence bed (-42 dBFS).
- Single delicate crystal teardrop harmonic synchronized to Scene 2 (~5.3s).
- Warm gentle dawn harmonic bloom in Scene 6 (~23.3s - 26.8s).
- Exact 28.000s duration, seamless cross-wrapped loop, low intimate volume (~-22.5 dBFS RMS).
"""
import math
import wave
from pathlib import Path
import numpy as np

SR = 48000
DUR = 28.0
N_EXACT = int(round(DUR * SR))

STUDIO_DIR = Path(__file__).resolve().parent.parent
OUT_DIR = STUDIO_DIR / "out"
PROJECT_DIR = STUDIO_DIR.parent.parent / "islamic-bw-philosophy" / "05-unseen-tears"
OUT_DIR.mkdir(parents=True, exist_ok=True)
PROJECT_DIR.mkdir(parents=True, exist_ok=True)

OUT_WAV = OUT_DIR / "unseen_tears_28s.wav"
PROJECT_WAV = PROJECT_DIR / "unseen_tears_28s.wav"


def midi_freq(m: float) -> float:
    return 440.0 * (2.0 ** ((m - 69.0) / 12.0))


def smooth_env(n: int, att_s: float, rel_s: float) -> np.ndarray:
    t = np.arange(n, dtype=np.float64) / SR
    dur = n / SR
    env = np.ones(n, dtype=np.float64)
    if att_s > 0:
        a = np.clip(t / att_s, 0.0, 1.0)
        env *= np.sin(a * math.pi * 0.5) ** 2
    if rel_s > 0:
        r = np.clip((dur - t) / rel_s, 0.0, 1.0)
        env *= np.sin(r * math.pi * 0.5) ** 2
    return env


def warm_instrumental_pad(freq: float, dur_s: float, att_s: float = 2.0, rel_s: float = 2.4, brightness: float = 0.22) -> np.ndarray:
    """Deep, velvet analog-style ambient pad (purely instrumental, zero vocal formants)."""
    n = int(round((dur_s + rel_s) * SR))
    t = np.arange(n, dtype=np.float64) / SR
    # Very slow organic pitch drift (cello/tape warmth)
    drift = 1.0 + 0.0011 * np.sin(2 * math.pi * 0.23 * t + freq * 0.01)
    y = np.zeros(n, dtype=np.float64)
    for det_cents, amp in ((-9.0, 0.48), (-2.5, 0.72), (0.0, 1.0), (3.0, 0.72), (9.5, 0.48)):
        ff = freq * (2.0 ** (det_cents / 1200.0)) * drift
        ph = 2 * math.pi * np.cumsum(ff) / SR
        y += amp * (
            0.84 * np.sin(ph)
            + brightness * 0.48 * np.sin(2 * ph)
            + brightness * 0.14 * np.sin(3 * ph)
        )
    y /= 3.2
    # Gentle breathing swell
    swell = 0.90 + 0.10 * np.sin(2 * math.pi * 0.14 * t)
    return y * swell * smooth_env(n, att_s, rel_s)


def gentle_instrumental_hum(freq: float, dur_s: float, att_s: float = 1.8, rel_s: float = 2.0, seed: int = 1) -> np.ndarray:
    """Soft nasheed-mood purely instrumental hum — warm bowed-harmonium / hollow glass-flute drone.
    Strictly low-passed with zero speech-like formant peaks."""
    rng = np.random.default_rng(seed)
    n = int(round((dur_s + rel_s) * SR))
    t = np.arange(n, dtype=np.float64) / SR
    vib = 1.0 + 0.0022 * np.sin(2 * math.pi * 3.8 * t) * np.clip(t / 1.4, 0.0, 1.0)
    ph = 2 * math.pi * np.cumsum(freq * vib) / SR

    # Pure warm fundamental + very subtle soft octave and hollow air
    tone = 0.88 * np.sin(ph) + 0.18 * np.sin(2 * ph + 0.4) + 0.04 * np.sin(3 * ph)
    # Ultra-soft airy breath texture (band-limited around fundamental * 2)
    air = rng.normal(0, 1, n)
    F = np.fft.rfft(air)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    bp = np.exp(-0.5 * ((f - freq * 1.5) / 140.0) ** 2)
    air_soft = np.fft.irfft(F * bp, n)
    air_soft /= (np.std(air_soft) + 1e-9)

    y = tone + 0.055 * air_soft
    return y * smooth_env(n, att_s, rel_s)


def crystal_teardrop(freq: float, dur_s: float = 3.2) -> np.ndarray:
    """Delicate single water-drop glass harmonic for Scene 2 pillow tear."""
    n = int(round(dur_s * SR))
    t = np.arange(n, dtype=np.float64) / SR
    att = max(1, int(0.012 * SR))
    env = np.ones(n, dtype=np.float64)
    env[:att] = np.sin(np.linspace(0, math.pi * 0.5, att)) ** 2
    # Subtle soft pitch settle like a droplet glistening
    glide = 1.0 + 0.012 * np.exp(-t * 14.0)
    ph = 2 * math.pi * np.cumsum(freq * glide) / SR
    y = (
        0.90 * np.sin(ph) * np.exp(-t * 1.55)
        + 0.24 * np.sin(2.002 * ph) * np.exp(-t * 3.1)
        + 0.06 * np.sin(3.998 * ph) * np.exp(-t * 5.2)
    )
    return y * env * 0.42


def add_stereo_wrapped(L: np.ndarray, R: np.ndarray, sig: np.ndarray, start_s: float, pan: float = 0.0, gain: float = 1.0):
    """Wrap-around stereo insertion so reverb tails seamlessly loop from 28s back to 0s."""
    i0 = int(round(start_s * SR))
    gl = gain * math.cos((pan + 1.0) * math.pi * 0.25)
    gr = gain * math.sin((pan + 1.0) * math.pi * 0.25)
    idx = (i0 + np.arange(len(sig))) % N_EXACT
    np.add.at(L, idx, sig * gl)
    np.add.at(R, idx, sig * gr)


def fft_convolve_circular(x: np.ndarray, ir: np.ndarray) -> np.ndarray:
    """Circular reverb convolution for seamless 28.000s loop tail."""
    N = max(N_EXACT, len(ir))
    # Pad/align to power of 2 then fold modulo N_EXACT
    conv_len = len(x) + len(ir) - 1
    fft_n = 1 << (conv_len - 1).bit_length()
    y = np.fft.irfft(np.fft.rfft(x, fft_n) * np.fft.rfft(ir, fft_n), fft_n)[:conv_len]
    out = np.zeros(N_EXACT, dtype=np.float64)
    out += y[:N_EXACT]
    rem = y[N_EXACT:]
    if len(rem) > 0:
        out[:len(rem)] += rem[:N_EXACT]
    return out


def lowpass(x: np.ndarray, cutoff_hz: float, order: int = 4) -> np.ndarray:
    F = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1.0 / SR)
    F /= (1.0 + (f / cutoff_hz) ** (2 * order))
    return np.fft.irfft(F, len(x))


def night_silence_bed(seed: int = 19) -> tuple[np.ndarray, np.ndarray]:
    """Very faint warm night room-tone silence (no wind howl, no hiss)."""
    rng = np.random.default_rng(seed)

    def make_ch():
        w = rng.normal(0, 1, N_EXACT)
        F = np.fft.rfft(w)
        f = np.fft.rfftfreq(N_EXACT, 1.0 / SR)
        # Warm velvet pink-brown curve between 55 Hz and 900 Hz
        shape = 1.0 / np.maximum(f, 40.0) ** 0.85
        hp = (f / 55.0) ** 2 / (1.0 + (f / 55.0) ** 2)
        lp = 1.0 / (1.0 + (f / 850.0) ** 3)
        y = np.fft.irfft(F * shape * hp * lp, N_EXACT)
        y /= (np.std(y) + 1e-9)
        return y

    return make_ch(), make_ch()


def main():
    L = np.zeros(N_EXACT, dtype=np.float64)
    R = np.zeros(N_EXACT, dtype=np.float64)

    # 6 scenes x 4.6667s = 28.000s exactly
    # Purely contemplative D minor -> Bb -> F -> Gm -> Dm -> F/C dawn release (seamless loop back to Dm)
    sections = [
        # Scene 1 (0.00 - 4.67s): Dark bedroom, unseen tears — intimate low Dm9 drone
        (0.00, 5.2, 38, [50, 57, 62, 65], 0.56, 0.16),
        # Scene 2 (4.67 - 9.33s): Pillow close-up, glistening tear — Bbmaj7 tender hush
        (4.67, 5.2, 34, [46, 53, 57, 62], 0.58, 0.17),
        # Scene 3 (9.33 - 14.00s): Grey daytime street, crowd — Fmaj7 lonely spaciousness
        (9.33, 5.2, 41, [48, 53, 57, 64], 0.62, 0.20),
        # Scene 4 (14.00 - 18.67s): Deep night sujood, moonlight — Gm7 deep humility
        (14.00, 5.2, 43, [50, 55, 58, 62], 0.60, 0.15),
        # Scene 5 (18.67 - 23.33s): Raised trembling hands in dua — Dm(add9) quiet pleading
        (18.67, 5.2, 38, [50, 57, 62, 64], 0.64, 0.18),
        # Scene 6 (23.33 - 28.00s): Dawn light, peace & fade to loop — Fmaj7/C -> gentle Dm home
        (23.33, 4.9, 36, [48, 53, 57, 62], 0.66, 0.26),
    ]

    for idx, (t0, dur, bass_m, voices, inten, bright) in enumerate(sections):
        # Deep grounding warm bass drone (pure sine/octave warmth)
        bass = warm_instrumental_pad(midi_freq(bass_m), dur, att_s=1.8, rel_s=2.6, brightness=0.10)
        add_stereo_wrapped(L, R, bass, t0, pan=0.0, gain=0.28 * inten)

        # Wide soft ambient pad chord voices
        for k, vm in enumerate(voices):
            pan = -0.58 + 1.16 * (k / max(1, len(voices) - 1))
            pad = warm_instrumental_pad(midi_freq(vm), dur, att_s=2.1, rel_s=2.6, brightness=bright)
            add_stereo_wrapped(L, R, pad, t0, pan=pan, gain=0.16 * inten)

    # Very soft continuous instrumental hum (simple calm non-speech sustained notes: A3 -> G3 -> A3 -> F3 -> G3 -> E3 -> D3)
    # Slow, peaceful, strictly instrumental hum timbre with wide breathy stillness
    hum_phrase = [
        (0.8, 3.8, 57, 0.085),   # A3 (Scene 1 quiet comfort)
        (5.4, 3.6, 55, 0.082),   # G3 (Scene 2 pillow stillness)
        (10.0, 3.8, 57, 0.090),  # A3 (Scene 3 walking alone)
        (14.5, 4.1, 53, 0.095),  # F3 (Scene 4 deep sujood)
        (19.0, 3.8, 52, 0.088),  # E3 (Scene 5 silent dua)
        (23.1, 3.9, 57, 0.102),  # A3 (Scene 6 dawn warmth -> gently fades into Dm)
    ]
    for k, (t0, dur, midi_note, gain) in enumerate(hum_phrase):
        h_sig = gentle_instrumental_hum(midi_freq(midi_note), dur, att_s=1.5, rel_s=2.2, seed=101 + k)
        pan = -0.14 if k % 2 == 0 else 0.14
        add_stereo_wrapped(L, R, h_sig, t0, pan=pan, gain=gain)

    # Subtle lower octave cello hum bed anchoring the quiet prayer mood
    drone_d = gentle_instrumental_hum(midi_freq(38), 26.5, att_s=2.6, rel_s=2.8, seed=303)
    add_stereo_wrapped(L, R, drone_d, 0.4, pan=0.0, gain=0.075)

    # Single delicate glistening teardrop harmonic synchronized with Scene 2 (around 5.5s & whisper echo at 7.6s)
    drop1 = crystal_teardrop(midi_freq(74), 3.6)  # D5
    add_stereo_wrapped(L, R, drop1, 5.45, pan=0.12, gain=0.13)
    drop2 = crystal_teardrop(midi_freq(69), 3.8)  # A4 soft echo in prayer
    add_stereo_wrapped(L, R, drop2, 16.05, pan=-0.10, gain=0.08)
    # Soft distant dawn harmonic whisper (Scene 6)
    dawn_bell = crystal_teardrop(midi_freq(76), 4.2)  # E5 -> peaceful openness
    add_stereo_wrapped(L, R, dawn_bell, 23.85, pan=0.18, gain=0.09)

    # Warm cathedral-like stereo circular reverb (so 28s wraps smoothly into 0s)
    rng = np.random.default_rng(424)
    ir_len = int(2.6 * SR)
    t_ir = np.arange(ir_len, dtype=np.float64) / SR
    ir_l = rng.normal(0, 1, ir_len) * np.exp(-t_ir * 1.95)
    ir_r = rng.normal(0, 1, ir_len) * np.exp(-t_ir * 2.05)
    # Soft pre-build to avoid metallic ping
    ir_l[:int(0.025 * SR)] *= np.linspace(0.0, 1.0, int(0.025 * SR))
    ir_r[:int(0.025 * SR)] *= np.linspace(0.0, 1.0, int(0.025 * SR))
    ir_l /= np.linalg.norm(ir_l) + 1e-9
    ir_r /= np.linalg.norm(ir_r) + 1e-9

    L = 0.56 * L + 0.44 * fft_convolve_circular(L, ir_l)
    R = 0.56 * R + 0.44 * fft_convolve_circular(R, ir_r)

    # Very gentle low-pass at 2,800 Hz for dark, hushed monochrome intimacy
    L = lowpass(L, 2800.0, order=3)
    R = lowpass(R, 2800.0, order=3)

    # Normalize main instrumental stem to very soft intimate level (-22.5 dBFS RMS)
    rms = math.sqrt(float(np.mean(L ** 2 + R ** 2)) * 0.5 + 1e-12)
    target_rms = 10.0 ** (-22.5 / 20.0)
    scale = target_rms / rms
    L *= scale
    R *= scale

    # Blend faint warm night room-tone silence bed (-42 dBFS)
    air_l, air_r = night_silence_bed(seed=707)
    air_gain = 10.0 ** (-42.0 / 20.0)
    L += air_l * air_gain
    R += air_r * air_gain

    # Soft seamless loop breathing taper at exact edges (0.0-0.8s and 27.1-28.0s)
    fi = int(0.75 * SR)
    fo = int(0.95 * SR)
    L[:fi] *= 0.25 + 0.75 * (np.sin(np.linspace(0, math.pi * 0.5, fi)) ** 2)
    R[:fi] *= 0.25 + 0.75 * (np.sin(np.linspace(0, math.pi * 0.5, fi)) ** 2)
    L[-fo:] *= 0.25 + 0.75 * (np.cos(np.linspace(0, math.pi * 0.5, fo)) ** 2)
    R[-fo:] *= 0.25 + 0.75 * (np.cos(np.linspace(0, math.pi * 0.5, fo)) ** 2)

    # Safety peak cap
    peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R))))
    if peak > 0.72:
        g = 0.72 / peak
        L *= g
        R *= g

    stereo = np.stack([L, R], axis=1)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype("<i2")

    for dst in (OUT_WAV, PROJECT_WAV):
        with wave.open(str(dst), "wb") as wf:
            wf.setnchannels(2)
            wf.setsampwidth(2)
            wf.setframerate(SR)
            wf.writeframes(pcm.tobytes())

    final_rms_db = 20.0 * math.log10(math.sqrt(float(np.mean(L ** 2 + R ** 2)) * 0.5 + 1e-12))
    final_peak_db = 20.0 * math.log10(max(1e-12, float(np.max(np.abs(stereo)))))
    print(f"Generated 28.000s ambient instrumental hum audio: {PROJECT_WAV} (RMS={final_rms_db:.1f} dBFS, Peak={final_peak_db:.1f} dBFS)")


if __name__ == "__main__":
    main()
