import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { useAudioData, visualizeAudio } from '@remotion/media-utils';
import { Caption } from '../Episode';
import { DevText, Ident, TitleWord } from '../Cut';
import { Cat, Character, type Expr, type Pose, type RigState, type Viseme, type Who } from './Rig';

// A cartoon episode built like the stickman sitcoms: painted sets, puppet characters
// whose faces never re-frame, cuts on every line, reaction shots, sound on every action.
// Each episode is cl/toons/<id>.json. Render: npm run toon -- <id>

export const TOON_FPS = 30;
const W = 1080, H = 1920, FLOOR = 1800, SCALE = 0.84;
const PLATE = { w: 1376, h: 768 };

type Act = { at: number; expr?: Expr; pose?: Pose; look?: [number, number]; prop?: RigState['prop'] };
export type CastMember = {
  who: Who; x: number; expr: Expr; pose: Pose; look?: [number, number]; prop?: RigState['prop'];
  flip?: boolean; acts?: Act[]; walkTo?: number; tilt?: number; scale?: number;
};
type Cam = { on?: Who | 'cat'; zoom?: number; x?: number; y?: number };
export type Shot = {
  set: string; bgX?: number; sec: number;
  cam?: Cam; camTo?: Cam; // camera at start and end of the shot
  insert?: { u: number; v: number; zoom: number }; // a close look at the set itself, no cast
  cast?: CastMember[];
  cat?: { x: number; smug?: number; scale?: number };
  line?: { who: Who; text: string; voice?: string };
  text?: string; title?: string; clock?: string;
  sfx?: { src: string; at?: number; vol?: number; len?: number }[];
  whip?: boolean; shake?: number; sparkle?: boolean; scrub?: boolean; dim?: number;
};
export type ToonProps = { id: string; is_ad: boolean; ident?: boolean; music?: { src: string; vol?: number; from?: number }; shots: Shot[]; end?: { title: string; sub?: string; set: string; sec?: number }; credits?: string };

export const toonFrames = (p: ToonProps) => Math.max(1, Math.round((p.shots.reduce((n, s) => n + s.sec, 0) + (p.end ? p.end.sec ?? 2 : 0)) * TOON_FPS));

// Voice loudness this frame (0..1 of the clip's own peak).
const useLevel = (src?: string) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const data = useAudioData(staticFile(src ?? 'voices/silence.mp3'));
  const lv = (fr: number) => {
    if (!src || !data || fr < 0 || fr / fps > data.durationInSeconds) return 0;
    const v = visualizeAudio({ audioData: data, frame: fr, fps, numberOfSamples: 32 });
    return v.slice(1, 12).reduce((a, b) => a + b, 0) / 11;
  };
  const peak = React.useMemo(() => {
    if (!src || !data) return 1;
    let m = 0;
    for (let i = 0; i < data.durationInSeconds * fps; i += 2) m = Math.max(m, lv(i));
    return m || 1;
  }, [data, src]);
  if (!src || !data) return 0;
  return Math.min(1, Math.max(lv(f), lv(f - 1) * 0.6) / peak);
};

const visemeFor = (level: number, f: number): Viseme => {
  if (level < 0.2) return 'rest';
  const v = Math.floor(f / 4) % 5;
  if (level > 0.68) return v === 2 ? 'o' : 'wide';
  if (level > 0.4) return v === 1 ? 'ee' : v === 3 ? 'o' : 'mid';
  return v === 4 ? 'ee' : 'small';
};

const blinkAt = (f: number, seed: number) => {
  const k = (f + seed) % 97;
  return k === 0 || k === 3 ? 0.55 : k === 1 || k === 2 ? 1 : 0;
};

const headPoint = (x: number, scale = SCALE) => ({ x, y: FLOOR - 880 * scale });

