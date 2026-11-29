// Cubie model and basic move definitions for Rubik's Cube

export interface CubieCube {
  cp: number[]; // corner permutation (length 8)
  co: number[]; // corner orientation (length 8)
  ep: number[]; // edge permutation (length 12)
  eo: number[]; // edge orientation (length 12)
}

export function createSolvedCube(): CubieCube {
  return {
    cp: [0, 1, 2, 3, 4, 5, 6, 7],
    co: [0, 0, 0, 0, 0, 0, 0, 0],
    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  };
}

export function cloneCube(c: CubieCube): CubieCube {
  return {
    cp: [...c.cp],
    co: [...c.co],
    ep: [...c.ep],
    eo: [...c.eo]
  };
}

// Multiply two cubie cubes: result = a * b (applying b then a)
export function multiplyCubes(a: CubieCube, b: CubieCube, res: CubieCube = createSolvedCube()): CubieCube {
  for (let i = 0; i < 8; i++) {
    const idx = b.cp[i];
    res.cp[i] = a.cp[idx];
    res.co[i] = (a.co[idx] + b.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    const idx = b.ep[i];
    res.ep[i] = a.ep[idx];
    res.eo[i] = (a.eo[idx] + b.eo[i]) % 2;
  }
  return res;
}

export const moveU: CubieCube = {
  cp: [3, 0, 1, 2, 4, 5, 6, 7],
  co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11],
  eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

export const moveR: CubieCube = {
  cp: [4, 1, 2, 0, 7, 5, 6, 3],
  co: [2, 0, 0, 1, 1, 0, 0, 2],
  ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0],
  eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

export const moveF: CubieCube = {
  cp: [1, 5, 2, 3, 0, 4, 6, 7],
  co: [1, 2, 0, 0, 2, 1, 0, 0],
  ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11],
  eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]
};

export const moveD: CubieCube = {
  cp: [0, 1, 2, 3, 5, 6, 7, 4],
  co: [0, 0, 0, 0, 0, 0, 0, 0],
  ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11],
  eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

export const moveL: CubieCube = {
  cp: [0, 2, 6, 3, 4, 1, 5, 7],
  co: [0, 1, 2, 0, 0, 2, 1, 0],
  ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11],
  eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};

export const moveB: CubieCube = {
  cp: [0, 1, 3, 7, 4, 5, 2, 6],
  co: [0, 0, 1, 2, 0, 0, 2, 1],
  ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7],
  eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]
};

export const basicMoves: CubieCube[] = [];
export const moveNames: string[] = [
  "U", "U2", "U'",
  "R", "R2", "R'",
  "F", "F2", "F'",
  "D", "D2", "D'",
  "L", "L2", "L'",
  "B", "B2", "B'"
];

function initBasicMoves() {
  const baseMoves = [moveU, moveR, moveF, moveD, moveL, moveB];
  for (let i = 0; i < 6; i++) {
    let curr = createSolvedCube();
    const base = baseMoves[i];
    curr = multiplyCubes(createSolvedCube(), base);
    basicMoves.push(cloneCube(curr));
    curr = multiplyCubes(curr, base);
    basicMoves.push(cloneCube(curr));
    curr = multiplyCubes(curr, base);
    basicMoves.push(cloneCube(curr));
  }
}
initBasicMoves();

const cornerColors = [
  ["U", "R", "F"], // 0: URF
  ["U", "F", "L"], // 1: UFL
  ["U", "L", "B"], // 2: ULB
  ["U", "B", "R"], // 3: UBR
  ["D", "F", "R"], // 4: DFR
  ["D", "L", "F"], // 5: DLF
  ["D", "B", "L"], // 6: DBL
  ["D", "R", "B"]  // 7: DRB
];

const edgeColors = [
  ["U", "R"], // 0: UR
  ["U", "F"], // 1: UF
  ["U", "L"], // 2: UL
  ["U", "B"], // 3: UB
  ["D", "R"], // 4: DR
  ["D", "F"], // 5: DF
  ["D", "L"], // 6: DL
  ["D", "B"], // 7: DB
  ["F", "R"], // 8: FR
  ["F", "L"], // 9: FL
  ["B", "L"], // 10: BL
  ["B", "R"]  // 11: BR
];

const cFacelet = [
  [8, 9, 20],  // URF
  [6, 18, 38], // UFL
  [0, 36, 47], // ULB
  [2, 45, 11], // UBR
  [29, 26, 15], // DFR
  [27, 44, 24], // DLF
  [33, 53, 42], // DBL
  [35, 17, 51]  // DRB
];

const eFacelet = [
  [5, 10], // UR
  [7, 19], // UF
  [3, 37], // UL
  [1, 46], // UB
  [32, 16], // DR
  [28, 25], // DF
  [30, 43], // DL
  [34, 52], // DB
  [23, 12], // FR
  [21, 41], // FL
  [50, 39], // BL
  [48, 14]  // BR
];

