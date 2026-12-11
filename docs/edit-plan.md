# The edit plan

Every reel gets an edit plan before anything is built: one row per line of the take, saying what is happening in that
moment and how it is shown. The speaker approves the table (a minute's read), then the edit is built from it. Plans
live in `plans/<reel>.md`. Worked example: `plans/demo.md`.

Why: building straight from the transcript loses what each moment is. A real first cut once dropped both prompt cards:
the speaker says "here's a prompt" and points up, and nothing appeared. The plan makes that call for each line, on
purpose.

## The table

| # | cut s | line (verbatim, trimmed) | what's happening | treatment | visual | check |
|---|---|---|---|---|---|---|

- `cut s`: where the line starts in the cut take, read from its word timings.
- `what's happening`: one of hook, claim, list, step, prompt/point, proof, punch line, transition, CTA.
- `treatment`: one of the five below.
- `check`: where every on-screen word or number comes from. "Their words" for a faithful condensing of what they said.
  A fact or number names its source here; a row without a source shows no number.

## The five treatments

| treatment | use it for | limits |
|---|---|---|
| **face** | the hook's first second, opinions, "I" stories, the CTA: moments where the speaker is the point | never more than about 4s of plain face: add a punch |
| **punch** | the emphasis line inside a face stretch (a jump zoom to 1.18) | not during a `behind` layer (the graphic is pinned to the wall) |
| **over** | they point or say "here's…" (a prompt card, a pill, one number) while still talking to camera | one item at a time; it floats where they point |
| **behind** | the reel's spine: a series title, the steps of a framework revealing one by one, a key word drawn on the wall | needs headroom above the head; 2 to 4 per reel; the signature move, so don't spend it on filler |
| **full** | lists of 3 or more, graphs, comparisons, screen demos, B-roll, the punch line as type | 2 to 6s each, captions stay on; change the ground (paper, ink, brand) from the scene before |

## Pacing

- The picture changes about every 3 seconds.
- A visual never appears before they say the thing.
- The same structure repeats: steps shown `full` near the top come back `behind` as each one starts.
- Captions stay on everywhere except a full-screen type scene that already shows the words.
- At most one AI-generated B-roll beat per reel, always tagged on screen as AI-generated.

## Script markers

Mark the visual moments while writing the script, so the speaker films knowing where to point:
`[point up]` where a card will appear over them, `[wall]` for something drawn behind them, `[full]` for a full-screen
beat. At most one `[full]` B-roll beat per reel.

## Every overlay shows something real

- A real screenshot, the real setting, the real product. A mock is labelled as one, or is obviously a mock.
- Logos as commentary are fine, small and brief, with nothing implying the vendor endorses you.
- Mask dates and personal details on screenshots, and start a scroll below a dated title.
- Nothing of a client's on screen, ever: no names, documents or branding.
