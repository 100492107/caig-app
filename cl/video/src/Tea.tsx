import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useVoice, mouthFor } from './Cut';

// THE TEA: the money-gossip format. A few pictures, edited every second.
// Each beat is one shot plus timed "fx" (pills, ticks, counters, checklists,
// recolours, stamps…), each with its own sound. Word captions are timed to the
// voice. Each video is cl/tea/<id>.json. Render: npm run tea -- <id>

export const TEA_FPS = 30;
type Who = 'cara' | 'lila';
type Pos = 'top' | 'upper' | 'mid' | 'lower' | [number, number];
type Box = [number, number, number, number]; // x, y, w, h as fractions of the frame

// Every sound is from the licensed library in assets/sounds (see its CREDITS.md).
export const SND = {
  pop: 'assets/sounds/audio/kenney-interface/select_001.ogg',
  ding: 'assets/sounds/audio/kenney-interface/confirmation_001.ogg',
  whoosh: 'assets/sounds/audio/artisticdude-swishes/swish-4.wav',
  key: 'assets/sounds/audio/kenney-interface/click_003.ogg',
  cash: 'assets/sounds/audio/owlish-home-202/Money/Money_05.wav',
  coins: 'assets/sounds/audio/kenney-rpg/handleCoins.ogg',
  scratch: 'assets/sounds/audio/record-scratch/160909__raccoonanimator__scratch-speed.wav',
  wrong: 'assets/sounds/audio/kenney-interface/error_003.ogg',
  tick: 'assets/sounds/audio/kenney-interface/tick_004.ogg',
  slam: 'assets/sounds/audio/kenney-impact/impactPunch_heavy_000.ogg',
  thud: 'assets/sounds/audio/kenney-impact/impactSoft_heavy_000.ogg',
  bell: 'assets/sounds/audio/kenney-impact/impactBell_heavy_002.ogg',
  gavel: 'assets/sounds/audio/kenney-impact/impactWood_heavy_000.ogg',
  rimshot: 'assets/sounds/audio/kevin-rimshot/bah-dum.wav',
  paper: 'assets/sounds/audio/owlish-home-202/Paper & Stationery/Stationery_03.wav',
  camera: 'assets/sounds/audio/owlish-home-202/Camera/Camera_01.wav',
  glitch: 'assets/sounds/audio/kenney-interface/glitch_001.ogg',
} as const;
type Snd = keyof typeof SND | 'none';

export type Fx = { at?: number; sound?: Snd; vol?: number } & (
  | { type: 'pill'; text: string; color?: string; ink?: string; pos?: Pos; tilt?: number }
  | { type: 'badge'; text: string; color?: string }
  | { type: 'mark'; ok: boolean; pos?: Pos; size?: number }
  | { type: 'check'; items: string[]; every?: number; title?: string }
  | { type: 'count'; from: number; to: number; prefix?: string; suffix?: string; dur?: number; pos?: Pos; color?: string; decimals?: number }
  | { type: 'stamp'; text: string; color?: string; pos?: Pos }
  | { type: 'tint'; color: string; box: Box; mode?: 'color' | 'multiply' | 'overlay' }
  | { type: 'ring'; box: Box; color?: string }
  | { type: 'punch' }
  | { type: 'flash'; color?: string }
  | { type: 'sepia' }
);

export type TeaShot =
  | { type: 'still'; src: string; focus?: [number, number]; cuts?: number | false } // cuts: seconds between reframes (wide → medium → close-up), false = one framing
  | { type: 'clip'; src: string; from?: number; focus?: [number, number]; vol?: number }
  | { type: 'face'; who: Who; expr: string; bg?: string; mouths?: boolean }
  | { type: 'phone'; app?: string; query?: string; rows?: { text: string; ok?: boolean }[]; button?: string; taps?: number; bg?: string }
  | { type: 'split'; left: { label: string; value: string; color?: string }; right: { label: string; value: string; color?: string }; bg?: string }
  | { type: 'card'; color?: string; big?: string; small?: string }
  | { type: 'boxes'; a: string; b: string; bg?: string };

