"""Original copyright-free background music synthesizer.
Supports Educational, Funny/Comedy, Robotic/Cyber, Tutorial/Lofi, and Cinematic moods
from 15s shorts up to 5-minute+ long-form videos."""
import math, re, wave
import numpy as np

SR = 44100
PRESETS = {                      # mood -> (progression, bpm, style)
    'warm':      (['C', 'Am', 'F', 'G'], 80, 'pad'),
    'bright':    (['D', 'Bm', 'G', 'A'], 88, 'pad'),
    'calm':      (['F', 'Dm', 'Bb', 'C'], 72, 'pad'),
    'hopeful':   (['G', 'Em', 'C', 'D'], 90, 'pad'),
    'tender':    (['E', 'C#m', 'A', 'B'], 70, 'pad'),
    'epic':      (['Am', 'F', 'C', 'G'], 94, 'cinematic'),
    'serious':   (['Dm', 'Bb', 'F', 'C'], 74, 'pad'),
    'playful':   (['C', 'G', 'Am', 'F'], 106, 'bouncy'),
    'quirky':    (['F', 'G', 'Em', 'Am'], 118, 'bouncy'),     # Funny / comedy
    'cyber':     (['Am', 'F', 'Dm', 'E'], 112, 'synth'),      # Robotic / sci-fi
    'tech':      (['Em', 'C', 'G', 'D'], 104, 'synth'),       # Tech / AI
    'lofi':      (['Dm', 'G', 'C', 'Am'], 78, 'lofi'),        # Tutorial / clean
    'cinematic': (['Cm', 'Ab', 'Eb', 'Bb'], 84, 'cinematic'), # Real-video / documentary
}
PC = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def chord(name):
    mt = re.match(r'^([A-G])([#b]?)(m?)$', name)
    if not mt:
        raise ValueError('bad chord name: ' + name)
    pc = (PC[mt.group(1)] + {'#': 1, 'b': -1, '': 0}[mt.group(2)]) % 12
    third = 3 if mt.group(3) else 4
    r = 36 + pc if pc >= 5 else 48 + pc
    return [r, r + 7, r + 12, r + 12 + third], [r + 12, r + 12 + third, r + 19, r + 24, r + 24 + third], r - 12


def pad_note(f, dur, att=1.2, rel=1.8):
    n = int((dur + rel) * SR); t = np.arange(n) / SR
    env = np.ones(n); a = min(n, max(1, int(att * SR))); env[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    r = min(n, max(1, int(rel * SR))); env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    y = 0
    for det, amp in ((-5, 0.55), (0, 1.0), (5, 0.55)):
        ff = f * 2 ** (det / 1200)
        y = y + amp * (np.sin(2 * np.pi * ff * t) + 0.16 * np.sin(2 * np.pi * 2 * ff * t) + 0.05 * np.sin(2 * np.pi * 3 * ff * t))
    return y * env / 2.1


def synth_pulse(f, dur=0.45, vel=0.9):
    n = int(dur * SR); t = np.arange(n) / SR
    y = (0.65 * np.sin(2 * np.pi * f * t) + 0.30 * np.tanh(2.0 * np.sin(2 * np.pi * f * t))
         + 0.18 * np.sin(2 * np.pi * 2 * f * t)) * np.exp(-t * 5.2)
    a = min(n, max(1, int(0.005 * SR))); y[:a] *= np.linspace(0, 1, a)
    return y * vel


def pluck(f, dur=1.4, vel=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * f * t) * np.exp(-t * 3.5) + 0.30 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t * 7.0)
         + 0.10 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t * 11) + 0.05 * np.sin(2 * np.pi * 4.2 * f * t) * np.exp(-t * 16))
    a = min(n, max(1, int(0.004 * SR))); y[:a] *= np.linspace(0, 1, a)
    return y * vel


def soft_kick(vel=0.55):
    dur = 0.18; n = int(dur * SR); t = np.arange(n) / SR
    f = 110 * np.exp(-t * 24) + 46
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 14) * vel


def soft_hat(vel=0.12, seed=1):
    dur = 0.05; n = int(dur * SR); t = np.arange(n) / SR
    rng = np.random.default_rng(seed)
    return rng.normal(0, 1, n) * np.exp(-t * 70) * vel


def _add(L, R, sig, start, pan=0.0, gain=1.0):
    i0 = int(start * SR)
    if i0 >= len(L) or i0 < 0:
        return
    sig = sig[:len(L) - i0]; n = len(sig)
    L[i0:i0 + n] += sig * gain * math.cos((pan + 1) * math.pi / 4)
    R[i0:i0 + n] += sig * gain * math.sin((pan + 1) * math.pi / 4)


def _conv(x, ir):
    n = len(x) + len(ir) - 1; N = 1 << (n - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, N) * np.fft.rfft(ir, N), N)[:len(x)]


def _lowpass(x, fc):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(F / (1 + (f / fc) ** 4), len(x))


