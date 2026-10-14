import { useEffect, useRef, useState } from "react";
import { sfx } from "./sfx";
import { DIFFICULTIES, createPuzzle, conflictsOf, isSolved, rowOf, colOf, boxOf } from "./sudokuLogic";

const formatTime = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
const cellName = (i) => `R${rowOf(i) + 1}C${colOf(i) + 1}`;

// Progress is kept in localStorage so a phone that reloads the tab keeps the same puzzle.
function load(key) {
  if (!key) return null;
  try {
    const s = JSON.parse(localStorage.getItem("sdk:" + key));
    if (s && s.puzzle?.length === 81 && s.values?.length === 81 && s.solution?.length === 81) return s;
  } catch {}
  return null;
}
function save(key, data) {
  if (!key) return;
  try { localStorage.setItem("sdk:" + key, JSON.stringify(data)); } catch {}
}

export default function SudokuGame({ p, onSolve, storeKey }) {
  const difficulty = DIFFICULTIES[p.difficulty] ? p.difficulty : "medium";
  const [game] = useState(() => {
    const s = load(storeKey);
    if (s) return s;
    const { puzzle, solution } = createPuzzle(difficulty);
    return { puzzle, solution, values: [...puzzle], hinted: [], hints: DIFFICULTIES[difficulty].hints, elapsed: 0 };
  });
  const { puzzle, solution } = game;
  const [values, setValues] = useState(game.values);
  const [hinted, setHinted] = useState(game.hinted);
  const [hints, setHints] = useState(game.hints);
  const [elapsed, setElapsed] = useState(game.elapsed);
  const [selected, setSelected] = useState(() => Math.max(0, game.values.findIndex((v) => !v)));
  const [completed, setCompleted] = useState(false);
  const [message, setMessage] = useState("");
  const [flash, setFlash] = useState([]);
  const solvedOnce = useRef(false);

  useEffect(() => {
    if (completed) return undefined;
    const base = game.elapsed, startedAt = Date.now();
    const t = setInterval(() => setElapsed(base + Math.floor((Date.now() - startedAt) / 1000)), 1000);
    return () => clearInterval(t);
  }, [completed]);

  useEffect(() => {
    save(storeKey, { puzzle, solution, values, hinted, hints, elapsed });
  }, [values, hinted, hints, elapsed]);

  const isLocked = (i) => Boolean(puzzle[i]) || hinted.includes(i);

  const finishIfSolved = (next) => {
    if (solvedOnce.current || !isSolved(next)) return;
    solvedOnce.current = true;
    setCompleted(true);
    setMessage(`Puzzle solved in ${formatTime(elapsed)}!`);
    sfx.win();
    onSolve();
  };

  const place = (digit) => {
    if (completed || selected < 0 || isLocked(selected)) return;
    const value = values[selected] === digit ? 0 : digit; // tapping the same digit again erases it
    const next = [...values];
    next[selected] = value;
    setValues(next);
    setFlash([]);
    if (value) {
      const clash = conflictsOf(next, selected);
      if (clash.length) {
        const j = clash[0];
        const where = rowOf(j) === rowOf(selected) ? `row ${rowOf(selected) + 1}` : colOf(j) === colOf(selected) ? `column ${colOf(selected) + 1}` : `this 3x3 box`;
        sfx.bad();
        setMessage(`${value} is already in ${where} (${cellName(j)}).`);
      } else { sfx.tick(); setMessage(""); }
    } else setMessage("");
    finishIfSolved(next);
  };

  const erase = () => {
    if (completed || selected < 0 || isLocked(selected) || !values[selected]) return;
    const next = [...values]; next[selected] = 0;
    setValues(next); setMessage(""); setFlash([]);
  };

  const move = (dr, dc) => {
    const r = Math.max(0, Math.min(8, rowOf(selected) + dr)), c = Math.max(0, Math.min(8, colOf(selected) + dc));
    setSelected(r * 9 + c);
  };

  const onKeyDown = (e) => {
    if (/^[1-9]$/.test(e.key)) { e.preventDefault(); place(Number(e.key)); }
    else if (["Backspace", "Delete", "0"].includes(e.key)) { e.preventDefault(); erase(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1, 0); }
    else if (e.key === "ArrowDown") { e.preventDefault(); move(1, 0); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); move(0, -1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); move(0, 1); }
  };

  const useHint = () => {
    if (completed || hints <= 0) return;
    // prefer the selected cell if it is empty or wrong, otherwise any empty/wrong cell
    const open = [];
    values.forEach((v, i) => { if (!isLocked(i) && v !== solution[i]) open.push(i); });
    if (!open.length) { setMessage("Nothing left to hint."); return; }
    const i = open.includes(selected) ? selected : open[Math.floor(Math.random() * open.length)];
    const next = [...values]; next[i] = solution[i];
    setValues(next); setHinted((h) => [...h, i]); setHints((h) => h - 1); setSelected(i); setFlash([]);
    setMessage(`Hint filled ${cellName(i)}.`);
    finishIfSolved(next);
  };

  const check = () => {
    if (completed) return;
    const wrong = values.map((v, i) => (!isLocked(i) && v && v !== solution[i] ? i : -1)).filter((i) => i >= 0);
    setFlash(wrong);
    if (wrong.length) { sfx.bad(); setMessage(`${wrong.length} cell${wrong.length > 1 ? "s are" : " is"} wrong (shown in red). Wrong cells can also hide inside a row with no clash.`); }
    else { sfx.tick(); setMessage("No wrong cells so far. Keep going!"); }
  };

  const counts = Array(10).fill(0);
  values.forEach((v) => { counts[v]++; });
  const sel = selected >= 0 ? selected : 0;
  const selVal = values[sel];
  const clashSet = new Set();
  values.forEach((v, i) => { if (v) conflictsOf(values, i).forEach((j) => { clashSet.add(i); clashSet.add(j); }); });

  return (
    <div className="space-y-3 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-3 shadow-2xl sm:p-5" onKeyDown={onKeyDown}>
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-2 font-mono text-xs uppercase tracking-wider">
        <span className="font-bold text-[#00f3ff]">Sudoku · {difficulty}</span>
        <span className="tabular-nums text-bone">{formatTime(elapsed)}</span>
      </div>

      <div
        className="mx-auto grid aspect-square w-full max-w-[28rem] grid-cols-9 gap-px border-2 border-white/40 bg-white/30"
        role="grid"
        aria-label="Sudoku grid"
        style={{ gridTemplateRows: "repeat(9, minmax(0, 1fr))", touchAction: "manipulation" }}
      >
        {values.map((value, i) => {
          const locked = isLocked(i);
          const typedClash = !locked && value && clashSet.has(i);
          const lockedClash = locked && clashSet.has(i);
          const peer = i !== sel && (rowOf(i) === rowOf(sel) || colOf(i) === colOf(sel) || boxOf(i) === boxOf(sel));
          const same = selVal && value === selVal && i !== sel;
          let bg = "bg-black/90";
          if (locked) bg = "bg-[#17252b]";
          if (peer) bg = locked ? "bg-[#1d3038]" : "bg-[#0b1a20]";
          if (same) bg = "bg-[#00f3ff]/25";
          if (i === sel) bg = "bg-[#00f3ff]/40";
          if (typedClash || flash.includes(i)) bg = "bg-[#ff0055]/35";
          return (
            <button
              key={i}
              type="button"
              role="gridcell"
              aria-label={`Row ${rowOf(i) + 1}, column ${colOf(i) + 1}${value ? ", " + value : ", empty"}`}
              onClick={() => setSelected(i)}
              className={[
                "min-w-0 select-none p-0 text-center font-mono text-[clamp(1rem,5.5vw,1.5rem)] leading-none focus:outline-none",
                bg,
                locked ? "font-bold text-bone" : "text-[#00f3ff]",
                typedClash || flash.includes(i) ? "!text-[#ff8aa9]" : "",
                lockedClash ? "ring-2 ring-inset ring-[#ff0055]/70" : "",
                i === sel ? "ring-2 ring-inset ring-[#00f3ff]" : "",
                colOf(i) % 3 === 2 && colOf(i) < 8 ? "border-r-2 border-r-white/50" : "",
                rowOf(i) % 3 === 2 && rowOf(i) < 8 ? "border-b-2 border-b-white/50" : ""
              ].join(" ")}
            >
              {value || ""}
            </button>
          );
        })}
      </div>

      <div className="mx-auto grid max-w-[28rem] grid-cols-9 gap-1" style={{ touchAction: "manipulation" }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
          <button
            key={d}
            type="button"
            disabled={completed || counts[d] >= 9}
            onClick={() => place(d)}
            className="rounded-lg border border-[#00f3ff]/40 bg-[#00f3ff]/10 py-2 font-mono text-lg font-bold text-[#00f3ff] transition active:scale-90 disabled:opacity-25"
          >
            {d}
          </button>
        ))}
      </div>

      <div className="mx-auto grid max-w-[28rem] grid-cols-3 gap-2" style={{ touchAction: "manipulation" }}>
        <button type="button" onClick={erase} disabled={completed} className="rounded-lg border border-white/20 bg-white/5 px-2 py-2.5 font-mono text-[11px] uppercase text-bone transition active:scale-95 disabled:opacity-40">
          Erase
        </button>
        <button type="button" onClick={check} disabled={completed} className="rounded-lg border border-[#ffd700]/40 bg-[#ffd700]/10 px-2 py-2.5 font-mono text-[11px] uppercase text-[#ffd700] transition active:scale-95 disabled:opacity-40">
          Check
        </button>
        <button type="button" onClick={useHint} disabled={completed || hints <= 0} className="rounded-lg border border-[#00f3ff]/40 bg-[#00f3ff]/10 px-2 py-2.5 font-mono text-[11px] uppercase text-[#00f3ff] transition active:scale-95 disabled:opacity-40">
          Hint ({hints})
        </button>
      </div>

      <p className="text-center font-mono text-[10px] text-white/40">Tap a cell, then a number. Tap the same number again to erase.</p>

      {message && (
        <p aria-live="polite" className={`text-center font-mono text-xs ${completed ? "font-bold text-[#00f3ff]" : "text-white/70"}`}>
          {message}
        </p>
      )}
    </div>
  );
}
