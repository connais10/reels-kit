#!/usr/bin/env python3
"""words.py WHISPER_FULL.json  ->  stdout: [{"text", "startMs", "endMs"}, ...]

Turns whisper.cpp's full JSON (run with -ojf -ml 1) into one entry per spoken word. Whisper splits some words into
pieces ("name" + "'s"); a piece without a leading space joins the word before it.
"""
import json, sys

out, skip = [], False
for seg in json.load(open(sys.argv[1]))['transcription']:
    t = seg['text']
    if t.strip().startswith('['):  # [BLANK_AUDIO], [_BEG_]: whisper splits these into pieces, so skip to the ']'
        skip = True
    if skip:
        skip = ']' not in t
        continue
    if not t.strip() or t.strip().startswith('[') or t.strip().startswith('('):  # [BLANK_AUDIO], [_BEG_], (music)
        continue
    a, b = seg['offsets']['from'], seg['offsets']['to']
    if out and not t.startswith(' '):
        out[-1]['text'] += t
        out[-1]['endMs'] = b
    else:
        out.append({'text': t.strip(), 'startMs': a, 'endMs': b})
json.dump(out, sys.stdout)
