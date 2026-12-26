import React from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, staticFile, useCurrentFrame, interpolate, spring, useVideoConfig, Img } from 'remotion';

// An animated episode: AI video clips (with their own sound) cut together,
// with TikTok-style captions that pop in, an optional Ad label and an end card.
// Each episode is cl/episodes/<id>.json. Render: npm run episode -- <id>

export type Cap = { text: string; from: number; to: number; who?: 'cara' | 'lila' | 'dev' }; // seconds within the clip
export type Clip = { src: string; seconds: number; trimStart?: number; captions?: Cap[]; vol?: number };
export type EpisodeProps = {
  id: string;
  is_ad: boolean;
  clips: Clip[];
  quiet?: boolean; // remakes: small captions that fade, like our long videos
  music?: { src: string; vol?: number };
  endCard?: { title: string; sub?: string; image?: string; seconds?: number };
};

export const EP_FPS = 30;
export const episodeFrames = (p: EpisodeProps) =>
  Math.max(1, Math.round(p.clips.reduce((n, c) => n + c.seconds, 0) * EP_FPS + (p.endCard ? (p.endCard.seconds ?? 2.5) * EP_FPS : 0)));

const FONT = '"Proxima Nova", "Avenir Next", "Helvetica Neue", Helvetica, Arial, sans-serif';
const TAG = {
  cara: { name: 'CARA', bg: '#E8A317', ink: '#1d1408' },
  lila: { name: 'LILA', bg: '#F2B8C6', ink: '#2a1219' },
  dev: { name: 'DEV x', bg: '#3fbf5a', ink: '#fff' },
} as const;

export const Caption: React.FC<{ c: Cap }> = ({ c }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const pop = spring({ frame: f, fps, config: { damping: 12, stiffness: 220 } });
  const parts = c.text.split(/(\*[^*]+\*)/g).filter(Boolean);
  const tag = c.who ? TAG[c.who] : null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, top: 1300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop }}>
      {tag ? (
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 34, letterSpacing: 2, color: tag.ink, background: tag.bg, padding: '4px 18px', borderRadius: 12, boxShadow: '0 4px 12px rgba(0,0,0,0.35)' }}>{tag.name}</div>
      ) : null}
      <div style={{ fontFamily: FONT, fontWeight: 900, fontSize: 68, lineHeight: 1.18, textAlign: 'center', color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', whiteSpace: 'pre-line', textShadow: '0 4px 14px rgba(0,0,0,0.4)' }}>
        {parts.map((p, i) => (p.startsWith('*') ? <span key={i} style={{ color: '#FFD60A' }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
      </div>
    </div>
  );
};

// Remakes (cl/remakes): one short line, small, white with key words in yellow, a quiet fade.
const QuietCaption: React.FC<{ c: Cap }> = ({ c }) => {
  const f = useCurrentFrame();
  const o = c.from === 0 ? 1 : interpolate(f, [0, 6], [0, 1], { extrapolateRight: 'clamp' }); // the hook is there from frame 1
  return (
    <div style={{ position: 'absolute', left: 90, right: 90, top: 400, opacity: o, fontFamily: FONT, fontWeight: 800, fontSize: 62, lineHeight: 1.22, textAlign: 'center', color: '#fff', whiteSpace: 'pre-line', WebkitTextStroke: '6px rgba(0,0,0,0.75)', paintOrder: 'stroke fill' }}>
      {c.text.split(/(\*[^*]+\*)/g).filter(Boolean).map((p, i) => (p.startsWith('*') ? <span key={i} style={{ color: '#FFD60A' }}>{p.slice(1, -1)}</span> : <span key={i}>{p}</span>))}
    </div>
  );
};

const EndCard: React.FC<{ e: NonNullable<EpisodeProps['endCard']> }> = ({ e }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp' });
  return (
    <AbsoluteFill style={{ background: '#111', opacity: o, alignItems: 'center', justifyContent: 'center' }}>
      {e.image ? <Img src={staticFile(e.image)} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45 }} /> : null}
      <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 900, fontSize: 110, color: '#FFD60A', WebkitTextStroke: '8px #000', paintOrder: 'stroke fill', textAlign: 'center', whiteSpace: 'pre-line' }}>{e.title}</div>
      {e.sub ? <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 52, color: '#fff', marginTop: 30, textAlign: 'center', whiteSpace: 'pre-line' }}>{e.sub}</div> : null}
      <div style={{ position: 'relative', fontFamily: FONT, fontWeight: 800, fontSize: 46, color: '#fff', marginTop: 50 }}>@caraandlila</div>
    </AbsoluteFill>
  );
};

export const Episode: React.FC<EpisodeProps> = ({ clips, is_ad, endCard, quiet, music }) => {
  let at = 0;
  const seqs = clips.map((c, i) => {
    const from = Math.round(at * EP_FPS);
    const dur = Math.round(c.seconds * EP_FPS);
    at += c.seconds;
    return (
      <Sequence key={i} from={from} durationInFrames={dur}>
        <OffthreadVideo src={staticFile(c.src)} startFrom={Math.round((c.trimStart ?? 0) * EP_FPS)} volume={c.vol ?? 1} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        {(c.captions ?? []).map((cap, j) => (
          <Sequence key={j} from={Math.round(cap.from * EP_FPS)} durationInFrames={Math.max(1, Math.round((cap.to - cap.from) * EP_FPS))}>
            {quiet ? <QuietCaption c={cap} /> : <Caption c={cap} />}
          </Sequence>
        ))}
      </Sequence>
    );
  });
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      {seqs}
      {music ? <Audio src={staticFile(music.src)} volume={music.vol ?? 0.18} /> : null}
      {endCard ? (
        <Sequence from={Math.round(at * EP_FPS)} durationInFrames={Math.round((endCard.seconds ?? 2.5) * EP_FPS)}>
          <EndCard e={endCard} />
        </Sequence>
      ) : null}
      {is_ad ? (
        <div style={{ position: 'absolute', left: 40, top: 230, background: 'rgba(20,16,14,0.7)', color: '#fff', fontFamily: FONT, fontWeight: 700, fontSize: 28, padding: '8px 18px', borderRadius: 30 }}>Ad</div>
      ) : null}
    </AbsoluteFill>
  );
};
