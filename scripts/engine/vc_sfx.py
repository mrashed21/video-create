"""Synthesized copyright-free Sound Effects (SFX) engine for Funny, Robotic, Tutorial & Educational videos.
Use render_sfx_track(path, dur, events) where events = [{"t": 1.2, "kind": "pop", "gain": 0.7}, ...]."""
import math, wave
import numpy as np

SR = 44100


def _env(n, a=0.005, r=0.05):
    e = np.ones(n, dtype=np.float64)
    na = min(n, max(1, int(a * SR)))
    nr = min(n, max(1, int(r * SR)))
    e[:na] *= np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr)
    return e


def sfx_pop():
    dur = 0.14; n = int(dur * SR); t = np.arange(n) / SR
    f = 240 + 520 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 24) * _env(n, 0.002, 0.03)


def sfx_whoosh():
    dur = 0.38; n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(7)
    noise = rng.normal(0, 1, n)
    F = np.fft.rfft(noise); freqs = np.fft.rfftfreq(n, 1 / SR)
    bp = np.exp(-((freqs - 900) / 700) ** 2)
    y = np.fft.irfft(F * bp, n)
    win = np.sin(np.pi * t / dur) ** 1.6
    return (y / (np.max(np.abs(y)) + 1e-6)) * win * 0.75


def sfx_boing():
    dur = 0.45; n = int(dur * SR); t = np.arange(n) / SR
    f = 160 + 280 * np.sin(2 * np.pi * 6.5 * t) * np.exp(-t * 4.5) + 120 * t
    ph = 2 * np.pi * np.cumsum(np.maximum(60, f)) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph)) * np.exp(-t * 4.2) * _env(n, 0.004, 0.08)


def sfx_ding():
    dur = 0.7; n = int(dur * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t * 4.5)
         + 0.4 * np.sin(2 * np.pi * 2093.0 * t) * np.exp(-t * 7.5)
         + 0.15 * np.sin(2 * np.pi * 3139.5 * t) * np.exp(-t * 11.0))
    return y * _env(n, 0.002, 0.1) * 0.7


def sfx_chime():
    dur = 0.85; n = int(dur * SR); t = np.arange(n) / SR
    y = np.zeros(n)
    for k, freq in enumerate((523.25, 659.25, 783.99, 1046.5)):
        i0 = int(k * 0.08 * SR); m = n - i0
        tt = np.arange(m) / SR
        y[i0:] += 0.35 * np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 4.2)
    return y * _env(n, 0.003, 0.15)


def sfx_buzzer():
    dur = 0.42; n = int(dur * SR); t = np.arange(n) / SR
    y = np.sign(np.sin(2 * np.pi * 135 * t)) * 0.4 + np.sign(np.sin(2 * np.pi * 141 * t)) * 0.35
    return y * _env(n, 0.008, 0.08) * 0.55


def sfx_click():
    dur = 0.045; n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(11)
    y = (np.sin(2 * np.pi * 1800 * t) * 0.6 + rng.normal(0, 0.35, n)) * np.exp(-t * 95)
    return y * _env(n, 0.001, 0.01)


def sfx_type():
    dur = 0.035; n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(19)
    return (rng.normal(0, 0.5, n) + 0.5 * np.sin(2 * np.pi * 2400 * t)) * np.exp(-t * 115)


def sfx_beep():
    dur = 0.18; n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 880 * t) + 0.2 * np.sin(2 * np.pi * 1760 * t)
    return y * _env(n, 0.005, 0.03) * 0.55


def sfx_robot_servo():
    dur = 0.35; n = int(dur * SR); t = np.arange(n) / SR
    f = 220 + 480 * (t / dur) + 30 * np.sin(2 * np.pi * 24 * t)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = 0.55 * np.sin(ph) + 0.25 * np.sign(np.sin(ph * 0.5))
    return y * _env(n, 0.02, 0.06) * 0.45


def sfx_glitch():
    dur = 0.22; n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(42)
    chunks = 8; cl = n // chunks; y = np.zeros(n)
    for k in range(chunks):
        f = rng.choice([180, 420, 960, 1680, 2800])
        tt = np.arange(cl) / SR
        y[k * cl:(k + 1) * cl] = np.sign(np.sin(2 * np.pi * f * tt)) * rng.uniform(0.2, 0.7)
    return y * _env(n, 0.003, 0.02) * 0.5


def sfx_zap():
    dur = 0.26; n = int(dur * SR); t = np.arange(n) / SR
    f = 1900 * np.exp(-t * 12) + 120
    ph = 2 * np.pi * np.cumsum(f) / SR
    return (np.sin(ph) + 0.3 * np.sin(3 * ph)) * np.exp(-t * 8) * _env(n, 0.002, 0.04) * 0.6


CATALOG = {
    'pop': sfx_pop,
    'whoosh': sfx_whoosh,
    'boing': sfx_boing,
    'ding': sfx_ding,
    'chime': sfx_chime,
    'buzzer': sfx_buzzer,
    'click': sfx_click,
    'type': sfx_type,
    'beep': sfx_beep,
    'servo': sfx_robot_servo,
    'glitch': sfx_glitch,
    'zap': sfx_zap,
}


def render_sfx_track(path, dur, events, master_gain=0.6):
    """Write a stereo 44.1 kHz WAV with SFX placed at exact timestamps (seconds).
    events: list of {'t': float, 'kind': str, 'gain': float (opt), 'pan': float -1..1 (opt)}."""
    n = int(SR * (dur + 1.0))
    L = np.zeros(n, dtype=np.float64); R = np.zeros(n, dtype=np.float64)
    for ev in events:
        fn = CATALOG.get(ev.get('kind', 'pop'))
        if not fn:
            continue
        sig = fn()
        i0 = max(0, int(float(ev.get('t', 0.0)) * SR))
        if i0 >= n:
            continue
        sig = sig[:n - i0]
        g = float(ev.get('gain', 0.8)) * master_gain
        pan = max(-1.0, min(1.0, float(ev.get('pan', 0.0))))
        L[i0:i0 + len(sig)] += sig * g * math.cos((pan + 1) * math.pi / 4)
        R[i0:i0 + len(sig)] += sig * g * math.sin((pan + 1) * math.pi / 4)
    L = np.tanh(L[:int(SR * dur)]) * 0.92
    R = np.tanh(R[:int(SR * dur)]) * 0.92
    st = np.stack([L, R], axis=1)
    pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return {'path': str(path), 'events': len(events), 'dur': dur}
