#!/usr/bin/env node
// Copy the Studio to its own GitHub repo, so it works outside Claude: npm run studio-export
// Run `npm run post-studio` first. Mirrors cl/app/studio/ into ../caraandlila-studio (a clone of
// github.com/100492107/caraandlila-studio), then commits and pushes. GitHub Pages serves it at
// https://100492107.github.io/caraandlila-studio/
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = path.join(CL, 'app', 'studio') + '/';
const DEST = process.env.STUDIO_REPO || path.resolve(CL, '..', '..', 'caraandlila-studio');
if (!existsSync(path.join(DEST, '.git'))) { console.error(`No clone at ${DEST}. Run: gh repo clone 100492107/caraandlila-studio ${DEST}`); process.exit(1); }
const git = (...a) => execFileSync('git', ['-C', DEST, ...a], { encoding: 'utf8' }).trim();
try { git('pull', '--ff-only', '--quiet'); } catch { /* a brand-new, empty repo has nothing to pull */ }
// Everything except the repo's own files (README, .nojekyll, .git) mirrors the Studio exactly.
execFileSync('rsync', ['-a', '--delete', '--exclude=.git', '--exclude=README.md', '--exclude=.nojekyll', SRC, DEST + '/']);
writeFileSync(path.join(DEST, '.nojekyll'), '');
git('add', '-A');
if (!git('status', '--porcelain')) { console.log('Studio repo already up to date.'); process.exit(0); }
const n = JSON.parse(readFileSync(path.join(SRC, 'posts.json'), 'utf8')).length;
git('commit', '-q', '-m', `Studio update: ${n} videos`);
git('push', '-q', '-u', 'origin', 'HEAD');
console.log(`Pushed to github.com/100492107/caraandlila-studio (${n} videos). Live in a minute or two at https://100492107.github.io/caraandlila-studio/`);
