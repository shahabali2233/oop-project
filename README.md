# Helix Lab

A precision workbench for **advanced DNA sequence matching**, built as an Analysis of Algorithms
project. Load a reference and a query strand, run a matching algorithm, then read the
dynamic-programming lattice cell by cell — the score, the traceback path and the alignment itself.

## Pages

| Route        | What it does                                                                                                                       |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `/`          | Cinematic hero with an animated double helix and scanning line, curated specimens, and a live lattice computed on load.             |
| `/workbench` | Dual-track sequence input (reference / query), FASTA drop, algorithm choice, scoring model and a live complexity gauge.             |
| `/results`   | DP heatmap with the glowing traceback path, a hover / arrow-key cell inspector, alignment strips and a mutation ledger.              |
| `/library`   | The complexity archive: log-scale operations chart, flip cards with pseudo-code, and a complexity comparison table.                 |

## Algorithms

| Algorithm        | Question answered           | Time     | Space    | Traceback |
| ---------------- | --------------------------- | -------- | -------- | --------- |
| Smith–Waterman   | Best local alignment        | O(n·m)   | O(n·m)   | full path |
| Needleman–Wunsch | Optimal global alignment    | O(n·m)   | O(n·m)   | full path |
| Levenshtein      | Minimum edit distance       | O(n·m)   | O(n·m)   | full path |
| KMP              | Exact pattern occurrences   | O(n + m) | O(m)     | n/a       |

All four are implemented from scratch in `src/lib/algorithms/`; every lattice is computed in the
browser, so no sequence leaves the device.

## Running

```bash
npm install
npm run dev          # http://localhost:3000
```

Or through Docker, which is how the preview sandbox runs it:

```bash
docker compose -f docker-compose.base44.yml up -d
```

`npm run build` typechecks the project (`tsc --noEmit`) and produces a production bundle.

## Stack

React 18 · TypeScript · Vite 6 · React Router. No UI framework — the design system lives in
`src/styles/` (obsidian, electric cyan and gold; Inter for UI, Source Code Pro for sequences).
