#!/usr/bin/env node
// Export the posting queue: npm run export
// Reads cl/queue.csv (rows with status "ready"), and for each post writes
// cl/export/<order>_<date>_<time>_<post>/ with images sized for each platform,
// a Shorts/Reels video, every caption, and a checklist. Then writes
// cl/export/index.html: one page, in posting order, with copy buttons.
// Claude Code never posts: this only prepares files for Joe.
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveProducts } from './products.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const VIDEO_DIR = path.resolve(here, '..');
const CL = path.resolve(VIDEO_DIR, '..');
const EXPORT = path.join(CL, 'export');
const only = process.argv.slice(2); // optional: post ids to export

const run = (cmd, args, opts = {}) => {
  const r = spawnSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'], ...opts });
  if (r.status !== 0) throw new Error(`${cmd} failed:\n${r.stderr?.toString().slice(-800)}`);
  return r;
};
const ff = (...args) => run('ffmpeg', ['-loglevel', 'error', '-y', ...args]);

// ---------- read the queue ----------
const parseCSV = (txt) => {
  const rows = [];
  let row = [], cell = '', q = false;
  for (let i = 0; i < txt.length; i++) {
    const c = txt[i];
    if (q) {
      if (c === '"' && txt[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && txt[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((x) => x !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((x) => x !== '')) rows.push(row);
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? '').trim()])));
};

// A product post stays "draft" until its product has a price checked in the last 3 days and a photo.
// Then it exports like a ready post, without anyone flipping the status by hand.
const productReady = (id) => {
  const f = path.join(CL, 'slides', `${id}.json`);
  if (!existsSync(f)) return false;
  const post = JSON.parse(readFileSync(f, 'utf8'));
  if (!(post.slides ?? []).some((s) => s.product?.asin)) return false;
  return resolveProducts(post, CL).issues.length === 0;
};
const queuePath = path.join(CL, 'queue.csv');
if (!existsSync(queuePath)) { console.error('No cl/queue.csv'); process.exit(1); }
let queue = parseCSV(readFileSync(queuePath, 'utf8'))
  .filter((r) => r.status === 'ready' || (r.status === 'draft' && productReady(r.post)))
  .filter((r) => !only.length || only.includes(r.post))
  .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) || Number(a.order) - Number(b.order));
if (!queue.length) { console.error('Nothing in cl/queue.csv with status "ready".'); process.exit(1); }

