import React from 'react';
import { AbsoluteFill, Easing, Img, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme, who } from '../theme';
import type { Light, Who } from '../types';

const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;
export const SANS = '"Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';

/* ---------- Camera: slow push-ins and punch-ins ---------- */
export const Camera: React.FC<{
  frames: number; zoom?: [number, number]; focus?: [number, number]; shake?: boolean; children: React.ReactNode;
}> = ({ frames, zoom = [1, 1.06], focus = [540, 960], shake, children }) => {
  const frame = useCurrentFrame();
  const z = interpolate(frame, [0, frames], zoom, { ...clamp, easing: Easing.inOut(Easing.sin) });
  const amp = shake ? interpolate(frame, [0, 12], [14, 0], clamp) : 0;
  const sx = (random(`x${frame}`) - 0.5) * amp;
  const sy = (random(`y${frame}`) - 0.5) * amp;
  return (
    <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${z})`, transformOrigin: `${focus[0]}px ${focus[1]}px` }}>
      {children}
    </AbsoluteFill>
  );
};

/* ---------- Lighting grade ---------- */
export const Grade: React.FC<{ light?: Light; frames: number }> = ({ light = 'day', frames }) => {
  const frame = useCurrentFrame();
  let night = light === 'night' ? 1 : 0;
  let warm = light === 'warm' ? 1 : 0;
  if (light === 'night>warm') {
    const t = interpolate(frame, [frames * 0.3, frames * 0.75], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    night = 1 - t;
    warm = t;
  }
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <AbsoluteFill style={{ background: '#0a1430', opacity: 0.58 * night, mixBlendMode: 'multiply' }} />
      <AbsoluteFill
        style={{ background: 'radial-gradient(ellipse 60% 30% at 50% 72%, rgba(170,200,255,0.25), transparent 70%)', opacity: night }}
      />
      <AbsoluteFill style={{ background: '#ff9a3c', opacity: 0.16 * warm, mixBlendMode: 'soft-light' }} />
      <AbsoluteFill
        style={{ background: 'radial-gradient(ellipse 70% 45% at 20% 52%, rgba(255,190,110,0.35), transparent 70%)', opacity: warm }}
      />
    </AbsoluteFill>
  );
};

/* ---------- Film grain + vignette (always on) ---------- */
export const Texture: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 0.13, mixBlendMode: 'overlay' }}>
        <filter id="grain">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={frame % 8} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grain)" />
      </svg>
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse 85% 70% at 50% 45%, transparent 55%, rgba(20,12,6,0.55) 100%)' }} />
    </AbsoluteFill>
  );
};

/* ---------- Captions on torn paper strips, with a speaker tab ---------- */
// Wrap a word in *stars* to highlight it.
export const PaperCaption: React.FC<{ text: string; frames: number; speaker?: Who | 'both'; y?: number }> = ({
  text, frames, speaker, y = 1230,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  const per = Math.max(2, Math.min(7, (frames * 0.6) / Math.max(1, words.length)));
  const tilt = (random(text) - 0.5) * 3;
  const pop = spring({ frame, fps, config: { damping: 14 } });
  const tabColour = speaker === 'cara' ? theme.mustard : speaker === 'lila' ? theme.blush : '#d8cbb3';
  const tabName = speaker === 'both' ? 'CARA + LILA' : speaker ? who[speaker].name.toUpperCase() : '';
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: y, display: 'flex', justifyContent: 'center' }}>
      <div style={{ position: 'relative', maxWidth: 900, transform: `rotate(${tilt}deg) scale(${0.9 + 0.1 * pop})`, opacity: pop }}>
        {tabName ? (
          <div
            style={{
              position: 'absolute', top: -38, left: 26, background: tabColour, color: theme.ink, fontFamily: SANS,
              fontWeight: 800, fontSize: 28, letterSpacing: 3, padding: '6px 16px', borderRadius: '8px 8px 0 0',
            }}
          >
            {tabName}
          </div>
        ) : null}
        <div
          style={{
            background: '#fbf7ee', padding: '22px 34px 26px', boxShadow: '0 10px 24px rgba(0,0,0,0.35)',
            clipPath: 'polygon(0 4%, 6% 0, 18% 3%, 33% 0, 51% 2%, 68% 0, 84% 3%, 100% 0, 99% 50%, 100% 97%, 85% 100%, 66% 97%, 49% 100%, 31% 97%, 15% 100%, 0 96%, 1% 50%)',
            fontFamily: SANS, fontWeight: 800, fontSize: 60, lineHeight: 1.18, color: theme.ink, textAlign: 'center',
          }}
        >
          {words.map((raw, i) => {
            const hot = /^\*.*\*[.,!?]*$/.test(raw);
            const wd = raw.replace(/\*/g, '');
            const t = frame - i * per;
            const o = interpolate(t, [0, 3], [0, 1], clamp);
            const ty = interpolate(t, [0, 5], [14, 0], { ...clamp, easing: Easing.out(Easing.back(2)) });
            return (
              <span
                key={i}
                style={{
                  display: 'inline-block', margin: '0 8px', opacity: o, transform: `translateY(${ty}px)`,
                  background: hot ? theme.mustard : 'transparent', padding: hot ? '0 10px' : 0,
                  transformOrigin: 'bottom',
                }}
              >
                {wd}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------- Phone notification (Dev) ---------- */
export const PhoneText: React.FC<{ from: string; text: string }> = ({ from, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 15 } });
  const buzz = frame < 14 ? Math.sin(frame * 3) * 6 : 0;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 230, transform: `translate(${buzz}px, ${(1 - s) * -260}px)` }}>
      <div
        style={{
          display: 'flex', gap: 24, alignItems: 'center', background: 'rgba(250,248,244,0.94)', borderRadius: 36,
          padding: '26px 30px', boxShadow: '0 18px 40px rgba(0,0,0,0.45)', fontFamily: SANS,
        }}
      >
        <div style={{ width: 84, height: 84, borderRadius: 20, background: '#3fbf5a', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="48" height="48" viewBox="0 0 48 48"><path d="M24 6C13 6 4 13 4 22c0 5 3 10 8 13l-2 8 9-5c2 .5 3 .5 5 .5 11 0 20-7 20-16S35 6 24 6z" fill="#fff" /></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, color: '#6b6258', fontWeight: 600 }}>
            <span style={{ color: theme.ink, fontWeight: 800 }}>{from}</span>
            <span>now</span>
          </div>
          <div style={{ fontSize: 44, color: theme.ink, marginTop: 4, lineHeight: 1.2 }}>{text}</div>
        </div>
      </div>
    </div>
  );
};

/* ---------- Character: real cut-out (default from the character set), else a stand-in ---------- */
export const DEFAULT_CUTOUT: Record<Who, string | undefined> = {
  cara: 'assets/cara/talk-cutout-clean.png',
  lila: 'assets/lila/talk-cutout-clean.png',
};

export const EXPRESSIONS = ['neutral', 'laugh', 'talk-open', 'talk-closed', 'unimpressed', 'surprised', 'thinking', 'wince', 'proud'] as const;

/* ---------- Expression bubble: a close-up of the face, for reactions ---------- */
// face 'talk' swaps between the open and closed mouth while the line plays.
export const FaceBubble: React.FC<{ w: Who; face: string; talking: boolean; side: 'left' | 'right' }> = ({ w, face, talking, side }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 4, fps, config: { damping: 11 } });
  const open = talking && random(`f${w}${Math.floor(frame / 3)}`) > 0.42;
  const name = face === 'talk' ? (open ? 'talk-open' : 'talk-closed') : face;
  const ring = w === 'cara' ? theme.mustard : theme.blush;
  return (
    <div
      style={{
        position: 'absolute', top: 210, [side]: 50, width: 300, height: 300, borderRadius: '50%', overflow: 'hidden',
        border: `10px solid ${ring}`, boxShadow: '0 14px 30px rgba(0,0,0,0.45)',
        transform: `scale(${s}) rotate(${side === 'left' ? -4 : 4}deg)`,
      }}
    >
      <Img src={staticFile(`assets/${w}/expressions/${name}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};
