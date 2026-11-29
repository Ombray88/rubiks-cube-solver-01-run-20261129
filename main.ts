// Main entry point for Rubik's Cube Solver (bot/main.ts)

import * as fs from "node:fs";
import * as path from "node:path";
import { parseCubeString } from "./cube.ts";
import { solveCube } from "./search.ts";

function main() {
  const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
  const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

  if (!fs.existsSync(inputDir)) {
    console.error(`Error: Input directory not found at '${inputDir}'`);
    process.exit(1);
  }

  const entries = fs.readdirSync(inputDir, { withFileTypes: true });
  const ids = entries
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();

  for (const id of ids) {
    const cubeFilePath = path.join(inputDir, id, "cube.txt");
    let cubeStr = "";
    if (fs.existsSync(cubeFilePath)) {
      cubeStr = fs.readFileSync(cubeFilePath, "utf8").trim();
    }

    let solutionMoves: string[] = [];
    if (cubeStr.length === 54) {
      try {
        const cube = parseCubeString(cubeStr);
        solutionMoves = solveCube(cube);
      } catch (e) {
        solutionMoves = [];
      }
    }

    const outInstanceDir = path.join(outputDir, id);
    fs.mkdirSync(outInstanceDir, { recursive: true });
    const solutionFilePath = path.join(outInstanceDir, "solution.txt");
    fs.writeFileSync(solutionFilePath, solutionMoves.join(" ") + "\n", "utf8");
  }
}

main();
