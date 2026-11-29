import { getCornerPerm, getUDEdgePerm } from "../coord.ts";
import { setCornerPermCube, setUDEdgePermCube } from "../pruning.ts";
import { createSolvedCube } from "../cube.ts";

function main() {
  const indices = [0, 1, 2, 100, 1000, 12345, 40319];
  const c = createSolvedCube();

  for (const i of indices) {
    setCornerPermCube(c, i);
    const gotCp = getCornerPerm(c);
    if (gotCp !== i) {
      console.error(`Error: getCornerPerm(setCornerPermCube(${i})) returned ${gotCp}`);
      process.exit(1);
    }

    setUDEdgePermCube(c, i);
    const gotUd = getUDEdgePerm(c);
    if (gotUd !== i) {
      console.error(`Error: getUDEdgePerm(setUDEdgePermCube(${i})) returned ${gotUd}`);
      process.exit(1);
    }
  }

  console.log("OK");
}

main();
