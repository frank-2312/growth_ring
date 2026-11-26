import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame } from 'remotion';
import { content } from '../content';
import { FONT_FAMILY } from '../fonts';
import { theme } from '../theme';
import { fadeIn, riseIn, sceneOpacity } from '../anim';
import { RingMark } from '../components/RingMark';
import { Grain } from '../components/Grain';

const DURATION = 270;

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const c = content.outro;
  const opacity = sceneOpacity(frame, 0, DURATION, 26);
  const ringScale = interpolate(frame, [0, 200], [0.7, 1.15], {
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill style={{ background: theme.nightBg, fontFamily: FONT_FAMILY, opacity }}>
      {/* 年轮从中心缓缓放大 */}
      <div
        style={{
          position: 'absolute',
          top: 520,
          left: '50%',
          marginLeft: -380,
          transform: `scale(${ringScale})`,
          opacity: 0.6,
        }}
      >
        <RingMark size={760} color={theme.nightAmber} breathe={0} rotate={-14} />
      </div>
      <Grain opacity={0.05} />

      {/* 隐私主张 */}
      <div
        style={{
          position: 'absolute',
          top: 300,
          width: '100%',
          textAlign: 'center',
        }}
      >
        {c.privacyLines.map((line, i) => (
          <div
            key={i}
            style={{
              color: i === 0 ? theme.nightInkSoft : theme.nightMoss,
              fontSize: i === 0 ? 40 : 44,
              lineHeight: 1.7,
              ...riseIn(frame, 10 + i * 16, 30),
            }}
          >
            {line}
          </div>
        ))}
      </div>

      {/* CTA：App 名 */}
      <div
        style={{
          position: 'absolute',
          top: 1120,
          width: '100%',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            color: theme.nightInk,
            fontSize: 150,
            fontWeight: 600,
            letterSpacing: 20,
            opacity: fadeIn(frame, 90, 30),
            transform: `scale(${0.9 + fadeIn(frame, 90, 30) * 0.1})`,
          }}
        >
          {c.cta}
        </div>
        <div
          style={{
            marginTop: 24,
            color: theme.nightAmber,
            fontSize: 34,
            letterSpacing: 4,
            opacity: fadeIn(frame, 130, 30),
          }}
        >
          {c.ctaSub}
        </div>
      </div>

      {/* 结尾渐隐到黑 */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#000',
          opacity: interpolate(frame, [235, DURATION], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          pointerEvents: 'none',
        }}
      />
    </AbsoluteFill>
  );
};
