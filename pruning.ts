// Pruning table generation (BFS distance tables) for Phase 1 and Phase 2

import { flipMoveTable, twistMoveTable, sliceMoveTable, initCoordinateTables, getCornerPerm, getUDEdgePerm, getSlicePerm, factorial } from "./coord.ts";
import type { CubieCube } from "./cube.ts";
import { basicMoves, createSolvedCube, multiplyCubes } from "./cube.ts";

export const flipPrune = new Int8Array(2048);
export const twistPrune = new Int8Array(2187);
export const slicePrune = new Int8Array(495);

export const sliceTwistPrune = new Uint8Array(495 * 2187);
export const sliceFlipPrune = new Uint8Array(495 * 2048);

export const cpPrune = new Int8Array(40320);
export const udEdgePrune = new Int8Array(40320);
export const slicePrune2 = new Int8Array(24);

// Phase 2 move transition tables
export const cpMoveTable = new Int32Array(40320 * 10);
export const udEdgeMoveTable = new Int32Array(40320 * 10);
export const sliceMoveTable2 = new Int16Array(24 * 10);

const p2Moves = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];

let pruningInitialized = false;

export function initPruningTables() {
  if (pruningInitialized) return;
  initCoordinateTables();

  flipPrune.fill(-1);
  twistPrune.fill(-1);
  slicePrune.fill(-1);
  cpPrune.fill(-1);
  udEdgePrune.fill(-1);
  slicePrune2.fill(-1);

  // 1. Edge Flip BFS
  {
    flipPrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(2048);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = flipPrune[curr];
      const nextDist = d + 1;

      for (let m = 0; m < 18; m++) {
        const nxt = flipMoveTable[curr * 18 + m];
        if (flipPrune[nxt] === -1) {
          flipPrune[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  // 2. Corner Twist BFS
  {
    twistPrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(2187);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = twistPrune[curr];
      const nextDist = d + 1;

      for (let m = 0; m < 18; m++) {
        const nxt = twistMoveTable[curr * 18 + m];
        if (twistPrune[nxt] === -1) {
          twistPrune[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  // 3. Middle Slice BFS
  {
    slicePrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(495);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = slicePrune[curr];
      const nextDist = d + 1;

      for (let m = 0; m < 18; m++) {
        const nxt = sliceMoveTable[curr * 18 + m];
        if (slicePrune[nxt] === -1) {
          slicePrune[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  // 4. Slice + Twist Combined Pruning Table BFS
  {
    sliceTwistPrune.fill(255);
    sliceTwistPrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(495 * 2187);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const idx = queue[head++];
      const d = sliceTwistPrune[idx];
      const nextDist = d + 1;
      const slice = Math.floor(idx / 2187);
      const twist = idx % 2187;

      for (let m = 0; m < 18; m++) {
        const nextSlice = sliceMoveTable[slice * 18 + m];
        const nextTwist = twistMoveTable[twist * 18 + m];
        const nextIdx = nextSlice * 2187 + nextTwist;
        if (sliceTwistPrune[nextIdx] === 255) {
          sliceTwistPrune[nextIdx] = nextDist;
          queue[tail++] = nextIdx;
        }
      }
    }
  }

  // 5. Slice + Flip Combined Pruning Table BFS
  {
    sliceFlipPrune.fill(255);
    sliceFlipPrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(495 * 2048);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const idx = queue[head++];
      const d = sliceFlipPrune[idx];
      const nextDist = d + 1;
      const slice = Math.floor(idx / 2048);
      const flip = idx % 2048;

      for (let m = 0; m < 18; m++) {
        const nextSlice = sliceMoveTable[slice * 18 + m];
        const nextFlip = flipMoveTable[flip * 18 + m];
        const nextIdx = nextSlice * 2048 + nextFlip;
        if (sliceFlipPrune[nextIdx] === 255) {
          sliceFlipPrune[nextIdx] = nextDist;
          queue[tail++] = nextIdx;
        }
      }
    }
  }

  // Build Phase 2 move transition tables
  const c = createSolvedCube();
  for (let i = 0; i < 40320; i++) {
    setCornerPermCube(c, i);
    for (let mIdx = 0; mIdx < 10; mIdx++) {
      const m = p2Moves[mIdx];
      const next = multiplyCubes(c, basicMoves[m]);
      cpMoveTable[i * 10 + mIdx] = getCornerPerm(next);
    }
  }

  for (let i = 0; i < 40320; i++) {
    setUDEdgePermCube(c, i);
    for (let mIdx = 0; mIdx < 10; mIdx++) {
      const m = p2Moves[mIdx];
      const next = multiplyCubes(c, basicMoves[m]);
      udEdgeMoveTable[i * 10 + mIdx] = getUDEdgePerm(next);
    }
  }

  for (let i = 0; i < 24; i++) {
    setSlicePermCube(c, i);
    for (let mIdx = 0; mIdx < 10; mIdx++) {
      const m = p2Moves[mIdx];
      const next = multiplyCubes(c, basicMoves[m]);
      sliceMoveTable2[i * 10 + mIdx] = getSlicePerm(next);
    }
  }

  // 4. Corner Perm BFS
  {
    cpPrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(40320);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = cpPrune[curr];
      const nextDist = d + 1;

      for (let mIdx = 0; mIdx < 10; mIdx++) {
        const nxt = cpMoveTable[curr * 10 + mIdx];
        if (cpPrune[nxt] === -1) {
          cpPrune[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  // 5. U/D Edge Perm BFS
  {
    udEdgePrune[0] = 0;
    let head = 0;
    const queue = new Int32Array(40320);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = udEdgePrune[curr];
      const nextDist = d + 1;

      for (let mIdx = 0; mIdx < 10; mIdx++) {
        const nxt = udEdgeMoveTable[curr * 10 + mIdx];
        if (udEdgePrune[nxt] === -1) {
          udEdgePrune[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  // 6. Slice Perm BFS (Phase 2)
  {
    slicePrune2[0] = 0;
    let head = 0;
    const queue = new Int32Array(24);
    queue[0] = 0;
    let tail = 1;

    while (head < tail) {
      const curr = queue[head++];
      const d = slicePrune2[curr];
      const nextDist = d + 1;

      for (let mIdx = 0; mIdx < 10; mIdx++) {
        const nxt = sliceMoveTable2[curr * 10 + mIdx];
        if (slicePrune2[nxt] === -1) {
          slicePrune2[nxt] = nextDist;
          queue[tail++] = nxt;
        }
      }
    }
  }

  pruningInitialized = true;
}

export function setCornerPermCube(c: CubieCube, idx: number) {
  c.cp = [0, 1, 2, 3, 4, 5, 6, 7];
  c.co = [0, 0, 0, 0, 0, 0, 0, 0];
  const arr = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = 0; i < 8; i++) {
    const f = factorial(7 - i);
    const p = Math.floor(idx / f);
    idx %= f;
    c.cp[i] = arr[p];
    arr.splice(p, 1);
  }
}

export function setUDEdgePermCube(c: CubieCube, idx: number) {
  c.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  c.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const arr = [0, 1, 2, 3, 4, 5, 6, 7];
  for (let i = 0; i < 8; i++) {
    const f = factorial(7 - i);
    const p = Math.floor(idx / f);
    idx %= f;
    c.ep[i] = arr[p];
    arr.splice(p, 1);
  }
}

export function setSlicePermCube(c: CubieCube, idx: number) {
  c.cp = [0, 1, 2, 3, 4, 5, 6, 7];
  c.co = [0, 0, 0, 0, 0, 0, 0, 0];
  c.ep = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  c.eo = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  const arr = [8, 9, 10, 11];
  for (let i = 8; i < 12; i++) {
    const f = factorial(11 - i);
    const p = Math.floor(idx / f);
    idx %= f;
    c.ep[i] = arr[p];
    arr.splice(p, 1);
  }
}
