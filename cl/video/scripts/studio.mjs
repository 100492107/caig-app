// Builds the files for the Cara & Lila Studio artifact: npm run post-studio
// For every cl/tea/<id>.json with a "post" block and a rendered cl/out/<id>.mp4, it writes
// cl/app/studio/posts.json (captions, checks, status), copies the video to cl/app/studio/videos/
// and makes a poster frame. Then Claude publishes cl/app/studio/ as the Studio artifact.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { prepBeats } from './voice-prep.mjs';
import { fileURLToPath } from 'node:url';
import { buildPost } from './post.mjs';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(CL, 'app', 'studio');
mkdirSync(path.join(OUT, 'videos'), { recursive: true });

// Each file's link carries a short fingerprint of its contents (?v=…), so a re-rendered video
// gets a new link and phones fetch it instead of showing the copy they saved before.
const v = (rel) => `${rel}?v=${createHash('md5').update(readFileSync(path.join(OUT, rel))).digest('hex').slice(0, 8)}`;
const posts = [];
// The script with start times, from the voice files (the render uses the same lengths), so the Studio can show what plays in the first 10 seconds.
const scriptOf = (id, props) => {
  let t = 0;
  if (props.shots) return props.shots.flatMap((s) => { const at = t; t += s.seconds; return (s.captions ?? []).map((c) => ({ at: Math.round((at + c.from) * 10) / 10, who: 'text', line: c.text.replace(/\*/g, '').replace(/\n/g, ' ') })); });
  const p = JSON.parse(JSON.stringify(props));
  prepBeats(p, id, { words: false });
  return p.beats.map((b) => {
    const row = { at: Math.round(t * 10) / 10, who: b.who, line: String(b.line || '').replace(/\*/g, '') };
    t += b.sec;
    return row;
  });
};
const jsons = (dir) => (existsSync(path.join(CL, dir)) ? readdirSync(path.join(CL, dir)).filter((n) => n.endsWith('.json')).map((f) => [dir, f]) : []);
const boards = []; // remakes with a storyboard but no video yet: the Studio lists them with a Make it button
for (const [dir, f] of [...jsons('tea'), ...jsons('remakes')]) {
  const id = f.replace(/\.json$/, '');
  const props = JSON.parse(readFileSync(path.join(CL, dir, f), 'utf8'));
  const mp4 = path.join(CL, 'out', `${id}.mp4`);
  if (dir === 'remakes' && !existsSync(mp4)) { boards.push({ id, title: props.title, pillar: props.post?.pillar ?? '', seconds: props.shots.reduce((n, s) => n + s.seconds, 0), shots: props.shots.map((s) => ({ seconds: s.seconds, motion: s.motion, words: (s.captions ?? []).map((c) => c.text.replace(/\*/g, '').replace(/\n/g, ' ')).join(' ') })) }); continue; }
  if (!props.post || props.post.studio === false || !existsSync(mp4)) continue; // post.studio: false keeps a video out of the Studio
  const pack = buildPost(id, dir);
  const post = JSON.parse(readFileSync(path.join(CL, 'out', `${id}.post.json`), 'utf8'));
  const secs = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString().trim());
  // Studio holds at most 256 MiB, so its copy is re-encoded (visually the same, about a third smaller).
  // The master in cl/out is untouched. Only redone when the master is newer.
  const studioMp4 = path.join(OUT, 'videos', `${id}.mp4`);
  if (!existsSync(studioMp4) || statSync(studioMp4).mtimeMs < statSync(mp4).mtimeMs || statSync(studioMp4).size >= statSync(mp4).size) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-c:v', 'libx264', '-preset', 'slow', '-crf', '25', '-pix_fmt', 'yuv420p', '-c:a', 'copy', '-movflags', '+faststart', studioMp4]);
  }
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', String(props.post.poster_at ?? 1.2), '-i', mp4, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '5', path.join(OUT, 'videos', `${id}.jpg`)]);
  // A small copy to watch in the Studio (the full file is only fetched when Joe saves it).
  const preview = path.join(OUT, 'videos', `${id}.preview.mp4`);
  if (!existsSync(preview) || statSync(preview).mtimeMs < statSync(mp4).mtimeMs) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', mp4, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', preview]);
  }
  posts.push({
    id,
    title: props.post.title,
    hook: props.post.hook,
    status: props.post.status ?? 'ready',
    seconds: Math.round(secs),
    rendered: statSync(mp4).mtime.toISOString().slice(0, 10),
    video: v(`videos/${id}.mp4`),
    preview: v(`videos/${id}.preview.mp4`),
    mb: Math.round(statSync(mp4).size / 1e6),
    poster: v(`videos/${id}.jpg`),
    checks: props.post.checks ?? [],
    pillar: props.post.pillar ?? '',
    series: props.post.series ?? '', // a folder in the Videos tab (e.g. "New Year Money Reset"); empty = the main bank
    episode: props.post.episode ?? null,
    postDay: props.post.post_day ?? '',
    why: props.post.why ?? '',
    question: props.post.question ?? '',
    formula: props.post.formula ?? null,
    funnel: props.post.funnel ?? null,
    script: scriptOf(id, props),
    facts: existsSync(path.join(CL, 'facts', `${id}.md`)) ? readFileSync(path.join(CL, 'facts', `${id}.md`), 'utf8') : '',
    problems: pack.problems,
    platforms: {
      tiktok: { caption: post.tiktok.caption, settings: post.tiktok.settings },
      instagram: { caption: post.instagram.caption, settings: post.instagram.settings },
      youtube: { title: post.youtube.title, caption: post.youtube.description, settings: post.youtube.settings },
      facebook: { caption: post.facebook.caption, settings: post.facebook.settings },
      pinterest: { title: post.pinterest.title, caption: post.pinterest.description, settings: post.pinterest.settings },
      x: { caption: post.x.caption, reply: post.x.reply, settings: post.x.settings },
    },
  });
}
posts.sort((a, b) => (a.status === 'ready' ? 0 : 1) - (b.status === 'ready' ? 0 : 1) || b.rendered.localeCompare(a.rendered));

