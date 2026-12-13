#!/usr/bin/env node
// What to send to the Claude Studio artifact after `npm run post-studio`: node scripts/studio-sync.mjs
// publish_files takes at most about 64 MiB a call, so only new or changed files are sent, in groups.
// Prints JSON: { batches: [[{as, path}], ...], remove: [paths], uploadGroups: [[{name, path, as}], ...] }.
//   - Send each batch with publish_files (patch mode, the default), chaining base_version.
//   - Put `remove` on the last call (or on a call with files: [] if there are no batches).
// After every call succeeds: node scripts/studio-sync.mjs --done  (records what the artifact now holds).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LIST = path.join(CL, 'out', 'studio-app-files.json');
const SENT = path.join(CL, 'out', 'studio-app-published.json');
const CAP = 55 * 1048576;
const want = JSON.parse(readFileSync(LIST, 'utf8'));
const sha = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const now = Object.fromEntries(want.map((f) => [f.as, sha(f.path)]));

if (process.argv.includes('--done')) { writeFileSync(SENT, JSON.stringify(now, null, 1)); console.log(`Recorded ${want.length} files as published.`); process.exit(0); }

// Asset store: files that didn't fit in the artifact's own files. Upload new or changed ones with upload_asset
// (10 a call), then for each: node scripts/studio-sync.mjs --asset <name> <url>  (records it and prints the db_write op).
const AFILES = path.join(CL, 'out', 'studio-asset-files.json'), AMAP = path.join(CL, 'out', 'studio-assets.json');
const amap = existsSync(AMAP) ? JSON.parse(readFileSync(AMAP, 'utf8')) : {};
const docId = (name) => name.replace(/[^a-zA-Z0-9-]/g, '_');
const ai = process.argv.indexOf('--asset');
if (ai > 0) {
  const [name, url] = process.argv.slice(ai + 1);
  if (!name || !/^\/_blob\//.test(url || '')) { console.error('Usage: --asset <name> </_blob/... url>'); process.exit(1); }
  const f = JSON.parse(readFileSync(AFILES, 'utf8')).find((x) => x.name === name);
  if (!f) { console.error(`${name} is not in the asset list`); process.exit(1); }
  amap[name] = { sha: sha(f.path), url }; writeFileSync(AMAP, JSON.stringify(amap, null, 1));
  console.log(JSON.stringify({ op: 'set', path: `files/${docId(name)}`, data: { name, url } }));
  process.exit(0);
}
const assetFiles = existsSync(AFILES) ? JSON.parse(readFileSync(AFILES, 'utf8')) : [];
const uploads = assetFiles.filter((f) => !amap[f.name] || amap[f.name].sha !== sha(f.path));
const uploadGroups = []; for (let i = 0; i < uploads.length; i += 10) uploadGroups.push(uploads.slice(i, i + 10).map((f) => ({ name: path.basename(f.name), path: f.path, as: f.name })));

const before = existsSync(SENT) ? JSON.parse(readFileSync(SENT, 'utf8')) : {};
const send = want.filter((f) => before[f.as] !== now[f.as]);
const batches = []; let cur = [], size = 0;
for (const f of send) {
  const s = readFileSync(f.path).length;
  if (cur.length && size + s > CAP) { batches.push(cur); cur = []; size = 0; }
  cur.push(f); size += s;
}
if (cur.length) batches.push(cur);
const remove = Object.keys(before).filter((k) => !(k in now));
console.log(JSON.stringify({ batches, remove, uploadGroups }, null, 1));
