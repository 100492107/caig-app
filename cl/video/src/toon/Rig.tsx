import React from 'react';

// Cara and Lila as puppets: one fixed body and head per shot, with only the parts
// moving (eyes, lids, brows, mouth, arms, head tilt, breathing). This is how the
// stickman sitcoms keep framing rock-steady while the acting stays busy.
// Units: feet at (0,0), y up is negative, full height about 1000.

export type Who = 'cara' | 'lila';
export type Expr = 'neutral' | 'deadpan' | 'shock' | 'proud' | 'wince' | 'smug' | 'tired' | 'serious' | 'happy';
export type Pose = 'idle' | 'crossed' | 'point' | 'handsup' | 'shrug' | 'phone' | 'scrub' | 'hips' | 'wave' | 'fist';
export type Viseme = 'rest' | 'small' | 'mid' | 'wide' | 'o' | 'ee';

const INK = '#1b1410';
const LOOK = {
  cara: { skin: '#f2c39b', skinShade: '#e0a57d', hair: '#5b3420', hairDark: '#331d10', iris: '#4f9a52', top: '#E8A317', topDark: '#b97c08', legs: '#3b4252', shoes: '#f4f1ea', brow: '#3a2213', blush: '#f08f7a' },
  lila: { skin: '#f6cfb0', skinShade: '#e6b08d', hair: '#e0b366', hairDark: '#a8792f', iris: '#7d9a8c', top: '#F2B8C6', topDark: '#d28ea0', legs: '#efe6d6', shoes: '#c98f7a', brow: '#9b6c30', blush: '#f29a9a' },
} as const;

// Face settings per expression: eye open (0-1 lid), brow lift, brow tilt (inner end up +), mouth curve when resting, pupil size.
const FACE: Record<Expr, { lid: number; browY: number; browTilt: number; curve: number; pupil: number; eyeH: number }> = {
  neutral: { lid: 0.12, browY: 0, browTilt: 0, curve: 0.25, pupil: 1, eyeH: 1 },
  deadpan: { lid: 0.48, browY: 4, browTilt: -6, curve: -0.05, pupil: 1, eyeH: 0.95 },
  shock: { lid: 0, browY: -26, browTilt: 10, curve: -0.3, pupil: 0.62, eyeH: 1.22 },
  proud: { lid: 0.3, browY: -8, browTilt: -4, curve: 0.9, pupil: 1, eyeH: 0.95 },
  wince: { lid: 0.55, browY: 6, browTilt: 16, curve: -0.7, pupil: 1, eyeH: 0.85 },
  smug: { lid: 0.42, browY: -4, browTilt: -12, curve: 0.55, pupil: 1, eyeH: 0.95 },
  tired: { lid: 0.62, browY: 4, browTilt: 10, curve: -0.15, pupil: 1, eyeH: 0.9 },
  serious: { lid: 0.3, browY: 10, browTilt: -16, curve: -0.2, pupil: 0.95, eyeH: 1 },
  happy: { lid: 0.15, browY: -12, browTilt: 4, curve: 1, pupil: 1, eyeH: 1.05 },
};

// Arm angles in degrees for [screenLeftArm, screenRightArm]: [upper, elbow].
// Upper: 0 = straight down, + = raised outwards. Elbow: added to the forearm, - = folds across/up the body.
type ArmPose = [[number, number], [number, number]];
export const POSES: Record<Pose, ArmPose> = {
  idle: [[8, -6], [8, -6]],
  crossed: [[14, -112], [14, -98]],
  point: [[10, -8], [100, -6]],
  handsup: [[140, 22], [140, 22]],
  shrug: [[26, 88], [26, 88]],
  phone: [[12, -128], [12, -118]],
  scrub: [[8, -6], [42, -40]],
  hips: [[40, -118], [40, -118]],
  wave: [[8, -6], [128, 34]],
  fist: [[10, -8], [24, -150]],
};

export type RigState = {
  who: Who;
  expr: Expr;
  pose: Pose;
  prevPose?: Pose;
  poseT?: number; // 0..1 blend from prevPose to pose (spring)
  viseme: Viseme;
  lookX: number; // -1..1 pupils left/right
  lookY: number;
  blink: number; // 0..1 extra lid
  tilt: number; // head tilt deg
  bob: number; // head bob px (speech)
  breathe: number; // 0..1 cycle
  scrub?: number; // scrub stroke phase
  walk?: number; // walk phase, 0 = standing
  facing?: 1 | -1; // body turn hint (shifts face features)
  prop?: 'phone' | 'sponge' | 'notebook' | null;
};

