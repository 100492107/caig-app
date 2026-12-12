#!/usr/bin/env node
// Make the voices for a cut with ElevenLabs: npm run voices -- <id> [--force]
// Needs ELEVENLABS_API_KEY in cl/.env or the repo-root .env (never commit it, never paste it in chat)
// and the two chosen voice IDs in cl/voices.json: {"cara": "...", "lila": "..."}.
// Writes cl/voices/<id>/NN.mp3 (beat number). Existing files are kept unless --force.
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const [id, flag] = process.argv.slice(2);
if (!id) { console.error('Usage: npm run voices -- <id> [--force]'); process.exit(1); }
// cl/.env first, then the repo-root .env that `elevenlabs onboard init` writes.
const readEnv = (f) => existsSync(f) ? Object.fromEntries(readFileSync(f, 'utf8').split('\n').filter((l) => l.includes('=') && !l.startsWith('#')).map((l) => [l.slice(0, l.indexOf('=')).trim(), l.slice(l.indexOf('=') + 1).trim().replace(/^["']|["']$/g, '')])) : {};
const env = { ...readEnv(path.join(CL, '..', '.env')), ...Object.fromEntries(Object.entries(readEnv(path.join(CL, '.env'))).filter(([, v]) => v)) };
const key = process.env.ELEVENLABS_API_KEY || env.ELEVENLABS_API_KEY;
if (!key) { console.error('No ELEVENLABS_API_KEY in cl/.env or .env. See cl/README.md, "Voices".'); process.exit(1); }
const vf = path.join(CL, 'voices.json');
if (!existsSync(vf)) { console.error('No cl/voices.json yet: pick the two voices first (see cl/README.md, "Voices").'); process.exit(1); }
const voices = JSON.parse(readFileSync(vf, 'utf8'));
const src = [path.join(CL, 'tea', `${id}.json`), path.join(CL, 'cuts', `${id}.json`)].find(existsSync);
if (!src) { console.error(`No cl/tea/${id}.json or cl/cuts/${id}.json`); process.exit(1); }
const cut = JSON.parse(readFileSync(src, 'utf8'));
const dir = path.join(CL, 'voices', id);
mkdirSync(dir, { recursive: true });
let made = 0, chars = 0;
for (const [i, b] of cut.beats.entries()) {
  if (!b.line || !b.who) continue;
  const out = path.join(dir, `${String(i + 1).padStart(2, '0')}.mp3`);
  if (existsSync(out) && flag !== '--force') continue;
  const voice = voices[b.who];
  if (!voice) { console.error(`No voice ID for ${b.who} in cl/voices.json`); process.exit(1); }
  const text = (b.say ?? b.line).replace(/\*/g, '').replace(/\s*\n\s*/g, ' ').trim();
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
    body: JSON.stringify({ text, model_id: voices.model ?? 'eleven_multilingual_v2', voice_settings: voices.settings?.[b.who] ?? voices.settings ?? { stability: 0.4, similarity_boost: 0.8, style: 0.35 } }),
  });
  if (!res.ok) { console.error(`Beat ${i + 1}: ElevenLabs said ${res.status} ${(await res.text()).slice(0, 200)}`); process.exit(1); }
  writeFileSync(out, Buffer.from(await res.arrayBuffer()));
  made++; chars += text.length;
  console.log(`  ${path.basename(out)} ${b.who}: ${text}`);
}
console.log(`Made ${made} voice files (${chars} characters used). Now: npm run cut -- ${id}`);
