// Whole-cube rotations. A rotation relabels the cube: the string of the rotated cube is the facelet
// permutation of the spatial rotation PLUS relabelling every colour by the same rotation (a rotation
// moves the centres, so the string's faces are re-indexed and the letters renamed). The rotated
// string is a valid cube string (centres U,R,F,D,L,B) and solving it, then mapping each move face
// back through rot^-1, solves the original cube.
const FACES = 'URFDLB';
function faceletPN(face, row, col) {
  switch (face) {
    case 'U': return [[col - 1, 1, row - 1], [0, 1, 0]];
    case 'D': return [[col - 1, -1, 1 - row], [0, -1, 0]];
    case 'F': return [[col - 1, 1 - row, 1], [0, 0, 1]];
    case 'B': return [[1 - col, 1 - row, -1], [0, 0, -1]];
    case 'R': return [[1, 1 - row, 1 - col], [1, 0, 0]];
    case 'L': return [[-1, 1 - row, col - 1], [-1, 0, 0]];
  }
}
const key = (p, n) => p.join(',') + '|' + n.join(',');
const LOOKUP = new Map();
for (let f = 0; f < 6; f++) for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
  const [p, n] = faceletPN(FACES[f], row, col);
  LOOKUP.set(key(p, n), f * 9 + row * 3 + col);
}
function permFor(rot) {
  const perm = new Array(54);
  for (let f = 0; f < 6; f++) for (let row = 0; row < 3; row++) for (let col = 0; col < 3; col++) {
    const [p, n] = faceletPN(FACES[f], row, col);
    perm[f * 9 + row * 3 + col] = LOOKUP.get(key(rot(p), rot(n)));
  }
  return perm;
}
const RX = (v) => [v[0], -v[2], v[1]];
const RZ = (v) => [-v[1], v[0], v[2]];
// rot on face letters: RX maps U->F, F->D, D->B, B->U; RZ maps U->L, R->U, D->R, L->D.
const COLOR_X = { U: 'F', R: 'R', F: 'D', D: 'B', L: 'L', B: 'U' };
const COLOR_Z = { U: 'L', R: 'U', F: 'F', D: 'R', L: 'D', B: 'B' };
// rot^-1 on face letters (maps a move face in the rotated frame back to the original frame).
const MAP_X = { U: 'B', R: 'R', F: 'U', D: 'F', L: 'L', B: 'D' };
const MAP_Z = { U: 'R', R: 'D', F: 'F', D: 'L', L: 'U', B: 'B' };
function makeRotate(perm, colorMap) {
  return (s) => {
    const out = new Array(54);
    for (let i = 0; i < 54; i++) out[perm[i]] = colorMap[s[i]];
    return out.join('');
  };
}
export const ROTATIONS = [
  { name: 'id', rotate: (s) => s, unmap: (m) => m },
  { name: 'x', rotate: makeRotate(permFor(RX), COLOR_X), unmap: (m) => MAP_X[m[0]] + m.slice(1) },
  { name: 'z', rotate: makeRotate(permFor(RZ), COLOR_Z), unmap: (m) => MAP_Z[m[0]] + m.slice(1) },
];
