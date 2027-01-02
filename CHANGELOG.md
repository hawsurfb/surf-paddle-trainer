# Surf Paddle Trainer: changes

## 2.1 (live, 2027-01-02)
Released on the owner's word. Everything built as 1.3, previews 1 to 41, listed below. Replaces 1.1 on the live site.
- Version 1.1 is kept as it was: branch `v1.1-live`, and the file `surf-paddle-trainer.html`.

## 1.3, preview 41 (not released)
The motion approved in the private paddling space, for all three surfers.
- Where the surfer lies: toes 5 inches from the tail on the easy paddles, 4 on Follow. An inch closer on the 10'0", an inch and a half on the 9'6".
- Body moves around a low, long middle. It sinks on the pull and rises as the arms come around, tallest before the whip.
- Toes rest on the board. One foot at a time floats up a little and comes back. Knees only touch lightly.
- One arm at a time: shoulders stay steady and turn slowly. The shoulder blades do the work.
- The board rides slightly nose up, from a still-water balance of weight and float.
- Legs up, too far back: the toes now hang off the tail and the nose is clearly up. The scoot is shorter.
- Arm paths are unchanged.

## 1.3, preview 40 (not released)
- New fin on every board: the outline traced from the owner's fin picture, with his artwork. The app uses a smaller copy, 1000 x 1086, lossless. The original is not in this repository.
- Legs: surface sculpted and baked in Blender for all three surfers, with natural color changes, paler soles and a broken-up wet shine. Body shape unchanged.
- Sound: paddle sounds quieter and softer. Quiet open water underneath, from two CC0 recordings (credits in `src/sound-data.js`). Silent on pause and in no water.

## 1.3, preview 39 (not released)
- Each of the seven mistakes plays one cycle in no water, one in the cutaway, then stays in the ocean. Each water has its own set camera. Turning the view yourself keeps your view.
- Every mistake starts at normal speed with the lines on. Leaving it brings back the speed, water, view and line setting from before.
- Head turned and Looking back show a center line. Legs up shows a level line under the board.
- New view from behind, used for the two center line lessons.
- One Technique sign, a T over a wave. It and the mistake's name light up in the board's gold on a dark fill.
- Settings moved from the top corner to the foot of the right side.
- Play and speed are drawn in outline like the other buttons.

## 1.3, preview 38 (not released)
The audit's fixes.
- Water no longer covers the top of the board. The full outline shows, with a thin wash at the rail.
- One tap on the scene pauses, another plays. Double tap still restores the view.
- Legs up, Weak paddle and Chin down open from the side. The other four open from the top. One slow glide, and the words wait for the camera.
- Words sit in open water, clear of the surfer, the board, the hand lines and the buttons.
- Red is only for mistakes. Hand lines are teal and gold with a thin dark edge, drawn over the water.
- The technique button shows the picture of what is on now. The warning sign is only for a mistake.
- Opens closer. Rest comes closer too. Sideways, the zoom stops before the water ends.
- Three short words on the first loop (Reach, Pull to the back, Glide), then none.
- The paddle button shows the paddle in use. Left tools have short names when open. Every menu marks the current choice the same way. Back row in the mistakes list.
- Boards show sizes only. Starts on the NSP board. A paddle style the student picks stays when the surfer changes.
- Legs up, once fixed, says Good form. Tap a mistake's name to read its message again.
- Coach notes bold only the key phrase. Gold slider. Darker settings gear. Shorter top messages.

## 1.3, preview 37 (not released)
- Small reef fish: manini, yellow tang and kihikihi, a dozen at most. They turn up by chance, never from the start and never the same way twice: one alone, a pair, or a small school, with quiet stretches between.
- They dart from the hands, pass under the board, and now and then one swims along. They stop when paused, and are gone with no water or a big wave.
- New file src/fish.js. Nothing else changed.

## 1.3, preview 35 (not released)
- Muscle view removed: button, Muscles list, drawing code, images and the muscle paragraph in About. Saved on the branch `muscle-view-saved`. See docs/LATER-MUSCLE-VIEW.md.
- The file went from 8.2 to 5.7 MB.

