// Shared by tea.mjs, tea-stills.mjs and studio.mjs (13 Dec, Joe: "pace too slow, huge pauses").
// Each spoken line (cl/voices/<id>/<who>-<hash>.mp3, see voiceName in voices.mjs) is tightened once into
// cl/voices/<id>/tight/: silence trimmed off both ends, every pause inside the line cut down to a breath,
// sped up a little (pitch kept) and levelled to -14 LUFS. Captions are timed from the tightened file.
import { existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { voiceName } from './voices.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
export const CL = path.resolve(here, '..', '..');
const WHISPER = path.resolve(CL, '..', '.venv-caption/bin/mlx_whisper');
export const TEMPO = 1.14; // on top of ElevenLabs speed 1.1
const PAUSE = 0.09; // longest pause kept inside a line, in seconds
const VERSION = `t${TEMPO}-p${PAUSE}`;

export const dur = (p) => Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).toString().trim());
const clean = (w) => w.toLowerCase().replace(/[^a-z0-9£$%]/g, '');

const tighten = (src, out, tempo) => {
  const stamp = out + '.v';
  if (existsSync(out) && existsSync(stamp) && readFileSync(stamp, 'utf8') === `${VERSION}-${tempo}` && statSync(out).mtimeMs >= statSync(src).mtimeMs) return;
  const trim = 'silenceremove=start_periods=1:start_threshold=-42dB:start_silence=0.02';
  const af = [
    trim, 'areverse', trim, 'areverse',
    `silenceremove=stop_periods=-1:stop_duration=${PAUSE + 0.03}:stop_threshold=-40dB:stop_silence=${PAUSE}`,
    `atempo=${tempo}`,
    'loudnorm=I=-14:TP=-1.5:LRA=11',
    'apad=pad_dur=0.03',
  ].join(',');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-af', af, '-ar', '44100', '-b:a', '192k', out]);
  writeFileSync(stamp, `${VERSION}-${tempo}`);
};

// Time the script's own words (right spelling, *highlights* kept) from the voice.
const timeWords = (line, mp3, cache) => {
  const words = line.replace(/\s*\n\s*/g, ' ').split(/\s+/).filter(Boolean);
  let heard = null;
  if (existsSync(cache) && statSync(cache).mtimeMs >= statSync(mp3).mtimeMs) heard = JSON.parse(readFileSync(cache, 'utf8'));
  else if (existsSync(WHISPER)) {
    const tmp = path.join(CL, 'out', `.whisper-${path.basename(mp3)}`);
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

// The raw voice file for a beat, or null.
export const rawVoice = (folder, b) => {
  if (!b.line || !b.who) return null;
  const f = path.join(CL, 'voices', folder, voiceName(b));
  return existsSync(f) ? f : null;
};

// Fill in b.voice (tightened file), b.words and b.sec for every voiced beat. Returns how many were voiced.
export const prepBeats = (props, id, { words = true } = {}) => {
  const folder = props.voices ?? id;
  const tempo = props.tempo ?? TEMPO;
  let voiced = 0;
  for (const b of props.beats) {
    const raw = rawVoice(folder, b);
    if (raw) {
      const dir = path.join(CL, 'voices', folder, 'tight');
      mkdirSync(dir, { recursive: true });
      const out = path.join(dir, path.basename(raw));
      tighten(raw, out, tempo);
      b.voice = path.relative(CL, out);
      b.sec = Math.max(b.min ?? 0, dur(out) + (props.gap ?? 0.04));
      if (words) b.words = timeWords(b.line, out, out.replace(/\.mp3$/, '.words.json'));
      voiced++;
    }
    b.sec ??= 1.5;
  }
  return voiced;
};
