import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Character, Cat, type RigState, type Expr, type Pose, type Viseme } from './Rig';

const base = (who: 'cara' | 'lila', expr: Expr, pose: Pose, viseme: Viseme = 'rest'): RigState => ({ who, expr, pose, viseme, lookX: 0, lookY: 0, blink: 0, tilt: 0, bob: 0, breathe: 0 });
export const RigTest: React.FC = () => {
  const cells: [RigState, string][] = [
    [base('cara', 'deadpan', 'crossed'), 'deadpan crossed'],
    [base('lila', 'shock', 'handsup', 'o'), 'shock handsup'],
    [{ ...base('cara', 'serious', 'point', 'mid'), prop: null }, 'serious point mid'],
    [{ ...base('lila', 'neutral', 'phone', 'wide'), prop: 'phone', lookY: 0.8 }, 'phone wide'],
    [base('cara', 'smug', 'shrug', 'ee'), 'smug shrug ee'],
    [{ ...base('lila', 'tired', 'scrub', 'small'), prop: 'sponge', scrub: 1 }, 'tired scrub'],
  ];
  return (
    <AbsoluteFill style={{ background: '#d8cdb8' }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {cells.map(([s, l], i) => {
          const x = 180 + (i % 3) * 360, y = 600 + Math.floor(i / 3) * 640;
          return <g key={i}><Character s={s} x={x} y={y} scale={0.52} /><text x={x} y={y + 40} textAnchor="middle" fontSize={26} fontFamily="Arial">{l}</text></g>;
        })}
        <Cat x={540} y={1880} scale={0.45} f={0} smug={1} />
      </svg>
    </AbsoluteFill>
  );
};
