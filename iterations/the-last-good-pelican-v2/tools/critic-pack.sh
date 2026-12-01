#!/bin/bash
# Capture the blind-critic pack for one round: consecutive-frame strips of the whole film and the audio as measurements.
#   tools/critic-pack.sh r1 [file]
# Everything lands in qa/<round>/ . Frames are labelled with film time only.
set -u
cd "$(dirname "$0")/.."
R="${1:?round name}"; F="${2:-pelican.html}"; O="qa/$R"; mkdir -p "$O"
S() { node tools/shoot.mjs --file "$F" "$@" 2>&1 | grep -v '^load' ; }
# A. the whole film, a frame every half second (story, colour, cutting)
S --strip 0:15:0.5   --cols 6 --tile 420 --out "$O/a1-film-00-15.jpg"
S --strip 15:30:0.5  --cols 6 --tile 420 --out "$O/a2-film-15-30.jpg"
S --strip 30:45:0.5  --cols 6 --tile 420 --out "$O/a3-film-30-45.jpg"
S --strip 45:60:0.5  --cols 6 --tile 420 --out "$O/a4-film-45-60.jpg"
# B. motion: consecutive drawings (12 a second) or near it, shot by shot
S --strip 0.2:2.0:0.1         --cols 6 --tile 420 --out "$O/b01-bell.jpg"
S --strip 2.9:4.4:0.0833      --cols 6 --tile 420 --out "$O/b02-eye.jpg"
S --strip 4.7:6.2:0.0833      --cols 6 --tile 420 --out "$O/b03-breath.jpg"
S --strip 7.0:8.5:0.0833      --cols 6 --tile 420 --out "$O/b04-walk.jpg"
S --strip 11.2:13.4:0.125     --cols 6 --tile 420 --out "$O/b05-drawing.jpg"
S --strip 15.4:17.2:0.1       --cols 6 --tile 420 --out "$O/b06-wide.jpg"
S --strip 18.8:20.3:0.0833    --cols 6 --tile 420 --out "$O/b07-wheels.jpg"
S --strip 21.4:23.5:0.125     --cols 6 --tile 420 --out "$O/b08a-eyes.jpg"
S --strip 23.6:25.9:0.125     --cols 6 --tile 420 --out "$O/b08b-eyes.jpg"
S --strip 26.0:29.2:0.2       --cols 6 --tile 420 --out "$O/b09-sketch.jpg"
S --strip 29.4:31.9:0.125     --cols 6 --tile 420 --out "$O/b10-fall.jpg"
S --strip 32.0:33.8:0.0833    --cols 6 --tile 420 --out "$O/b11-brake.jpg"
S --strip 34.2:37.8:0.2       --cols 6 --tile 420 --out "$O/b12-face.jpg"
S --strip 38.2:41.3:0.1667    --cols 6 --tile 420 --out "$O/b13-kneel.jpg"
S --strip 41.6:47.0:0.3       --cols 6 --tile 420 --out "$O/b14a-touch.jpg"
S --strip 43.6:45.1:0.0833    --cols 6 --tile 420 --out "$O/b14b-contact.jpg"
S --strip 47.2:49.4:0.125     --cols 6 --tile 420 --out "$O/b15-scarf.jpg"
S --strip 49.4:50.6:0.0833    --cols 5 --tile 500 --out "$O/b16-weteye.jpg"
S --strip 50.7:54.8:0.2       --cols 6 --tile 420 --out "$O/b17-gate.jpg"
S --strip 54.8:60:0.25        --cols 6 --tile 420 --out "$O/b18-final.jpg"
# C. the camera on ones: eight consecutive frames (1/60 s apart) of two moving shots
S --strip 19.5:19.634:0.016667 --cols 4 --tile 640 --out "$O/c1-track-60fps.jpg"
S --strip 51.2:51.334:0.016667 --cols 4 --tile 640 --out "$O/c2-rack-60fps.jpg"
# D. full-resolution frames, to judge line and paint
S --frame 3.9  --out "$O/d1-frame-eye.jpg" --q 0.9
S --frame 16.2 --out "$O/d2-frame-wide.jpg" --q 0.9
S --frame 45.8 --out "$O/d3-frame-touch.jpg" --q 0.9
S --frame 57.5 --out "$O/d4-frame-final.jpg" --q 0.9
# E. sound, as measurements
S --wav "$O/film.wav"
python3 tools/sndcheck.py "$O/film.wav" --png "$O/e1-sound-spectrogram.png" --events > "$O/e2-sound-levels.txt" 2>&1
rm -f "$O/film.wav.tmp"
ls "$O" | wc -l
