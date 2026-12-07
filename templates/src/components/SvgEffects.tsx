import React from 'react';
import {interpolate} from 'remotion';
import {COLORS} from '../hexagramData';
import {FONT_SANS, FONT_SEAL, FONT_SERIF} from '../timeline';

/** Hand-drawn vermilion brush ellipse around a target center */
export const BrushCircle: React.FC<{
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  progress: number;
  color?: string;
  strokeWidth?: number;
}> = ({cx, cy, rx, ry, progress, color = COLORS.red, strokeWidth = 5}) => {
  if (progress <= 0) return null;
  const p = Math.min(1, Math.max(0, progress));
  // Slight organic asymmetry like a real calligraphy brush stroke
  const d = `M ${cx - rx} ${cy - 4}
    C ${cx - rx * 0.9} ${cy - ry * 1.15}, ${cx + rx * 0.95} ${cy - ry * 1.05}, ${cx + rx} ${cy + 2}
    C ${cx + rx * 0.95} ${cy + ry * 1.1}, ${cx - rx * 0.85} ${cy + ry * 1.05}, ${cx - rx * 0.92} ${cy - 8}`;
  const approxLen = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.08;

  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeDasharray={approxLen}
      strokeDashoffset={approxLen * (1 - p)}
      style={{
        filter: `drop-shadow(0 0 8px ${color}88)`,
      }}
    />
  );
};

