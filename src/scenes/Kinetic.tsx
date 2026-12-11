import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Board, Label, Tone, head, toneFg, toneAccent, useStage, useU, vertical} from './stage';

// Full-screen type: words rise in one at a time at cueAt[i] (frames from scene start, default a quick stagger).
// Words in `accent` take the tone's accent colour (blue on paper, amber on blue). For a title, thesis or punch line.
export const Kinetic: React.FC<{label?: string; words: string[]; cueAt?: number[]; accent?: string[]; tone?: Tone}> =
  ({label, words, cueAt, accent = [], tone = 'brand'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const u = useU();
  const fs = (vertical(st) ? 96 : 92) * u;
  const ks = spring({frame: f, fps, config: {damping: 14}});
  const clean = (w: string) => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  return (
    <Board tone={tone}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: `0 ${70 * u}px`}}>
        {label && <Label tone={tone} size={28 * u} style={{opacity: ks, marginBottom: 26 * u}}>{label}</Label>}
        <div style={{display: 'flex', flexWrap: 'wrap', columnGap: 0.24 * fs}}>
          {words.map((w, i) => {
            const at = cueAt?.[i] ?? 3 + i * 3;
            const s = spring({frame: f - at, fps, config: {damping: 13, mass: 0.5}});
            return (
              <span key={i} style={{...head(fs), color: accent.map(clean).includes(clean(w)) ? toneAccent(tone) : toneFg(tone), display: 'inline-block',
                opacity: f >= at ? s : 0, transform: `translateY(${(1 - s) * 0.35 * fs}px)`}}>{w}</span>
            );
          })}
        </div>
      </div>
    </Board>
  );
};
