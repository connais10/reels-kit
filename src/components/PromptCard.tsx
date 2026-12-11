import {AbsoluteFill, spring, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {c, sora, manrope} from '../tokens';
// A prompt box the speaker points at, sized for the top ~45% of the frame. Text types in, then a send button pulses.
export const PromptCard: React.FC<{label?: string; text: string; typeFrames?: number; top?: number}> =
  ({label = 'try a prompt like this', text, typeFrames = 45, top = 0.05}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: f, fps, config: {damping: 14}});
  const n = Math.floor(interpolate(f, [6, 6 + typeFrames], [0, text.length], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}));
  const done = n >= text.length;
  return (
    <AbsoluteFill>
      <div style={{position: 'absolute', top: `${top * 100}%`, left: 60, right: 60, background: '#FAF9F5', borderRadius: 40,
        padding: '40px 44px 34px', boxShadow: '0 30px 80px rgba(0,0,0,.5)', transform: `scale(${0.9 + 0.1 * inS})`, opacity: inS}}>
        <div style={{fontFamily: manrope, fontWeight: 800, fontSize: 30, color: c.accent, letterSpacing: '.06em', textTransform: 'uppercase', marginBottom: 18}}>{label}</div>
        <div style={{fontFamily: manrope, fontWeight: 600, fontSize: 38, lineHeight: 1.38, color: c.ink, minHeight: 300}}>
          {text.slice(0, n)}<span style={{opacity: !done && f % 16 < 8 ? 1 : 0, color: c.accent}}>|</span>
        </div>
        <div style={{display: 'flex', justifyContent: 'flex-end', marginTop: 14}}>
          <div style={{width: 76, height: 76, borderRadius: 22, background: done ? c.accent : '#D9DEE6', display: 'flex', alignItems: 'center',
            justifyContent: 'center', transform: `scale(${done ? 1 + 0.06 * Math.sin(f / 4) : 1})`}}>
            <svg width="36" height="36" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
