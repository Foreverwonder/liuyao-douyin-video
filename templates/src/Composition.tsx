import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile} from 'remotion';
import {MasterStage} from './components/MasterStage';
import {FPS, SCENES} from './timeline';

const SFX_EVENTS: Array<{sceneIdx: number; atSec: number; file: string; volume: number}> = [
  // Scene 1
  {sceneIdx: 0, atSec: 0.5, file: 'audio/sfx/wood1.mp3', volume: 0.65},
  {sceneIdx: 0, atSec: 2.9, file: 'audio/sfx/wood2.mp3', volume: 0.65},
  {sceneIdx: 0, atSec: 7.9, file: 'audio/sfx/wood3.mp3', volume: 0.65},
  {sceneIdx: 0, atSec: 11.2, file: 'audio/sfx/whoosh.mp3', volume: 0.4},
  // Scene 2
  {sceneIdx: 1, atSec: 4.3, file: 'audio/sfx/wood1.mp3', volume: 0.55},
  {sceneIdx: 1, atSec: 8.3, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 1, atSec: 18.2, file: 'audio/sfx/wood2.mp3', volume: 0.55},
  {sceneIdx: 1, atSec: 26.7, file: 'audio/sfx/wood3.mp3', volume: 0.55},
  {sceneIdx: 1, atSec: 32.9, file: 'audio/sfx/whoosh.mp3', volume: 0.38},
  // Scene 3
  {sceneIdx: 2, atSec: 3.1, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 2, atSec: 3.9, file: 'audio/sfx/brush.mp3', volume: 0.55},
  {sceneIdx: 2, atSec: 10.5, file: 'audio/sfx/whoosh.mp3', volume: 0.38},
  {sceneIdx: 2, atSec: 17.2, file: 'audio/sfx/flow.mp3', volume: 0.48},
  {sceneIdx: 2, atSec: 22.1, file: 'audio/sfx/wood2.mp3', volume: 0.5},
  // Scene 4
  {sceneIdx: 3, atSec: 5.1, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 3, atSec: 12.3, file: 'audio/sfx/impact.mp3', volume: 0.65},
  {sceneIdx: 3, atSec: 20.3, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  // Scene 5
  {sceneIdx: 4, atSec: 3.3, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 4, atSec: 11.1, file: 'audio/sfx/impact.mp3', volume: 0.72},
  {sceneIdx: 4, atSec: 15.9, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 4, atSec: 20.3, file: 'audio/sfx/flow.mp3', volume: 0.55},
  // Scene 6
  {sceneIdx: 5, atSec: 5.2, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 5, atSec: 6.3, file: 'audio/sfx/snap.mp3', volume: 0.72},
  {sceneIdx: 5, atSec: 13.9, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  // Scene 7
  {sceneIdx: 6, atSec: 5.9, file: 'audio/sfx/tick.mp3', volume: 0.45},
  {sceneIdx: 6, atSec: 7.1, file: 'audio/sfx/tick.mp3', volume: 0.45},
  {sceneIdx: 6, atSec: 8.3, file: 'audio/sfx/tick.mp3', volume: 0.45},
  {sceneIdx: 6, atSec: 9.5, file: 'audio/sfx/tick.mp3', volume: 0.45},
  {sceneIdx: 6, atSec: 10.9, file: 'audio/sfx/tick.mp3', volume: 0.45},
  {sceneIdx: 6, atSec: 12.5, file: 'audio/sfx/tick.mp3', volume: 0.55},
  {sceneIdx: 6, atSec: 16.1, file: 'audio/sfx/whoosh.mp3', volume: 0.35},
  {sceneIdx: 6, atSec: 21.9, file: 'audio/sfx/bowl.mp3', volume: 0.85},
  {sceneIdx: 6, atSec: 28.5, file: 'audio/sfx/flow.mp3', volume: 0.68},
  {sceneIdx: 6, atSec: 33.7, file: 'audio/sfx/wood2.mp3', volume: 0.5},
  // Scene 8
  {sceneIdx: 7, atSec: 4.9, file: 'audio/sfx/wood2.mp3', volume: 0.55},
];

export const LiuyaoComposition: React.FC = () => {
  return (
    <AbsoluteFill style={{backgroundColor: '#121316'}}>
      {/* Single uninterrupted visual stage across the whole video */}
      <MasterStage />

      {/* Continuous organic Neo-Chinese BGM */}
      <Audio src={staticFile('audio/bgm.mp3')} volume={0.28} />

      {/* Voiceovers anchored continuously along timeline */}
      {SCENES.map((scene) => (
        <Sequence
          key={`${scene.id}-vo`}
          from={scene.startFrame + Math.round(scene.padBeforeSec * FPS)}
          durationInFrames={scene.durationInFrames}
        >
          <Audio src={staticFile(scene.audioFile)} volume={1.0} />
        </Sequence>
      ))}

      {/* Tactile SFX cues */}
      {SFX_EVENTS.map((ev, idx) => {
        const sc = SCENES[ev.sceneIdx];
        const fromFrame = Math.max(0, sc.startFrame + Math.round(ev.atSec * FPS));
        return (
          <Sequence key={`sfx-${idx}`} from={fromFrame} durationInFrames={150}>
            <Audio src={staticFile(ev.file)} volume={ev.volume} />
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
