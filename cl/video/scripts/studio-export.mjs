#!/usr/bin/env node
// Copy the Studio to its own GitHub repo, so it works outside Claude: npm run studio-export
// Run `npm run post-studio` first: it decides which files fit (cl/out/studio-web-files.json).
// The repo at ../caraandlila-studio (github.com/100492107/caraandlila-studio) is rebuilt as ONE fresh commit
// and force-pushed each time, so old videos never pile up in its history and the repo stays the size
// of what's on the site. GitHub Pages serves it at https://100492107.github.io/caraandlila-studio/
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(CL, 'app', 'studio');
const LIST = path.join(CL, 'out', 'studio-web-files.json');
const DEST = process.env.STUDIO_REPO || path.resolve(CL, '..', '..', 'caraandlila-studio');
if (!existsSync(path.join(DEST, '.git'))) { console.error(`No clone at ${DEST}. Run: gh repo clone 100492107/caraandlila-studio ${DEST}`); process.exit(1); }
if (!existsSync(LIST)) { console.error('Run npm run post-studio first.'); process.exit(1); }
const files = JSON.parse(readFileSync(LIST, 'utf8'));
const git = (...a) => execFileSync('git', ['-C', DEST, ...a], { encoding: 'utf8' }).trim();

// Keep the repo's own files (README, .nojekyll); replace everything else with the chosen Studio files.
for (const f of readdirSync(DEST)) if (!['.git', 'README.md', '.nojekyll'].includes(f)) rmSync(path.join(DEST, f), { recursive: true, force: true });
for (const f of files) { mkdirSync(path.dirname(path.join(DEST, f)), { recursive: true }); copyFileSync(path.join(SRC, f), path.join(DEST, f)); }
writeFileSync(path.join(DEST, '.nojekyll'), '');

const n = JSON.parse(readFileSync(path.join(SRC, 'posts.json'), 'utf8')).length;
git('checkout', '-q', '--orphan', 'fresh');
git('add', '-A');
git('commit', '-q', '-m', `Studio: ${n} videos`);
try { git('branch', '-q', '-D', 'main'); } catch { /* first run */ }
git('branch', '-q', '-m', 'main');
git('push', '-q', '-f', '-u', 'origin', 'main');
git('gc', '-q', '--prune=now');
console.log(`Pushed to github.com/100492107/caraandlila-studio (${n} videos, ${files.length} files). Live in a minute or two at https://100492107.github.io/caraandlila-studio/`);
