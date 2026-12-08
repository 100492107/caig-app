import React from 'react';
import { AbsoluteFill, Audio, Series, staticFile } from 'remotion';
import { BeforeAfter, Caption, Character, KeywordCard, Labels, Paper, ProductCard, TextMessage, VoteCard } from './components/Parts';
import { Camera, FaceBubble, Grade, HangTag, PaperCaption, PhoneText, SoftCTA, Sticker, Texture } from './components/Look';
import { Hallway } from './scenes/Hallway';
import { theme } from './theme';
import { FPS, type Beat, type VideoProps, type Who } from './types';

const speakers = (b: Beat): Who[] =>
  b.speaker === 'both' ? ['cara', 'lila'] : b.speaker === 'cara' || b.speaker === 'lila' ? [b.speaker] : [];

const SCENES: Record<string, React.FC<{ fx: string[]; frames: number }>> = { hallway: Hallway };

/* ---------- Story beats: a drawn scene, camera, light, cast ---------- */
const StoryBeat: React.FC<{ b: Beat; v: VideoProps; frames: number }> = ({ b, v, frames }) => {
  const Scene = SCENES[b.scene!];
  const talking = speakers(b);
  const cast = b.cast ?? talking;
  const product = v.products[b.product ?? 0];
  const caption = b.caption ?? b.line ?? '';
  const place = (w: Who) => (cast.length === 1 ? (w === 'cara' ? 'left' : 'right') : w === 'cara' ? 'left' : 'right');
  return (
    <AbsoluteFill>
      <Camera frames={frames} zoom={b.camera?.zoom} focus={b.camera?.focus} shake={b.shake}>
        {Scene ? <Scene fx={b.fx ?? []} frames={frames} /> : null}
        {b.showProduct && product ? <HangTag price={product.price_gbp} name={product.name} x={b.tag?.[0] ?? 600} y={b.tag?.[1] ?? 1080} /> : null}
        <Grade light={b.light} frames={frames} />
      </Camera>
      {cast.map((w) => (
        <Sticker
          key={w}
          w={w}
          place={place(w)}
          talking={talking.includes(w) && !!b.line}
          enter={b.enter?.includes(w)}
          pose={talking.includes(w) ? b.pose : undefined}
          poseTalk={talking.includes(w) ? b.poseTalk : undefined}
        />
      ))}
      {b.face && b.kind !== 'text' && (b.faceOf ?? talking[0]) ? (
        <FaceBubble
          w={(b.faceOf ?? talking[0])!}
          face={b.face}
          talking={talking.includes((b.faceOf ?? talking[0])!) && !!b.line}
          side={(b.faceOf ?? talking[0]) === 'cara' ? 'right' : 'left'}
        />
      ) : null}
      {b.kind === 'text' ? <PhoneText from={b.from ?? 'Dev'} text={b.text ?? ''} /> : null}
      {b.kind === 'keyword' ? <SoftCTA lead={b.cta ?? 'Want the link?'} keyword={v.keyword ?? 'FIX'} /> : null}
      {caption && b.kind !== 'keyword' ? (
        <PaperCaption text={caption} frames={frames} speaker={b.speaker === 'none' ? undefined : (b.speaker as Who | 'both')} y={b.captionY ?? 860} />
      ) : null}
    </AbsoluteFill>
  );
};

/* ---------- Classic beats: paper card layout ---------- */
const CardBeat: React.FC<{ b: Beat; v: VideoProps; frames: number }> = ({ b, v, frames }) => {
  const talking = speakers(b);
  const product = v.products[b.product ?? 0];
  const kind = b.kind ?? 'say';
  const onScreen: Who[] = ['versus', 'vote', 'keyword'].includes(kind) ? ['cara', 'lila'] : talking;
  const solo = onScreen.length === 1;
  const caption = b.caption ?? b.line ?? '';
  return (
    <AbsoluteFill>
      <Paper background={v.background} />
      {kind === 'beforeAfter' ? <BeforeAfter before={b.before} after={b.after} durationInFrames={frames} /> : null}
      {onScreen.map((w) => (
        <Character key={w} w={w} solo={solo} talking={talking.includes(w) && !!b.line}
          pose={talking.includes(w) ? b.pose : undefined} poseTalk={talking.includes(w) ? b.poseTalk : undefined} />
      ))}
      {kind === 'product' && product ? (
        <AbsoluteFill style={{ alignItems: 'center', paddingTop: 260 }}><ProductCard p={product} width={640} /></AbsoluteFill>
      ) : null}
      {kind === 'versus' ? (
        <AbsoluteFill style={{ flexDirection: 'row', justifyContent: 'space-around', paddingTop: 300 }}>
          {(['cara', 'lila'] as Who[]).map((w, i) => {
            const p = v.products.find((x) => x.pick === w) ?? v.products[i];
            return p ? (
              <div key={w} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: theme.display, fontSize: 52, color: theme.ink, marginBottom: 30 }}>{w.toUpperCase()}'S PICK</div>
                <ProductCard p={p} width={430} tilt={i ? 3 : -3} delay={i * 8} />
              </div>
            ) : null;
          })}
        </AbsoluteFill>
      ) : null}
      {kind === 'text' ? <TextMessage from={b.from ?? 'Dev'} text={b.text ?? ''} /> : null}
      {kind === 'keyword' ? <KeywordCard keyword={v.keyword ?? 'FIX'} /> : null}
      {kind === 'vote' ? <VoteCard /> : null}
      {caption && kind !== 'keyword' && kind !== 'vote' ? (
        <Caption text={caption} durationInFrames={frames} big={kind === 'hook'}
          y={kind === 'hook' && onScreen.length === 0 ? 760 : kind === 'hook' ? 330 : 990} />
      ) : null}
    </AbsoluteFill>
  );
};

export const Video: React.FC<VideoProps> = (v) => (
  <AbsoluteFill style={{ backgroundColor: '#1a1410' }}>
    <Series>
      {v.beats.map((b, i) => {
        const frames = Math.max(1, Math.round(b.seconds * FPS));
        return (
          <Series.Sequence key={i} durationInFrames={frames}>
            {b.scene ? <StoryBeat b={b} v={v} frames={frames} /> : <CardBeat b={b} v={v} frames={frames} />}
            {b.audio ? <Audio src={staticFile(b.audio)} /> : null}
          </Series.Sequence>
        );
      })}
    </Series>
    <Texture />
    <Labels isAd={v.is_ad} />
  </AbsoluteFill>
);
