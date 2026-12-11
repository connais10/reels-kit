import {AbsoluteFill, Img, spring, useCurrentFrame, useVideoConfig, interpolate, staticFile} from 'remotion';
// A screenshot, logo or snippet that pops in and out. src = file in public/ (e.g. 'shots/meet-link.png').
export const PopIn: React.FC<{src: string; width?: number; x?: number; y?: number; hold?: number; radius?: number}> =
  ({src, width = 820, x = 0.5, y = 0.3, hold = 60, radius = 28}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const inS = spring({frame: f, fps, config: {damping: 12, mass: 0.6}});
  const out = interpolate(f, [hold, hold + 8], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <AbsoluteFill>
      <Img src={staticFile(src)} style={{position: 'absolute', width, left: `${x * 100}%`, top: `${y * 100}%`,
        transform: `translate(-50%,-50%) scale(${inS * out}) rotate(${(1 - inS) * -4}deg)`, borderRadius: radius,
        boxShadow: '0 24px 70px rgba(0,0,0,.5)'}} />
    </AbsoluteFill>
  );
};
