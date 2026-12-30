import React from 'react';
import {Composition, registerRoot} from 'remotion';
import {
  BuKasabadaTekErkek,
  BU_KASABADA_TEK_ERKEK_DURATION,
} from './scenes/BuKasabadaTekErkek';

const TekErkekRoot: React.FC = () => (
  <Composition
    id="BuKasabadaTekErkek"
    component={BuKasabadaTekErkek}
    durationInFrames={BU_KASABADA_TEK_ERKEK_DURATION}
    fps={60}
    width={1080}
    height={1920}
  />
);

registerRoot(TekErkekRoot);
