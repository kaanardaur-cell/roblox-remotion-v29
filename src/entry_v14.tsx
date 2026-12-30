import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {
  EngineV14Showcase,
  ENGINE_V14_SHOWCASE_DURATION,
} from './scenes/EngineV14Showcase';

const EngineV14Root: React.FC = () => (
  <Composition
    id="EngineV14Showcase"
    component={EngineV14Showcase}
    durationInFrames={ENGINE_V14_SHOWCASE_DURATION}
    fps={60}
    width={1080}
    height={1920}
  />
);

registerRoot(EngineV14Root);
