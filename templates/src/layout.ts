export const BOARD = {
  x: 52,
  y: 364,
  width: 920,
  headerHeight: 126,
  colHeaderTop: 494,
  colHeaderHeight: 46,
  rowsTop: 548,
  rowPitch: 121,
  rowBoxHeight: 112,
  cols: {
    pos: {x: 52, w: 72, cx: 88},
    liuShen: {x: 124, w: 84, cx: 166},
    fuShen: {x: 208, w: 138, cx: 277},
    benText: {x: 346, w: 166, cx: 429},
    benYao: {x: 512, w: 138, cx: 581},
    marker: {x: 650, w: 72, cx: 686},
    bianText: {x: 722, w: 166, cx: 805},
    bianYao: {x: 888, w: 84, cx: 930},
  },
};

export function getRowTop(position: 1 | 2 | 3 | 4 | 5 | 6): number {
  return BOARD.rowsTop + (6 - position) * BOARD.rowPitch;
}

export function getRowCenterY(position: 1 | 2 | 3 | 4 | 5 | 6): number {
  return getRowTop(position) + BOARD.rowBoxHeight / 2;
}

// Anchors inside TopMetaBar matching exact rendered pill centers
export const TOP_ANCHORS = {
  jiHaiYue: {x: 690, y: 176},
  jiaYinRi: {x: 796, y: 176},
  ziChouKong: {x: 440, y: 238},
  yiMaShen: {x: 195, y: 302},
};
