import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Caption } from './Episode';

// A fast-cut episode: many short beats (1–3s), each a shot with a camera move,
// an optional line (voice file + caption + mouth flaps on face shots), a Dev text
// and sound effects, all over one continuous music bed.
// Each episode is cl/cuts/<id>.json. Render: npm run cut -- <id>

export const CUT_FPS = 30;
type Who = 'cara' | 'lila';
export type Sfx = { src: string; at?: number; vol?: number; trim?: number; len?: number };
export type Shot =
  | { type: 'still'; src: string; focus?: [number, number] }
  | { type: 'clip'; src: string; from?: number }
  | { type: 'face'; who: Who; expr: string; bg: string };
export type Beat = {
  shot: Shot;
  sec: number; // filled in by the render script from the voice length when there is one
  move?: 'push' | 'pull' | 'punch' | 'shake' | 'left' | 'right' | 'none';
  who?: Who;
  line?: string;
  voice?: string; // e.g. voices/the-deposit-01/03.mp3
  text?: string; // a text message from Dev
  sfx?: Sfx[];
  title?: string; // a big card word, e.g. "THE KIT"
};
export type CutProps = {
  id: string;
  is_ad: boolean;
  ident?: boolean;
  music?: { src: string; vol?: number; from?: number };
  beats: Beat[];
  end?: { title: string; sub?: string; bg: string; sec?: number };
};

export const cutFrames = (p: CutProps) =>
  Math.max(1, Math.round((p.beats.reduce((n, b) => n + b.sec, 0) + (p.end ? p.end.sec ?? 2 : 0)) * CUT_FPS));

const FONT = '"Proxima Nova", "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';

const useMove = (move: Beat['move'], dur: number) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = Math.min(1, f / Math.max(1, dur));
  switch (move) {
    case 'pull': return `scale(${1.18 - 0.13 * t})`;
    case 'punch': {
      const s = spring({ frame: f, fps, config: { damping: 14, stiffness: 260 } });
      return `scale(${1.35 - 0.25 * s})`;
    }
    case 'shake': {
      const k = Math.max(0, 1 - f / 12) * 14;
      return `translate(${Math.sin(f * 2.1) * k}px, ${Math.cos(f * 2.7) * k}px) scale(1.08)`;
    }
    case 'left': return `scale(1.15) translateX(${30 - 60 * t}px)`;
    case 'right': return `scale(1.15) translateX(${-30 + 60 * t}px)`;
    case 'none': return 'scale(1)';
    default: return `scale(${1.04 + 0.12 * t})`; // push
  }
};

