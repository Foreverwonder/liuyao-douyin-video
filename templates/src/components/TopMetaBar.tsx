import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, HEXAGRAM_META} from '../hexagramData';
import {FONT_SANS, FONT_SERIF} from '../timeline';

export interface TopMetaBarProps {
  sceneIndex: number; // 0..7
  sceneTitle: string;
  /** 0..1 continuous global video progress */
  globalProgress?: number;
  highlightHaiYue?: boolean;
  highlightYinRi?: boolean;
  highlightZiChouKong?: boolean;
  /** 0 = dashed blue (void), 1 = solid gold (filled in Scene 7) */
  ziChouFilled?: number;
  highlightYiMa?: boolean;
}

export const TopMetaBar: React.FC<TopMetaBarProps> = ({
  sceneIndex,
  sceneTitle,
  globalProgress = 0,
  highlightHaiYue = false,
  highlightYinRi = false,
  highlightZiChouKong = false,
  ziChouFilled = 0,
  highlightYiMa = false,
}) => {
  const frame = useCurrentFrame();
  const pulse = 0.5 + 0.5 * Math.sin(frame * 0.22);

  const ziChouBg =
    ziChouFilled > 0.5
      ? `rgba(212, 175, 55, ${0.22 + ziChouFilled * 0.65})`
      : highlightZiChouKong
        ? `rgba(74, 159, 216, ${0.18 + pulse * 0.2})`
        : 'rgba(74, 159, 216, 0.12)';

  const ziChouText = ziChouFilled > 0.5 ? '#121316' : COLORS.blue;
  const ziChouBorder =
    ziChouFilled > 0.5
      ? `2px solid ${COLORS.gold}`
      : `2px dashed rgba(74, 159, 216, ${highlightZiChouKong ? 0.95 : 0.65})`;

  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 66,
        width: 920,
        height: 276,
        borderRadius: 18,
        background:
          'linear-gradient(180deg, rgba(26, 28, 35, 0.94) 0%, rgba(19, 20, 26, 0.96) 100%)',
        border: `1.5px solid rgba(212, 175, 55, 0.28)`,
        boxShadow: '0 14px 36px rgba(0, 0, 0, 0.55)',
        padding: '14px 22px',
        boxSizing: 'border-box',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        fontFamily: FONT_SANS,
      }}
    >
      {/* Row 1: Title + 8-stage progress */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(239, 236, 230, 0.08)',
          paddingBottom: 10,
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          <span
            style={{
              backgroundColor: 'rgba(212, 175, 55, 0.16)',
              border: '1px solid rgba(212, 175, 55, 0.5)',
              color: COLORS.gold,
              fontSize: 19,
              fontWeight: 700,
              padding: '3px 10px',
              borderRadius: 6,
              letterSpacing: 1,
            }}
          >
            六爻实证复盘
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 23,
              fontWeight: 700,
              color: COLORS.text,
              letterSpacing: 0.5,
            }}
          >
            {sceneTitle}
          </span>
        </div>

        {/* 8 progress pips */}
        <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
          {Array.from({length: 8}, (_, i) => {
            const active = i === sceneIndex;
            const past = i < sceneIndex;
            return (
              <div
                key={i}
                style={{
                  width: active ? 24 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: active
                    ? COLORS.gold
                    : past
                      ? 'rgba(212, 175, 55, 0.55)'
                      : 'rgba(239, 236, 230, 0.18)',
                }}
              />
            );
          })}
        </div>
      </div>

      {/* Row 2: Time & Four Pillars (干支) */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 50,
        }}
      >
        <div style={{fontSize: 21, color: COLORS.textMuted, fontWeight: 500}}>
          {HEXAGRAM_META.dateText}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
          {HEXAGRAM_META.ganZhi.map((gz) => {
            const isHai = gz.label === '示例月';
            const isYin = gz.label === '示例日';
            const lit = (isHai && highlightHaiYue) || (isYin && highlightYinRi);
            return (
              <div
                key={gz.label}
                style={{
                  width: 96,
                  textAlign: 'center',
                  padding: '6px 0',
                  borderRadius: 8,
                  fontSize: 22,
                  fontWeight: lit || gz.highlight ? 700 : 500,
                  color: lit
                    ? '#121316'
                    : gz.highlight
                      ? COLORS.gold
                      : COLORS.text,
                  backgroundColor: lit
                    ? COLORS.gold
                    : gz.highlight
                      ? 'rgba(212, 175, 55, 0.12)'
                      : 'rgba(255, 255, 255, 0.04)',
                  border: lit
                    ? `1.5px solid ${COLORS.gold}`
                    : '1px solid rgba(255,255,255,0.08)',
                  boxShadow: lit ? `0 0 18px ${COLORS.goldGlow}` : 'none',
                  transform: lit ? `scale(${1 + pulse * 0.05})` : 'none',
                }}
              >
                {gz.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 3: 旬空 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 50,
        }}
      >
        <span
          style={{
            fontSize: 20,
            color: COLORS.textMuted,
            fontWeight: 600,
            width: 72,
          }}
        >
          旬空
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            flex: 1,
          }}
        >
          {HEXAGRAM_META.xunKong.map((xk) => {
            if (xk.isRiKong) {
              const scaleBoost =
                ziChouFilled > 0.1
                  ? interpolate(ziChouFilled, [0.1, 0.6, 1], [1, 1.12, 1.04])
                  : 1;
              return (
                <div
                  key={xk.label}
                  style={{
                    padding: '5px 16px',
                    borderRadius: 8,
                    fontSize: 21,
                    fontWeight: 800,
                    color: ziChouText,
                    backgroundColor: ziChouBg,
                    border: ziChouBorder,
                    boxShadow:
                      ziChouFilled > 0.5
                        ? `0 0 22px ${COLORS.goldGlow}`
                        : highlightZiChouKong
                          ? `0 0 16px ${COLORS.blueGlow}`
                          : 'none',
                    transform: `scale(${scaleBoost})`,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span>{xk.label}</span>
                  <span style={{fontSize: 16, opacity: 0.9}}>
                    {ziChouFilled > 0.5 ? '· 填实' : '· 日空'}
                  </span>
                </div>
              );
            }
            return (
              <div
                key={xk.label}
                style={{
                  padding: '5px 12px',
                  borderRadius: 8,
                  fontSize: 20,
                  color: COLORS.textMuted,
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                {xk.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 4: 神煞 */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          height: 48,
        }}
      >
        <span
          style={{
            fontSize: 20,
            color: COLORS.textMuted,
            fontWeight: 600,
            width: 72,
          }}
        >
          神煞
        </span>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 14,
            flex: 1,
          }}
        >
          {HEXAGRAM_META.shenSha.map((ss) => {
            const isYiMa = ss.label === '驿马-申';
            const lit = isYiMa && highlightYiMa;
            return (
              <div
                key={ss.label}
                style={{
                  padding: '4px 14px',
                  borderRadius: 8,
                  fontSize: 20,
                  fontWeight: lit || ss.highlight ? 700 : 500,
                  color: lit
                    ? '#121316'
                    : ss.highlight
                      ? COLORS.red
                      : COLORS.text,
                  backgroundColor: lit
                    ? COLORS.red
                    : ss.highlight
                      ? 'rgba(217, 68, 54, 0.14)'
                      : 'rgba(255, 255, 255, 0.03)',
                  border: lit
                    ? `1.5px solid ${COLORS.red}`
                    : ss.highlight
                      ? '1px solid rgba(217, 68, 54, 0.4)'
                      : '1px solid rgba(255, 255, 255, 0.07)',
                  boxShadow: lit ? `0 0 18px ${COLORS.redGlow}` : 'none',
                }}
              >
                {ss.label}
              </div>
            );
          })}
        </div>
      </div>

      {/* Continuous subtle golden progress line along bottom edge */}
      <div
        style={{
          position: 'absolute',
          left: 18,
          right: 18,
          bottom: 0,
          height: 3,
          borderRadius: 2,
          backgroundColor: 'rgba(212, 175, 55, 0.12)',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${Math.max(0, Math.min(100, globalProgress * 100))}%`,
            height: '100%',
            backgroundColor: COLORS.gold,
            boxShadow: `0 0 8px ${COLORS.gold}`,
          }}
        />
      </div>
    </div>
  );
};
