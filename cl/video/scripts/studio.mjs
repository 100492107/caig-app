// Builds the files for the Cara & Lila Studio artifact: npm run post-studio
// For every cl/tea/<id>.json with a "post" block and a rendered cl/out/<id>.mp4, it writes
// cl/app/studio/posts.json (captions, checks, status), copies the video to cl/app/studio/videos/
// and makes a poster frame. Then Claude publishes cl/app/studio/ as the Studio artifact.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, copyFileSync, statSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPost } from './post.mjs';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = path.join(CL, 'app', 'studio');
mkdirSync(path.join(OUT, 'videos'), { recursive: true });

const posts = [];
for (const f of readdirSync(path.join(CL, 'tea')).filter((n) => n.endsWith('.json'))) {
  const id = f.replace(/\.json$/, '');
  const props = JSON.parse(readFileSync(path.join(CL, 'tea', f), 'utf8'));
  const mp4 = path.join(CL, 'out', `${id}.mp4`);
  if (!props.post || !existsSync(mp4)) continue;
  const pack = buildPost(id);
  const post = JSON.parse(readFileSync(path.join(CL, 'out', `${id}.post.json`), 'utf8'));
  const secs = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mp4]).toString().trim());
  copyFileSync(mp4, path.join(OUT, 'videos', `${id}.mp4`));
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', '1.2', '-i', mp4, '-frames:v', '1', '-vf', 'scale=720:-2', '-q:v', '5', path.join(OUT, 'videos', `${id}.jpg`)]);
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
    video: `videos/${id}.mp4`,
    preview: `videos/${id}.preview.mp4`,
    mb: Math.round(statSync(mp4).size / 1e6),
    poster: `videos/${id}.jpg`,
    checks: props.post.checks ?? [],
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
console.log(`Studio: ${posts.length} videos in cl/app/studio/ (${posts.map((p) => `${p.id} ${p.status}`).join(', ')})`);
for (const p of posts) for (const m of p.problems) console.log(`! ${p.id}: ${m}`);
