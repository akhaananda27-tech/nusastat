// NusaStat entry program (Node 22+, standard library only).
//
// The site lives in app/ as plain static files — index.html plus its
// modules, stylesheet and data — and its screenshots live in screenshots/.
// This program hands both in: it copies them into the output directory
// and writes dossier.json there, the summary the judge reads (the
// screenshots, the first load's files and bytes, and the site's source),
// built with the vendored make.fun library.
//
// The library must stay exactly as the kit shipped it: the scorer rebuilds
// the dossier with its own copy and requires the two to match byte for byte.
//
// Run it locally with MAKEFUN_OUTPUT_DIR set:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader, MAKEFUN_OUTPUT_DIR is unset and /output is used.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(name) {
  const from = join(repoRoot, name);
  const to = join(outputDir, name);
  if (!existsSync(from)) return;
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
if (!existsSync(join(repoRoot, 'app', 'index.html'))) {
  throw new Error('app/index.html is missing: the site cannot be handed in without it');
}
copyTree('app');
copyTree('screenshots');

// The scorer's own caps, as the kit documents them: at most 4 screenshots
// and 256 KiB each, at most 993 app files / 16 MiB of app files, and the
// dossier text capped at 160 KiB. buildDossier refuses anything past them,
// so a failed write here means the entry would fail the gate too.
writeFileSync(
  join(outputDir, 'dossier.json'),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log(`NusaStat entry written to ${outputDir}`);
