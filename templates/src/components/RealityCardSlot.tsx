import React from 'react';
import {COLORS} from '../hexagramData';
import {FONT_SANS} from '../timeline';

export interface RealityCardSlotProps {
  children?: React.ReactNode;
}

/**
 * Dedicated upper-bottom slot (y: 1320 .. 1525) for 现实外应事件卡片,
 * safely separated from HexagramBoard (ends at 1288) and SubtitleBar (starts at 1545).
 */
export const RealityCardSlot: React.FC<RealityCardSlotProps> = ({children}) => {
  if (!children) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 1320,
        width: 920,
        height: 204,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: FONT_SANS,
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
};

export const EventBannerCard: React.FC<{
  tag?: string;
  title: string;
  subtitle?: string;
  accent?: 'gold' | 'red' | 'blue';
  opacity?: number;
  translateY?: number;
  rotateX?: number;
}> = ({
  tag = '现实外应',
  title,
  subtitle,
  accent = 'gold',
  opacity = 1,
  translateY = 0,
  rotateX = 0,
}) => {
  const color =
    accent === 'red'
      ? COLORS.red
      : accent === 'blue'
        ? COLORS.blue
        : COLORS.gold;

  return (
    <div
      style={{
        width: '100%',
        borderRadius: 16,
        background:
          'linear-gradient(135deg, rgba(28, 30, 38, 0.96) 0%, rgba(18, 20, 25, 0.96) 100%)',
        border: `2px solid ${color}`,
        boxShadow: `0 12px 30px rgba(0,0,0,0.55), 0 0 20px ${color}33`,
        padding: '18px 26px',
        boxSizing: 'border-box',
        opacity,
        transform: `perspective(900px) translateY(${translateY}px) rotateX(${rotateX}deg)`,
        display: 'flex',
        alignItems: 'center',
        gap: 18,
      }}
    >
      <div
        style={{
          flexShrink: 0,
          padding: '6px 14px',
          borderRadius: 8,
          backgroundColor: `${color}22`,
          border: `1.5px solid ${color}`,
          color,
          fontSize: 21,
          fontWeight: 800,
          letterSpacing: 1,
        }}
      >
        {tag}
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
        <div
          style={{
            fontSize: 30,
            fontWeight: 800,
            color: COLORS.text,
            lineHeight: 1.25,
          }}
        >
          {title}
        </div>
        {subtitle ? (
          <div style={{fontSize: 22, color: COLORS.textMuted, fontWeight: 500}}>
            {subtitle}
          </div>
        ) : null}
      </div>
    </div>
  );
};
