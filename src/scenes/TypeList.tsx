import {spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Board, Label, Tone, head, toneFg, useStage, useU, vertical} from './stage';
import {c} from '../tokens';

// A list that builds line by line, each line at cueAt[i] (frames from scene start), cued to the word that says it.
// Each line gets a square brand cell as its bullet; the newest line is full colour, earlier ones settle back.
export const TypeList: React.FC<{label?: string; title?: string; lines: string[]; cueAt: number[]; tone?: Tone}> =
  ({label, title, lines, cueAt, tone = 'ink'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const u = useU();
  const vert = vertical(st);
  const fs = (vert ? 46 : 44) * u;
  const ts = spring({frame: f, fps, config: {damping: 15}});
  const latest = cueAt.filter((a) => f >= a).length - 1;
  return (
    <Board tone={tone}>
      <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: `0 ${(vert ? 70 : 90) * u}px`}}>
        {label && <Label tone={tone} size={24 * u} style={{opacity: ts, marginBottom: 18 * u}}>{label}</Label>}
        {title && <div style={{...head(fs * 1.5), color: toneFg(tone), opacity: ts, transform: `translateY(${(1 - ts) * 24}px)`, marginBottom: 34 * u}}>{title}</div>}
        {lines.map((l, i) => {
          const s = spring({frame: f - (cueAt[i] ?? 0), fps, config: {damping: 14, mass: 0.6}});
          return (
            <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26 * u, margin: `${12 * u}px 0`, opacity: f >= (cueAt[i] ?? 0) ? (i === latest ? 1 : 0.55) * s + 0 : 0,
              transform: `translateX(${(1 - s) * 50}px)`}}>
              <div style={{width: 20 * u, height: 20 * u, background: i === latest ? (tone === 'brand' ? c.highlight : c.accent) : (tone === 'paper' ? c.accentSoft : c.accent2), flexShrink: 0}} />
              <div style={{...head(fs), color: toneFg(tone)}}>{l}</div>
            </div>
          );
        })}
      </div>
    </Board>
  );
};