const Face: React.FC<{ who: Who; expr: string; bg: string; talking: boolean }> = ({ who, expr, bg, talking }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 13, stiffness: 240 } });
  const e = talking ? (Math.floor(f / 4) % 2 ? 'talk-open' : 'talk-closed') : expr;
  const ring = who === 'cara' ? '#E8A317' : '#F2B8C6';
  return (
    <AbsoluteFill>
      <Img src={staticFile(bg)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.55)', transform: 'scale(1.1)' }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 900, height: 900, borderRadius: 60, overflow: 'hidden', border: `14px solid ${ring}`, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transform: `translateY(-120px) scale(${0.8 + 0.2 * pop}) rotate(${who === 'cara' ? -2 : 2}deg)` }}>
          <Img src={staticFile(`assets/${who}/expressions/${e}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const DevText: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 200 } });
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 330, transform: `translateY(${(1 - s) * -80}px) scale(${0.85 + 0.15 * s})`, opacity: s }}>
      <div style={{ background: 'rgba(245,245,247,0.97)', borderRadius: 34, padding: '26px 34px', boxShadow: '0 20px 50px rgba(0,0,0,0.45)', fontFamily: FONT }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 12 }}>
          <div style={{ width: 58, height: 58, borderRadius: 29, background: '#3fbf5a', color: '#fff', fontWeight: 900, fontSize: 30, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>D</div>
          <div style={{ fontWeight: 800, fontSize: 34, color: '#111' }}>Dev (Landlord)</div>
          <div style={{ marginLeft: 'auto', fontSize: 26, color: '#888' }}>now</div>
        </div>
        <div style={{ fontSize: 46, fontWeight: 600, color: '#111', lineHeight: 1.25 }}>{text}</div>
      </div>
    </div>
  );
};

const TitleWord: React.FC<{ t: string }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 10, stiffness: 260 } });
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 118, color: '#FFD60A', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', whiteSpace: 'nowrap', transform: `scale(${1.5 - 0.5 * s}) rotate(-4deg)`, opacity: Math.min(1, s * 1.5) }}>{t}</div>
    </AbsoluteFill>
  );
};

const BeatView: React.FC<{ b: Beat; dur: number }> = ({ b, dur }) => {
  const tf = useMove(b.move, dur);
  const s = b.shot;
  const talking = !!b.line && s.type === 'face' && b.who === s.who;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {s.type === 'face' ? (
        <AbsoluteFill style={{ transform: tf }}><Face who={s.who} expr={s.expr} bg={s.bg} talking={talking} /></AbsoluteFill>
      ) : s.type === 'clip' ? (
        <AbsoluteFill style={{ transform: tf }}>
          <OffthreadVideo muted src={staticFile(s.src)} startFrom={Math.round((s.from ?? 0) * CUT_FPS)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: tf, transformOrigin: s.focus ? `${s.focus[0] * 100}% ${s.focus[1] * 100}%` : 'center' }}>
          <Img src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      )}
      {b.title ? <TitleWord t={b.title} /> : null}
      {b.text ? <DevText text={b.text} /> : null}
      {b.line ? <Caption c={{ text: b.line, from: 0, to: b.sec, who: b.who }} /> : null}
      {b.voice ? <Audio src={staticFile(b.voice)} /> : null}
      {(b.sfx ?? []).map((x, i) => (
        <Sequence key={i} from={Math.round((x.at ?? 0) * CUT_FPS)} durationInFrames={x.len ? Math.round(x.len * CUT_FPS) : undefined}>
          <Audio src={staticFile(x.src)} volume={x.vol ?? 0.8} startFrom={Math.round((x.trim ?? 0) * CUT_FPS)} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const Ident: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6, 40, 50], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: 8, color: '#E8B84A', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>CARA &amp; LILA</div>
  );
};

export const Cut: React.FC<CutProps> = ({ beats, music, is_ad, ident, end }) => {
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  let at = 0;
  const spans = beats.map((b) => { const from = Math.round(at * CUT_FPS); at += b.sec; return { from, to: Math.round(at * CUT_FPS) }; });
  // Music dips under spoken lines.
  const speaking = beats.some((b, i) => b.voice && f >= spans[i].from && f < spans[i].to);
  const mvol = (music?.vol ?? 0.35) * (speaking ? 0.45 : 1) * interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {beats.map((b, i) => (
        <Sequence key={i} from={spans[i].from} durationInFrames={Math.max(1, spans[i].to - spans[i].from)}>
          <BeatView b={b} dur={spans[i].to - spans[i].from} />
        </Sequence>
      ))}
      {end ? (
        <Sequence from={Math.round(at * CUT_FPS)}>
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Img src={staticFile(end.bg)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.45)' }} />
            <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 104, color: '#FFD60A', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textAlign: 'center', whiteSpace: 'pre-line' }}>{end.title}</div>
            {end.sub ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 26, textAlign: 'center', whiteSpace: 'pre-line' }}>{end.sub}</div> : null}
            <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 46 }}>@caraandlila</div>
          </AbsoluteFill>
        </Sequence>
      ) : null}
      {ident ? <Sequence durationInFrames={50}><Ident /></Sequence> : null}
      {music ? <Audio src={staticFile(music.src)} startFrom={Math.round((music.from ?? 0) * CUT_FPS)} volume={() => mvol} /> : null}
      {is_ad ? <div style={{ position: 'absolute', left: 40, top: 230, background: 'rgba(20,16,14,0.7)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 30 }}>Ad</div> : null}
    </AbsoluteFill>
  );
};
