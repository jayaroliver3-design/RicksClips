#!/usr/bin/env python3
"""Master mix.wav for Frog in Milk: compressed voice + playful music (mood shift at 52s) + ~8 SFX/10s -> -14 LUFS."""
import subprocess, io, numpy as np, soundfile as sf, pyloudnorm as pyln
from scipy.signal import butter, filtfilt

SR = 48000
DUR = 85.10  # 0.3s after 84.79s voice
N = int(DUR * SR)

# 1. Compress voice (~3:1) so every word is equally present
v_raw = subprocess.run([
    "ffmpeg", "-v", "error", "-i", "projects/frog-in-milk/work/voice_tight.wav",
    "-af", "highpass=f=80,acompressor=threshold=-22dB:ratio=3:attack=8:release=120:makeup=4,alimiter=limit=0.9",
    "-ac", "1", "-ar", str(SR), "-f", "wav", "-"
], capture_output=True, check=True).stdout
voice, _ = sf.read(io.BytesIO(v_raw), dtype="float32")
if len(voice) < N:
    voice = np.pad(voice, (0, N - len(voice)))
else:
    voice = voice[:N]

# Normalize voice reference to -14 LUFS
meter = pyln.Meter(SR)
v_lufs = meter.integrated_loudness(voice)
voice = pyln.normalize.loudness(voice, v_lufs, -14.0)

# 2. Playful continuous background music (folk pizzicato 0-52s -> bright lab synth-plucks 52-85.1s), ~20 dB under voice
rng = np.random.default_rng(42)
music = np.zeros(N, dtype=np.float32)
t_all = np.arange(N, dtype=np.float32) / SR

# Folk playful chord progression (C - G - Am - F) @ 126 BPM (0.476s/beat)
beat = 60.0 / 126.0
chords_folk = [
    [261.63, 329.63, 392.00],  # C
    [196.00, 246.94, 293.66],  # G
    [220.00, 261.63, 329.63],  # Am
    [174.61, 220.00, 261.63],  # F
]
chords_lab = [
    [293.66, 369.99, 440.00],  # D
    [220.00, 277.18, 329.63],  # A
    [246.94, 293.66, 369.99],  # Bm
    [196.00, 246.94, 293.66],  # G
]

def add_pluck(buf, t0, freq, dur=0.35, amp=0.14, bright=False):
    i0 = int(t0 * SR)
    m = min(int(dur * SR), len(buf) - i0)
    if i0 < 0 or m <= 10: return
    tt = np.arange(m, dtype=np.float32) / SR
    env = np.exp(-tt * (9.5 if not bright else 7.0)) * np.minimum(1.0, tt / 0.006)
    sig = np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(4 * np.pi * freq * tt)
    if bright:
        sig += 0.2 * np.sin(6 * np.pi * freq * tt)
    buf[i0:i0 + m] += (sig * env * amp).astype(np.float32)

