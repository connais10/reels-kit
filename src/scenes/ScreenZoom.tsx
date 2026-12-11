import {AbsoluteFill, Easing, Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {useStage} from './stage';

// A screen recording or screenshot that fills the box and moves its "camera" between focus points: each key is
// {at: frame, x, y, zoom}, x/y being the point (0-1 of the source) to centre on. Eased moves, like a screen-studio
// zoom. Keep zoom <= 2.5 on 1080p sources or it goes soft. Source plays muted.
export type ZoomKey = {at: number; x: number; y: number; zoom: number};
export const ScreenZoom: React.FC<{src: string; srcW: number; srcH: number; keys?: ZoomKey[]; startFrom?: number}> =
  ({src, srcW, srcH, keys = [{at: 0, x: 0.5, y: 0.5, zoom: 1}], startFrom = 0}) => {
  const f = useCurrentFrame();
  const {w, h} = useStage();
  const at = keys.map((k) => k.at);
  const v = (sel: (k: ZoomKey) => number) =>
    keys.length === 1 ? sel(keys[0]) : interpolate(f, at, keys.map(sel), {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)});
  const cover = Math.max(w / srcW, h / srcH);
  const s = cover * v((k) => k.zoom);
  // Clamp so the source always covers the box (no black edges when focusing near a corner).
  const cx = Math.min(Math.max(v((k) => k.x) * srcW * s, w / 2), srcW * s - w / 2);
  const cy = Math.min(Math.max(v((k) => k.y) * srcH * s, h / 2), srcH * s - h / 2);
  const style: React.CSSProperties = {position: 'absolute', width: srcW * s, height: srcH * s, left: w / 2 - cx, top: h / 2 - cy};
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      {src.endsWith('.mp4') ? <OffthreadVideo src={staticFile(src)} muted startFrom={startFrom} style={style} /> : <Img src={staticFile(src)} style={style} />}
    </AbsoluteFill>
  );
};
