import {Easing, interpolate} from 'remotion';

export interface CameraKeyframe {
  t: number; // scene-local seconds
  x: number; // world X to center in camera viewport
  y: number; // world Y to center in camera viewport
  zoom: number; // 1.0 = full world view
}

const STAGE_CX = 512;
const STAGE_CY = 685;

/**
 * Compute smooth cubic-eased camera transform from chronological keyframes.
 */
export function getCameraTransform(
  t: number,
  keyframes: CameraKeyframe[],
  shakeX = 0,
  shakeY = 0,
): {x: number; y: number; zoom: number; cssTransform: string} {
  if (keyframes.length === 0) {
    return {
      x: STAGE_CX,
      y: STAGE_CY,
      zoom: 1,
      cssTransform: `translate(${shakeX}px, ${shakeY}px)`,
    };
  }
  if (keyframes.length === 1 || t <= keyframes[0].t) {
    const k = keyframes[0];
    return buildTransform(k.x, k.y, k.zoom, shakeX, shakeY);
  }
  const last = keyframes[keyframes.length - 1];
  if (t >= last.t) {
    return buildTransform(last.x, last.y, last.zoom, shakeX, shakeY);
  }

  for (let i = 0; i < keyframes.length - 1; i++) {
    const a = keyframes[i];
    const b = keyframes[i + 1];
    if (t >= a.t && t <= b.t) {
      const span = Math.max(0.001, b.t - a.t);
      const p = interpolate(t, [a.t, a.t + span], [0, 1], {
        easing: Easing.inOut(Easing.cubic),
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
      const x = a.x + (b.x - a.x) * p;
      const y = a.y + (b.y - a.y) * p;
      const zoom = a.zoom + (b.zoom - a.zoom) * p;
      return buildTransform(x, y, zoom, shakeX, shakeY);
    }
  }
  return buildTransform(last.x, last.y, last.zoom, shakeX, shakeY);
}

function buildTransform(
  x: number,
  y: number,
  zoom: number,
  shakeX: number,
  shakeY: number,
) {
  const tx = STAGE_CX + shakeX;
  const ty = STAGE_CY + shakeY;
  // Transform origin (0,0): move focus (x,y) to origin, scale, move to stage center
  const cssTransform = `translate(${tx}px, ${ty}px) scale(${zoom}) translate(${-x}px, ${-y}px)`;
  return {x, y, zoom, cssTransform};
}
