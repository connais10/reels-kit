# Reels kit

Turns a talking-head take into a finished vertical reel: the pauses and false starts cut out with the lip sync checked,
then full-screen branded scenes, graphics drawn behind you, cards over you, captions and sound effects. Claude Code
does the editing; you film and approve. Everything runs on your Mac: no footage or audio is uploaded anywhere.

## Before you start

- A Mac on macOS 12 or newer (the cut-out that puts graphics behind you uses Apple's on-device person segmentation).
- Claude Code, signed in.
- Homebrew (https://brew.sh), for ffmpeg and Node.
- About 2 GB of free disk for the setup, plus room for footage: raw 4K phone video is about 0.4 GB a minute.

## Set it up

Open Terminal in this folder: in Finder, right-click the folder this README is in and choose **New Terminal at
Folder** (if it isn't there, look under **Services**; or open Terminal, type `cd ` with a space after it, drag the
folder into the window and press Return). Every command below runs in a Terminal opened this way. Type each one and
press Return.

1. **Install ffmpeg, Node and Python 3:** `brew install ffmpeg node python`. If Terminal says `brew: command not found`,
   Homebrew's own installer ended with two "Next steps" commands: run those (if that window is gone, the commands are
   on https://brew.sh), then open a new Terminal at this folder the same way as before and try again. If macOS asks to install
   the command-line developer tools at any point, say yes.
2. **Install the editing project:** `npm ci`. It takes a minute or two.
3. **Set up speech-to-text:** `node tools/setup-whisper.mjs`. It builds whisper.cpp and downloads its model (about
   470 MB). It takes a few minutes and prints `whisper ready` when done.
4. **Set up the sync checker:** `python3 -m venv .venv && .venv/bin/pip install numpy soundfile`
5. **Check it works:** `npx remotion studio`. A browser tab opens with the compositions down the left. Click **Demo**
   and press play: you'll see a placeholder take (a test pattern with a synthetic voice) cut against full-screen scenes,
   with captions, a note card and sound. **SamplerTall** shows every scene type. The studio runs until you close it:
   press Control-C in Terminal when you're done.

## Make it yours (first time only)

In Terminal, in this folder, type `claude` and press Return to start Claude Code, then say hi. The first time, Claude
runs a short onboarding before any editing: who you are and who the reels are for, your logo (you drop it into the
`brand/` folder), brand colours and fonts, the pace and feel you want, and anything that must never appear on screen.
It sets the kit to your brand, shows you sample frames to approve, and saves your answers in `brand/profile.md`, which
every edit follows. You can change your answers any time by telling Claude.

## Make a reel

1. Write the script. Mark where you'll point up (`[point up]`), where a graphic goes on the wall behind you (`[wall]`)
   and where a full-screen moment goes (`[full]`). Leave headroom above your head in the shot if you use `[wall]`.
2. Film it vertical. On an iPhone, 1080p or 4K at 30 fps is ideal (Settings, Camera, Record Video). Flubbed lines are
   fine: say the line again and keep going.
3. Get the video onto the Mac (AirDrop works), start Claude Code in this folder (`claude`), and say something like:
   "new reel called morning-habits, here's the take" and drag the video file into Terminal. Paste the script too, so
   Claude can see your markers. Claude files the take in `reels/morning-habits/raw/`.
4. Claude gives you the plain cut first. Open it with the command Claude gives you, watch it for flow and say what to
   change.
5. Claude then shows you the edit plan: one row per line, saying how each moment is shown. Approve it or change rows.
6. Claude builds and renders it, and gives you the file path.

How Claude does each step, and the rules it follows, are in `CLAUDE.md` and `docs/edit-plan.md`. The demo's own plan,
`plans/demo.md`, shows a finished plan next to the code it became (`src/Demo.tsx`).

## Sound effects

The whoosh, pop and tick in `public/sfx/` are yours to use. To make new ones, any short WAV works.

## When something goes wrong

| What you see | What to do |
|---|---|
| `brew: command not found` | Run the two "Next steps" commands Homebrew printed when it installed (or see https://brew.sh), then open a new Terminal at this folder. |
| `whisper.cpp is not set up`, or step 3 fails | Run step 3 again. If it fails again, start Claude Code in this folder and paste it the error. |
| `ffmpeg: command not found` | Run step 1 again, then open a new Terminal at this folder. |
| The voice runs ahead of your lips | The cut was joined from separate pieces. Ask Claude to rebuild it with `tools/assemble-take.py` and check it with `tools/check-sync.py`. |
| A line is missing from the captions | Whisper skipped it. Ask Claude to re-transcribe that segment on its own. |
| `behind layers need fg` | The cut-out hasn't been made yet: ask Claude to run `tools/make-matte.sh` on the take. |
| The cut-out takes ages | It runs at about half a second a frame on the Mac, so a 75-second take takes about 17 minutes. |

## Licence

The editing is built on Remotion (https://www.remotion.dev). It is free for individuals, for-profit companies with up
to 3 employees, and non-profits. A larger company needs a Remotion company licence (https://www.remotion.pro/license).
