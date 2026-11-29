# Rubik's Cube Solver

A fast, deterministic Rubik's Cube solver in TypeScript (Node 22, standard library only, no dependencies).

Built for the make.fun bounty [rubiks-cube-solver-01-run-20261129](https://make.fun/bounty/rubiks-cube-solver-01-run-20261129): solve 10 randomly scrambled 3x3x3 cubes (16–18 random face turns each) as short as possible in the half-turn metric, within 60 seconds for the whole set.

## How it works

Kociemba's two-phase algorithm:

- **Phase 1** reduces any cube to the subgroup G1 (all edges and corners oriented, middle-slice edges in place) with IDA* search and pruning tables (edge flip, corner twist, middle slice).
- **Phase 2** solves inside G1 with IDA* and pruning tables (corner permutation, U/D edge permutation, slice permutation).

Search is deterministic: same input always produces the same solution bytes.

## Run it

```bash
node bot/main.ts
```

`bot/main.ts` reads cube facelet strings (54 letters, Kociemba order U, R, F, D, L, B, one per line) from `cube.txt` in the working directory and writes one solution move string per line to `solution.txt`. A single cube string can also be passed as an argument.

## Test it

```bash
node test/test-solver.mjs
```

Generates 10 random 16–18-move scrambles (no cancelling neighbours), solves them, and verifies every solution by applying its moves to the scramble (must reach solved), reporting length and time per cube.

## License

MIT — see [LICENSE](LICENSE).
