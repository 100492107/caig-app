import React from 'react';
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, Easing, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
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
  | { type: 'still'; src: string; focus?: [number, number]; cuts?: number | false; closed?: string } // closed: the same picture with the mouth shut, so whoever is in it talks with the voice. cuts: seconds between reframes (wide → medium → close-up), false = one framing
  | { type: 'clip'; src: string; from?: number; focus?: [number, number]; vol?: number }
  | { type: 'face'; who: Who; expr: string; bg?: string; mouths?: boolean }
  | { type: 'phone'; app?: string; query?: string; rows?: { text: string; ok?: boolean }[]; button?: string; taps?: number; bg?: string }
  | { type: 'split'; left: { label: string; value: string; color?: string }; right: { label: string; value: string; color?: string }; bg?: string }
  | { type: 'card'; color?: string; big?: string; small?: string }
  | { type: 'boxes'; a: string; b: string; bg?: string }
  | { type: 'chart'; points: number[]; title?: string; labels?: { i: number; text: string }[]; color?: string; bg?: string; prefix?: string; suffix?: string }
  | { type: 'grid'; n: number; hot: number; cols?: number; icon?: 'person' | 'dot' | 'coin'; hotColor?: string; title?: string; bg?: string }
  | { type: 'receipt'; title?: string; rows: { text: string; amount: string; hot?: boolean }[]; total?: { text: string; amount: string }; bg?: string };

// How a picture arrives, when a plain cut isn't enough (27 Dec). Gentle, 0.4s, off unless a beat or cut asks for one.
export type Into = 'fade' | 'slide' | 'wipe' | 'circle';
export type Word = { w: string; s: number; e: number };
export type TeaBeat = {
  shot: TeaShot;
  sec: number;
  min?: number; // shortest this beat may be (a voiced beat is otherwise exactly as long as its voice)
  who?: Who;
  line?: string; // the caption; *word* = highlighted
  say?: string; // what the voice says, if different from line (audio tags etc.)
  voice?: string; // filled in by the render script
  words?: Word[]; // filled in by the render script (timed from the voice)
  head?: string; // headline at the top
  chapter?: string; // section label, top left ("THE BET", "THE RECEIPT"); stays until a later beat changes it ("" clears it)
  score?: string; // running tag, top right ("DAY 3", "CARA WINS"); stays until changed ("" clears it); pops with a ding when it changes
  headTop?: number; // how far down the headline sits (default 200), for when it would cover a face
  sub?: string; // smaller line under the headline
  into?: Into; // how this beat's picture arrives over the last one
  move?: 'push' | 'pull' | 'left' | 'right' | 'none';
  quiet?: boolean; // music cuts out on this beat
  air?: 'hair' | 'dust'; // loose hair or dust drifting through the picture, so a still feels alive
  fx?: Fx[];
  sfx?: { src: string; at?: number; vol?: number }[];
  // Cuts inside a line (13 Dec): the picture changes on the word being said. `on` = the first word
  // (after the previous cut) that starts with this text; `at` = seconds into the beat if there is no `on`.
  cuts?: { on?: string; at?: number; shot: TeaShot; into?: Into; fx?: Fx[]; sound?: Snd | 'none' }[];
};
export type TeaProps = {
  id: string;
  is_ad: boolean;
  music?: { src: string; vol?: number; from?: number };
  beats: TeaBeat[];
  end?: { title: string; sub?: string; bg?: string; sec?: number; poll?: string[]; handle?: string | false; clear?: boolean }; // clear: the picture stays sharp, words at the top (product end cards). // handle: the name under it (default @caraandlila, false = none, for client adverts). poll: 2-4 answer rows under the question (the real poll goes on in TikTok)
  credits?: string;
  inset?: boolean; // false: no talking-face circle over pictures (the voice alone carries it)
  look?: 'warm' | 'cool' | 'film'; // one colour treatment over every picture, so they match (off by default)
  gap?: number; // seconds after each voiced line (render script)
  tempo?: number; // voice speed-up applied when tightening (voice-prep.mjs)
  voices?: string; // voice folder under cl/voices, if not the id
};

export const teaFrames = (p: TeaProps) =>
  Math.max(1, Math.round((p.beats.reduce((n, b) => n + b.sec, 0) + (p.end ? p.end.sec ?? 2.5 : 0)) * TEA_FPS));

// Brand (27 Dec): 'the receipts', like caraandlila.com. Wine red, receipt white, Lila's pink; Inter throughout. Headlines sit on a torn receipt.
// Fonts live in cl/assets/fonts (the public dir is cl/), loaded once before any frame renders.
const fontWait = typeof document !== 'undefined' ? delayRender('brand fonts') : null;
if (fontWait !== null) {
  Promise.all(([
    ['Inter', 'inter-var.woff2', '100 900', 'normal'],
  ] as const).map(([fam, file, weight, style]) => new FontFace(fam, `url(${staticFile('assets/fonts/' + file)})`, { weight, style }).load().then((f) => { document.fonts.add(f); })))
    .finally(() => continueRender(fontWait));
}
const FONT = '"Inter", "Helvetica Neue", Helvetica, Arial, sans-serif';
const INK = '#2A0A11';
const WINE = '#7A1226';
const CREAM = '#FFFDF9'; // receipt paper
const PINK = '#FFA9BA'; // the highlight colour for keywords, pills and counters (a shade stronger than the site's pink, to read over video)
const torn = (z = 18) => `conic-gradient(from -45deg at bottom,#0000,#000 1deg 89deg,#0000 90deg) 50%/${2 * z}px 100%`; // a receipt's torn bottom edge
const RED = '#FF3B30';
const GRN = '#30D158';
const RING: Record<Who, string> = { cara: '#F2C14E', lila: '#F8C9D2' };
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

