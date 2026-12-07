import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {COLORS, HEXAGRAM_META, YAO_ROWS} from '../hexagramData';
import {BOARD, getRowTop} from '../layout';
import {FONT_SANS, FONT_SEAL, FONT_SERIF} from '../timeline';

export interface RowHighlight {
  color: 'gold' | 'blue' | 'red' | 'dashedBlue';
  intensity?: number;
}

export interface HexagramBoardProps {
  /** Rows to spotlight; non-listed rows dim smoothly by dimAmount */
  litRows?: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, RowHighlight>>;
  dimOthers?: boolean;
  /** Continuous 0..1 dimming intensity for smooth spotlight transitions */
  dimAmount?: number;
  /** Highlight hidden 伏神 on specific row (e.g. row 2 兄弟庚寅) */
  highlightFuShenRow?: number;
  /** Highlight 变卦 on specific row (e.g. row 1 父母甲子) */
  highlightBianRow?: number;
  /** Show power bar on 三爻 (0..1) */
  yao3Power?: number;
  /** Show 日破 red crack stamp on 五爻 (0..1 entrance) */
  riPoProgress?: number;
  /** Jitter amplitude in px for 初爻 dashed box in Scene 6 */
  yao1Jitter?: number;
  /** Transition 初爻 from dashed-void to solid gold in Scene 7 (0..1) */
  yao1Filled?: number;
  /** Highlight hexagram header titles */
  highlightBenGua?: boolean;
  highlightBianGua?: boolean;
  highlightSixClash?: boolean;
  /** Overall glow boost in Scene 8 */
  luminousAll?: boolean;
}

