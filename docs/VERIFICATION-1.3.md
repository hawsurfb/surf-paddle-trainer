# Version 1.3, preview 3: checks, 2026-12-27

`python3 tools/check.py`, automated Chromium with a software 3D renderer: 64 of 64 passed.

- Layout for iPhone 16, 17 and up, Galaxy S25/S26 sizes (upright, sideways, with browser bars), tablet and desktop, in 9 states each: nothing overlaps, nothing off screen.
- Chrome on Windows with a real graphics card: loads and plays, no console errors.
- Cards: shown for the reach and the hold, hidden during the pull, all parts at slow speeds.
- Camera and speed taps loop round. Seven mistakes. Five boards with one fin each. Three surfers.
- Wave shows while paused. Pause, coach notes, Escape, reduced motion, no-3D message.
- Drawing cost with this renderer is about 25 to 35 percent higher than preview 1. The page lowers its sharpness by itself if a device falls behind.

**Not tested:** a real phone, a screen reader, sound by ear.

# Preview 1 checks, 2026-12-27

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
