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
import { execFileSync, spawnSync } from 'node:child_process';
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

// The minimum standard (Joe, 14 Dec: "that needs to be the standard now"). Rules: cl/tea.md, "Pace and edit".
const SLOW = /\[(whisper\w*|slowly|gently|calm\w*|softly|quietly|sigh\w*)\]/i;
const slow = props.beats.filter((b) => SLOW.test(b.say ?? '')).map((b) => (b.line ?? '').slice(0, 40));
if (slow.length) { console.error('Below the standard: whisper or slow-voice tags (normal voice only):\n  ' + slow.join('\n  ')); process.exit(1); }
if (!props.beats[0]?.head) { console.error('Below the standard: the first beat needs a "head", the claim on screen in the first second.'); process.exit(1); }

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
{
  // Standard check on the finished file: length, talking speed, how long each picture holds.
  const words = props.beats.reduce((n, x) => n + (x.line ?? '').replace(/\*/g, '').split(/\s+/).filter(Boolean).length, 0);
  const wps = words / secs;
  const r = spawnSync('ffmpeg', ['-hide_banner', '-i', out, '-vf', "select='gt(scene,0.25)',showinfo", '-f', 'null', '-'], { encoding: 'utf8' });
  const cutTimes = [...(r.stderr ?? '').matchAll(/pts_time:([\d.]+)/g)].map((m) => +m[1]);
  const holds = [0, ...cutTimes].map((t, i, a) => (i + 1 < a.length ? a[i + 1] : secs) - t).sort((x, y) => x - y);
  const median = holds[Math.floor(holds.length / 2)];
  const fails = [];
  if (secs < 60 || secs > 75) fails.push(`length ${secs.toFixed(1)}s (needs 60–75)`);
  if (wps < 2.7 || wps > 3.9) fails.push(`talking speed ${wps.toFixed(2)} words/s (needs 2.7–3.9)`);
  if (median < 2.2 || median > 4.5) fails.push(`pictures hold ${median.toFixed(1)}s on average (needs 2.2–4.5)`);
  console.log(fails.length ? `! BELOW THE STANDARD: ${fails.join('; ')}` : `Standard: met (${secs.toFixed(0)}s, ${wps.toFixed(2)} words/s, pictures hold ${median.toFixed(1)}s, ${cutTimes.length} changes)`);
}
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
