#!/usr/bin/env node
// npm run presenter -- <id>: joins the Flow clips named in cl/presenters/<id>.json, trims the pauses,
// evens out the voice, and adds our captions. Renders cl/out/<id>.mp4.
import { existsSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const id = process.argv[2], f = path.join(CL, 'presenters', `${id}.json`);
if (!id || !existsSync(f)) { console.error(`Usage: npm run presenter -- <id> (needs cl/presenters/<id>.json)`); process.exit(1); }
const p = JSON.parse(readFileSync(f, 'utf8'));
const missing = p.shots.filter((s) => !existsSync(path.join(CL, s.clip)));
if (missing.length) { console.error('Missing clips: ' + missing.map((s) => s.clip).join(', ')); process.exit(1); }
const ff = (...a) => execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...a]);
const work = path.join(CL, 'out', `${id}-parts`); mkdirSync(work, { recursive: true });

const beats = p.shots.map((s, i) => {
  const at = (t) => { let out = 0; for (const [a, b, v] of s.keep) { if (t <= b) return out + Math.max(0, t - a) / v; out += (b - a) / v; } return out; };
  const len = s.keep.reduce((n, [a, b, v]) => n + (b - a) / v, 0), sec = Math.round(len * 30) / 30;
  const v = s.keep.map(([a, b, sp], k) => `[0:v]trim=${a}:${b},setpts=(PTS-STARTPTS)/${sp}[v${k}]`).join(';');
  // The sound follows the picture cuts, unless "voice" keeps one unbroken stretch of it (a cut in mid-word would show).
  const a = s.voice ? `[0:a]atrim=${s.voice[0]}:${s.voice[1]},asetpts=PTS-STARTPTS,apad[a]`
    : s.keep.map(([x, y, sp], k) => `[0:a]atrim=${x}:${y},asetpts=PTS-STARTPTS,atempo=${sp}[a${k}]`).join(';') + ';' + s.keep.map((_, k) => `[a${k}]`).join('') + `concat=n=${s.keep.length}:v=0:a=1,apad[a]`;
  const out = path.join(work, `${i + 1}.mp4`);
  ff('-i', path.join(CL, s.clip), '-filter_complex',
    `${v};${s.keep.map((_, k) => `[v${k}]`).join('')}concat=n=${s.keep.length}:v=1:a=0,fps=30,scale=1080:1920:flags=lanczos,tpad=stop_mode=clone:stop_duration=1[v];${a};[a]aresample=48000,asetrate=${Math.round(48000 * (s.pitch ?? 1))},aresample=48000,atempo=${1 / (s.pitch ?? 1)},volume=${s.gain ?? 1}[o]`,
    '-map', '[v]', '-map', '[o]', '-t', String(sec + 0.2), '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', out);
  return { shot: { type: 'clip', src: `out/${id}-parts/${i + 1}.mp4`, vol: 1 }, sec, move: 'none', head: s.head,
    words: s.words.map(([w, x, y]) => ({ w, s: at(x), e: at(y) })) };
});

const { bundleCL } = await import('./bundle-cl.mjs'), { renderMedia, selectComposition } = await import('@remotion/renderer');
const props = { id, is_ad: false, inset: false, beats };
const serveUrl = await bundleCL(), composition = await selectComposition({ serveUrl, id: 'Tea', inputProps: props });
const raw = path.join(CL, 'out', `${id}.raw.mp4`), out = path.join(CL, 'out', `${id}.mp4`);
await renderMedia({ composition, serveUrl, codec: 'h264', crf: 17, outputLocation: raw, inputProps: props });
ff('-i', raw, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out);
rmSync(raw); rmSync(work, { recursive: true });
console.log(`Done: cl/out/${id}.mp4 (${beats.reduce((n, b) => n + b.sec, 0).toFixed(1)}s). Watch it once before anyone else sees it.`);