/** Animated Bezier arrow between two points with optional seal label */
export const CurvedEnergyArrow: React.FC<{
  x1: number;
  y1: number;
  cx: number;
  cy: number;
  x2: number;
  y2: number;
  progress: number;
  color?: string;
  dashed?: boolean;
  strokeWidth?: number;
  label?: string;
  labelX?: number;
  labelY?: number;
}> = ({
  x1,
  y1,
  cx,
  cy,
  x2,
  y2,
  progress,
  color = COLORS.gold,
  dashed = false,
  strokeWidth = 4,
  label,
  labelX,
  labelY,
}) => {
  if (progress <= 0) return null;
  const p = Math.min(1, Math.max(0, progress));
  const d = `M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`;
  const approxLen =
    Math.hypot(cx - x1, cy - y1) + Math.hypot(x2 - cx, y2 - cy) + 20;
  const markerId = `arrow-${Math.round(x1)}-${Math.round(y2)}`;

  // Approximate tangent at end for simple triangle arrowhead when p > 0.85
  const angle = Math.atan2(y2 - cy, x2 - cx);
  const headScale = interpolate(p, [0.82, 1], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const lx = labelX ?? (x1 + 2 * cx + x2) / 4;
  const ly = labelY ?? (y1 + 2 * cy + y2) / 4;

  return (
    <g>
      <path
        d={d}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={dashed ? '10 9' : approxLen}
        strokeDashoffset={dashed ? -p * 40 : approxLen * (1 - p)}
        opacity={dashed ? Math.min(1, p * 1.4) : 1}
        style={{
          filter: `drop-shadow(0 0 10px ${color}aa)`,
        }}
        id={markerId}
      />
      {headScale > 0 && (
        <g
          transform={`translate(${x2}, ${y2}) rotate(${(angle * 180) / Math.PI}) scale(${headScale})`}
        >
          <polygon points="2,0 -16,-9 -13,0 -16,9" fill={color} />
        </g>
      )}
      {label && p > 0.5 && (() => {
        const boxW = Math.max(152, label.length * 24 + 34);
        return (
          <g
            transform={`translate(${lx}, ${ly}) scale(${interpolate(
              p,
              [0.5, 0.9],
              [0.6, 1],
              {extrapolateRight: 'clamp'},
            )})`}
            opacity={interpolate(p, [0.5, 0.85], [0, 1], {
              extrapolateRight: 'clamp',
            })}
          >
            <rect
              x={-boxW / 2}
              y={-22}
              width={boxW}
              height={44}
              rx={10}
              fill="#14151A"
              stroke={color}
              strokeWidth={2}
            />
            <text
              x={0}
              y={7}
              textAnchor="middle"
              fill={color}
              fontFamily={FONT_SANS}
              fontSize={21}
              fontWeight={800}
              letterSpacing={1.5}
            >
              {label}
            </text>
          </g>
        );
      })()}
    </g>
  );
};

/** Jagged red lightning bolt + burst sparks for 寅申相冲 */
export const LightningStrike: React.FC<{
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  progress: number;
  frame: number;
}> = ({x1, y1, x2, y2, progress, frame}) => {
  if (progress <= 0) return null;
  const p = Math.min(1, progress);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const pts = [
    [x1, y1],
    [x1 + dx * 0.28 - 32, y1 + dy * 0.25],
    [x1 + dx * 0.22 + 24, y1 + dy * 0.42],
    [x1 + dx * 0.62 - 28, y1 + dy * 0.64],
    [x1 + dx * 0.56 + 22, y1 + dy * 0.8],
    [x2, y2],
  ];
  const d = pts
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt[0]} ${pt[1]}`)
    .join(' ');
  const len = 750;
  const sparkP = Math.max(0, (p - 0.55) / 0.45);
  const flicker = 0.78 + 0.22 * Math.sin(frame * 1.4);

  return (
    <g opacity={flicker}>
      <path
        d={d}
        fill="none"
        stroke={COLORS.red}
        strokeWidth={8}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - Math.min(1, p * 1.6))}
        style={{filter: `drop-shadow(0 0 16px ${COLORS.red})`}}
      />
      <path
        d={d}
        fill="none"
        stroke="#FFD8A8"
        strokeWidth={2.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray={len}
        strokeDashoffset={len * (1 - Math.min(1, p * 1.6))}
      />
      {sparkP > 0 &&
        Array.from({length: 10}, (_, i) => {
          const ang = (i / 10) * Math.PI * 2 + 0.3;
          const dist = 16 + sparkP * (45 + (i % 3) * 18);
          const sx = x2 + Math.cos(ang) * dist;
          const sy = y2 + Math.sin(ang) * dist;
          return (
            <circle
              key={i}
              cx={sx}
              cy={sy}
              r={4.5 * (1 - sparkP * 0.5)}
              fill={i % 2 === 0 ? COLORS.gold : '#FF8A65'}
              opacity={1 - sparkP * 0.3}
            />
          );
        })}
    </g>
  );
};

/** Minimalist Floating Callout Pill */
export const CalloutTag: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  opacity?: number;
  scale?: number;
  align?: 'left' | 'center' | 'right';
}> = ({
  x,
  y,
  text,
  color,
  opacity = 1,
  scale = 1,
  align = 'left',
}) => {
  if (opacity <= 0.01) return null;
  const tx = align === 'center' ? '-50%' : align === 'right' ? '-100%' : '0%';
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(${tx}, -50%) scale(${scale})`,
        opacity,
        backgroundColor: 'rgba(15, 17, 22, 0.94)',
        border: `2px solid ${color}`,
        borderRadius: 10,
        padding: '7px 15px',
        color,
        fontFamily: FONT_SANS,
        fontSize: 21,
        fontWeight: 800,
        whiteSpace: 'nowrap',
        boxShadow: `0 6px 20px rgba(0,0,0,0.65), 0 0 14px ${color}44`,
        pointerEvents: 'none',
        zIndex: 30,
      }}
    >
      {text}
    </div>
  );
};

