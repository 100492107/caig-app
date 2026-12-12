// One Remotion bundle per run, deleted when the script ends.
// Remotion copies the whole public dir (cl/, about 2 GB with node_modules) into a temp folder
// for every bundle and never removes it; 84 leftovers filled the disk on 11 Dec 2026.
import { bundle } from '@remotion/bundler';
import { rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const VIDEO_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CL = path.resolve(VIDEO_DIR, '..');

export async function bundleCL() {
  const serveUrl = await bundle({ entryPoint: path.join(VIDEO_DIR, 'src/index.ts'), publicDir: CL });
  const clean = () => { try { rmSync(serveUrl, { recursive: true, force: true }); } catch {} };
  process.on('exit', clean);
  for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => { clean(); process.exit(1); });
  return serveUrl;
}
