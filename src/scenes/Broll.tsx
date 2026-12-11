import {AbsoluteFill, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {sora} from '../tokens';
import {useStage, useU} from './stage';

// A full-bleed B-roll clip (filmed, stock, or AI-generated) with a slow push-in so it never sits still.
// AI-generated clips carry a small "AI-generated" tag by default: an overlay must not pass a mock off as real.
export const Broll: React.FC<{src: string; startFrom?: number; push?: number; frames?: number; aiTag?: boolean}> =
  ({src, startFrom = 0, push = 0.08, frames = 90, aiTag = false}) => {
  const f = useCurrentFrame();
  const u = useU();
  const {h, bleed = 0} = useStage();
  const s = interpolate(f, [0, frames], [1, 1 + push], {extrapolateRight: 'clamp'});
  return (
    // Fills the bleed too (CutReel's caption strip), so a 9:16 clip runs the full frame with captions over it.
    <AbsoluteFill style={{height: h + bleed, background: '#000', overflow: 'hidden'}}>
      <OffthreadVideo src={staticFile(src)} muted startFrom={startFrom}
        style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${s})`}} />
      {aiTag && <div style={{position: 'absolute', left: 24 * u, top: 20 * u, fontFamily: sora, fontWeight: 700, fontSize: 22 * Math.max(u, 0.8),
        color: 'rgba(255,255,255,.7)', letterSpacing: '.06em', textTransform: 'uppercase'}}>AI-generated</div>}
    </AbsoluteFill>
  );
};
