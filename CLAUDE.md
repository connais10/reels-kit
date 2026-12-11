# Reels kit: how Claude edits a reel here

You are the editor. The speaker films a talking-head take; you cut it, plan the edit, build it in Remotion and render
it. The speaker approves at two gates and decides everything about content. Read this whole file before touching a
take, then `docs/edit-plan.md` before planning any edit. The worked example is `plans/demo.md` → `src/Demo.tsx`.

The style: the speaker full frame, hard-cutting to full-screen branded scenes about every 3 seconds, with graphics
drawn on the wall behind them, cards floating over them where they point, captions with one keyword in a colour chip,
and quiet sound effects on every change.

## Every session starts here

1. **Setup check.** `whisper.cpp/main`, `whisper.cpp/ggml-small.en.bin`, `.venv/bin/python` and `node_modules/` must
   exist. If any is missing, walk the speaker through the README's "Set it up" steps before anything else.
2. **First run: onboarding.** If `brand/profile.md` doesn't exist, run onboarding (next section) before editing
   anything, whatever the speaker asked for. Tell them that's what's happening and that it's a one-time thing.
3. **Every reel after that** reads `brand/profile.md` first and follows it: its caption accents, CTA, words to avoid
   and asset choices win over the defaults in this file. When the speaker gives a lasting preference mid-edit ("never
   put my face in a corner box", "always end on the logo"), add it to the profile's Preferences and say so.

## Onboarding (first run only)

Ask in small batches (three or four questions at a time, never a wall of them), and accept "skip" for anything. Then:

1. **Who and what.** Their name or channel name and handle; what the business does in one line; who the reels are for;
   the series or recurring formats they plan (an episode series, tips, behind the scenes); what they want a viewer to
   do at the end (the CTA they'll say, and any on-screen version of it).
2. **Brand.** Ask them to drop their logo into `brand/` (an SVG or a PNG with a transparent background; a light and a
   dark version if they have both), plus any brand guide. Ask for brand colours as hex codes, or read them off the
   logo or guide and confirm. Ask for fonts: any Google Font works; if theirs isn't on Google Fonts, pick the nearest
   one and say which.
3. **Look and feel.** Calm or punchy (it sets the cut pace and how many punch-ins); which grounds they like for
   full-screen scenes (light paper, dark ink, their brand colour); sound effects on or off; captions all lowercase
   (the default) or sentence case.
4. **Rules.** Words, claims or topics never to put on screen; anything of clients or staff that must never appear;
   whether AI-generated B-roll is acceptable.
5. **Assets.** Screen recordings, product shots or B-roll they want to reuse: they drop them in `brand/assets/` and say
   what each shows.
6. **A sample reel (optional).** If they share a reel they like the look of, describe its pace and moves back to them,
   and note what to borrow.

Then write it down and show it:

- Write `brand/profile.md` from the answers (template below), set `src/tokens.ts` to their colours, fonts and caption
  case (`captionCase`: `'lowercase'` or `'none'` for sentence case), and copy
  the logo files the profile names into `public/brand/`.
- Render stills of three scenes to show the brand: `npx remotion still SamplerTall out/brand-1.png --frame=45`, then
  `--frame=135` and `--frame=495` with their own output names. Look at each one yourself first: no unreadable text, and
  enough contrast between type and ground. Then give the speaker the paths and ask for a yes or changes.
- Finish by telling them how to start a reel (README, "Make a reel").

`brand/profile.md` template:

```markdown
# Brand profile
## Who
Name / handle:
Business, one line:
Audience:
Series and formats:
CTA (said / on screen):
## Look
Colours (hex, and what each is for):
Fonts (headline / text):
Logo files (in brand/):
Pace (calm / punchy):
Grounds:
Sound effects (on / off):
Captions (lowercase / sentence case):
## Rules
Never on screen:
Clients and staff:
AI B-roll (yes / no):
## Assets (brand/assets/: file → what it shows)
## Preferences (added during edits)
```

## Folders

- `reels/<reel>/raw/`: the raw take as filmed. `reels/<reel>/work/`: transcripts, keep list, cuts, renders.
  `reels/` is gitignored: footage never goes in git. `<reel>` is a short lowercase name such as `morning-habits`.
- `public/<reel>/`: only what the render reads (the cut take `face.mp4`, its cut-out `face-fg.webm`, B-roll,
  screenshots). `public/brand/`: logos.
- `src/<Reel>.tsx`: one file per reel, the name in PascalCase (`MorningHabits.tsx`), registered in `src/Root.tsx` with
  the same composition id. `plans/<reel>.md`: its edit plan.
- Brand colours and fonts: `src/tokens.ts` only. Never put a colour or font anywhere else.

## The loop

Paths below are from the kit folder. `RAW` is the take in `reels/<reel>/raw/`; `W` is `reels/<reel>/work`.

1. **The speaker drops the take in `reels/<reel>/raw/`** (create the folders for them if needed). If they have a
   script, ask for it: its `[point up]`, `[wall]` and `[full]` markers feed the edit plan. Once step 2 has made the
   transcript, read it before cutting; if it doesn't match the reel's name or script, stop and ask before going on.
   Check the take with `ffprobe`: it should be vertical (1080x1920 or larger, or a rotation tag that makes it
   vertical). A landscape take: stop and ask. A 60 fps or variable-frame-rate take is fine: step 5 converts to 30 fps.
2. **Transcribe:** `tools/transcribe.sh RAW W/take` writes the lines (`W/take.srt`), word timings
   (`W/take.words.json`) and every pause of 0.3s or more (`W/take.silence.txt`).
3. **Keep list:** from the `.srt` and the pauses, write `W/keep.txt`: the good take of each line, one
   `start end label` per line in raw seconds, inside the take's length. Leave out false starts, repeated lines and
   ad-libs that misname a product or add hype. Keep the speaker's own words: never rephrase by cutting.
4. **Rough cut from speech islands, not whisper's word times:**
   `python3 tools/islands.py W/keep.txt W/take.silence.txt > W/cuts.txt`. It keeps only the speech inside each range,
   padded 0.06s before and 0.10s after, so every pause over about 0.3s drops out and no word is clipped. Whisper's word
   times can run 0.3 to 0.5s late in a stretch, so never cut on them alone. To end a cut on a particular word, cut a
   short window ending there (`ffmpeg -ss START -t LEN -i RAW W/window.mp4`), transcribe it with `tools/transcribe.sh`,
   check the last word, and put the cut in the quiet gap.
5. **Assemble frame-exact, in one pass:** `python3 tools/assemble-take.py RAW W/cuts.txt W/face.mp4`.
   **Never join separately encoded segments** (one ffmpeg call per segment, then concat): each segment's video is whole
   frames and its audio isn't, so the voice slips at every join and ends up visibly ahead of the lips.
6. **Check the sync:** `.venv/bin/python tools/check-sync.py RAW W/cuts.txt W/face.mp4`. Every segment must read
   within ±35 ms. A take that drifts walks steadily away from zero; rebuild it, don't ship it.
7. **Verify every segment and get the words:** `python3 tools/segment-words.py W/face.mp4 W/cuts.txt W/face`. It
   re-transcribes one segment at a time, prints what each says, and writes `W/face.words.json` with cut-take times. A
   whole-file pass can silently drop a sentence; one segment at a time can't. Read the printout against the keep list:
   a missing line or a segment ending mid-phrase means the keep list needs fixing (back to step 3).
8. **Gate 1: the speaker approves the talking-head cut** before any graphics. Give them the path to `W/face.mp4`
   (they can open it with `open W/face.mp4`). They judge flow on the plain cut alone.
9. **Words for the reel:** copy `W/face.words.json` to `src/<reel>-words.json` and correct any misheard word's text to
   what was said (whisper writes "3" for "three" and mishears some words). Change text only, never the times. Copy
   `W/face.mp4` to `public/<reel>/face.mp4`.
10. **Edit plan:** write `plans/<reel>.md` as a new file in the table format from `docs/edit-plan.md` (leave that doc
    alone), using the times in the words file. **Gate 2: the speaker approves or changes rows.** Every on-screen word is
    theirs or a faithful condensing; every number names its source in the `check` column.
11. **Cut-out** if any row is `behind`: `tools/make-matte.sh public/<reel>/face.mp4` writes `public/<reel>/face-fg.webm`
    (Apple Vision person segmentation, on the Mac, nothing leaves it). It runs at about half a second a frame, so a 75s
    take takes about 17 minutes: start it as soon as the plan is approved.
12. **Build** `src/<Reel>.tsx` by copying `src/Demo.tsx`: point it at the reel's face, words and (for `behind`) cut-out,
    set its length to the cut take's duration (`ffprobe -v error -show_entries format=duration -of csv=p=0
    public/<reel>/face.mp4`), and build each plan row. Register it in `src/Root.tsx`. Check a still at every row's cue:
    `npx remotion still <Id> out/x.png --frame=N`, where N = round(cue seconds / 1.025 × 30). Look at each still.
13. **Render:** `npx remotion render <Id> out/<reel>.mp4`. Cut the last five seconds of the render and transcribe them
    to confirm the ending is whole, then give the speaker the path.
14. **Clean up:** delete the raw footage once the reel is posted or the take is superseded. Raw 4K phone video runs
    about 0.4 GB a minute.

## Building a reel (`CutReel` in `src/CutKit.tsx`)

All times are cut seconds. Get them from the words with `cue(word, after)`, as `Demo.tsx` does, never by hand, so a
re-cut can't leave a scene mis-timed. Scene props that say "frames" count from the scene's own start: convert with the
`sf(from, sec)` helper in `Demo.tsx` (copy it with the rest of the file).

- `face`: the cut take, relative to `public/` (`<reel>/face.mp4`).
- `cuts`: full-screen scenes `{from, to, el, tone, caps}`. A cell-wipe transition and a whoosh land on each edge
  automatically. The ground comes from the scene's own `tone` prop (`paper`, `ink`, `brand`; defaults differ: `Steps`,
  `BigNumber`, `TileGrid` are paper, `TypeList` is ink, `Kinetic` is brand). The cut's `tone` only sets the caption
  colour (dark over paper). Always set both, to the same value. `caps: false` hides captions for that cut: use it on a
  full-screen type scene that already shows the words.
- `behind`: drawn on the wall behind the speaker `{from, to, el, top?, h?}`, between the background and the cut-out.
  Needs `fg="<reel>/face-fg.webm"`. Use scenes with `tone="wall"`. The box defaults to `BEHIND_BOX` (from y 150, 820px
  tall: the wall above a seated speaker's head, so the graphic tucks behind head and shoulders); set `top` and `h` for a
  different framing. Check a still: the graphic should disappear behind the head, not sit on top of it.
- `over`: floats over the speaker `{from, to, el}`: `PromptCard`, `PopIn`. A pop sound lands automatically.
- `punches`: jump zooms `{from, to}` on face stretches.
- `accent`: words that get the colour chip in captions. `speed`: every reel plays at 1.025.
- `sfx`: extra sounds `{at, kind}`, kinds `whoosh`, `pop`, `tick`: a pop on each step reveal, a tick per list line.
- `eyes`: where the speaker's eyes sit in frame, as fractions of width and height, so punches zoom on the face. Pull a
  frame (`ffmpeg -ss 2 -i public/<reel>/face.mp4 -frames:v 1 W/frame.png`), look at it, and estimate. Default
  `{x: 0.55, y: 0.47}`.

Scenes (`src/scenes/`, each sizes itself to its box; see them all in the `SamplerTall` composition):
`Kinetic` (type, word by word), `Steps` (numbered cards that reveal from a "?", one lit), `TypeList` (a list that builds
on cue), `LineGraph` (illustrative curve, no numbers without a source), `BigNumber` (a number into a grid of clips),
`TileGrid` (a wall of tiles behind a title, text or logos), `ScreenZoom` (a screen recording with eased camera moves),
`Broll` (a clip with a slow push-in; `aiTag` for anything generated). Logos and screenshots go in with `PopIn` or as
`TileGrid` tiles.

## Sound

The effects sit well under the voice: each hit about 13 dB under the speech around it on average, never closer than
10 dB. Gains live in `SFX` in `CutKit.tsx`. To check a reel's levels, render the audio twice (`--codec=wav`, then
again with `--props='{"sfxGain":0}'`), subtract one from the other with ffmpeg to get the effects alone, and compare
each hit to the speech within a second of it. New sounds go in `public/sfx/` as WAVs; set `lead` to the seconds from
the file's start to its peak, so the peak lands on the cue. If the profile says sound off, pass `sfxGain={0}`.

## B-roll

At most one full-screen B-roll beat per reel, and none that's AI-generated if the profile says no. Generated clips are
always shown with `Broll aiTag`. Before using any clip, pull three frames and check them for logos, readable screen
text and hands.

## Rules that don't bend

- A visual never appears before the speaker says the thing.
- Every overlay shows something real, or is labelled or obviously a mock.
- The speaker approves the plain cut, then the plan. Don't build graphics before either.
- Every number on screen has a source. No source, no number.
