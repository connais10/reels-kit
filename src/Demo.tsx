// The worked example: a 13-second demo reel built from its edit plan (plans/demo.md), one row per line of the take.
// The take is a placeholder (a synthetic voice over a test pattern) so the kit renders out of the box: copy this file
// for your first reel and point it at your own take, words and plan.
// Cues come from the take's word timings via cue(), never typed by hand, so a re-cut can't leave a scene mis-timed.
import {getInputProps} from 'remotion';
import {Cut, CutReel, Layer, Sfx, cutFrames} from './CutKit';
import {Word} from './components/Captions';
import {PromptCard} from './components/PromptCard';
import {Steps} from './scenes/Steps';
import {Kinetic} from './scenes/Kinetic';
import demoWords from './demo-words.json';

const words = demoWords as Word[];
// The reel's length in cut seconds: the cut take's duration (ffprobe -v error -show_entries format=duration -of csv=p=0 face.mp4).
export const DEMO_S = 13.16;
const SPEED = 1.025; // every reel plays 2.5% fast: tighter, and nobody hears it
const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9']/g, '');
// Cut second of the first word matching `w` at or after `after`. Throws so a typo can't silently mis-cue a scene.
const cue = (w: string, after = 0) => {
  const hit = words.find((x) => x.startMs / 1000 >= after && clean(x.text) === clean(w));
  if (!hit) throw new Error(`cue: "${w}" not found after ${after}s`);
  return hit.startMs / 1000;
};
// Frames into a scene that starts at `from` (cut seconds), at the reel's speed.
const sf = (from: number, sec: number) => Math.max(0, Math.round(((sec - from) / SPEED) * 30));

const HABITS = ['wake at one time', 'daylight first', 'plan the night before'];
const tFirst = cue('first'), tWeekends = cue('weekends'), tSecond = cue('second'), tThird = cue('third');
const tHere = cue('here'), tFollow = cue('follow');

// Full-screen beats (plan rows 2, 4, 5).
const CUTS: Cut[] = [
  {from: tFirst, to: tWeekends, tone: 'paper', el: <Steps labels={HABITS} lit={0} revealAt={[sf(tFirst, cue('wake', tFirst)) - 12, null, null]} />},
  {from: tSecond, to: tThird, tone: 'brand', caps: false, el: <Kinetic label="habit 2" words={['daylight', 'before', 'your', 'phone']} accent={['daylight']}
    cueAt={[cue('daylight', tSecond), cue('before', tSecond), cue('your', tSecond), cue('phone', tSecond)].map((s) => sf(tSecond, s))} />},
  {from: tThird, to: tHere, tone: 'paper', el: <Steps labels={HABITS} lit={2} enter={false} revealAt={[-30, -30, sf(tThird, cue('plan', tThird))]} />},
];
// Over the speaker where they point (row 6).
const OVER: Layer[] = [
  {from: tHere, to: tFollow, el: <PromptCard label="tonight's note" text="tomorrow: the one thing that matters, the first thing I'll do, what I'll skip." typeFrames={30} top={0.05} />},
];
// Sound: CutReel adds a whoosh on every wipe and a pop when the card lands. Add a pop on each step reveal.
const SFX: Sfx[] = [{at: cue('wake', tFirst) - 0.4, kind: 'pop'}, {at: cue('plan', tThird), kind: 'pop'}];
// Punch-ins on the face stretches (rows 1, 3, 7), so the face never sits still for long.
const PUNCHES = [{from: cue('better'), to: tFirst}, {from: tWeekends, to: tSecond}, {from: tFollow, to: DEMO_S}];
const ACCENT = ['habits', 'mornings', 'weekends', 'note', 'follow'];

export const DEMO_FRAMES = cutFrames(DEMO_S, SPEED);
export const Demo: React.FC = () => (
  <CutReel face="demo/face.mp4" words={words} cuts={CUTS} over={OVER} punches={PUNCHES} accent={ACCENT} speed={SPEED} sfx={SFX}
    sfxGain={Number(getInputProps().sfxGain ?? 1)} />
);