const Actor: React.FC<{ m: CastMember; shot: Shot; level: number; dur: number }> = ({ m, shot, level, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const acts = [{ at: 0, expr: m.expr, pose: m.pose, look: m.look, prop: m.prop } as Act, ...(m.acts ?? [])];
  const t = f / fps;
  let cur = { expr: m.expr, pose: m.pose, look: m.look ?? [0, 0], prop: m.prop ?? null } as { expr: Expr; pose: Pose; look: [number, number]; prop: RigState['prop'] };
  let prevPose = m.pose, poseFrame = 0;
  for (const a of acts) {
    if (a.at > t) break;
    if (a.pose && a.pose !== cur.pose) { prevPose = cur.pose; poseFrame = Math.round(a.at * fps); }
    cur = { expr: a.expr ?? cur.expr, pose: a.pose ?? cur.pose, look: a.look ?? cur.look, prop: a.prop !== undefined ? a.prop : cur.prop };
  }
  const poseT = spring({ frame: f - poseFrame, fps, config: { damping: 11, stiffness: 190, mass: 0.7 } });
  const speaking = shot.line?.who === m.who;
  const lvl = speaking ? level : 0;
  // Listeners glance at whoever is talking.
  const other = shot.cast?.find((c) => c.who !== m.who);
  let look = cur.look;
  if (!speaking && shot.line && other && !m.look) look = [other.x > m.x ? 0.8 : -0.8, 0];
  const seed = m.who === 'cara' ? 13 : 57;
  const x = m.walkTo !== undefined ? interpolate(f, [0, dur], [m.x, m.walkTo], { extrapolateRight: 'clamp' }) : m.x;
  const s: RigState = {
    who: m.who, expr: cur.expr, pose: cur.pose, prevPose, poseT, prop: cur.prop,
    viseme: speaking ? visemeFor(lvl, f) : 'rest',
    lookX: look[0], lookY: look[1], blink: blinkAt(f, seed),
    tilt: (m.tilt ?? 0) + Math.sin((f + seed) / 23) * 1.8 + (speaking ? Math.sin(f / 5) * lvl * 3 : 0),
    bob: -lvl * 12, breathe: ((f + seed) / fps) * 0.35,
    scrub: shot.scrub ? f * 0.9 + seed : f * 0.35,
    walk: m.walkTo !== undefined ? f * 0.45 : 0,
  };
  return <Character s={s} x={x} y={FLOOR} scale={m.scale ?? SCALE} flip={m.flip} />;
};

const Sparkles: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      {Array.from({ length: 9 }).map((_, i) => {
        const ph = ((f + i * 7) % 24) / 24;
        const x = 140 + ((i * 337) % 800), y = 900 + ((i * 211) % 700);
        return <div key={i} style={{ position: 'absolute', left: x, top: y, fontSize: 70 * Math.sin(ph * Math.PI), color: '#fff', textShadow: '0 0 18px #fff8b0', transform: `rotate(${ph * 90}deg)` }}>✦</div>;
      })}
    </AbsoluteFill>
  );
};

const Clock: React.FC<{ t: string }> = ({ t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: f, fps, config: { damping: 12, stiffness: 240 } });
  return <div style={{ position: 'absolute', top: 300, left: 0, right: 0, textAlign: 'center', fontFamily: '"Courier New", monospace', fontWeight: 900, fontSize: 92, color: '#ff4040', textShadow: '0 0 20px rgba(255,40,40,0.7), 0 4px 0 #000', transform: `scale(${s})` }}>{t}</div>;
};