// ---------- helpers ----------
const plain = (t = '') => t.replace(/\*/g, '');
const tags = (list = []) => list.map((t) => '#' + t.replace(/^#/, '')).join(' ');
const pad2 = (n) => String(n).padStart(2, '0');
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const niceDate = (d) => { const x = new Date(d + 'T12:00:00'); return `${DAYS[x.getDay()]} ${x.getDate()} ${x.toLocaleString('en-GB', { month: 'short' })}`; };

// Seconds a slide stays on screen in the video: enough to read it.
const slideSeconds = (s) => {
  const chars = (s.texts ?? []).reduce((n, t) => n + plain(t.text).length, 0) + (s.dev ?? '').length;
  return Math.min(6, Math.max(2.5, 1.6 + chars * 0.05));
};

// Re-render a post's slides if they're missing or older than its JSON.
const ensureSlides = (id, post) => {
  const dir = path.join(CL, 'out', id);
  const first = path.join(dir, '01.png');
  const n = existsSync(dir) ? readdirSync(dir).filter((f) => /^\d+\.png$/.test(f)).length : 0;
  // Re-render only when the slides themselves changed (the captions live in the same JSON and don't count).
  const { props: filled, issues } = resolveProducts(post, CL);
  if (issues.length) throw new Error(`${id} is a draft:\n    ${issues.join('\n    ')}`);
  const hash = createHash('sha1').update(JSON.stringify([filled.slides, post.is_ad])).digest('hex');
  const hashFile = path.join(dir, '.slides-hash');
  // Draft renders (no price or photo yet) are never exported: always re-render those.
  const stale = (existsSync(hashFile) && readFileSync(hashFile, 'utf8') !== hash) || existsSync(path.join(dir, '.draft'));
  if (!existsSync(first) || n !== post.slides.length || stale) {
    console.log(`  rendering slides for ${id}…`);
    run('node', [path.join(here, 'slides.mjs'), id], { cwd: VIDEO_DIR, stdio: 'inherit' });
    if (existsSync(path.join(dir, '.draft'))) throw new Error(`${id} still renders as a draft`);
  }
  writeFileSync(hashFile, hash);
  return dir;
};

// ---------- copy for each platform ----------
const copyFor = (post) => {
  const p = post.post ?? {};
  const ad = post.is_ad;
  const disclose = ad ? 'Ad · AI-generated characters.' : 'AI-generated characters.';
  const fallback = plain(post.caption ?? post.hook ?? '');
  const tk = p.tiktok ?? { caption: fallback, hashtags: [] };
  const ig = p.instagram ?? tk;
  const yt = p.shorts ?? { title: plain(post.hook ?? post.id), description: fallback, hashtags: ['shorts'] };
  const pin = p.pinterest ?? { title: plain(post.hook ?? post.id), description: fallback, link: '' };
  return {
    tiktok: { label: 'TikTok caption', text: `${tk.caption}\n\n${tags(tk.hashtags)}\n${disclose}`.trim() },
    instagram: { label: 'Instagram caption', text: `${ig.caption}\n\n${disclose}\n\n${tags(ig.hashtags)}`.trim() },
    shorts: {
      label: 'YouTube Shorts',
      title: yt.title.slice(0, 100),
      text: `${yt.description}\n\n${disclose}\n\n${tags(yt.hashtags)}`.trim(),
    },
    facebook: { label: 'Facebook post', text: `${(p.facebook ?? ig).caption}\n\n${disclose}\n\n${tags(((p.facebook ?? ig).hashtags || []).slice(0, 3))}`.trim() },
    x: (() => {
      const xs = p.x ?? tk;
      const tail = `\n\n${tags((xs.hashtags || []).slice(0, 2))}\n${disclose}`;
      const room = 280 - tail.length;
      const body = xs.caption.length > room ? xs.caption.slice(0, room - 1).trimEnd() + '…' : xs.caption;
      return { label: 'X post', text: (body + tail).trim() };
    })(),
    pinterest: {
      label: 'Pinterest',
      title: pin.title.slice(0, 100),
      text: `${pin.description} ${disclose}`.trim().slice(0, 800),
      link: pin.link || '',
    },
  };
};

const checklistFor = (platform, post) => {
  const ad = post.is_ad;
  const base = {
    tiktok: [
      'Post as a photo post (Photo mode), slides in order 01 → last',
      'Add a sound in the app',
      "Switch on TikTok's AI-generated content setting",
      ...(ad ? ['Switch on the commercial content disclosure', 'Check each price and link today'] : []),
    ],
    instagram: [
      'Post as a carousel, slides in order 01 → last',
      'Turn on the AI label (Advanced settings) if Instagram offers it',
      ...(ad ? ['Turn on the paid partnership label if it applies', 'Set the comment keyword in the DM tool'] : []),
    ],
    shorts: [
      'Upload shorts.mp4 as a Short; paste the title and description',
      'Answer "Yes" to altered or synthetic content',
      'Add a sound in the app if you like',
      ...(ad ? ['Tick "includes paid promotion"'] : []),
    ],
    facebook: [
      'Post the Instagram (3:4) slides as one multi-photo post, in order, or shorts.mp4 as a Reel',
      'Turn on the AI label if Facebook offers it',
      ...(ad ? ['Turn on the paid partnership label if it applies'] : []),
    ],
    x: [
      'Attach shorts.mp4 (X allows only 4 images, so the story goes as video)',
      'Paste the text; it already fits in 280 characters',
      ...(ad ? ['Keep "Ad" in the text'] : []),
    ],
    pinterest: [
      'Upload pinterest.jpg (or shorts.mp4 as a video Pin)',
      ...(ad ? ['Add the affiliate link and check it works'] : []),
    ],
  };
  return base[platform] ?? [];
};

// ---------- export ----------
mkdirSync(EXPORT, { recursive: true });
const done = [];
for (const row of queue) {
  const id = row.post;
  const jsonPath = path.join(CL, 'slides', `${id}.json`);
  if (!existsSync(jsonPath)) { console.error(`✗ ${id}: no cl/slides/${id}.json`); continue; }
  const post = JSON.parse(readFileSync(jsonPath, 'utf8'));
  const platforms = (row.platforms || 'tiktok|instagram').split('|').map((s) => s.trim()).filter(Boolean);
  console.log(`\n${row.order}. ${id} → ${platforms.join(', ')}`);
  let src;
  try { src = ensureSlides(id, post); } catch (e) { console.error(`  ✗ skipped: ${e.message}`); continue; }
  const n = post.slides.length;

  const folder = `${pad2(row.order)}_${row.date}_${row.time.replace(':', '')}_${id}`;
  const out = path.join(EXPORT, folder);
  rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });

  const files = {};
  // TikTok: 9:16 JPGs at 1080x1920.
  if (platforms.includes('tiktok')) {
    mkdirSync(path.join(out, 'tiktok'));
    for (let i = 1; i <= n; i++) ff('-i', path.join(src, `${pad2(i)}.png`), '-q:v', '2', path.join(out, 'tiktok', `${pad2(i)}.jpg`));
    files.tiktok = Array.from({ length: n }, (_, i) => `tiktok/${pad2(i + 1)}.jpg`);
  }
  // Instagram: carousels are 3:4 (1080x1440). The 9:16 slide sits in the middle on a blurred copy of itself, so no words get cropped.
  if (platforms.includes('instagram') || platforms.includes('facebook')) {
    mkdirSync(path.join(out, 'instagram'));
    const fc = '[0]scale=1080:1440:force_original_aspect_ratio=increase,crop=1080:1440,gblur=sigma=36,eq=brightness=-0.12[bg];[0]scale=-2:1440[fg];[bg][fg]overlay=(W-w)/2:0';
    for (let i = 1; i <= n; i++) ff('-i', path.join(src, `${pad2(i)}.png`), '-filter_complex', fc, '-q:v', '2', path.join(out, 'instagram', `${pad2(i)}.jpg`));
    files.instagram = Array.from({ length: n }, (_, i) => `instagram/${pad2(i + 1)}.jpg`);
    if (platforms.includes('facebook')) files.facebook = files.instagram;
    if (!platforms.includes('instagram')) delete files.instagram;
  }
  // Shorts (also works as a Reel or a TikTok video): every slide, timed to be read.
  if (['shorts', 'reels', 'x'].some((x) => platforms.includes(x))) {
    const list = post.slides.map((s, i) => `file '${path.join(src, `${pad2(i + 1)}.png`)}'\nduration ${slideSeconds(s).toFixed(2)}`).join('\n');
    const listFile = path.join(out, '.slides.txt');
    writeFileSync(listFile, `${list}\nfile '${path.join(src, `${pad2(n)}.png`)}'\n`);
    ff('-f', 'concat', '-safe', '0', '-i', listFile, '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo',
      '-vf', 'scale=1080:1920,fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium',
      '-c:a', 'aac', '-shortest', '-movflags', '+faststart', path.join(out, 'shorts.mp4'));
    rmSync(listFile);
    if (platforms.includes('shorts') || platforms.includes('reels')) files.shorts = ['shorts.mp4'];
    if (platforms.includes('x')) files.x = ['shorts.mp4'];
  }
  // Pinterest: one 2:3 pin (1000x1500) from slide 1.
  if (platforms.includes('pinterest')) {
    const fc = '[0]scale=1000:1500:force_original_aspect_ratio=increase,crop=1000:1500,gblur=sigma=36,eq=brightness=-0.12[bg];[0]scale=-2:1500[fg];[bg][fg]overlay=(W-w)/2:0';
    ff('-i', path.join(src, '01.png'), '-filter_complex', fc, '-q:v', '2', path.join(out, 'pinterest.jpg'));
    files.pinterest = ['pinterest.jpg'];
  }

  const copy = copyFor(post);
  const lines = [`${row.order}. ${post.series ? post.series + ' · ' : ''}${post.episode ?? id}`, `${niceDate(row.date)} at ${row.time}`, row.notes ? `Note: ${row.notes}` : '', ''];
  for (const p of platforms) {
    const c = copy[p === 'reels' ? 'instagram' : p];
    if (!c) continue;
    lines.push(`===== ${c.label.toUpperCase()} =====`);
    if (c.title) lines.push(`Title: ${c.title}`);
    lines.push(c.text);
    if (c.link) lines.push(`Link: ${c.link}`);
    lines.push('', 'Checklist:', ...checklistFor(p, post).map((x) => `[ ] ${x}`), '');
  }
  writeFileSync(path.join(out, 'captions.txt'), lines.filter((l, i) => l !== '' || lines[i - 1] !== '').join('\n'));
  done.push({ row, post, platforms, folder, files, copy, n });
  // Keep the folder's file list so the app can show it.
  writeFileSync(path.join(out, '.files.json'), JSON.stringify(files));
  console.log(`  ✓ cl/export/${folder}/`);
}

