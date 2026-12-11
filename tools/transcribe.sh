#!/bin/sh
# transcribe.sh IN.mp4 OUT_PREFIX
# Writes, all from the take's audio, locally:
#   OUT_PREFIX.srt          lines with times (read this to pick the good take of each line)
#   OUT_PREFIX.words.json   one entry per word: {text, startMs, endMs} (captions and cues read this)
#   OUT_PREFIX.silence.txt  every pause of 0.3s or more under -35 dB (islands.py reads this)
set -eu
in="$1"; out="$2"
kit="$(cd "$(dirname "$0")/.." && pwd)"
w="$kit/whisper.cpp"
[ -x "$w/main" ] || { echo "whisper.cpp is not set up: run node tools/setup-whisper.mjs"; exit 1; }
mkdir -p "$(dirname "$out")"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
ffmpeg -v error -y -i "$in" -ac 1 -ar 16000 -c:a pcm_s16le "$tmp/a.wav"
"$w/main" -m "$w/ggml-small.en.bin" -f "$tmp/a.wav" -osrt -of "$out" >/dev/null 2>&1
"$w/main" -m "$w/ggml-small.en.bin" -f "$tmp/a.wav" -ojf -ml 1 -of "$tmp/w" >/dev/null 2>&1
python3 "$kit/tools/words.py" "$tmp/w.json" > "$out.words.json"
ffmpeg -hide_banner -nostats -i "$in" -af silencedetect=noise=-35dB:d=0.3 -f null - 2>&1 | grep -E 'silence_(start|end)' > "$out.silence.txt" || true
echo "wrote $out.srt, $out.words.json, $out.silence.txt"
