import React from 'react';
import {Composition} from 'remotion';
import {LiuyaoComposition} from './Composition';
import {FPS, TOTAL_DURATION_FRAMES} from './timeline';

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="LiuyaoReview"
      component={LiuyaoComposition}
      durationInFrames={TOTAL_DURATION_FRAMES}
      fps={FPS}
      width={1080}
      height={1920}
    />
  );
};
