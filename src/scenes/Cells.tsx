// The brand's square cell, as motion. CellGlyph assembles a bitmap cell by cell (the mark, a "?", an icon);
// QMARK is the shipped bitmap. Cells land in a seeded random order over `frames`.
import {useCurrentFrame, interpolate} from 'remotion';
import {c} from '../tokens';
import {rnd} from './stage';

export const QMARK = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'];
export const CellGlyph: React.FC<{rows: string[]; cell: number; color?: string; at?: number; frames?: number; seed?: number; gap?: number}> =
  ({rows, cell, color = c.accent, at = 0, frames = 14, seed = 1, gap = 0.08}) => {
  const f = useCurrentFrame();
  const cells: {x: number; y: number}[] = [];
  rows.forEach((r, y) => [...r].forEach((ch, x) => ch === '#' && cells.push({x, y})));
  return (
    <div style={{position: 'relative', width: rows[0].length * cell, height: rows.length * cell}}>
      {cells.map((p, i) => {
        const t0 = at + rnd(seed * 97 + i) * frames * 0.7;
        const s = interpolate(f, [t0, t0 + 5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return <div key={i} style={{position: 'absolute', left: p.x * cell + cell * gap / 2, top: p.y * cell + cell * gap / 2,
          width: cell * (1 - gap), height: cell * (1 - gap), background: color, opacity: s, transform: `scale(${0.4 + 0.6 * s})`}} />;
      })}
    </div>
  );
};
