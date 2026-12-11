#!/usr/bin/env python3
"""islands.py keep.txt TAKE.silence.txt > cuts.txt

keep.txt: the good take of each line, one "start end [label]" per line, in raw seconds (picked from the .srt).
Within each keep range it keeps only the speech islands (the stretches between pauses of 0.3s or more found by
transcribe.sh), padded 0.06s before and 0.10s after, so every long pause drops out but no word gets clipped.
Writes cuts.txt for assemble-take.py: one "start end label" per island, in order.
"""
import re, sys

keep = [l.split(maxsplit=2) for l in open(sys.argv[1]) if l.strip() and not l.startswith('#')]
sil, start = [], None
for l in open(sys.argv[2]):
    m = re.search(r'silence_(start|end): ([\d.]+)', l)
    if not m:
        continue
    if m[1] == 'start':
        start = float(m[2])
    elif start is not None:
        sil.append((start, float(m[2]))); start = None
if start is not None:
    sil.append((start, 1e9))
PRE, POST = 0.06, 0.10
for row in keep:
    a, b = float(row[0]), float(row[1]); label = row[2].strip() if len(row) > 2 else ''
    isl, cur = [], a
    for s, e in sil:
        if e <= a or s >= b:
            continue
        if s > cur:
            isl.append((cur, s))
        cur = max(cur, e)
    if cur < b:
        isl.append((cur, b))
    padded = []
    for s, e in isl:
        s, e = max(a, s - PRE), min(b, e + POST)
        if padded and s <= padded[-1][1]:
            padded[-1] = (padded[-1][0], e)
        else:
            padded.append((s, e))
    for s, e in padded:
        if e - s >= 0.15:
            print(f'{s:.2f} {e:.2f} {label}'.rstrip())
