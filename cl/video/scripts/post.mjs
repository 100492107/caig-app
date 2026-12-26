// Caption pack for one video: npm run post -- <id>
// Reads the "post" block in cl/tea/<id>.json and writes cl/out/<id>.post.md and .post.json,
// one caption per platform, each with the AI label, "Not financial advice" and the music credits.
// tea.mjs runs this at the end of every render too.
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const CL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const LABEL = 'AI-generated characters. Not financial advice.';

export function buildPost(id, dir = 'tea') {
  const props = JSON.parse(readFileSync(path.join(CL, dir, `${id}.json`), 'utf8'));
  const p = props.post;
  if (!p) return { ok: false, problems: [`No "post" block in cl/${dir}/${id}.json, so no captions were written.`] };
  const tags = (p.hashtags ?? []).map((t) => '#' + t.replace(/^#/, ''));
  const ad = props.is_ad ? 'Ad. ' : '';
  const credits = props.credits ? `\n\n${props.credits}` : '';
  const body = `${ad}${p.caption}\n\n${p.question}\n\n${LABEL}`;
  const post = {
    id,
    video: `cl/out/${id}.mp4`,
    tiktok: { caption: `${body}\n\n${tags.join(' ')}${credits}`, settings: 'AI-generated content: ON' + (props.is_ad ? '. Content disclosure: ON' : '') },
    instagram: { caption: `${body}${credits}\n\n${tags.join(' ')}`, settings: 'Reel, share to feed. AI info label: ON' },
    youtube: { title: p.youtube_title, description: `${body}${credits}\n\n${tags.slice(0, 3).join(' ')}`, settings: 'Short. Altered or synthetic content: YES. Made for kids: NO. Category: Education' },
    facebook: { caption: `${body}${credits}`, settings: 'Reel. AI label: ON' },
    pinterest: { title: p.pinterest_title, description: `${ad}${p.pinterest_desc} ${LABEL}`, settings: 'Idea or video pin; link to caraandlila.com' },
    x: { caption: `${ad}${p.x}\n\n${LABEL}`, reply: props.credits ? `Credits: ${props.credits}` : '', settings: 'Post the credits as the first reply' },
  };
  const limits = [['tiktok', post.tiktok.caption, 4000], ['instagram', post.instagram.caption, 2200], ['youtube title', post.youtube.title, 100], ['youtube description', post.youtube.description, 5000], ['pinterest title', post.pinterest.title, 100], ['pinterest description', post.pinterest.description, 500], ['x', post.x.caption, 280]];
  const problems = limits.filter(([, t, max]) => [...t].length > max).map(([n, t, max]) => `${n} is ${[...t].length} characters (limit ${max})`);
  if (tags.length > 5) problems.push(`${tags.length} hashtags: keep it to 5 or fewer`);
  for (const [n, t] of [['tiktok', post.tiktok.caption], ['instagram', post.instagram.caption], ['youtube', post.youtube.description], ['facebook', post.facebook.caption], ['pinterest', post.pinterest.description], ['x', post.x.caption]])
    if (!t.includes(LABEL)) problems.push(`${n} caption is missing the AI and advice label`);
  if (props.credits && !post.tiktok.caption.includes(props.credits)) problems.push('credits missing');

  mkdirSync(path.join(CL, 'out'), { recursive: true });
  writeFileSync(path.join(CL, 'out', `${id}.post.json`), JSON.stringify(post, null, 2));
  const md = [`# Caption pack: ${p.title}`, '', `Video: \`${post.video}\`. Fact log: \`cl/facts/${id}.md\` (recheck on posting day).`, '',
    ...['tiktok', 'instagram', 'facebook'].flatMap((k) => [`## ${k[0].toUpperCase() + k.slice(1)}`, `_${post[k].settings}_`, '', '```', post[k].caption, '```', '']),
    '## YouTube Shorts', `_${post.youtube.settings}_`, '', `**Title:** ${post.youtube.title}`, '', '```', post.youtube.description, '```', '',
    '## Pinterest', `_${post.pinterest.settings}_`, '', `**Title:** ${post.pinterest.title}`, '', '```', post.pinterest.description, '```', '',
    '## X', `_${post.x.settings}_`, '', '```', post.x.caption, '```', '', post.x.reply ? `Reply:\n\n\`\`\`\n${post.x.reply}\n\`\`\`` : '', ''];
  writeFileSync(path.join(CL, 'out', `${id}.post.md`), md.join('\n'));
  return { ok: !problems.length, problems, file: `cl/out/${id}.post.md` };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const id = process.argv[2];
  if (!id || !existsSync(path.join(CL, 'tea', `${id}.json`))) { console.error('Usage: npm run post -- <id>'); process.exit(1); }
  const r = buildPost(id);
  if (r.file) console.log(`Captions: ${r.file}`);
  for (const m of r.problems) console.log('! ' + m);
  process.exit(r.ok ? 0 : 1);
}
