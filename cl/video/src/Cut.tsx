import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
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
  | { type: 'face'; who: Who; expr: string; bg: string; mouths?: boolean };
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
  sub?: string; // a smaller line under the title
  stamp?: string; // a red time stamp, e.g. "1:07AM"
};
export type Cue = { src: string; beat: number; until?: number; vol?: number; from?: number }; // beats count from 1
export type CutProps = {
  id: string;
  is_ad: boolean;
  ident?: boolean;
  music?: { src: string; vol?: number; from?: number };
  cues?: Cue[]; // music that starts and stops on given beats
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

// Loudness of the voice at this frame, 0..1, scaled to the clip's own peak.
// Drives the mouth (open only on real sound), head bob and emphasis nods.
export const useVoice = (src: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = useAudioData(staticFile(src));
  const lv = (fr: number) => {
    if (!data || fr < 0 || fr / fps > data.durationInSeconds) return 0;
    const v = visualizeAudio({ audioData: data, frame: fr, fps, numberOfSamples: 32 });
    return v.slice(1, 12).reduce((a, b) => a + b, 0) / 11;
  };
  const peak = React.useMemo(() => {
    if (!data) return 1;
    let m = 0;
    for (let i = 0; i < data.durationInSeconds * fps; i += 2) m = Math.max(m, lv(i));
    return m || 1;
  }, [data]);
  if (!data) return { level: 0, speaking: false, done: false };
  const level = Math.min(1, Math.max(lv(f), lv(f - 1) * 0.7) / peak);
  return { level, speaking: level > 0.22, done: f / fps > data.durationInSeconds - 0.05 };
};

type FaceProps = { who: Who; expr: string; bg: string; level?: number; speaking?: boolean; done?: boolean; voiced?: boolean; mouths?: boolean };
// Mouth shapes are edits of the same picture (<expr>-m1 half open, <expr>-m2 open), so only the mouth moves.
export const mouthFor = (expr: string, level: number, done: boolean) => (done ? expr : level > 0.55 ? `${expr}-m2` : level > 0.22 ? `${expr}-m1` : expr);

// Acting, not a slideshow: anticipation + overshoot on entry, squash and stretch,
// breathing, a slow head sway, nods on stressed syllables, and the expression
// held once the line lands.
const Face: React.FC<FaceProps> = ({ who, expr, bg, level = 0, speaking = false, done = true, voiced = false, mouths = false }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 3, fps, config: { damping: 9, stiffness: 210, mass: 0.8 } });
  const antic = f < 3 ? 1 - 0.04 * Math.sin((f / 3) * Math.PI) : 1;
  const wob = Math.exp(-f / 7) * Math.sin(f * 0.95);
  const sx = antic * (1 + 0.05 * wob), sy = antic * (1 - 0.05 * wob);
  const breathe = 1 + 0.008 * Math.sin((f / fps) * Math.PI * 0.9);
  const sway = (who === 'cara' ? -2 : 2) + 1.4 * Math.sin((f / fps) * 1.3);
  const nod = level * 2.2;
  const e = mouths ? (voiced ? mouthFor(expr, level, done) : expr) : voiced && !done ? (speaking ? 'talk-open' : f < 4 ? expr : 'talk-closed') : expr;
  const ring = who === 'cara' ? '#E8A317' : '#F2B8C6';
  return (
    <AbsoluteFill>
      <Img src={staticFile(bg)} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(18px) brightness(0.55)', transform: `scale(${1.12 + 0.02 * Math.sin(f / 40)}) translateX(${Math.sin(f / 50) * 12}px)` }} />
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ width: 900, height: 900, borderRadius: 60, overflow: 'hidden', border: `14px solid ${ring}`, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transformOrigin: '50% 90%', transform: `translateY(${-120 - level * 10 + (1 - pop) * 140}px) scale(${(0.82 + 0.18 * pop) * breathe}) scaleX(${sx}) scaleY(${sy}) rotate(${sway + nod}deg)` }}>
          <Img src={staticFile(`assets/${who}/expressions/${e}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + level * 0.015})` }} />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const VoicedFace: React.FC<Omit<FaceProps, 'level' | 'speaking' | 'done' | 'voiced'> & { voice: string }> = ({ voice, ...p }) => {
  const v = useVoice(voice);
  return <Face {...p} {...v} voiced />;
};

