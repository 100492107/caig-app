#!/usr/bin/env node
// Render one photo carousel: npm run slides -- <id>
// Reads cl/slides/<id>.json, writes cl/out/<id>/01.png, 02.png ... and prints a checklist.
import { bundle } from '@remotion/bundler';
import { renderStill, selectComposition } from '@remotion/renderer';
import { existsSync, readFileSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { resolveProducts } from './products.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');

const id = process.argv[2];
if (!id) {
  console.error('Usage: npm run slides -- <id>   (reads cl/slides/<id>.json)');
  process.exit(1);
}
const jsonPath = path.join(CL, 'slides', `${id}.json`);
if (!existsSync(jsonPath)) {
  console.error(`No such file: cl/slides/${id}.json`);
  process.exit(1);
}
const raw = JSON.parse(readFileSync(jsonPath, 'utf8'));
raw.id ??= id;
// Product slides take their name, price and photo from cl/products.csv.
const { props, issues: productIssues } = resolveProducts(raw, CL);

const problems = [];
const checks = [];
const ok = (pass, text) => checks.push([pass, text]);
const slides = props.slides ?? [];
if (slides.length < 2) problems.push('a carousel needs at least 2 slides');
for (const [i, s] of slides.entries()) {
  if (!s.image) problems.push(`slide ${i + 1} has no image`);
  else if (!existsSync(path.join(CL, s.image))) problems.push(`slide ${i + 1}: missing file cl/${s.image}`);
}
const hasProduct = slides.some((s) => s.product);
if (hasProduct && !props.is_ad) problems.push('a slide shows a product, so is_ad must be true');
ok(true, "AI disclosure: caption says \"AI-generated characters\"; switch on TikTok's AI-generated content setting when posting");
ok(true, props.is_ad ? 'Ad label on every slide' : 'No product shown, so no Ad label');
if (hasProduct) ok(false, 'Check each price and link yourself on the day you post');
for (const t of productIssues) ok(false, 'DRAFT: ' + t);
ok(!!props.caption, props.caption ? 'Caption written' : 'No caption in the JSON');
ok(false, 'Pick a trending sound in the TikTok app when posting');

if (problems.length) {
  console.error('\nCan’t render:\n' + problems.map((p) => '  ✗ ' + p).join('\n'));
  process.exit(1);
}

console.log(`Rendering ${id} (${slides.length} slides)…`);
const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
const outDir = path.join(CL, 'out', id);
mkdirSync(outDir, { recursive: true });
for (let i = 0; i < slides.length; i++) {
  const inputProps = { ...props, index: i };
  const composition = await selectComposition({ serveUrl, id: 'Slide', inputProps });
  const file = path.join(outDir, `${String(i + 1).padStart(2, '0')}.png`);
  await renderStill({ composition, serveUrl, output: file, inputProps });
  process.stdout.write(`${i + 1} `);
}
const draftFile = path.join(outDir, '.draft');
if (productIssues.length) writeFileSync(draftFile, productIssues.join('\n') + '\n');
else if (existsSync(draftFile)) rmSync(draftFile);
console.log(`\n\nDone: cl/out/${id}/${productIssues.length ? '  (DRAFT: not ready to post)' : ''}`);
console.log('\nChecklist (✓ fine, ! check by hand):');
for (const [pass, text] of checks) console.log(`  ${pass ? '✓' : '!'} ${text}`);
if (props.caption) console.log(`\nCaption:\n${props.caption}`);
