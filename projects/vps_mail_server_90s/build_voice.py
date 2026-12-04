"""Stitch part1.mp3 .. part9.mp3 onto exact 90.0s timeline (0.0s, 10.0s, ..., 80.0s)
with consistent -14 dB RMS normalization and zero clipping."""
import math
import os
import subprocess
import wave
import numpy as np

SRC_DIR = r"C:\Users\mrashed21\Downloads\files\mail-vps-reel-voice-male-srt"
OUT_WAV = r"C:\Users\mrashed21\Downloads\files\gemini\projects\vps_mail_server_90s\voice_full_90s.wav"
SR = 44100
TOTAL_SEC = 90.0
TOTAL_SAMPLES = int(SR * TOTAL_SEC)


def decode_mono(path):
    cmd = ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "pipe:1"]
    proc = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, check=True)
    return np.frombuffer(proc.stdout, dtype=np.float32).astype(np.float64)


def main():
    buf = np.zeros(TOTAL_SAMPLES, dtype=np.float64)
    target_rms = 10.0 ** (-14.5 / 20.0)
    fade_edge = int(0.015 * SR)

    for k in range(1, 10):
        p = os.path.join(SRC_DIR, f"part{k}.mp3")
        sig = decode_mono(p)
        dur = len(sig) / SR
        # Normalize each part smoothly so vocal loudness is consistent across all 9 cues
        rms = math.sqrt(float(np.mean(sig ** 2)) + 1e-12)
        sig = sig * (target_rms / rms)
        peak = float(np.max(np.abs(sig)))
        if peak > 0.90:
            sig *= 0.90 / peak
        if len(sig) > fade_edge * 2:
            sig[:fade_edge] *= np.linspace(0, 1, fade_edge)
            sig[-fade_edge:] *= np.linspace(1, 0, fade_edge)
        # Place cleanly at (k-1)*10.0s (leaving ~0.39s gap before next cue slide!)
        i0 = int(round((k - 1) * 10.0 * SR))
        n = min(len(sig), TOTAL_SAMPLES - i0)
        buf[i0:i0 + n] += sig[:n]
        print(f"part{k}.mp3 -> [{(k-1)*10.0:5.2f}s - {(k-1)*10.0 + n/SR:5.2f}s] (dur={dur:.3f}s)")

    buf = np.clip(buf, -0.94, 0.94)
    stereo = np.stack([buf, buf], axis=1)
    pcm = (stereo * 32767.0).astype(np.int16)
    with wave.open(OUT_WAV, "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print("Wrote:", OUT_WAV)


if __name__ == "__main__":
    main()
