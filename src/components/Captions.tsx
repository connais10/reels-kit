import {AbsoluteFill, useCurrentFrame, useVideoConfig, spring} from 'remotion';
import {c, manrope, captionCase} from '../tokens';
// words: [{text, startMs, endMs}] from whisper.cpp (-ml 1 -ojf). Max 3 words on screen, placed just under the chin.
export type Word = {text: string; startMs: number; endMs: number};
export const groupWords = (words: Word[], n = 3) => {
  const out: {text: string; startMs: number; endMs: number}[] = [];
  for (let i = 0; i < words.length; i += n) {
    const g = words.slice(i, i + n);
    out.push({text: g.map((w) => w.text.trim()).join(' '), startMs: g[0].startMs, endMs: g[g.length - 1].endMs});
  }
  return out;
};
export const Captions: React.FC<{words: Word[]; top?: number}> = ({words, top = 0.58}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const ms = (frame / fps) * 1000;
  const g = groupWords(words).find((x) => ms >= x.startMs && ms < x.endMs + 120);
  if (!g) return null;
  const s = spring({frame: frame - Math.round((g.startMs / 1000) * fps), fps, config: {damping: 14, mass: 0.5}});
  return (
    <AbsoluteFill style={{top: `${top * 100}%`, alignItems: 'center'}}>
      <div style={{fontFamily: manrope, fontWeight: 800, fontSize: 84, color: c.white, textTransform: captionCase,
        textShadow: '0 4px 18px rgba(0,0,0,.55), 0 2px 4px rgba(0,0,0,.6)', transform: `scale(${0.85 + 0.15 * s})`,
        padding: '0 60px', textAlign: 'center', lineHeight: 1.1}}>{g.text}</div>
    </AbsoluteFill>
  );
};
