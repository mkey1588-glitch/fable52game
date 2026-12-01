#!/bin/bash
# Rules audit of the deliverable: prints every line that could break a hard rule. Empty sections = clean.
cd "$(dirname "$0")/.."; F="${1:-pelican.html}"
echo "== file: $F  $(wc -c < "$F") bytes  $(grep -c '' "$F") lines"
chk() { echo "-- $1"; grep -nE "$2" "$F" | cut -c1-170 | head -20; }
chk "3D / WebGL"                       "webgl|getContext\(['\"](webgl|experimental|bitmaprenderer)|three\.js|THREE\."
chk "network or external resources"    "https?://|fetch\(|XMLHttpRequest|WebSocket|importScripts|import\(|<link|<img|<video|<audio|<iframe|<object|<embed|@import|url\(|src=|sendBeacon|EventSource"
chk "embedded binaries / data URIs"    "data:[a-z]+/|base64|atob\(|btoa\(|toDataURL|createObjectURL|new Image|Image\(\)|FontFace|decodeAudioData|new Audio"
chk "fonts / fillText"                 "fillText|strokeText|font-family|@font-face|\.font ?="
chk "non-determinism in drawing"       "Math\.random|Date\.now|new Date"
chk "Safari-unsafe"                    "ctx\.filter|\.filter ?=|OffscreenCanvas|type=\"module\""
chk "long literal blobs (possible pasted path data)" "[A-Za-z0-9+/=]{180,}"
echo "-- performance.now uses (allowed only in the player clock)"; grep -n "performance.now" "$F" | cut -c1-120
echo "-- script blocks: $(grep -c '<script' "$F")   2D contexts: $(grep -c "getContext('2d')" "$F")   AudioContext refs: $(grep -c 'AudioContext' "$F")"
