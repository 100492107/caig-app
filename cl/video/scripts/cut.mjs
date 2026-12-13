#!/usr/bin/env node
// Render a fast-cut episode: npm run cut -- <id>
// Reads cl/cuts/<id>.json, writes cl/out/<id>.mp4.
// A beat with a voice file lasts as long as the voice (+ a short gap), never
// shorter than its "sec". Voices go in cl/voices/<id>/NN.mp3 (beat number, from 01).
import { bundleCL } from './bundle-cl.mjs';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { voiceName } from './voices.mjs';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');
const id = process.argv[2];
if (!id) { console.error('Usage: npm run cut -- <id>'); process.exit(1); }
const f = path.join(CL, 'cuts', `${id}.json`);
if (!existsSync(f)) { console.error(`No such file: cl/cuts/${id}.json`); process.exit(1); }
const props = JSON.parse(readFileSync(f, 'utf8'));
props.id ??= id;

const dur = (p) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).toString().trim());
let voiced = 0;
props.beats.forEach((b, i) => {
  const named = b.line && b.who ? `voices/${id}/${voiceName(b)}` : '';
  const v = named && existsSync(path.join(CL, named)) ? named : `voices/${id}/${String(i + 1).padStart(2, '0')}.mp3`;
  if (b.line && existsSync(path.join(CL, v))) { b.voice = v; b.sec = Math.max(b.sec, dur(path.join(CL, v)) + 0.2); voiced++; }
});
const files = [];
for (const b of props.beats) {
  if (b.shot.src) files.push(b.shot.src);
  if (b.shot.bg) files.push(b.shot.bg);
  for (const x of b.sfx ?? []) files.push(x.src);
}
if (props.music) files.push(props.music.src);
for (const c of props.cues ?? []) files.push(c.src);
for (const b of props.beats) if (b.shot.type === 'face' && b.shot.mouths && b.voice) for (const m of ['m1', 'm2']) files.push(`assets/${b.shot.who}/expressions/${b.shot.expr}-${m}.jpg`);
if (props.end) files.push(props.end.bg);
const missing = files.filter((p) => !existsSync(path.join(CL, p)));
if (missing.length) { console.error('Missing files:\n  ' + [...new Set(missing)].join('\n  ')); process.exit(1); }

const serveUrl = await bundleCL();
const composition = await selectComposition({ serveUrl, id: 'Cut', inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, inputProps: props });
const lines = props.beats.filter((b) => b.line).length;
console.log(`Done: cl/out/${id}.mp4 (${(composition.durationInFrames / composition.fps).toFixed(1)}s, ${props.beats.length} shots)`);
console.log(voiced === lines ? `Voices: all ${lines} lines voiced` : `! Voices: ${voiced} of ${lines} lines have a voice file in cl/voices/${id}/`);
if (props.credits) console.log(`! Paste in the caption: ${props.credits}`);
console.log(props.is_ad ? '! Ad: switch on the commercial content setting when posting' : 'Not an ad');
console.log("! Switch on TikTok's AI-generated content setting when posting");
