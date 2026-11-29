import * as fs from "node:fs";
import { execSync } from "node:child_process";
import { createSolvedCube, multiplyCubes, basicMoves, moveNames, cubeToFaceletString, parseCubeString } from "../cube.ts";

function generateScramble() {
  const length = Math.floor(Math.random() * 3) + 16; // 16, 17, or 18
  const faces = ["U", "R", "F", "D", "L", "B"];
  const mods = ["", "2", "'"];
  const scrambleMoves = [];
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
  return scrambleMoves;
}

function applyMoveString(cube, moveStr) {
  if (!moveStr || moveStr.trim() === "") return cube;
  const parts = moveStr.trim().split(/\s+/);
  let curr = parseCubeString(cubeToFaceletString(cube)); // clone/copy via facelet
  for (const part of parts) {
    const idx = moveNames.indexOf(part);
    if (idx === -1) {
      throw new Error(`Unknown move: ${part}`);
    }
    curr = multiplyCubes(curr, basicMoves[idx]);
  }
  return curr;
}

function main() {
  const solvedCube = createSolvedCube();
  const solvedFacelet = cubeToFaceletString(solvedCube);

  const scrambles = [];
  const cubeStrings = [];

  for (let i = 0; i < 10; i++) {
    const moves = generateScramble();
    scrambles.push(moves);
    let c = createSolvedCube();
    for (const m of moves) {
      const idx = moveNames.indexOf(m);
      c = multiplyCubes(c, basicMoves[idx]);
    }
    cubeStrings.push(cubeToFaceletString(c));
  }

  fs.writeFileSync("cube.txt", cubeStrings.join("\n") + "\n");

  const startTimeTotal = performance.now();
  const perCubeResults = [];

  for (let i = 0; i < 10; i++) {
    const cubeInput = cubeStrings[i];
    const scrambleLen = scrambles[i].length;

    const tStart = performance.now();
    // Run bot/main.ts for single cube or all cubes
    // We can write just this cube to cube.txt and run main.ts
    fs.writeFileSync("cube.txt", cubeInput + "\n");
    
    const runStart = performance.now();
    execSync("node --experimental-strip-types bot/main.ts", { stdio: "ignore" });
    const runEnd = performance.now();
    const durationMs = runEnd - runStart;

    const solContent = fs.readFileSync("solution.txt", "utf8").trim();
    const solutionLines = solContent.split(/\r?\n/);
    const solutionStr = solutionLines[0] || "";
    const solutionMoves = solutionStr ? solutionStr.split(/\s+/) : [];
    const solutionLen = solutionMoves.length;

    // Verify
    let testCube = parseCubeString(cubeInput);
    testCube = applyMoveString(testCube, solutionStr);
    const resultingFacelet = cubeToFaceletString(testCube);
    const isSolved = resultingFacelet === solvedFacelet;

    if (!isSolved) {
      console.error(`Error: Cube ${i + 1} not solved! Scramble: ${scrambles[i].join(" ")}, Solution: ${solutionStr}`);
      process.exit(1);
    }

    perCubeResults.push({
      cubeIndex: i + 1,
      scrambleLen,
      solutionLen,
      durationMs
    });

    console.log(`Cube ${i + 1}: Scramble Len = ${scrambleLen}, Solution Len = ${solutionLen}, Time = ${durationMs.toFixed(2)} ms`);
  }

  const endTimeTotal = performance.now();
  const totalTimeSec = (endTimeTotal - startTimeTotal) / 1000;

  let totalSolutionLen = 0;
  for (const r of perCubeResults) {
    totalSolutionLen += r.solutionLen;
  }
  const meanSolutionLen = totalSolutionLen / 10;

  console.log("\n=== Test Results Summary ===");
  for (const r of perCubeResults) {
    console.log(`Cube ${r.cubeIndex}: scramble=${r.scrambleLen}, solution=${r.solutionLen}, time=${r.durationMs.toFixed(1)}ms`);
  }
  console.log(`\nMean solution length: ${meanSolutionLen.toFixed(2)} moves`);
  console.log(`Total execution time: ${totalTimeSec.toFixed(3)} seconds`);

  // Restore cube.txt with all 10 scrambles for completeness
  const allCubeLines = cubeStrings.join("\n") + "\n";
  fs.writeFileSync("cube.txt", allCubeLines);
  execSync("node --experimental-strip-types bot/main.ts", { stdio: "ignore" });
}

main();
