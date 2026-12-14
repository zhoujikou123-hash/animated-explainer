// Shared runtime resolution: playwright, headless chromium, ffmpeg, project paths.
import { createRequire } from 'module'; import path from 'path'; import fs from 'fs'; import os from 'os';
import { execSync } from 'child_process'; import { fileURLToPath, pathToFileURL } from 'url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'); // project root
export const RUNTIME = process.env.AE_RUNTIME || path.join(os.homedir(), '.cache', 'animated-explainer');

export function loadProject() {
  const f = path.join(ROOT, 'project.json');
  return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
}

export function playwright() {
  const req = createRequire(path.join(RUNTIME, 'package.json'));
  try { return req('playwright'); } catch (e) {
    throw new Error(`playwright 不在 ${RUNTIME}。先运行 skill 里的 scripts/setup.sh`);
  }
}

// Find a usable headless chromium: env > playwright default > newest in ms-playwright cache.
export function chromiumPath(pw) {
  if (process.env.AE_CHROMIUM) return process.env.AE_CHROMIUM;
  try { const p = pw.chromium.executablePath(); if (p && fs.existsSync(p)) return undefined; } catch (e) {}
  const cache = path.join(os.homedir(), 'Library/Caches/ms-playwright');
  const alt = path.join(os.homedir(), '.cache/ms-playwright');
  for (const dir of [cache, alt]) {
    if (!fs.existsSync(dir)) continue;
    const cands = fs.readdirSync(dir).filter(d => /^chromium(_headless_shell)?-\d+$/.test(d))
      .sort((a, b) => +b.split('-').pop() - +a.split('-').pop() || (b.includes('headless') ? 1 : -1));
    for (const d of cands) {
      const full = path.join(dir, d);
      const hits = execSync(`find "${full}" -maxdepth 4 \\( -name chrome-headless-shell -o -name "Chromium" -o -name chrome \\) -type f 2>/dev/null || true`).toString().trim().split('\n').filter(Boolean);
      if (hits.length) return hits[0];
    }
  }
  throw new Error('找不到无头 Chromium。运行 scripts/setup.sh，或设 AE_CHROMIUM=<路径>');
}

export async function launch() {
  const pw = playwright();
  const executablePath = chromiumPath(pw);
  return pw.chromium.launch({ executablePath, args: ['--autoplay-policy=no-user-gesture-required'] });
}

export function ffmpegPath() {
  if (process.env.AE_FFMPEG) return process.env.AE_FFMPEG;
  try { return execSync('command -v ffmpeg').toString().trim(); } catch (e) {}
  try { return execSync(`python3 -c "import imageio_ffmpeg as i;print(i.get_ffmpeg_exe())"`).toString().trim(); } catch (e) {}
  throw new Error('找不到 ffmpeg。运行 scripts/setup.sh（会装 imageio-ffmpeg），或设 AE_FFMPEG');
}

export const devUrl = (q) => pathToFileURL(path.join(ROOT, 'dev.html')).href + (q ? '?' + q : '');