// ---------- manifest for the Cara & Lila Studio app ----------
// The app (cl/app/index.html, installed as a desktop app) reads this file.
// It lists every row in the queue that is ready or posted, so posted ones stay visible.
const readJSON = (f, d) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };
const allRows = parseCSV(readFileSync(queuePath, 'utf8')).filter((r) => ['ready', 'posted'].includes(r.status));
const manifest = {
  exported: new Date().toISOString(),
  accounts: readJSON(path.join(CL, 'accounts.json'), {}),
  posts: allRows.map((row) => {
    const jp = path.join(CL, 'slides', `${row.post}.json`);
    if (!existsSync(jp)) return null;
    const post = JSON.parse(readFileSync(jp, 'utf8'));
    const platforms = (row.platforms || 'tiktok|instagram').split('|').map((x) => x.trim()).filter(Boolean);
    const folder = `${pad2(row.order)}_${row.date}_${row.time.replace(':', '')}_${row.post}`;
    const files = readJSON(path.join(EXPORT, folder, '.files.json'), null);
    const copy = copyFor(post);
    return {
      key: `${row.date}_${row.time}_${row.post}`,
      order: Number(row.order), date: row.date, time: row.time, status: row.status, notes: row.notes || '',
      id: row.post, series: post.series || '', episode: post.episode || '', hook: plain(post.hook || ''), is_ad: !!post.is_ad,
      slides: post.slides.length, platforms, folder: files ? folder : null, files: files || {},
      copy: Object.fromEntries(platforms.map((p) => [p, copy[p]]).filter(([, c]) => c)),
      checklists: Object.fromEntries(platforms.map((p) => [p, checklistFor(p, post)])),
    };
  }).filter(Boolean).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time) || a.order - b.order),
};
writeFileSync(path.join(EXPORT, 'manifest.json'), JSON.stringify(manifest, null, 2));

