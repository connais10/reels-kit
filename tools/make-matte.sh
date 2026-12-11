#!/bin/sh
# make-matte.sh public/<reel>/face.mp4  ->  public/<reel>/face-fg.webm (VP9 with alpha: speaker cut out, wall transparent).
# Used by CutReel's `behind` layers. Frame-exact with the source: one mask per decoded frame, same fps.
set -eu
in="$1"; out="${in%.mp4}-fg.webm"
here="$(cd "$(dirname "$0")" && pwd)"
[ -x "$here/matte" ] || swiftc -O "$here/matte.swift" -o "$here/matte"
tmp="$(mktemp -d)"; trap 'rm -rf "$tmp"' EXIT
"$here/matte" "$in" "$tmp"
fps="$(ffprobe -v error -select_streams v -show_entries stream=r_frame_rate -of csv=p=0 "$in")"
# Soften the edge a touch (1.5px) so the cut-out doesn't look stickered on.
ffmpeg -v error -y -i "$in" -framerate "$fps" -i "$tmp/%05d.png" \
  -filter_complex "[1:v]format=gray,gblur=sigma=1.5[m];[0:v][m]alphamerge,format=yuva420p[v]" -map "[v]" -an \
  -c:v libvpx-vp9 -crf 28 -b:v 0 -row-mt 1 -cpu-used 4 -auto-alt-ref 0 "$out"
echo "wrote $out"