/** Minimalist Golden Wristwatch SVG for Scene 5 */
export const GoldWatchBadge: React.FC<{
  opacity: number;
  x: number;
  y: number;
  scale?: number;
}> = ({opacity, x, y, scale = 1}) => {
  if (opacity <= 0.01) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) scale(${scale})`,
        opacity,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 8,
        pointerEvents: 'none',
        zIndex: 35,
      }}
    >
      <div
        style={{
          padding: 14,
          borderRadius: 20,
          background: 'rgba(18, 20, 26, 0.95)',
          border: `2px solid ${COLORS.gold}`,
          boxShadow: `0 0 28px ${COLORS.goldGlow}`,
        }}
      >
        <svg width={88} height={110} viewBox="0 0 88 110">
          {/* Straps */}
          <rect x="28" y="4" width="32" height="22" rx="4" fill="#8D6E25" />
          <rect x="28" y="84" width="32" height="22" rx="4" fill="#8D6E25" />
          {/* Case */}
          <circle
            cx="44"
            cy="55"
            r="33"
            fill="#191B22"
            stroke={COLORS.gold}
            strokeWidth="4"
          />
          <circle
            cx="44"
            cy="55"
            r="26"
            fill="none"
            stroke="rgba(212,175,55,0.45)"
            strokeWidth="1.2"
          />
          {/* Hands */}
          <line
            x1="44"
            y1="55"
            x2="44"
            y2="36"
            stroke={COLORS.gold}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1="44"
            y1="55"
            x2="58"
            y2="55"
            stroke={COLORS.text}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="44" cy="55" r="3.5" fill={COLORS.gold} />
        </svg>
      </div>
      <div
        style={{
          backgroundColor: '#14151A',
          border: `1.5px solid ${COLORS.gold}`,
          borderRadius: 8,
          padding: '5px 12px',
          fontFamily: FONT_SANS,
          fontSize: 20,
          fontWeight: 800,
          color: COLORS.gold,
          whiteSpace: 'nowrap',
        }}
      >
        手表 = 金属圆形 = 补金
      </div>
    </div>
  );
};

/** Vintage Clock Centerpiece for Scene 7 Climax */
export const VintageClockOverlay: React.FC<{
  /** 0..1 progress of spin & lock onto 00:30 */
  spinProgress: number;
  opacity: number;
}> = ({spinProgress, opacity}) => {
  if (opacity <= 0.01) return null;
  // Spin multiple turns then lock cleanly onto 00:30 (hour=12.5->15deg, minute=30->180deg)
  const spinEase = 1 - Math.pow(1 - Math.min(1, spinProgress), 3);
  const minuteDeg = interpolate(spinEase, [0, 1], [-540, 180]);
  const hourDeg = interpolate(spinEase, [0, 1], [-90, 15]);
  const locked = spinProgress > 0.72;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 350,
        width: 1024,
        height: 940,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: `rgba(12, 13, 17, ${0.78 * opacity})`,
        opacity,
        zIndex: 45,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          padding: 28,
          borderRadius: 28,
          background:
            'radial-gradient(circle, rgba(35,32,24,0.96) 0%, rgba(16,17,22,0.98) 100%)',
          border: `2.5px solid ${COLORS.gold}`,
          boxShadow: locked
            ? `0 0 60px ${COLORS.goldGlow}`
            : '0 20px 50px rgba(0,0,0,0.8)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
        }}
      >
        <svg width={260} height={260} viewBox="0 0 260 260">
          <circle
            cx="130"
            cy="130"
            r="116"
            fill="#14151B"
            stroke={COLORS.gold}
            strokeWidth="5"
          />
          <circle
            cx="130"
            cy="130"
            r="102"
            fill="none"
            stroke="rgba(212,175,55,0.4)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
          />
          {Array.from({length: 12}, (_, i) => {
            const rad = ((i * 30 - 90) * Math.PI) / 180;
            const r1 = i % 3 === 0 ? 84 : 90;
            const r2 = 98;
            return (
              <line
                key={i}
                x1={130 + Math.cos(rad) * r1}
                y1={130 + Math.sin(rad) * r1}
                x2={130 + Math.cos(rad) * r2}
                y2={130 + Math.sin(rad) * r2}
                stroke={COLORS.gold}
                strokeWidth={i % 3 === 0 ? 4 : 2}
              />
            );
          })}
          {/* Hour hand */}
          <line
            x1="130"
            y1="130"
            x2="130"
            y2="72"
            stroke={COLORS.gold}
            strokeWidth="7"
            strokeLinecap="round"
            transform={`rotate(${hourDeg} 130 130)`}
          />
          {/* Minute hand */}
          <line
            x1="130"
            y1="130"
            x2="130"
            y2="46"
            stroke={COLORS.text}
            strokeWidth="4.5"
            strokeLinecap="round"
            transform={`rotate(${minuteDeg} 130 130)`}
          />
          <circle cx="130" cy="130" r="7" fill={COLORS.gold} />
        </svg>

        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 46,
            fontWeight: 900,
            color: COLORS.text,
            letterSpacing: 4,
          }}
        >
          00:30
        </div>
        <div
          style={{
            fontFamily: FONT_SERIF,
            fontSize: 44,
            fontWeight: 900,
            color: COLORS.gold,
            textShadow: locked ? `0 0 24px ${COLORS.goldGlow}` : 'none',
            letterSpacing: 3,
          }}
        >
          子时（23:00 - 01:00）
        </div>
      </div>
    </div>
  );
};
