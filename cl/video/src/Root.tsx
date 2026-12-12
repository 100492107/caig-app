import React from 'react';
import { Composition, Still, type CalculateMetadataFunction } from 'remotion';
import { SlideStill } from './Slide';
import { Video } from './Video';
import { RigTest } from './toon/RigTest';
import { Toon, TOON_FPS, toonFrames, type ToonProps } from './toon/Toon';
import { Cut, CUT_FPS, cutFrames, type CutProps } from './Cut';
import { Tea, TEA_FPS, teaFrames, type TeaProps } from './Tea';
import { Episode, EP_FPS, episodeFrames, type EpisodeProps } from './Episode';
import { FPS, totalFrames, type VideoProps } from './types';

const calc: CalculateMetadataFunction<VideoProps> = ({ props }) => ({ durationInFrames: totalFrames(props) });

const sample = (format: VideoProps['format']): VideoProps => ({
  id: `sample-${format}`,
  format,
  date: '2026-12-08',
  is_ad: format !== 'C',
  keyword: 'FIX',
  products: [
    { name: 'Test product', price_gbp: 12.99, date_checked: '2026-12-08', retailer: 'Amazon UK', link: '', pick: 'cara' },
    { name: 'Test product 2', price_gbp: 14.99, date_checked: '2026-12-08', retailer: 'Amazon UK', link: '', pick: 'lila' },
  ],
  beats: [
    { kind: 'hook', seconds: 2.5, speaker: 'cara', line: 'Sample hook line' },
    { kind: 'vote', seconds: 2.5 },
  ],
});

// One composition per format. Each video is a JSON file in cl/videos/<id>.json.
export const RemotionRoot: React.FC = () => (
  <>
    {(['A', 'B', 'C'] as const).map((f) => (
      <Composition
        key={f}
        id={`Format${f}`}
        component={Video as React.FC<any>}
        width={1080}
        height={1920}
        fps={FPS}
        durationInFrames={150}
        defaultProps={sample(f)}
        calculateMetadata={calc as any}
      />
    ))}
    <Still id="RigTest" component={RigTest} width={1080} height={1920} />
    <Composition
      id="Toon"
      component={Toon as React.FC<any>}
      width={1080}
      height={1920}
      fps={TOON_FPS}
      durationInFrames={300}
      defaultProps={{ id: 'sample', is_ad: false, shots: [] } as ToonProps}
      calculateMetadata={(({ props }: { props: ToonProps }) => ({ durationInFrames: toonFrames(props) })) as any}
    />
    <Composition
      id="Cut"
      component={Cut as React.FC<any>}
      width={1080}
      height={1920}
      fps={CUT_FPS}
      durationInFrames={300}
      defaultProps={{ id: 'sample', is_ad: false, beats: [] } as CutProps}
      calculateMetadata={(({ props }: { props: CutProps }) => ({ durationInFrames: cutFrames(props) })) as any}
    />
    <Composition
      id="Tea"
      component={Tea as React.FC<any>}
      width={1080}
      height={1920}
      fps={TEA_FPS}
      durationInFrames={300}
      defaultProps={{ id: 'sample', is_ad: false, beats: [] } as TeaProps}
      calculateMetadata={(({ props }: { props: TeaProps }) => ({ durationInFrames: teaFrames(props) })) as any}
    />
    <Composition
      id="Episode"
      component={Episode as React.FC<any>}
      width={1080}
      height={1920}
      fps={EP_FPS}
      durationInFrames={240}
      defaultProps={{ id: 'sample', is_ad: false, clips: [] } as EpisodeProps}
      calculateMetadata={(({ props }: { props: EpisodeProps }) => ({ durationInFrames: episodeFrames(props) })) as any}
    />
    <Still
      id="Slide"
      component={SlideStill as React.FC<any>}
      width={1080}
      height={1920}
      defaultProps={{ id: 'sample', is_ad: false, index: 0, slides: [{ image: 'assets/duo/test-sofa.jpg', texts: [{ text: 'Sample *slide*' }] }] }}
    />
  </>
);
