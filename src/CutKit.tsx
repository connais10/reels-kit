// The "cutaway" reel: talking head cut against full-screen scenes,
// a scene change every ~3s, punch-in zooms on emphasis, captions with one keyword in a blue chip.
// Two layouts share the same scenes (src/scenes/) and the same cue list:
//   CutReel    - native 9:16. Face full frame; a cut replaces the frame, face drops to a corner box (pip) or out.
//   FramedReel - the reference's layout: a 16:9 stage up top, captions under it, a post card, blurred room behind.
// Times are cut seconds (before the speed-up), read off the take's whisper word timings.
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, spring, interpolate} from 'remotion';
import {Word} from './components/Captions';
import {Stage, Tone, rnd} from './scenes/stage';
import {c, sora, manrope, captionCase} from './tokens';

// pip: face stays on as a corner box (rare). caps: false hides captions (a Kinetic scene already shows the words).
// tone: the scene's ground, so captions over a paper scene turn ink.
export type Cut = {from: number; to: number; el: React.ReactNode; pip?: boolean; caps?: boolean; tone?: Tone};
// The three ways a moment can be shown, besides the face alone (see docs/edit-plan.md):
//   cuts   - full-screen scene; face hidden (audio carries on).
//   behind - graphic drawn on the wall *behind* the speaker: sits between the plate and the matte (fg, from tools/make-matte.sh).
//            Box: top/h in frame px (default: the wall above the head). Uses tone 'wall' scenes.
//   over   - graphic floating *over* the face (pills, prompt cards: ReelKit/components). Full-frame box.
export type Layer = {from: number; to: number; el: React.ReactNode; top?: number; h?: number};
export type CutProps = {face: string; fg?: string; behind?: Layer[]; over?: Layer[]; words: Word[]; cuts: Cut[]; punches?: {from: number; to: number}[]; accent?: string[];
  eyes?: {x: number; y: number}; speed?: number; sfx?: Sfx[]; sfxGain?: number};
export const cutFrames = (s: number, speed = 1.025) => Math.ceil((s / speed) * 30);

const useClock = (speed: number) => {
  const f = useCurrentFrame();
  const fr = (s: number) => Math.round((s / speed) * 30);
  const t = (f / 30) * speed; // cut seconds
  return {f, fr, t};
};
const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');

// Captions n words at a time; any word in `accent` gets a blue chip. Pops on each group change.
export const ChipCaptions: React.FC<{words: Word[]; accent: string[]; n?: number; size?: number; speed: number; maxW?: number; ink?: boolean}> =
  ({words, accent, n = 3, size = 84, speed, maxW = 1000, ink = false}) => {
  const {f} = useClock(speed);
  const {fps} = useVideoConfig();
  const ms = (f / fps) * 1000 * speed;
  let g: Word[] | undefined;
  for (let i = 0; i < words.length; i += n) {
    const grp = words.slice(i, i + n);
    if (ms >= grp[0].startMs && ms < grp[grp.length - 1].endMs + 150) g = grp;
  }
  if (!g) return null;
  const s = spring({frame: f - Math.round((g[0].startMs / 1000 / speed) * fps), fps, config: {damping: 14, mass: 0.5}});
  const acc = accent.map(norm);
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: `${size * 0.08}px ${size * 0.24}px`, maxWidth: maxW,
      transform: `scale(${0.88 + 0.12 * s})`}}>
      {g.map((w, i) => {
        const on = acc.includes(norm(w.text));
        return (
          <span key={i} style={{fontFamily: manrope, fontWeight: 800, fontSize: size, lineHeight: 1.12, color: on || !ink ? '#fff' : c.ink, textTransform: captionCase,
            background: on ? c.accent : undefined, padding: on ? `0 ${size * 0.16}px` : 0, borderRadius: size * 0.14,
            textShadow: on || ink ? 'none' : '0 4px 18px rgba(0,0,0,.6), 0 2px 4px rgba(0,0,0,.6)'}}>{w.text.trim()}</span>
        );
      })}
    </div>
  );
};

