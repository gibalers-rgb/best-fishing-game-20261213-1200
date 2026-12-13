// Dawnwater Angler — hand-in program (Node 22, no dependencies).
//
// Copies game/ and screenshots/ from this repository into the output
// directory (/output in the grader, MAKEFUN_OUTPUT_DIR locally) and
// writes dossier.json with the kit's vendored buildDossier. The copy is
// sorted and timestamp-free, so two runs produce byte-identical output.
//
// Local run:  MAKEFUN_OUTPUT_DIR=/tmp/fishing-out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Caps from the kit rules: dossier text 160 KiB, at most 4 screenshots of
// 256 KiB each, game/ at most 993 entries / 48 MiB, paths at most 1000 bytes.
const caps: DossierCaps = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copyTreeSorted(src: string, dst: string): void {
  mkdirSync(dst, { recursive: true });
  for (const name of readdirSync(src).sort()) {
    const from = join(src, name);
    const to = join(dst, name);
    if (statSync(from).isDirectory()) copyTreeSorted(from, to);
    else cpSync(from, to);
  }
}

function main(): void {
  const problems: string[] = [];
  const gameDir = join(repo, 'game');
  const shotsDir = join(repo, 'screenshots');
  if (!existsSync(join(gameDir, 'index.html'))) problems.push('game/index.html is missing');
  const shots = existsSync(shotsDir)
    ? readdirSync(shotsDir).filter((n) => !n.startsWith('.')).sort()
    : [];
  if (shots.length < 3 || shots.length > 4) {
    problems.push(`screenshots/ holds ${shots.length} images, expected 3 or 4`);
  }
  for (const shot of shots) {
    const size = statSync(join(shotsDir, shot)).size;
    if (size > 256 * 1024) problems.push(`${shot} is ${size} bytes, over the 256 KiB screenshot cap`);
  }
  if (problems.length) {
    for (const p of problems) console.error(`main.ts: ${p}`);
    process.exitCode = 1;
    return;
  }

  mkdirSync(out, { recursive: true });
  copyTreeSorted(gameDir, join(out, 'game'));
  copyTreeSorted(shotsDir, join(out, 'screenshots'));

  try {
    const dossier = buildDossier(out, caps);
    if (dossier.length > 1.5 * 1024 * 1024) {
      console.error(`main.ts: dossier.json is ${dossier.length} bytes, over the 1.5 MiB cap`);
      process.exitCode = 1;
      return;
    }
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(
      `main.ts: handed in game/ + ${shots.length} screenshot(s) + dossier.json ` +
      `(${dossier.length} bytes) to ${out}`,
    );
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`main.ts: no dossier.json written: ${err.message}`);
      process.exitCode = 1;
    } else {
      throw err;
    }
  }
}

main();
