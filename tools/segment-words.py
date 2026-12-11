#!/usr/bin/env python3
"""segment-words.py CUT.mp4 cuts.txt OUT_PREFIX

Re-transcribes the cut take one segment at a time (the segments assemble-take.py built from cuts.txt), prints what each
segment says, and writes OUT_PREFIX.words.json: every word with its time in the cut take.

Why one segment at a time: a whole-file whisper pass can silently drop a sentence, and a short segment can't. Read the
printout against the keep list: a missing line, or a segment ending mid-phrase, shows up here.
"""
import json, os, subprocess, sys, tempfile

cut, cuts, out = sys.argv[1:4]
kit = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FPS = 30
pairs = [l.split(maxsplit=2) for l in open(cuts) if l.strip()]
tmp = tempfile.mkdtemp()
words, done, target = [], 0, 0.0
for i, p in enumerate(pairs, 1):
    target += float(p[1]) - float(p[0])
    n = round(target * FPS) - done  # same frame grid as assemble-take.py
    start = done / FPS
    done += n
    seg = f'{tmp}/s{i:02d}.wav'
    # whisper.cpp skips any input under one second (a short closing line vanishes), so pad a short segment to 1.2s.
    # Pad no more than that: a long silent tail makes it hear words that aren't there.
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{start:.4f}', '-t', f'{n / FPS:.4f}', '-i', cut, '-vn',
                    '-af', f'apad=pad_dur={max(0.0, 1.2 - n / FPS):.3f}', '-c:a', 'pcm_s16le', seg], check=True)
    subprocess.run([f'{kit}/tools/transcribe.sh', seg, f'{tmp}/s{i:02d}'], check=True, stdout=subprocess.DEVNULL)
    ws = json.load(open(f'{tmp}/s{i:02d}.words.json'))
    label = p[2].strip() if len(p) > 2 else ''
    ws = [w for w in ws if w['startMs'] < n / FPS * 1000 - 60]
    print(f'seg {i:02d}  {start:6.2f}s  [{label}]  ' + ' '.join(w['text'] for w in ws))
    end_ms = round((start + n / FPS) * 1000)
    ws = [w for w in ws if w['startMs'] < n / FPS * 1000 - 60]  # nothing whisper "hears" in the padding
    for w in ws:
        words.append({'text': w['text'], 'startMs': min(round(start * 1000) + w['startMs'], end_ms),
                      'endMs': min(round(start * 1000) + w['endMs'], end_ms)})
json.dump(words, open(out + '.words.json', 'w'))
print(f'wrote {out}.words.json ({len(words)} words, cut take {done / FPS:.2f}s)')
