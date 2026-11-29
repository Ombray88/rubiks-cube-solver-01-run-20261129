// Coordinate calculations and coordinate move tables for Kociemba's two-phase algorithm

import type { CubieCube } from "./cube.ts";
import { basicMoves, createSolvedCube, multiplyCubes } from "./cube.ts";

// Combinations (n choose k)
export function nCr(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  if (r > n / r) r = n - r;
  let ans = 1;
  for (let i = 1; i <= r; i++) {
    ans = (ans * (n - i + 1)) / i;
  }
  return ans;
}

// Factorial
export function factorial(n: number): number {
  let f = 1;
  for (let i = 2; i <= n; i++) f *= i;
  return f;
}

// 1. Edge Flip (0 - 2047): 11 edges orientation (last is determined by sum mod 2 = 0)
export function getEdgeFlip(c: CubieCube): number {
  let val = 0;
  for (let i = 0; i < 11; i++) {
    val = (val << 1) | c.eo[i];
  }
  return val;
}

export function setEdgeFlip(c: CubieCube, idx: number): void {
  let sum = 0;
  for (let i = 10; i >= 0; i--) {
    c.eo[i] = idx & 1;
    sum ^= c.eo[i];
    idx >>= 1;
  }
  c.eo[11] = sum;
}

// 2. Corner Twist (0 - 2186): 7 corners orientation (last is determined by sum mod 3 = 0)
export function getCornerTwist(c: CubieCube): number {
  let val = 0;
  for (let i = 0; i < 7; i++) {
    val = val * 3 + c.co[i];
  }
  return val;
}

export function setCornerTwist(c: CubieCube, idx: number): void {
  let sum = 0;
  for (let i = 6; i >= 0; i--) {
    c.co[i] = idx % 3;
    sum = (sum + c.co[i]) % 3;
    idx = Math.floor(idx / 3);
  }
  c.co[7] = (3 - sum) % 3;
}

// 3. Middle Slice (0 - 494): position of edges 8, 9, 10, 11 (FR, FL, BL, BR) among 12 edges
export function getMidSlice(c: CubieCube): number {
  let val = 0;
  let r = 4;
  for (let i = 11; i >= 0; i--) {
    if (c.ep[i] >= 8 && c.ep[i] <= 11) {
      val += nCr(i, r);
      r--;
    }
  }
  return 494 - val;
}

// 4. Corner Permutation (0 - 40319): 8!
export function getCornerPerm(c: CubieCube): number {
  let val = 0;
  const used = [false, false, false, false, false, false, false, false];
  for (let i = 0; i < 8; i++) {
    const v = c.cp[i];
    let rank = 0;
    for (let j = 0; j < v; j++) {
      if (!used[j]) rank++;
    }
    used[v] = true;
    val += rank * factorial(7 - i);
  }
  return val;
}

// 5. U/D Edge Permutation (0 - 40319): permutation of edges 0..7 (UR, UF, UL, UB, DR, DF, DL, DB)
export function getUDEdgePerm(c: CubieCube): number {
  let val = 0;
  const used = [false, false, false, false, false, false, false, false];
  for (let i = 0; i < 8; i++) {
    const v = c.ep[i];
    let rank = 0;
    for (let j = 0; j < v; j++) {
      if (!used[j]) rank++;
    }
    used[v] = true;
    val += rank * factorial(7 - i);
  }
  return val;
}

// 6. Slice Permutation (0 - 23): permutation of edges 8..11 (FR, FL, BL, BR)
export function getSlicePerm(c: CubieCube): number {
  let val = 0;
  const used = [false, false, false, false];
  for (let i = 8; i < 12; i++) {
    const v = c.ep[i] - 8;
    let rank = 0;
    for (let j = 0; j < v; j++) {
      if (!used[j]) rank++;
    }
    used[v] = true;
    val += rank * factorial(3 - (i - 8));
  }
  return val;
}

// Precomputed coordinate transition tables
// To make move application extremely fast during search, we can precompute transition tables or apply moves on cubie cubes.
// Wait, cubie cube move application is already very fast in JS/TS (a few array assignments).
// Let's implement move functions for coordinates or use cubie multiplication with precomputed basic move CubieCubes.
// Since basicMoves has 18 move CubieCubes, multiplying any CubieCube by basicMoves[m] takes < 1 microsecond.
// But we can also precompute coordinate transition tables for Phase 1 (EdgeFlip 2048 x 18, CornerTwist 2187 x 18, MidSlice 495 x 18) or compute on the fly.
// Actually, computing on the fly or precomputing small tables is extremely fast and saves memory.
// Let's precompute Phase 1 move tables for EdgeFlip, CornerTwist, and MidSlice at startup!
// Size of EdgeFlip move table: 2048 * 18 * 2 bytes (or Int16Array) = 73.7 KB.
// Size of CornerTwist move table: 2187 * 18 * 2 bytes = 78.7 KB.
// Size of MidSlice move table: 495 * 18 * 2 bytes = 17.8 KB.
// Total move table memory is negligible (< 200 KB) and makes search blindingly fast!

export const flipMoveTable = new Int16Array(2048 * 18);
export const twistMoveTable = new Int16Array(2187 * 18);
export const sliceMoveTable = new Int16Array(495 * 18);

let tablesInitialized = false;

export function initCoordinateTables() {
  if (tablesInitialized) return;

  // Temp cube for transition computation
  const c = createSolvedCube();

  // 1. Edge Flip table
  for (let i = 0; i < 2048; i++) {
    setEdgeFlip(c, i);
    for (let m = 0; m < 18; m++) {
      const next = multiplyCubes(c, basicMoves[m]);
      flipMoveTable[i * 18 + m] = getEdgeFlip(next);
    }
  }

  // 2. Corner Twist table
  for (let i = 0; i < 2187; i++) {
    setCornerTwist(c, i);
    for (let m = 0; m < 18; m++) {
      const next = multiplyCubes(c, basicMoves[m]);
      twistMoveTable[i * 18 + m] = getCornerTwist(next);
    }
  }

  // 3. Middle Slice table
  // To set mid slice index, we can construct a cubie cube with that mid slice configuration
  for (let i = 0; i < 495; i++) {
    // Set middle slice edges (8..11) and others (0..7)
    // We can find a cube configuration matching mid slice index i
    setMidSliceCube(c, i);
    for (let m = 0; m < 18; m++) {
      const next = multiplyCubes(c, basicMoves[m]);
      sliceMoveTable[i * 18 + m] = getMidSlice(next);
    }
  }

  tablesInitialized = true;
}

function setMidSliceCube(c: CubieCube, idx: number) {
  idx = 494 - idx;
  // Reset solved
  c.cp = [0, 1, 2, 3, 4, 5, 6, 7];
  c.co = [0, 0, 0, 0, 0, 0, 0, 0];
  c.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  c.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  let r = 4;
  const sliceEdges = [8, 9, 10, 11];
  const otherEdges = [0, 1, 2, 3, 4, 5, 6, 7];
  let sIdx = 0;
  let oIdx = 0;

  for (let i = 11; i >= 0; i--) {
    if (idx >= nCr(i, r)) {
      idx -= nCr(i, r);
      c.ep[i] = sliceEdges[sIdx++];
      r--;
    } else {
      c.ep[i] = otherEdges[oIdx++];
    }
  }
}