const rad = (d: number) => (d * Math.PI) / 180;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

const Arm: React.FC<{ side: -1 | 1; upper: number; elbow: number; sleeve: string; skin: string; prop?: RigState['prop']; isRight: boolean }> = ({ side, upper, elbow, sleeve, skin, prop, isRight }) => {
  const sx = side * 112, sy = -655;
  const u = rad(upper), f = rad(upper + elbow);
  const ex = sx + side * Math.sin(u) * 165, ey = sy + Math.cos(u) * 165;
  const hx = ex + side * Math.sin(f) * 150, hy = ey + Math.cos(f) * 150;
  return (
    <g>
      <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke={INK} strokeWidth={60} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={`M${sx},${sy} L${ex},${ey} L${hx},${hy}`} stroke={sleeve} strokeWidth={46} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {prop === 'phone' && isRight ? <rect x={hx - 30} y={hy - 70} width={60} height={104} rx={12} fill="#22262e" stroke={INK} strokeWidth={6} /> : null}
      {prop === 'sponge' && isRight ? <rect x={hx - 34} y={hy - 18} width={68} height={42} rx={10} fill="#ffd84a" stroke={INK} strokeWidth={6} /> : null}
      <circle cx={hx} cy={hy} r={27} fill={skin} stroke={INK} strokeWidth={6} />
    </g>
  );
};

