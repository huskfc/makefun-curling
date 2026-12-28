// Button & Broom entry point.
//
// The game itself is a single self contained page in game/index.html: a full
// curling match against the computer, with sweeping, takeouts, guards and a
// running scoreboard. This program is only the courier. It copies the game
// and its screenshots into the output directory and asks the vendored
// make.fun library to summarise them into dossier.json for the judges.
//
// Run it the same way the grader does, with a local output folder:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it by serving game/ with any static file server, or just open
// game/index.html in a desktop browser. No network, no build step.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const entryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this competition grades under. The dossier builder refuses an
// entry that breaks any of them, so they are stated once, here, in full.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(folder: string): void {
  const from = join(entryDir, folder);
  if (!existsSync(from)) return;
  cpSync(from, join(outputDir, folder), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput('game');
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
copyIntoOutput('screenshots');

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Button & Broom: dossier written to ${join(outputDir, 'dossier.json')}`);
} catch (err) {
  const reason = err instanceof Error ? err.message : String(err);
  console.error(`Button & Broom: could not build the dossier: ${reason}`);
  process.exitCode = 1;
}
