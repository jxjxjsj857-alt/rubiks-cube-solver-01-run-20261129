// A Rubik's Cube solver for make.fun's "Build the best Rubik's Cube solver, 29 November 2026" bounty.
// Herbert Kociemba's two-phase algorithm (cube.mjs / twophase.mjs: make.fun's own two-phase 1.0.0, MIT,
// derived from cubejs 1.3.2, see NOTICE), run harder than the house baseline and from three whole-cube
// orientations. The baseline takes its first solution of at most 22 moves; this entry keeps searching
// for shorter ones within a fixed node budget and tries the cube with each pair of opposite faces as
// the U/D axis (rotations.mjs), keeping the shortest solution it finds. Deterministic: the search
// counts nodes, never the clock, so two runs answer byte for byte alike. Local run on the practice set:
//   mkdir -p out && MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';
import { ROTATIONS } from './rotations.mjs';

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Search nodes per orientation: 12M is about 0.6 s a cube on one CPU here, so the whole set of ten
// stays far inside the 60 s wall even on a slower machine. Solutions of 18 moves or fewer need no
// further orientation: at par 14-16 that is already 755 points or more of 1,000.
const NODES_PER_ORIENTATION = 12000000;
const STOP_AT = 18;

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  let best = null;
  for (let r = 0; r < ROTATIONS.length; r++) {
    const rot = ROTATIONS[r];
    if (r > 0 && best !== null && best.length <= STOP_AT) break;
    const cube = Cube.fromFacelets(rot.rotate(facelets));
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
    const { moves } = solve(cube, { maxLength: 22, nodes: NODES_PER_ORIENTATION });
    if (moves === null) continue;
    const names = moves.map(moveName).map(rot.unmap);
    if (best === null || names.length < best.length) best = names;
  }
  if (best === null) {
    // A first solution always exists well inside the budget; this is only a guard so that every
    // instance is answered in the stated format even on a much slower machine.
    const cube = Cube.fromFacelets(facelets);
    if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
    const { moves } = solve(cube, { maxLength: 22, first: true });
    best = (moves ?? []).map(moveName);
  }
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), best.join(' ') + '\n');
}
