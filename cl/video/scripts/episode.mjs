#!/usr/bin/env node
// Render an animated episode: npm run episode -- <id>
// Reads cl/episodes/<id>.json (clips in cl/assets/clips/), writes cl/out/<id>.mp4.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');
const id = process.argv[2];
if (!id) { console.error('Usage: npm run episode -- <id>'); process.exit(1); }
const f = path.join(CL, 'episodes', `${id}.json`);
if (!existsSync(f)) { console.error(`No such file: cl/episodes/${id}.json`); process.exit(1); }
const props = JSON.parse(readFileSync(f, 'utf8'));
props.id ??= id;
const missing = props.clips.filter((c) => !existsSync(path.join(CL, c.src))).map((c) => c.src);
if (missing.length) { console.error('Missing clips:\n  ' + missing.join('\n  ')); process.exit(1); }
const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
const composition = await selectComposition({ serveUrl, id: 'Episode', inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, inputProps: props });
console.log(`Done: cl/out/${id}.mp4 (${(composition.durationInFrames / composition.fps).toFixed(1)}s)`);
console.log(props.is_ad ? '! Ad: switch on the commercial content setting when posting' : 'Not an ad');
console.log("! Switch on TikTok's AI-generated content setting when posting");
