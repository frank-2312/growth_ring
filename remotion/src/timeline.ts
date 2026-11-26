import { sec } from './theme';

/**
 * 场景时间轴：全部用「秒」定义，帧数由 sec() 统一换算。
 * 想调节奏，只改这里的数字即可 —— 场景顺序、时长、总时长都会跟着变。
 */
export const timeline = [
  { id: 'hook', start: 0, duration: 7 }, // 氛围钩子
  { id: 'write', start: 7, duration: 9 }, // 写
  { id: 'understand', start: 16, duration: 11.5 }, // 懂
  { id: 'export', start: 27.5, duration: 8.5 }, // 导出
  { id: 'outro', start: 36, duration: 9 }, // 收尾
] as const;

export type SceneId = (typeof timeline)[number]['id'];

// 预计算成帧，供 Sequence 使用
export const sceneFrames = timeline.map((s) => ({
  ...s,
  fromFrame: sec(s.start),
  durationFrames: sec(s.duration),
}));

// 各场景拿到的是「自己的相对帧」，所以场景内部动画仍用相对秒数即可。
// 这里导出每个场景的时长（秒），供场景组件做淡入淡出。
export const sceneDurationSec = Object.fromEntries(
  timeline.map((s) => [s.id, s.duration]),
) as Record<SceneId, number>;