export type Word = { w: string; s: number; e: number };
export type TeaBeat = {
  shot: TeaShot;
  sec: number;
  who?: Who;
  line?: string; // the caption; *word* = highlighted
  say?: string; // what the voice says, if different from line (audio tags etc.)
  voice?: string; // filled in by the render script
  words?: Word[]; // filled in by the render script (timed from the voice)
  head?: string; // headline at the top
  sub?: string; // smaller line under the headline
  move?: 'push' | 'pull' | 'left' | 'right' | 'none';
  quiet?: boolean; // music cuts out on this beat
  fx?: Fx[];
  sfx?: { src: string; at?: number; vol?: number }[];
};
export type TeaProps = {
  id: string;
  is_ad: boolean;
  music?: { src: string; vol?: number; from?: number };
  beats: TeaBeat[];
  end?: { title: string; sub?: string; bg?: string; sec?: number };
  credits?: string;
  inset?: boolean; // false: no talking-face circle over pictures (the voice alone carries it)
  gap?: number; // seconds after each voiced line (render script)
  voices?: string; // voice folder under cl/voices, if not the id
};

export const teaFrames = (p: TeaProps) =>
  Math.max(1, Math.round((p.beats.reduce((n, b) => n + b.sec, 0) + (p.end ? p.end.sec ?? 2.5 : 0)) * TEA_FPS));

// Brand (11 Dec): gossip magazine. Hot pink, black, white; DM Serif Display headlines, Inter captions.
// Fonts live in cl/assets/fonts (the public dir is cl/), loaded once before any frame renders.
const fontWait = typeof document !== 'undefined' ? delayRender('brand fonts') : null;
if (fontWait !== null) {
  Promise.all(([
    ['Inter', 'inter-var.woff2', '100 900', 'normal'],
    ['DM Serif Display', 'dm-serif-display.woff2', '400', 'normal'],
    ['DM Serif Display', 'dm-serif-display-italic.woff2', '400', 'italic'],
  ] as const).map(([fam, file, weight, style]) => new FontFace(fam, `url(${staticFile('assets/fonts/' + file)})`, { weight, style }).load().then((f) => { document.fonts.add(f); })))
    .finally(() => continueRender(fontWait));
}
const FONT = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';
const SERIF = '"DM Serif Display", Georgia, serif';
const YEL = '#FF2E88'; // the brand's hot pink: the highlight colour for keywords, pills and counters
const RED = '#FF3B30';
const GRN = '#30D158';
const RING: Record<Who, string> = { cara: '#FF2E88', lila: '#FFFFFF' };
const xy = (p: Pos = 'mid'): [number, number] =>
  Array.isArray(p) ? p : p === 'top' ? [540, 500] : p === 'upper' ? [540, 720] : p === 'lower' ? [540, 1180] : [540, 950];
const DEFAULT_SND: Record<Fx['type'], Snd> = {
  pill: 'pop', badge: 'ding', mark: 'ding', check: 'tick', count: 'coins', stamp: 'slam', tint: 'whoosh', ring: 'pop', punch: 'whoosh', flash: 'camera', sepia: 'paper',
};
const sndOf = (x: Fx): Snd => x.sound ?? (x.type === 'mark' && !x.ok ? 'wrong' : DEFAULT_SND[x.type]);

const usePop = (delay = 0, stiff = 240, damp = 11) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: f - delay, fps, config: { damping: damp, stiffness: stiff } });
};

// ---------- shots ----------

const Blur: React.FC<{ src?: string; color?: string }> = ({ src, color = '#1b1530' }) => {
  const f = useCurrentFrame();
  return src ? (
    <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(22px) brightness(0.5)', transform: `scale(${1.15 + 0.02 * Math.sin(f / 40)})` }} />
  ) : (
    <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 35%, ${color} 0%, #0b0912 75%)` }} />
  );
};

