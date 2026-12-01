#!/usr/bin/env python3
"""Measure a rendered soundtrack (nobody on this crew can listen, so we look and count).
   python3 tools/sndcheck.py qa/x/film.wav [--png qa/x/spec.png] [--events]
Prints peak, RMS, clipping, band balance per story section, and saves a spectrogram with the cut list."""
import sys, wave, numpy as np
path = sys.argv[1]
png = sys.argv[sys.argv.index('--png') + 1] if '--png' in sys.argv else None
w = wave.open(path); sr = w.getframerate(); n = w.getnframes()
x = np.frombuffer(w.readframes(n), dtype=np.int16).reshape(-1, 2).astype(np.float64) / 32768.0
mono = x.mean(axis=1); dur = n / sr
db = lambda v: 20 * np.log10(max(v, 1e-9))
print(f'{path}: {dur:.2f} s  {sr} Hz')
print(f'peak {db(np.abs(x).max()):.1f} dBFS   rms {db(np.sqrt((mono**2).mean())):.1f} dBFS   samples at full scale: {int((np.abs(x) >= 0.999).sum())}')
win = int(sr * 0.05); e = np.sqrt(np.convolve(mono ** 2, np.ones(win) / win, 'same'))
i = int(e.argmax()); print(f'loudest 50 ms window {db(e[i]):.1f} dBFS at {i / sr:.2f} s')
CUTS = [0, 2.6, 4.6, 6.4, 10.6, 14.0, 18.4, 21.2, 26.0, 29.2, 32.0, 33.8, 38.0, 41.4, 47.2, 49.4, 50.6, 54.8, 60]
def bands(seg):
    if len(seg) < 512: return (0, 0, 0, 0)
    S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))) ** 2; fr = np.fft.rfftfreq(len(seg), 1 / sr); tot = S.sum() + 1e-12
    return tuple(100 * S[(fr >= a) & (fr < b)].sum() / tot for a, b in ((0, 200), (200, 1000), (1000, 4000), (4000, 22050)))
print('\nshot   time           rms dB  peak dB  L-R dB   %<200  %200-1k %1k-4k  %>4k')
for k in range(18):
    a, b = int(CUTS[k] * sr), min(n, int(CUTS[k + 1] * sr)); seg = mono[a:b]; L, Rr = x[a:b, 0], x[a:b, 1]
    if len(seg) == 0: continue
    lr = db(np.sqrt((L ** 2).mean())) - db(np.sqrt((Rr ** 2).mean())); bd = bands(seg)
    print(f's{k + 1:02d}   {CUTS[k]:5.1f}-{CUTS[k + 1]:5.1f}   {db(np.sqrt((seg ** 2).mean())):6.1f}  {db(np.abs(seg).max()):6.1f}  {lr:+5.1f}   {bd[0]:5.1f}  {bd[1]:5.1f}  {bd[2]:5.1f}  {bd[3]:5.1f}')
bd = bands(mono); print(f'whole film band balance: <200 {bd[0]:.1f}%  200-1k {bd[1]:.1f}%  1k-4k {bd[2]:.1f}%  >4k {bd[3]:.1f}%')
if '--events' in sys.argv:
    hop = int(sr * 0.01); fr = np.array([np.sqrt((mono[i:i + hop * 2] ** 2).mean()) for i in range(0, n - hop * 2, hop)])
    d = np.diff(20 * np.log10(fr + 1e-6)); on = [i for i in range(2, len(d) - 2) if d[i] > 7 and d[i] >= d[i - 2:i + 3].max() and fr[i + 1] > 10 ** (-48 / 20)]
    out, last = [], -1
    for i in on:
        t = (i + 1) * hop / sr
        if t - last > 0.045:
            seg = mono[int(t * sr):int(t * sr) + 2048]; S = np.abs(np.fft.rfft(seg * np.hanning(len(seg)))); f = np.fft.rfftfreq(len(seg), 1 / sr)
            out.append((t, db(fr[i + 1]), (S * f).sum() / (S.sum() + 1e-9))); last = t
    print(f'\n{len(out)} onsets (time s, level dB, spectral centroid Hz):')
    print('  '.join(f'{t:.2f}/{l:.0f}/{c:.0f}' for t, l, c in out))
if png:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    fig, ax = plt.subplots(3, 1, figsize=(20, 9), gridspec_kw={'height_ratios': [3, 1, 1]}, sharex=True)
    ax[0].specgram(mono, NFFT=2048, Fs=sr, noverlap=1536, cmap='magma', vmin=-110, vmax=-30); ax[0].set_yscale('symlog', linthresh=200); ax[0].set_ylim(40, 12000); ax[0].set_ylabel('Hz')
    tt = np.arange(len(e)) / sr; ax[1].plot(tt[::200], 20 * np.log10(e[::200] + 1e-6), lw=.8, color='k'); ax[1].set_ylim(-70, 0); ax[1].set_ylabel('level dBFS (50 ms)'); ax[1].grid(alpha=.3)
    hop = int(sr * .05); pan = [(np.sqrt((x[i:i + hop, 1] ** 2).mean()) - np.sqrt((x[i:i + hop, 0] ** 2).mean())) / (np.sqrt((x[i:i + hop, 1] ** 2).mean()) + np.sqrt((x[i:i + hop, 0] ** 2).mean()) + 1e-9) for i in range(0, n - hop, hop)]
    ax[2].plot(np.arange(len(pan)) * .05, pan, lw=.8, color='tab:blue'); ax[2].set_ylim(-1, 1); ax[2].set_ylabel('left  <  pan  >  right'); ax[2].grid(alpha=.3); ax[2].set_xlabel('film time, seconds (vertical lines = picture cuts)')
    for a in ax:
        for c in CUTS: a.axvline(c, color='w' if a is ax[0] else 'r', lw=.6, alpha=.7)
    ax[2].set_xticks(np.arange(0, 61, 2)); ax[0].set_xlim(0, dur)
    plt.tight_layout(); plt.savefig(png, dpi=70); print('spectrogram -> ' + png)
