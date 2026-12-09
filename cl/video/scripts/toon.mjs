#!/usr/bin/env node
// Render a cartoon episode: npm run toon -- <id>
// Reads cl/toons/<id>.json, writes cl/out/<id>.mp4. A shot with a voiced line
// lasts at least as long as the voice plus a short beat.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CL = path.resolve(VIDEO_DIR, '..');
const id = process.argv[2];
if (!id) { console.error('Usage: npm run toon -- <id>'); process.exit(1); }
const f = path.join(CL, 'toons', `${id}.json`);
if (!existsSync(f)) { console.error(`No such file: cl/toons/${id}.json`); process.exit(1); }
const props = JSON.parse(readFileSync(f, 'utf8'));
props.id ??= id;
const dur = (p) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).toString().trim());
const files = [];
let lines = 0, voiced = 0;
for (const s of props.shots) {
  files.push(s.set);
  for (const x of s.sfx ?? []) files.push(x.src);
  if (s.line) { lines++; if (s.line.voice && existsSync(path.join(CL, s.line.voice))) { voiced++; s.sec = Math.max(s.sec, dur(path.join(CL, s.line.voice)) + (s.pad ?? 0.3)); } }
}
if (props.music) files.push(props.music.src);
if (props.end) files.push(props.end.set);
const missing = [...new Set(files.filter((p) => !existsSync(path.join(CL, p))))];
if (missing.length) { console.error('Missing files:\n  ' + missing.join('\n  ')); process.exit(1); }
const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
const composition = await selectComposition({ serveUrl, id: 'Toon', inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, inputProps: props });
console.log(`Done: cl/out/${id}.mp4 (${(composition.durationInFrames / composition.fps).toFixed(1)}s, ${props.shots.length} shots)`);
console.log(voiced === lines ? `Voices: all ${lines} lines voiced` : `! Voices: ${voiced} of ${lines} lines have a voice file`);
if (props.credits) console.log(`! Paste in the caption: ${props.credits}`);
console.log(props.is_ad ? '! Ad: switch on the commercial content setting when posting' : 'Not an ad');
console.log("! Switch on TikTok's AI-generated content setting when posting");
