# Surf Paddle Trainer: changes

## 1.3 (Phase 03A preview, not released)
Built from 1.2. Live site stays on 1.1 until the owner approves.

**Interface**
- The simulation fills the screen. Permanent heading and bottom panel removed.
- Six view tools moved to a see-through, icon-only bar at the top that tucks away and comes back with a tap.
- Four equal controls at the lower right: technique menu, play/pause, 1 (single arm), 2 (two arms).
- Mistakes have an orange button at the lower left with all seven in one list.
- Feet height and board position show only for the Legs up lesson, with live values.
- Thin rhythm bar. Color is the modeled push of the hands, scaled to the hardest push in good form.
- Coaching card slides up from behind the bar, holds still, and tucks away.
- Every camera view is chosen directly and fits itself to the free space.

**Fixed**
- Wave was invisible when chosen while paused. The loop fade now runs only while playing.
- Opening sound settings turned sound on. Now only the switches do.
- Side view cut off the board on narrow phones.
- Coach notes covered controls. They now have a close button, Escape, focus return and reframing.
- No message when a browser cannot show 3D. There is one now.

**Labels and sound**
- Coaching labels have no lines and do not follow joints. Muscle labels keep fixed places with faint lines.
- Breathing about 15 dB quieter, softened, and placed where the surfer's head is.

**Branding**
- Owner's logo set into the board color under the gloss, deck and underside: 7 in wide, 3.9 in tall, 88% opacity, hibiscus on the stringer. `src/logo-data.js` is a scaled copy; the master is not in this repository.
- Shorts logo not started. It waits for the correct file.

## 1.2
- Head, neck and chest move with the stroke. Wrist bend limited, elbow and recovery path smoothed.

## 1.1
- First public release. Kept unchanged as `surf-paddle-trainer.html`.
