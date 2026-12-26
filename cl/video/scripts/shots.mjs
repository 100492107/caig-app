#!/usr/bin/env node
// Read a video's shape: npm run shots -- <video file>   (a file Joe gives us, or one of ours)
// Prints each shot's start and length, and saves one picture per shot in a sheet, so a remake can follow the pacing.
// For a link, open it in the browser and time the cuts there: we don't download other people's videos. See cl/remake.md.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const file = process.argv[2] && path.resolve(process.env.INIT_CWD || '.', process.argv[2]);
if (!file || !existsSync(file)) { console.error('Usage: npm run shots -- <video file>'); process.exit(1); }
const total = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file]).toString().trim());
const log = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-vf', "select='gt(scene,0.28)',showinfo", '-an', '-f', 'null', '-'], { maxBuffer: 1 << 28 }).stderr.toString();
const cuts = [0]; for (const m of log.matchAll(/pts_time:([\d.]+)/g)) { const t = Number(m[1]); if (t - cuts.at(-1) > 0.35 && total - t > 0.2) cuts.push(t); }
const shots = cuts.map((t, i) => ({ at: t, sec: (cuts[i + 1] ?? total) - t }));
console.log(`${path.basename(file)}: ${total.toFixed(1)}s, ${shots.length} shot${shots.length === 1 ? '' : 's'}`);
shots.forEach((s, i) => console.log(`  ${i + 1}. ${s.at.toFixed(1)}s, holds ${s.sec.toFixed(1)}s`));
const pick = shots.slice(0, 12), out = path.join(CL, 'out', 'shots'); mkdirSync(out, { recursive: true });
const sheet = path.join(out, path.basename(file).replace(/\.\w+$/, '') + '.jpg');
const args = pick.flatMap((s) => ['-ss', String(s.at + s.sec / 2), '-i', file]);
const scale = pick.map((_, i) => `[${i}:v]trim=end_frame=1,scale=270:480:force_original_aspect_ratio=decrease,pad=270:480:(ow-iw)/2:(oh-ih)/2[v${i}]`).join(';');
execFileSync('ffmpeg', ['-loglevel', 'error', '-y', ...args, '-filter_complex', pick.length > 1 ? `${scale};${pick.map((_, i) => `[v${i}]`).join('')}hstack=${pick.length}[o]` : scale.replace('[v0]', '[o]'), '-map', '[o]', '-frames:v', '1', sheet]);
console.log(`One picture per shot: ${path.relative(path.dirname(CL), sheet)}`);
