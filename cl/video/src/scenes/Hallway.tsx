import React from 'react';
import { interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion';

// Flat 4B hallway, drawn. Props switch story states on and off.
// fx: draught | candleOut | candleDark | measure | stopperIn | stopper | biscuitIn | biscuit
export const Hallway: React.FC<{ fx: string[]; frames: number }> = ({ fx, frames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const has = (k: string) => fx.includes(k);

  const stopperX = has('stopperIn')
    ? interpolate(frame, [6, 30], [760, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) })
    : 0;
  const stopperOn = has('stopper') || has('stopperIn');
  const stopperSealed = has('stopper') || (has('stopperIn') && frame > 30);
  const draught = has('draught') || (has('stopperIn') && frame <= 30);
  const draughtFade = has('stopperIn') ? interpolate(frame, [20, 34], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 1;

  // Candle
  const lit = !has('candleDark') && !has('candleOut');
  const outT = has('candleOut') ? interpolate(frame, [8, 22], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : lit ? 1 : 0;
  const flicker = 1 + Math.sin(frame * 0.9) * 0.06 + Math.sin(frame * 2.3) * 0.04;
  const lean = draught ? -14 + Math.sin(frame * 1.4) * 6 : Math.sin(frame * 0.5) * 2;

  // Rug lifts in the draught
  const rugLift = draught ? 18 + Math.sin(frame * 0.7) * 10 : 0;

  // Tape measure
  const tape = has('measure') ? interpolate(frame, [10, 40], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.quad) }) : 0;

  // Biscuit
  const catIn = has('biscuitIn') ? spring({ frame: frame - 4, fps, config: { damping: 18, mass: 1.4 } }) : has('biscuit') ? 1 : 0;
  const catX = interpolate(catIn, [0, 1], [1250, 610]);
  const breathe = 1 + Math.sin(frame / 10) * 0.02;

  const boards = Array.from({ length: 9 }, (_, i) => i);
  const stripes = Array.from({ length: 22 }, (_, i) => i);

  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
      <defs>
        <linearGradient id="wall" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7d8a74" />
          <stop offset="1" stopColor="#65705e" />
        </linearGradient>
        <linearGradient id="floor" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#7a5a3e" />
          <stop offset="1" stopColor="#5c412b" />
        </linearGradient>
        <linearGradient id="door" x1="0" x2="1">
          <stop offset="0" stopColor="#d8c7a6" />
          <stop offset="1" stopColor="#c2ae8a" />
        </linearGradient>
        <radialGradient id="candleGlow">
          <stop offset="0" stopColor="#ffd38a" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gapLight" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#bcd8ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#bcd8ff" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* wall + wallpaper stripes */}
      <rect width="1080" height="1380" fill="url(#wall)" />
      {stripes.map((i) => (
        <rect key={i} x={i * 50} y="0" width="18" height="1380" fill="#ffffff" opacity="0.05" />
      ))}
      {/* peeling wallpaper corner */}
      <path d="M1080 0 L1080 210 Q1000 150 960 0 Z" fill="#a7b29d" />
      <path d="M960 0 Q1000 150 1080 210 Q1010 120 1000 0 Z" fill="#e7dfcf" opacity="0.9" />
      {/* damp patch */}
      <ellipse cx="160" cy="180" rx="140" ry="90" fill="#4d5648" opacity="0.35" />

      {/* crooked picture */}
      <g transform="rotate(-4 870 600)">
        <rect x="790" y="500" width="170" height="210" fill="#3b2f26" />
        <rect x="806" y="516" width="138" height="178" fill="#e9dcc3" />
        <path d="M820 660 L860 590 L895 640 L915 610 L935 660 Z" fill="#8aa08a" />
        <circle cx="905" cy="560" r="14" fill="#e3a447" />
      </g>

      {/* door frame + door */}
      <rect x="318" y="408" width="444" height="940" fill="#e9e1d1" />
      <rect x="340" y="430" width="400" height="910" fill="url(#door)" />
      {[
        [370, 470, 155, 330], [555, 470, 155, 330], [370, 850, 155, 440], [555, 850, 155, 440],
      ].map(([x, y, w, h], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke="#a8936f" strokeWidth="8" rx="4" />
      ))}
      <circle cx="705" cy="900" r="16" fill="#b8892f" />
      <rect x="430" y="660" width="220" height="36" rx="4" fill="#b8892f" opacity="0.85" />
      <text x="540" y="688" textAnchor="middle" fontFamily="Georgia, serif" fontSize="28" fill="#3b2f26">4B</text>

      {/* the gap under the door */}
      <rect x="340" y="1340" width="400" height="10" fill="#0d1220" />
      {!stopperSealed ? <rect x="340" y="1340" width="400" height="60" fill="url(#gapLight)" opacity={draught ? 0.9 : 0.4} /> : null}

      {/* skirting + floor */}
      <rect x="0" y="1350" width="340" height="40" fill="#ddd5c4" />
      <rect x="740" y="1350" width="340" height="40" fill="#ddd5c4" />
      <rect x="0" y="1388" width="1080" height="532" fill="url(#floor)" />
      {boards.map((i) => (
        <line key={i} x1={i * 135 - 60} y1="1388" x2={i * 175 - 240} y2="1920" stroke="#3e2b1c" strokeWidth="4" opacity="0.45" />
      ))}

      {/* rug, lifting in the draught */}
      <path
        d={`M300 1480 Q540 ${1470 - rugLift} 780 1480 L820 1660 L260 1660 Z`}
        fill="#9c3f32"
      />
      <path d={`M330 1510 Q540 ${1500 - rugLift} 750 1510 L780 1630 L300 1630 Z`} fill="none" stroke="#e0b36b" strokeWidth="6" />

      {/* side table + candle */}
      <rect x="60" y="1060" width="230" height="22" fill="#5b4330" />
      <rect x="80" y="1082" width="16" height="268" fill="#5b4330" />
      <rect x="254" y="1082" width="16" height="268" fill="#5b4330" />
      <rect x="150" y="960" width="44" height="100" rx="6" fill="#f2ead8" />
      <line x1="172" y1="960" x2="172" y2="946" stroke="#2b2420" strokeWidth="3" />
      <circle cx="172" cy="920" r={140 * outT} fill="url(#candleGlow)" opacity={outT} />
      <g transform={`rotate(${lean} 172 946)`} opacity={outT}>
        <ellipse cx="172" cy="926" rx={9 * flicker} ry={22 * flicker * outT} fill="#ffcf6b" />
        <ellipse cx="172" cy="932" rx="4" ry="10" fill="#fff4d6" />
      </g>
      {!lit ? (
        <path
          d={`M172 944 q -14 -30 4 -60 q 18 -30 -2 -70`}
          stroke="#cfd4dc"
          strokeWidth="5"
          fill="none"
          opacity={interpolate(frame % 60, [0, 30, 60], [0.15, 0.5, 0.15])}
          strokeLinecap="round"
        />
      ) : null}

      {/* radiator, cold */}
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={i} x={830 + i * 30} y="1080" width="22" height="240" rx="10" fill="#e6e2da" stroke="#b9b3a8" strokeWidth="3" />
      ))}

      {/* draught: cold air pouring under the door */}
      {draught
        ? Array.from({ length: 16 }, (_, i) => {
            const t = ((frame * 1.6 + i * 23) % 70) / 70;
            const x0 = 360 + ((i * 53) % 360);
            const y = 1352 + t * 520;
            const spread = (x0 - 540) * t * 1.4;
            const wob = Math.sin(t * 9 + i) * 18;
            return (
              <path
                key={i}
                d={`M${x0 + spread} ${y} q 30 ${-12 + wob} 60 0 t 60 0`}
                stroke="#dbe8ff"
                strokeWidth={5 - t * 3}
                fill="none"
                strokeLinecap="round"
                opacity={(1 - t) * 0.75 * draughtFade}
              />
            );
          })
        : null}

      {/* tape measure across the gap */}
      {tape > 0 ? (
        <g>
          <rect x="250" y="1318" width="70" height="70" rx="14" fill="#e3b021" stroke="#2b2420" strokeWidth="4" />
          <rect x="318" y="1342" width={360 * tape} height="18" fill="#f5d34a" stroke="#2b2420" strokeWidth="3" />
          {Array.from({ length: Math.floor(24 * tape) }, (_, i) => (
            <line key={i} x1={326 + i * 15} y1="1342" x2={326 + i * 15} y2={i % 4 === 0 ? 1356 : 1350} stroke="#2b2420" strokeWidth="2" />
          ))}
          <g opacity={tape > 0.95 ? 1 : 0} transform={`translate(${540} ${1250}) scale(${tape > 0.95 ? 1 : 0.6})`}>
            <rect x="-80" y="-44" width="160" height="70" rx="14" fill="#fff" stroke="#2b2420" strokeWidth="4" />
            <text x="0" y="6" textAnchor="middle" fontFamily="Avenir Next, Helvetica" fontWeight="800" fontSize="44" fill="#c8553d">2 cm</text>
            <path d="M-10 26 L0 60 L10 26 Z" fill="#fff" stroke="#2b2420" strokeWidth="4" />
          </g>
        </g>
      ) : null}

      {/* the fix: a draught stopper slides under the door */}
      {stopperOn ? (
        <g transform={`translate(${stopperX} 0)`}>
          <rect x="332" y="1322" width="416" height="56" rx="28" fill="#8e9aa6" stroke="#2b2420" strokeWidth="4" />
          {Array.from({ length: 13 }, (_, i) => (
            <path key={i} d={`M${352 + i * 30} 1330 q 8 20 0 40`} stroke="#6f7b87" strokeWidth="4" fill="none" />
          ))}
        </g>
      ) : null}

      {/* Biscuit */}
      {catIn > 0 ? (
        <g transform={`translate(${catX} 1395) scale(${breathe})`}>
          <ellipse cx="0" cy="0" rx="120" ry="62" fill="#e08a3c" stroke="#2b2420" strokeWidth="5" />
          {[-60, -20, 20].map((x) => (
            <path key={x} d={`M${x} -55 q 12 25 0 50`} stroke="#b9652a" strokeWidth="8" fill="none" />
          ))}
          <path d="M110 10 q 70 10 60 -50" stroke="#e08a3c" strokeWidth="26" fill="none" strokeLinecap="round" />
          <circle cx="-120" cy="-30" r="52" fill="#e08a3c" stroke="#2b2420" strokeWidth="5" />
          <path d="M-160 -66 L-150 -112 L-122 -78 Z" fill="#e08a3c" stroke="#2b2420" strokeWidth="5" strokeLinejoin="round" />
          <path d="M-112 -80 L-90 -118 L-78 -72 Z" fill="#e08a3c" stroke="#2b2420" strokeWidth="5" strokeLinejoin="round" />
          {/* eyes: contented slits once settled */}
          {catIn > 0.9 ? (
            <>
              <path d="M-150 -34 q 10 8 20 0" stroke="#2b2420" strokeWidth="5" fill="none" />
              <path d="M-112 -34 q 10 8 20 0" stroke="#2b2420" strokeWidth="5" fill="none" />
            </>
          ) : (
            <>
              <circle cx="-140" cy="-34" r="7" fill="#2b2420" />
              <circle cx="-102" cy="-34" r="7" fill="#2b2420" />
            </>
          )}
          <path d="M-128 -12 l 8 6 l 8 -6" stroke="#2b2420" strokeWidth="4" fill="none" />
        </g>
      ) : null}
    </svg>
  );
};