const Blur: React.FC<{ src?: string; color?: string; light?: number }> = ({ src, color = '#4a0b18', light = 0.5 }) => {
  const f = useCurrentFrame();
  return src ? (
    <Img src={staticFile(src)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: `blur(22px) brightness(${light}) saturate(1.2)`, transform: `scale(${1.15 + 0.02 * Math.sin(f / 40)})` }} />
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
      <Blur src={s.bg} color={s.who === 'cara' ? '#4a0b18' : '#4a0b18'} />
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

// Two matching pictures, mouth open and shut. Both stay mounted so a swap never flickers.
const TalkingStill: React.FC<{ open: string; closed: string; voice: string }> = ({ open, closed, voice }) => {
  const { level, done } = useVoice(voice);
  const full: React.CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' };
  return <><Img src={staticFile(closed)} style={full} /><Img src={staticFile(open)} style={{ ...full, opacity: done ? 0 : level > 0.52 ? 1 : level > 0.3 ? 0.5 : 0 }} /></>;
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
      <Blur src={s.bg} color="#4a0b18" />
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
              <div style={{ position: 'absolute', left: 50, right: 50, bottom: 90, height: 140, borderRadius: 70, background: tapping ? '#b3122f' : RED, color: '#fff', fontWeight: 900, fontSize: 52, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${tapping && tapPhase < 3 ? 0.92 : 1})`, opacity: f >= btnAt - 6 ? 1 : 0 }}>{s.button}</div>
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
      <Blur src={s.bg} color="#4a0b18" />
      <div style={{ position: 'absolute', top: 460, left: 84, right: 84, height: 820, display: 'flex' }}>
        {panel(s.left, a, true)}
        {panel(s.right, b, false)}
      </div>
      <Sequence durationInFrames={10}><Audio src={staticFile(SND.whoosh)} volume={0.6} /></Sequence>
      <Sequence from={8} durationInFrames={10}><Audio src={staticFile(SND.whoosh)} volume={0.6} /></Sequence>
    </AbsoluteFill>
  );
};

// Big number cards sit over the beat's own picture (blurred), and any number counts up as it lands.
const countable = (t: string) => {
  const m = t.match(/^([^\d-]*)(-?)([\d,]*\.?\d+)(.*)$/s);
  if (!m || t.includes('\n')) return null;
  const n = Number(m[3].replace(/,/g, ''));
  // Years (1602, 2021) and ranges (2015–2017) are labels, not amounts: they don't count.
  if (/\d/.test(m[4]) || (!m[1] && !m[2] && !m[3].includes(',') && n >= 1000 && n <= 2100)) return null;
  return Number.isFinite(n) ? { pre: m[1] + m[2], n, dec: (m[3].split('.')[1] ?? '').length, comma: m[3].includes(','), post: m[4] } : null;
};
const Card: React.FC<{ s: Extract<TeaShot, { type: 'card' }>; bg?: string }> = ({ s, bg }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const k = usePop(0, 260, 10);
  const c = s.big ? countable(s.big) : null;
  const run = interpolate(f, [2, Math.round(0.55 * fps)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const shown = c ? `${c.pre}${(c.n * run).toLocaleString('en-US', { minimumFractionDigits: c.dec, maximumFractionDigits: c.dec, useGrouping: c.comma })}${c.post}` : s.big;
  const longest = s.big ? Math.max(1, ...s.big.split('\n').map((l) => l.length)) : 1;
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Blur src={bg} color={s.color ?? '#4a0b18'} light={0.72} />
      {bg ? <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 42%, rgba(0,0,0,0.45) 0%, rgba(0,0,0,0.15) 75%)` }} /> : null}
      {s.big ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: Math.min(250, Math.round(1250 / longest)), letterSpacing: -4, color: PINK, WebkitTextStroke: '12px #000', paintOrder: 'stroke fill', textShadow: '0 18px 40px rgba(0,0,0,0.55)', textAlign: 'center', whiteSpace: 'pre-line', lineHeight: 1.0, transform: `scale(${1.15 - 0.15 * k}) rotate(-2deg)`, opacity: Math.min(1, k * 1.5), marginTop: -160 }}>{shown}</div> : null}
      {s.small ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 64, color: '#fff', marginTop: 34, textAlign: 'center', whiteSpace: 'pre-line', padding: '0 70px', lineHeight: 1.1, textShadow: '0 4px 14px rgba(0,0,0,0.6)', transform: `translateY(${(1 - k) * 40}px)`, opacity: k }}>{s.small}</div> : null}
      {c ? <Sequence durationInFrames={Math.round(0.55 * fps)}><Audio src={staticFile(SND.coins)} volume={0.3} /></Sequence> : null}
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
      <Blur src={s.bg} color="#4a0b18" />
      {box(s.a, a, 470, 0)}
      <div style={{ position: 'absolute', left: 528, top: 720, width: 24, height: 300 * line, background: PINK, borderRadius: 12 }} />
      {line > 0.98 ? <div style={{ position: 'absolute', left: 500, top: 1000, width: 0, height: 0, borderLeft: '40px solid transparent', borderRight: '40px solid transparent', borderTop: `50px solid ${PINK}` }} /> : null}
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
        <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${1.8 - 0.8 * k}) rotate(${x.tilt ?? -3}deg)`, opacity: Math.min(1, k * 1.6), background: x.color ?? PINK, color: x.ink ?? '#111', fontFamily: FONT, fontWeight: 900, fontSize: Math.min(76, Math.round(1500 / Math.max(1, x.text.length))), padding: '14px 44px', borderRadius: 999, whiteSpace: 'nowrap', border: '6px solid #000', boxShadow: '0 14px 0 #000' }}>{x.text}</div>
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
          <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${0.7 + 0.3 * k + (t >= 1 ? 0.06 * Math.max(0, 1 - (f - dur) / 8) : 0)})`, fontFamily: FONT, fontWeight: 900, fontSize: 120, color: x.color ?? PINK, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', whiteSpace: 'nowrap' }}>
            {x.prefix ?? ''}{fmt(v, x.decimals ?? 0)}{x.suffix ?? ''}
          </div>
          <Sequence from={dur} durationInFrames={30}><Audio src={staticFile(SND.cash)} volume={0.8} /></Sequence>
        </>
      );
    }
    case 'stamp': {
      const [cx, cy] = xy(x.pos ?? 'mid');
      return <div style={{ position: 'absolute', left: cx, top: cy, transform: `translate(-50%,-50%) scale(${2.4 - 1.4 * k}) rotate(-12deg)`, opacity: Math.min(1, k * 2), border: `12px solid ${x.color ?? RED}`, color: x.color ?? RED, fontFamily: FONT, fontWeight: 900, fontSize: Math.min(120, Math.round(1250 / Math.max(1, x.text.length))), padding: '6px 40px', borderRadius: 20, letterSpacing: 4, background: 'rgba(255,255,255,0.08)', whiteSpace: 'nowrap' }}>{x.text}</div>;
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
      {head ? <div style={{ background: CREAM, color: INK, fontFamily: FONT, fontWeight: 900, fontSize: Math.min(104, Math.round(1500 / Math.max(1, ...head.split('\n').map((l) => l.length)))), letterSpacing: -2, lineHeight: 1.02, padding: '26px 44px 46px', WebkitMask: torn(), mask: torn(), textAlign: 'center', whiteSpace: 'pre-line', transform: 'rotate(-1.5deg)' }}>{head}</div> : null}
      {sub ? <div style={{ background: WINE, color: '#fff', fontFamily: FONT, fontWeight: 900, fontSize: 44, padding: '10px 30px 12px', borderRadius: 6, textAlign: 'center' }}>{sub}</div> : null}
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
    // 14 Dec, measured on top money TikToks: one short phrase at a time (up to ~5 words), small and in sentence case.
    const chars = cur.reduce((n, x) => n + x.w.replace(/\*/g, '').length + 1, 0);
    if (cur.length >= 5 || chars > 24 || /[.,!?…:;]$/.test(w.w.replace(/\*/g, ''))) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  let ci = chunks.findIndex((c) => t < c[c.length - 1].e + 0.05);
  if (ci < 0) ci = chunks.length - 1;
  if (t < (chunks[0]?.[0]?.s ?? 0) - 0.1) return null;
  const chunk = chunks[ci];
  return (
    <div style={{ position: 'absolute', left: 50, right: 50, top: 1390, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0 16px' }}>
      {chunk.map((w, i) => {
        if (t < w.s - 0.04) return null;
        const k = spring({ frame: f - Math.round(w.s * fps), fps, config: { damping: 20, stiffness: 220 } });
        const hot = w.w.includes('*');
        const live = t >= w.s - 0.04 && t < w.e + 0.02;
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 58, color: hot ? PINK : '#fff', WebkitTextStroke: '7px #000', paintOrder: 'stroke fill', textShadow: '0 6px 16px rgba(0,0,0,0.45)', display: 'inline-block', opacity: Math.min(1, k * 1.4), transform: `translateY(${(1 - k) * 6}px)` }}>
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
// 13 Dec (Joe: "the editing isn't great, just captions"): reframes land on the voice's phrase breaks,
// at most one every ~1.3s, alternating wide / close / medium, each with a snap and a swish.
// 14 Dec (Joe: "a tad too fast, you can't digest it"): one gentle reframe at most every ~3.5s, no swish.
const FRAMES = [1, 1.12, 1.05, 1.16];
const phraseMarks = (words: Word[] | undefined, fps: number, dur: number, gap = 3.5): number[] => {
  if (!words?.length) return [];
  const out: number[] = [];
  let last = 0;
  words.forEach((w, i) => {
    if (!i) return;
    const prev = words[i - 1].w.replace(/\*/g, '');
    const fr = Math.round((w.s - 0.05) * fps);
    if (/[.,!?…:;]$/.test(prev) && fr - last >= gap * fps && dur - fr >= 1.5 * fps) { out.push(fr); last = fr; }
  });
  return out;
};
const Reframe: React.FC<{ focus?: [number, number]; every?: number | false; marks?: number[]; dur: number; children: React.ReactNode }> = ({ focus = [0.5, 0.3], every = 2.4, marks, dur, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const seg = every ? Math.max(8, Math.round(every * fps)) : Infinity;
  const cuts = marks?.length ? marks : every ? Array.from({ length: Math.max(0, Math.round(dur / seg) - 1) }, (_, k) => (k + 1) * seg) : [];
  let i = 0;
  while (i < cuts.length && f >= cuts[i]) i++;
  const since = i ? f - cuts[i - 1] : f;
  const z = FRAMES[i % FRAMES.length];
  const snap = i > 0 ? interpolate(since, [0, 8], [1, 0], { extrapolateRight: 'clamp' }) : 0;
  const drift = 0.012 * (since / fps);
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <AbsoluteFill style={{ transformOrigin: `${focus[0] * 100}% ${focus[1] * 100}%`, transform: `scale(${z * (1 + 0.025 * snap) + drift})` }}>{children}</AbsoluteFill>
      {cuts.map((at, k) => (
        null
      ))}
    </AbsoluteFill>
  );
};

// ---------- cuts inside a line ----------

type Seg = { from: number; to: number; shot: TeaShot; into?: Into; fx?: Fx[]; sound?: Snd | 'none' };
const clean = (w: string) => w.replace(/[^a-z0-9%$£€]/gi, '').toLowerCase();
const cutSegments = (b: TeaBeat, dur: number, fps: number): Seg[] => {
  const cuts = b.cuts ?? [];
  const words = b.words ?? [];
  let wi = 0;
  const starts = cuts.map((c, k) => {
    if (c.on && words.length) {
      const want = clean(c.on);
      for (let i = wi; i < words.length; i++) if (clean(words[i].w).startsWith(want)) { wi = i + 1; return Math.max(1, Math.round((words[i].s - 0.06) * fps)); }
    }
    if (c.at !== undefined) return Math.round(c.at * fps);
    return Math.round(((k + 1) * dur) / (cuts.length + 1));
  });
  // 14 Dec (Joe: "too fast, you can't digest it"): every picture holds for at least HOLD seconds.
  // A cut that comes too soon is dropped; if it carries information (a number card, chart, list)
  // and the picture it would replace is only a still from an earlier cut, it takes that still's place.
  const HOLD = 2.4 * fps, TAIL = 1.4 * fps;
  const info = (x: TeaShot) => x.type !== 'still' && x.type !== 'face' && x.type !== 'clip';
  const segs: Seg[] = [{ from: 0, to: dur, shot: b.shot }];
  cuts.forEach((c, k) => {
    const last = segs[segs.length - 1];
    const from = Math.min(dur - 1, starts[k]);
    if (from - last.from >= HOLD && dur - from >= TAIL) {
      last.to = from;
      segs.push({ from, to: dur, shot: c.shot, into: c.into, fx: c.fx, sound: c.sound });
    } else if (segs.length > 1 && info(c.shot) && !info(last.shot)) {
      last.shot = c.shot; last.into = c.into; last.fx = c.fx; last.sound = c.sound;
    }
  });
  return segs;
};

// Every cut lands with a snap: a quick zoom settle and a tiny jolt.
const INTO = 12; // frames
const intoStyle = (into: Into | undefined, f: number): React.CSSProperties => {
  if (!into || f >= INTO) return {};
  const k = interpolate(f, [0, INTO], [0, 1], { easing: Easing.inOut(Easing.cubic), extrapolateRight: 'clamp' });
  return into === 'fade' ? { opacity: k } : into === 'slide' ? { transform: `translateX(${(1 - k) * 100}%)` }
    : into === 'wipe' ? { clipPath: `inset(0 ${(1 - k) * 100}% 0 0)` } : { clipPath: `circle(${k * 76}% at 50% 45%)` };
};
const LOOKS = { warm: 'saturate(1.08) sepia(0.12) contrast(1.03)', cool: 'saturate(0.84) contrast(1.05) brightness(1.02)', film: 'saturate(0.88) contrast(1.08) sepia(0.08)' };
const CutIn: React.FC<{ first: boolean; into?: Into; children: React.ReactNode }> = ({ first, into, children }) => {
  const f = useCurrentFrame();
  if (into) return <AbsoluteFill style={{ overflow: 'hidden', ...intoStyle(into, f) }}>{children}</AbsoluteFill>;
  if (first) return <>{children}</>;
  const k = interpolate(f, [0, 6], [1, 0], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ transform: `scale(${1 + 0.03 * k})` }}>{children}</AbsoluteFill>;
};

const ShotView: React.FC<{ s: TeaShot; dur: number; b: TeaBeat; lastStill?: string }> = ({ s, dur, b, lastStill }) => {
  const { fps } = useVideoConfig();
  const talkingFace = s.type === 'face' && b.voice && b.who === s.who;
  return s.type === 'still' ? (
    <Reframe focus={s.focus} every={s.cuts ?? (b.cuts?.length ? false : undefined)} marks={s.cuts === false || b.cuts?.length ? undefined : phraseMarks(b.words, fps, dur)} dur={dur}>
      {s.closed && b.voice ? <TalkingStill open={s.src} closed={s.closed} voice={b.voice} /> : <Img src={staticFile(s.src)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
    </Reframe>
  ) : s.type === 'clip' ? (
    <OffthreadVideo src={staticFile(s.src)} startFrom={Math.round((s.from ?? 0) * fps)} volume={s.vol ?? 0} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  ) : s.type === 'face' ? (
    <FaceShot s={s} voice={talkingFace ? b.voice : undefined} />
  ) : s.type === 'phone' ? <Phone s={s} />
    : s.type === 'split' ? <Split s={s} />
    : s.type === 'boxes' ? <Boxes s={s} />
    : s.type === 'chart' ? <Chart s={s} />
    : s.type === 'grid' ? <Grid s={s} />
    : s.type === 'receipt' ? <Receipt s={s} />
    : <Card s={s} bg={b.shot.type === 'still' ? b.shot.src : lastStill} />;
};

const Title: React.FC<{ t?: string; top?: number }> = ({ t, top = 400 }) => {
  const k = usePop(0, 260, 12);
  return t ? <div style={{ position: 'absolute', top, left: 60, right: 60, textAlign: 'center', fontFamily: FONT, fontWeight: 900, fontSize: 70, lineHeight: 1.05, color: CREAM, whiteSpace: 'pre-line', textShadow: '0 6px 20px rgba(0,0,0,0.5)', transform: `scale(${0.8 + 0.2 * k})`, opacity: k }}>{t}</div> : null;
};

// A line chart that draws itself; red if it ends lower than it starts.
const Chart: React.FC<{ s: Extract<TeaShot, { type: 'chart' }> }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const W = 900, H = 640, X = 90, Y = 560;
  const pts = s.points;
  const lo = Math.min(...pts), hi = Math.max(...pts);
  const px = (i: number) => (i / Math.max(1, pts.length - 1)) * W;
  const py = (v: number) => H - ((v - lo) / Math.max(1e-9, hi - lo)) * (H - 60) - 30;
  const draw = interpolate(f, [4, Math.round(1.1 * fps)], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const color = s.color ?? (pts[pts.length - 1] < pts[0] ? RED : GRN);
  const d = pts.map((v, i) => `${i ? 'L' : 'M'}${px(i).toFixed(1)},${py(v).toFixed(1)}`).join(' ');
  const len = pts.reduce((n, v, i) => (i ? n + Math.hypot(px(i) - px(i - 1), py(v) - py(pts[i - 1])) : 0), 0);
  const last = Math.min(pts.length - 1, Math.floor(draw * (pts.length - 1)));
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#4a0b18" />
      <Title t={s.title} top={330} />
      <div style={{ position: 'absolute', left: X - 20, top: Y - 20, width: W + 40, height: H + 40, borderRadius: 40, background: 'rgba(251,246,238,0.96)', boxShadow: '0 30px 70px rgba(0,0,0,0.5)' }} />
      <svg width={W} height={H} style={{ position: 'absolute', left: X, top: Y, overflow: 'visible' }}>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1={0} x2={W} y1={H * g} y2={H * g} stroke="#ecdad4" strokeWidth={3} />)}
        <path d={d} fill="none" stroke={color} strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={len} strokeDashoffset={len * (1 - draw)} />
        <circle cx={px(last)} cy={py(pts[last])} r={draw > 0 ? 20 : 0} fill={color} stroke="#fff" strokeWidth={6} />
        {(s.labels ?? []).map((l, i) => draw * (pts.length - 1) >= l.i - 0.01 ? (
          <text key={i} x={Math.min(W - 10, Math.max(10, px(l.i)))} y={py(pts[l.i]) - 40} textAnchor={l.i === 0 ? 'start' : l.i === pts.length - 1 ? 'end' : 'middle'} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 48, fill: INK }}>{l.text}</text>
        ) : null)}
      </svg>
      <Sequence durationInFrames={Math.round(1.1 * fps)}><Audio src={staticFile(SND.whoosh)} volume={0.45} /></Sequence>
    </AbsoluteFill>
  );
};

// A grid of people, dots or coins popping in, with the "hot" ones recoloured (e.g. 99 of 100).
const Grid: React.FC<{ s: Extract<TeaShot, { type: 'grid' }> }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cols = s.cols ?? 10;
  const rows = Math.ceil(s.n / cols);
  const cell = Math.min(90, 900 / cols);
  const popEnd = Math.round(0.7 * fps);
  const hotAt = popEnd + 6;
  const icon = s.icon ?? 'person';
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#4a0b18" />
      <Title t={s.title} top={330} />
      <div style={{ position: 'absolute', top: 560, left: (1080 - cols * cell) / 2, width: cols * cell, display: 'flex', flexWrap: 'wrap' }}>
        {Array.from({ length: s.n }, (_, i) => {
          const at = Math.round((i / s.n) * popEnd);
          const k = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 300 } });
          const hot = i >= s.n - s.hot && f >= hotAt + Math.round(((i - (s.n - s.hot)) / Math.max(1, s.hot)) * 8);
          const c = hot ? s.hotColor ?? RED : icon === 'coin' ? PINK : CREAM;
          return (
            <div key={i} style={{ width: cell, height: cell, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${k * (hot ? 1.08 : 1)})` }}>
              {icon === 'person' ? (
                <svg width={cell * 0.78} height={cell * 0.78} viewBox="0 0 24 24"><circle cx="12" cy="7" r="4.5" fill={c} /><path d="M3 23c0-5.5 4-9 9-9s9 3.5 9 9z" fill={c} /></svg>
              ) : (
                <div style={{ width: cell * 0.7, height: cell * 0.7, borderRadius: '50%', background: c, border: icon === 'coin' ? '5px solid #b8862b' : 'none' }} />
              )}
            </div>
          );
        })}
      </div>
      {rows ? <Sequence durationInFrames={popEnd}><Audio src={staticFile(SND.coins)} volume={0.35} /></Sequence> : null}
      {s.hot ? <Sequence from={hotAt} durationInFrames={20}><Audio src={staticFile(SND.ding)} volume={0.7} /></Sequence> : null}
    </AbsoluteFill>
  );
};

// A receipt that prints line by line, with an optional total stamped at the bottom.
const Receipt: React.FC<{ s: Extract<TeaShot, { type: 'receipt' }> }> = ({ s }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = usePop(0, 200, 13);
  const step = Math.round(0.32 * fps);
  const rowAt = (i: number) => 8 + i * step;
  const totAt = rowAt(s.rows.length) + 4;
  const tk = spring({ frame: f - totAt, fps, config: { damping: 10, stiffness: 300 } });
  return (
    <AbsoluteFill>
      <Blur src={s.bg} color="#4a0b18" />
      <div style={{ position: 'absolute', top: 380, left: 150, right: 150, background: CREAM, WebkitMask: torn(22), mask: torn(22), padding: '50px 54px 84px', fontFamily: FONT, color: INK, boxShadow: '0 40px 90px rgba(0,0,0,0.55)', transform: `translateY(${(1 - pop) * 400}px) rotate(${-2 + pop}deg)` }}>
        {s.title ? <div style={{ fontWeight: 900, fontSize: 52, textAlign: 'center', marginBottom: 26, letterSpacing: -1 }}>{s.title}</div> : null}
        <div style={{ borderTop: '5px dashed #dccfc9', marginBottom: 14 }} />
        {s.rows.map((r, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 20, fontSize: 44, fontWeight: r.hot ? 900 : 600, color: r.hot ? '#b3122f' : INK, padding: '14px 0', opacity: f >= rowAt(i) ? 1 : 0 }}>
            <span>{r.text}</span><span>{r.amount}</span>
          </div>
        ))}
        {s.total ? (
          <>
            <div style={{ borderTop: '5px dashed #dccfc9', margin: '14px 0' }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 60, fontWeight: 900, opacity: f >= totAt ? 1 : 0, transform: `scale(${f >= totAt ? 1.25 - 0.25 * tk : 1})`, transformOrigin: '50% 50%' }}>
              <span>{s.total.text}</span><span style={{ color: '#b3122f' }}>{s.total.amount}</span>
            </div>
          </>
        ) : null}
      </div>
      {s.rows.map((_, i) => <Sequence key={i} from={rowAt(i)} durationInFrames={8}><Audio src={staticFile(SND.tick)} volume={0.55} /></Sequence>)}
      {s.total ? <Sequence from={totAt} durationInFrames={20}><Audio src={staticFile(SND.cash)} volume={0.7} /></Sequence> : null}
    </AbsoluteFill>
  );
};

// Loose hair or dust drifting on warm air. Same numbers every render, so nothing jumps.
const Air: React.FC<{ kind: 'hair' | 'dust' }> = ({ kind }) => {
  const f = useCurrentFrame();
  const rnd = (i: number, k: number) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  return (
    <svg viewBox="0 0 1080 1920" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
      {Array.from({ length: kind === 'hair' ? 26 : 34 }, (_, i) => {
        const near = rnd(i, 1), speed = 0.6 + near * 1.7;
        const y = (rnd(i, 2) * 2100 + f * speed) % 2100 - 90;
        const x = rnd(i, 3) * 1080 + Math.sin(f / (26 + rnd(i, 4) * 30) + i) * (24 + near * 46);
        if (kind === 'dust') return <circle key={i} cx={x} cy={2010 - y} r={1.5 + near * 3} fill="#fff3d6" opacity={0.18 + 0.3 * near} />;
        const L = 22 + near * 46, bend = (rnd(i, 5) - 0.5) * L;
        return <path key={i} d={`M0 0 Q ${L / 2} ${bend} ${L} 0`} transform={`translate(${x} ${y}) rotate(${rnd(i, 6) * 360 + f * (rnd(i, 7) - 0.5) * 2.4})`} stroke="#f0d6a2" strokeWidth={1.4 + near * 1.8} fill="none" strokeLinecap="round" opacity={0.35 + 0.5 * near} />;
      })}
    </svg>
  );
};

// ---------- a beat ----------

const BeatView: React.FC<{ b: TeaBeat; dur: number; inset: boolean; enter?: boolean; lastStill?: string; tail?: number; look?: TeaProps['look'] }> = ({ b, dur, inset, enter, lastStill, tail = 0, look }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = b.shot;
  const fx = b.fx ?? [];
  const segs = cutSegments(b, dur, fps);
  // A cut's effects belong to that cut: they end when the next picture starts.
  const allFx: (Fx & { end?: number })[] = [...fx, ...segs.flatMap((g) => (g.fx ?? []).map((x) => ({ ...x, at: g.from / fps + (x.at ?? 0), end: g.to })))];
  const t = Math.min(1, f / Math.max(1, dur));
  // Punch zooms and sepia from the fx list act on the picture.
  const punch = allFx.filter((x) => x.type === 'punch').reduce((acc, x) => {
    const at = Math.round((x.at ?? 0) * fps);
    if (f < at) return acc;
    const k = spring({ frame: f - at, fps, config: { damping: 12, stiffness: 300 } });
    return acc + 0.22 * (1 - k) + 0.06;
  }, 0);
  // Every *highlighted* word gives the picture a small punch as it is said.
  const hotPunch = (b.words ?? []).filter((w) => w.w.includes('*')).reduce((acc, w) => {
    const at = Math.round(w.s * fps);
    if (f < at) return acc;
    const k = spring({ frame: f - at, fps, config: { damping: 14, stiffness: 320 } });
    return acc + 0 * (1 - k);
  }, 0);
  const shake = allFx.filter((x) => x.type === 'stamp' || x.type === 'punch').reduce((acc, x) => {
    const since = f - Math.round((x.at ?? 0) * fps);
    return since >= 0 && since < 10 ? acc + (10 - since) * 0.7 : acc;
  }, 0);
  const sx = shake ? Math.sin(f * 2.7) * shake : 0, sy = shake ? Math.cos(f * 3.3) * shake * 0.7 : 0;
  // A beat that changes picture comes in with a quick zoom-blur.
  const whip = enter && !b.into ? interpolate(f, [0, 7], [1, 0], { extrapolateRight: 'clamp' }) : 0;
  const sepiaAt = fx.find((x) => x.type === 'sepia');
  const sepia = sepiaAt ? interpolate(f, [Math.round((sepiaAt.at ?? 0) * fps), Math.round((sepiaAt.at ?? 0) * fps) + 8], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }) : 0;
  const mv = b.move ?? (s.type === 'still' || s.type === 'clip' ? 'push' : 'none');
  const base = mv === 'push' ? 1.03 + 0.1 * t : mv === 'pull' ? 1.14 - 0.1 * t : mv === 'left' ? 1.12 : mv === 'right' ? 1.12 : 1;
  const tx = mv === 'left' ? 30 - 60 * t : mv === 'right' ? -30 + 60 * t : 0;
  const talkingFace = s.type === 'face' && b.voice && b.who === s.who;
  const pictureNow = (segs.find((g) => f >= g.from && f < g.to) ?? segs[0]).shot;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden', ...intoStyle(b.into, f) }}>
      <AbsoluteFill style={{ transform: `scale(${base + punch + hotPunch + 0.04 * whip}) translate(${tx + sx}px, ${sy}px)`, filter: [sepia ? `sepia(${sepia}) contrast(${1 + 0.1 * sepia})` : '', whip ? `blur(${(whip * 5).toFixed(1)}px)` : ''].join(' ').trim() || undefined }}>
        {segs.map((g, k) => (
          <Sequence key={k} from={g.from} durationInFrames={Math.max(1, g.to - g.from) + (k === segs.length - 1 ? tail : segs[k + 1].into ? INTO : 0)}>
            <CutIn first={k === 0} into={k ? g.into : undefined}>{look && (g.shot.type === 'still' || g.shot.type === 'clip') ? <AbsoluteFill style={{ filter: LOOKS[look] }}><ShotView s={g.shot} dur={g.to - g.from} b={b} lastStill={lastStill} /></AbsoluteFill> : <ShotView s={g.shot} dur={g.to - g.from} b={b} lastStill={lastStill} />}</CutIn>
          </Sequence>
        ))}
      </AbsoluteFill>
      {pictureNow.type === 'still' || pictureNow.type === 'clip' ? <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 30%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)' }} /> : null}
      {b.air ? <Air kind={b.air} /> : null}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.38) 100%)', pointerEvents: 'none' }} />
      {segs.slice(1).map((g, k) => g.sound === 'none' ? null : (
        <Sequence key={`c${k}`} from={g.from} durationInFrames={14}><Audio src={staticFile(SND[g.sound ?? 'whoosh'])} volume={g.sound ? 0.7 : 0.4} /></Sequence>
      ))}
      {allFx.map((x, i) => {
        const at = Math.round((x.at ?? 0) * fps);
        const snd = sndOf(x);
        const end = Math.min(dur, x.end ?? dur);
        return (
          <React.Fragment key={i}>
            {end > at ? <Sequence from={at} durationInFrames={end - at}><FxView x={x} len={end - at} /></Sequence> : null}
            {snd !== 'none' ? <Sequence from={at} durationInFrames={Math.max(1, dur - at)}><Audio src={staticFile(SND[snd])} volume={x.vol ?? 0.75} /></Sequence> : null}
          </React.Fragment>
        );
      })}
      {inset && b.voice && b.who && !talkingFace ? <Inset who={b.who} voice={b.voice} /> : null}
      {b.head || b.sub ? <div style={{ position: 'absolute', inset: 0, transform: `translateY(${(b.headTop ?? 200) - 200}px)` }}><Headline head={b.head} sub={b.sub} /></div> : null}
      {b.words?.length && f < dur ? <Words words={b.words} who={b.who} /> : null}
      {b.voice ? <Audio src={staticFile(b.voice)} /> : null}
      {enter ? <Sequence durationInFrames={12}><Audio src={staticFile(SND.whoosh)} volume={0.16} /></Sequence> : null}
      {(b.sfx ?? []).map((x, i) => (
        <Sequence key={`s${i}`} from={Math.round((x.at ?? 0) * fps)}>
          <Audio src={staticFile(x.src in SND ? SND[x.src as keyof typeof SND] : x.src)} volume={x.vol ?? 0.8} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const shotKey = (s: TeaShot) => s.type + ('src' in s ? s.src : 'big' in s ? s.big ?? '' : '');
// A thin mustard bar filling along the top: the viewer sees how close the payoff is.
const Progress: React.FC<{ total: number }> = ({ total }) => {
  const f = useCurrentFrame();
  const w = Math.min(1, f / Math.max(1, total));
  return f < total ? <div style={{ position: 'absolute', left: 0, top: 0, height: 12, width: `${w * 100}%`, background: PINK, boxShadow: '0 2px 8px rgba(0,0,0,0.5)' }} /> : null;
};

// The top row (18 Dec, from the 'boyfriend's legs' reference): a section label on the left and a running
// score tag on the right. Both stay put across shots so a viewer always knows where the story is.
const keep = (beats: TeaBeat[], k: 'chapter' | 'score') => { let v = ''; return beats.map((b) => (v = b[k] ?? v)); };
const TagPill: React.FC<{ text: string; side: 'left' | 'right'; pop: boolean }> = ({ text, side, pop }) => {
  const k = usePop(0, 260, 12);
  const s = pop ? 0.6 + 0.4 * k : 1;
  return (
    <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 30, padding: '10px 20px', borderRadius: 6,
      background: side === 'left' ? WINE : CREAM, color: side === 'left' ? '#fff' : INK,
      transform: `scale(${s})`, transformOrigin: side === 'left' ? 'left center' : 'right center', opacity: pop ? k : 1 }}>{text}</div>
  );
};
const TopRow: React.FC<{ beats: TeaBeat[]; spans: { from: number; to: number }[]; is_ad: boolean }> = ({ beats, spans, is_ad }) => {
  const runs = (k: 'chapter' | 'score') => {
    const vals = keep(beats, k);
    const out: { text: string; from: number; to: number; first: boolean }[] = [];
    vals.forEach((v, i) => {
      const last = out[out.length - 1];
      if (last && last.text === v) last.to = spans[i].to;
      else if (v) out.push({ text: v, from: spans[i].from, to: spans[i].to, first: !last || last.text !== v });
      else if (last) out.push({ text: '', from: spans[i].from, to: spans[i].to, first: false });
    });
    return out.filter((r) => r.text);
  };
  const row = (side: 'left' | 'right', k: 'chapter' | 'score') => runs(k).map((r, i) => (
    <Sequence key={k + i} from={r.from} durationInFrames={Math.max(1, r.to - r.from)} layout="none">
      <TagPill text={r.text} side={side} pop={side === 'right' || i === 0} />
      {side === 'right' ? <Sequence durationInFrames={20} layout="none"><Audio src={staticFile(SND.ding)} volume={0.5} /></Sequence> : null}
    </Sequence>
  ));
  return (
    <div style={{ position: 'absolute', top: 96, left: 40, right: 40, display: 'flex', alignItems: 'center', justifyContent: 'space-between', pointerEvents: 'none' }}>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        {is_ad ? <div style={{ background: 'rgba(20,16,14,0.75)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 30, padding: '8px 20px', borderRadius: 30 }}>Ad</div> : null}
        {row('left', 'chapter')}
      </div>
      <div>{row('right', 'score')}</div>
    </div>
  );
};

export const Tea: React.FC<TeaProps> = ({ beats, music, is_ad, end, inset = true, look }) => {
  const { durationInFrames } = useVideoConfig();
  let at = 0;
  const spans = beats.map((b) => { const from = Math.round(at * TEA_FPS); at += b.sec; return { from, to: Math.round(at * TEA_FPS) }; });
  const endFrom = Math.round(at * TEA_FPS);
  let ls: string | undefined;
  const lastStills = beats.map((b) => { const r = b.shot.type === 'still' ? b.shot.src : ls; if (b.shot.type === 'still') ls = b.shot.src; const first = beats.find((x) => x.shot.type === "still")?.shot; return r ?? (first && first.type === "still" ? first.src : undefined); });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {beats.map((b, i) => { const tail = beats[i + 1]?.into ? INTO : 0; return (
        <Sequence key={i} from={spans[i].from} durationInFrames={Math.max(1, spans[i].to - spans[i].from) + tail}>
          <BeatView b={b} tail={tail} look={look} dur={spans[i].to - spans[i].from} inset={inset} lastStill={lastStills[i]} enter={i > 0 && shotKey(b.shot) !== shotKey(beats[i - 1].shot)} />
        </Sequence>
      ); })}
      <Progress total={endFrom} />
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
      {endFrom > 0 ? <Sequence durationInFrames={endFrom}><TopRow beats={beats} spans={spans} is_ad={is_ad} /></Sequence> : null}
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{ e: NonNullable<TeaProps['end']> }> = ({ e }) => {
  const k = usePop(0, 220, 12);
  return (
    <AbsoluteFill style={{ alignItems: 'center', justifyContent: e.clear ? 'flex-start' : 'center', paddingTop: e.clear ? 240 : 0 }}>
      {e.clear && e.bg ? <><Img src={staticFile(e.bg)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.08 - 0.04 * k})` }} /><AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(42,10,17,0.82) 0%, rgba(42,10,17,0.6) 32%, rgba(42,10,17,0) 58%)' }} /></> : <Blur src={e.bg} color="#4a0b18" />}
      <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 104, letterSpacing: -3, color: CREAM, textShadow: '0 8px 24px rgba(0,0,0,0.6)', textAlign: 'center', whiteSpace: 'pre-line', padding: '0 70px', lineHeight: 1.02, transform: `scale(${0.7 + 0.3 * k})`, opacity: k }}>{e.title}</div>
      {e.sub ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 50, color: '#fff', marginTop: 34, textAlign: 'center', whiteSpace: 'pre-line', padding: '0 80px' }}>{e.sub}</div> : null}
      {e.poll?.length ? (
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 18, marginTop: 40, width: 760 }}>
          {e.poll.slice(0, 4).map((o, i) => <PollRow key={i} text={o} delay={8 + i * 5} />)}
        </div>
      ) : null}
      {e.handle === false ? null : <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 46, color: '#fff', background: WINE, padding: '12px 30px', borderRadius: 6, marginTop: 50 }}>{e.handle ?? '@caraandlila'}</div>}
      <Sequence durationInFrames={20}><Audio src={staticFile(SND.ding)} volume={0.7} /></Sequence>
    </AbsoluteFill>
  );
};

const PollRow: React.FC<{ text: string; delay: number }> = ({ text, delay }) => {
  const k = usePop(delay, 260, 13);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 22, background: CREAM, color: INK, border: `4px solid ${INK}`, borderRadius: 999, padding: '16px 30px',
      fontFamily: FONT, fontWeight: 800, fontSize: 40, transform: `translateX(${(1 - k) * 80}px)`, opacity: k }}>
      <div style={{ width: 34, height: 34, borderRadius: 999, border: `4px solid ${INK}`, flexShrink: 0 }} />{text}
    </div>
  );
};
