import { generateScramble, applyMoves, isSolved } from "../cube.ts";

function invertMove(move) {
  if (move.endsWith("'")) {
    return move.slice(0, -1);
  } else if (move.endsWith("2")) {
    return move;
  } else {
    return move + "'";
  }
}

function getInverseScramble(moveString) {
  const moves = moveString.trim().split(/\s+/).filter(Boolean);
  const reversed = moves.reverse();
  const inverted = reversed.map(invertMove);
  return inverted.join(" ");
}

function main() {
  const scrambles = [];

  for (let i = 0; i < 10; i++) {
    const { moveString, faceletString } = generateScramble();
    scrambles.push(moveString);

    // 1. Verify each scramble is not solved
    if (isSolved(faceletString)) {
      console.error(`Error: Scramble ${i + 1} resulted in solved state: ${moveString}`);
      process.exit(1);
    }

    // 2. Verify applying the scramble's own inverse (reverse moves, inverted) returns to solved
    const inverseString = getInverseScramble(moveString);
    const resolvedState = applyMoves(faceletString, inverseString);

    if (!isSolved(resolvedState)) {
      console.error(`Error: Scramble ${i + 1} inverse did not solve the cube! Scramble: ${moveString}, Inverse: ${inverseString}`);
      process.exit(1);
    }
  }

  console.log("OK");
  for (let i = 0; i < scrambles.length; i++) {
    console.log(`${i + 1}: ${scrambles[i]}`);
  }
}

main();
