# Version 1.3 checks, 2026-12-27

Automated Chromium with a software 3D renderer. Run with `python3 tools/check.py` (needs Playwright).

| Check | Result |
|---|---|
| Layout at 11 sizes from 320x568 to 1440x900, 10 states each: no overlapping controls, nothing off screen, no sideways scroll, main controls at least 43 px | Pass |
| Play, pause, scrubbing, speeds, six camera views, drag, both strokes, seven mistakes, leg slider, scoot, rest | Pass |
| Wave visible when chosen while paused | Pass |
| Opening sound settings stays silent; three separate switches | Pass |
| Coach notes: close, Escape, focus return, controls usable, zoom kept | Pass |
| Reduced motion; message without 3D support | Pass |
| Coaching and muscle label movement over one stroke loop | 0 px, 0 swaps (1.2: up to 169 px, 22 swaps) |
| Loudness, breathing / count / water | -33.2 / -24.8 / -28.0 LUFS (1.2: -18.3 / -20.1 / -24.1) |
| Chrome on Windows with a real graphics card: loads, pause, Wave while paused, play, no console errors | Pass |
| Largest wrist bend | 16 to 17 degrees (1.1: 56) |

**Not tested:** a real iPhone or Android phone, a real screen reader, sound by ear, wave smoothness on a phone.