## 1.3, preview 34 (not released)
- All muscles are natural muscle-tissue red: deep red at rest, fresh red at work. The five groups stay as headings in the list, without colors.

## 1.3, preview 33 (not released)
- Muscles look like real muscle: fine strands that fan to where each muscle attaches, pale tendons, rounded shapes.
- Simple joints and bones where the tendons attach: shoulder blade ridge, collarbone, spine, elbow, wrist, hip and knee.
- Five color groups: pull, arms, shoulders, shoulder blades, holding steady. Color shows the group, brightness shows how hard it works. The names and the list use the same colors.
- The muscle view is only available with no water. Its button and its list are gone everywhere else, and it turns off when water comes back.
- The file grew from 6.2 to 8.2 MB.

## 1.3, preview 32 (not released)
- Muscle view: muscles come forward with a deeper red, stronger lines and a soft inner light. Skin and hair keep their color without the shine; clothes sit back a little.

## 1.3, preview 31 (not released)
- Muscle view is back to its original look: every muscle shows from the start in a resting red, brightens when it works and fades back to resting. Where the body was white it is now the surfer's own skin.
- Jay's shirt fades away in the muscle view. Shorts and Diajour's suit stay on, with the muscles over them; her suit turns plain dark there.
- Low back and back of neck stay a little brighter than resting, because they hold steady.

## 1.3, preview 30 (not released)
- New muscle: the serratus, on the ribs under the armpit. It lights up in the reach. 17 muscles in all.
- Shapes corrected: lats end at the back of the armpit, side shoulder is wider, stray specks on the shoulder blade and neck are gone.
- Low back and back of neck keep a soft, even glow, because they hold the chest and head up. All other muscles still fade fully off.
- On dark cloth a soft glow is turned down, so holding and pulling look different on every surfer.

## 1.3, preview 29 (not released)
- Muscle glow fades fully off when a muscle stops working, even while the next one lights up. Muscles that only hold steady no longer glow in the full view; tapping one in the list still shows it.
- The names on the left follow the same fade.

## 1.3, preview 28 (not released)
**Clothes and muscles**
- Clothes draped in Blender: soft folds in Jay's shirt that change with his arms, creased shorts on both men, light folds in Diajour's suit, clean stitched hems. Saved as images, so nothing is added to draw.
- Muscle view: surfers keep their own skin and clothes. Muscles doing the work glow bright red, muscles holding steady stay faint, and the glow shows through the clothes. The names on the left dim and brighten with them.
- The glow follows the same effort estimate as before, with the steady holders set lower so the movers stand out.

## 1.3, preview 27 (not released)
**Diajour's neck**
- Her head sits over her neck while paddling, and she looks ahead. The back of the neck is about an inch shorter, the same as the men's.
- Her ponytail lies on her back in every part of the stroke. Her body, face shape, suit and paddling are unchanged.

## 1.3, preview 26 (not released)
**Water, menus and speed**
- The water button goes round: ocean, cutaway, no water. The cutaway is a patch of clear water around the surfer, slower and smoother. The ocean is unchanged.
- The camera, the water and the muscle view ease in and out, so changes glide. From far overhead the camera comes in for the cutaway and goes back with the ocean.
- Two small box menus, each beside its own icon: surfboard sizes, and surfer with paddle style.
- Four speeds shown as arrows: half, normal, one and a half, double. Opens at one and a half.
- Waves always use the ocean. The view you had comes back afterward.

## 1.3, preview 25 (not released)
**The approved bodies for Jay and Tadeo**
- Backs are widest at the shoulder blades and taper evenly to the waist. The blades slide apart when the arms reach forward and pull together when they go back.
- The head sits over the neck and the face is level while paddling.
- Arms are a natural length with fuller wrists and forearms. Shoulders are a little narrower and rounder. Tadeo's chest is deeper.
- Tadeo: messy, damp surf hair with full sides, and a softer expression.
- Diajour and the paddling motion are unchanged.

