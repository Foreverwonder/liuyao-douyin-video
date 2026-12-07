export interface YaoRow {
  /** 1 = 初爻 (bottom) ... 6 = 六爻 (top) */
  position: 1 | 2 | 3 | 4 | 5 | 6;
  /** Label from top to bottom */
  positionLabel: string;
  /** 六神 */
  liuShen: string;
  /** 伏神（小号灰字） */
  fuShen: string;
  /** 本卦六亲干支 */
  benText: string;
  /** 本卦爻象: 'yang' = ———, 'yin' = - - */
  benYaoType: 'yang' | 'yin';
  /** 世应/动爻 */
  benMarker: string;
  /** Whether this line is moving (×) */
  isMoving: boolean;
  /** 变卦六亲干支 */
  bianText: string;
  /** 变爻象 */
  bianYaoType: 'yang' | 'yin';
  /** 变卦世应 */
  bianMarker: string;
}

export const HEXAGRAM_META = {
  title: '《这卦准得像照着剧本演！一次公务员考试的六爻复盘》',
  shortTitle: '一次公考的六爻复盘',
  dateText: '2026年12月6日（十月廿八）19:54',
  ganZhi: [
    {label: '示例年', highlight: false},
    {label: '示例月', highlight: true},
    {label: '示例日', highlight: true},
    {label: '甲戌时', highlight: false},
  ],
  xunKong: [
    {label: '寅卯空', isRiKong: false},
    {label: '辰巳空', isRiKong: false},
    {label: '子丑空', isRiKong: true},
    {label: '申酉空', isRiKong: false},
  ],
  shenSha: [
    {label: '驿马-申', highlight: true},
    {label: '桃花-卯', highlight: false},
    {label: '日禄-寅', highlight: false},
    {label: '文昌-巳', highlight: false},
  ],
  benGua: {
    name: '雷风恒',
    sub: '震宫·三世',
  },
  bianGua: {
    name: '雷天大壮',
    sub: '坤宫·四世·六冲',
    isSixClash: true,
  },
};

/** Ordered top-to-bottom: 六爻 to 初爻 */
export const YAO_ROWS: YaoRow[] = [
  {
    position: 6,
    positionLabel: '六爻',
    liuShen: '玄武',
    fuShen: '兄弟辛卯',
    benText: '妻财庚戌',
    benYaoType: 'yin',
    benMarker: '应',
    isMoving: false,
    bianText: '妻财庚戌',
    bianYaoType: 'yin',
    bianMarker: '',
  },
  {
    position: 5,
    positionLabel: '五爻',
    liuShen: '白虎',
    fuShen: '子孙辛巳',
    benText: '官鬼庚申',
    benYaoType: 'yin',
    benMarker: '',
    isMoving: false,
    bianText: '官鬼庚申',
    bianYaoType: 'yin',
    bianMarker: '',
  },
  {
    position: 4,
    positionLabel: '四爻',
    liuShen: '腾蛇',
    fuShen: '妻财辛未',
    benText: '子孙庚午',
    benYaoType: 'yang',
    benMarker: '',
    isMoving: false,
    bianText: '子孙庚午',
    bianYaoType: 'yang',
    bianMarker: '世',
  },
  {
    position: 3,
    positionLabel: '三爻',
    liuShen: '勾陈',
    fuShen: '妻财庚辰',
    benText: '官鬼辛酉',
    benYaoType: 'yang',
    benMarker: '世',
    isMoving: false,
    bianText: '妻财甲辰',
    bianYaoType: 'yang',
    bianMarker: '',
  },
  {
    position: 2,
    positionLabel: '二爻',
    liuShen: '朱雀',
    fuShen: '兄弟庚寅',
    benText: '父母辛亥',
    benYaoType: 'yang',
    benMarker: '',
    isMoving: false,
    bianText: '兄弟甲寅',
    bianYaoType: 'yang',
    bianMarker: '',
  },
  {
    position: 1,
    positionLabel: '初爻',
    liuShen: '青龙',
    fuShen: '父母庚子',
    benText: '妻财辛丑',
    benYaoType: 'yin',
    benMarker: '×',
    isMoving: true,
    bianText: '父母甲子',
    bianYaoType: 'yang',
    bianMarker: '应',
  },
];

export const COLORS = {
  bg: '#121316',
  panel: '#1A1C22',
  panelBorder: 'rgba(212, 175, 55, 0.22)',
  text: '#EFECE6',
  textMuted: '#9A978F',
  gold: '#D4AF37',
  goldGlow: 'rgba(212, 175, 55, 0.45)',
  red: '#D94436',
  redGlow: 'rgba(217, 68, 54, 0.45)',
  blue: '#4A9FD8',
  blueGlow: 'rgba(74, 159, 216, 0.45)',
};
