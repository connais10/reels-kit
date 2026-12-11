#!/usr/bin/env python3
"""Check a rough cut's lip sync against its raw take, segment by segment.

usage: check-sync.py RAW.mp4 cuts.txt CUT.mp4

For the middle of each kept segment it finds where the cut's voice sits in the raw (audio cross-correlation) and
where its picture sits (nearest raw frame on a face-height strip), and prints voice-minus-picture in ms. A clean cut
reads within a frame (about +-35 ms) all the way down; a drifting one walks steadily away. Needs numpy + soundfile
(the kit's .venv has both: see README).
"""
import subprocess, sys, numpy as np, soundfile as sf, tempfile, os

raw, cuts, cut = sys.argv[1:4]
tmp = tempfile.mkdtemp()
def wav(src, dst): subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-ac', '1', '-ar', '8000', dst], check=True)
def frames(src, dst, fps30):
    vf = ('fps=30,' if fps30 else '') + 'crop=iw:ih/3:0:ih*0.36,scale=108:64,format=gray'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-f', 'rawvideo', dst], check=True)
wav(raw, f'{tmp}/r.wav'); wav(cut, f'{tmp}/c.wav'); frames(raw, f'{tmp}/r.raw', True); frames(cut, f'{tmp}/c.raw', True)
ra, sr = sf.read(f'{tmp}/r.wav'); ca, _ = sf.read(f'{tmp}/c.wav')
fs = 108 * 64
rv = np.fromfile(f'{tmp}/r.raw', np.uint8).reshape(-1, fs).astype(np.float32)
cv = np.fromfile(f'{tmp}/c.raw', np.uint8).reshape(-1, fs).astype(np.float32)
pairs = [tuple(map(float, l.split()[:2])) for l in open(cuts) if l.strip()]  # a third column (a label) is ignored
pos, out = 0.0, []
for i, (a, b) in enumerate(pairs):
    L = b - a; t = pos + L / 2; r = a + L / 2; pos += L
    if t + 0.4 > len(ca) / sr: break
    w = ca[int((t - 0.4) * sr):int((t + 0.4) * sr)]
    lo = max(0, int((r - 2.0) * sr)); c = np.correlate(ra[lo:int((r + 2.0) * sr)], w, 'valid'); aud = (lo + c.argmax()) / sr + 0.4
    f = cv[min(int(round(t * 30)), len(cv) - 1)]; k0 = max(0, int((r - 2.0) * 30)); e = ((rv[k0:k0 + 120] - f) ** 2).mean(1); vid = (k0 + e.argmin()) / 30
    out.append(1000 * (aud - vid))
    print(f'seg {i + 1:02d}  cut {t:6.2f}s  voice-minus-picture {out[-1]:+5.0f} ms')
o = np.array(out)
print(f'median {np.median(o):+.0f} ms, worst {o[np.abs(o).argmax()]:+.0f} ms, last third median {np.median(o[len(o) * 2 // 3:]):+.0f} ms')
