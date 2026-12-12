import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { theme, who } from '../theme';
import type { Product, Who } from '../types';

const asset = (p?: string) => (p ? staticFile(p) : undefined);

/* ---------- Paper collage background ---------- */
export const Paper: React.FC<{ background?: string }> = ({ background }) => (
  <AbsoluteFill style={{ backgroundColor: theme.paper }}>
    <AbsoluteFill
      style={{
        backgroundImage: `repeating-linear-gradient(0deg, rgba(0,0,0,0.025) 0 2px, transparent 2px 6px),
          radial-gradient(circle at 20% 15%, rgba(255,255,255,0.6), transparent 45%),
          radial-gradient(circle at 80% 85%, rgba(160,120,80,0.18), transparent 50%)`,
      }}
    />
    {background ? (
      <Img
        src={asset(background)!}
        style={{
          position: 'absolute', left: 60, top: 220, width: 960, height: 1180, objectFit: 'cover',
          borderRadius: 12, transform: 'rotate(-1.2deg)', boxShadow: '0 18px 40px rgba(0,0,0,0.25)',
          border: '14px solid white',
        }}
      />
    ) : null}
  </AbsoluteFill>
);

/* ---------- Ad label (AI disclosure is in the caption and the platform setting, not on the picture: Joe, 9 Dec) ---------- */
export const Labels: React.FC<{ isAd: boolean }> = ({ isAd }) => {
  const pill: React.CSSProperties = {
    background: 'rgba(43,36,32,0.82)', color: 'white', fontFamily: theme.font, fontWeight: 700,
    fontSize: 34, padding: '10px 22px', borderRadius: 40,
  };
  return (
    <AbsoluteFill style={{ padding: '120px 50px', flexDirection: 'row', justifyContent: 'flex-start', alignItems: 'flex-start' }}>
      <div style={{ ...pill, visibility: isAd ? 'visible' : 'hidden' }}>Ad</div>
    </AbsoluteFill>
  );
};

/* ---------- Character cut-out with mouth swap ---------- */
export const Character: React.FC<{
  w: Who; talking: boolean; pose?: string; poseTalk?: string; enterFrame?: number; solo?: boolean;
}> = ({ w, talking, pose, poseTalk, enterFrame = 0, solo }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const c = who[w];
  const pop = spring({ frame: frame - enterFrame, fps, config: { damping: 12 } });
  const bob = talking ? Math.sin(frame / 3) * 6 : Math.sin(frame / 18) * 3;
  const mouthOpen = talking && Math.floor(frame / 4) % 2 === 0;
  const left = solo ? 320 : c.side === 'left' ? 60 : 580;
  const style: React.CSSProperties = {
    position: "absolute", bottom: -40, left, width: 440, height: 790,
    transform: `translateY(${(1 - pop) * 300 + bob}px)`,
  };
  if (pose) {
    const src = mouthOpen && poseTalk ? poseTalk : pose;
    return <Img src={asset(src)!} style={{ ...style, objectFit: 'contain', objectPosition: 'bottom' }} />;
  }
  // Placeholder figure until the real cut-outs exist.
  return (
    <svg viewBox="0 0 500 900" style={style}>
      <rect x="70" y="520" width="360" height="380" rx="150" fill={c.top} stroke={theme.ink} strokeWidth="6" />
      <ellipse cx="250" cy="330" rx="150" ry="185" fill={c.hair} />
      <ellipse cx="250" cy="350" rx="115" ry="140" fill={c.skin} stroke={theme.ink} strokeWidth="5" />
      <circle cx="205" cy="335" r="12" fill={theme.green} />
      <circle cx="295" cy="335" r="12" fill={theme.green} />
      {mouthOpen ? (
        <ellipse cx="250" cy="420" rx="28" ry="20" fill="#7a2e2a" />
      ) : (
        <path d="M215 410 Q250 440 285 410" stroke="#7a2e2a" strokeWidth="7" fill="none" strokeLinecap="round" />
      )}
      <text x="250" y="760" textAnchor="middle" fontFamily={theme.display} fontSize="56" fill={theme.ink}>
        {c.name.toUpperCase()}
      </text>
    </svg>
  );
};

