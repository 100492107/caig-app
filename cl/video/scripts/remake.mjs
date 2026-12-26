#!/usr/bin/env node
// Make a remake: npm run remake -- <id>          checks cl/remakes/<id>.json, then renders cl/out/<id>.mp4 and its captions
//                npm run remake -- <id> --check  only checks it, and lists what's still to make in Flow
// The recipe and its rules are in cl/remake.md.
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPost } from './post.mjs';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const id = process.argv[2], only = process.argv.includes('--check');
const f = path.join(CL, 'remakes', `${id}.json`);
if (!id || !existsSync(f)) { console.error(id ? `No such file: cl/remakes/${id}.json` : 'Usage: npm run remake -- <id> [--check]'); process.exit(1); }
const p = JSON.parse(readFileSync(f, 'utf8')), shots = p.shots ?? [], at = (s) => path.join(CL, s);
const total = shots.reduce((n, s) => n + s.seconds, 0), bad = [];
if (shots.length < 2 || shots.length > 6) bad.push(`${shots.length} shots: use 3 or 4 (2 to 6 at most)`);
if (total < 8 || total > 20) bad.push(`${total}s long: keep it 8 to 20 seconds`);
shots.forEach((s, i) => {
  const n = i + 1;
  if (!(s.seconds >= 1.5 && s.seconds <= 8)) bad.push(`Shot ${n} is ${s.seconds}s: 1.5 to 8 (a Flow clip is 8 seconds)`);
  if (!s.start || !s.motion) bad.push(`Shot ${n} needs "start" (the first frame) and "motion" (what moves)`);
  if (s.ref && !existsSync(at(s.ref))) bad.push(`Shot ${n}: no reference picture at cl/${s.ref}`);
  (s.captions ?? []).forEach((c) => { if (c.text.replace(/\*/g, '').split(/\s+/).length > 12) bad.push(`Shot ${n}: "${c.text}" is over 12 words`); if (c.to > s.seconds || c.from >= c.to) bad.push(`Shot ${n}: caption times fall outside the shot`); });
});
if (!(shots[0]?.captions ?? []).some((c) => c.from === 0)) bad.push('The hook must be on screen from the first frame of shot 1');
if (!(shots.at(-1)?.captions ?? []).length) bad.push('The last shot needs the twist, in words');
if (!p.shape) bad.push('Say in "shape" what was borrowed (structure only)');
if (!p.post?.pillar) bad.push('"post" needs a pillar and the captions');
if (p.music && !existsSync(at(p.music.src))) bad.push(`No music at cl/${p.music.src}`);
if (bad.length) { console.error(`Not ready: ${p.title}\n  ! ` + bad.join('\n  ! ')); process.exit(1); }
console.log(`${p.title}: ${shots.length} shots, ${total}s. The recipe is right.`);
const todo = shots.map((s, i) => [i + 1, s]).filter(([, s]) => !existsSync(at(s.clip)));
todo.forEach(([n, s]) => console.log(`\nShot ${n} to make in Flow (Frames mode, Veo 3.1 Lite), save as cl/${s.clip}\n  First frame (reference: cl/${s.ref}): ${s.start}\n  Motion: ${s.motion}`));
if (only) process.exit(0);
if (todo.length) { console.error(`\n${todo.length} of ${shots.length} clips still to make, so nothing was rendered.`); process.exit(1); }

const { bundleCL } = await import('./bundle-cl.mjs'), { renderMedia, selectComposition } = await import('@remotion/renderer');
const props = { id, is_ad: !!p.is_ad, quiet: true, music: p.music, clips: shots.map((s) => ({ src: s.clip, seconds: s.seconds, trimStart: s.trimStart, captions: s.captions, vol: s.vol ?? 0.6 })) };
const serveUrl = await bundleCL(), composition = await selectComposition({ serveUrl, id: 'Episode', inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const raw = path.join(CL, 'out', `${id}.raw.mp4`), out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: raw, inputProps: props });
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]);
execFileSync('rm', [raw]);
const pack = buildPost(id, 'remakes');
console.log(`\nDone: cl/out/${id}.mp4 (${total}s) and its captions.`);
(pack.problems ?? []).forEach((x) => console.log('! ' + x));
console.log("! Watch it once, then npm run post-studio. Switch on each platform's AI setting when posting.");