const Eye: React.FC<{ cx: number; s: RigState; c: (typeof LOOK)[Who]; id: string }> = ({ cx, s, c, id }) => {
  const F = FACE[s.expr];
  const rx = 31, ry = 38 * F.eyeH;
  const lid = Math.min(1, F.lid + s.blink * (1 - F.lid));
  const px = s.lookX * 11, py = s.lookY * 8;
  const lidY = -ry + 2 * ry * lid;
  return (
    <g transform={`translate(${cx},-8)`}>
      <clipPath id={id}><ellipse cx={0} cy={0} rx={rx} ry={ry} /></clipPath>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <circle cx={px} cy={py + 4} r={21} fill={c.iris} />
        <circle cx={px} cy={py + 4} r={11 * F.pupil} fill="#111" />
        <circle cx={px + 7} cy={py - 4} r={5.5} fill="#fff" />
        <rect x={-rx - 2} y={-ry - 2} width={rx * 2 + 4} height={lidY + ry + 2} fill={c.skin} />
        {lid > 0.02 ? <line x1={-rx} y1={lidY} x2={rx} y2={lidY} stroke={INK} strokeWidth={6} strokeLinecap="round" /> : null}
      </g>
      <ellipse cx={0} cy={0} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={6} />
      {/* lashes */}
      <path d={`M${-rx + 4},${-ry * 0.55 + lid * ry * 1.2} l-12,-9 M${rx - 4},${-ry * 0.55 + lid * ry * 1.2} l12,-9`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

const Mouth: React.FC<{ s: RigState }> = ({ s }) => {
  const curve = FACE[s.expr].curve;
  const y = 78;
  switch (s.viseme) {
    case 'rest': {
      const w = 34, c = curve * 16;
      return <path d={`M${-w},${y - c * 0.3} Q0,${y + c} ${w},${y - c * 0.3}`} stroke={INK} strokeWidth={7} fill="none" strokeLinecap="round" />;
    }
    case 'o':
      return <g><ellipse cx={0} cy={y + 6} rx={15} ry={20} fill="#5a1d1d" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={y + 15} rx={8} ry={6} fill="#e37a7a" /></g>;
    case 'ee':
      return <g><path d={`M-36,${y} Q0,${y + 22 + curve * 6} 36,${y} Q0,${y + 8} -36,${y}Z`} fill="#5a1d1d" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><path d={`M-28,${y + 2} Q0,${y + 9} 28,${y + 2}`} stroke="#fff" strokeWidth={6} fill="none" /></g>;
    default: {
      const h = s.viseme === 'small' ? 12 : s.viseme === 'mid' ? 24 : 36;
      const w = s.viseme === 'small' ? 24 : s.viseme === 'mid' ? 32 : 37;
      const top = y - 4 - curve * 4;
      return (
        <g>
          <path d={`M${-w},${top} Q0,${top - 6} ${w},${top} Q${w * 0.9},${top + h * 1.6} 0,${top + h * 1.7} Q${-w * 0.9},${top + h * 1.6} ${-w},${top}Z`} fill="#5a1d1d" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {h > 14 ? <path d={`M${-w * 0.75},${top + 3} Q0,${top + 9} ${w * 0.75},${top + 3}`} stroke="#fff" strokeWidth={8} fill="none" strokeLinecap="round" /> : null}
          {h > 20 ? <ellipse cx={0} cy={top + h * 1.35} rx={w * 0.5} ry={h * 0.28} fill="#e37a7a" /> : null}
        </g>
      );
    }
  }
};

const Brow: React.FC<{ side: -1 | 1; s: RigState; color: string }> = ({ side, s, color }) => {
  const F = FACE[s.expr];
  const y = -66 + F.browY - (s.viseme === 'wide' ? 3 : 0);
  const inner = -F.browTilt * 0.9, outer = F.browTilt * 0.5;
  const x1 = side * 30, x2 = side * 88;
  return <path d={`M${x1},${y + inner} Q${side * 60},${y - 10} ${x2},${y + outer}`} stroke={color} strokeWidth={13} fill="none" strokeLinecap="round" />;
};

const CaraHairBack: React.FC<{ c: (typeof LOOK)['cara'] }> = ({ c }) => {
  const curls: [number, number, number][] = [
    [-150, -60, 62], [150, -60, 62], [-165, 20, 58], [165, 20, 58], [-160, 95, 50], [160, 95, 50], [-140, 150, 38], [140, 150, 38],
    [-120, -140, 64], [120, -140, 64], [-55, -185, 66], [55, -185, 66], [0, -198, 64],
  ];
  return <g>{curls.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c.hair} stroke={INK} strokeWidth={6} />)}</g>;
};
const CaraHairFront: React.FC<{ c: (typeof LOOK)['cara'] }> = ({ c }) => {
  const curls: [number, number, number][] = [[-118, -118, 46], [-70, -150, 46], [-18, -160, 44], [36, -156, 44], [88, -136, 44], [130, -100, 38], [-145, -70, 34]];
  return (
    <g>
      {curls.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={c.hair} stroke={INK} strokeWidth={6} />)}
      {curls.map(([x, y, r], i) => <path key={'s' + i} d={`M${x - r * 0.4},${y} q${r * 0.3},${-r * 0.4} ${r * 0.6},0`} stroke={c.hairDark} strokeWidth={5} fill="none" strokeLinecap="round" />)}
    </g>
  );
};
const LilaHairBack: React.FC<{ c: (typeof LOOK)['lila'] }> = ({ c }) => (
  <path
    d="M-150,-90 C-215,-10 -175,60 -205,140 C-230,210 -175,250 -160,300 L160,300 C175,250 230,210 205,140 C175,60 215,-10 150,-90 C120,-220 -120,-220 -150,-90Z"
    fill={c.hair} stroke={INK} strokeWidth={6} strokeLinejoin="round"
  />
);
const LilaHairFront: React.FC<{ c: (typeof LOOK)['lila'] }> = ({ c }) => (
  <g>
    <path d="M-168,-20 C-178,-130 -110,-205 10,-200 C120,-198 175,-130 168,-30 C150,-95 110,-140 40,-128 C-10,-60 -95,-110 -140,-70 C-155,-55 -162,-40 -168,-20Z" fill={c.hair} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-60,-170 C-20,-150 20,-150 70,-170 M-120,-120 C-100,-100 -80,-95 -60,-100" stroke={c.hairDark} strokeWidth={5} fill="none" strokeLinecap="round" />
    <path d="M-168,-20 C-185,60 -150,120 -178,200 M168,-30 C185,50 150,120 178,200" stroke={c.hairDark} strokeWidth={5} fill="none" strokeLinecap="round" />
  </g>
);