const FaceShot: React.FC<{ s: Extract<TeaShot, { type: 'face' }>; voice?: string }> = ({ s, voice }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f - 2, fps, config: { damping: 9, stiffness: 210, mass: 0.8 } });
  const sway = (s.who === 'cara' ? -2 : 2) + 1.3 * Math.sin((f / fps) * 1.3);
  const breathe = 1 + 0.008 * Math.sin((f / fps) * Math.PI * 0.9);
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color={s.who === 'cara' ? '#2a0f1c' : '#3a1a26'} />
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 430, width: 880, height: 880, borderRadius: 64, overflow: 'hidden', border: `14px solid ${RING[s.who]}`, boxShadow: '0 30px 80px rgba(0,0,0,0.55)', transformOrigin: '50% 90%', transform: `translateY(${(1 - pop) * 140}px) scale(${(0.84 + 0.16 * pop) * breathe}) rotate(${sway}deg)` }}>
          {voice ? <TalkingImg who={s.who} expr={s.expr} voice={voice} mouths={s.mouths !== false} /> : <Img src={staticFile(`assets/${s.who}/expressions/${s.expr}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const TalkingImg: React.FC<{ who: Who; expr: string; voice: string; mouths: boolean }> = ({ who, expr, voice, mouths }) => {
  const { level, done } = useVoice(voice);
  const e = mouths ? mouthFor(expr, level, done) : expr;
  return <Img src={staticFile(`assets/${who}/expressions/${e}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + level * 0.015}) rotate(${level * 1.5}deg)` }} />;
};

// The speaker stays on screen in a small circle when the line is said over a picture.
const Inset: React.FC<{ who: Who; voice: string }> = ({ who, voice }) => {
  const pop = usePop(3, 220, 10);
  const { level, done } = useVoice(voice);
  const e = mouthFor(who === 'cara' ? 'unimpressed' : 'neutral', level, done);
  return (
    <div style={{ position: 'absolute', right: 36, top: 170, width: 210, height: 210, borderRadius: 105, overflow: 'hidden', border: `8px solid ${RING[who]}`, boxShadow: '0 16px 40px rgba(0,0,0,0.6)', transform: `scale(${pop}) rotate(${(who === 'cara' ? -3 : 3) + level * 3}deg)` }}>
      <Img src={staticFile(`assets/${who}/expressions/${e}.jpg`)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
    </div>
  );
};

const Phone: React.FC<{ s: Extract<TeaShot, { type: 'phone' }> }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = usePop(0, 200, 12);
  const q = s.query ?? '';
  const typed = q.slice(0, Math.floor(Math.max(0, f - 6) / 2.2));
  const typingEnd = 6 + q.length * 2.2;
  const rows = s.rows ?? [];
  const rowAt = (i: number) => Math.round(typingEnd + 8 + i * 0.45 * fps);
  const btnAt = rows.length ? rowAt(rows.length) : typingEnd + 6;
  const taps = s.taps ?? 0;
  const tapPhase = s.button && taps ? Math.max(0, f - btnAt) % 9 : 9;
  const tapping = s.button && taps && f >= btnAt && f < btnAt + taps * 9;
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#16233a" />
      <AbsoluteFill style={{ alignItems: 'center' }}>
        <div style={{ marginTop: 400, width: 620, height: 960, borderRadius: 80, background: '#111', padding: 22, boxShadow: '0 40px 90px rgba(0,0,0,0.6)', transform: `translateY(${(1 - pop) * 300}px) rotate(${-2 + 2 * pop}deg)` }}>
          <div style={{ width: '100%', height: '100%', borderRadius: 60, background: '#f6f6f8', overflow: 'hidden', fontFamily: FONT, position: 'relative' }}>
            <div style={{ height: 120, background: '#1d1d1f', color: '#fff', fontWeight: 800, fontSize: 40, display: 'flex', alignItems: 'flex-end', padding: '0 36px 22px' }}>{s.app ?? 'Search'}</div>
            {s.query !== undefined ? (
              <div style={{ margin: 30, background: '#fff', border: '3px solid #d0d0d6', borderRadius: 24, padding: '20px 26px', fontSize: 38, color: '#111', minHeight: 56 }}>
                {typed}
                <span style={{ opacity: f % 16 < 8 ? 1 : 0 }}>|</span>
              </div>
            ) : null}
            {rows.map((r, i) => {
              const k = spring({ frame: f - rowAt(i), fps, config: { damping: 12, stiffness: 220 } });
              return (
                <div key={i} style={{ margin: '0 30px 18px', background: '#fff', borderRadius: 20, padding: '22px 26px', fontSize: 36, fontWeight: 700, color: '#111', display: 'flex', alignItems: 'center', gap: 18, opacity: k, transform: `translateX(${(1 - k) * 80}px)`, boxShadow: '0 4px 14px rgba(0,0,0,0.08)' }}>
                  {r.ok !== undefined ? <span style={{ color: r.ok ? GRN : RED, fontSize: 44 }}>{r.ok ? '✓' : '✗'}</span> : null}
                  <span>{r.text}</span>
                </div>
              );
            })}
            {s.button ? (
              <div style={{ position: 'absolute', left: 50, right: 50, bottom: 90, height: 140, borderRadius: 70, background: tapping ? '#c4291f' : RED, color: '#fff', fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tapping && tapPhase < 3 ? 0.92 : 1})`, opacity: f >= btnAt - 6 ? 1 : 0 }}>{s.button}</div>
            ) : null}
          </div>
        </div>
      </AbsoluteFill>
      {s.button && taps ? Array.from({ length: taps }, (_, i) => (
        <Sequence key={i} from={Math.round(btnAt + i * 9)} durationInFrames={9}><Audio src={staticFile(SND.key)} volume={0.9} /></Sequence>
      )) : null}
      {s.query ? Array.from({ length: Math.ceil(q.length / 3) }, (_, i) => (
        <Sequence key={`k${i}`} from={Math.round(6 + i * 3 * 2.2)} durationInFrames={5}><Audio src={staticFile(SND.key)} volume={0.35} /></Sequence>
      )) : null}
      {rows.map((_, i) => <Sequence key={`r${i}`} from={rowAt(i)} durationInFrames={10}><Audio src={staticFile(SND.tick)} volume={0.7} /></Sequence>)}
    </AbsoluteFill>
  );
};