export const Sticker: React.FC<{
  w: Who; talking: boolean; pose?: string; poseTalk?: string; place: 'left' | 'right' | 'centre'; enter?: boolean;
}> = ({ w, talking, pose, poseTalk, place, enter }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const inS = enter ? spring({ frame, fps, config: { damping: 13 } }) : 1;
  const bob = talking ? Math.sin(frame / 2.6) * 5 : Math.sin(frame / 20) * 3;
  const tilt = talking ? Math.sin(frame / 7) * 1.6 : 0;
  const mouthOpen = talking && random(`m${w}${Math.floor(frame / 3)}`) > 0.42;
  const blink = frame % 87 < 3;
  const x = place === 'left' ? -50 : place === 'right' ? 570 : 270;
  const fromX = place === 'right' ? 600 : -600;
  const style: React.CSSProperties = {
    position: 'absolute', bottom: -40, left: x, width: 560, height: 996,
    transform: `translate(${(1 - inS) * fromX}px, ${bob}px) rotate(${tilt + (place === 'right' ? 2 : place === 'left' ? -2 : 0)}deg)`,
    filter: 'drop-shadow(0 0 0 #fff) drop-shadow(6px 0 0 #fff) drop-shadow(-6px 0 0 #fff) drop-shadow(0 6px 0 #fff) drop-shadow(0 -6px 0 #fff) drop-shadow(0 22px 26px rgba(0,0,0,0.45))',
  };
  // Real character: the given pose, else the default cut-out from the locked character set.
  const base = pose ?? DEFAULT_CUTOUT[w];
  if (base) {
    const src = mouthOpen && poseTalk ? poseTalk : base;
    // Talking: a little lean and lift, like a breath between words.
    const lift = talking ? (mouthOpen ? -6 : 0) : 0;
    return (
      <Img
        src={staticFile(src)}
        style={{ ...style, objectFit: 'contain', objectPosition: 'bottom', transform: `${style.transform} translateY(${lift}px)` }}
      />
    );
  }
  const c = who[w];
  style.height = 760;
  const isCara = w === 'cara';
  const iris = isCara ? '#4f8a4a' : '#7e9384';
  return (
    <svg viewBox="0 0 560 760" style={style}>
      {/* hair behind */}
      {isCara ? (
        <g fill={c.hair}>
          {[[150, 210, 80], [410, 210, 80], [130, 320, 80], [430, 320, 80], [150, 430, 70], [410, 430, 70], [200, 130, 80], [360, 130, 80], [280, 100, 85], [170, 520, 55], [390, 520, 55]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      ) : (
        <path d="M120 300 Q110 110 280 95 Q450 110 440 300 Q460 470 420 560 L140 560 Q100 470 120 300 Z" fill={c.hair} />
      )}
      {/* shoulders */}
      <path d="M40 760 Q50 560 280 545 Q510 560 520 760 Z" fill={c.top} stroke={theme.ink} strokeWidth="5" />
      {isCara ? (
        <>
          <path d="M200 560 Q280 620 360 560" fill="none" stroke="#b9842a" strokeWidth="10" />
          <line x1="235" y1="585" x2="228" y2="690" stroke="#f3e6c8" strokeWidth="7" strokeLinecap="round" />
          <line x1="325" y1="585" x2="332" y2="690" stroke="#f3e6c8" strokeWidth="7" strokeLinecap="round" />
        </>
      ) : (
        Array.from({ length: 9 }, (_, i) => <line key={i} x1={110 + i * 42} y1="600" x2={100 + i * 45} y2="760" stroke="#d79c90" strokeWidth="5" />)
      )}
      {/* neck + face */}
      <rect x="240" y="430" width="80" height="130" rx="30" fill={c.skin} />
      <ellipse cx="280" cy="330" rx="128" ry="150" fill={c.skin} stroke={theme.ink} strokeWidth="4" />
      {/* necklaces */}
      {isCara ? (
        <g fill="none" stroke="#d4a62a" strokeWidth="4">
          <path d="M235 540 Q280 585 325 540" />
          <path d="M225 545 Q280 610 335 545" />
          <path d="M280 598 v22 M271 606 h18" strokeWidth="5" />
        </g>
      ) : (
        <g>
          <path d="M240 545 Q280 580 320 545" fill="none" stroke="#d4a62a" strokeWidth="3" />
          <circle cx="280" cy="573" r="6" fill="#d4a62a" />
        </g>
      )}
      {/* fringe / front hair */}
      {isCara ? (
        <g fill={c.hair}>
          {[[200, 205, 48], [250, 190, 50], [310, 190, 50], [360, 205, 48], [165, 255, 40], [395, 255, 40]].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} />
          ))}
        </g>
      ) : (
        <path d="M150 290 Q170 160 300 175 Q240 200 220 260 Q320 190 420 280 Q420 180 300 150 Q150 150 150 290 Z" fill={c.hair} />
      )}
      {/* freckles */}
      {[[215, 372], [232, 384], [250, 370], [310, 370], [328, 384], [345, 372], [270, 392], [292, 392]].map(([fx, fy], i) => (
        <circle key={i} cx={fx} cy={fy} r={isCara ? 4 : 3} fill="#b9784e" opacity={isCara ? 0.7 : 0.45} />
      ))}
      {/* brows */}
      <path d="M200 280 q 30 -16 58 -4" stroke={isCara ? '#3f2617' : '#a9844a'} strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M302 276 q 28 -12 58 4" stroke={isCara ? '#3f2617' : '#a9844a'} strokeWidth="9" fill="none" strokeLinecap="round" />
      {/* eyes, to camera */}
      {blink ? (
        <>
          <path d="M205 330 q 25 10 50 0" stroke={theme.ink} strokeWidth="6" fill="none" />
          <path d="M305 330 q 25 10 50 0" stroke={theme.ink} strokeWidth="6" fill="none" />
        </>
      ) : (
        [230, 330].map((ex) => (
          <g key={ex}>
            <ellipse cx={ex} cy="325" rx="30" ry="22" fill="#fff" stroke={theme.ink} strokeWidth="4" />
            <circle cx={ex} cy="327" r="15" fill={iris} />
            <circle cx={ex} cy="327" r="7" fill="#1d1a17" />
            <circle cx={ex + 5} cy="321" r="4" fill="#fff" />
          </g>
        ))
      )}
      <path d="M280 345 q -10 30 2 40" stroke="#c99475" strokeWidth="5" fill="none" strokeLinecap="round" />
      <ellipse cx="200" cy="398" rx="26" ry="14" fill="#f19a8a" opacity="0.35" />
      <ellipse cx="360" cy="398" rx="26" ry="14" fill="#f19a8a" opacity="0.35" />
      {mouthOpen ? (
        <path d="M240 418 Q280 470 320 418 Q280 430 240 418 Z" fill="#7a2e2a" stroke={theme.ink} strokeWidth="3" />
      ) : (
        <path d="M236 418 Q280 452 324 418" stroke="#7a2e2a" strokeWidth="7" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
};

/* ---------- Price sticker that hangs on the product in-scene ---------- */
export const HangTag: React.FC<{ price: number; name: string; x: number; y: number }> = ({ price, name, x, y }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - 26, fps, config: { damping: 8 } });
  const swing = Math.sin(frame / 9) * 4 * s;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transformOrigin: 'bottom center', transform: `scale(${s}) rotate(${swing - 6}deg)` }}>
      <div style={{ background: theme.red, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 64, padding: '14px 30px', borderRadius: 16, boxShadow: '0 10px 22px rgba(0,0,0,0.4)', textAlign: 'center' }}>
        £{price.toFixed(2)}
        <div style={{ fontSize: 24, fontWeight: 600, maxWidth: 300 }}>{name}</div>
      </div>
      <div style={{ width: 4, height: 70, background: '#2b2420', margin: '0 auto' }} />
    </div>
  );
};

/* ---------- Soft call to action ---------- */
export const SoftCTA: React.FC<{ lead: string; keyword: string }> = ({ lead, keyword }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 12 } });
  const s2 = spring({ frame: frame - 10, fps, config: { damping: 9 } });
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 300, textAlign: 'center', fontFamily: SANS, fontWeight: 800 }}>
      <div style={{ display: 'inline-block', background: '#fbf7ee', color: theme.ink, fontSize: 58, padding: '18px 34px', transform: `rotate(-2deg) translateY(${(1 - s) * -80}px)`, opacity: s, boxShadow: '0 10px 24px rgba(0,0,0,0.35)' }}>
        {lead}
      </div>
      <div style={{ marginTop: 26 }}>
        <span style={{ display: 'inline-block', background: theme.mustard, color: theme.ink, fontSize: 76, padding: '16px 40px', transform: `rotate(2deg) scale(${s2})`, boxShadow: '0 10px 24px rgba(0,0,0,0.35)' }}>
          Comment {keyword}
        </span>
      </div>
    </div>
  );
};