def build(path, dur=60.0, preset='warm', prog=None, bpm=None, seed=1, level_db=-26.0,
          arp=True, bells=True, fade_in=1.5, fade_out=2.5):
    p_prog, p_bpm, style = PRESETS.get(preset, PRESETS['warm'])
    prog = prog or p_prog; bpm = bpm or p_bpm
    fade_in = min(fade_in, dur * 0.15)
    fade_out = min(fade_out, dur * 0.2)
    rng = np.random.default_rng(seed)
    n = int(SR * (dur + 5)); L = np.zeros(n); R = np.zeros(n)
    beat = 60.0 / bpm; bar = 4 * beat
    nbars = int(math.ceil(dur / bar)) + 1
    seq = [prog[i % len(prog)] for i in range(nbars)]
    seq[-1] = prog[0]

    for b, cname in enumerate(seq):
        t0 = b * bar
        voicing, arp_notes, bass = chord(cname)
        # Pad / chord foundation
        pad_gain = 0.14 if style in ('bouncy', 'synth') else 0.18
        for k, m in enumerate(voicing):
            _add(L, R, pad_note(midi(m), bar + 0.5, att=0.6 if style == 'bouncy' else 1.1, rel=1.4),
                 t0, pan=lerp_pan(k, len(voicing)), gain=pad_gain)
        # Bass
        if style == 'synth':
            for step in range(8):
                _add(L, R, synth_pulse(midi(bass + 12), beat * 0.45, 0.45), t0 + step * beat * 0.5, pan=0.0, gain=0.22)
        elif style == 'bouncy':
            for step in (0, 1.5, 2, 3.5):
                _add(L, R, pluck(midi(bass + 12), 0.35, 0.55), t0 + step * beat, pan=0.0, gain=0.26)
        else:
            _add(L, R, pad_note(midi(bass), bar + 0.4, att=0.4, rel=1.2), t0, pan=0.0, gain=0.24)

        # Light groove for synth/lofi/bouncy/cinematic
        if style in ('synth', 'lofi', 'bouncy'):
            for st in (0, 2):
                _add(L, R, soft_kick(0.35 if style == 'lofi' else 0.48), t0 + st * beat, pan=0.0, gain=0.28)
            for st in range(8):
                _add(L, R, soft_hat(0.08 if st % 2 else 0.14, seed + b * 10 + st), t0 + st * beat * 0.5, pan=(0.2 if st % 2 else -0.2), gain=0.18)

        # Arpeggio / melody
        if arp:
            steps = 8 if style in ('synth', 'bouncy') else 4
            for s in range(steps):
                m = arp_notes[(b * 2 + s) % len(arp_notes)]
                if rng.random() < (0.85 if style in ('synth', 'bouncy') else 0.72):
                    fn = synth_pulse if style == 'synth' else pluck
                    sig = fn(midi(m), 0.38 if style in ('synth', 'bouncy') else 1.2, rng.uniform(0.65, 1.0))
                    _add(L, R, sig, t0 + s * (bar / steps), pan=rng.uniform(-0.45, 0.45), gain=0.14)
        if bells and b % 2 == 1 and style in ('pad', 'cinematic', 'lofi'):
            _add(L, R, pluck(midi(arp_notes[-1] + 12), 1.8, 0.6), t0 + beat * 2, pan=0.35, gain=0.10)

    # Light algorithmic stereo reverb
    ir_n = int(SR * 1.1); t_ir = np.arange(ir_n) / SR
    irL = rng.normal(0, 1, ir_n) * np.exp(-t_ir * 4.2); irL[0] = 1.0
    irR = rng.normal(0, 1, ir_n) * np.exp(-t_ir * 4.4); irR[0] = 1.0
    L = 0.76 * L + 0.24 * _conv(L, irL / (np.linalg.norm(irL) + 1e-6))
    R = 0.76 * R + 0.24 * _conv(R, irR / (np.linalg.norm(irR) + 1e-6))

    cut = 3800 if style == 'lofi' else (9500 if style == 'synth' else 6800)
    L = _lowpass(L[:int(SR * dur)], cut)
    R = _lowpass(R[:int(SR * dur)], cut)

    # Fade in / out
    fi = max(1, int(fade_in * SR)); fo = max(1, int(fade_out * SR))
    L[:fi] *= np.linspace(0, 1, fi); R[:fi] *= np.linspace(0, 1, fi)
    L[-fo:] *= np.linspace(1, 0, fo); R[-fo:] *= np.linspace(1, 0, fo)

    # Normalize to target RMS level_db
    rms = math.sqrt(float(np.mean(L ** 2 + R ** 2)) / 2 + 1e-12)
    target = 10 ** (level_db / 20.0)
    scale = target / rms
    peak = max(float(np.max(np.abs(L))), float(np.max(np.abs(R)))) * scale
    if peak > 0.92:
        scale *= 0.92 / peak
    L *= scale; R *= scale

    st = np.stack([L, R], axis=1)
    pcm = (np.clip(st, -1, 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    return {'path': str(path), 'preset': preset, 'style': style, 'bpm': bpm, 'dur': dur, 'level_db': level_db}


def lerp_pan(k, total):
    return -0.5 + (k / max(1, total - 1)) * 1.0