const Split: React.FC<{ s: Extract<TeaShot, { type: 'split' }> }> = ({ s }) => {
  const a = usePop(0), b = usePop(8);
  const panel = (p: { label: string; value: string; color?: string }, k: number, left: boolean) => (
    <div style={{ flex: 1, margin: 14, borderRadius: 40, background: 'rgba(255,255,255,0.96)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 30, transform: `translateY(${(1 - k) * (left ? -200 : 200)}px)`, opacity: k, boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 40, color: '#555', textAlign: 'center', whiteSpace: 'pre-line', padding: '0 20px' }}>{p.label}</div>
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: p.value.length > 7 ? 64 : 84, color: p.color ?? '#111', textAlign: 'center', whiteSpace: 'pre-line', padding: '0 10px' }}>{p.value}</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#2a0f1c" />
      <div style={{ position: 'absolute', top: 460, left: 30, right: 30, height: 820, display: 'flex' }}>
        {panel(s.left, a, true)}
        {panel(s.right, b, false)}
      </div>
      <Sequence durationInFrames={10}><Audio src={staticFile(SND.whoosh)} volume={0.6} /></Sequence>
      <Sequence from={8} durationInFrames={10}><Audio src={staticFile(SND.whoosh)} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};

const Card: React.FC<{ s: Extract<TeaShot, { type: 'card' }> }> = ({ s }) => {
  const k = usePop(0, 260, 10);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Blur color={s.color ?? '#2a0f1c'} />
      {s.big ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 150, color: YEL, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.05, transform: `scale(${1.6 - 0.6 * k}) rotate(-3deg)`, opacity: Math.min(1, k * 1.5), marginTop: -200 }}>{s.big}</div> : null}
      {s.small ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 56, color: '#fff', marginTop: 30, textAlign: 'center', whiteSpace: 'pre-line', padding: '0 80px' }}>{s.small}</div> : null}
    </AbsoluteFill>
  );
};

