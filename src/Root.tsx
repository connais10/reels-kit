import {Composition} from 'remotion';
import {W, H, FPS} from './tokens';
import {SamplerTall, SamplerWide, SAMPLER_FRAMES} from './Sampler';
import {Demo, DEMO_FRAMES} from './Demo';
// Each reel you build gets one <Composition> here. Copy the Demo line, point it at your reel's file, and give it an id.
export const Root: React.FC = () => (
  <>
    <Composition id="Demo" width={W} height={H} fps={FPS} durationInFrames={DEMO_FRAMES} component={Demo} />
    <Composition id="SamplerTall" width={W} height={H} fps={FPS} durationInFrames={SAMPLER_FRAMES} component={SamplerTall} />
    <Composition id="SamplerWide" width={W} height={H} fps={FPS} durationInFrames={SAMPLER_FRAMES} component={SamplerWide} />
  </>
);