## 1.3, preview 24 (not released)
**Jay and Tadeo rebuilt as athletic men**
- Both bodies now come from MakeHuman's public-domain male muscle shapes: traps, round shoulders, a broad back tapering to the waist, defined arms. Jay has a fuller seat. Each man has his own skeleton.
- Soft muscle relief on the skin, saved as one small image.
- The armpit follows the arm smoothly, with no fold of skin. Shorts lie across the seat. Jay's shirt tucks into the waistband.
- Necks are shorter and stretch less when the head tips back.
- Diajour's flower sits on top of her hair, so all five petals show. Her body, head and hair are unchanged.

## 1.3, preview 23 (not released)
**Heads and necks rebuilt on both men**
- The neck is no longer a straight tube. It leans forward, curves in under the skull, and slopes into the shoulders.
- While paddling, the neck curves up from its base instead of bending under the skull. Where they look is unchanged.
- The skull is full and round at the back and wider at the crown. Jay's outline is checked against measurements from his own photos.
- Hair is closer at the sides and back on both men.

## 1.3, preview 22 (not released)
**Rounder heads on both men**
- The skull is rounder on top and about half an inch shorter front to back. Faces, ears and jaws are unchanged.
- Jay: hairline, hair length and the fade around the ear set from his own side-view measurements. Blacker, tighter curls.
- Tadeo: a short layered haircut replaces the faceted cap.

## 1.3, preview 21 (not released)
**Necks and waistbands on both men**
- Necks shorter (Tadeo about 2 inches, Jay about 1.3) and fuller. Faces, hair and glasses are unchanged.
- A real waistband on both pairs of shorts: a flat band with a stitch line along each edge, small gathers below it, and a soft shadow where it meets the shirt or skin. It replaces the uneven cut edge.
- The two halves of the shorts no longer cross at the center seam.

## 1.3, preview 20 (not released)
**Jay shaped from his own measurements**
- Torso about 14 inches wide at the armpits, tapering to 11.4 at the waist. Rounder shoulder caps, a lower slope from neck to shoulder.
- Upper arm fullest below the shoulder and narrower above the elbow. The forearm flares past the elbow, then thins to the wrist.
- About 142 pounds by body volume. Tadeo about 139.

## 1.3, preview 19 (not released)
**Jay and Tadeo rebuilt from Diajour's proportions**
- Their skeletons were the reason the arms looked wrong: shoulders 16.4 inches between the joints and long forearms. Both are now blended toward hers: shoulders 14.6, forearms 9.8 instead of 10.8.
- Slim male build: Jay about 146 pounds, Tadeo about 139, by body volume. Jay has the wider back, stronger shoulders and straight sides. Tadeo keeps the curve at the hips.
- Shorts sit flush at the waist, and the legs are closer together.
- Heads and faces unchanged, height unchanged. Hands a little smaller. The paddles and Diajour are untouched.

## 1.3, preview 18 (not released)
**Jay and Tadeo, the whole outline**
- Shoulders, chest, ribs, waist, hips and thighs are now set level by level, so the body matches the slimmer arms. Less muscle beside the neck and down the sides of the back.
- Tadeo no longer has an hourglass shape: ribs 10.2 to 11.3 inches wide, hips 14.0 to 12.6.
- Jay's waist 13.0 to 11.9 inches wide, his shorts at the hips 15.0 to 13.5.
- Arms stay at the size approved in preview 17. Heads, hands, calves and feet are unchanged, and so is the paddle.

## 1.3, preview 17 (not released)
**Jay and Tadeo, body size**
- Arms, shoulders and upper back brought down from bodybuilder size. Upper arm at its thickest, around: Jay 20.7 to 14.2 inches, Tadeo 16.9 to 12.4. Forearm: Jay 14.2 to 11.3, Tadeo 12.7 to 10.2.
- Height, bones, hands, legs and faces are unchanged, so the paddle itself is the same.

## 1.3, preview 16 (not released)
**Diajour's arms**
- Her arms are shorter, so she was almost straight-armed over the rail and her forearm pressed in up to 1.4 inches. She now keeps a little more bend at those moments. The forearm only brushes, the hand stays by the rail, and the pull is as long as before.

