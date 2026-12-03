# Santi remodel: final state (1 Dec 2026)

**Done.** The app's poses are in `santi-originales/` (see `santi-originales-remodel/README.md` for the
current folder layout; `final/`, `sin-ajustar/` and `sin-usar/` mentioned below were reorganized on
3 Dec 2026). The prompts below are no longer needed; they stay only as a record.

| Group            | Poses                                                                                                            |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| Base and talking | idle, talk-0 (= idle), talk-1 (= talk-2), talk-2, talk-3, talk-o                                                 |
| Heads            | head-talk-closed, head-talk-0, head-talk-1, head-talk-2, head-talk-3, head-smile, head-wink, head-sad, head-love |
| Gestures         | wave, point, encourage, shh, oops, thinking, phone, reading, sleep                                               |
| Big moves        | fly-joy (was celebrate), hop (was excited), wings-open (was wave-large)                                          |

Dropped (no screen used them): goodbye, head-talk-o (the code uses head-talk-2), head-surprised,
selfie, celebrate-fx, excited-fx, thinking-fx, sleep-fx.

`santi-originales-remodel/` folders:

- `final/`: the 27 at 2048 × 2048, aligned.
- `sin-ajustar/`: the generated originals, renamed after the pose they became.
- `sin-usar/`: discarded versions and duplicates.

---

# Santi remodel: remaining Manus prompts (11 missing images + oops redo)

Each prompt is complete on its own. In a new account, paste **one** prompt and attach the images it
lists. Every attachment is in `santi-originales-remodel/final/` (already renamed, aligned and at
2048 × 2048) except the pigeon model.

## Status (1 Dec 2026)

**Done, 24 images, already in the app** (`santi-originales/` + `npm run santi`):

| Group            | Files                                                                                                                      |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Base and talking | idle, talk-0 (= idle), talk-1 (= talk-2, team decision), talk-2, talk-3 (ChatGPT), talk-o                                  |
| Heads            | head-talk-closed, head-talk-0, head-talk-1, head-talk-2, head-talk-3, head-smile (ChatGPT), head-wink, head-sad, head-love |
| Gestures         | wave, wave-large, goodbye, point, encourage, shh, oops, celebrate, excited                                                 |

**Still missing, 11 images:** each appears only once below. Until they arrive, the app keeps the old
Santi for these:

| Prompt       | Files                                                   |
| ------------ | ------------------------------------------------------- |
| 4            | head-talk-o, head-surprised                             |
| 5            | thinking, phone, oops (redo), reading, sleep            |
| 6 (optional) | celebrate-fx, excited-fx, thinking-fx, sleep-fx, selfie |

oops already has a new version (it has an eyebrow and was upscaled from a small render). Redo it only
if prompt 5 has room.

Manus ignored the numeric sizes for new poses, but kept them exactly when editing an attached image.
That's why these prompts attach real images as references.

---

## Prompt 4 of 6: missing heads (2 images, edits)

Attach: the pigeon model and `santi-head-talk-closed.png`.

```
I need transparent PNG illustrations of "Santi", a white pigeon mascot. Two images are attached:
the approved character model (ignore its black background and glow) and santi-head-talk-closed.png
(head only). These are EDITS of santi-head-talk-closed.png, not new drawings: keep everything
identical (size, position, head shape, feathers, lighting, canvas) and change ONLY the beak and the
eye as stated. No eyebrows, ever.

EXACT COLORS (use only these):
Feathers: highlight #F7F5F3, base #ECEAE8, soft shade #E0DDDC, deep shade #CFCCCB.
Beak: base #565657, dark #3D3C3D, highlight #7A7878. Cere: #F4E2DE, shade #D8C4C1.
Eye: #2D2122, pupil center #181313, shine #FFFFFF.
Open beak inside #B05D5C, tongue #DD8D8C.

OUTPUT RULES: every file exactly 2048x2048 px, true transparent background (no checkerboard, no
glow, no shadow). The head stays at x 431-1616, y 362-1580, exactly as in the attached file. Use
the exact file names below.

FILES:
1. santi-head-talk-o.png: beak open in a small round "o", as if saying "oh". Eye unchanged.
2. santi-head-surprised.png: eye extra wide and round (bigger than normal, same shine), beak open in
   a small round "o".
```

---

## Prompt 5 of 6: new full-body poses (5 images)

Attach: the pigeon model and `santi-idle.png`.

