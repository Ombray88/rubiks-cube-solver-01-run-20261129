// Kociemba Two-Phase IDA* Search Algorithm

import type { CubieCube } from "./cube.ts";
import { basicMoves, moveNames, multiplyCubes, cloneCube, createSolvedCube } from "./cube.ts";
import { getEdgeFlip, getCornerTwist, getMidSlice, getCornerPerm, getUDEdgePerm, getSlicePerm, flipMoveTable, twistMoveTable, sliceMoveTable } from "./coord.ts";
import { sliceTwistPrune, sliceFlipPrune, cpPrune, udEdgePrune, cpMoveTable, udEdgeMoveTable, sliceMoveTable2, slicePrune2, initPruningTables } from "./pruning.ts";

// Move restrictions / pruning for phase 1
function isAllowedMove(lastMove: number, move: number): boolean {
  if (lastMove === -1) return true;
  const face1 = Math.floor(lastMove / 3);
  const face2 = Math.floor(move / 3);
  if (face1 === face2) return false;
  if (face1 === 3 && face2 === 0) return false;
  if (face1 === 4 && face2 === 1) return false;
  if (face1 === 5 && face2 === 2) return false;
  if (face1 === 1 && face2 === 0) return false;
  if (face1 === 2 && face2 === 0) return false;
  if (face1 === 2 && face2 === 1) return false;
  return true;
}

// Phase 2 move restrictions: U, D, R2, L2, F2, B2
const p2MovesList = [0, 1, 2, 4, 7, 9, 10, 11, 13, 16];

function isAllowedP2Move(lastMove: number, move: number): boolean {
  if (lastMove === -1) return true;
  const face1 = Math.floor(lastMove / 3);
  const face2 = Math.floor(move / 3);
  if (face1 === face2) return false;
  if (face1 === 3 && face2 === 0) return false;
  if (face1 === 4 && face2 === 1) return false;
  if (face1 === 5 && face2 === 2) return false;
  if (face1 === 1 && face2 === 0) return false;
  if (face1 === 2 && face2 === 0) return false;
  if (face1 === 2 && face2 === 1) return false;
  return true;
}

export function solveCube(cube: CubieCube, nodeBudget = 20000000): string[] {
  initPruningTables();
  const nodeCounter = { count: 0 };

  let bestSolution: string[] | null = null;
  let bestLength = 999;

  // Phase 1 IDA* search depth iteration
  for (let p1Depth = 0; p1Depth <= 12; p1Depth++) {
    if (nodeCounter.count >= nodeBudget) break;

    const p1Moves: number[] = [];
    const flipStack = new Int32Array(20);
    const twistStack = new Int32Array(20);
    const sliceStack = new Int32Array(20);

    flipStack[0] = getEdgeFlip(cube);
    twistStack[0] = getCornerTwist(cube);
    sliceStack[0] = getMidSlice(cube);

    if (p1Depth === 0 && flipStack[0] === 0 && twistStack[0] === 0 && sliceStack[0] === 0) {
      const p2Sol = solvePhase2(cube, 0, nodeCounter, nodeBudget);
      if (p2Sol) {
        const total = [...p2Sol];
        if (total.length < bestLength) {
          bestLength = total.length;
          bestSolution = total;
        }
      }
    }

    const found = searchPhase1(
      p1Depth,
      0,
      -1,
      flipStack,
      twistStack,
      sliceStack,
      p1Moves,
      cube,
      nodeCounter,
      nodeBudget,
      (p1Res) => {
        let g1Cube = cloneCube(cube);
        for (const m of p1Res) {
          g1Cube = multiplyCubes(g1Cube, basicMoves[m]);
        }
        const p2Sol = solvePhase2(g1Cube, 0, nodeCounter, nodeBudget);
        if (p2Sol) {
          const total = [...p1Res, ...p2Sol];
          if (total.length < bestLength) {
            bestLength = total.length;
            bestSolution = total;
          }
        }
        return false;
      }
    );

    if (bestSolution && bestLength <= 21) {
      break;
    }
  }

  if (bestSolution) {
    return bestSolution.map((m) => moveNames[m]);
  }

  return [];
}

const candidatePools = Array.from({ length: 20 }, () =>
  Array.from({ length: 18 }, () => ({ move: 0, nxtFlip: 0, nxtTwist: 0, nxtSlice: 0, h: 0 }))
);

