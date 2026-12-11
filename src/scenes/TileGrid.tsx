import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Board, Tone, head, toneFg, useStage, useU} from './stage';
import {manrope, c} from '../tokens';

// The opening "logo grid": dim tiles fade up in a wave behind a title. Tiles are logos in public/ or short words.
// Logos are commentary only: small, brief, nothing implying a vendor endorses you.
export const TileGrid: React.FC<{title: string; tiles: {src?: string; text?: string}[]; cols?: number; tone?: Tone}> = ({title, tiles, cols = 3, tone = 'paper'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const u = useU();
  const rows = Math.ceil(tiles.length / cols);
  const gap = 22 * u, pad = 50 * u;
  const tw = (st.w - pad * 2 - gap * (cols - 1)) / cols;
  const th = Math.min(tw * 0.62, (st.h - 260 * u - gap * (rows - 1)) / rows);
  const gy = (st.h - (th * rows + gap * (rows - 1))) / 2 + 50 * u;
  const ts = spring({frame: f - 4, fps, config: {damping: 14}});
  return (
    <Board tone={tone}>
      <div style={{position: 'absolute', bottom: st.h - gy + 24 * u, left: pad, right: pad, ...head(64 * u), color: toneFg(tone),
        opacity: ts, transform: `translateY(${(1 - ts) * 20}px)`}}>{title}</div>
      {tiles.map((t, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const o = interpolate(f, [(col + row) * 3, (col + row) * 3 + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <div key={i} style={{position: 'absolute', left: pad + col * (tw + gap), top: gy + row * (th + gap), width: tw, height: th, borderRadius: 20 * u,
            background: tone === 'paper' ? c.white : `${c.ink2}`, boxShadow: tone === 'paper' ? '0 12px 30px rgba(16,29,35,.07)' : undefined, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: o}}>
            {t.src ? <Img src={staticFile(t.src)} style={{maxWidth: '55%', maxHeight: '55%', opacity: 0.8}} />
              : <div style={{fontFamily: manrope, fontWeight: 700, fontSize: 36 * u, color: toneFg(tone)}}>{t.text}</div>}
          </div>
        );
      })}
    </Board>
  );
};