const Boxes: React.FC<{ s: Extract<TeaShot, { type: 'boxes' }> }> = ({ s }) => {
  const f = useCurrentFrame();
  const a = usePop(0), b = usePop(10);
  const line = interpolate(f, [16, 34], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const glow = interpolate(f, [34, 44], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const box = (t: string, k: number, top: number, hot: number) => (
    <div style={{ position: 'absolute', left: 140, right: 140, top, height: 250, borderRadius: 40, background: hot ? `rgba(255,59,48,${0.9 * hot + 0.06})` : 'rgba(255,255,255,0.95)', border: `8px solid ${hot ? RED : '#fff'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT, fontWeight: 900, fontSize: t.length > 8 ? 76 : 92, color: hot > 0.5 ? '#fff' : '#111', transform: `scale(${k})`, boxShadow: hot ? `0 0 ${80 * hot}px rgba(255,59,48,0.9)` : '0 20px 40px rgba(0,0,0,0.4)' }}>{t}</div>
  );
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#111a2e" />
      {box(s.a, a, 470, 0)}
      <div style={{ position: 'absolute', left: 528, top: 720, width: 24, height: 300 * line, background: YEL, borderRadius: 12 }} />
      {line > 0.98 ? <div style={{ position: 'absolute', left: 500, top: 1000, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderTop: `50px solid ${YEL}` }} /> : null}
      {box(s.b, b, 1060, glow)}
      <Sequence from={16} durationInFrames={20}><Audio src={staticFile(SND.whoosh)} volume={0.6} /></Sequence>
      <Sequence from={34} durationInFrames={20}><Audio src={staticFile(SND.wrong)} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};

// ---------- fx ----------

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const FxView: React.FC<{ x: Fx; len: number }> = ({ x, len }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = spring({ frame: f, fps, config: { damping: 10, stiffness: 260 } });
  switch (x.type) {
    case 'pill': {
      const [cx, cy] = xy(x.pos ?? 'top');
      return (
        <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${1.8 - 0.8 * k}) rotate(${x.tilt ?? -3}deg)`, opacity: Math.min(1, k * 1.6), background: x.color ?? YEL, color: x.ink ?? '#111', fontFamily: FONT, fontWeight: 900, fontSize: 76, padding: '14px 44px', borderRadius: 999, whiteSpace: 'nowrap', border: '6px solid #000', boxShadow: '0 14px 0 #000' }}>{x.text}</div>
      );
    }
    case 'badge':
      return (
        <div style={{ position: 'absolute', right: 50, top: 400, width: 170, height: 170, borderRadius: 85, background: x.color ?? RED, border: '7px solid #fff', color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k}) rotate(${(1 - k) * 90}deg)`, boxShadow: '0 12px 30px rgba(0,0,0,0.5)' }}>{x.text}</div>
      );
    case 'mark': {
      const [cx, cy] = xy(x.pos ?? 'mid');
      const sz = x.size ?? 300;
      return <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${2 - k})`, opacity: Math.min(1, k * 1.5), fontSize: sz, lineHeight: 1, fontWeight: 900, color: x.ok ? GRN : RED, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', fontFamily: FONT }}>{x.ok ? '✓' : '✗'}</div>;
    }
    case 'check': {
      const every = Math.round((x.every ?? 0.5) * fps);
      return (
        <div style={{ position: 'absolute', left: 90, right: 90, top: 470, background: 'rgba(255,255,255,0.97)', borderRadius: 40, padding: '34px 44px', transform: `scale(${0.8 + 0.2 * k})`, opacity: k, boxShadow: '0 24px 60px rgba(0,0,0,0.5)', fontFamily: FONT }}>
          {x.title ? <div style={{ fontWeight: 900, fontSize: 52, color: '#111', marginBottom: 18 }}>{x.title}</div> : null}
          {x.items.map((it, i) => {
            const on = f >= (i + 1) * every;
            const kk = spring({ frame: f - (i + 1) * every, fps, config: { damping: 11, stiffness: 260 } });
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 24, fontSize: 50, fontWeight: 800, color: '#111', margin: '14px 0' }}>
                <div style={{ width: 66, height: 66, borderRadius: 16, border: '6px solid #111', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? GRN : '#fff' }}>
                  {on ? <span style={{ color: '#fff', fontSize: 50, transform: `scale(${kk})` }}>✓</span> : null}
                </div>
                <span style={{ opacity: on ? 1 : 0.35 }}>{it}</span>
              </div>
            );
          })}
          {x.items.map((_, i) => <Sequence key={i} from={(i + 1) * every} durationInFrames={10}><Audio src={staticFile(SND.tick)} volume={0.8} /></Sequence>)}
        </div>
      );
    }
    case 'count': {
      const [cx, cy] = xy(x.pos ?? 'mid');
      const dur = Math.round((x.dur ?? 1.2) * fps);
      const t = interpolate(f, [0, dur], [0, 1], { extrapolateRight: 'clamp' });
      const eased = 1 - Math.pow(1 - t, 3);
      const v = x.from + (x.to - x.from) * eased;
      return (
        <>
          <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k + (t >= 1 ? 0.06 * Math.max(0, 1 - (f - dur) / 8) : 0)})`, fontFamily: FONT, fontWeight: 900, fontSize: 120, color: x.color ?? YEL, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', whiteSpace: 'nowrap' }}>
            {x.prefix ?? ''}{fmt(v, x.decimals ?? 0)}{x.suffix ?? ''}
          </div>
          <Sequence from={dur} durationInFrames={30}><Audio src={staticFile(SND.cash)} volume={0.8} /></Sequence>
        </>
      );
    }
    case 'stamp': {
      const [cx, cy] = xy(x.pos ?? 'mid');
      return <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${2.4 - 1.4 * k}) rotate(-12deg)`, opacity: Math.min(1, k * 2), border: `12px solid ${x.color ?? RED}`, color: x.color ?? RED, fontFamily: FONT, fontWeight: 900, fontSize: 120, padding: '6px 40px', borderRadius: 20, letterSpacing: 6, background: 'rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>{x.text}</div>;
    }
    case 'tint': {
      const [bx, by, bw, bh] = x.box;
      const o = interpolate(f, [0, 8], [0, 1], { extrapolateRight: 'clamp' });
      return <div style={{ position: 'absolute', left: bx * 1080, top: by * 1920, width: bw * 1080, height: bh * 1920, background: x.color, mixBlendMode: x.mode ?? 'color', opacity: o * 0.85, borderRadius: 30 }} />;
    }
    case 'ring': {
      const [bx, by, bw, bh] = x.box;
      const draw = interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
      return <div style={{ position: 'absolute', left: bx * 1080, top: by * 1920, width: bw * 1080, height: bh * 1920, border: `12px solid ${x.color ?? RED}`, borderRadius: '50%', transform: `scale(${1.3 - 0.3 * draw}) rotate(-4deg)`, opacity: draw }} />;
    }
    case 'flash': {
      const o = interpolate(f, [0, 2, 8], [0, 0.85, 0], { extrapolateRight: 'clamp' });
      return <AbsoluteFill style={{ background: x.color ?? '#fff', opacity: o }} />;
    }
    default:
      return null; // punch and sepia act on the picture itself
  }
};

