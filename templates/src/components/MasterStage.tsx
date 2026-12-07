import React from 'react';
import {
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {CameraKeyframe, getCameraTransform} from '../camera';
import {COLORS} from '../hexagramData';
import {BOARD, getRowCenterY, TOP_ANCHORS} from '../layout';
import {
  FONT_SANS,
  FONT_SEAL,
  FONT_SERIF,
  SCENES,
  TOTAL_DURATION_FRAMES,
} from '../timeline';
import {BackgroundLayer} from './BackgroundLayer';
import {HexagramBoard, RowHighlight} from './HexagramBoard';
import {EventBannerCard, RealityCardSlot} from './RealityCardSlot';
import {SubtitleBar} from './SubtitleBar';
import {
  BrushCircle,
  CalloutTag,
  CurvedEnergyArrow,
  GoldWatchBadge,
  LightningStrike,
  VintageClockOverlay,
} from './SvgEffects';
import {TopMetaBar} from './TopMetaBar';

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

const S = SCENES.map((sc) => sc.startSec);
const TOTAL_SEC = TOTAL_DURATION_FRAMES / 30;

// Continuous single-take camera trajectory across the entire video (zero jump-cuts!)
const GLOBAL_CAMERA_KEYFRAMES: CameraKeyframe[] = [
  // Scene 1: board shifted left for 3 cards, then glide smoothly to center
  {t: 0.0, x: 745, y: 685, zoom: 0.72},
  {t: S[0] + 10.8, x: 745, y: 685, zoom: 0.72},
  {t: S[0] + 12.5, x: 512, y: 685, zoom: 1.0},

  // Scene 2: 三爻 -> 示例月 -> 三爻 -> 二爻 -> 初爻 -> wide 子丑空
  {t: S[1] + 4.0, x: 512, y: 685, zoom: 1.0},
  {t: S[1] + 5.2, x: 500, y: 940, zoom: 1.42},
  {t: S[1] + 8.1, x: 500, y: 940, zoom: 1.42},
  {t: S[1] + 9.4, x: 665, y: 215, zoom: 1.42},
  {t: S[1] + 13.1, x: 665, y: 215, zoom: 1.42},
  {t: S[1] + 14.3, x: 500, y: 940, zoom: 1.38},
  {t: S[1] + 17.9, x: 500, y: 940, zoom: 1.38},
  {t: S[1] + 19.1, x: 500, y: 1065, zoom: 1.42},
  {t: S[1] + 26.3, x: 500, y: 1065, zoom: 1.42},
  {t: S[1] + 27.5, x: 500, y: 1155, zoom: 1.42},
  {t: S[1] + 32.7, x: 500, y: 1155, zoom: 1.42},
  {t: S[1] + 34.1, x: 512, y: 685, zoom: 1.0},

  // Scene 3: stay wide smoothly across boundary -> zoom header -> 二爻 伏神 -> wide 示例日
  {t: S[2] + 1.2, x: 512, y: 685, zoom: 1.0},
  {t: S[2] + 3.1, x: 512, y: 445, zoom: 1.35},
  {t: S[2] + 10.1, x: 512, y: 445, zoom: 1.35},
  {t: S[2] + 11.5, x: 430, y: 1085, zoom: 1.46},
  {t: S[2] + 21.1, x: 430, y: 1085, zoom: 1.46},
  {t: S[2] + 22.5, x: 512, y: 685, zoom: 1.02},

  // Scene 4: stay wide -> zoom 驿马-申 & 示例日 -> track lightning down to 五爻 -> pull wide
  {t: S[3] + 4.9, x: 512, y: 685, zoom: 1.02},
  {t: S[3] + 6.1, x: 485, y: 230, zoom: 1.35},
  {t: S[3] + 11.5, x: 485, y: 230, zoom: 1.35},
  {t: S[3] + 12.7, x: 512, y: 615, zoom: 1.08},
  {t: S[3] + 14.2, x: 500, y: 725, zoom: 1.38},
  {t: S[3] + 19.5, x: 500, y: 725, zoom: 1.38},
  {t: S[3] + 20.9, x: 512, y: 685, zoom: 1.04},

  // Scene 5: zoom 五爻 日破 -> glide down to 三爻 + watch
  {t: S[4] + 3.3, x: 512, y: 685, zoom: 1.04},
  {t: S[4] + 4.5, x: 495, y: 725, zoom: 1.42},
  {t: S[4] + 15.5, x: 495, y: 725, zoom: 1.42},
  {t: S[4] + 16.9, x: 540, y: 895, zoom: 1.36},
  {t: S[5] - 0.3, x: 540, y: 895, zoom: 1.36},

  // Scene 6: smoothly pull wide from Scene 5 -> zoom 六冲 -> pan down to 二爻 & 初爻
  {t: S[5] + 1.4, x: 512, y: 685, zoom: 1.02},
  {t: S[5] + 5.1, x: 512, y: 685, zoom: 1.02},
  {t: S[5] + 6.4, x: 730, y: 445, zoom: 1.44},
  {t: S[5] + 13.7, x: 730, y: 445, zoom: 1.44},
  {t: S[5] + 15.1, x: 512, y: 1125, zoom: 1.28},
  {t: S[6] - 0.4, x: 512, y: 1125, zoom: 1.28},

  // Scene 7: smoothly pull wide for clock -> zoom 初爻 -> wide 出空填实 -> track 土生金 -> 父母甲子
  {t: S[6] + 1.2, x: 512, y: 685, zoom: 1.0},
  {t: S[6] + 15.9, x: 512, y: 685, zoom: 1.0},
  {t: S[6] + 17.1, x: 565, y: 1185, zoom: 1.40},
  {t: S[6] + 21.1, x: 565, y: 1185, zoom: 1.40},
  {t: S[6] + 22.5, x: 512, y: 685, zoom: 1.0},
  {t: S[6] + 28.1, x: 512, y: 685, zoom: 1.0},
  {t: S[6] + 29.5, x: 525, y: 1030, zoom: 1.26},
  {t: S[6] + 33.5, x: 525, y: 1030, zoom: 1.26},
  {t: S[6] + 34.7, x: 640, y: 1065, zoom: 1.28},
  {t: S[7] - 0.2, x: 640, y: 1065, zoom: 1.28},

  // Scene 8: smoothly pull back to full luminous board
  {t: S[7] + 1.6, x: 512, y: 685, zoom: 1.0},
];

export const MasterStage: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const gT = frame / fps; // global time in seconds (continuous!)

  // Determine current scene index
  let sceneIndex = 0;
  for (let i = 0; i < SCENES.length; i++) {
    if (gT >= SCENES[i].startSec) sceneIndex = i;
  }
  const scene = SCENES[sceneIndex];
  const t = gT - scene.startSec;

  const sGlobal = (startSec: number, durSec = 0.5) =>
    clamp01((gT - startSec) / durSec);

  const s = (startSec: number, durSec = 0.5) =>
    clamp01((t - startSec) / durSec);

  const sprAt = (globalStartSec: number, damping = 15) =>
    spring({
      frame: Math.max(0, frame - Math.round(globalStartSec * fps)),
      fps,
      config: {damping, stiffness: 135, mass: 0.9},
    });

  const spr = (localStartSec: number, damping = 15) =>
    sprAt(scene.startSec + localStartSec, damping);

  // Smoothly crossfade reality card near scene boundaries (no harsh blink!)
  const sceneDur = scene.durationSec;
  const edgeFadeIn = clamp01(t / 0.28);
  const edgeFadeOut =
    sceneIndex === SCENES.length - 1 ? 1 : clamp01((sceneDur - t) / 0.28);
  const cardCrossfade = Math.min(edgeFadeIn, edgeFadeOut);

  // Smooth continuous dimAmount (0 = full bright, 1 = spotlight mode)
  const dimIn2 = sGlobal(S[1] + 3.8, 0.55);
  const dimOut2 = 1 - sGlobal(S[2] - 0.3, 0.55);
  const dimIn3b = sGlobal(S[2] + 10.1, 0.55);
  const dimOut5 = 1 - sGlobal(S[5] - 0.1, 0.65);
  const dimIn6b = sGlobal(S[5] + 13.8, 0.55);
  const dimOut6 = 1 - sGlobal(S[6] - 0.2, 0.65);
  const dimIn7b = sGlobal(S[6] + 15.8, 0.55);
  const dimOut7 = 1 - sGlobal(S[7] - 0.2, 0.85);

  let dimAmount = 0;
  if (gT < S[2] - 0.3) {
    dimAmount = dimIn2;
  } else if (gT < S[2] + 10.1) {
    dimAmount = dimOut2;
  } else if (gT < S[5] - 0.1) {
    dimAmount = dimIn3b;
  } else if (gT < S[5] + 13.8) {
    dimAmount = Math.max(dimOut5, sGlobal(S[5] + 5.8, 0.5) * 0.65);
  } else if (gT < S[6] - 0.2) {
    dimAmount = Math.max(0.65, dimIn6b);
  } else if (gT < S[6] + 15.8) {
    dimAmount = dimOut6;
  } else if (gT < S[7] - 0.2) {
    dimAmount = dimIn7b;
  } else {
    dimAmount = dimOut7;
  }

  // Defaults
  let highlightHaiYue = false;
  let highlightYinRi = false;
  let highlightZiChouKong = false;
  let ziChouFilled = 0;
  let highlightYiMa = false;

  let litRows: Partial<Record<1 | 2 | 3 | 4 | 5 | 6, RowHighlight>> = {};
  let highlightFuShenRow: number | undefined;
  let highlightBianRow: number | undefined;
  let yao3Power: number | undefined;
  let riPoProgress = 0;
  let yao1Jitter = 0;
  let yao1Filled = 0;
  let highlightBenGua = false;
  let highlightBianGua = false;
  let highlightSixClash = false;
  let luminousAll = false;
  let climaxGlow = 0;

  let boardIntroTransform = 'none';
  let boardOpacity = 1;
  let cameraShakeX = 0;
  let cameraShakeY = 0;

  let realityCard: React.ReactNode = null;
  let worldSvgOverlay: React.ReactNode = null;
  let worldHtmlOverlay: React.ReactNode = null;
  let stageHudOverlay: React.ReactNode = null;

  // Sticky persistent state once unlocked across story!
  if (gT >= S[6] + 21.9) {
    ziChouFilled = sGlobal(S[6] + 21.9, 0.9);
  }
  if (gT >= S[6] + 25.7) {
    yao1Filled = sGlobal(S[6] + 25.7, 0.85);
  }

  // =========================================================================
  // SCENE 1
  // =========================================================================
  if (sceneIndex === 0) {
    const enter = spr(0, 16);
    const tiltX = interpolate(enter, [0, 1], [12, 0]);
    const tiltY = interpolate(enter, [0, 1], [-10, 0]);
    boardOpacity = interpolate(enter, [0, 0.35], [0, 1], {
      extrapolateRight: 'clamp',
    });
    boardIntroTransform = `perspective(1400px) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

    const c1 = spr(0.5);
    const c2 = spr(2.9);
    const c3 = spr(7.9);
    const compactP = s(11.2, 0.7);

    const hooks = [
      {p: c1, num: '①', text: '突击一周去考公', sub: '朋友压箱底真传', accent: COLORS.gold},
      {p: c2, num: '②', text: '赶车快过导航30分', sub: '驿马相冲狂奔', accent: COLORS.red},
      {p: c3, num: '③', text: '凌晨12:30找回挂件', sub: '子时出空填实', accent: COLORS.blue},
    ];

    if (compactP < 0.99) {
      stageHudOverlay = (
        <div
          style={{
            position: 'absolute',
            right: 54,
            top: 410,
            width: 318,
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            opacity: 1 - compactP,
            zIndex: 35,
          }}
        >
          {hooks.map((h, i) => (
            <div
              key={i}
              style={{
                borderRadius: 14,
                background: '#15171F',
                border: `2px solid ${h.accent}`,
                boxShadow: `0 12px 28px rgba(0,0,0,0.85), 0 0 18px ${h.accent}33`,
                padding: '16px 18px',
                transform: `translateX(${(1 - h.p) * 120}px) scale(${0.92 + 0.08 * h.p})`,
                opacity: h.p,
                fontFamily: FONT_SANS,
              }}
            >
              <div
                style={{
                  fontSize: 23,
                  fontWeight: 900,
                  color: h.accent,
                  marginBottom: 4,
                }}
              >
                {h.num} {h.text}
              </div>
              <div style={{fontSize: 18, color: COLORS.textMuted}}>{h.sub}</div>
            </div>
          ))}
        </div>
      );
    }

    if (compactP > 0.05) {
      realityCard = (
        <div
          style={{
            width: '100%',
            display: 'flex',
            gap: 12,
            opacity: compactP * cardCrossfade,
          }}
        >
          {hooks.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                borderRadius: 12,
                background: '#15171F',
                border: `1.5px solid ${h.accent}`,
                padding: '12px 14px',
              }}
            >
              <div
                style={{
                  fontSize: 19,
                  fontWeight: 800,
                  color: h.accent,
                  marginBottom: 4,
                }}
              >
                {h.num} {h.text}
              </div>
              <div style={{fontSize: 17, color: COLORS.textMuted}}>{h.sub}</div>
            </div>
          ))}
        </div>
      );
    } else {
      realityCard = (
        <EventBannerCard
          tag="真实复盘"
          title="现实小事，如何像剧本一样对上卦象？"
          subtitle="雷风恒 ⟶ 雷天大壮 · 一幕幕拼出完整逻辑链"
          accent="gold"
          opacity={spr(0.7) * cardCrossfade}
        />
      );
    }
  }

  // =========================================================================
  // SCENE 2
  // =========================================================================
  if (sceneIndex === 1) {
    const step3 = t >= 4.2;
    const stepHai = t >= 8.2 && t < 14.2;
    const step2 = t >= 18.1;
    const step1 = t >= 26.5;
    const stepVoid = t >= 32.9;

    if (step3) {
      litRows[3] = {color: 'gold'};
      yao3Power = 0.28;
    }
    if (stepHai || step2) highlightHaiYue = true;
    if (step2) litRows[2] = {color: 'blue'};
    if (step1) litRows[1] = {color: 'dashedBlue'};
    if (stepVoid) highlightZiChouKong = true;

    const linkP = s(33.1, 0.9);
    worldSvgOverlay = stepVoid ? (
      <CurvedEnergyArrow
        x1={TOP_ANCHORS.ziChouKong.x}
        y1={TOP_ANCHORS.ziChouKong.y + 20}
        cx={88}
        cy={720}
        x2={BOARD.cols.benText.cx - 48}
        y2={getRowCenterY(1)}
        progress={linkP}
        color={COLORS.blue}
        dashed
        strokeWidth={4}
        label="旬空 · 悬在半空"
        labelX={215}
        labelY={690}
      />
    ) : null;

    worldHtmlOverlay = (
      <>
        {stepHai && (
          <CalloutTag
            x={690}
            y={252}
            text="亥月水当令 · 金去生水耗元气"
            color={COLORS.blue}
            opacity={spr(8.4)}
            align="center"
          />
        )}
        {step3 && !stepHai && t < 18.2 && (
          <CalloutTag
            x={512}
            y={getRowCenterY(4) + 12}
            text="主角本人(酉金) · 被水泄气 ＋ 复习短 = 偏弱"
            color={COLORS.gold}
            opacity={spr(4.5)}
            align="center"
          />
        )}
        {step2 && t < 26.7 && (
          <CalloutTag
            x={512}
            y={getRowCenterY(3) + 12}
            text="试卷成绩(亥水) · 亥月同气相助 = 极旺"
            color={COLORS.blue}
            opacity={spr(18.3)}
            align="center"
          />
        )}
        {step1 && !stepVoid && (
          <CalloutTag
            x={512}
            y={getRowCenterY(2) + 12}
            text="唯一动爻(丑土) · 土生金托底，但落入旬空"
            color={COLORS.blue}
            opacity={spr(26.7)}
            align="center"
          />
        )}
      </>
    );

    realityCard = (
      <EventBannerCard
        tag={stepVoid ? '核心悬念' : '基础原理'}
        title={
          stepVoid
            ? '底牌「丑土」能土生金，却落在「子丑空」悬在半空'
            : step2
              ? '二爻「亥水」逢亥月主场，同气相助旺到极点'
              : '为什么「酉金」偏弱？金去生水消耗元气，遇亥月泄气'
        }
        subtitle={
          stepVoid
            ? '牌在手里，此刻还没兑现——后面能不能填实？'
            : '用最白话的五行生克，一眼看穿全局强弱'
        }
        accent={stepVoid || step2 ? 'blue' : 'gold'}
        opacity={cardCrossfade}
      />
    );
  }

  // =========================================================================
  // SCENE 3
  // =========================================================================
  if (sceneIndex === 2) {
    const phaseTwo = t >= 10.3;
    const showRiLink = t >= 21.3;

    if (!phaseTwo) {
      highlightBenGua = true;
      highlightBianGua = t >= 6.7;
    } else {
      litRows[2] = {color: 'gold'};
      highlightFuShenRow = 2;
      highlightYinRi = showRiLink;
    }

    const cBen = s(3.9, 0.6);
    const arrGua = s(6.5, 0.6);
    const arcHe = s(17.2, 0.85);
    const arcRi = s(22.2, 0.8);

    worldSvgOverlay = (
      <>
        {!phaseTwo && (
          <>
            <BrushCircle
              cx={264}
              cy={424}
              rx={116}
              ry={44}
              progress={cBen}
              color={COLORS.red}
            />
            <CurvedEnergyArrow
              x1={385}
              y1={420}
              cx={512}
              cy={375}
              x2={645}
              y2={420}
              progress={arrGua}
              color={COLORS.gold}
            />
          </>
        )}
        {phaseTwo && (
          <>
            <CurvedEnergyArrow
              x1={BOARD.cols.fuShen.cx}
              y1={getRowCenterY(2) + 28}
              cx={353}
              cy={getRowCenterY(2) + 106}
              x2={BOARD.cols.benText.cx}
              y2={getRowCenterY(2) + 28}
              progress={arcHe}
              color={COLORS.gold}
              strokeWidth={5}
              label="寅亥相合"
              labelX={353}
              labelY={getRowCenterY(2) + 94}
            />
            {showRiLink && (
              <CurvedEnergyArrow
                x1={TOP_ANCHORS.jiaYinRi.x}
                y1={TOP_ANCHORS.jiaYinRi.y + 22}
                cx={720}
                cy={640}
                x2={BOARD.cols.fuShen.cx + 30}
                y2={getRowCenterY(2) - 24}
                progress={arcRi}
                color={COLORS.gold}
                dashed
                strokeWidth={3.5}
              />
            )}
          </>
        )}
      </>
    );

    worldHtmlOverlay = (
      <>
        {!phaseTwo && cBen > 0.3 && (
          <CalloutTag
            x={264}
            y={516}
            text="朋友多年积累"
            color={COLORS.red}
            opacity={s(4.1, 0.35)}
            align="center"
          />
        )}
        {!phaseTwo && arrGua > 0.3 && (
          <CalloutTag
            x={754}
            y={516}
            text="她的一周猛冲"
            color={COLORS.gold}
            opacity={s(6.9, 0.35)}
            align="center"
          />
        )}
        {phaseTwo && (
          <CalloutTag
            x={460}
            y={getRowCenterY(3) + 12}
            text="伏神(暗线)：朋友「寅木」藏在试卷「亥水」下"
            color={COLORS.gold}
            opacity={spr(11.9)}
            align="center"
          />
        )}
      </>
    );

    realityCard = (
      <EventBannerCard
        tag="逻辑①"
        title={
          phaseTwo
            ? '前辈干货精准合进考卷（伏神寅木 ✚ 亥水 = 寅亥相合）'
            : '考前获多年备考朋友压箱底真传，突击一周'
        }
        subtitle={
          phaseTwo
            ? '「伏神」是藏在后台的暗线，又逢「示例日」重合，像钥匙插进锁孔'
            : '本卦「恒」表长久积累 ⟶ 变卦「大壮」表一周猛冲'
        }
        accent="gold"
        opacity={cardCrossfade}
      />
    );
  }

  // =========================================================================
  // SCENE 4
  // =========================================================================
  if (sceneIndex === 3) {
    litRows[5] = {color: 'red'};
    highlightYiMa = t >= 5.2;
    highlightYinRi = t >= 9.9;

    const boltP = s(12.1, 0.8);
    const flipP = s(20.3, 0.65);
    const flipped = flipP > 0.5;
    const rotX = flipped
      ? interpolate(flipP, [0.5, 1], [-90, 0])
      : interpolate(flipP, [0, 0.5], [0, 90]);

    worldSvgOverlay = (
      <LightningStrike
        x1={TOP_ANCHORS.yiMaShen.x + 15}
        y1={TOP_ANCHORS.yiMaShen.y + 18}
        x2={BOARD.cols.benText.cx - 25}
        y2={getRowCenterY(5)}
        progress={boltP}
        frame={frame}
      />
    );

    worldHtmlOverlay = (
      <>
        {t >= 5.7 && t < 12.1 && (
          <CalloutTag
            x={480}
            y={356}
            text="驿马星(速度) = 申金，遇「示例日」正面相撞"
            color={COLORS.red}
            opacity={spr(5.9)}
            align="center"
          />
        )}
        {t >= 13.1 && (
          <CalloutTag
            x={512}
            y={getRowCenterY(6) + 12}
            text="寅申相冲 · 马星逢冲必然狂奔"
            color={COLORS.gold}
            opacity={spr(13.3)}
            align="center"
          />
        )}
      </>
    );

    realityCard = (
      <EventBannerCard
        tag={flipped ? '考场映射' : '逻辑②'}
        title={
          flipped
            ? '考场做题节奏极快、丝毫没卡壳'
            : '赶车硬生生比高德导航快出 30 分钟'
        }
        subtitle={
          flipped
            ? '马星狂奔 ＋ 变卦「大壮」气势极猛，全程一路顺畅'
            : '「驿马」代表奔跑与速度，寅日正冲申金，不动则已一冲狂奔'
        }
        accent={flipped ? 'gold' : 'red'}
        opacity={cardCrossfade}
        rotateX={rotX}
      />
    );
  }

  // =========================================================================
  // SCENE 5
  // =========================================================================
  if (sceneIndex === 4) {
    litRows[5] = {color: 'red'};
    if (t >= 16.2) litRows[3] = {color: 'gold'};

    riPoProgress = s(11.1, 0.45);
    if (t >= 11.1 && t <= 11.6) {
      const decay = 1 - (t - 11.1) / 0.5;
      cameraShakeX = Math.sin(frame * 3.1) * 7 * decay;
      cameraShakeY = Math.cos(frame * 2.7) * 5 * decay;
    }

    const watchIn = spr(17.1);
    const beamP = s(20.3, 0.9);
    yao3Power =
      t < 20.3
        ? 0.28
        : interpolate(beamP, [0, 1], [0.28, 0.78], {
            extrapolateRight: 'clamp',
          });

    worldSvgOverlay =
      t >= 20.2 ? (
        <CurvedEnergyArrow
          x1={735}
          y1={846}
          cx={635}
          cy={896}
          x2={BOARD.cols.benText.cx + 78}
          y2={getRowCenterY(3)}
          progress={beamP}
          color={COLORS.gold}
          strokeWidth={5}
        />
      ) : null;

    worldHtmlOverlay = (
      <>
        {t >= 3.9 && t < 15.9 && (
          <CalloutTag
            x={500}
            y={getRowCenterY(6) + 12}
            text="五爻 = 考场秩序与对手 · 白虎临申被寅日撞破"
            color={COLORS.red}
            opacity={spr(4.1)}
            align="center"
          />
        )}
        {t >= 17.1 && (
          <GoldWatchBadge
            x={820}
            y={815}
            opacity={watchIn}
            scale={0.76 + 0.12 * watchIn}
          />
        )}
        {t >= 21.1 && (
          <CalloutTag
            x={520}
            y={getRowCenterY(2) - 10}
            text="金属圆形属金 · 及时给主角「酉金」补血"
            color={COLORS.gold}
            opacity={spr(21.1)}
            align="center"
          />
        )}
      </>
    );

    realityCard = (
      <EventBannerCard
        tag="逻辑③"
        title={
          t >= 15.9
            ? '考场居然没钟！朋友提前提醒带了手表'
            : '白虎临五爻被寅日撞成「日破」，突发状况打乱对手节奏'
        }
        subtitle={
          t >= 15.9
            ? '圆形金属手表正好属金，直接给偏弱的「酉金」补上一口防慌金气'
            : '五爻代表考场秩序与强力对手，日破代表节奏被撞散'
        }
        accent={t >= 15.9 ? 'gold' : 'red'}
        opacity={cardCrossfade}
      />
    );
  }

  // =========================================================================
  // SCENE 6
  // =========================================================================
  if (sceneIndex === 5) {
    if (t >= 13.8) {
      litRows[2] = {color: 'blue'};
      litRows[1] = {color: 'dashedBlue'};
    }
    highlightSixClash = true;
    yao1Jitter = t >= 19.2 ? 5.0 : 0;

    const circleClash = s(6.3, 0.55);
    const showSplit = t >= 13.8;

    worldSvgOverlay = (
      <BrushCircle
        cx={790}
        cy={464}
        rx={34}
        ry={18}
        progress={circleClash}
        color={COLORS.red}
        strokeWidth={4.5}
      />
    );

    worldHtmlOverlay = (
      <>
        {t >= 6.7 && t < 14.3 && (
          <CalloutTag
            x={730}
            y={522}
            text="六冲 = 整盘剧烈碰撞，容易把虚弱的东西冲散"
            color={COLORS.red}
            opacity={spr(6.9)}
            align="center"
          />
        )}
        {t >= 15.3 && (
          <CalloutTag
            x={512}
            y={getRowCenterY(3) + 12}
            text="二爻「父母亥水」极旺冲不散 · 初爻「丑土」旬空怕冲丢"
            color={COLORS.blue}
            opacity={spr(15.5)}
            align="center"
          />
        )}
      </>
    );

    realityCard = showSplit ? (
      <div
        style={{
          width: '100%',
          display: 'flex',
          gap: 16,
          opacity: cardCrossfade * s(13.8, 0.45),
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: 14,
            background: '#131922',
            border: `2px solid ${COLORS.blue}`,
            padding: '14px 18px',
          }}
        >
          <div
            style={{
              fontSize: 23,
              fontWeight: 800,
              color: COLORS.blue,
              marginBottom: 4,
            }}
          >
            ✓ U盘本体还在
          </div>
          <div style={{fontSize: 19, color: COLORS.text}}>
            ↔ 父母亥水极旺，冲不散（没考砸）
          </div>
        </div>
        <div
          style={{
            flex: 1,
            borderRadius: 14,
            background: '#1E1417',
            border: `2px dashed ${COLORS.red}`,
            padding: '14px 18px',
          }}
        >
          <div
            style={{
              fontSize: 23,
              fontWeight: 800,
              color: COLORS.red,
              marginBottom: 4,
            }}
          >
            ✕ 防丢挂件扯断失踪
          </div>
          <div style={{fontSize: 19, color: COLORS.textMuted}}>
            ↔ 初爻丑土旬空，最怕冲掉细节分
          </div>
        </div>
      </div>
    ) : (
      <EventBannerCard
        tag="逻辑④"
        title="防丢大挂件莫名被暴力扯断，好在U盘本体还在"
        subtitle="变卦「六冲」能量剧烈碰撞——哪些被冲散，哪些稳如泰山？"
        accent="red"
        opacity={cardCrossfade * (1 - s(13.3, 0.45))}
      />
    );
  }

  // =========================================================================
  // SCENE 7
  // =========================================================================
  if (sceneIndex === 6) {
    climaxGlow = s(19.7, 2.5);
    const clockIn = s(4.9, 0.55);
    const clockOut = 1 - s(15.9, 0.65);
    const clockOpacity = Math.max(0, Math.min(clockIn, clockOut));
    const clockSpin = s(5.1, 7.6);

    const step1Fill = s(21.9, 0.9);
    const step2Pull = s(25.7, 0.85);
    const step3Beam = s(28.5, 1.0);
    const showPhoto = t >= 33.5;

    litRows[1] = {color: step2Pull > 0.3 ? 'gold' : 'dashedBlue'};
    litRows[3] = {color: 'gold'};
    if (t >= 18.3) highlightBianRow = 1;
    yao3Power =
      t < 28.5
        ? 0.78
        : interpolate(step3Beam, [0, 1], [0.78, 1.0], {
            extrapolateRight: 'clamp',
          });

    worldSvgOverlay =
      t >= 21.9 ? (
        <>
          <CurvedEnergyArrow
            x1={TOP_ANCHORS.ziChouKong.x}
            y1={TOP_ANCHORS.ziChouKong.y + 20}
            cx={95}
            cy={760}
            x2={BOARD.cols.benText.cx - 65}
            y2={getRowCenterY(1)}
            progress={step1Fill}
            color={COLORS.gold}
            strokeWidth={4}
            label="出空填实！"
            labelX={185}
            labelY={605}
          />
          {t >= 25.7 && (
            <CurvedEnergyArrow
              x1={BOARD.cols.bianText.cx - 40}
              y1={getRowCenterY(1) + 34}
              cx={620}
              cy={getRowCenterY(1) + 92}
              x2={BOARD.cols.benText.cx + 40}
              y2={getRowCenterY(1) + 34}
              progress={step2Pull}
              color={COLORS.gold}
              strokeWidth={4.5}
              label="子丑相合"
              labelX={620}
              labelY={getRowCenterY(1) + 92}
            />
          )}
          {t >= 28.5 && (
            <CurvedEnergyArrow
              x1={BOARD.cols.benYao.cx}
              y1={getRowCenterY(1) - 32}
              cx={BOARD.cols.benYao.cx + 45}
              cy={getRowCenterY(2)}
              x2={BOARD.cols.benYao.cx}
              y2={getRowCenterY(3) + 34}
              progress={step3Beam}
              color={COLORS.gold}
              strokeWidth={8}
              label="土生金 · 接通!"
              labelX={BOARD.cols.benText.cx - 10}
              labelY={getRowCenterY(2)}
            />
          )}
        </>
      ) : null;

    worldHtmlOverlay = (
      <>
        {t >= 17.5 && t < 22.2 && (
          <CalloutTag
            x={580}
            y={getRowCenterY(2) + 12}
            text="初爻「丑土」动变出什么？正是「父母甲子」！"
            color={COLORS.gold}
            opacity={spr(17.7)}
            align="center"
          />
        )}
        {showPhoto && (
          <CalloutTag
            x={BOARD.cols.bianText.cx + 15}
            y={getRowCenterY(2) + 14}
            text="📷 拍照发图 = 父母爻(图像文书)"
            color={COLORS.gold}
            opacity={spr(33.7)}
            align="center"
          />
        )}
      </>
    );

    stageHudOverlay = (
      <VintageClockOverlay spinProgress={clockSpin} opacity={clockOpacity} />
    );

    realityCard = (
      <EventBannerCard
        tag={t >= 7.2 ? '高潮闭环' : '悬念反转'}
        title={
          t >= 7.2
            ? '凌晨 00:30 翻包找回挂件，顺手拍照发图！'
            : '问题来了：悬在半空的保底分，到底有没有捞回来？'
        }
        subtitle={
          t >= 21.9
            ? '子时出空填实 → 子丑相合 → 土生金能量稳稳送进主角「酉金」'
            : t >= 7.2
              ? '凌晨十二点半正是「子时」——空支票到账的开关就在这里'
              : '当晚一个意想不到的巧合，把整盘逻辑彻底闭环'
        }
        accent="gold"
        opacity={cardCrossfade}
      />
    );
  }

  // =========================================================================
  // SCENE 8
  // =========================================================================
  if (sceneIndex === 7) {
    luminousAll = true;
    yao3Power = 1.0;

    const cardP = spr(4.9, 16);
    const cardScale = interpolate(cardP, [0, 1], [0.9, 1]);

    stageHudOverlay =
      cardP > 0.02 ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 350,
            width: 1024,
            height: 950,
            backgroundColor: `rgba(11, 12, 16, ${0.72 * cardP})`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 40,
          }}
        >
          <div
            style={{
              width: 848,
              borderRadius: 22,
              background: '#161820',
              border: `2.5px solid ${COLORS.gold}`,
              boxShadow: `0 24px 60px rgba(0,0,0,0.92), 0 0 42px ${COLORS.goldGlow}`,
              padding: '34px 36px',
              boxSizing: 'border-box',
              opacity: cardP,
              transform: `scale(${cardScale})`,
              fontFamily: FONT_SANS,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                borderBottom: '1px solid rgba(212, 175, 55, 0.25)',
                paddingBottom: 18,
                marginBottom: 22,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 19,
                    color: COLORS.gold,
                    fontWeight: 700,
                    letterSpacing: 3,
                    marginBottom: 4,
                  }}
                >
                  全卦综合复盘
                </div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 40,
                    fontWeight: 900,
                    color: COLORS.text,
                    letterSpacing: 2,
                  }}
                >
                  最终定论与建议
                </div>
              </div>
              <div
                style={{
                  border: `3px solid ${COLORS.red}`,
                  color: COLORS.red,
                  fontFamily: FONT_SEAL,
                  fontSize: 28,
                  fontWeight: 900,
                  padding: '8px 16px',
                  borderRadius: 10,
                  transform: 'rotate(-6deg)',
                  backgroundColor: 'rgba(217, 68, 54, 0.1)',
                }}
              >
                有惊无险
              </div>
            </div>

            <div style={{display: 'flex', flexDirection: 'column', gap: 18}}>
              <div
                style={{
                  padding: '16px 20px',
                  borderRadius: 14,
                  backgroundColor: '#131A24',
                  borderLeft: `5px solid ${COLORS.blue}`,
                }}
              >
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 800,
                    color: COLORS.blue,
                    marginBottom: 4,
                  }}
                >
                  核心优势
                </div>
                <div style={{fontSize: 25, fontWeight: 700, color: COLORS.text}}>
                  示例求职者竞争温和 ＋ 贵人真传 ＋ 带表补金
                </div>
              </div>

              <div
                style={{
                  padding: '18px 20px',
                  borderRadius: 14,
                  backgroundColor: '#1F1B12',
                  borderLeft: `5px solid ${COLORS.gold}`,
                }}
              >
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 800,
                    color: COLORS.gold,
                    marginBottom: 4,
                  }}
                >
                  最终判词
                </div>
                <div style={{fontSize: 28, fontWeight: 900, color: COLORS.gold}}>
                  虚惊一场，进面希望极大
                </div>
                <div
                  style={{
                    fontSize: 21,
                    color: COLORS.textMuted,
                    marginTop: 4,
                  }}
                >
                  （子时填实保住细节分，稳稳进面）
                </div>
              </div>

              <div
                style={{
                  padding: '16px 20px',
                  borderRadius: 14,
                  backgroundColor: '#211417',
                  borderLeft: `5px solid ${COLORS.red}`,
                }}
              >
                <div
                  style={{
                    fontSize: 21,
                    fontWeight: 800,
                    color: COLORS.red,
                    marginBottom: 4,
                  }}
                >
                  老师叮嘱
                </div>
                <div style={{fontSize: 25, fontWeight: 700, color: COLORS.text}}>
                  笔试靠「大壮」猛冲，面试拿出「恒」字稳劲儿趁早准备！
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null;

    realityCard = (
      <EventBannerCard
        tag="思考提问"
        title="从寅亥相合到子时填实，哪一步最像照着剧本演？"
        subtitle="评论区说说你的看法 · 点赞收藏慢慢看"
        accent="gold"
        opacity={t >= 18.2 ? spr(18.2) : cardCrossfade * 0.92}
      />
    );
  }

  const cam = getCameraTransform(
    gT,
    GLOBAL_CAMERA_KEYFRAMES,
    cameraShakeX,
    cameraShakeY,
  );

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* Continuous uninterrupted BackgroundLayer across entire video */}
      <BackgroundLayer climaxGlow={climaxGlow} />

      {/* Clipped Single-Take Camera Stage Viewport */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 40,
          width: 1080,
          height: 1268,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: -40,
            width: 1080,
            height: 1320,
            transformOrigin: '0 0',
            transform: cam.cssTransform,
          }}
        >
          <TopMetaBar
            sceneIndex={sceneIndex}
            sceneTitle={scene.title}
            globalProgress={gT / TOTAL_SEC}
            highlightHaiYue={highlightHaiYue}
            highlightYinRi={highlightYinRi}
            highlightZiChouKong={highlightZiChouKong}
            ziChouFilled={ziChouFilled}
            highlightYiMa={highlightYiMa}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: boardIntroTransform,
              transformOrigin: '512px 685px',
              opacity: boardOpacity,
            }}
          >
            <HexagramBoard
              litRows={litRows}
              dimAmount={dimAmount}
              highlightFuShenRow={highlightFuShenRow}
              highlightBianRow={highlightBianRow}
              yao3Power={yao3Power}
              riPoProgress={riPoProgress}
              yao1Jitter={yao1Jitter}
              yao1Filled={yao1Filled}
              highlightBenGua={highlightBenGua}
              highlightBianGua={highlightBianGua}
              highlightSixClash={highlightSixClash}
              luminousAll={luminousAll}
            />
          </div>

          <svg
            width={1080}
            height={1320}
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              zIndex: 25,
            }}
          >
            {worldSvgOverlay}
          </svg>

          {worldHtmlOverlay}
        </div>
      </div>

      {stageHudOverlay}

      <RealityCardSlot>{realityCard}</RealityCardSlot>

      <SubtitleBar cues={scene.subtitles} sceneTimeSec={t} />
    </div>
  );
};
