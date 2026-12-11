#!/usr/bin/env python3
"""Assemble a talking-head rough cut from a raw take and a keep list, frame-exact.

usage: assemble-take.py RAW.mp4 cuts.txt OUT.mp4     (cuts.txt: one "start end" pair of raw seconds per line)

Why: joining separately encoded segments end to end drifts the sync. Each segment's video is a whole number of
frames but its audio isn't, so every join slips the voice a fraction of a frame; over 28 joins a real take ran 0.45s
ahead of the lips. Here every segment is snapped to the 30 fps frame grid and its audio is cut to exactly the same
span (1600 samples a frame at 48 kHz), in one ffmpeg pass, so nothing can accumulate. Segment
boundaries stay within half a frame of the keep list's cumulative timeline, so word timings made from it still hold.
"""
import subprocess, sys

raw, cuts, out = sys.argv[1:4]
FPS = 30
pairs = [tuple(map(float, l.split()[:2])) for l in open(cuts) if l.strip()]  # a third column (a label) is ignored
segs, done, target = [], 0, 0.0
for a, b in pairs:
    target += b - a
    n = round(target * FPS) - done  # frames for this segment, so the running total tracks the keep list
    s = round(a * FPS)
    segs.append((s, n))
    done += n
g = [f'[0:v]fps={FPS},split={len(segs)}' + ''.join(f'[v{i}]' for i in range(len(segs)))]
g += [f'[0:a]aresample=48000,asplit={len(segs)}' + ''.join(f'[a{i}]' for i in range(len(segs)))]
for i, (s, n) in enumerate(segs):
    g.append(f'[v{i}]trim=start_frame={s}:end_frame={s + n},setpts=PTS-STARTPTS[w{i}]')
    g.append(f'[a{i}]atrim=start_sample={s * 1600}:end_sample={(s + n) * 1600},asetpts=PTS-STARTPTS,'
             f'afade=t=in:d=0.01,afade=t=out:st={n / FPS - 0.01:.4f}:d=0.01[b{i}]')
g.append(''.join(f'[w{i}][b{i}]' for i in range(len(segs))) + f'concat=n={len(segs)}:v=1:a=1[v][a]')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-filter_complex', ';'.join(g), '-map', '[v]', '-map', '[a]',
                '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '256k',
                '-movflags', '+faststart', out], check=True)
print(f'{out}: {len(segs)} segments, {done} frames ({done / FPS:.3f}s)')
