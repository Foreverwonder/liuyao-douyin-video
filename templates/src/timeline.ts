import rawTimeline from './generated_timeline.json';

export interface SubtitleCue {
  text: string;
  startOffsetSec: number;
  endOffsetSec: number;
}

export interface SceneTiming {
  id: string;
  title: string;
  audioFile: string;
  padBeforeSec: number;
  audioDurationSec: number;
  padAfterSec: number;
  durationSec: number;
  startSec: number;
  subtitles: SubtitleCue[];
  startFrame: number;
  durationInFrames: number;
}

export const FPS = rawTimeline.fps;

// Compute contiguous integer frame boundaries so scenes never gap or overlap
let frameCursor = 0;
export const SCENES: SceneTiming[] = rawTimeline.scenes.map((sc, idx) => {
  const startFrame = frameCursor;
  const endSec = sc.startSec + sc.durationSec;
  const endFrame =
    idx === rawTimeline.scenes.length - 1
      ? Math.ceil(endSec * FPS)
      : Math.round(endSec * FPS);
  const durationInFrames = Math.max(1, endFrame - startFrame);
  frameCursor = endFrame;
  return {
    ...sc,
    startFrame,
    durationInFrames,
  };
});

export const TOTAL_DURATION_FRAMES = frameCursor;

export const FONT_SERIF =
  '"Noto Serif SC", "Source Han Serif SC", "STSong", "SimSun", serif';
export const FONT_SANS =
  '"Noto Sans SC", "Microsoft YaHei", "PingFang SC", "SimHei", sans-serif';
export const FONT_SEAL =
  '"STLiti", "LiSu", "Noto Serif SC", "STKaiTi", serif';
