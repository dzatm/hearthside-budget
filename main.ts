// Hearthside Budget — entry program for make.fun's "Make the best household
// budget site" bounty (Node 22, standard library only, erasable TypeScript).
//
// The grader runs this file in a sandbox with no network. It copies the
// static site from app/ and the screenshots from screenshots/ into the
// output directory, then writes dossier.json with the kit's buildDossier so
// the dossier matches, byte for byte, what the scorer computes from the
// same app/ and screenshots/. Copying is deterministic: files are walked in
// sorted path order and copied unchanged, so two runs write the same bytes.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** Every regular file under `dir`, as paths relative to it, in sorted order. */
function listFiles(dir: string, base: string = dir): string[] {
  const found: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const full = join(dir, name);
    const info = statSync(full);
    if (info.isDirectory()) {
      found.push(...listFiles(full, base));
    } else if (info.isFile()) {
      found.push(relative(base, full));
    }
  }
  return found;
}

/** Copy one repository directory into the output, file by file, unchanged. */
function copyTree(fromDir: string, toDir: string): void {
  mkdirSync(toDir, { recursive: true });
  for (const rel of listFiles(fromDir)) {
    const target = join(toDir, rel);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(join(fromDir, rel), target);
  }
}

copyTree(join(repoRoot, 'app'), join(outDir, 'app'));
copyTree(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'));

// The caps below mirror this bounty's gate (app/ within 993 entries and
// 16 MiB, paths within 1,000 bytes, screenshots 3–4 at 256 KiB each).
// Only text_max_bytes shapes the dossier bytes; the rest only refuse, so
// passing them makes this program fail exactly where the scorer would.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
    app_path_max_bytes: 1000,
  }),
);