function searchPhase1(
  limit: number,
  depth: number,
  lastMove: number,
  flipStack: Int32Array,
  twistStack: Int32Array,
  sliceStack: Int32Array,
  p1Moves: number[],
  cube: CubieCube,
  nodeCounter: { count: number },
  nodeBudget: number,
  onPhase1Solution: (moves: number[]) => boolean
): boolean {
  if (nodeCounter.count >= nodeBudget) return false;
  nodeCounter.count++;

  const flip = flipStack[depth];
  const twist = twistStack[depth];
  const slice = sliceStack[depth];

  const h = Math.max(sliceTwistPrune[slice * 2187 + twist], sliceFlipPrune[slice * 2048 + flip]);
  if (h > limit - depth) return false;

  if (limit === depth) {
    if (flip === 0 && twist === 0 && slice === 0) {
      return onPhase1Solution([...p1Moves]);
    }
    return false;
  }

  const pool = candidatePools[depth];
  let count = 0;
  for (let m = 0; m < 18; m++) {
    if (!isAllowedMove(lastMove, m)) continue;

    const nxtFlip = flipMoveTable[flip * 18 + m];
    const nxtTwist = twistMoveTable[twist * 18 + m];
    const nxtSlice = sliceMoveTable[slice * 18 + m];
    const hNext = Math.max(sliceTwistPrune[nxtSlice * 2187 + nxtTwist], sliceFlipPrune[nxtSlice * 2048 + nxtFlip]);

    const c = pool[count++];
    c.move = m;
    c.nxtFlip = nxtFlip;
    c.nxtTwist = nxtTwist;
    c.nxtSlice = nxtSlice;
    c.h = hNext;
  }

  const candidates = pool.slice(0, count);
  candidates.sort((a, b) => {
    if (a.h !== b.h) return a.h - b.h;
    return a.move - b.move;
  });

  for (let i = 0; i < count; i++) {
    const c = candidates[i];
    flipStack[depth + 1] = c.nxtFlip;
    twistStack[depth + 1] = c.nxtTwist;
    sliceStack[depth + 1] = c.nxtSlice;
    p1Moves.push(c.move);

    if (searchPhase1(limit, depth + 1, c.move, flipStack, twistStack, sliceStack, p1Moves, cube, nodeCounter, nodeBudget, onPhase1Solution)) {
      return true;
    }

    p1Moves.pop();
  }

  return false;
}

function solvePhase2(g1Cube: CubieCube, minP2Depth: number, nodeCounter: { count: number }, nodeBudget: number): number[] | null {
  const cpStart = getCornerPerm(g1Cube);
  const udStart = getUDEdgePerm(g1Cube);
  const sliceStart = getSlicePerm(g1Cube);

  if (cpStart === 0 && udStart === 0 && sliceStart === 0) return [];

  for (let p2Depth = Math.max(0, minP2Depth); p2Depth <= 12; p2Depth++) {
    if (nodeCounter.count >= nodeBudget) break;

    const p2Moves: number[] = [];
    const cpStack = new Int32Array(20);
    const udStack = new Int32Array(20);
    const sliceStack = new Int32Array(20);
    cpStack[0] = cpStart;
    udStack[0] = udStart;
    sliceStack[0] = sliceStart;

    const found = searchPhase2(
      p2Depth,
      0,
      -1,
      cpStack,
      udStack,
      sliceStack,
      p2Moves,
      nodeCounter,
      nodeBudget
    );

    if (found) {
      return found;
    }
  }

  return null;
}

function searchPhase2(
  limit: number,
  depth: number,
  lastMove: number,
  cpStack: Int32Array,
  udStack: Int32Array,
  sliceStack: Int32Array,
  p2Moves: number[],
  nodeCounter: { count: number },
  nodeBudget: number
): number[] | null {
  if (nodeCounter.count >= nodeBudget) return null;
  nodeCounter.count++;

  const cp = cpStack[depth];
  const ud = udStack[depth];
  const slice = sliceStack[depth];

  const h = Math.max(cpPrune[cp], udEdgePrune[ud], slicePrune2[slice]);
  if (h > limit - depth) return null;

  if (limit === depth) {
    if (cp === 0 && ud === 0 && slice === 0) {
      return [...p2Moves];
    }
    return null;
  }

  for (let mIdx = 0; mIdx < 10; mIdx++) {
    const m = p2MovesList[mIdx];
    if (!isAllowedP2Move(lastMove, m)) continue;

    const nextCp = cpMoveTable[cp * 10 + mIdx];
    const nextUd = udEdgeMoveTable[ud * 10 + mIdx];
    const nextSlice = sliceMoveTable2[slice * 10 + mIdx];

    cpStack[depth + 1] = nextCp;
    udStack[depth + 1] = nextUd;
    sliceStack[depth + 1] = nextSlice;
    p2Moves.push(m);

    const res = searchPhase2(limit, depth + 1, m, cpStack, udStack, sliceStack, p2Moves, nodeCounter, nodeBudget);
    if (res) return res;

    p2Moves.pop();
  }

  return null;
}