// ---------- the posting sheet ----------
const esc = (s = '') => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const NAMES = { tiktok: 'TikTok', instagram: 'Instagram', shorts: 'YouTube Shorts', facebook: 'Facebook', x: 'X', pinterest: 'Pinterest' };
const card = ({ row, post, platforms, folder, files, copy, n }) => {
  const key = `${row.date}_${row.time}_${post.id}`;
  const thumbs = (files.tiktok ?? files.instagram ?? []).map((f) => `<img loading="lazy" src="${folder}/${f}">`).join('');
  const blocks = platforms.map((p) => {
    const c = copy[p];
    if (!c) return '';
    const media = (files[p] ?? []).length > 1 ? `${files[p].length} images in <code>${folder}/${p}/</code>` : (files[p] ?? []).map((f) => `<a href="${folder}/${f}">${f}</a>`).join(' ');
    const field = (label, text, rows) => `<div class="f"><div class="fl"><span>${label}</span><button onclick="cp(this)">Copy</button></div><textarea rows="${rows}" readonly>${esc(text)}</textarea></div>`;
    return `<section class="pl ${p}">
      <h3><label><input type="checkbox" data-k="${key}_${p}"> ${NAMES[p] ?? p}</label><small>${media}</small></h3>
      ${c.title ? field('Title', c.title, 1) : ''}
      ${field(c.title ? 'Description' : 'Caption', c.text, Math.min(9, c.text.split('\n').length + 1))}
      ${c.link ? field('Link', c.link, 1) : ''}
      <ul>${checklistFor(p, post).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    </section>`;
  }).join('');
  return `<article id="${esc(post.id)}">
    <header><div class="when">${pad2(row.order)} · ${niceDate(row.date)} · ${row.time}</div>
    <h2>${esc(post.series ?? '')}${post.episode ? ' · ' + esc(post.episode) : ''} <span class="id">${esc(post.id)}</span>${post.is_ad ? ' <span class="ad">Ad</span>' : ''}</h2>
    ${row.notes ? `<p class="note">${esc(row.notes)}</p>` : ''}
    <p class="meta">${n} slides · folder <code>${folder}/</code></p></header>
    <div class="strip">${thumbs}</div>
    <div class="pls">${blocks}</div>
  </article>`;
};

