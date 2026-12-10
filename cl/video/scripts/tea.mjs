#!/usr/bin/env node
// Render a money-gossip video: npm run tea -- <id>
// Reads cl/tea/<id>.json, writes cl/out/<id>.mp4.
// Voices: cl/voices/<id>/NN.mp3 (beat number, from 01), made with `npm run voices -- <id>`.
// A voiced beat lasts as long as its voice plus a short gap, never shorter than its "sec".
// Captions are timed word by word from the voice (mlx_whisper), cached as NN.words.json.
import { buildPost } from './post.mjs';
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');
const WHISPER = path.resolve(CL, '..', '.venv-caption/bin/mlx_whisper');
const id = process.argv[2];
if (!id) { console.error('Usage: npm run tea -- <id>'); process.exit(1); }
const f = path.join(CL, 'tea', `${id}.json`);
if (!existsSync(f)) { console.error(`No such file: cl/tea/${id}.json`); process.exit(1); }
const props = JSON.parse(readFileSync(f, 'utf8'));
props.id ??= id;

const dur = (p) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).toString().trim());
const clean = (w) => w.toLowerCase().replace(/[^a-z0-9£$%]/g, '');

// Time the script's own words (right spelling, *highlights* kept) from the voice.
const timeWords = (line, mp3, cache) => {
  const words = line.replace(/\s*\n\s*/g, ' ').split(/\s+/).filter(Boolean);
  let heard = null;
  if (existsSync(cache)) heard = JSON.parse(readFileSync(cache, 'utf8'));
  else if (existsSync(WHISPER)) {
    const tmp = path.join(CL, 'out', `.whisper-${id}`);
    mkdirSync(tmp, { recursive: true });
    try {
      execFileSync(WHISPER, [mp3, '--model', 'mlx-community/whisper-large-v3-turbo', '--language', 'en', '--word-timestamps', 'True', '--output-format', 'json', '--output-dir', tmp], { stdio: 'ignore' });
      const j = JSON.parse(readFileSync(path.join(tmp, readdirSync(tmp).find((x) => x.endsWith('.json'))), 'utf8'));
      heard = j.segments.flatMap((s) => s.words ?? []).map((w) => ({ w: w.word.trim(), s: w.start, e: w.end }));
      writeFileSync(cache, JSON.stringify(heard));
    } catch (e) { console.log(`  (word timing failed for ${path.basename(mp3)}; spreading evenly)`); }
    rmSync(tmp, { recursive: true, force: true });
  }
  const total = dur(mp3);
  if (heard && heard.length) {
    // Same count: take the times straight across. Otherwise map by position in the line.
    if (heard.length === words.length) return words.map((w, i) => ({ w, s: heard[i].s, e: heard[i].e }));
    const s0 = heard[0].s, e0 = heard[heard.length - 1].e;
    const lens = words.map((w) => clean(w).length + 1);
    const sum = lens.reduce((a, b) => a + b, 0);
    let acc = 0;
    return words.map((w, i) => { const s = s0 + (acc / sum) * (e0 - s0); acc += lens[i]; return { w, s, e: s0 + (acc / sum) * (e0 - s0) }; });
  }
  const step = total / words.length;
  return words.map((w, i) => ({ w, s: i * step, e: (i + 1) * step }));
};

let voiced = 0;
props.beats.forEach((b, i) => {
  const nn = String(i + 1).padStart(2, '0');
  const v = `voices/${props.voices ?? id}/${nn}.mp3`;
  const abs = path.join(CL, v);
  if (b.line && existsSync(abs)) {
    b.voice = v;
    b.sec = Math.max(b.sec ?? 0, dur(abs) + (props.gap ?? 0.25));
    b.words = timeWords(b.line, abs, path.join(CL, `voices/${props.voices ?? id}/${nn}.words.json`));
    voiced++;
  }
  b.sec ??= 1.5;
});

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

const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
const composition = await selectComposition({ serveUrl, id: 'Tea', inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, inputProps: props });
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