// ---------- text ----------

const Headline: React.FC<{ head?: string; sub?: string }> = ({ head, sub }) => {
  const k = usePop(0, 240, 12);
  return (
    <div style={{ position: 'absolute', top: 200, left: 60, right: 60, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, transform: `translateY(${(1 - k) * -60}px)`, opacity: k }}>
      {head ? <div style={{ background: '#fff', color: '#0b0b0b', fontFamily: SERIF, fontWeight: 400, fontSize: 76, lineHeight: 1.05, padding: '14px 36px 18px', border: '5px solid #0b0b0b', textAlign: 'center', boxShadow: `12px 12px 0 ${YEL}`, whiteSpace: 'pre-line' }}>{head}</div> : null}
      {sub ? <div style={{ background: YEL, color: '#0b0b0b', fontFamily: FONT, fontWeight: 900, fontSize: 44, letterSpacing: 1, textTransform: 'uppercase', padding: '8px 26px', border: '5px solid #0b0b0b', textAlign: 'center' }}>{sub}</div> : null}
    </div>
  );
};

// Word captions: up to 3 words at a time, each word lands as it is said.
const Words: React.FC<{ words: Word[]; who?: Who }> = ({ words, who }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of words) {
    cur.push(w);
    if (cur.length >= 3 || /[.,!?…:;]$/.test(w.w.replace(/\*/g, ''))) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  let ci = chunks.findIndex((c) => t < c[c.length - 1].e + 0.05);
  if (ci < 0) ci = chunks.length - 1;
  if (t < (chunks[0]?.[0]?.s ?? 0) - 0.1) return null;
  const chunk = chunks[ci];
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 1390, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 44px' }}>
      {chunk.map((w, i) => {
        if (t < w.s - 0.04) return null;
        const k = spring({ frame: f - Math.round(w.s * fps), fps, config: { damping: 16, stiffness: 340 } });
        const hot = w.w.includes('*');
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 92, color: hot ? YEL : '#fff', WebkitTextStroke: '11px #000', paintOrder: 'stroke fill', textShadow: '0 6px 16px rgba(0,0,0,0.45)', display: 'inline-block', transform: `scale(${0.6 + 0.4 * k}) translateY(${(1 - k) * 20}px)`, textTransform: 'uppercase' }}>
            {w.w.replace(/\*/g, '')}
          </span>
        );
      })}
      {who ? null : null}
    </div>
  );
};