const ShotView: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const level = useLevel(shot.line?.voice);
  const t = Math.min(1, f / Math.max(1, dur));
  const ease = 1 - Math.pow(1 - t, 2);
  const camAt = (c?: Cam) => {
    const z = c?.zoom ?? 1;
    const target = c?.on === 'cat' && shot.cat ? { x: shot.cat.x, y: FLOOR - 330 } : c?.on ? headPoint(shot.cast?.find((m) => m.who === c.on)?.x ?? W / 2) : { x: c?.x ?? W / 2, y: c?.y ?? H / 2 };
    const sx = W / 2, sy = c?.on ? 760 : H / 2;
    return { z, tx: sx - target.x * z, ty: sy - target.y * z };
  };
  const a = camAt(shot.cam), b = camAt(shot.camTo ?? shot.cam);
  const z = a.z + (b.z - a.z) * ease, tx = a.tx + (b.tx - a.tx) * ease, ty = a.ty + (b.ty - a.ty) * ease;
  const whip = shot.whip ? Math.max(0, 1 - f / 5) : 0;
  const shake = shot.shake ? Math.max(0, 1 - f / (shot.shake * fps)) * 16 : 0;
  const sh = shake ? `translate(${Math.sin(f * 2.3) * shake}px,${Math.cos(f * 2.9) * shake}px)` : '';
  // Set: a wide plate cropped to 9:16, with depth of field when the camera is close.
  const bgScale = H / PLATE.h, bgW = PLATE.w * bgScale;
  const bgLeft = -(bgW - W) * (shot.bgX ?? 0.5);
  const dof = Math.max(0, (z - 1.15) * 3.2);
  const bz = 1 + (z - 1) * 0.5; // background moves less than the actors (parallax)
  const wx = (W / 2 - tx) / z, wy = (H / 2 - ty) / z;
  let bgT = `translate(${W / 2}px,${H / 2}px) scale(${bz}) translate(${-W / 2 + (W / 2 - wx) * 0.5}px,${-H / 2 + (H / 2 - wy) * 0.5}px)`;
  if (shot.insert) {
    const iz = shot.insert.zoom * (1 + 0.06 * ease);
    const px = bgLeft + shot.insert.u * bgW, py = shot.insert.v * H;
    // keep the set covering the whole frame
    const ix = Math.min(-bgLeft * iz, Math.max(W - (bgLeft + bgW) * iz, W / 2 - px * iz));
    const iy = Math.min(0, Math.max(H - H * iz, H / 2 - py * iz));
    bgT = `translate(${ix}px,${iy}px) scale(${iz})`;
  }
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden', transform: `${sh} translateX(${whip * 260}px)`, filter: whip ? `blur(${whip * 14}px)` : undefined }}>
      <AbsoluteFill style={{ transformOrigin: '0 0', transform: bgT }}>
        <Img src={staticFile(shot.set)} style={{ position: 'absolute', left: bgLeft, top: 0, width: bgW, height: H, filter: `blur(${shot.insert ? 0 : dof}px) brightness(${shot.dim ?? 1})` }} />
      </AbsoluteFill>
      {!shot.insert ? (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: 'absolute', inset: 0 }}>
          <g transform={`translate(${tx},${ty}) scale(${z})`}>
            {shot.cat ? <Cat x={shot.cat.x} y={FLOOR} scale={shot.cat.scale ?? 0.6} f={f} smug={shot.cat.smug ?? 1} /> : null}
            {(shot.cast ?? []).map((m) => <Actor key={m.who} m={m} shot={shot} level={level} dur={dur} />)}
          </g>
        </svg>
      ) : null}
      {shot.sparkle ? <Sparkles /> : null}
      {shot.clock ? <Clock t={shot.clock} /> : null}
      {shot.title ? <TitleWord t={shot.title} /> : null}
      {shot.text ? <Sequence from={6}><DevText text={shot.text} /></Sequence> : null}
      {shot.line ? <Caption c={{ text: shot.line.text, from: 0, to: shot.sec, who: shot.line.who }} /> : null}
      {shot.line?.voice ? <Audio src={staticFile(shot.line.voice)} /> : null}
      {(shot.sfx ?? []).map((x, i) => (
        <Sequence key={i} from={Math.round((x.at ?? 0) * TOON_FPS)} durationInFrames={x.len ? Math.round(x.len * TOON_FPS) : undefined}>
          <Audio src={staticFile(x.src)} volume={x.vol ?? 0.7} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

export const Toon: React.FC<ToonProps> = ({ shots, music, is_ad, ident, end }) => {
  const { durationInFrames } = useVideoConfig();
  const f = useCurrentFrame();
  let at = 0;
  const spans = shots.map((s) => { const from = Math.round(at * TOON_FPS); at += s.sec; return { from, to: Math.round(at * TOON_FPS) }; });
  const speaking = shots.some((s, i) => s.line?.voice && f >= spans[i].from && f < spans[i].to);
  const mvol = (music?.vol ?? 0.3) * (speaking ? 0.4 : 1) * interpolate(f, [durationInFrames - 20, durationInFrames], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {shots.map((s, i) => (
        <Sequence key={i} from={spans[i].from} durationInFrames={Math.max(1, spans[i].to - spans[i].from)}>
          <ShotView shot={s} dur={spans[i].to - spans[i].from} />
        </Sequence>
      ))}
      {end ? (
        <Sequence from={Math.round(at * TOON_FPS)}>
          <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
            <Img src={staticFile(end.set)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.4) blur(6px)' }} />
            <div style={{ position: 'relative', fontFamily: 'Avenir Next, Helvetica, Arial', fontWeight: 900, fontSize: 108, color: '#FFD60A', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textAlign: 'center' }}>{end.title}</div>
            {end.sub ? <div style={{ position: 'relative', fontFamily: 'Avenir Next, Helvetica, Arial', fontWeight: 800, fontSize: 52, color: '#fff', marginTop: 26 }}>{end.sub}</div> : null}
            <div style={{ position: 'relative', fontFamily: 'Avenir Next, Helvetica, Arial', fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 46 }}>@caraandlila</div>
          </AbsoluteFill>
        </Sequence>
      ) : null}
      {ident ? <Sequence durationInFrames={50}><Ident /></Sequence> : null}
      {music ? <Audio src={staticFile(music.src)} startFrom={Math.round((music.from ?? 0) * TOON_FPS)} volume={() => mvol} /> : null}
      {is_ad ? <div style={{ position: 'absolute', left: 40, top: 230, background: 'rgba(20,16,14,0.7)', color: '#fff', fontFamily: 'Avenir Next, Helvetica, Arial', fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 30 }}>Ad</div> : null}
    </AbsoluteFill>
  );
};
