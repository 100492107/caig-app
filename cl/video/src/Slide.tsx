import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { theme } from './theme';

// One slide of a TikTok / Instagram photo carousel. Rendered as a still image.
// Every slideshow is a JSON file in cl/slides/<id>.json; see cl/social.md.

export type SlideText = {
  text: string; // wrap a word in *stars* to highlight it
  y?: number; // top of the text block, px from the top (default 300)
  size?: number; // font size (default 72)
  style?: 'outline' | 'box'; // TikTok-native looks: white with black outline, or black on a white box
  who?: 'cara' | 'lila'; // dialogue: shows a small name tag in the character's colour above the line
};

export type Slide = {
  image: string; // under cl/, e.g. "assets/duo/test-sofa.jpg"
  focus?: string; // CSS object-position for the crop, e.g. "50% 30%"
  zoom?: number; // 1 = fit the frame, 1.3 = punch in
  texts?: SlideText[];
  dev?: string; // a text message from Dev the landlord, shown as a phone notification
  devY?: number;
  product?: { name: string; price_gbp: number; image?: string }; // a price sticker (product slides only)
  tag?: [number, number];
};

export type SlideshowProps = {
  id: string;
  is_ad: boolean;
  slides: Slide[];
  index?: number; // which slide to draw
};

const FONT = '"Proxima Nova", "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';

const WHO = {
  cara: { name: 'CARA', bg: '#E8A317', ink: '#1d1408' },
  lila: { name: 'LILA', bg: '#F2B8C6', ink: '#2a1219' },
} as const;

const Words: React.FC<{ t: SlideText }> = ({ t }) => {
  const size = t.size ?? 72;
  const box = t.style === 'box';
  const parts = t.text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const tag = t.who ? WHO[t.who] : null;
  return (
    <div style={{ position: 'absolute', left: 70, right: 70, top: t.y ?? 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
      {tag ? (
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: Math.round(size * 0.5), letterSpacing: 2, color: tag.ink, background: tag.bg, padding: '4px 18px', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.35)' }}>
          {tag.name}
        </div>
      ) : null}
      <div
        style={{
          fontFamily: FONT, fontWeight: 800, fontSize: size, lineHeight: 1.22, textAlign: 'center',
          color: box ? theme.ink : '#fff',
          background: box ? 'rgba(255,255,255,0.96)' : 'transparent',
          padding: box ? '14px 26px' : 0, borderRadius: box ? 18 : 0,
          WebkitTextStroke: box ? undefined : `${Math.round(size / 9)}px #000`,
          paintOrder: 'stroke fill',
          textShadow: box ? undefined : '0 4px 14px rgba(0,0,0,0.35)',
          whiteSpace: 'pre-line',
        }}
      >
        {parts.map((p, i) =>
          p.startsWith('*') ? (
            <span key={i} style={{ color: box ? theme.red : '#FFD60A' }}>{p.slice(1, -1)}</span>
          ) : (
            <span key={i}>{p}</span>
          ),
        )}
      </div>
    </div>
  );
};

const DevText: React.FC<{ text: string; y: number }> = ({ text, y }) => (
  <div style={{ position: 'absolute', left: 50, right: 50, top: y }}>
    <div
      style={{
        display: 'flex', gap: 24, alignItems: 'center', background: 'rgba(246,244,240,0.96)', borderRadius: 38,
        padding: '26px 30px', boxShadow: '0 18px 44px rgba(0,0,0,0.45)', fontFamily: FONT,
      }}
    >
      <div style={{ width: 88, height: 88, borderRadius: 22, background: '#3fbf5a', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="50" height="50" viewBox="0 0 48 48"><path d="M24 6C13 6 4 13 4 22c0 5 3 10 8 13l-2 8 9-5c2 .5 3 .5 5 .5 11 0 20-7 20-16S35 6 24 6z" fill="#fff" /></svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 30, color: '#6b6258', fontWeight: 600 }}>
          <span style={{ color: theme.ink, fontWeight: 800 }}>Dev (landlord)</span>
          <span>now</span>
        </div>
        <div style={{ fontSize: 46, color: theme.ink, marginTop: 6, lineHeight: 1.2 }}>{text}</div>
      </div>
    </div>
  </div>
);

const Pill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ background: 'rgba(20,16,14,0.7)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 30 }}>
    {children}
  </div>
);

export const SlideStill: React.FC<SlideshowProps> = ({ slides, index = 0, is_ad }) => {
  const s = slides[index];
  if (!s) return <AbsoluteFill style={{ background: '#000' }} />;
  return (
    <AbsoluteFill style={{ background: '#111', overflow: 'hidden' }}>
      <Img
        src={staticFile(s.image)}
        style={{
          width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.focus ?? '50% 50%',
          transform: `scale(${s.zoom ?? 1})`, transformOrigin: s.focus ?? '50% 50%',
        }}
      />
      {(s.texts ?? []).map((t, i) => <Words key={i} t={t} />)}
      {s.dev ? <DevText text={s.dev} y={s.devY ?? 330} /> : null}
      {s.product ? (
        <div
          style={{
            position: 'absolute', left: s.tag?.[0] ?? 620, top: s.tag?.[1] ?? 1300, background: theme.red, color: '#fff',
            fontFamily: FONT, fontWeight: 800, fontSize: 70, padding: '14px 30px', borderRadius: 18, transform: 'rotate(-5deg)',
            boxShadow: '0 12px 26px rgba(0,0,0,0.45)', textAlign: 'center',
          }}
        >
          £{s.product.price_gbp.toFixed(2)}
          <div style={{ fontSize: 26, fontWeight: 600, maxWidth: 320 }}>{s.product.name}</div>
        </div>
      ) : null}
      {/* Labels sit low on the slide, clear of TikTok's top bar. Bottom-right is covered by the like/share buttons. */}
      <div style={{ position: 'absolute', left: 40, bottom: 330, display: 'flex', gap: 12 }}>
        {is_ad ? <Pill>Ad</Pill> : null}
      </div>
    </AbsoluteFill>
  );
};
