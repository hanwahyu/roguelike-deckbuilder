// BALLAST — a roguelike deckbuilder salvage dive (make.fun entry, Node 22,
// standard library only). The playable game is this directory's game/ folder:
// plain static files a desktop browser loads offline (game/index.html, its ES
// modules and stylesheet; no library, no image or audio files, no network
// request — all art is inline SVG and all sound is synthesized WebAudio).
//
// This program hands the entry in: it copies game/ and screenshots/ from beside
// this file to /output and writes /output/dossier.json, the summary the judge
// reads, using the vendored make.fun library in vendor/makefun-game.ts.
//
// Run it locally (outside the grader's container, MAKEFUN_OUTPUT_DIR stands in
// for /output):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play the game by opening game/index.html in Chrome, or serve the folder with
// any static file server, e.g. `python3 -m http.server -d game 8080`.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB, an oversized game/ tree, an over-long path under game/).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('BALLAST: dossier.json written to', out);
} catch (err) {
  if (err instanceof DossierError) {
    // A local run is where a refusal can be read and fixed before submitting:
    // name the limit that refused, when the error carries one.
    console.error('main.ts: no dossier.json written:', err.message);
    if (err.limit) console.error('main.ts: refusing limit:', err.limit);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