## 1.3, preview 15 (not released)
- All water sounds play at 30% of their earlier loudness by default. One setting, applied last, so it covers every sound.

## 1.3, preview 14 (not released)
**Hands stay close to the rail for the whole pull**
- The inside of the hand now stays about half an inch off the rail from entry to finish, about 1.3 inches at most. Before, it swung out as far as 4 inches just past the shoulder. All three surfers, every board, every stroke and mode.
- The elbow opens to carry the forearm round the board, and the forearm may brush the rail, as it does for a real surfer. Checked by the owner in a separate test page first.
- A last pass finds any moment a hand still touches the board and moves only that moment out. No hand enters a board in any combination tested.
- The mistake that shows hands too far from the board still shows them about 11 inches out.

## 1.3, preview 13 (not released)
**Paddle rhythm**
- New rhythm for the 2-hand paddle: Follow. One hand leads, the other goes in half a second behind. It works in every mode. On the last dig for a wave both hands finish together, and the small-wave boost keeps its quarter-second gap.
- Pick Long or Follow in the same menu as the surfer and the board. Each surfer starts on a favorite: Diajour on Follow, Jay and Tadeo on Long.

**Fixed: hands too far from the rail**
- Preview 11 kept arms out of the board by pushing the whole hand outward, up to 7 inches, and the pull wobbled. Now the elbow opens to carry the forearm around the rail, and the hand stays close in one clean curve.
- Trade: a forearm can brush the rail, most on Diajour's single paddle.

## 1.3, preview 12 (not released)
**Small waves, the owner's rhythm**
- Paddle toward the wave to build a little speed: one stroke for the first wave, two for the next. Let the wave roll the board up while the arms come round. Reach over the top and wait. As the nose lands on the other side, pull all the way back (the boost), then let it run.
- Single paddle: one arm at a time to build speed, then both come round together. The left hand follows the right one in by about a quarter of a second.
- Waves are 9 seconds apart (were 3.7), so there is room for all of it.
- Four labels: Build speed. Roll up, reach over. Boost. Let it run.

## 1.3, preview 11 (not released)
**Hands and the board, all three surfers**
- Hands no longer go through the board. Riding the wave, palms and fingers rest flat on the deck (they were sunk 1.7 inches). While paddling, hands and forearms now pass outside the rail (they cut through it by up to 1.5 inches). Works for every board, width by width.
- Cause: hand positions were fixed numbers that did not know the board. Each arm now feels for the chosen board once per loop; the result is softened so the motion stays smooth.
- Thumbs lie beside the palm. They used to hang an inch below it and held the hand off the deck.

**Small waves rhythm**
- One stroke for every wave. Before, there were two strokes for three waves, so the second pull was late and the third wave had none.
- Pull up the face, finish as the crest passes under the chest, run down the back, reach in the trough.
- Single paddle: two full cycles a wave, with a right hand finishing on every crest.

## 1.3, preview 10 (not released)
- Opens at 1x, straight down, zoomed all the way out. Moves in close for mistakes and muscles.
- Small waves no longer flicker. Cause: the place of the nearest wave was blended between one wave and the next, which threw a wave across the screen for a frame every 3.7 seconds. Also: ripples and glints finer than a pixel now fade out, blinking foam specks removed, waves flatten toward the far edge.

## 1.3, preview 9 (not released)
- Jay: a full head of short textured hair. Lower hairline, sides covered around the ears, fuller at the upper corners so the head is rounder.
- Sound: the pull now has a real recording of water being pushed (AGFX, CC BY 3.0, credited in Coach). It starts with the splash and dies away. The hollow "drop in a bowl" splashes are gone.

## 1.3, preview 8 (not released)
- Sound: all generated noise removed (the pull noise that swelled like a breath, and the hiss under the board). Only real, public domain splash recordings are left: hand in, hand out, and the board meeting a small wave. Silence in between. Sources are listed in `src/sound-data.js`.

