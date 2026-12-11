import {interpolate, useCurrentFrame, Easing} from 'remotion';
import {Board, Tone, head, toneFg, toneSub, useStage, useU} from './stage';
import {c, manrope} from '../tokens';

// A curve that draws itself from a start cell, with an optional flat "everyone else" line, an end label and an
// x-axis label. Illustrative only: no y numbers. If a reel puts numbers on it, they need a primary source.
export const LineGraph: React.FC<{label: string; flatLabel?: string; xLabel?: string; drawFrames?: number; tone?: Tone}> =
  ({label, flatLabel, xLabel, drawFrames = 40, tone = 'paper'}) => {
  const f = useCurrentFrame();
  const {w, h} = useStage();
  const u = useU();
  const gw = Math.min(w - 120, 1300 * u), gh = Math.min(h * 0.45, 460 * u);
  const x0 = (w - gw) / 2, y0 = (h + gh) / 2;
  const p = interpolate(f, [0, drawFrames], [0, 1], {extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const curve = `M${x0} ${y0 - gh * 0.1} C ${x0 + gw * 0.55} ${y0 - gh * 0.12}, ${x0 + gw * 0.8} ${y0 - gh * 0.45}, ${x0 + gw} ${y0 - gh}`;
  const flat = `M${x0} ${y0 - gh * 0.1} L ${x0 + gw} ${y0 - gh * 0.16}`;
  const lo = interpolate(f, [drawFrames - 6, drawFrames + 6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const line = tone === 'brand' ? c.white : c.accent;
  const sq = 22 * u;
  return (
    <Board tone={tone}>
      <svg width={w} height={h} style={{position: 'absolute'}}>
        <line x1={x0} y1={y0} x2={x0 + gw} y2={y0} stroke={toneSub(tone)} strokeOpacity={0.4} strokeWidth={2} />
        {flatLabel && <path d={flat} fill="none" stroke={toneSub(tone)} strokeWidth={4 * u} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />}
        <path d={curve} fill="none" stroke={line} strokeWidth={8 * u} strokeLinecap="square" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} />
        <rect x={x0 - sq / 2} y={y0 - gh * 0.1 - sq / 2} width={sq} height={sq} fill={line} />
        <rect x={x0 + gw - sq / 2} y={y0 - gh - sq / 2} width={sq} height={sq} fill={tone === 'brand' ? c.highlight : c.accent} opacity={lo} />
      </svg>
      <div style={{position: 'absolute', right: x0, top: y0 - gh - 100 * u, ...head(56 * u), color: toneFg(tone), opacity: lo}}>{label}</div>
      {flatLabel && <div style={{position: 'absolute', right: x0, top: y0 - gh * 0.16 + 16 * u, ...head(38 * u), color: toneSub(tone), opacity: lo}}>{flatLabel}</div>}
      {xLabel && <div style={{position: 'absolute', right: x0, top: y0 + 16 * u, fontFamily: manrope, fontWeight: 700, fontSize: 24 * u, letterSpacing: '.14em',
        textTransform: 'uppercase', color: toneSub(tone)}}>{xLabel}</div>}
    </Board>
  );
};
