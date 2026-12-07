import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {COLORS} from '../hexagramData';

interface BackgroundLayerProps {
  /** 0..1 intensity boost for Scene 7 climax */
  climaxGlow?: number;
}

export const BackgroundLayer: React.FC<BackgroundLayerProps> = ({
  climaxGlow = 0,
}) => {
  const frame = useCurrentFrame();

  // Gentle breathing gold ambient pulse
  const breath = 0.5 + 0.5 * Math.sin(frame * 0.04);
  const centerGlowOpacity = interpolate(
    climaxGlow,
    [0, 1],
    [0.09 + breath * 0.03, 0.24 + breath * 0.06],
  );

  // Subtle floating dust motes (deterministic positions)
  const motes = Array.from({length: 18}, (_, i) => {
    const seedX = ((i * 173 + 41) % 940) + 70;
    const baseY = ((i * 311 + 89) % 1750) + 80;
    const speed = 0.25 + (i % 5) * 0.12;
    const y = ((baseY - frame * speed) % 1850 + 1850) % 1850;
    const r = 1.6 + (i % 3) * 0.9;
    const alpha = (0.12 + (i % 4) * 0.06) * (1 + climaxGlow * 0.8);
    return {x: seedX, y, r, alpha};
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        overflow: 'hidden',
      }}
    >
      {/* Radial deep Xuan-ink vignette */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: `radial-gradient(ellipse 75% 58% at 48% 45%, rgba(212, 175, 55, ${centerGlowOpacity}) 0%, rgba(24, 27, 34, 0.55) 48%, #0B0C0E 100%)`,
        }}
      />

      {/* Subtle dark-gold lattice & faint Bagua ring watermark */}
      <svg
        width={1080}
        height={1920}
        viewBox="0 0 1080 1920"
        style={{position: 'absolute', inset: 0, opacity: 0.07 + climaxGlow * 0.05}}
      >
        <defs>
          <pattern
            id="xuanGrid"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 60 0 L 0 0 0 60"
              fill="none"
              stroke={COLORS.gold}
              strokeWidth="0.6"
              strokeOpacity="0.35"
            />
          </pattern>
        </defs>
        <rect width="1080" height="1920" fill="url(#xuanGrid)" />

        {/* Subtle rotating outer compass circle behind hexagram */}
        <g
          transform={`translate(505, 835) rotate(${frame * 0.08})`}
          opacity={0.55}
        >
          <circle
            r="410"
            fill="none"
            stroke={COLORS.gold}
            strokeWidth="1.2"
            strokeDasharray="8 14"
          />
          <circle r="340" fill="none" stroke={COLORS.gold} strokeWidth="0.8" />
          <circle
            r="260"
            fill="none"
            stroke={COLORS.gold}
            strokeWidth="0.6"
            strokeDasharray="3 9"
          />
        </g>
      </svg>

      {/* Subtle xuan-paper fiber grain overlay */}
      <svg
        width={1080}
        height={1920}
        style={{position: 'absolute', inset: 0, opacity: 0.035}}
      >
        <filter id="paperNoise">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="3"
            seed="7"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#paperNoise)" />
      </svg>

      {/* Ambient gold dust motes */}
      <svg
        width={1080}
        height={1920}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        {motes.map((m, idx) => (
          <circle
            key={idx}
            cx={m.x}
            cy={m.y}
            r={m.r}
            fill={COLORS.gold}
            opacity={m.alpha}
          />
        ))}
      </svg>

      {/* Subtle neo-Chinese corner brackets */}
      <svg
        width={1080}
        height={1920}
        style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}
      >
        <path
          d="M 32 76 L 32 42 L 68 42"
          fill="none"
          stroke={COLORS.gold}
          strokeWidth="2"
          strokeOpacity="0.35"
        />
        <path
          d="M 1048 76 L 1048 42 L 1012 42"
          fill="none"
          stroke={COLORS.gold}
          strokeWidth="2"
          strokeOpacity="0.35"
        />
      </svg>
    </AbsoluteFill>
  );
};