// Space. Every file stays here in cl/app/studio (and the master in cl/out), but the two Studios have size limits:
// the Claude artifact about 256 MiB, the GitHub Pages copy about 1 GB. Each gets the files that matter most, in this order:
// every poster, the full video of the newest BANK videos (the ones being posted), every preview, then older full videos.
// What doesn't fit is left out of that copy only; the page then links to the other copy, or says the file is on the Mac.
const BANK = 10;
const fileOf = (rel) => rel.split('?')[0];
const bytes = (rel) => statSync(path.join(OUT, fileOf(rel))).size;
const plan = (budgetMB, maxFiles, skip = new Set(), base = true) => {
  const keep = new Set(base ? ['index.html', 'posts.json', 'remakes.json'] : []);
  let used = base ? bytes('index.html') + 2e6 : 0; // room for posts.json
  const add = (rel) => { if (keep.has(fileOf(rel)) || skip.has(fileOf(rel))) return; const s = bytes(rel); if (keep.size < maxFiles && used + s <= budgetMB * 1048576) { keep.add(fileOf(rel)); used += s; } };
  posts.forEach((p) => add(p.poster));
  posts.slice(0, BANK).forEach((p) => add(p.video));
  posts.forEach((p) => add(p.preview));
  posts.forEach((p) => add(p.video));
  return { keep, mb: Math.round(used / 1048576) };
};
const app = plan(240, 250), web = plan(950, 5000);
// What doesn't fit in the Claude copy's own files goes to its asset store (1 GiB more, 32 MiB a file), in the same order.
// The page looks those up in the db collection "files" and plays them from there (see cl/batch.md).
const extra = plan(1000, 4900, app.keep, false);
for (const p of posts) for (const [k, t] of [['app', app], ['web', web]]) p[k] = { poster: t.keep.has(fileOf(p.poster)), preview: t.keep.has(fileOf(p.preview)), full: t.keep.has(fileOf(p.video)) };
writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(posts, null, 1));
writeFileSync(path.join(OUT, 'remakes.json'), JSON.stringify(boards, null, 1));
// The file lists the two copies publish: Claude passes the app list to publish_files (mode "replace"); npm run studio-export reads the web list.
mkdirSync(path.join(CL, 'out'), { recursive: true });
writeFileSync(path.join(CL, 'out', 'studio-app-files.json'), JSON.stringify([...app.keep].map((f) => ({ as: f, path: path.join(OUT, f) })), null, 1));
writeFileSync(path.join(CL, 'out', 'studio-web-files.json'), JSON.stringify([...web.keep], null, 1));
writeFileSync(path.join(CL, 'out', 'studio-asset-files.json'), JSON.stringify([...extra.keep].map((f) => ({ name: f, path: path.join(OUT, f) })), null, 1));
// Stamp the page with when it was built, shown at the bottom of Studio, so it's easy to tell which version a phone has.
const stamp = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });
const page = path.join(OUT, 'index.html');
writeFileSync(page, readFileSync(page, 'utf8').replace(/const BUILT = '[^']*';/, `const BUILT = '${stamp}';`));
console.log(`Studio: ${posts.length} videos in cl/app/studio/ (${posts.map((p) => `${p.id} ${p.status}`).join(', ')})`);
const lacks = (k) => posts.filter((p) => !p[k].full).length;
console.log(`Claude copy: ${app.keep.size} files, ${app.mb} MB (${lacks('app')} full videos not in its files; ${extra.keep.size} files, ${extra.mb} MB go to its asset store). GitHub copy: ${web.keep.size} files, ${web.mb} MB (${lacks('web')} left out).`);
console.log('Publish the Claude copy with publish_files, mode "replace", files from cl/out/studio-app-files.json. Then npm run studio-export.');
for (const p of posts) for (const m of p.problems) console.log(`! ${p.id}: ${m}`);
