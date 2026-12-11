import {AbsoluteFill, interpolate, OffthreadVideo, Img, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Board, Tone, head, toneFg, toneSub, useStage, useU, vertical} from './stage';
import {c, sora} from '../tokens';

// A number slams in full screen ("9"), then at gridAt it shrinks away and a grid of tiles pops in, one per item.
// Tiles are clips/images in public/ (src ending .mp4 plays muted) or plain text.
export type Tile = {src?: string; text?: string};
export const BigNumber: React.FC<{n: string; caption?: string; tiles?: Tile[]; gridAt?: number; stagger?: number; tone?: Tone}> =
  ({n, caption, tiles = [], gridAt = 24, stagger = 3, tone = 'paper'}) => {
  const f = useCurrentFrame();
  const {fps} = useVideoConfig();
  const st = useStage();
  const u = useU();
  const inS = spring({frame: f, fps, config: {damping: 10, mass: 0.7}});
  const out = tiles.length ? interpolate(f, [gridAt, gridAt + 6], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) : 1;
  const cols = Math.ceil(Math.sqrt(tiles.length));
  const rows = Math.ceil(tiles.length / cols);
  const pad = 30 * u, gap = 16 * u;
  const tw = (st.w - pad * 2 - gap * (cols - 1)) / cols;
  const th = vertical(st) ? tw * 1.25 : (st.h - pad * 2 - gap * (rows - 1)) / rows;
  const gy = (st.h - (th * rows + gap * (rows - 1))) / 2;
  return (
    <Board tone={tone}>
      <AbsoluteFill style={{justifyContent: 'center', alignItems: 'center', opacity: out, transform: `scale(${(0.4 + 0.6 * inS) * (2 - out)})`}}>
        <div style={{...head(440 * u), fontWeight: 300, color: tone === 'paper' ? c.accent : toneFg(tone)}}>{n}</div>
        {caption && <div style={{...head(52 * u), color: toneSub(tone), marginTop: 10 * u}}>{caption}</div>}
      </AbsoluteFill>
      {tiles.map((t, i) => {
        const s = spring({frame: f - gridAt - i * stagger, fps, config: {damping: 13}});
        const col = i % cols, row = Math.floor(i / cols);
        return (
          <div key={i} style={{position: 'absolute', left: pad + col * (tw + gap), top: gy + row * (th + gap), width: tw, height: th, borderRadius: 18 * u,
            overflow: 'hidden', background: c.ink2, transform: `scale(${s})`, opacity: s, boxShadow: tone === 'paper' ? '0 14px 34px rgba(16,29,35,.12)' : '0 16px 40px rgba(0,0,0,.4)'}}>
            {t.src?.endsWith('.mp4') && <OffthreadVideo src={staticFile(t.src)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
            {t.src && !t.src.endsWith('.mp4') && <Img src={staticFile(t.src)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />}
            {t.text && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 14 * u, textAlign: 'center',
              fontFamily: sora, fontWeight: 400, fontSize: 40 * u, letterSpacing: '-.03em', color: '#fff', background: t.src ? 'rgba(0,0,0,.35)' : undefined}}>{t.text}</div>}
            <div style={{position: 'absolute', left: 0, top: 0, width: 46 * u, height: 46 * u, background: c.accent, color: '#fff', display: 'flex', alignItems: 'center',
              justifyContent: 'center', fontFamily: sora, fontWeight: 600, fontSize: 24 * u}}>{i + 1}</div>
          </div>
        );
      })}
    </Board>
  );
};