export const Character: React.FC<{ s: RigState; x: number; y: number; scale: number; flip?: boolean }> = ({ s, x, y, scale, flip }) => {
  const c = LOOK[s.who];
  const t = s.poseT ?? 1;
  const A = POSES[s.pose], B = POSES[s.prevPose ?? s.pose];
  const arm = (i: 0 | 1, j: 0 | 1) => lerp(B[i][j], A[i][j], t);
  let lu = arm(0, 0), le = arm(0, 1), ru = arm(1, 0), re = arm(1, 1);
  if (s.pose === 'scrub' && s.scrub !== undefined) { ru += Math.sin(s.scrub) * 22; re += Math.cos(s.scrub) * 18; }
  if (s.pose === 'wave' && s.scrub !== undefined) { re += Math.sin(s.scrub) * 25; }
  const br = Math.sin(s.breathe * Math.PI * 2);
  const w = s.walk ?? 0;
  const legSwing = Math.sin(w) * (w ? 16 : 0);
  const bounce = w ? Math.abs(Math.sin(w)) * -14 : 0;
  const fx = (s.facing ?? 0) * 10;
  const id = `${s.who}-${Math.round(x)}`;
  return (
    <g transform={`translate(${x},${y + bounce}) scale(${flip ? -scale : scale},${scale})`}>
      {/* shadow */}
      <ellipse cx={0} cy={4} rx={150} ry={22} fill="rgba(0,0,0,0.28)" />
      {/* legs */}
      {[-1, 1].map((sd) => (
        <g key={sd} transform={`rotate(${sd * legSwing},${sd * 52},-385)`}>
          <rect x={sd * 52 - 40} y={-390} width={80} height={372} rx={30} fill={c.legs} stroke={INK} strokeWidth={6} />
          <ellipse cx={sd * 52 + sd * 14} cy={-12} rx={58} ry={26} fill={c.shoes} stroke={INK} strokeWidth={6} />
        </g>
      ))}
      <g transform={`translate(0,${br * -3}) scale(${1 + br * 0.006},${1 - br * 0.004})`}>
        {s.who === 'lila' ? <g transform={`translate(0,${-860 + s.bob}) rotate(${s.tilt}) scale(1.12)`}><LilaHairBack c={LOOK.lila} /></g> : null}
        {/* arms behind for crossed/phone are drawn after torso; idle arms before torso */}
        {/* torso */}
        <path d="M-130,-690 C-150,-600 -150,-470 -140,-375 L140,-375 C150,-470 150,-600 130,-690 C70,-720 -70,-720 -130,-690Z" fill={c.top} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {s.who === 'cara' ? (
          <g>
            <path d="M-80,-500 L80,-500 L95,-415 L-95,-415Z" fill={c.topDark} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            <path d="M-30,-705 L-26,-610 M30,-705 L26,-600" stroke="#f4f1ea" strokeWidth={7} strokeLinecap="round" />
            <circle cx={112} cy={-392} r={30} fill="#f5c400" stroke={INK} strokeWidth={6} />
            <circle cx={112} cy={-392} r={10} fill={INK} />
          </g>
        ) : (
          <g>
            {[-90, -45, 0, 45, 90].map((xx) => <path key={xx} d={`M${xx},-690 L${xx * 1.08},-385`} stroke={c.topDark} strokeWidth={4} opacity={0.7} />)}
            <path d="M-140,-400 L140,-400" stroke={c.topDark} strokeWidth={10} />
          </g>
        )}
        <Arm side={-1} upper={lu} elbow={le} sleeve={c.top} skin={c.skin} prop={s.prop} isRight={false} />
        <Arm side={1} upper={ru} elbow={re} sleeve={c.top} skin={c.skin} prop={s.prop} isRight />
        {/* neck */}
        <rect x={-30} y={-735} width={60} height={60} fill={c.skinShade} stroke={INK} strokeWidth={6} />
        {/* necklace */}
        {s.who === 'cara' ? (
          <g>
            <path d="M-40,-712 Q0,-668 40,-712" stroke="#d4a017" strokeWidth={4} fill="none" />
            <path d="M-46,-708 Q0,-648 46,-708" stroke="#d4a017" strokeWidth={4} fill="none" />
            <path d="M0,-664 l0,22 M-8,-656 l16,0" stroke="#d4a017" strokeWidth={5} strokeLinecap="round" />
          </g>
        ) : <path d="M-38,-712 Q0,-676 38,-712" stroke="#d4a017" strokeWidth={3} fill="none" />}
        {/* head */}
        <g transform={`translate(0,${-860 + s.bob}) rotate(${s.tilt}) scale(1.12)`}>
          {s.who === 'cara' ? <CaraHairBack c={LOOK.cara} /> : null}
          <circle cx={-158} cy={10} r={24} fill={c.skin} stroke={INK} strokeWidth={6} />
          <circle cx={158} cy={10} r={24} fill={c.skin} stroke={INK} strokeWidth={6} />
          <ellipse cx={0} cy={0} rx={160} ry={172} fill={c.skin} stroke={INK} strokeWidth={6} />
          <g transform={`translate(${fx},0)`}>
            <ellipse cx={-88} cy={44} rx={28} ry={16} fill={c.blush} opacity={0.45} />
            <ellipse cx={88} cy={44} rx={28} ry={16} fill={c.blush} opacity={0.45} />
            {[[-96, 30], [-80, 44], [-110, 46], [-92, 58], [96, 30], [80, 44], [110, 46], [92, 58], [-12, 30], [12, 30]].map(([a, b], i) => (
              <circle key={i} cx={a} cy={b} r={s.who === 'cara' ? 4 : 2.6} fill="#b5683f" opacity={s.who === 'cara' ? 0.8 : 0.55} />
            ))}
            <Eye cx={-60} s={s} c={c} id={id + 'l'} />
            <Eye cx={60} s={s} c={c} id={id + 'r'} />
            <Brow side={-1} s={s} color={c.brow} />
            <Brow side={1} s={s} color={c.brow} />
            <path d="M-4,22 Q-14,44 2,48" stroke={c.skinShade} strokeWidth={6} fill="none" strokeLinecap="round" />
            <Mouth s={s} />
          </g>
          {s.who === 'cara' ? <CaraHairFront c={LOOK.cara} /> : <LilaHairFront c={LOOK.lila} />}
          {s.who === 'cara' ? <g><circle cx={-150} cy={40} r={7} fill="#d4a017" /><circle cx={150} cy={40} r={7} fill="#d4a017" /></g> : <g><circle cx={-152} cy={38} r={5} fill="#d4a017" /><circle cx={152} cy={38} r={5} fill="#d4a017" /></g>}
        </g>
      </g>
    </g>
  );
};

