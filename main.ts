// Paper Atlas Twins — a spot-the-difference game of four hand-painted picture
// pairs (sunflower farm, coral reef, cable-car station, oasis caravan), nine
// differences per scene, played offline from game/ in a desktop browser.
//
// This program is the hand-in step: it copies game/ and screenshots/ beside
// this file into the output directory and writes dossier.json there with the
// vendored make.fun library, so the judge receives the game, its screenshots
// and a readable outline of the source.
//
// Play locally:  node serve.ts        then open http://localhost:8080
// Hand in locally (MAKEFUN_OUTPUT_DIR stands in for /output outside the grader):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: dossier text budget, at most 4 screenshots of at most
// 256 KiB each, and generous ceilings on the game tree that this entry is
// nowhere near (two small scripts and one page).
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

const scenes = ['Sunflower Farm', 'Coral Reef Post', 'Cable-Car Station', 'Oasis Caravan'];
const differencesPerScene = 9;

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(
    `Paper Atlas Twins: ${scenes.length} scenes (${scenes.join(', ')}), ` +
    `${differencesPerScene} differences each; game/, screenshots/ and ` +
    `dossier.json (${dossier.length} bytes) written to ${out}`,
  );
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Paper Atlas Twins: dossier refused — ${err.message}`);
    console.error('Check screenshots/ holds 3-4 JPEG/PNG files under 256 KiB and game/index.html exists.');
    process.exitCode = 1;
  } else {
    throw err;
  }
}
