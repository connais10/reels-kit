// Shared bits for full-screen scenes. A scene fills whatever box it is given: the scene area of a 9:16 CutReel, or
// the 16:9 stage in FramedReel. Scenes read the box from useStage() and size themselves from it.
import {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {c, sora, manrope} from '../tokens';

// bleed: px of background to paint below the box (CutReel keeps the bottom strip for captions, same colour).
export type StageBox = {w: number; h: number; bleed?: number};
export const Stage = createContext<StageBox>({w: 1080, h: 1920});
export const useStage = () => useContext(Stage);
// u: one design unit. Scenes are drawn for a 1080x600 box (the 16:9 stage is ~0.96); a 9:16 scene area gets 1.4.
export const useU = () => {
  const {w, h} = useStage();
  return h > w ? 1.4 * (w / 1080) : Math.min(w / 1080, h / 600);
};
export const vertical = (s: StageBox) => s.h > s.w;

// Grounds from the kit: paper (light, ink type), ink (dark, faint cell grid), blue (brand panel, white type).
// wall: no ground at all, for graphics drawn on the real wall behind the speaker (CutReel `behind` layers); ink type.
export type Tone = 'paper' | 'ink' | 'brand' | 'wall';
const light = (t: Tone) => t === 'paper' || t === 'wall';
export const toneFg = (t: Tone) => (light(t) ? c.ink : c.white);
export const toneSub = (t: Tone) => (light(t) ? c.muted : t === 'brand' ? c.accentSoft : '#9FB0BC');
export const toneAccent = (t: Tone) => (t === 'brand' ? c.highlight : t === 'ink' ? c.accent2 : c.accent);
const BG: Record<Tone, string> = {paper: c.paper, ink: c.ink, brand: c.accent, wall: 'transparent'};
export const Board: React.FC<{tone?: Tone; children: React.ReactNode}> = ({tone = 'paper', children}) => {
  const {h, bleed = 0} = useStage();
  const dots = tone === 'ink' ? 'radial-gradient(rgba(255,255,255,.07) 1.5px, transparent 1.6px)'
    : tone === 'brand' ? 'radial-gradient(rgba(255,255,255,.12) 1.5px, transparent 1.6px)' : 'radial-gradient(rgba(16,29,35,.07) 1.5px, transparent 1.6px)';
  return (
    <AbsoluteFill>
      {tone !== 'wall' && <AbsoluteFill style={{height: h + bleed, background: BG[tone], backgroundImage: dots, backgroundSize: '36px 36px'}} />}
      {children}
    </AbsoluteFill>
  );
};
// Tracked uppercase label (the kit's "Manrope Medium · label").
export const Label: React.FC<{tone: Tone; size: number; children: React.ReactNode; style?: React.CSSProperties}> = ({tone, size, children, style}) => (
  <div style={{fontFamily: manrope, fontWeight: 700, fontSize: size, letterSpacing: '.14em', textTransform: 'uppercase',
    color: light(tone) ? c.accent : tone === 'brand' ? c.accentSoft : c.accent2, ...style}}>{children}</div>
);
// Sora headline, set light with tight tracking like the site.
export const head = (size: number): React.CSSProperties => ({fontFamily: sora, fontWeight: 400, fontSize: size, letterSpacing: '-.04em', lineHeight: 1.04});

// Deterministic noise so cell timings are identical on every render.
export const rnd = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