## 1.3, preview 7 (not released)
- Diajour: small gold hoops. Flower logo, 8 inches wide, on a pale panel below her shoulder blades (owner chose the panel so the black lettering shows). Tagline and background removed. Hair a little shorter so it does not cover the logo.
- Tadeo: gold Surf Lessons badge, 2 1/4 inches tall, on the outside seam of his right leg.
- Hidden on the sea floor: the round Experience emblem, face up in the sand. It turns to face the camera while out of sight and lights up as the board passes. First one about 24 m in, then every 72 m.
- Artwork is in `src/art-data.js`: supplied by the owner, backgrounds removed and sizes reduced, artwork not redrawn or recolored.

## 1.3, preview 6 (not released)
**Stroke**
- The 2-hand loop is now three strokes: one with the feet rising, one with the legs down on the board, and one long one with the shoulders right down, chin near the board, a long hold, then the arms whip around.
- "Legs down" now really touches the deck. Before, the feet hovered about 4 inches above it.

**Small waves** (new, under Technique)
- Waves about a foot high. First pull up the face, then wait for the top and pull, then let it run. The board slows going up and speeds up down the back. One-arm: right hand up the face, left hand down the back.

**Diajour**
- New face, eyes, lashes, brows and lips. Full long hair with a center part, no gaps round the ears. A plumeria.

**Water**
- No bubbles or swirls, seen or heard. Sound is only hands and arms in the water, and water on the board.

## 1.3, preview 5 (not released)
- Water fills the screen from the front, top and under-water cameras. Before, it ended in a dark patch, clearest at night.
- Night side view: the water fades into deep water instead of a hard black band.

## 1.3, preview 4 (not released)
Live site stays on 1.1 until the owner approves.

**Motion**
- The body is tall on the reach, then throws forward and down as the hands go in. Before, it rose at that moment. Elbows bend much more through the pull. All three surfers.

**Screen**
- Right side, always there: technique, 1 or 2 (shows the other way to paddle), play with speed, camera.
- Left tools fold into one button and fold away by themselves after about 6 seconds.
- Settings gear at the top right: hand lines on or off, night.
- Names: Diajour (DJ), Jay, Tadeo. Boards in a square, NSP below.
- Orange "!" button and pause button removed.
- Picking a mistake runs to the moment it shows, stops for about 3 seconds with the words up, then carries on.
- Coaching cards are off. The code is kept: `CARDS=false` in `src/app.js`. They can be seen working in preview 3 (commit d52110c).

**Sound**
- The airy swell that sounded like breathing is gone. Water is now built from small separate glugs, splashes and drips that follow the hands.

## 1.3, preview 3 (not released)
Live site stays on 1.1 until the owner approves.

**Surfers and boards**
- Three surfers to pick from: Instructor (SURF INSTRUCTOR across the shoulder blades, new hair), Coral suit (5 ft 7 in, about 120 lb by body volume, her own joints and proportions) and Red shorts (elbows and arms reshaped).
- Five boards: NSP 11'0" size plus the owner's 9'6", 10'0", 11'0" and 12'0". All single fin. The board changes shape, not speed.

**Motion**
- Shoulders drop low at the finish of the 2-hand pull, with a small bounce through it. Longer pull. Feet rise and settle with the chest. Neck no longer stretched.

**Water**
- Livelier chop, swirls and bubbles behind the hands (more push, more bubbles), drops off the fingers, water washing the rails, wet skin and board.

**Screen**
- Buttons in two columns, one per thumb. Camera and speed step through on each tap.
- Rhythm bar and push display removed. Coaching cards slide in for the reach and the hold, and leave during the pull. Slowed down, every part gets one. Paused, the card stays.
- View pulls back when a menu opens. Mistake count removed. Body labels show only when paused.
- Muscle color rises fast, fades slowly and never goes fully dark. No lines from names to muscles.
- Water sound is always on after the first touch. Breathing and counting removed.
- Shorter coach notes. Faint wordmark instead of a title.

## 1.3, preview 1 (Phase 03A)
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
