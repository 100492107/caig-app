#!/usr/bin/env node
// Render one video: npm run video -- <id>
// Reads cl/videos/<id>.json, writes cl/out/<id>.mp4, prints a checklist.
import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');

const id = process.argv[2];
if (!id) {
  console.error('Usage: npm run video -- <id>   (reads cl/videos/<id>.json)');
  process.exit(1);
}
const jsonPath = path.join(CL, 'videos', `${id}.json`);
if (!existsSync(jsonPath)) {
  console.error(`No such file: cl/videos/${id}.json`);
  process.exit(1);
}
const props = JSON.parse(readFileSync(jsonPath, 'utf8'));
props.id ??= id;
props.products ??= [];

// ---------- Checks before rendering ----------
const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const problems = []; // stop the render
const checks = []; // [ok, text]
const ok = (pass, text) => checks.push([pass, text]);

if (!['A', 'B', 'C'].includes(props.format)) problems.push(`format must be A, B or C (got ${props.format})`);
if (!Array.isArray(props.beats) || props.beats.length === 0) problems.push('beats is empty');
for (const [i, b] of (props.beats ?? []).entries()) {
  if (!(b.seconds > 0)) problems.push(`beat ${i + 1} needs seconds > 0`);
}

const beats = props.beats ?? [];
const kinds = new Set(beats.map((b) => b.kind ?? 'say'));
const story = beats.some((b) => b.scene);
if (props.format === 'A') {
  ok(kinds.has('product') || beats.some((b) => b.showProduct), 'Format A shows the product with its price');
  ok(kinds.has('beforeAfter') || (story && beats.some((b) => (b.light ?? '').includes('>'))), 'Format A has a before and after');
  ok(kinds.has('keyword'), 'Format A ends with the comment keyword');
}
if (props.format === 'B') for (const k of ['versus', 'vote']) ok(kinds.has(k), `Format B has a "${k}" beat`);

const seconds = (props.beats ?? []).reduce((n, b) => n + (b.seconds || 0), 0);
ok(seconds >= 15 && seconds <= 30, `Length ${seconds.toFixed(1)}s (target 15–30s)`);

const hasProduct = props.products.length > 0;
if (hasProduct && !props.is_ad) problems.push('This video shows a product, so is_ad must be true');
console.log("! AI disclosure: put 'AI-generated characters' in the caption and switch on the platform's AI-content setting");
ok(hasProduct ? props.is_ad : true, hasProduct ? 'Ad label burned in' : 'No product, no Ad label needed');

for (const p of props.products) {
  ok(p.date_checked === today, `${p.name}: price £${Number(p.price_gbp).toFixed(2)} checked today (${p.date_checked || 'no date'})`);
  if (!p.link) ok(false, `${p.name}: affiliate link missing`);
  else {
    const isAmazon = /amazon\.co\.uk|amzn\.to/.test(p.link);
    if (isAmazon && !/[?&]tag=/.test(p.link) && !/amzn\.to/.test(p.link)) ok(false, `${p.name}: Amazon link has no tag=, so it won't earn`);
    let status = 'no answer';
    try {
      const r = await fetch(p.link, { method: 'GET', redirect: 'follow', signal: AbortSignal.timeout(8000) });
      status = String(r.status);
      ok(r.ok, `${p.name}: link answered ${status}${r.ok ? '' : ' (retailers often block scripts, so open it yourself)'}`);
    } catch {
      ok(false, `${p.name}: link didn't answer, open it yourself`);
    }
  }
}

// Asset files: a missing one renders as a placeholder, so flag it.
const files = [props.background, ...props.products.map((p) => p.image)];
for (const b of props.beats ?? []) {
  files.push(b.pose, b.poseTalk, b.before, b.after, b.audio);
  const fw = b.faceOf ?? b.speaker;
  if (b.face && (fw === 'cara' || fw === 'lila')) {
    if (b.face === 'talk') files.push(`assets/${fw}/expressions/talk-open.jpg`, `assets/${fw}/expressions/talk-closed.jpg`);
    else files.push(`assets/${fw}/expressions/${b.face}.jpg`);
  }
}
// Story beats fall back to each character's default cut-out.
for (const w of ['cara', 'lila']) if ((props.beats ?? []).some((b) => b.scene)) files.push(`assets/${w}/talk-cutout-clean.png`);
const missing = files.filter(Boolean).filter((f) => !existsSync(path.join(CL, f)));
for (const f of missing) problems.push(`missing file cl/${f}`);
const placeholders = [];
if (!props.products.every((p) => p.image)) placeholders.push('product photo');
if ((props.beats ?? []).some((b) => b.speaker && b.speaker !== 'none' && !b.pose && !b.scene)) placeholders.push('character cut-out');
if ((props.beats ?? []).some((b) => b.kind === 'beforeAfter' && !(b.before && b.after))) placeholders.push('before/after image');
const silent = !(props.beats ?? []).some((b) => b.audio);
ok(placeholders.length === 0, placeholders.length ? `Placeholders used: ${placeholders.join(', ')}` : 'All real assets');
ok(!silent, silent ? 'No voice files, so the video is silent' : 'Voice audio attached');

if (problems.length) {
  console.error('\nCan’t render:\n' + problems.map((p) => '  ✗ ' + p).join('\n'));
  process.exit(1);
}

// ---------- Render ----------
console.log(`Rendering ${id} (Format ${props.format}, ${seconds.toFixed(1)}s)…`);
const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
const composition = await selectComposition({ serveUrl, id: `Format${props.format}`, inputProps: props });
mkdirSync(path.join(CL, 'out'), { recursive: true });
const out = path.join(CL, 'out', `${id}.mp4`);
let last = -1;
await renderMedia({
  composition, serveUrl, codec: 'h264', outputLocation: out, inputProps: props,
  onProgress: ({ progress }) => {
    const pct = Math.floor(progress * 10) * 10;
    if (pct !== last) { last = pct; process.stdout.write(`${pct}% `); }
  },
});

console.log(`\n\nDone: cl/out/${id}.mp4\n\nChecklist (✓ fine, ! check by hand):`);
for (const [pass, text] of checks) console.log(`  ${pass ? '✓' : '!'} ${text}`);
console.log('  ! Watch it once before scheduling. Claims match the product listing?');
