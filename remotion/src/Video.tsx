import React from 'react';
import { AbsoluteFill, Sequence } from 'remotion';
import { theme } from './theme';
import { Hook } from './scenes/Hook';
import { Write } from './scenes/Write';
import { Understand } from './scenes/Understand';
import { Export } from './scenes/Export';
import { Outro } from './scenes/Outro';

// 五段式：氛围钩子 → 写 → 懂 → 导出 → 隐私与 CTA
// 帧数与 content.ts 中各段注释保持一致
export const Timeline: React.FC = () => (
  <AbsoluteFill style={{ background: theme.nightBg }}>
    <Sequence from={0} durationInFrames={210}>
      <Hook />
    </Sequence>
    <Sequence from={210} durationInFrames={270}>
      <Write />
    </Sequence>
    <Sequence from={480} durationInFrames={345}>
      <Understand />
    </Sequence>
    <Sequence from={825} durationInFrames={255}>
      <Export />
    </Sequence>
    <Sequence from={1080} durationInFrames={270}>
      <Outro />
    </Sequence>
  </AbsoluteFill>
);