const YaoGlyph: React.FC<{
  type: 'yang' | 'yin';
  width: number;
  color: string;
  glow?: string;
}> = ({type, width, color, glow}) => {
  const barStyle: React.CSSProperties = {
    height: 11,
    borderRadius: 3,
    backgroundColor: color,
    boxShadow: glow ? `0 0 12px ${glow}` : 'none',
  };

  if (type === 'yang') {
    return <div style={{...barStyle, width}} />;
  }
  const segW = (width - 18) / 2;
  return (
    <div
      style={{
        width,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div style={{...barStyle, width: segW}} />
      <div style={{...barStyle, width: segW}} />
    </div>
  );
};

export const HexagramBoard: React.FC<HexagramBoardProps> = ({
  litRows = {},
  dimOthers = false,
  dimAmount,
  highlightFuShenRow,
  highlightBianRow,
  yao3Power,
  riPoProgress = 0,
  yao1Jitter = 0,
  yao1Filled = 0,
  highlightBenGua = false,
  highlightBianGua = false,
  highlightSixClash = false,
  luminousAll = false,
}) => {
  const frame = useCurrentFrame();
  const blink = 0.55 + 0.45 * Math.sin(frame * 0.25);

  return (
    <div
      style={{
        position: 'absolute',
        left: BOARD.x,
        top: BOARD.y,
        width: BOARD.width,
        height: 924,
      }}
    >
      {/* 1. Hexagram Titles Header */}
      <div
        style={{
          height: BOARD.headerHeight,
          borderRadius: 16,
          background:
            'linear-gradient(135deg, rgba(28, 30, 38, 0.94) 0%, rgba(20, 22, 28, 0.96) 100%)',
          border: `1.5px solid ${
            luminousAll ? 'rgba(212, 175, 55, 0.6)' : 'rgba(212, 175, 55, 0.28)'
          }`,
          boxShadow: luminousAll
            ? '0 0 32px rgba(212, 175, 55, 0.22)'
            : '0 10px 28px rgba(0,0,0,0.45)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          boxSizing: 'border-box',
        }}
      >
        {/* 本卦 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: dimOthers && highlightBianGua && !highlightBenGua ? 0.5 : 1,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 17,
              color: COLORS.textMuted,
              letterSpacing: 2,
              marginBottom: 2,
            }}
          >
            本卦
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 40,
              fontWeight: 800,
              color: highlightBenGua ? COLORS.gold : COLORS.text,
              textShadow: highlightBenGua
                ? `0 0 20px ${COLORS.goldGlow}`
                : 'none',
              letterSpacing: 4,
            }}
          >
            {HEXAGRAM_META.benGua.name}
          </span>
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 18,
              color: COLORS.gold,
              opacity: 0.85,
              marginTop: 2,
            }}
          >
            （{HEXAGRAM_META.benGua.sub}）
          </span>
        </div>

        {/* Center Arrow */}
        <div
          style={{
            width: 72,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: COLORS.gold,
            fontSize: 32,
            fontWeight: 700,
            opacity: 0.85,
          }}
        >
          ⟶
        </div>

        {/* 变卦 */}
        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            opacity: dimOthers && highlightBenGua && !highlightBianGua ? 0.5 : 1,
          }}
        >
          <span
            style={{
              fontFamily: FONT_SANS,
              fontSize: 17,
              color: COLORS.textMuted,
              letterSpacing: 2,
              marginBottom: 2,
            }}
          >
            变卦
          </span>
          <span
            style={{
              fontFamily: FONT_SERIF,
              fontSize: 40,
              fontWeight: 800,
              color: highlightBianGua ? COLORS.gold : COLORS.text,
              textShadow: highlightBianGua
                ? `0 0 20px ${COLORS.goldGlow}`
                : 'none',
              letterSpacing: 4,
            }}
          >
            {HEXAGRAM_META.bianGua.name}
          </span>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              marginTop: 2,
              fontFamily: FONT_SANS,
              fontSize: 18,
            }}
          >
            <span style={{color: COLORS.textMuted}}>（坤宫·四世·</span>
            <span
              style={{
                color: COLORS.red,
                fontWeight: 800,
                backgroundColor: highlightSixClash
                  ? 'rgba(217, 68, 54, 0.25)'
                  : 'transparent',
                padding: highlightSixClash ? '0 8px' : 0,
                borderRadius: 6,
                border: highlightSixClash
                  ? `1.5px solid ${COLORS.red}`
                  : 'none',
              }}
            >
              六冲
            </span>
            <span style={{color: COLORS.textMuted}}>）</span>
          </div>
        </div>
      </div>

      {/* 2. Column Labels */}
      <div
        style={{
          marginTop: 4,
          height: BOARD.colHeaderHeight,
          display: 'flex',
          alignItems: 'center',
          fontFamily: FONT_SANS,
          fontSize: 18,
          fontWeight: 600,
          color: COLORS.textMuted,
          borderBottom: '1px solid rgba(212, 175, 55, 0.16)',
        }}
      >
        <div style={{width: BOARD.cols.pos.w, textAlign: 'center'}}>爻位</div>
        <div style={{width: BOARD.cols.liuShen.w, textAlign: 'center'}}>
          六神
        </div>
        <div style={{width: BOARD.cols.fuShen.w, textAlign: 'center'}}>
          伏神
        </div>
        <div style={{width: BOARD.cols.benText.w, textAlign: 'center'}}>
          本卦六亲
        </div>
        <div style={{width: BOARD.cols.benYao.w, textAlign: 'center'}}>
          爻象
        </div>
        <div style={{width: BOARD.cols.marker.w, textAlign: 'center'}}>
          世/动
        </div>
        <div style={{width: BOARD.cols.bianText.w, textAlign: 'center'}}>
          变卦六亲
        </div>
        <div style={{width: BOARD.cols.bianYao.w, textAlign: 'center'}}>
          变爻
        </div>
      </div>

      {/* 3. Six Yao Rows */}
      {YAO_ROWS.map((row) => {
        const hl = litRows[row.position];
        const isLit = Boolean(hl);
        const effDim = typeof dimAmount === 'number' ? dimAmount : dimOthers ? 1 : 0;
        const rowOpacity = isLit ? 1 : 1 - 0.74 * effDim;
        const topOffset = getRowTop(row.position) - BOARD.y;

        let borderColor = 'rgba(255, 255, 255, 0.08)';
        let borderStyle: 'solid' | 'dashed' = 'solid';
        let borderWidth = 1.2;
        let bg = 'rgba(26, 28, 35, 0.78)';
        let boxShadow = 'none';

        if (luminousAll) {
          borderColor = 'rgba(212, 175, 55, 0.45)';
          bg = 'rgba(30, 32, 42, 0.88)';
          boxShadow = '0 0 18px rgba(212, 175, 55, 0.12)';
        }

        if (hl) {
          borderWidth = 2.5;
          if (hl.color === 'gold') {
            borderColor = COLORS.gold;
            bg = 'rgba(212, 175, 55, 0.13)';
            boxShadow = `0 0 24px ${COLORS.goldGlow}`;
          } else if (hl.color === 'blue') {
            borderColor = COLORS.blue;
            bg = 'rgba(74, 159, 216, 0.13)';
            boxShadow = `0 0 24px ${COLORS.blueGlow}`;
          } else if (hl.color === 'red') {
            borderColor = COLORS.red;
            bg = 'rgba(217, 68, 54, 0.13)';
            boxShadow = `0 0 24px ${COLORS.redGlow}`;
          } else if (hl.color === 'dashedBlue') {
            borderStyle = 'dashed';
            borderColor = `rgba(74, 159, 216, ${0.45 + 0.55 * blink})`;
            bg = `rgba(74, 159, 216, ${0.07 + 0.08 * blink})`;
            boxShadow = `0 0 18px rgba(74, 159, 216, ${0.25 * blink})`;
          }
        }

        // Special jitter on row 1 in Scene 6
        const jitterX =
          row.position === 1 && yao1Jitter > 0
            ? Math.sin(frame * 1.9) * yao1Jitter
            : 0;
        const jitterY =
          row.position === 1 && yao1Jitter > 0
            ? Math.cos(frame * 2.5) * (yao1Jitter * 0.4)
            : 0;

        // Special filled gold glow on row 1 in Scene 7
        if (row.position === 1 && yao1Filled > 0.2) {
          borderStyle = 'solid';
          borderWidth = 2.5;
          borderColor = COLORS.gold;
          bg = `rgba(212, 175, 55, ${0.12 + 0.14 * yao1Filled})`;
          boxShadow = `0 0 ${24 * yao1Filled}px ${COLORS.goldGlow}`;
        }

        const isRow5 = row.position === 5;
        const isRow3 = row.position === 3;
        const isRow2 = row.position === 2;
        const isRow1 = row.position === 1;

        const benColor =
          isRow3 && hl?.color === 'gold'
            ? COLORS.gold
            : isRow2 && hl?.color === 'blue'
              ? COLORS.blue
              : isRow1 && row.isMoving
                ? yao1Filled > 0.5
                  ? COLORS.gold
                  : COLORS.red
                : isRow5 && row.liuShen === '白虎' && hl?.color === 'red'
                  ? COLORS.red
                  : COLORS.text;

        const yaoGlyphColor =
          hl?.color === 'gold'
            ? COLORS.gold
            : hl?.color === 'blue'
              ? COLORS.blue
              : hl?.color === 'red'
                ? COLORS.red
                : row.isMoving
                  ? COLORS.red
                  : COLORS.text;

        return (
          <div
            key={row.position}
            style={{
              position: 'absolute',
              left: jitterX,
              top: topOffset + jitterY,
              width: BOARD.width,
              height: BOARD.rowBoxHeight,
              borderRadius: 12,
              borderWidth,
              borderStyle,
              borderColor,
              backgroundColor: bg,
              boxShadow,
              opacity: rowOpacity,
              display: 'flex',
              alignItems: 'center',
              fontFamily: FONT_SANS,
              boxSizing: 'border-box',
            }}
          >
            {/* 爻位 */}
            <div
              style={{
                width: BOARD.cols.pos.w,
                textAlign: 'center',
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.textMuted,
              }}
            >
              {row.positionLabel}
            </div>

            {/* 六神 */}
            <div
              style={{
                width: BOARD.cols.liuShen.w,
                textAlign: 'center',
                fontSize: 22,
                fontWeight: row.liuShen === '白虎' ? 800 : 600,
                color:
                  row.liuShen === '白虎'
                    ? COLORS.red
                    : row.liuShen === '青龙'
                      ? COLORS.blue
                      : row.liuShen === '朱雀'
                        ? '#E07A5F'
                        : COLORS.text,
              }}
            >
              {row.liuShen}
            </div>

            {/* 伏神（小号灰字） */}
            <div
              style={{
                width: BOARD.cols.fuShen.w,
                textAlign: 'center',
                fontSize: highlightFuShenRow === row.position ? 21 : 17,
                fontWeight: highlightFuShenRow === row.position ? 800 : 500,
                color:
                  highlightFuShenRow === row.position
                    ? COLORS.gold
                    : '#7E8089',
                backgroundColor:
                  highlightFuShenRow === row.position
                    ? 'rgba(212, 175, 55, 0.16)'
                    : 'transparent',
                padding: highlightFuShenRow === row.position ? '4px 4px' : 0,
                borderRadius: 6,
                border:
                  highlightFuShenRow === row.position
                    ? `1px solid ${COLORS.gold}`
                    : 'none',
              }}
            >
              {row.fuShen}
            </div>

            {/* 本卦六亲干支 */}
            <div
              style={{
                width: BOARD.cols.benText.w,
                textAlign: 'center',
                fontSize: 24,
                fontWeight:
                  isRow5 || isRow3 || isRow2 || isRow1 ? 700 : 500,
                color: benColor,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 4,
              }}
            >
              <span>{row.benText}</span>
              {/* Power bar under 三爻 官鬼辛酉 */}
              {isRow3 && typeof yao3Power === 'number' && (
                <div
                  style={{
                    width: 118,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: 'rgba(255,255,255,0.12)',
                    overflow: 'hidden',
                    border: '1px solid rgba(212,175,55,0.35)',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.round(yao3Power * 100)}%`,
                      height: '100%',
                      background:
                        yao3Power > 0.65
                          ? `linear-gradient(90deg, ${COLORS.gold}, #FFE58F)`
                          : `linear-gradient(90deg, #A37E20, ${COLORS.gold})`,
                      boxShadow: `0 0 8px ${COLORS.gold}`,
                    }}
                  />
                </div>
              )}
            </div>

            {/* 本卦爻象 */}
            <div
              style={{
                width: BOARD.cols.benYao.w,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              <YaoGlyph
                type={row.benYaoType}
                width={106}
                color={yaoGlyphColor}
                glow={hl ? borderColor : undefined}
              />
            </div>

            {/* 世应/动爻 */}
            <div
              style={{
                width: BOARD.cols.marker.w,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
              }}
            >
              {row.benMarker ? (
                <span
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 38,
                    height: 38,
                    borderRadius: row.isMoving ? '50%' : 8,
                    fontSize: row.isMoving ? 24 : 21,
                    fontWeight: 800,
                    color: row.isMoving
                      ? '#FFFFFF'
                      : row.benMarker === '世'
                        ? '#121316'
                        : COLORS.text,
                    backgroundColor: row.isMoving
                      ? COLORS.red
                      : row.benMarker === '世'
                        ? COLORS.gold
                        : 'rgba(255,255,255,0.1)',
                    boxShadow: row.isMoving
                      ? `0 0 14px ${COLORS.redGlow}`
                      : row.benMarker === '世'
                        ? `0 0 12px ${COLORS.goldGlow}`
                        : 'none',
                  }}
                >
                  {row.benMarker}
                </span>
              ) : null}
            </div>

            {/* 变卦六亲干支 */}
            <div
              style={{
                width: BOARD.cols.bianText.w,
                textAlign: 'center',
                fontSize: 23,
                fontWeight:
                  highlightBianRow === row.position || isRow1 ? 700 : 500,
                color:
                  highlightBianRow === row.position
                    ? COLORS.gold
                    : isRow1
                      ? '#E8D595'
                      : COLORS.textMuted,
                backgroundColor:
                  highlightBianRow === row.position
                    ? 'rgba(212, 175, 55, 0.18)'
                    : 'transparent',
                padding: highlightBianRow === row.position ? '6px 4px' : 0,
                borderRadius: 8,
                border:
                  highlightBianRow === row.position
                    ? `1.5px solid ${COLORS.gold}`
                    : 'none',
              }}
            >
              {row.bianText}
            </div>

            {/* 变爻象 + 变卦世应 */}
            <div
              style={{
                width: BOARD.cols.bianYao.w,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <YaoGlyph
                type={row.bianYaoType}
                width={44}
                color={
                  highlightBianRow === row.position
                    ? COLORS.gold
                    : COLORS.textMuted
                }
              />
              {row.bianMarker ? (
                <span
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    color:
                      row.bianMarker === '世' ? COLORS.gold : COLORS.blue,
                  }}
                >
                  {row.bianMarker}
                </span>
              ) : null}
            </div>

            {/* 日破 Stamp Overlay on 五爻 */}
            {isRow5 && riPoProgress > 0.01 && (
              <div
                style={{
                  position: 'absolute',
                  right: 290,
                  top: 16,
                  transform: `scale(${interpolate(
                    riPoProgress,
                    [0, 0.5, 1],
                    [2.4, 0.95, 1],
                  )}) rotate(-12deg)`,
                  opacity: Math.min(1, riPoProgress * 1.5),
                  border: `3.5px solid ${COLORS.red}`,
                  borderRadius: 8,
                  padding: '3px 12px',
                  backgroundColor: 'rgba(18, 19, 22, 0.95)',
                  color: COLORS.red,
                  fontFamily: FONT_SANS,
                  fontSize: 28,
                  fontWeight: 900,
                  letterSpacing: 3,
                  boxShadow: `0 0 22px ${COLORS.redGlow}`,
                  pointerEvents: 'none',
                }}
              >
                日破
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