// The shot multiplier, kept calm (Joe, 10 Dec: fast cuts on stills looked over-edited):
// at most one reframe every `every` seconds (default 2.4), small zoom steps, with a jolt and a swish on each cut. Zooms centre on `focus` (the face).
const FRAMES = [1, 1.28, 1.12];
const Reframe: React.FC<{ focus?: [number, number]; every?: number | false; dur: number; children: React.ReactNode }> = ({ focus = [0.5, 0.3], every = 2.4, dur, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = every ? Math.max(8, Math.round(every * fps)) : Infinity;
  const n = every ? Math.max(1, Math.round(dur / seg)) : 1;
  const i = every ? Math.min(n - 1, Math.floor(f / seg)) : 0;
  const since = every ? f - i * seg : f;
  const z = FRAMES[i % FRAMES.length];
  const jolt = i > 0 && since < 4 ? (4 - since) * 2 * (i % 2 ? 1 : -1) : 0;
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%`, transform: `scale(${z}) translate(${jolt}px, ${jolt / 2}px)` }}>{children}</AbsoluteFill>
      {Array.from({ length: n - 1 }, (_, k) => (
        <Sequence key={k} from={(k + 1) * seg} durationInFrames={12}><Audio src={staticFile(SND.whoosh)} volume={0.2} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

// ---------- a beat ----------

const BeatView: React.FC<{ b: TeaBeat; dur: number; inset: boolean }> = ({ b, dur, inset }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = b.shot;
  const fx = b.fx ?? [];
  const t = Math.min(1, f / Math.max(1, dur));
  // Punch zooms and sepia from the fx list act on the picture.
  const punch = fx.filter((x) => x.type === 'punch').reduce((acc, x) => {
    const at = Math.round((x.at ?? 0) * fps);
    if (f < at) return acc;
    const k = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 300 } });
    return acc + 0.22 * (1 - k) + 0.06;
  }, 0);
  const sepiaAt = fx.find((x) => x.type === 'sepia');
  const sepia = sepiaAt ? interpolate(f, [Math.round((sepiaAt.at ?? 0) * fps), Math.round((sepiaAt.at ?? 0) * fps) + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const mv = b.move ?? (s.type === 'still' || s.type === 'clip' ? 'push' : 'none');
  const base = mv === 'push' ? 1.03 + 0.1 * t : mv === 'pull' ? 1.14 - 0.1 * t : mv === 'left' ? 1.12 : mv === 'right' ? 1.12 : 1;
  const tx = mv === 'left' ? 30 - 60 * t : mv === 'right' ? -30 + 60 * t : 0;
  const talkingFace = s.type === 'face' && b.voice && b.who === s.who;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <AbsoluteFill style={{ transform: `scale(${base + punch}) translateX(${tx}px)`, filter: sepia ? `sepia(${sepia}) contrast(${1 + 0.1 * sepia})` : undefined }}>
        {s.type === 'still' ? (
          <Reframe focus={s.focus} every={s.cuts} dur={dur}>
            <Img src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </Reframe>
        ) : s.type === 'clip' ? (
          <Reframe focus={s.focus} every={false} dur={dur}>
            <OffthreadVideo src={staticFile(s.src)} startFrom={Math.round((s.from ?? 0) * fps)} volume={s.vol ?? 0} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          </Reframe>
        ) : s.type === 'face' ? (
          <FaceShot s={s} voice={talkingFace ? b.voice : undefined} />
        ) : s.type === 'phone' ? (
          <Phone s={s} />
        ) : s.type === 'split' ? (
          <Split s={s} />
        ) : s.type === 'boxes' ? (
          <Boxes s={s} />
        ) : (
          <Card s={s} />
        )}
      </AbsoluteFill>
      {s.type === 'still' || s.type === 'clip' ? <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)' }} /> : null}
      {fx.map((x, i) => {
        const at = Math.round((x.at ?? 0) * fps);
        const snd = sndOf(x);
        return (
          <Sequence key={i} from={at} durationInFrames={Math.max(1, dur - at)}>
            <FxView x={x} len={dur - at} />
            {snd !== 'none' ? <Audio src={staticFile(SND[snd])} volume={x.vol ?? 0.75} /> : null}
          </Sequence>
        );
      })}
      {inset && b.voice && b.who && !talkingFace ? <Inset who={b.who} voice={b.voice} /> : null}
      {b.head || b.sub ? <Headline head={b.head} sub={b.sub} /> : null}
      {b.words?.length ? <Words words={b.words} who={b.who} /> : null}
      {b.voice ? <Audio src={staticFile(b.voice)} /> : null}
      {(b.sfx ?? []).map((x, i) => (
        <Sequence key={`s${i}`} from={Math.round((x.at ?? 0) * fps)}>
          <Audio src={staticFile(x.src in SND ? SND[x.src as keyof typeof SND] : x.src)} volume={x.vol ?? 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Tea: React.FC<TeaProps> = ({ beats, music, is_ad, end, inset = true }) => {
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  const spans = beats.map((b) => { const from = Math.round(at * TEA_FPS); at += b.sec; return { from, to: Math.round(at * TEA_FPS) }; });
  const endFrom = Math.round(at * TEA_FPS);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {beats.map((b, i) => (
        <Sequence key={i} from={spans[i].from} durationInFrames={Math.max(1, spans[i].to - spans[i].from)}>
          <BeatView b={b} dur={spans[i].to - spans[i].from} inset={inset} />
        </Sequence>
      ))}
      {end ? (
        <Sequence from={endFrom}>
          <EndCard e={end} />
        </Sequence>
      ) : null}
      {music ? (
        <Audio
          src={staticFile(music.src)}
          startFrom={Math.round((music.from ?? 0) * TEA_FPS)}
          volume={(fr) => {
            const i = spans.findIndex((s) => fr >= s.from && fr < s.to);
            const b = beats[i];
            const quiet = b?.quiet ? 0 : 1;
            const duck = b?.voice ? 0.4 : 1;
            const fadeOut = interpolate(fr, [durationInFrames - 20, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
            return (music.vol ?? 0.3) * quiet * duck * fadeOut;
          }}
        />
      ) : null}
      {is_ad ? <div style={{ position: 'absolute', left: 40, top: 140, background: 'rgba(20,16,14,0.75)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 30, padding: '8px 20px', borderRadius: 30 }}>Ad</div> : null}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ e: NonNullable<TeaProps['end']> }> = ({ e }) => {
  const k = usePop(0, 220, 12);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Blur src={e.bg} color="#2a0f1c" />
      <div style={{ position: 'relative', fontFamily: SERIF, fontWeight: 400, fontSize: 112, color: '#fff', textShadow: '0 8px 24px rgba(0,0,0,0.6)', textAlign: 'center', whiteSpace: 'pre-line', padding: '0 70px', lineHeight: 1.02, transform: `scale(${0.7 + 0.3 * k})`, opacity: k }}>{e.title}</div>
      {e.sub ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 34, textAlign: 'center', whiteSpace: 'pre-line', padding: '0 80px' }}>{e.sub}</div> : null}
      <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#0b0b0b', background: YEL, padding: '10px 30px', borderRadius: 999, marginTop: 50 }}>@caraandlila</div>
      <Sequence durationInFrames={20}><Audio src={staticFile(SND.ding)} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};