k = 0
while k * beat < DUR - 0.2:
    t0 = k * beat
    is_lab = t0 >= 51.8
    ch = (chords_lab if is_lab else chords_folk)[(k // 4) % 4]
    # bass bounce on beats 0, 2
    if k % 2 == 0:
        add_pluck(music, t0, ch[0] * 0.5, 0.38, 0.20, bright=is_lab)
    # playful upper pluck on offbeats / arpeggio
    note = ch[k % 3] * (2.0 if (k % 4 == 3) else 1.0)
    add_pluck(music, t0, note, 0.28, 0.12, bright=is_lab)
    if k % 2 == 1:
        add_pluck(music, t0 + beat * 0.5, ch[(k + 1) % 3] * 2.0, 0.20, 0.08, bright=is_lab)
    k += 1

b_lp, a_lp = butter(2, 2600 / (SR / 2), btype="low")
music = filtfilt(b_lp, a_lp, music).astype(np.float32)
m_lufs = meter.integrated_loudness(music)
music = pyln.normalize.loudness(music, m_lufs, -34.0)  # ~20 dB under -14 LUFS voice

# 3. Crisp cartoon SFX (~8 hits / 10s, ~12 dB under voice -> -26 LUFS peak-matched)
sfx = np.zeros(N, dtype=np.float32)

def add_whoosh(t0, dur=0.22, amp=0.14):
    i0 = int(t0 * SR); m = min(int(dur * SR), N - i0)
    if i0 < 0 or m <= 10: return
    tt = np.arange(m, dtype=np.float32) / SR
    noise = rng.standard_normal(m).astype(np.float32)
    b, a = butter(2, [400 / (SR / 2), 2200 / (SR / 2)], btype="band")
    w = filtfilt(b, a, noise) * np.sin(np.pi * tt / dur) ** 1.5
    sfx[i0:i0 + m] += (w * amp).astype(np.float32)

def add_splash(t0, dur=0.45, amp=0.22):
    i0 = int(t0 * SR); m = min(int(dur * SR), N - i0)
    if i0 < 0 or m <= 10: return
    tt = np.arange(m, dtype=np.float32) / SR
    noise = rng.standard_normal(m).astype(np.float32)
    b, a = butter(2, [600 / (SR / 2), 4500 / (SR / 2)], btype="band")
    w = filtfilt(b, a, noise) * np.exp(-tt * 7.5)
    bloop = np.sin(2 * np.pi * (240 + 520 * tt) * tt) * np.exp(-tt * 14.0)
    sfx[i0:i0 + m] += ((w * 0.7 + bloop * 0.5) * amp).astype(np.float32)

def add_pop(t0, f0=320, f1=760, dur=0.14, amp=0.16):
    i0 = int(t0 * SR); m = min(int(dur * SR), N - i0)
    if i0 < 0 or m <= 10: return
    tt = np.arange(m, dtype=np.float32) / SR
    ph = 2 * np.pi * (f0 * tt + 0.5 * (f1 - f0) * tt * tt / dur)
    env = np.exp(-tt * 18.0) * np.minimum(1.0, tt / 0.005)
    sfx[i0:i0 + m] += (np.sin(ph) * env * amp).astype(np.float32)

def add_chime(t0, freqs=(880, 1108.73, 1318.5), dur=0.55, amp=0.14):
    i0 = int(t0 * SR); m = min(int(dur * SR), N - i0)
    if i0 < 0 or m <= 10: return
    tt = np.arange(m, dtype=np.float32) / SR
    env = np.exp(-tt * 5.2) * np.minimum(1.0, tt / 0.006)
    sig = sum(np.sin(2 * np.pi * fr * tt) for fr in freqs) / len(freqs)
    sfx[i0:i0 + m] += (sig * env * amp).astype(np.float32)

# Story-locked SFX cues
add_splash(0.50, 0.50, 0.26)   # Hook frog splash!
add_pop(1.80, 300, 680)
add_chime(4.50)                # Fresh milk reveal
add_whoosh(6.85)               # "Ganito kasi 'yan"
add_pop(11.40, 420, 200)       # "walang ref"
add_pop(15.30, 380, 180)       # "panis at maasim"
add_whoosh(18.25)              # Mockery begins
add_pop(24.42, 340, 780)       # "milk tea na may palaka"
add_pop(28.20, 380, 820)       # "Chef!"
add_whoosh(29.80)              # Day 1
add_pop(34.80, 300, 190)       # Day 2 flies
add_chime(40.50, (784, 987.77, 1174.66), 0.65, 0.18)  # Day 3 Ivan opens lid -> fresh!
add_pop(46.10, 520, 260)       # "Teka, paano?"
add_whoosh(52.05)              # 2012 Moscow Lab transition
add_chime(58.92, (880, 1108.73, 1318.5), 0.55, 0.16)  # "Ganito kasi 'yan"
add_chime(60.94, (987.77, 1318.5, 1567.98), 0.65, 0.18)  # "76 peptides!"
for tz in [63.5, 65.5, 68.0, 70.66, 72.5, 74.2]:      # Mini-Botika zaps!
    add_pop(tz, 920, 340, 0.12, 0.14)
add_whoosh(75.94)              # Finale transition
add_chime(80.52, (523.25, 659.25, 783.99, 1046.5), 0.85, 0.22)  # Crowned Frog King fanfare!
add_pop(83.02, 360, 840, 0.16, 0.16)  # Villagers queuing up!

# Camera-move subtle whooshes every ~1.8s (~45 hits -> total ~68 SFX = ~8/10s)
for tc in np.arange(1.4, 83.5, 1.85):
    add_whoosh(float(tc), 0.18, 0.085)

# Mix & master to -14 LUFS, true peak <= -2 dBTP (~0.794)
mix = voice + music + sfx
mix_lufs = meter.integrated_loudness(mix)
mix = pyln.normalize.loudness(mix, mix_lufs, -14.0)
peak = np.max(np.abs(mix))
if peak > 0.79:
    mix = mix * (0.79 / peak)

sf.write("projects/frog-in-milk/mix.wav", mix, SR, subtype="PCM_16")
final_lufs = meter.integrated_loudness(mix)
print(f"Wrote projects/frog-in-milk/mix.wav ({DUR:.2f}s, {final_lufs:.2f} LUFS, peak={20*np.log10(np.max(np.abs(mix))):.2f} dBFS)")
