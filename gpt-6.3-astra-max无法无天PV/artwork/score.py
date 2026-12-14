"""Original 120 BPM industrial cue. No samples, oscillator and noise sources only.

Requires numpy, scipy and ffmpeg with libmp3lame.
"""

import os
import subprocess

import numpy as np
from scipy import signal


rate = 44100
tick = 2 * np.pi
length = 24
rng = np.random.default_rng(913)
bus = np.zeros((2, rate * length))
room = np.zeros_like(bus)


def clock(duration):
    return np.arange(round(rate * duration)) / rate


def eq(data, hz, band='low', order=2):
    return signal.sosfilt(signal.butter(order, hz, btype=band, fs=rate, output='sos'), data)


def grit(t, low, high):
    return eq(eq(rng.standard_normal(t.shape), low, 'high'), high)


def add(start, audio, volume=1., pan=0., send=.1):
    idx = (round(start * rate) + np.arange(len(audio))) % bus.shape[1]
    fade = min(128, len(idx) // 2)
    mono = volume * audio.copy()
    mono[:32] *= np.linspace(0., 1., 32)
    mono[-fade:] *= np.linspace(1., 0., fade)
    stereo = mono * np.sqrt(np.array([[1. - pan, 1. + pan]]).T)
    bus[:, idx] += stereo
    room[:, idx] += stereo * send


def hit(at, force):
    t = clock(.65)
    # The short initial pitch dive is the beater; the tail lands on E1.
    boom = np.sin(tick * (41.2 * t + 2.9 * (1 - np.exp(-32 * t)) + .73 * (1 - np.exp(-241 * t))))
    kick = np.tanh(1.86 * boom * np.exp(-8.5 * t))
    kick += .62 * grit(t, 1340, 7440) * np.exp(-111 * t)
    add(at, kick, force * .88, send=.05)


def snare(at, force):
    t = clock(.45)
    drum = .58 * np.sin(tick * (174 * t - .54 * np.exp(-85 * t))) * np.exp(-22 * t)
    drum += grit(t, 820, 7700) * np.exp(-14 * t) * 1.7
    snap = grit(t, 1740, 9660) * np.exp(-86 * t)
    add(at, np.tanh(drum * 1.63 + snap), .48 * force, -.04, .45)
    add(at+.017, np.roll(drum, 11), .22 * force, .65, .43)


def steel(at, weight=1):
    t = clock(1.4)
    for pan in [-.7, .7]:
        wave = grit(t, 554, 6333) * np.exp(-14 * t)
        for f in [234, 399, 740, 1444, 1953, 3709, 6603]:
            wave += 1.33 * (92 / f) ** .65 * np.sin(tick * t * f * rng.uniform(.98, 1.01)) * np.exp(-rng.uniform(3, 12) * t)
        add(at, np.tanh(wave * 1.6), .13 * weight, pan, .9)


def hat(at, accent):
    t = clock(.39)
    wave = grit(t, 5790, 12822)
    for f in [4579, 6576, 8146, 10427]:
        wave += .1 * np.sin(tick * f * t)
    add(at, wave * np.exp(-t * (16 if accent else 67)), .15 if accent else .095, rng.uniform(-.73, .68), .11)


def whoosh(at, length, vol):
    t = clock(length)
    for pan in [-.88, .88]:
        # An intake of breath that peaks just before the cut.
        s = t / length
        f = 147 * (1. + 18. * s ** 3)
        wave = np.sin(tick * f * t) * .06 + grit(t, 213, 3180)
        wave *= np.sin(np.pi * s * .54) ** 5
        add(at-length, wave, vol, pan, .36)


def riff(at, duration, key=0, weight=1):
    t = clock(duration)
    f = 41.2 * (2 ** (key / 12))
    p = f * t + .063 * (1 - np.exp(-23 * t))
    env = np.minimum(1., t * 186) * np.minimum(1., (duration-t) * 24)
    sub = np.sin(tick * p) * env * (1. - np.exp(-19 * t))
    add(at, sub, .38 * weight, send=0.)
    # A doubled, detuned power fifth through a saturator and a speaker filter.
    for side in [-1, 1]:
        c = tick * p * (1. + .0037 * side)
        pick = np.exp(-45 * t) * grit(t, 812, 6412)
        tone = np.sin(c * 2) + .52 * np.sin(c * 3.) + .25 * np.sin(c * 4.017 + side)
        tone = np.tanh((tone + pick) * 2.51 + .68 * np.sin(c))
        tone = eq(eq(tone, 124, 'high'), 2420)
        tone += eq(tone, (980, 1520), 'band') * .5
        add(at, tone * env * np.exp(-1.48 * t), .215 * weight, side * .84, .25)


def horn(at, key, duration, power):
    t = clock(duration)
    f = 82.4 * (2 ** (key / 12))
    env = (1 - np.exp(-t * 20)) * np.minimum(1., (duration-t)*5)
    for i in range(7):
        phase = t * f * (1 - .021 * t / duration) * (1. + (i-3) * .005)
        tone = np.zeros_like(t)
        for j in range(1, 22):
            tone += np.sin(tick * j * phase) / (j ** .97)
        add(at, eq(tone * env, 1770), .048 * power, (i-3)/3, .44)


for bar in [0, 2, 4, 6, 10, 12, 16, 18, 20, 22]:
    cut = bar in (6, 12, 18, 22)
    kicks = [0., .75, 1., 1.25] if cut else [0., .375, .875, 1.25, 1.77]
    if bar == 0:
        kicks = [0., .375, .875, 1.25]
    for j in kicks:
        hit(bar + j, .65 if j in (.375, .75, 1.25, 1.77) else 1.)
    for j in [.5, 1.5]:
        snare(bar + j, 1.)
    if cut:
        for j in [1.7, 1.78, 1.875]:
            snare(bar + j, .27 if j < 1.8 else .48)
    for j in range(16):
        if (j % 2 == 0 or rng.random() < .28) and (bar > 0 or j > 4):
            hat(bar + j * .125, j in (2, 10, 14))

    key = {6: 3, 10: 5, 12: 3, 18: -2, 22: 0}.get(bar, 0)
    if cut:
        riff(bar, .62, key)
        riff(bar + .742, .18, key + 7, .88)
        riff(bar + 1., .21, key)
        riff(bar + 1.25, .32, key + (1 if key == 0 else -1))
    else:
        riff(bar, .23, key)
        riff(bar + .37, .37, key if bar == 0 else key + 1, .87)
        riff(bar + .87, .28, key)
        riff(bar + 1.23, .27, key - 2)
        riff(bar + 1.73, .17, key, .84)

for j, note in enumerate([0, 3, 5, -2]):
    at = 8 + .5 * j
    hit(at, 1.)
    riff(at, .33, note)
    steel(at, .89)
    whoosh(at, .18, .23)
    if j % 2:
        snare(at, .7)

for at in [0., 4., 10., 14., 16., 20.]:
    steel(at)
    if at != 14:
        t = clock(1.24)
        add(at, grit(t, 5632, 12945) * np.exp(-3.56 * t), .21, -.28, .44)

for at, step in [(0., 0), (3.5, -2), (4., 0), (6., 3), (10., 5), (12., 3), (16., 0), (18., -2), (20., 0)]:
    horn(at, step, .5 if at == 3.5 else 1.83, .52)
for at, dur in [(4., .52), (8., .74), (10., .26), (14., .48), (16., 1.4), (20., .6), (24., .5)]:
    whoosh(at, dur, .35)
hit(14, 1.16)
horn(14, -12, 1.43, .93)
for at in [0., .125, .25, .375, 15.5, 15.625, 15.75, 15.875, 16., 16.25, 19.75, 19.875]:
    t = clock(.19)
    add(at, grit(t, 510, 4840) * np.exp(-22 * t), .6, rng.uniform(-.6, .6), .59)

# Cyclic convolution keeps the hall tail from cutting at the loop boundary.
for i in range(2):
    t = clock(2.7)
    kernel = grit(t, 318, 6242) * np.exp(-3.76 * t) * (1. - np.exp(-68. * t))
    kernel /= np.linalg.norm(kernel)
    bus[i] += np.fft.irfft(np.fft.rfft(kernel, len(bus[i])) * np.fft.rfft(room[i])) * .65

master = .85 * np.tanh(eq(bus, 28, 'high') * 1.05)
ffmpeg = os.environ.get('FFMPEG', 'ffmpeg')
subprocess.run([ffmpeg, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '2', '-i', '-',
                '-codec:a', 'libmp3lame', '-b:a', '160k', 'src/plates/lawless.mp3'],
               input=master.T.astype('<f4').tobytes(), check=True)