// ---- Sound design: earshot-made effects in public/sfx/, kept well under the voice.
// Auto: a whoosh on every cell wipe and a pop when an over card lands. Per reel (sfx prop): pops on step reveals,
// a tick per list line, in cut seconds. `lead` = seconds from file start to its peak, so the peak lands on the cue.
// Gains set by measurement on a real reel: an sfx-only stem (mix minus a sfxGain=0 render) sits 13 dB under the voice
// on average at each hit (50 ms RMS vs voiced speech within 1s), 10 dB at the loudest; stem peak -24 dBFS vs voice -6.
export type SfxKind = 'whoosh' | 'pop' | 'tick';
export type Sfx = {at: number; kind: SfxKind; gain?: number};
export const SFX: Record<SfxKind, {src: string; vol: number; lead: number}> = {
  whoosh: {src: 'sfx/whoosh.wav', vol: 0.035, lead: 0.24},
  pop: {src: 'sfx/pop.wav', vol: 0.03, lead: 0.03},
  tick: {src: 'sfx/tick.wav', vol: 0.07, lead: 0},
};
const SfxLayer: React.FC<{fx: Sfx[]; fr: (s: number) => number; gain: number}> = ({fx, fr, gain}) => (
  <>{fx.map((x, i) => {
    const d = SFX[x.kind];
    const at = fr(x.at) - Math.round(d.lead * 30);
    return at < 0 ? null : (
      <Sequence key={`s${i}`} from={at} durationInFrames={30} layout="none"><Audio src={staticFile(d.src)} volume={d.vol * (x.gain ?? 1) * gain} /></Sequence>
    );
  })}</>
);

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), hi);
const active = <T extends {from: number; to: number}>(xs: T[] | undefined, t: number) => xs?.find((x) => t >= x.from && t < x.to);

