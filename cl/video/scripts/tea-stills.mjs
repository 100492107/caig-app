#!/usr/bin/env node
// Render check frames of a money-gossip video: node scripts/tea-stills.mjs <id> [seconds,...]
// Writes cl/out/stills/<id>-<sec>.png. Same timing as npm run tea.
// Reads cl/tea/<id>.json, writes cl/out/<id>.mp4.
// Voices: cl/voices/<id>/NN.mp3 (beat number, from 01), made with `npm run voices -- <id>`.
// A voiced beat lasts as long as its voice plus a short gap, never shorter than its "sec".
// Captions are timed word by word from the voice (mlx_whisper), cached as NN.words.json.
import { bundleCL } from './bundle-cl.mjs';
import { prepBeats } from './voice-prep.mjs';
import { renderStill, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');
const id = process.argv[2];
if (!id) { console.error('Usage: npm run tea -- <id>'); process.exit(1); }
const f = path.join(CL, 'tea', `${id}.json`);
if (!existsSync(f)) { console.error(`No such file: cl/tea/${id}.json`); process.exit(1); }
const props = JSON.parse(readFileSync(f, 'utf8'));
props.id ??= id;

prepBeats(props, id);

const files = [];
for (const b of props.beats) {
  if (b.shot.src) files.push(b.shot.src);
  if (b.shot.bg) files.push(b.shot.bg);
  if (b.shot.type === 'face') {
    files.push(`assets/${b.shot.who}/expressions/${b.shot.expr}.jpg`);
    if (b.voice && b.who === b.shot.who && b.shot.mouths !== false) for (const m of ['m1', 'm2']) files.push(`assets/${b.shot.who}/expressions/${b.shot.expr}-${m}.jpg`);
  }
}
if (props.music) files.push(props.music.src);
if (props.end?.bg) files.push(props.end.bg);
const missing = files.filter((p) => !existsSync(path.join(CL, p)));
if (missing.length) { console.error('Missing files:\n  ' + [...new Set(missing)].join('\n  ')); process.exit(1); }

const serveUrl = await bundleCL();
const composition = await selectComposition({ serveUrl, id: 'Tea', inputProps: props });
const fps = composition.fps;
let t = 0; const auto = [];
props.beats.forEach((b) => { auto.push(t + Math.min(b.sec * 0.6, b.sec - 0.1)); t += b.sec; });
auto.push(t + 1.5);
const want = process.argv[3] ? process.argv[3].split(',').map(Number) : auto;
const dir = path.join(CL, 'out', 'stills'); mkdirSync(dir, { recursive: true });
for (const sec of want) {
  const frame = Math.min(composition.durationInFrames - 1, Math.round(sec * fps));
  const output = path.join(dir, `${id}-${sec.toFixed(1)}.png`);
  await renderStill({ composition, serveUrl, frame, output, inputProps: props });
  console.log(output);
}
