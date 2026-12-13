#!/usr/bin/env node
// The Cara & Lila money card in New Life: npm run money-summary
// Reads the Studio's numbers, which Claude saves from the artifact database (db_list) as
//   cl/out/db-posted.jsonl, cl/out/db-stats.jsonl, cl/out/db-counts.jsonl
// (one {"id","data",...} object per line, exactly as db_list prints them), plus cl/app/studio/posts.json.
// Writes cara-lila.json into the New Life repo (../new-life-game) and pushes it, only if something changed.
// Only totals go across, never scripts, captions or anything else from the business.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const NL = process.env.NEW_LIFE_REPO || path.resolve(CL, '..', '..', 'new-life-game');
const PLAT = ['tiktok', 'instagram', 'youtube', 'facebook', 'pinterest', 'x'];
const rows = (name) => {
  const f = path.join(CL, 'out', `db-${name}.jsonl`);
  if (!existsSync(f)) { console.error(`Missing ${path.relative(CL, f)}: save db_list "${name}" there first.`); process.exit(1); }
  return readFileSync(f, 'utf8').split('\n').map((l) => l.trim()).filter((l) => l.startsWith('{')).map((l) => { const o = JSON.parse(l); return o.data ?? o; });
};
const posted = rows('posted').filter((v) => v && v.video && v.platform);
const stats = rows('stats').filter((v) => v && v.video);
const counts = Object.fromEntries(rows('counts').filter((v) => v && v.key).map((v) => [v.key, v]));
const posts = JSON.parse(readFileSync(path.join(CL, 'app', 'studio', 'posts.json'), 'utf8'));

const london = (d) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Europe/London' });
const today = london(Date.now());
const num = (v) => Number(v) || 0;
const money = num(counts.revenue?.n);
const m0 = today.slice(0, 8) + '01';
const before = (counts.revenue?.hist || []).filter((h) => h.d < m0).sort((a, b) => (a.d < b.d ? -1 : 1)).pop();
const holds = stats.map((s) => s.hold10).filter((h) => h != null).map(Number);
const postedBy = {}; for (const v of posted) (postedBy[v.video] ??= new Set()).add(v.platform);

const card = {
  updated: new Date().toISOString(),
  money,
  monthMoney: Math.max(0, money - num(before?.n)),
  signups: num(counts.email?.n),
  followers: PLAT.reduce((n, k) => n + num(counts[k]?.n), 0),
  views: stats.reduce((n, s) => n + num(s.views), 0),
  live: Object.keys(postedBy).length,
  today: { date: today, videos: new Set(posted.filter((v) => v.at && london(v.at) === today).map((v) => v.video)).size, goal: 3 },
  ready: posts.filter((p) => p.status === 'ready' && (postedBy[p.id]?.size || 0) < PLAT.length).length,
  hold10: holds.length ? Math.round(holds.reduce((a, b) => a + b, 0) / holds.length) : null,
  goals: { month: 500, house: 300000 },
  studio: 'https://100492107.github.io/caraandlila-studio/',
};

if (!existsSync(path.join(NL, '.git'))) { console.error(`No New Life clone at ${NL}`); process.exit(1); }
const out = path.join(NL, 'cara-lila.json');
const old = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : null;
const same = old && JSON.stringify({ ...old, updated: 0 }) === JSON.stringify({ ...card, updated: 0 });
if (same) { console.log('Money card already up to date.'); process.exit(0); }
writeFileSync(out, JSON.stringify(card, null, 1) + '\n');
const git = (...a) => execFileSync('git', ['-C', NL, ...a], { encoding: 'utf8' }).trim();
git('pull', '-q', '--rebase', '--autostash');
git('add', 'cara-lila.json');
git('commit', '-q', '-m', `Cara & Lila numbers: £${money}, ${card.live} live, ${card.today.videos}/3 today`);
git('push', '-q');
console.log(`Money card updated: £${money} earned, ${card.signups} on the list, ${card.followers} followers, ${card.today.videos}/3 posted today.`);
