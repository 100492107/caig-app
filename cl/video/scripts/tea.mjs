#!/usr/bin/env node
// Render a money-gossip video: npm run tea -- <id>
// Reads cl/tea/<id>.json, writes cl/out/<id>.mp4.
// Voices: cl/voices/<id>/<who>-<hash>.mp3, made with `npm run voices -- <id>`, tightened by voice-prep.mjs
// (pauses cut, a touch faster, -14 LUFS). A voiced beat lasts exactly as long as its tightened voice.
import { buildPost } from './post.mjs';
import { bundleCL } from './bundle-cl.mjs';
import { prepBeats } from './voice-prep.mjs';
import { renderMedia, selectComposition } from '@remotion/renderer';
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

const voiced = prepBeats(props, id);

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
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
const raw = out.replace(/\.mp4$/, '.raw.mp4');
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: raw, inputProps: props, crf: 18 });
// The whole mix to -14 LUFS (what TikTok, Reels and Shorts play at), picture untouched.
execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', out]);
rmSync(raw, { force: true });
const secs = composition.durationInFrames / composition.fps;
const lines = props.beats.filter((b) => b.line).length;
console.log(`Done: cl/out/${id}.mp4 (${secs.toFixed(1)}s, ${props.beats.length} beats)`);
console.log(secs > 60 ? 'Length: over 1 minute, so it counts for Creator Rewards' : '! Length: under 1 minute, so it will NOT count for Creator Rewards');
console.log(voiced === lines ? `Voices: all ${lines} lines voiced` : `! Voices: ${voiced} of ${lines} lines have a voice file. Run: npm run voices -- ${id}`);
if (existsSync(path.join(CL, 'facts', `${id}.md`))) console.log(`Facts: cl/facts/${id}.md. Recheck every source today before posting.`);
else console.log(`! No fact log at cl/facts/${id}.md. Don't post until every claim has a source.`);
if (props.credits) console.log(`! Paste in the caption: ${props.credits}`);
console.log(props.is_ad ? '! Ad: label it and switch on the commercial content setting when posting' : 'Not an ad');
console.log("! Switch on the platform's AI-generated content setting, and put 'AI-generated characters. Not financial advice.' in the caption");

const pack = buildPost(id);
if (pack.file) console.log(`Captions: ${pack.file}`);
for (const m of pack.problems) console.log('! ' + m);