```
I need transparent PNG illustrations of "Santi", a white pigeon mascot. Two images are attached:
the approved character model (ignore its black background and glow) and santi-idle.png. Draw the
same bird as santi-idle.png in new poses. SIZE IS CRITICAL: head, eye, beak, body and feet must be
exactly as large as in santi-idle.png (compare side by side). Do not shrink the bird to fit a pose;
earlier results came out 20-40% too small.

CHARACTER: chubby, cute white pigeon, soft smooth 3D clay/vinyl-toy rendering, gentle gradients, no
outlines. Big round head; one large round dark eye with a small white shine at upper right; short
pointed dark-gray beak with a pale-pink rounded cere on top at the base; plump chest; wings with
rounded scalloped feathers; long tapered tail of 2-3 stacked pointed feathers; short pink legs, 3
toes forward and 1 back, dark claws. Three-quarter view facing left, light from the upper left.
NO EYEBROWS, EVER: emotion comes only from the eye shape, the beak, the head tilt and the body.
Wings act as hands: the long wingtip feathers can spread like fingers to hold things.

EXACT COLORS (use only these):
Feathers: highlight #F7F5F3, base #ECEAE8, soft shade #E0DDDC, deep shade #CFCCCB.
Beak: base #565657, dark #3D3C3D, highlight #7A7878. Cere: #F4E2DE, shade #D8C4C1.
Eye: #2D2122, pupil center #181313, shine #FFFFFF. Closed eye = curved line #2D2122.
Legs/feet: base #DD8D8C, light #E49C9A, shade #B05D5C, creases #7A4141. Claws #482726.
Open beak inside #B05D5C, tongue #DD8D8C.
Phone: body #151917, screen #2F83CF. Book: cover #1E6CB5, pages #F7F5F3.

OUTPUT RULES: every file exactly 2048x2048 px, true transparent background (no checkerboard, no
glow, no shadow, no ground). [box] = where the drawing sits, in px (x from left, y from top). A
standing bird fills its box, exactly like santi-idle.png. Use the exact file names below.

FILES:
1. santi-thinking.png [box x 190-1858, y 350-1850]: standing, one wingtip under the beak like a hand
   on the chin, head tilted, eye looking up to the side, beak closed and slightly crooked.
2. santi-phone.png [box x 190-1858, y 350-1850]: standing, holding a smartphone upright in front of
   the chest with the front wing, screen facing the viewer; eye open, beak open smiling.
3. santi-oops.png [box x 190-1858, y 350-1850]: standing, one wing touching the back of the head
   (sheepish), eye glancing to the side, small awkward smile, body leaning slightly. No eyebrows.
4. santi-reading.png [box x 190-1858, y 650-1850]: sitting on the ground, legs forward, holding an
   open book with both wings in front of the body; eye wide and curious, beak open smiling. Sitting,
   so shorter, but the bird is the same size as standing.
5. santi-sleep.png [box x 190-1858, y 650-1850]: same sitting position as reading, no book, wings
   resting, head drooping slightly, eye closed as a relaxed downward curve, beak closed.
```

---

## Prompt 6 of 6 (optional, lowest priority): effects and selfie (5 images)

The app doesn't currently show any of these; they exist so the set matches the old one. The
reused images are already renamed. Run it after prompt 5 (it needs its thinking and sleep). Attach: the pigeon model, `santi-celebrate.png`,
`santi-excited.png`, `santi-thinking.png`, `santi-sleep.png` and `santi-idle.png`.

```
I need transparent PNG illustrations of "Santi", a white pigeon mascot. Attached: the approved
character model (ignore its black background and glow) and finished santi files. Files 1-4 are
EDITS: copy the named attached file exactly (same canvas, size, position) and ADD only the effect
described; do not redraw or move the bird. No eyebrows, ever.

EXACT COLORS: effects #FCD13F, shade #EFBE26. "Z" letters #2F83CF. Phone body #151917, camera dot
#3D3C3D. Bird colors: copy the attached files.

OUTPUT RULES: every file exactly 2048x2048 px, true transparent background (no checkerboard, no
glow, no shadow). Effects stay inside x 100-1948, y 150-1900. Use the exact file names below.

FILES:
1. santi-celebrate-fx.png = santi-celebrate.png + 4-5 short rounded burst strokes and small
   sparkles around the raised wings and head.
2. santi-excited-fx.png = santi-excited.png + short burst strokes on both sides of the head.
3. santi-thinking-fx.png = santi-thinking.png + a rounded question mark floating at the upper
   right of the head.
4. santi-sleep-fx.png = santi-sleep.png + two small rounded "z" letters at the upper right of the
   head, the second one smaller and higher.
5. santi-selfie.png [box x 100-1948, y 350-1850]: NEW pose, the same bird exactly as large as in
   santi-idle.png: standing, front wing stretched up high to the upper left holding a phone (back
   of the phone toward the viewer, small camera dot), other wing out, big open smile, eye on phone.
```

---

**When the images are ready:** put them in `santi-originales/` with these names and run `npm run santi`
(with the team's approval: it regenerates the WebP files the app uses).
