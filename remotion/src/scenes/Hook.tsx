import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { FONT_FAMILY } from '../fonts';
import { sec } from '../theme';
import { sceneDurationSec } from '../timeline';
import { useConfig } from '../config';
import { fadeIn, riseIn, sceneOpacity } from '../anim';
import { RingMark } from '../components/RingMark';
import { Grain } from '../components/Grain';

const DURATION = sec(sceneDurationSec.hook);

export const Hook: React.FC = () => {
  const frame = useCurrentFrame();
  const { content, colors: theme, brand } = useConfig();
  const c = content.hook;
  const opacity = sceneOpacity(frame, 0, DURATION, sec(0.8));
  const ringScale = interpolate(frame, [0, sec(6.67)], [0.86, 1.12], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: theme.nightBg, fontFamily: FONT_FAMILY, opacity }}>
      {/* 年轮母题，作为背景水印缓慢放大 */}
      <div
        style={{
          position: 'absolute',
          top: 250,
          left: '50%',
          marginLeft: -340,
          transform: `scale(${ringScale})`,
          opacity: 0.55,
        }}
      >
        <RingMark size={680} color={theme.nightAmber} breathe={0} rotate={22} />
      </div>

      {/* 顶部眉题 */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          width: '100%',
          textAlign: 'center',
          ...riseIn(frame, sec(0.33), 24),
        }}
      >
        <span
          style={{
            color: theme.nightMoss,
            fontSize: 30,
            letterSpacing: 6,
          }}
        >
          {c.eyebrow}
        </span>
      </div>

      {/* 主标题：两行逐行浮现 */}
      <div
        style={{
          position: 'absolute',
          top: 780,
          width: '100%',
          textAlign: 'center',
        }}
      >
        {c.title.map((line, i) => (
          <div
            key={i}
            style={{
              color: theme.nightInk,
              fontSize: 92,
              fontWeight: 600,
              lineHeight: 1.35,
              letterSpacing: 4,
              ...riseIn(frame, sec(1.53) + i * sec(0.53), 46),
            }}
          >
            {line}
          </div>
        ))}
      </div>

      {/* 底部署名与隐私一句话 */}
      <div
        style={{
          position: 'absolute',
          bottom: 220,
          width: '100%',
          textAlign: 'center',
          opacity: fadeIn(frame, sec(4), sec(1)),
        }}
      >
        <div style={{ color: theme.nightInkSoft, fontSize: 34, letterSpacing: 3 }}>
          {brand.packageName}
        </div>
        <div
          style={{
            marginTop: 20,
            color: theme.nightMoss,
            fontSize: 25,
            letterSpacing: 2,
          }}
        >
          {c.footnote}
        </div>
      </div>

      <Grain opacity={0.05} />
    </AbsoluteFill>
  );
};
