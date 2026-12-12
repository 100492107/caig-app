// Builds the files for the Cara & Lila Studio artifact: npm run post-studio
// For every cl/tea/<id>.json with a "post" block and a rendered cl/out/<id>.mp4, it writes
// cl/app/studio/posts.json (captions, checks, status), copies the video to cl/app/studio/videos/
// and makes a poster frame. Then Claude publishes cl/app/studio/ as the Studio artifact.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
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
  return props.beats.map((b, i) => {
    const f = path.join(CL, 'voices', id, `${String(i + 1).padStart(2, '0')}.mp3`);
    const d = existsSync(f) ? Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).toString().trim()) : (b.sec || 1);
    const row = { at: Math.round(t * 10) / 10, who: b.who, line: String(b.line || '').replace(/\*/g, '') };
    t += Math.max(d + (props.gap ?? 0.05), b.sec || 0);
    return row;
  });
};
for (const f of readdirSync(path.join(CL, 'tea')).filter((n) => n.endsWith('.json'))) {
  const id = f.replace(/\.json$/, '');
  const props = JSON.parse(readFileSync(path.join(CL, 'tea', f), 'utf8'));
  const mp4 = path.join(CL, 'out', `${id}.mp4`);
  if (!props.post || props.post.studio === false || !existsSync(mp4)) continue; // post.studio: false keeps a video out of the Studio
  const pack = buildPost(id);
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
writeFileSync(path.join(OUT, 'posts.json'), JSON.stringify(posts, null, 1));
// Stamp the page with when it was built, shown at the bottom of Studio, so it's easy to tell which version a phone has.
const stamp = new Date().toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });
const page = path.join(OUT, 'index.html');
writeFileSync(page, readFileSync(page, 'utf8').replace(/const BUILT = '[^']*';/, `const BUILT = '${stamp}';`));
console.log(`Studio: ${posts.length} videos in cl/app/studio/ (${posts.map((p) => `${p.id} ${p.status}`).join(', ')})`);
for (const p of posts) for (const m of p.problems) console.log(`! ${p.id}: ${m}`);
