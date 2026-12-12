// Glasshouse of Thorns — make.fun entrypoint (Node 22, standard library only).
// Copies game/ and screenshots/ beside this file into the output directory
// (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and writes dossier.json
// with the vendored make.fun library under the scorer's caps. On refusal it
// prints every cap/rule the entry breaks, not just the first, and exits 1.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`dossier.json written (${Buffer.byteLength(dossier)} bytes)`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(refusalReport(out, err));
  process.exitCode = 1;
}

// Walk the copied tree and list every refusal buildDossier would make:
// file/byte/path caps, missing index.html, screenshot count/size/format.
function refusalReport(dir: string, err: Error): string {
  const found: string[] = [];
  const gameDir = join(dir, 'game');
  let entries = 0;
  let totalBytes = 0;
  let hasIndex = false;
  const stack = [''];
  while (stack.length > 0) {
    const rel = stack.pop() as string;
    let listing;
    try {
      listing = readdirSync(rel === '' ? gameDir : join(gameDir, rel), { withFileTypes: true });
    } catch {
      found.push(`dossier: game/${rel} cannot be read`);
      continue;
    }
    for (const e of listing) {
      const path = rel === '' ? e.name : `${rel}/${e.name}`;
      entries++;
      if (Buffer.byteLength(path) > caps.game_path_max_bytes) {
        found.push(`dossier cap: game/${path} path over ${caps.game_path_max_bytes} bytes`);
      }
      const st = lstatSync(join(gameDir, path));
      if (st.isDirectory()) stack.push(path);
      else if (st.isFile()) {
        totalBytes += st.size;
        if (path === 'index.html') hasIndex = true;
      } else {
        found.push(`dossier: game/${path} is a link or special file`);
      }
    }
  }
  if (!hasIndex) found.push('dossier: game/index.html is missing');
  if (entries > caps.game_max_files) {
    found.push(`dossier cap: game/ has ${entries} entries (max ${caps.game_max_files})`);
  }
  if (totalBytes > caps.game_max_bytes) {
    found.push(`dossier cap: game/ files total ${totalBytes} bytes (max ${caps.game_max_bytes})`);
  }
  const shotsDir = join(dir, 'screenshots');
  let shots: string[] = [];
  try {
    shots = readdirSync(shotsDir).filter((name) => !name.startsWith('.')).sort();
  } catch {
    found.push('dossier: screenshots/ is missing');
  }
  if (shots.length === 0) found.push('dossier: screenshots/ holds no image');
  if (shots.length > caps.screenshots.max) {
    found.push(`dossier cap: screenshots/ has ${shots.length} files (max ${caps.screenshots.max})`);
  }
  for (const name of shots) {
    const bytes = lstatSync(join(shotsDir, name)).size;
    if (bytes > caps.screenshots.max_bytes) {
      found.push(`dossier cap: screenshots/${name} is ${bytes} bytes (max ${caps.screenshots.max_bytes})`);
    }
    if (!/\.(png|jpe?g)$/i.test(name)) {
      found.push(`dossier: screenshots/${name} is not a PNG or JPEG name`);
    }
  }
  const lines = found.length > 0 ? found : [`dossier: ${err.message}`];
  return [
    `main.ts: no dossier.json written (${lines.length} reason${lines.length === 1 ? '' : 's'}):`,
    ...lines.map((line) => `  ${line}`),
    `(buildDossier stopped at the first it met: ${err.message})`,
  ].join('\n');
}