export function parseCubeString(s: string): CubieCube {
  if (s.length !== 54) {
    throw new Error("Cube string must be exactly 54 characters long");
  }
  const cube = createSolvedCube();

  for (let i = 0; i < 8; i++) {
    const f0 = s[cFacelet[i][0]];
    const f1 = s[cFacelet[i][1]];
    const f2 = s[cFacelet[i][2]];
    
    let ori = 0;
    let cor = -1;
    for (let c = 0; c < 8; c++) {
      const cc = cornerColors[c];
      if ((f0 === cc[0] && f1 === cc[1] && f2 === cc[2]) ||
          (f0 === cc[1] && f1 === cc[2] && f2 === cc[0]) ||
          (f0 === cc[2] && f1 === cc[0] && f2 === cc[1])) {
        cor = c;
        if (f0 === cc[0]) ori = 0;
        else if (f0 === cc[1]) ori = 2;
        else ori = 1;
        break;
      }
    }
    cube.cp[i] = cor;
    cube.co[i] = ori;
  }

  for (let i = 0; i < 12; i++) {
    const f0 = s[eFacelet[i][0]];
    const f1 = s[eFacelet[i][1]];
    let edg = -1;
    let ori = 0;
    for (let e = 0; e < 12; e++) {
      const ec = edgeColors[e];
      if (f0 === ec[0] && f1 === ec[1]) {
        edg = e;
        ori = 0;
        break;
      } else if (f0 === ec[1] && f1 === ec[0]) {
        edg = e;
        ori = 1;
        break;
      }
    }
    cube.ep[i] = edg;
    cube.eo[i] = ori;
  }

  return cube;
}

export function cubeToFaceletString(c: CubieCube): string {
  const f = new Array(54).fill('?');
  // Centers
  f[4] = 'U';
  f[13] = 'R';
  f[22] = 'F';
  f[31] = 'D';
  f[40] = 'L';
  f[49] = 'B';

  for (let i = 0; i < 8; i++) {
    const cor = c.cp[i];
    const ori = c.co[i];
    const cc = cornerColors[cor];
    const cf = cFacelet[i];

    let cols = [...cc];
    if (ori === 1) cols = [cols[2], cols[0], cols[1]];
    else if (ori === 2) cols = [cols[1], cols[2], cols[0]];

    f[cf[0]] = cols[0];
    f[cf[1]] = cols[1];
    f[cf[2]] = cols[2];
  }

  for (let i = 0; i < 12; i++) {
    const edg = c.ep[i];
    const ori = c.eo[i];
    const ec = edgeColors[edg];
    const ef = eFacelet[i];

    let cols = [...ec];
    if (ori === 1) cols = [cols[1], cols[0]];

    f[ef[0]] = cols[0];
    f[ef[1]] = cols[1];
  }

  return f.join('');
}

// --- Step 1 Cube Model Extensions ---

export const solvedFacelet = cubeToFaceletString(createSolvedCube());
export const SOLVED_FACELET = solvedFacelet;

export function applyMove(state: string, move: string): string {
  const idx = moveNames.indexOf(move);
  if (idx === -1) throw new Error(`Unknown move: ${move}`);
  const cube = parseCubeString(state);
  const next = multiplyCubes(cube, basicMoves[idx]);
  return cubeToFaceletString(next);
}

export function applyMoves(state: string, moves: string | string[]): string {
  let curr = state;
  const moveList = typeof moves === "string" ? moves.trim().split(/\s+/) : moves;
  for (const m of moveList) {
    if (!m) continue;
    curr = applyMove(curr, m);
  }
  return curr;
}

export function isSolved(state: string): boolean {
  return state === solvedFacelet;
}

export function generateScramble(): { moveString: string; faceletString: string } {
  const length = Math.floor(Math.random() * 3) + 16; // 16, 17, or 18
  const faces = ["U", "R", "F", "D", "L", "B"];
  const mods = ["", "2", "'"];
  const scrambleMoves: string[] = [];
  let lastFace = -1;

  for (let i = 0; i < length; i++) {
    let face;
    do {
      face = Math.floor(Math.random() * 6);
    } while (face === lastFace);
    lastFace = face;

    const mod = Math.floor(Math.random() * 3);
    scrambleMoves.push(faces[face] + mods[mod]);
  }

  const moveString = scrambleMoves.join(" ");
  const faceletString = applyMoves(solvedFacelet, scrambleMoves);
  return { moveString, faceletString };
}

export function verifySolution(scrambledState: string, solutionMoveString: string): boolean {
  const finalState = applyMoves(scrambledState, solutionMoveString);
  return isSolved(finalState);
}