// ---- 9:16 native
export const SCENE_H = 1440;
export const CutReel: React.FC<CutProps & {wipe?: boolean}> = ({face, fg, behind = [], over = [], words, cuts, punches, accent = [], eyes = {x: 0.55, y: 0.47}, speed = 1.025, wipe = true, sfx = [], sfxGain = 1}) => {
  const {f, fr, t} = useClock(speed);
  const cut = active(cuts, t);
  const punch = !cut && active(punches, t);
  // Face layer: full frame or punched in; hidden under a scene, or a corner box if a cut asks for pip (rare: screen-share
  // style only). One video element the whole way, so audio and picture never re-seek between states.
  const pip = cut?.pip;
  const box = pip ? {left: 40, top: SCENE_H + 50, width: 290, height: 400, radius: 28} : {left: 0, top: 0, width: 1080, height: 1920, radius: 0};
  const z = punch ? 1.18 : 1;
  const vw = pip ? 1080 * 0.62 : 1080 * z, vh = pip ? 1920 * 0.62 : 1920 * z;
  const edges = wipe ? [...new Set(cuts.flatMap((x) => [fr(x.from), fr(x.to)]))] : [];
  if (behind.length && !fg) throw new Error('CutReel: behind layers need fg (run tools/make-matte.sh on the face video)');
  const behindOn = !cut && !!active(behind, t);
  const faceStyle: React.CSSProperties = {position: 'absolute', width: vw, height: vh,
    left: pip ? box.width / 2 - eyes.x * vw : eyes.x * 1080 - eyes.x * vw, top: pip ? box.height * 0.42 - eyes.y * vh : eyes.y * 1920 - eyes.y * vh};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Stage.Provider value={{w: 1080, h: SCENE_H, bleed: 1920 - SCENE_H}}>
        {cuts.map((s, i) => (
          <Sequence key={i} from={fr(s.from)} durationInFrames={fr(s.to) - fr(s.from)} layout="none">
            <AbsoluteFill style={{height: SCENE_H}}>{s.el}</AbsoluteFill>
          </Sequence>
        ))}
      </Stage.Provider>
      <div style={{position: 'absolute', left: box.left, top: box.top, width: box.width, height: box.height, borderRadius: box.radius, overflow: 'hidden',
        opacity: cut && !pip ? 0 : 1, boxShadow: pip ? '0 20px 50px rgba(0,0,0,.5)' : undefined, border: pip ? '4px solid rgba(255,255,255,.9)' : undefined}}>
        <OffthreadVideo src={staticFile(face)} playbackRate={speed} style={faceStyle} />
      </div>
      {behind.map((b, i) => (
        <Sequence key={`b${i}`} from={fr(b.from)} durationInFrames={fr(b.to) - fr(b.from)} layout="none">
          <Stage.Provider value={{w: 1080, h: b.h ?? BEHIND_BOX.h}}>
            <LayerIO frames={fr(b.to) - fr(b.from)}><div style={{position: 'absolute', left: 0, top: b.top ?? BEHIND_BOX.top, width: 1080, height: b.h ?? BEHIND_BOX.h}}>{b.el}</div></LayerIO>
          </Stage.Provider>
        </Sequence>
      ))}
      {behindOn && fg && <AbsoluteFill><OffthreadVideo src={staticFile(fg)} transparent playbackRate={speed} muted style={faceStyle} /></AbsoluteFill>}
      {over.map((o, i) => (
        <Sequence key={`o${i}`} from={fr(o.from)} durationInFrames={fr(o.to) - fr(o.from)} layout="none">
          <LayerIO frames={fr(o.to) - fr(o.from)} lift>{o.el}</LayerIO>
        </Sequence>
      ))}
      {cut?.caps !== false && (
        <AbsoluteFill style={cut ? {top: SCENE_H + 150, left: pip ? 330 : 0, width: pip ? 750 : 1080, alignItems: 'center'} : {top: 1920 * 0.68, alignItems: 'center'}}>
          <ChipCaptions words={words} accent={accent} speed={speed} size={cut ? 72 : 84} maxW={pip ? 680 : 980} ink={cut?.tone === 'paper'} />
        </AbsoluteFill>
      )}
      {edges.map((e) => <CellWipe key={e} at={e} f={f} />)}
      <SfxLayer fr={fr} gain={sfxGain} fx={[
        ...(wipe ? [...new Set(cuts.flatMap((x) => [x.from, x.to]))].map((at): Sfx => ({at, kind: 'whoosh'})) : []),
        ...over.map((o): Sfx => ({at: o.from, kind: 'pop'})),
        ...sfx]} />
    </AbsoluteFill>
  );
};

// Default wall box: from near the top down past the top of his head (~y 700-1000 in a seated 9:16 take), so the
// graphic tucks behind his head and shoulders. That overlap is what sells "drawn behind him".
export const BEHIND_BOX = {top: 150, h: 820};

// Fades a behind/over layer out over its last 8 frames (over layers also lift). Entry is the scene's own animation.
const LayerIO: React.FC<{frames: number; lift?: boolean; children: React.ReactNode}> = ({frames, lift, children}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [frames - 8, frames], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{opacity: o, transform: lift ? `translateY(${(1 - o) * -30}px)` : undefined}}>{children}</AbsoluteFill>;
};

// The brand transition: square cells (9 x 16, 120px) flick on in a seeded random order over ~5 frames, cover the
// hard cut at `at`, then clear in a different order. Brand blues only.
const CellWipe: React.FC<{at: number; f: number; k?: number}> = ({at, f, k = 5}) => {
  if (f < at - k || f > at + k) return null;
  const cols = 9, rows = 16, sz = 120, tones = [c.accent, c.accent, c.accent2, c.accentSoft];
  const cells = [];
  for (let i = 0; i < cols * rows; i++) {
    const on = at - Math.ceil(k * (0.15 + 0.85 * rnd(at * 7 + i)));
    const off = at + Math.ceil(k * (0.15 + 0.85 * rnd(at * 13 + i + 999)));
    if (f >= on && f < off) cells.push(<div key={i} style={{position: 'absolute', left: (i % cols) * sz, top: Math.floor(i / cols) * sz, width: sz, height: sz,
      background: tones[Math.floor(rnd(at + i * 3) * tones.length)]}} />);
  }
  return <AbsoluteFill>{cells}</AbsoluteFill>;
};