const html = `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Posting sheet · Cara &amp; Lila</title>
<style>
:root{--bg:#f6f1ea;--card:#fff;--ink:#1d1408;--mut:#6b6258;--line:#e6ddd1;--gold:#E8A317;--pink:#F2B8C6}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif}
.top{position:sticky;top:0;z-index:2;background:var(--ink);color:#fff;padding:12px 20px;display:flex;gap:16px;align-items:baseline;flex-wrap:wrap}
.top b{color:var(--gold);letter-spacing:.06em}.top span{color:#cfc6ba;font-size:13px}
main{max-width:1100px;margin:0 auto;padding:20px}
article{background:var(--card);border:1px solid var(--line);border-radius:14px;margin:0 0 22px;padding:18px 18px 8px}
article.done{opacity:.55}
.when{font-weight:700;color:var(--mut);font-size:13px;text-transform:uppercase;letter-spacing:.05em}
h2{margin:4px 0 6px;font-size:20px}.id{font:12px ui-monospace,monospace;color:var(--mut);font-weight:400}
.ad{background:#c0392b;color:#fff;font-size:12px;padding:2px 8px;border-radius:10px;vertical-align:middle}
.note{background:#fff7e0;border-left:3px solid var(--gold);padding:6px 10px;margin:6px 0}.meta{color:var(--mut);font-size:13px;margin:4px 0 10px}
.strip{display:flex;gap:6px;overflow-x:auto;padding-bottom:8px}.strip img{height:190px;border-radius:6px;flex:none}
.pls{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin:10px 0}
.pl{border:1px solid var(--line);border-radius:10px;padding:10px 12px}
.pl h3{margin:0 0 8px;font-size:15px;display:flex;justify-content:space-between;gap:8px;align-items:baseline}.pl h3 small{font-weight:400;color:var(--mut);font-size:12px}
.f{margin-bottom:8px}.fl{display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--mut);margin-bottom:3px}
textarea{width:100%;font-family:inherit;font-size:13px;line-height:1.4;border:1px solid var(--line);border-radius:8px;padding:7px;resize:vertical;background:#fcfaf7;color:var(--ink)}
button{border:0;background:var(--ink);color:#fff;border-radius:7px;padding:4px 10px;font-size:12px;cursor:pointer}button.ok{background:#2e8b57}
ul{margin:4px 0 2px 18px;padding:0;color:var(--mut);font-size:13px}code{font-size:12px}
</style></head><body>
<div class="top"><b>CARA &amp; LILA · POSTING SHEET</b><span>${done.length} posts, in posting order · exported ${new Date().toLocaleString('en-GB')}</span><span>Tick a platform when it's posted (saved in this browser). Claude never posts.</span></div>
<main>${done.map(card).join('\n')}</main>
<script>
function cp(b){const t=b.closest('.f').querySelector('textarea');const ok=()=>{b.textContent='Copied';b.classList.add('ok');setTimeout(()=>{b.textContent='Copy';b.classList.remove('ok')},1400)};const old=()=>{t.focus();t.select();try{document.execCommand('copy');ok()}catch(e){b.textContent='Select + copy'}};if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(t.value).then(ok,old)}else old()}
const boxes=[...document.querySelectorAll('input[data-k]')];
const sync=()=>document.querySelectorAll('article').forEach(a=>{const b=[...a.querySelectorAll('input[data-k]')];a.classList.toggle('done',b.length&&b.every(x=>x.checked))});
boxes.forEach(b=>{b.checked=localStorage.getItem(b.dataset.k)==='1';b.onchange=()=>{localStorage.setItem(b.dataset.k,b.checked?'1':'0');sync()}});sync();
</script></body></html>`;
writeFileSync(path.join(EXPORT, 'index.html'), html);
console.log(`\nPosting sheet: cl/export/index.html (${done.length} posts)`);
console.log('After posting, set each row\'s status in cl/queue.csv to "posted" so it drops off the next export.');