// Biscuit: the neighbour's ginger cat. Never speaks. Judges.
export const Cat: React.FC<{ x: number; y: number; scale: number; f: number; smug?: number; look?: number }> = ({ x, y, scale, f, smug = 1, look = 0 }) => {
  const tail = Math.sin(f / 9) * 18;
  const blink = f % 95 > 90 ? 1 : 0;
  const lid = Math.min(1, 0.5 * smug + blink);
  return (
    <g transform={`translate(${x},${y}) scale(${scale})`}>
      <ellipse cx={0} cy={4} rx={130} ry={18} fill="rgba(0,0,0,0.28)" />
      <path d={`M90,-40 C200,-40 ${190 + tail},-170 ${150 + tail},-230`} stroke={INK} strokeWidth={44} fill="none" strokeLinecap="round" />
      <path d={`M90,-40 C200,-40 ${190 + tail},-170 ${150 + tail},-230`} stroke="#e08a3c" strokeWidth={32} fill="none" strokeLinecap="round" />
      <path d="M-110,0 C-130,-160 -70,-250 0,-250 C70,-250 130,-160 110,0Z" fill="#e08a3c" stroke={INK} strokeWidth={6} />
      <path d="M-40,-230 Q0,-200 40,-230 M-60,-190 Q0,-165 60,-190" stroke="#b5641f" strokeWidth={8} fill="none" strokeLinecap="round" />
      <ellipse cx={0} cy={-80} rx={52} ry={70} fill="#f6d2a8" />
      <g transform="translate(0,-320)">
        <path d="M-95,-40 L-80,-140 L-25,-85Z M95,-40 L80,-140 L25,-85Z" fill="#e08a3c" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={0} rx={108} ry={92} fill="#e08a3c" stroke={INK} strokeWidth={6} />
        <path d="M-20,-88 L-14,-55 M0,-92 L0,-55 M20,-88 L14,-55" stroke="#b5641f" strokeWidth={7} strokeLinecap="round" />
        {[-42, 42].map((ex) => (
          <g key={ex} transform={`translate(${ex},-8)`}>
            <ellipse rx={22} ry={20} fill="#c9e86a" stroke={INK} strokeWidth={5} />
            <ellipse cx={look * 6} rx={5} ry={15} fill="#111" />
            <rect x={-24} y={-22} width={48} height={40 * lid} fill="#e08a3c" />
            <line x1={-22} x2={22} y1={-22 + 40 * lid} y2={-22 + 40 * lid} stroke={INK} strokeWidth={5} />
          </g>
        ))}
        <path d="M-12,22 L12,22 L0,34Z" fill="#e88" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M0,34 Q-14,48 -26,40 M0,34 Q14,48 26,40" stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
        <path d="M-40,28 L-110,18 M-40,36 L-108,44 M40,28 L110,18 M40,36 L108,44" stroke={INK} strokeWidth={3} />
      </g>
    </g>
  );
};