// ---- The reference layout: 16:9 stage, captions under it, post card, blurred room behind.
export const STAGE = {x: 20, y: 300, w: 1040, h: 585};
export const FramedReel: React.FC<CutProps & {name: string; handle?: string; post: string; avatar?: string}> =
  ({face, words, cuts, punches, accent = [], eyes = {x: 0.55, y: 0.47}, speed = 1.025, name, handle, post}) => {
  const {fr, t} = useClock(speed);
  const cut = active(cuts, t);
  const punch = !cut && active(punches, t);
  const pip = cut?.pip;
  const S = STAGE;
  // Face inside the stage: width-fit, centred on the eyes; as a pip it sits bottom-left of the stage.
  const box = pip ? {left: S.w - 24 - 250, top: S.h - 24 - 190, width: 250, height: 190} : {left: 0, top: 0, width: S.w, height: S.h};
  const z = punch ? 1.25 : 1;
  const vw = pip ? 1080 * 0.42 : S.w * 1.0 * z, vh = (vw * 1920) / 1080;
  return (
    <AbsoluteFill style={{background: '#05080A'}}>
      <OffthreadVideo src={staticFile(face)} playbackRate={speed} muted
        style={{position: 'absolute', width: 1080 * 1.3, height: 1920 * 1.3, left: -162, top: -288, filter: 'blur(48px) brightness(.45) saturate(.9)'}} />
      <div style={{position: 'absolute', left: S.x, top: S.y, width: S.w, height: S.h, borderRadius: 22, overflow: 'hidden', background: '#000',
        boxShadow: '0 30px 80px rgba(0,0,0,.6)'}}>
        <Stage.Provider value={{w: S.w, h: S.h}}>
          {cuts.map((s, i) => (
            <Sequence key={i} from={fr(s.from)} durationInFrames={fr(s.to) - fr(s.from)} layout="none"><AbsoluteFill>{s.el}</AbsoluteFill></Sequence>
          ))}
        </Stage.Provider>
        <div style={{position: 'absolute', left: box.left, top: box.top, width: box.width, height: box.height, overflow: 'hidden', borderRadius: pip ? 16 : 0,
          opacity: cut && !pip ? 0 : 1, border: pip ? '3px solid rgba(255,255,255,.9)' : undefined}}>
          <OffthreadVideo src={staticFile(face)} playbackRate={speed}
            style={{position: 'absolute', width: vw, height: vh, left: clamp(box.width / 2 - eyes.x * vw, box.width - vw, 0),
              top: clamp(box.height * 0.45 - eyes.y * vh, box.height - vh, 0)}} />
        </div>
      </div>
      {cut?.caps !== false && (
        <AbsoluteFill style={{top: S.y + S.h + 50, alignItems: 'center', height: 220}}>
          <ChipCaptions words={words} accent={accent} speed={speed} n={5} size={66} maxW={1000} />
        </AbsoluteFill>
      )}
      <div style={{position: 'absolute', left: 60, right: 60, top: S.y + S.h + 290, background: 'rgba(10,16,20,.88)', borderRadius: 22, padding: '28px 34px',
        border: '1px solid rgba(255,255,255,.08)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
          <div style={{width: 70, height: 70, borderRadius: 35, overflow: 'hidden', position: 'relative', background: c.ink2}}>
            <OffthreadVideo src={staticFile(face)} muted playbackRate={speed} style={{position: 'absolute', width: 240, height: 427, left: 35 - eyes.x * 240, top: 35 - eyes.y * 427}} />
          </div>
          <div>
            <div style={{fontFamily: sora, fontWeight: 700, fontSize: 32, color: '#fff'}}>{name}</div>
            {handle && <div style={{fontFamily: manrope, fontWeight: 600, fontSize: 26, color: c.muted}}>{handle}</div>}
          </div>
        </div>
        <div style={{fontFamily: manrope, fontWeight: 600, fontSize: 38, color: '#E9EEF2', marginTop: 18, lineHeight: 1.3}}>{post}</div>
      </div>
    </AbsoluteFill>
  );
};
