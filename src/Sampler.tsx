// Every scene in src/scenes/, 3s each, so the library can be judged at a glance in both boxes (9:16 and a 16:9 stage).
// Demo content only. The clips are the placeholder clips tools/make-demo-media.sh writes into public/demo/.
import {AbsoluteFill, Sequence} from 'remotion';
import {Stage} from './scenes/stage';
import {Steps} from './scenes/Steps';
import {TypeList} from './scenes/TypeList';
import {LineGraph} from './scenes/LineGraph';
import {BigNumber} from './scenes/BigNumber';
import {TileGrid} from './scenes/TileGrid';
import {ScreenZoom} from './scenes/ScreenZoom';
import {Broll} from './scenes/Broll';
import {Kinetic} from './scenes/Kinetic';
import {STAGE, SCENE_H} from './CutKit';

const CLIPS = ['clip1', 'clip2', 'clip3', 'clip4'].map((x) => `demo/${x}.mp4`);
const SCENES = [
  <Kinetic label="episode 1" words={['three', 'habits', 'for', 'better', 'mornings']} accent={['mornings']} />,
  <Steps title="before you start" labels={['wake at one time', 'light first', 'plan the night before']} revealAt={[20, 40, null]} lit={1} />,
  <TypeList label="habit 1" title="wake at one time" lines={['same time every day', 'weekends too', 'no snooze']} cueAt={[10, 30, 50]} />,
  <LineGraph label="with a routine" flatLabel="without" xLabel="30 days" />,
  <BigNumber n="4" caption="clips" gridAt={30} stagger={3} tiles={CLIPS.map((src) => ({src}))} />,
  <TileGrid title="the tools you already have" tiles={['Alarm', 'Notes', 'Calendar', 'Timer', 'Lamp', 'Kettle'].map((text) => ({text}))} />,
  <ScreenZoom src="demo/screen.mp4" srcW={1920} srcH={1080} keys={[{at: 0, x: 0.5, y: 0.5, zoom: 1}, {at: 30, x: 0.3, y: 0.35, zoom: 2}, {at: 75, x: 0.7, y: 0.6, zoom: 1.6}]} />,
  <Broll src={CLIPS[0]} frames={90} />,
];
export const SAMPLER_FRAMES = SCENES.length * 90;
const run = (box: {w: number; h: number; bleed?: number}) => (
  <Stage.Provider value={box}>
    {SCENES.map((el, i) => <Sequence key={i} from={i * 90} durationInFrames={90} layout="none"><AbsoluteFill style={{width: box.w, height: box.h}}>{el}</AbsoluteFill></Sequence>)}
  </Stage.Provider>
);
export const SamplerTall: React.FC = () => <AbsoluteFill style={{background: '#000'}}>{run({w: 1080, h: SCENE_H, bleed: 1920 - SCENE_H})}</AbsoluteFill>;
export const SamplerWide: React.FC = () => (
  <AbsoluteFill style={{background: '#05080A'}}>
    <div style={{position: 'absolute', left: STAGE.x, top: STAGE.y, width: STAGE.w, height: STAGE.h, overflow: 'hidden', borderRadius: 22}}>{run({w: STAGE.w, h: STAGE.h})}</div>
  </AbsoluteFill>
);
