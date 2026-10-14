// Pure Sudoku helpers (no React) so they can be tested with plain node.
// Boards are flat arrays of 81 numbers, 0 = empty.

export const DIFFICULTIES = {
  easy: { removed: 30, hints: 3 },
  medium: { removed: 45, hints: 2 },
  hard: { removed: 52, hints: 1 }
};

const shuffle = (a) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};

const popcount = (n) => { let c = 0; while (n) { n &= n - 1; c++; } return c; };

export const rowOf = (i) => Math.floor(i / 9);
export const colOf = (i) => i % 9;
export const boxOf = (i) => Math.floor(rowOf(i) / 3) * 3 + Math.floor(colOf(i) / 3);

// Counts solutions up to `limit`. If the search budget runs out we pretend the
// puzzle is ambiguous (returns limit) so the generator stays on the safe side.
export function countSolutions(board, limit = 2, budget = 40000) {
  const g = [...board];
  const rows = Array(9).fill(0), cols = Array(9).fill(0), boxes = Array(9).fill(0);
  for (let i = 0; i < 81; i++) {
    if (!g[i]) continue;
    const bit = 1 << (g[i] - 1);
    if ((rows[rowOf(i)] & bit) || (cols[colOf(i)] & bit) || (boxes[boxOf(i)] & bit)) return 0;
    rows[rowOf(i)] |= bit; cols[colOf(i)] |= bit; boxes[boxOf(i)] |= bit;
  }
  let count = 0, nodes = 0;
  const dfs = () => {
    if (count >= limit) return;
    if (++nodes > budget) { count = limit; return; }
    let best = -1, bestMask = 0, bestN = 10;
    for (let i = 0; i < 81; i++) {
      if (g[i]) continue;
      const mask = ~(rows[rowOf(i)] | cols[colOf(i)] | boxes[boxOf(i)]) & 0x1ff;
      const n = popcount(mask);
      if (n === 0) return;
      if (n < bestN) { best = i; bestMask = mask; bestN = n; if (n === 1) break; }
    }
    if (best === -1) { count++; return; }
    for (let d = 0; d < 9; d++) {
      const bit = 1 << d;
      if (!(bestMask & bit)) continue;
      g[best] = d + 1; rows[rowOf(best)] |= bit; cols[colOf(best)] |= bit; boxes[boxOf(best)] |= bit;
      dfs();
      g[best] = 0; rows[rowOf(best)] &= ~bit; cols[colOf(best)] &= ~bit; boxes[boxOf(best)] &= ~bit;
      if (count >= limit) return;
    }
  };
  dfs();
  return count;
}

// Always-valid full grid: base pattern + random row/col/band/digit shuffles.
export function makeSolution() {
  const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]);
  const order = () => shuffle([0, 1, 2]).flatMap((band) => shuffle([0, 1, 2]).map((k) => band * 3 + k));
  const rs = order(), cs = order();
  const out = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    out.push(digits[(3 * (rs[r] % 3) + Math.floor(rs[r] / 3) + cs[c]) % 9]);
  }
  return out;
}

// Removes cells one by one, keeping a removal only if the puzzle still has exactly one solution.
export function createPuzzle(difficulty = "medium") {
  const target = (DIFFICULTIES[difficulty] || DIFFICULTIES.medium).removed;
  const solution = makeSolution();
  const puzzle = [...solution];
  let removed = 0;
  for (const i of shuffle([...Array(81).keys()])) {
    if (removed >= target) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle, 2) === 1) removed++;
    else puzzle[i] = keep;
  }
  return { puzzle, solution };
}

// Cells (indexes) that share a row/column/box with `i` and hold the same digit.
export function conflictsOf(values, i) {
  const v = values[i];
  if (!v) return [];
  const out = [];
  for (let j = 0; j < 81; j++) {
    if (j === i || values[j] !== v) continue;
    if (rowOf(j) === rowOf(i) || colOf(j) === colOf(i) || boxOf(j) === boxOf(i)) out.push(j);
  }
  return out;
}

export function isSolved(values) {
  if (values.some((v) => !v)) return false;
  for (let i = 0; i < 81; i++) if (conflictsOf(values, i).length) return false;
  return true;
}
