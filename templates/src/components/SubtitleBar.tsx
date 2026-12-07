import React from 'react';
import {COLORS} from '../hexagramData';
import {FONT_SANS, SubtitleCue} from '../timeline';

interface SubtitleBarProps {
  cues: SubtitleCue[];
  sceneTimeSec: number;
}

const KEYWORDS: Array<{word: string; color: string}> = [
  {word: '出空填实', color: COLORS.gold},
  {word: '父母甲子', color: COLORS.gold},
  {word: '寅亥相合', color: COLORS.gold},
  {word: '寅申相冲', color: COLORS.red},
  {word: '金去生水', color: COLORS.gold},
  {word: '同气相助', color: COLORS.blue},
  {word: '土生金', color: COLORS.gold},
  {word: '子丑相合', color: COLORS.gold},
  {word: '子丑空', color: COLORS.blue},
  {word: '父母亥水', color: COLORS.blue},
  {word: '父母爻', color: COLORS.gold},
  {word: '驿马星', color: COLORS.red},
  {word: '日破', color: COLORS.red},
  {word: '六冲', color: COLORS.red},
  {word: '白虎', color: COLORS.red},
  {word: '伏神', color: COLORS.gold},
  {word: '驿马', color: COLORS.red},
  {word: '旬空', color: COLORS.blue},
  {word: '子时', color: COLORS.gold},
  {word: '示例日', color: COLORS.gold},
  {word: '酉金', color: COLORS.gold},
  {word: '亥水', color: COLORS.blue},
  {word: '亥月', color: COLORS.blue},
  {word: '丑土', color: COLORS.gold},
  {word: '寅木', color: COLORS.gold},
  {word: '申金', color: COLORS.red},
  {word: '大壮', color: COLORS.red},
  {word: '恒', color: COLORS.gold},
];

function renderHighlightedText(text: string): React.ReactNode {
  const pattern = new RegExp(
    `(${KEYWORDS.map((k) => k.word).join('|')})`,
    'g',
  );
  const parts = text.split(pattern);
  return parts.map((part, idx) => {
    const match = KEYWORDS.find((k) => k.word === part);
    if (match) {
      return (
        <span
          key={idx}
          style={{
            color: match.color,
            fontWeight: 900,
          }}
        >
          {part}
        </span>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Split long subtitle line into 2 visually balanced lines without leaving
 * 1-3 character orphan lines on the bottom.
 */
function balanceLines(text: string): string[] {
  if (text.length <= 21) return [text];

  const mid = Math.floor(text.length / 2);
  // Look for natural punctuation near middle first
  const punct = new Set(['，', '。', '！', '？', '、', '；', '：', '—']);
  let bestIdx = -1;
  let bestDist = 999;
  for (let i = 7; i <= text.length - 6; i++) {
    if (punct.has(text[i - 1])) {
      // Never split in the middle of a double em-dash '——'
      if (text[i - 1] === '—' && text[i] === '—') continue;
      const dist = Math.abs(i - mid);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
  }
  if (bestIdx !== -1 && bestDist <= 7) {
    return [text.slice(0, bestIdx), text.slice(bestIdx)];
  }
  // Avoid splitting right before closing quote or punctuation
  let splitAt = mid;
  while (
    splitAt < text.length - 4 &&
    (punct.has(text[splitAt]) || text[splitAt] === '」')
  ) {
    splitAt++;
  }
  return [text.slice(0, splitAt), text.slice(splitAt)];
}

export const SubtitleBar: React.FC<SubtitleBarProps> = ({
  cues,
  sceneTimeSec,
}) => {
  const active = cues.find(
    (c) => sceneTimeSec >= c.startOffsetSec && sceneTimeSec <= c.endOffsetSec,
  );

  if (!active) return null;

  const lines = balanceLines(active.text);

  return (
    <div
      style={{
        position: 'absolute',
        left: 52,
        top: 1546,
        width: 920,
        height: 150,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          backgroundColor: 'rgba(13, 14, 19, 0.94)',
          border: '1.5px solid rgba(212, 175, 55, 0.34)',
          borderRadius: 16,
          padding: '14px 28px',
          boxShadow: '0 10px 28px rgba(0,0,0,0.75)',
          maxWidth: '100%',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONT_SANS,
            fontSize: 34,
            fontWeight: 700,
            lineHeight: 1.44,
            color: COLORS.text,
            textShadow: '0 2px 6px rgba(0,0,0,0.9)',
            letterSpacing: 0.5,
          }}
        >
          {lines.map((ln, idx) => (
            <div key={idx}>{renderHighlightedText(ln)}</div>
          ))}
        </div>
      </div>
    </div>
  );
};