/* ---------- Burned-in captions, word by word ---------- */
export const Caption: React.FC<{ text: string; durationInFrames: number; big?: boolean; y?: number }> = ({
  text, durationInFrames, big, y = 1180,
}) => {
  const frame = useCurrentFrame();
  const words = text.split(/\s+/).filter(Boolean);
  const perWord = Math.max(2, Math.min(8, (durationInFrames * 0.7) / Math.max(1, words.length)));
  return (
    <div
      style={{
        position: 'absolute', left: 70, right: 70, top: y, textAlign: 'center', fontFamily: theme.display,
        fontSize: big ? 92 : 68, lineHeight: 1.12, color: 'white',
        WebkitTextStroke: `${big ? 10 : 8}px ${theme.ink}`, paintOrder: 'stroke fill',
      }}
    >
      {words.map((wd, i) => {
        const t = frame - i * perWord;
        const s = interpolate(t, [0, 5], [0.6, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        const o = interpolate(t, [0, 2], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <span key={i} style={{ display: 'inline-block', margin: '0 12px', transform: `scale(${s})`, opacity: o }}>
            {wd}
          </span>
        );
      })}
    </div>
  );
};

/* ---------- Price tag sticker ---------- */
export const PriceTag: React.FC<{ price: number; style?: React.CSSProperties }> = ({ price, style }) => (
  <div
    style={{
      background: theme.red, color: 'white', fontFamily: theme.display, fontSize: 64, padding: '14px 34px',
      borderRadius: 14, transform: 'rotate(6deg)', boxShadow: '0 8px 18px rgba(0,0,0,0.3)', ...style,
    }}
  >
    £{price.toFixed(2)}
  </div>
);

/* ---------- Product card ---------- */
export const ProductCard: React.FC<{ p: Product; width?: number; tilt?: number; delay?: number }> = ({
  p, width = 720, tilt = -2, delay = 0,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - delay, fps, config: { damping: 11 } });
  return (
    <div
      style={{
        width, background: 'white', padding: 24, borderRadius: 10, boxShadow: '0 20px 40px rgba(0,0,0,0.25)',
        transform: `rotate(${tilt}deg) scale(${s})`, position: 'relative',
      }}
    >
      {p.image ? (
        <Img src={asset(p.image)!} style={{ width: '100%', height: width * 0.85, objectFit: 'contain' }} />
      ) : (
        <div
          style={{
            width: '100%', height: width * 0.85, background: theme.paperDark, display: 'flex', alignItems: 'center',
            justifyContent: 'center', fontFamily: theme.font, fontSize: 40, color: theme.ink, textAlign: 'center',
          }}
        >
          product photo
        </div>
      )}
      <div style={{ fontFamily: theme.font, fontWeight: 700, fontSize: 40, color: theme.ink, marginTop: 16 }}>{p.name}</div>
      <div style={{ fontFamily: theme.font, fontSize: 30, color: '#6b5f55' }}>{p.retailer}</div>
      <PriceTag price={p.price_gbp} style={{ position: 'absolute', right: -30, top: -30 }} />
    </div>
  );
};

/* ---------- Before / after wipe ---------- */
export const BeforeAfter: React.FC<{ before?: string; after?: string; durationInFrames: number }> = ({
  before, after, durationInFrames,
}) => {
  const frame = useCurrentFrame();
  const x = interpolate(frame, [durationInFrames * 0.25, durationInFrames * 0.65], [0, 100], {
    extrapolateLeft: 'clamp', extrapolateRight: 'clamp',
  });
  const box: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };
  const ph = (label: string, bg: string) => (
    <div style={{ ...box, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: theme.display, fontSize: 60, color: 'white' }}>
      {label}
    </div>
  );
  const tag = (t: string, side: 'left' | 'right') => (
    <div style={{ position: 'absolute', top: 24, [side]: 24, background: theme.ink, color: 'white', fontFamily: theme.display, fontSize: 40, padding: '6px 18px', borderRadius: 8 }}>{t}</div>
  );
  return (
    <div style={{ position: 'absolute', left: 70, top: 260, width: 940, height: 880, border: '14px solid white', boxShadow: '0 18px 40px rgba(0,0,0,0.25)', overflow: 'hidden', background: 'white' }}>
      {after ? <Img src={asset(after)!} style={box} /> : ph('after', theme.green)}
      <div style={{ position: 'absolute', inset: 0, clipPath: `inset(0 0 0 ${x}%)` }}>
        {before ? <Img src={asset(before)!} style={box} /> : ph('before', '#8a8178')}
        {tag('BEFORE', 'right')}
      </div>
      {x > 10 ? tag('AFTER', 'left') : null}
      <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${x}%`, width: 10, background: 'white', transform: 'translateX(-5px)' }} />
    </div>
  );
};

/* ---------- Text message (Dev) ---------- */
export const TextMessage: React.FC<{ from: string; text: string }> = ({ from, text }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 13 } });
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 380, transform: `translateY(${(1 - s) * -200}px)`, opacity: s }}>
      <div style={{ background: 'white', borderRadius: 30, padding: '26px 34px', boxShadow: '0 16px 36px rgba(0,0,0,0.25)', fontFamily: theme.font }}>
        <div style={{ fontWeight: 700, fontSize: 34, color: '#6b5f55' }}>{from}</div>
        <div style={{ fontSize: 52, color: theme.ink, marginTop: 8 }}>{text}</div>
      </div>
    </div>
  );
};

/* ---------- End cards ---------- */
const Card: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame, fps, config: { damping: 10 } });
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 420, background: theme.mustard, borderRadius: 24, padding: '60px 40px', textAlign: 'center', transform: `scale(${s}) rotate(-2deg)`, boxShadow: '0 20px 40px rgba(0,0,0,0.3)', fontFamily: theme.display, color: theme.ink }}>
      {children}
    </div>
  );
};

export const KeywordCard: React.FC<{ keyword: string }> = ({ keyword }) => (
  <Card>
    <div style={{ fontSize: 64 }}>Comment</div>
    <div style={{ fontSize: 170, color: 'white', WebkitTextStroke: `10px ${theme.ink}`, paintOrder: 'stroke fill' }}>{keyword}</div>
    <div style={{ fontSize: 64 }}>for the link</div>
  </Card>
);

export const VoteCard: React.FC = () => (
  <Card>
    <div style={{ fontSize: 110 }}>Who wins?</div>
    <div style={{ fontSize: 56, marginTop: 20 }}>Comment CARA or LILA</div>
  </Card>
);