// When the line is spoken over a cutaway, the speaker stays on screen in an inset.
const Inset: React.FC<{ who: Who; voice: string }> = ({ who, voice }) => {
  const base = who === 'cara' ? 'unimpressed' : 'neutral';
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { level, speaking, done } = useVoice(voice);
  const pop = spring({ frame: f - 4, fps, config: { damping: 10, stiffness: 220 } });
  const e = mouthFor(base, level, done);
  const ring = who === 'cara' ? '#E8A317' : '#F2B8C6';
  return (
    <div style={{ position: 'absolute', right: 50, top: 300, width: 360, height: 360, borderRadius: 180, overflow: 'hidden', border: `10px solid ${ring}`, boxShadow: '0 20px 50px rgba(0,0,0,0.6)', transform: `scale(${pop}) rotate(${(who === 'cara' ? -3 : 3) + level * 3}deg) translateY(${-level * 6}px)` }}>
      <Img src={staticFile(`assets/${who}/expressions/${e}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};

export const DevText: React.FC<{ text: string }> = ({ text }) => {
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

export const TitleWord: React.FC<{ t: string }> = ({ t }) => {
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
  const talking = !!b.voice && s.type === 'face' && b.who === s.who;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      {s.type === 'face' ? (
        <AbsoluteFill style={{ transform: tf }}>{talking ? <VoicedFace who={s.who} expr={s.expr} bg={s.bg} mouths={s.mouths} voice={b.voice!} /> : <Face who={s.who} expr={s.expr} bg={s.bg} />}</AbsoluteFill>
      ) : s.type === 'clip' ? (
        <AbsoluteFill style={{ transform: tf }}>
          <OffthreadVideo muted src={staticFile(s.src)} startFrom={Math.round((s.from ?? 0) * CUT_FPS)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ transform: tf, transformOrigin: s.focus ? `${s.focus[0] * 100}% ${s.focus[1] * 100}%` : 'center' }}>
          <Img src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: s.focus ? `${s.focus[0] * 100}% ${s.focus[1] * 100}%` : 'center' }} />
        </AbsoluteFill>
      )}
      {b.voice && b.who && s.type !== 'face' ? <Inset who={b.who} voice={b.voice} /> : null}
      {b.title ? <TitleWord t={b.title} /> : null}
      {b.sub ? <div style={{ position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#fff', textShadow: '0 4px 16px rgba(0,0,0,0.8)' }}>{b.sub}</div> : null}
      {b.stamp ? <Stamp t={b.stamp} top={b.text ? 1180 : 300} /> : null}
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

const Stamp: React.FC<{ t: string; top?: number }> = ({ t, top = 300 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', top, left: 0, right: 0, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 900, fontSize: 92, letterSpacing: 6, color: '#ff2b2b', textShadow: '0 0 24px rgba(255,30,30,0.8), 0 4px 10px #000', opacity: f < 2 ? 0 : 1 }}>{t}</div>
  );
};

export const Ident: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 6, 40, 50], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 260, left: 0, right: 0, textAlign: 'center', opacity: o, fontFamily: FONT, fontWeight: 900, fontSize: 64, letterSpacing: 8, color: '#E8B84A', WebkitTextStroke: '3px #000', paintOrder: 'stroke fill', textShadow: '0 4px 18px rgba(0,0,0,0.6)' }}>CARA &amp; LILA</div>
  );
};

export const Cut: React.FC<CutProps> = ({ beats, music, cues, is_ad, ident, end }) => {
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
      {(cues ?? []).map((c, i) => {
        const from = spans[c.beat - 1]?.from ?? 0;
        const to = c.until ? spans[c.until - 1]?.to ?? durationInFrames : durationInFrames;
        const len = Math.max(1, to - from);
        return (
          <Sequence key={`cue${i}`} from={from} durationInFrames={len}>
            <Audio src={staticFile(c.src)} startFrom={Math.round((c.from ?? 0) * CUT_FPS)} volume={(fr) => (c.vol ?? 0.35) * (speaking ? 0.45 : 1) * interpolate(fr, [0, 4, len - 8, len], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })} />
          </Sequence>
        );
      })}
      {music ? <Audio src={staticFile(music.src)} startFrom={Math.round((music.from ?? 0) * CUT_FPS)} volume={() => mvol} /> : null}
      {is_ad ? <div style={{ position: 'absolute', left: 40, top: 230, background: 'rgba(20,16,14,0.7)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 30 }}>Ad</div> : null}
    </AbsoluteFill>
  );
};
