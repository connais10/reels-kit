import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {Board, Label, Tone, head, toneFg, useStage, useU, vertical} from './stage';
import {CellGlyph, QMARK} from './Cells';
import {c} from '../tokens';

// Numbered step cards (the reference reel's "boxes with question marks", in the cell language). Each card shows a
// pixel "?" until revealAt[i] (frames from scene start), then its number and label. `lit` = the step being talked
// about. Reuse the same steps across a reel, revealing one more each time. null = still hidden; negative = already shown.
export const Steps: React.FC<{labels: string[]; revealAt?: (number | null)[]; lit?: number; title?: string; tone?: Tone; enter?: boolean}> =
  ({labels, revealAt = [], lit, title, tone = 'paper', enter = true}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const u = useU();
  const n = labels.length;
  const vert = vertical(st);
  const gap = 24 * u;
  const titleH = title ? 120 * u : 0;
  const pw = vert ? st.w - 120 : (st.w - 80 * u - gap * (n - 1)) / n;
  const ph = vert ? Math.min(300, (st.h * 0.72 - titleH - gap * (n - 1)) / n) : st.h - 110 * u - titleH;
  const x0 = vert ? 60 : 40 * u;
  const y0 = vert ? (st.h - (ph * n + gap * (n - 1)) - titleH) / 2 + titleH : 55 * u + titleH;
  const card = tone === 'paper' || tone === 'wall' ? c.white : tone === 'brand' ? 'rgba(255,255,255,.1)' : c.ink2;
  return (
    <Board tone={tone}>
      {title && <div style={{position: 'absolute', top: y0 - titleH, left: x0, right: x0, ...head(64 * u), color: toneFg(tone)}}>{title}</div>}
      {labels.map((lab, i) => {
        const x = vert ? x0 : x0 + i * (pw + gap);
        const y = vert ? y0 + i * (ph + gap) : y0;
        const ins = enter ? spring({frame: f - i * 3, fps, config: {damping: 15}}) : 1;
        const at = revealAt[i];
        const shown = at != null && f >= at;
        const rs = at != null ? spring({frame: f - at, fps, config: {damping: 14}}) : 0;
        const on = i === lit;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: pw, height: ph, borderRadius: 28 * u, background: on ? c.accent : card,
            boxShadow: tone === 'paper' ? '0 18px 40px rgba(16,29,35,.08)' : tone === 'wall' ? '0 14px 34px rgba(16,29,35,.18)' : undefined, opacity: ins, transform: `translateY(${(1 - ins) * 40}px)`,
            display: 'flex', flexDirection: vert ? 'row' : 'column', alignItems: vert ? 'center' : 'flex-start', justifyContent: 'flex-start', // label high in the card: on the wall, the lower half is often behind his head

            padding: vert ? `0 ${44 * u}px` : `${30 * u}px ${28 * u}px`, gap: 30 * u, overflow: 'hidden'}}>
            {shown ? (
              <>
                <Label tone={on ? 'brand' : tone} size={26 * u} style={{opacity: rs, minWidth: vert ? 60 * u : undefined}}>{String(i + 1).padStart(2, '0')}</Label>
                <div style={{...head((vert ? 50 : 46) * u), color: on ? c.white : toneFg(tone), opacity: rs, transform: `translateY(${(1 - rs) * 20}px)`,
                  maxWidth: vert ? undefined : pw - 56 * u}}>{lab}</div>
              </>
            ) : (
              <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', opacity: interpolate(f, [at ?? 1e9, (at ?? 1e9) + 4], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}}>
                <CellGlyph rows={QMARK} cell={(vert ? 22 : 26) * u} color={on ? c.white : tone === 'paper' || tone === 'wall' ? c.accentSoft : c.accent2} at={enter ? 4 + i * 3 : -20} seed={i + 2} />
              </AbsoluteFill>
            )}
          </div>
        );
      })}
    </Board>
  );
};
