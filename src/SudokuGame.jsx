import { useEffect, useState } from "react";
import { sfx } from "./sfx";

const SIZE = 9;
const DIFFICULTIES = {
  easy: { removed: 30, hints: 2 },
  medium: { removed: 45, hints: 2 },
  hard: { removed: 55, hints: 1 }
};

function isValid(grid, row, column, number) {
  for (let index = 0; index < SIZE; index++) {
    if (index !== column && grid[row][index] === number) return false;
    if (index !== row && grid[index][column] === number) return false;
  }

  const firstRow = Math.floor(row / 3) * 3;
  const firstColumn = Math.floor(column / 3) * 3;
  for (let r = firstRow; r < firstRow + 3; r++) {
    for (let c = firstColumn; c < firstColumn + 3; c++) {
      if ((r !== row || c !== column) && grid[r][c] === number) return false;
    }
  }

  return true;
}

function fillSolution(grid) {
  for (let row = 0; row < SIZE; row++) {
    for (let column = 0; column < SIZE; column++) {
      if (grid[row][column] !== 0) continue;

      const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
      for (let index = numbers.length - 1; index > 0; index--) {
        const swap = Math.floor(Math.random() * (index + 1));
        [numbers[index], numbers[swap]] = [numbers[swap], numbers[index]];
      }

      for (const number of numbers) {
        if (!isValid(grid, row, column, number)) continue;
        grid[row][column] = number;
        if (fillSolution(grid)) return true;
        grid[row][column] = 0;
      }
      return false;
    }
  }
  return true;
}

function createPuzzle(difficulty) {
  const solution = Array.from({ length: SIZE }, () => Array(SIZE).fill(0));
  fillSolution(solution);
  const puzzle = solution.map((row) => [...row]);
  let removed = 0;

  while (removed < DIFFICULTIES[difficulty].removed) {
    const row = Math.floor(Math.random() * SIZE);
    const column = Math.floor(Math.random() * SIZE);
    if (puzzle[row][column] !== 0) {
      puzzle[row][column] = 0;
      removed++;
    }
  }

  return { puzzle, solution };
}

function formatTime(seconds) {
  const minutes = String(Math.floor(seconds / 60)).padStart(2, "0");
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function SudokuGame({ p, onSolve }) {
  const difficulty = DIFFICULTIES[p.difficulty] ? p.difficulty : "easy";
  const [{ puzzle, solution }] = useState(() => createPuzzle(difficulty));
  const [values, setValues] = useState(() => puzzle.map((row) => [...row]));
  const [hinted, setHinted] = useState([]);
  const [hintsRemaining, setHintsRemaining] = useState(DIFFICULTIES[difficulty].hints);
  const [elapsed, setElapsed] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (completed) return undefined;
    const startedAt = Date.now();
    const timer = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startedAt) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [completed]);

  const finishIfSolved = (nextValues) => {
    const solved = nextValues.every((row, rowIndex) =>
      row.every((value, columnIndex) => value === solution[rowIndex][columnIndex])
    );
    if (!solved) return;

    setCompleted(true);
    setMessage(`Puzzle solved in ${formatTime(elapsed)}.`);
    sfx.win();
    onSolve();
  };

  const updateCell = (row, column, input) => {
    if (completed || puzzle[row][column] || hinted.includes(row * SIZE + column)) return;

    const value = Number(input.replace(/[^1-9]/g, "").slice(-1)) || 0;
    const nextValues = values.map((line) => [...line]);
    nextValues[row][column] = value;
    setValues(nextValues);
    if (value && !isValid(nextValues, row, column, value)) {
      sfx.bad();
      setMessage("That number conflicts with its row, column, or 3x3 box.");
    } else {
      setMessage("");
    }
    finishIfSolved(nextValues);
  };

  const useHint = () => {
    if (completed || hintsRemaining <= 0) return;
    const empty = [];
    values.forEach((row, rowIndex) => row.forEach((value, columnIndex) => {
      if (!value) empty.push([rowIndex, columnIndex]);
    }));
    if (!empty.length) {
      setMessage("No empty cells to fill.");
      return;
    }

    const [row, column] = empty[Math.floor(Math.random() * empty.length)];
    const nextValues = values.map((line) => [...line]);
    nextValues[row][column] = solution[row][column];
    setValues(nextValues);
    setHinted((cells) => [...cells, row * SIZE + column]);
    setHintsRemaining((remaining) => remaining - 1);
    setMessage(`Hint used. ${hintsRemaining - 1} remaining.`);
    finishIfSolved(nextValues);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-3 shadow-2xl sm:p-5">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-2 font-mono text-xs uppercase tracking-wider">
        <span className="font-bold text-[#00f3ff]">Sudoku · {difficulty}</span>
        <span className="text-bone tabular-nums">{formatTime(elapsed)}</span>
      </div>

      <div
        className="mx-auto grid aspect-square w-full max-w-[28rem] grid-cols-9 gap-px border-2 border-white/40 bg-white/40"
        role="grid"
        aria-label="Easy Sudoku grid"
        style={{ gridTemplateRows: "repeat(9, minmax(0, 1fr))" }}
      >
        {values.map((row, rowIndex) => row.map((value, columnIndex) => {
          const cellIndex = rowIndex * SIZE + columnIndex;
          const locked = Boolean(puzzle[rowIndex][columnIndex]) || hinted.includes(cellIndex);
          const invalid = value && !isValid(values, rowIndex, columnIndex, value);
          const border = [
            "min-w-0 w-full h-full border-0 rounded-none p-0 text-center font-mono text-[clamp(0.7rem,4vw,1.35rem)] focus:z-10 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-[#00f3ff]",
            locked ? "bg-[#17252b] font-bold text-bone" : "bg-black/90 text-[#00f3ff]",
            invalid ? "bg-[#ff0055]/30 text-[#ff8aa9]" : "",
            columnIndex % 3 === 2 ? "border-r-2 border-r-white/50" : "",
            rowIndex % 3 === 2 ? "border-b-2 border-b-white/50" : ""
          ].join(" ");

          return (
            <input
              key={cellIndex}
              aria-label={`Row ${rowIndex + 1}, column ${columnIndex + 1}`}
              aria-invalid={Boolean(invalid)}
              className={border}
              inputMode="numeric"
              maxLength={1}
              readOnly={locked || completed}
              role="gridcell"
              value={value || ""}
              onChange={(event) => updateCell(rowIndex, columnIndex, event.target.value)}
            />
          );
        }))}
      </div>

      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[11px] text-white/60">HINTS LEFT: {hintsRemaining}</span>
        <button
          className="rounded-lg border border-[#00f3ff]/40 bg-[#00f3ff]/10 px-3 py-2 font-mono text-[11px] uppercase text-[#00f3ff] transition hover:bg-[#00f3ff]/20 disabled:opacity-40"
          disabled={completed || hintsRemaining <= 0}
          onClick={useHint}
          type="button"
        >
          Get hint
        </button>
      </div>

      {message && (
        <p aria-live="polite" className={`text-center font-mono text-xs ${completed ? "font-bold text-[#00f3ff]" : "text-white/70"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
