import { useEffect, useRef, useState } from "react";
import { ok } from "./puzzles";
import { sfx } from "./sfx";
import SudokuGame from "./SudokuGame";

const pickOne = (a) => a[Math.floor(Math.random() * a.length)];
const shuf = (a) => [...a].sort(() => Math.random() - 0.5);

// Modernized Riddle Input UI
function RiddleInput({ p, onSolve }) {
  const [ans, setAns] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (ok(ans, p.answer)) {
      sfx.win();
      onSolve();
    } else {
      sfx.bad();
      setErr("INCORRECT ANSWER! ANALYZE LOGIC & TRY AGAIN.");
      setTimeout(() => setErr(""), 3000);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/40 bg-gradient-to-b from-[#020d18] to-black/90 p-6 shadow-[0_0_25px_rgba(0,243,255,0.15)]">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-3">
        <span className="font-mono text-xs font-bold tracking-widest text-[#00f3ff] uppercase">
          🧠 LOGIC PUZZLE
        </span>
        <span className="rounded-full bg-[#00f3ff]/10 px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[#00f3ff]">
          SOLO ANALYZER
        </span>
      </div>

      <p className="font-mono text-sm leading-relaxed text-slate-200">{p.q}</p>
      
      {p.hint && (
        <div className="rounded-xl border border-[#ffd700]/30 bg-[#ffd700]/5 p-3 text-xs italic text-[#ffd700]">
          💡 HINT: {p.hint}
        </div>
      )}

      <form onSubmit={submit} className="space-y-3 pt-2">
        <input
          type="text"
          value={ans}
          onChange={(e) => setAns(e.target.value)}
          placeholder="TYPE YOUR DECRYPTION / ANSWER HERE..."
          className="w-full rounded-xl border border-white/20 bg-black/80 px-4 py-3.5 font-mono text-sm text-white placeholder-white/30 focus:border-[#00f3ff] focus:shadow-[0_0_15px_rgba(0,243,255,0.4)] focus:outline-none transition duration-200"
        />
        
        <button
          type="submit"
          className="w-full rounded-xl border border-[#00f3ff]/60 bg-gradient-to-r from-[#00f3ff]/20 to-[#00b8d4]/30 py-3.5 font-display text-sm font-bold uppercase tracking-wider text-[#00f3ff] shadow-lg transition duration-200 hover:border-[#00f3ff] hover:bg-[#00f3ff]/30 active:scale-[0.98]"
        >
          SUBMIT SOLUTION
        </button>
      </form>

      {err && (
        <div className="animate-bounce rounded-xl border border-[#ff0055]/50 bg-[#ff0055]/10 p-3 text-center font-mono text-xs font-bold text-[#ff0055]">
          ⚠️ {err}
        </div>
      )}
    </div>
  );
}

function Lights({ p, onSolve, jam }) {
  const N = p.size || 4;
  const press = (g, i) => {
    const n = [...g], r = Math.floor(i / N), c = i % N;
    [[r, c], [r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([y, x]) => { 
      if (y >= 0 && y < N && x >= 0 && x < N) n[y * N + x] = !n[y * N + x]; 
    });
    return n;
  };

  const mk = () => { 
    let g; 
    do { 
      g = Array(N * N).fill(false); 
      for (let k = 0; k < (p.presses || 6); k++) g = press(g, Math.floor(Math.random() * N * N)); 
    } while (!g.some(Boolean)); 
    return g; 
  };

  const [start] = useState(mk);
  const [g, setG] = useState(start);
  const [m, setM] = useState(0);

  useEffect(() => { 
    if (jam) setG((x) => press(x, Math.floor(Math.random() * N * N))); 
  }, [jam]);

  const tap = (i) => { 
    const n = press(g, i); 
    setG(n); 
    setM(m + 1); 
    sfx.tick(); 
    if (!n.some(Boolean)) { sfx.win(); onSolve(); } 
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-3">
        <span className="font-mono text-xs font-bold tracking-widest text-[#00f3ff] uppercase">
          ⚡ CURSED LIGHTS GRID
        </span>
        <span className="font-mono text-xs text-[#ffd700]">MOVES: {m}</span>
      </div>

      <div 
        className="mx-auto grid max-w-[18rem] gap-3 p-2" 
        style={{ gridTemplateColumns: `repeat(${N}, 1fr)` }}
      >
        {g.map((on, i) => (
  <button
    key={i}
    onClick={() => tap(i)}
    className={
      "aspect-square rounded-xl border-2 transition-all duration-200 active:scale-90 " +
      (on
        ? "border-[#ffd700] bg-gradient-to-br from-[#ffd700] to-[#ff9900] shadow-[0_0_20px_rgba(255,215,0,0.8)]"
        : "border-[#00f3ff]/40 bg-[#00f3ff]/5 hover:border-[#00f3ff] hover:bg-[#00f3ff]/20 shadow-[inset_0_0_8px_rgba(0,243,255,0.1)]")
    }
  />
))}
      </div>

      <div className="flex justify-end">
        <button 
          className="rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 font-mono text-[11px] uppercase text-[#00f3ff] transition hover:bg-white/10 active:scale-95" 
          onClick={() => { setG(start); setM(0); }}
        >
          Reset Grid
        </button>
      </div>
    </div>
  );
}

const TAUNT = [
  "ACCESS DENIED! System rejected credential signature.",
  "INCORRECT! Terminal security countermeasures active.",
  "SECURITY BREACH! Unauthorized attempt logged."
];

function Hack({ p, onSolve }) {
  const MAX = p.attempts || 3;
  const [tries, setTries] = useState(0), [log, setLog] = useState([]), [lock, setLock] = useState(0), [taunt, setTaunt] = useState("");

  useEffect(() => {
    if (lock <= 0) return;
    const t = setTimeout(() => { 
      setLock(lock - 1); 
      if (lock === 1) { setTries(0); setLog([]); setTaunt(""); } 
    }, 1000);
    return () => clearTimeout(t);
  }, [lock]);

  const guess = (w) => {
    if (lock) return;
    if (w === p.pass) { sfx.win(); return onSolve(); }
    sfx.bad(); 
    setTaunt(pickOne(TAUNT));
    setLog((l) => [...l, `${w}: ${[...w].filter((c, i) => c === p.pass[i]).length}/${p.pass.length} MATCHES`]);
    if (tries + 1 >= MAX) setLock(15);
    setTries(tries + 1);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/40 bg-black/90 p-5 font-mono text-xs shadow-2xl">
      <div className="flex justify-between border-b border-[#00f3ff]/30 pb-2">
        <span className="font-bold text-[#00f3ff] uppercase">💻 SYSTEM TERMINAL v3.5</span>
        <span className={lock ? "animate-pulse text-[#ff0055] font-bold" : "text-white/70"}>
          {lock ? `LOCKOUT (${lock}s)` : `ATTEMPTS: ${MAX - tries}`}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 pt-1">
        {p.words.map((w) => (
          <button
            key={w}
            disabled={!!lock}
            onClick={() => guess(w)}
            className="rounded-xl border border-[#00f3ff]/30 bg-black/60 p-3.5 font-mono font-bold tracking-widest text-white transition duration-200 hover:border-[#00f3ff] hover:bg-[#00f3ff]/20 active:scale-95 disabled:opacity-30"
          >
            {w}
          </button>
        ))}
      </div>

      {taunt && <p className="animate-bounce font-bold text-[#ff0055] uppercase">&gt; {taunt}</p>}
      
      <div className="max-h-24 space-y-1 overflow-y-auto border-t border-white/10 pt-2 text-white/60">
        {log.map((l, i) => <p key={i} className="text-[11px]">&gt; {l}</p>)}
      </div>
    </div>
  );
}

function Hangman({ p, onSolve }) {
  const categories = {
    CASTLE: "BUILDING",
    BANANA: "FRUIT",
    TURTLE: "ANIMAL",
    WINDOW: "HOUSEHOLD OBJECT",
    ROCKET: "SPACE TRAVEL",
    GUITAR: "INSTRUMENT",
    PLANET: "SPACE",
    DESERT: "LANDSCAPE",
    PENCIL: "STATIONERY",
    JUNGLE: "NATURE"
  };
  // Shuffled deck so every word is played once before any word repeats.
  const [deck, setDeck] = useState(() => {
    const shuffled = shuf(p.words);
    return { word: shuffled[0], remaining: shuffled.slice(1) };
  });
  const word = deck.word;
  const [guessed, setGuessed] = useState([]);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState(false);
  const mistakes = guessed.filter((letter) => !word.includes(letter)).length;
  const maxMistakes = p.maxMistakes || 6;
  const lost = mistakes >= maxMistakes;

  const guess = (letter) => {
    if (completed || lost || guessed.includes(letter)) return;

    const nextGuessed = [...guessed, letter];
    setGuessed(nextGuessed);
    if ([...word].every((character) => nextGuessed.includes(character))) {
      setCompleted(true);
      setMessage("WORD GUESSED — TASK COMPLETE.");
      sfx.win();
      onSolve();
    } else if (!word.includes(letter)) {
      sfx.bad();
      setMessage("INCORRECT LETTER.");
    } else {
      sfx.tick();
      setMessage("");
    }
  };

  const nextWord = () => {
    const pool = p.words.filter((candidate) => candidate !== deck.word);
    const queue = deck.remaining.length ? deck.remaining : shuf(pool.length ? pool : p.words);
    setDeck({ word: queue[0], remaining: queue.slice(1) });
    setGuessed([]);
    setMessage("");
  };

  const bodyParts = [
    <circle key="head" cx="140" cy="70" r="20" />,
    <line key="body" x1="140" y1="90" x2="140" y2="150" />,
    <line key="left-arm" x1="140" y1="110" x2="110" y2="140" />,
    <line key="right-arm" x1="140" y1="110" x2="170" y2="140" />,
    <line key="left-leg" x1="140" y1="150" x2="110" y2="190" />,
    <line key="right-leg" x1="140" y1="150" x2="170" y2="190" />
  ];

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-4 font-mono shadow-2xl sm:p-5">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-2 text-xs uppercase">
        <span className="font-bold tracking-widest text-[#00f3ff]">Hangman · Medium</span>
        <span className={lost ? "font-bold text-[#ff0055]" : "text-white/70"}>
          MISSES: {mistakes}/{maxMistakes}
        </span>
      </div>

      <svg className="mx-auto h-40 w-32" viewBox="0 0 200 250" role="img" aria-label="Hangman drawing">
        <g fill="none" stroke="#00f3ff" strokeWidth="4" strokeLinecap="round">
          <line x1="20" y1="230" x2="100" y2="230" />
          <line x1="60" y1="230" x2="60" y2="20" />
          <line x1="60" y1="20" x2="140" y2="20" />
          <line x1="140" y1="20" x2="140" y2="50" />
          {bodyParts.slice(0, mistakes)}
        </g>
      </svg>

      <p className="text-center text-xs uppercase tracking-wider text-white/60">
        Category: <span className="font-bold text-[#ffd700]">{categories[word] || "WORD"}</span>
      </p>
      <p className="min-h-10 text-center text-2xl font-bold tracking-[0.3em] text-bone sm:text-3xl">
        {[...word].map((letter, index) => (
          <span key={index} className="mx-0.5 inline-block border-b-2 border-[#00f3ff]/60 px-1">
            {guessed.includes(letter) || lost ? letter : "_"}
          </span>
        ))}
      </p>

      {lost && !completed && (
        <p className="text-center text-xs font-bold uppercase text-[#ff0055]">
          Word missed. Try another word to complete the task.
        </p>
      )}
      {message && <p aria-live="polite" className="text-center text-xs text-[#00f3ff]">{message}</p>}

      {lost && !completed ? (
        <button
          className="w-full rounded-lg border border-[#00f3ff]/40 bg-[#00f3ff]/10 p-3 text-xs font-bold uppercase tracking-wider text-[#00f3ff] transition hover:bg-[#00f3ff]/20"
          onClick={nextWord}
          type="button"
        >
          Try another word
        </button>
      ) : (
        <div className="grid grid-cols-7 gap-1.5 sm:grid-cols-9">
          {"ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map((letter) => {
            const wasGuessed = guessed.includes(letter);
            const correct = wasGuessed && word.includes(letter);
            return (
              <button
                key={letter}
                aria-label={`Guess ${letter}`}
                className={`rounded-md border p-2 text-xs font-bold transition disabled:opacity-30 ${
                  correct
                    ? "border-[#00f3ff]/60 bg-[#00f3ff]/20 text-[#00f3ff]"
                    : wasGuessed
                      ? "border-[#ff0055]/40 bg-[#ff0055]/10 text-[#ff0055]"
                      : "border-white/15 bg-white/5 text-bone hover:border-[#00f3ff]/60 hover:bg-[#00f3ff]/10"
                }`}
                disabled={wasGuessed || completed || lost}
                onClick={() => guess(letter)}
                type="button"
              >
                {letter}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

const MASTER_COLORS = [
  { name: "Red", value: "#e74c3c" },
  { name: "Blue", value: "#3498db" },
  { name: "Green", value: "#2ecc71" },
  { name: "Yellow", value: "#f1c40f" },
  { name: "Purple", value: "#9b59b6" },
  { name: "Orange", value: "#e67e22" }
];

const makeMasterCode = () => Array.from({ length: 4 }, () => Math.floor(Math.random() * MASTER_COLORS.length));

function getMasterFeedback(guess, secret) {
  const remaining = [...secret];
  const unmatched = [];
  let exact = 0;
  let misplaced = 0;

  guess.forEach((color, index) => {
    if (color === remaining[index]) {
      exact++;
      remaining[index] = -1;
    } else {
      unmatched.push(color);
    }
  });

  unmatched.forEach((color) => {
    const index = remaining.indexOf(color);
    if (index !== -1) {
      misplaced++;
      remaining[index] = -1;
    }
  });

  return { exact, misplaced };
}

function Mastermind({ onSolve }) {
  const [secret, setSecret] = useState(makeMasterCode);
  const [current, setCurrent] = useState([]);
  const [history, setHistory] = useState([]);
  const [message, setMessage] = useState("");
  const [finished, setFinished] = useState(false);
  const maxGuesses = 10;
  const won = finished && history.length > 0 && history[history.length - 1].feedback.exact === secret.length;

  const submitGuess = () => {
    if (finished) return;
    if (current.length !== secret.length) {
      setMessage("Choose four colors before submitting.");
      return;
    }

    const feedback = getMasterFeedback(current, secret);
    const nextHistory = [...history, { guess: current, feedback }];
    setHistory(nextHistory);
    setCurrent([]);

    if (feedback.exact === secret.length) {
      setFinished(true);
      setMessage(`Code cracked in ${nextHistory.length} ${nextHistory.length === 1 ? "guess" : "guesses"}!`);
      sfx.win();
      onSolve();
    } else if (nextHistory.length === maxGuesses) {
      setFinished(true);
      setMessage("No guesses left. Try a new code.");
      sfx.bad();
    } else {
      setMessage(`${feedback.exact} exact, ${feedback.misplaced} misplaced.`);
      sfx.tick();
    }
  };

  const newGame = () => {
    setSecret(makeMasterCode());
    setCurrent([]);
    setHistory([]);
    setMessage("");
    setFinished(false);
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-3 font-mono shadow-2xl sm:space-y-4 sm:p-5">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-2 text-xs uppercase tracking-wider">
        <span className="font-bold text-[#00f3ff]">Mastermind</span>
        <span className="text-white/70">Guesses: {history.length} / {maxGuesses}</span>
      </div>

      <div className="flex justify-center gap-2 rounded-lg bg-white/10 p-2" aria-label={finished ? "Secret code revealed" : "Secret code hidden"}>
        {secret.map((color, index) => (
          <span
            key={index}
            aria-label={finished ? MASTER_COLORS[color].name : "Hidden color"}
            className="grid h-7 w-7 place-items-center rounded-full border border-white/20 text-sm font-bold text-bone sm:h-8 sm:w-8"
            style={{ backgroundColor: finished ? MASTER_COLORS[color].value : "#617078" }}
          >
            {finished ? "" : "?"}
          </span>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[10px] text-white/60">
        <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-green-500" /> Right color + position</span>
        <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-yellow-400" /> Right color, wrong position</span>
        <span className="flex items-center gap-1"><i className="h-2.5 w-2.5 rounded-full bg-red-500" /> Wrong color</span>
      </div>

      <div aria-label="Guess board" className="mx-auto w-fit max-w-full space-y-1 rounded-lg bg-white/10 p-2">
        {Array.from({ length: maxGuesses }, (_, rowIndex) => {
          const played = history[rowIndex];
          const active = !finished && rowIndex === history.length;
          const colors = played?.guess || (active ? current : []);

          return (
            <div key={rowIndex} className={`flex items-center gap-2 rounded-md px-1 py-1 sm:gap-3 ${active ? "ring-1 ring-[#00f3ff]" : "opacity-60"}`}>
              <div className="flex gap-1 sm:gap-1.5">
                {Array.from({ length: 4 }, (_, slot) => (
                  <span
                    key={slot}
                    className="h-6 w-6 rounded-full border-2 border-white/30 bg-black/30 sm:h-8 sm:w-8"
                    style={colors[slot] === undefined ? undefined : { backgroundColor: MASTER_COLORS[colors[slot]].value }}
                    aria-label={colors[slot] === undefined ? "Empty peg" : MASTER_COLORS[colors[slot]].name}
                  />
                ))}
              </div>
              <div className="grid grid-cols-2 gap-1" aria-label={played ? `${played.feedback.exact} exact, ${played.feedback.misplaced} misplaced` : "No feedback yet"}>
                {Array.from({ length: 4 }, (_, pin) => (
                  <i
                    key={pin}
                    className={`h-2.5 w-2.5 rounded-full ${
                      played && pin < played.feedback.exact
                        ? "bg-green-500"
                        : played && pin < played.feedback.exact + played.feedback.misplaced
                          ? "bg-yellow-400"
                          : played
                            ? "bg-red-500"
                            : "bg-black/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {finished && !won ? (
        <button
          className="w-full rounded-lg border border-[#00f3ff]/40 bg-[#00f3ff]/10 p-2.5 text-xs font-bold uppercase text-[#00f3ff] hover:bg-[#00f3ff]/20"
          onClick={newGame}
          type="button"
        >
          New code
        </button>
      ) : (
        <>
          <div className="flex flex-wrap justify-center gap-2" aria-label="Choose a color">
            {MASTER_COLORS.map((color, index) => (
              <button
                key={color.name}
                aria-label={`Add ${color.name}`}
                className="h-8 w-8 rounded-full border-2 border-white/70 shadow transition hover:scale-110 disabled:opacity-40 sm:h-9 sm:w-9"
                disabled={finished || current.length === 4}
                onClick={() => { setCurrent((guess) => [...guess, index]); setMessage(""); }}
                style={{ backgroundColor: color.value }}
                title={color.name}
                type="button"
              />
            ))}
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              className="rounded-lg border border-[#00f3ff]/50 bg-[#00f3ff]/15 p-2 text-[10px] font-bold uppercase text-[#00f3ff] hover:bg-[#00f3ff]/25 disabled:opacity-40"
              disabled={finished || current.length !== 4}
              onClick={submitGuess}
              type="button"
            >
              Submit
            </button>
            <button
              className="rounded-lg border border-white/20 bg-white/5 p-2 text-[10px] uppercase text-bone hover:bg-white/10 disabled:opacity-40"
              disabled={finished || current.length === 0}
              onClick={() => setCurrent((guess) => guess.slice(0, -1))}
              type="button"
            >
              Undo
            </button>
            <button
              className="rounded-lg border border-white/20 bg-white/5 p-2 text-[10px] uppercase text-bone hover:bg-white/10 disabled:opacity-40"
              disabled={finished || current.length === 0}
              onClick={() => { setCurrent([]); setMessage(""); }}
              type="button"
            >
              Clear
            </button>
          </div>
        </>
      )}

      {message && <p aria-live="polite" className={`text-center text-xs ${finished && won ? "text-[#00f3ff]" : "text-white/70"}`}>{message}</p>}
    </div>
  );
}

const PADS = [
  ["#ef4444", 262],
  ["#f59e0b", 330],
  ["#06b6d4", 392],
  ["#10b981", 523],
];

function Echo({ p, onSolve }) {
  const STEP = p.step || 500;
  const mk = () => Array.from({ length: p.len || 6 }, () => Math.floor(Math.random() * 4));
  const [seq, setSeq] = useState(mk), [ph, setPh] = useState("idle"), [lit, setLit] = useState(-1), [i, setI] = useState(0), [msg, setMsg] = useState("");

  const play = (s) => {
    setPh("show"); 
    setMsg("OBSERVE PATTERN..."); 
    let k = 0;
    const t = setInterval(() => {
      if (k >= s.length) { 
        clearInterval(t); 
        setLit(-1); 
        setPh("input"); 
        setI(0); 
        setMsg("REPEAT SEQUENCE"); 
        return; 
      }
      setLit(s[k]); 
      sfx.note(PADS[s[k]][1]); 
      setTimeout(() => setLit(-1), STEP * 0.5); 
      k++;
    }, STEP);
  };

  const tap = (n) => {
    if (ph !== "input") return;
    sfx.note(PADS[n][1]); 
    setLit(n); 
    setTimeout(() => setLit(-1), 250);

    if (n !== seq[i]) { 
      sfx.bad(); 
      const ns = mk(); 
      setSeq(ns); 
      setPh("show"); 
      setMsg("SEQUENCE BROKEN! NEW PATTERN LOADING..."); 
      setTimeout(() => play(ns), 1200); 
      return; 
    }

    if (i + 1 === seq.length) { sfx.win(); onSolve(); } else setI(i + 1);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="border-b border-[#00f3ff]/20 pb-2 text-center font-mono text-xs font-bold uppercase tracking-widest text-[#00f3ff]">
        🎵 SIMON'S REVENGE
      </div>

      <div className="mx-auto grid max-w-[15rem] grid-cols-2 gap-3.5 p-1">
        {PADS.map(([c], n) => (
          <button
            key={n}
            onClick={() => tap(n)}
            className="aspect-square rounded-2xl transition-all duration-200 active:scale-90"
            style={{ 
              background: c, 
              opacity: lit === n ? 1 : 0.35, 
              boxShadow: lit === n ? `0 0 35px ${c}` : "none",
              transform: lit === n ? "scale(1.05)" : "scale(1)"
            }}
          />
        ))}
      </div>
      
      <p className="text-center font-mono text-xs uppercase tracking-widest text-[#00f3ff]">{msg}</p>
      
      {ph === "idle" && (
        <button 
          className="w-full rounded-xl border border-[#00f3ff]/50 bg-[#00f3ff]/10 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#00f3ff] shadow-lg hover:bg-[#00f3ff]/20 active:scale-95 transition" 
          onClick={() => play(seq)}
        >
          START SEQUENCE ({seq.length} NOTES)
        </button>
      )}
      {ph === "input" && (
        <button className="w-full text-center font-mono text-xs uppercase text-white/50 underline hover:text-white" onClick={() => play(seq)}>
          REPLAY PATTERN
        </button>
      )}
    </div>
  );
}

const WCOL = ["#ef4444", "#f59e0b", "#06b6d4", "#10b981", "#a855f7", "#f97316"], WLET = ["R", "Y", "B", "G", "P", "O"];

function Wires({ p, onSolve }) {
  const n = p.n || 4;
  const mk = () => shuf([...Array(n).keys()]);
  const [right, setRight] = useState(mk), [sel, setSel] = useState(null), [done, setDone] = useState([]), [msg, setMsg] = useState("");

  useEffect(() => {
    if (!p.shuffle) return;
    const t = setInterval(() => { setRight((r) => shuf(r)); sfx.tick(); }, p.shuffle * 1000);
    return () => clearInterval(t);
  }, []);

  const tapR = (pos) => {
    const c = right[pos];
    if (sel === null || done.includes(c)) return;
    if (c === sel) { 
      sfx.tick(); 
      const d = [...done, c]; 
      setDone(d); 
      setSel(null); 
      setMsg(""); 
      if (d.length === n) { sfx.win(); onSolve(); } 
    } else { 
      sfx.bad(); 
      setDone([]); 
      setSel(null); 
      setRight(mk()); 
      setMsg("SHORT CIRCUIT! CONNECTIONS RESET."); 
    }
  };

  const wireBtn = "h-11 w-16 rounded-xl border-2 font-mono font-black text-black shadow-lg transition duration-150 active:scale-90 ";

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="border-b border-[#00f3ff]/20 pb-2 text-center font-mono text-xs font-bold uppercase tracking-widest text-[#00f3ff]">
        🔌 CHAOTIC WIRING
      </div>

      <div className="mx-auto flex max-w-[18rem] justify-between rounded-xl border border-white/10 bg-black/60 p-4">
        <div className="space-y-3">
          {[...Array(n).keys()].map((c) => (
            <button
              key={c}
              disabled={done.includes(c)}
              onClick={() => { sfx.tick(); setSel(c); }}
              className={wireBtn + (sel === c ? "scale-105 border-white ring-4 ring-white/30" : "border-transparent")}
              style={{ background: WCOL[c], opacity: done.includes(c) ? 0.2 : 1 }}
            >
              {WLET[c]}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((c, pos) => (
            <button
              key={pos}
              onClick={() => tapR(pos)}
              className={wireBtn + "border-transparent"}
              style={{ background: WCOL[c], opacity: done.includes(c) ? 0.2 : 1 }}
            >
              {WLET[c]}
            </button>
          ))}
        </div>
      </div>
      <p className="text-center font-mono text-xs uppercase text-white/70">
        {msg || "Tap Left Terminal, then match with Right Terminal"}
      </p>
    </div>
  );
}

function Swipe({ p, onSolve }) {
  const need = p.need || 3;
  const mkT = () => 500 + 50 * Math.floor(Math.random() * 17);
  const ref = useRef(null), st = useRef(null);
  const [x, setX] = useState(0), [tg, setTg] = useState(mkT), [msg, setMsg] = useState("SWIPE CARD ACROSS READER"), [okN, setOkN] = useState(0);

  const down = (e) => {
    if (!ref.current) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    st.current = { t: Date.now(), x: e.clientX };
  };

  const move = (e) => {
    if (!st.current || !ref.current) return;
    e.preventDefault();
    const max = ref.current.clientWidth - 100;
    setX(Math.max(0, Math.min(e.clientX - st.current.x, max)));
  };

  const up = (e) => {
    if (!st.current) return;
    const w = ref.current?.clientWidth || 0;
    const dx = e.clientX - st.current.x;
    const dt = Date.now() - st.current.t;
    st.current = null; setX(0);
    if (dx < w * 0.6) { sfx.bad(); return setMsg("BAD READ! Swipe completely across."); }
    if (dt < tg - 120) { sfx.bad(); return setMsg("TOO FAST! Smooth swipe required."); }
    if (dt > tg + 120) { sfx.bad(); return setMsg("TOO SLOW! Try again."); }
    sfx.tick();
    if (okN + 1 >= need) { sfx.win(); onSolve(); } else { setOkN(okN + 1); setTg(mkT()); setMsg("PASS ACCEPTED! NEW TARGET."); }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="flex justify-between border-b border-[#00f3ff]/20 pb-2 font-mono text-xs uppercase">
        <span className="font-bold text-[#00f3ff]">💳 CARD SCANNER</span>
        <span className="text-[#ffd700]">TARGET: {(tg / 1000).toFixed(2)}s</span>
      </div>

      <div ref={ref} className="relative h-24 rounded-xl border border-[#00f3ff]/40 bg-black/80 p-2 shadow-inner">
        <div
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={up}
          className="noselect absolute top-2 left-2 grid h-20 w-24 cursor-grab place-items-center rounded-xl bg-gradient-to-br from-[#00f3ff] to-[#00b8d4] font-display font-black text-xs tracking-widest text-[#020409] shadow-xl active:cursor-grabbing"
          style={{ transform: `translateX(${x}px)`, touchAction: "none", userSelect: "none" }}
        >
          KEY CARD
        </div>
      </div>

      <p className="text-center font-mono text-xs uppercase text-white/70">
        {msg} ({okN}/{need})
      </p>
    </div>
  );
}

function Align({ p, onSolve }) {
  const need = p.need || 4;
  const mk = () => 10 + Math.floor(Math.random() * 80);
  const [t, setT] = useState(mk), [v, setV] = useState(0), [n, setN] = useState(0), [msg, setMsg] = useState("");

  useEffect(() => { 
    const i = setInterval(() => setT((x) => Math.max(5, Math.min(95, x + Math.floor(Math.random() * 9) - 4))), 600); 
    return () => clearInterval(i); 
  }, []);

  const lock = () => {
    if (Math.abs(v - t) <= 2) {
      sfx.tick();
      if (n + 1 >= need) { sfx.win(); onSolve(); } else { setN(n + 1); setV(0); setMsg("LOCKED! Target shifted..."); }
    } else { sfx.bad(); setMsg("OFF TARGET! Signal lost."); }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="border-b border-[#00f3ff]/20 pb-2 text-center font-mono text-xs font-bold uppercase tracking-widest text-[#00f3ff]">
        📡 SIGNAL ALIGNMENT
      </div>

      <div className="relative h-6 rounded-full border border-white/20 bg-black/80 p-1 shadow-inner">
        <div className="h-full rounded-full bg-[#00f3ff]/50 transition-all duration-75" style={{ width: v + "%" }} />
        <div className="absolute -top-1.5 h-9 w-2 rounded-full bg-[#ffd700] shadow-[0_0_15px_#ffd700] transition-all duration-300" style={{ left: t + "%" }} />
      </div>

      <input 
        type="range" min="0" max="100" value={v} onChange={(e) => setV(+e.target.value)} 
        className="w-full cursor-pointer accent-[#00f3ff]" 
      />

      <button 
        className="w-full rounded-xl border border-[#00f3ff]/50 bg-[#00f3ff]/20 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#00f3ff] shadow-lg transition hover:bg-[#00f3ff]/30 active:scale-95" 
        onClick={lock}
      >
        ALIGN & LOCK ({n}/{need})
      </button>

      <p className="text-center font-mono text-xs uppercase text-white/70">
        {msg || "Match slider position to golden beacon"}
      </p>
    </div>
  );
}

const MEM_ICONS = ["🔍", "🔑", "💣", "🕵️", "🧪", "📡", "🎭", "💎"];

function Memory({ p, onSolve }) {
  const pairs = Math.min(p.pairs || 8, MEM_ICONS.length);
  const every = p.shuffleEvery || 5;
  const mk = () => shuf(MEM_ICONS.slice(0, pairs).flatMap((e, k) => [{ k, e }, { k, e }]));
  const [cards, setCards] = useState(mk);
  const [open, setOpen] = useState([]);
  const [matched, setMatched] = useState([]);
  const [moves, setMoves] = useState(0);
  const [misses, setMisses] = useState(0);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("Flip two cards to find a matching pair.");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const flip = (i) => {
    if (busy || open.includes(i) || matched.includes(cards[i].k)) return;
    sfx.tick();
    const next = [...open, i];
    setOpen(next);
    if (next.length < 2) return;
    setMoves((m) => m + 1);
    const [a, b] = next;
    if (cards[a].k === cards[b].k) {
      const done = [...matched, cards[a].k];
      setMatched(done);
      setOpen([]);
      if (done.length === pairs) { setMsg("ALL EVIDENCE MATCHED!"); sfx.win(); onSolve(); }
      else setMsg("MATCH! " + (pairs - done.length) + " pairs left.");
      return;
    }
    const nm = misses + 1;
    setBusy(true);
    sfx.bad();
    setMsg("NO MATCH.");
    timer.current = setTimeout(() => {
      setOpen([]);
      setMisses(nm);
      if (nm % every === 0) {
        // rearrange only the cards that are not matched yet
        setCards((cs) => {
          const idx = cs.map((_, j) => j).filter((j) => !matched.includes(cs[j].k));
          const mixed = shuf(idx.map((j) => cs[j]));
          const out = [...cs];
          idx.forEach((j, n) => { out[j] = mixed[n]; });
          return out;
        });
        setMsg("ARCHIVE REARRANGED! Hidden cards moved.");
      } else setMsg((every - (nm % every)) + " wrong guess" + (every - (nm % every) === 1 ? "" : "es") + " until the cards are rearranged.");
      setBusy(false);
    }, 800);
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/30 bg-black/80 p-5 shadow-2xl">
      <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-2 font-mono text-xs uppercase">
        <span className="font-bold tracking-widest text-[#00f3ff]">🗂️ EVIDENCE MATCH</span>
        <span className="text-[#ffd700]">PAIRS {matched.length}/{pairs} · MOVES {moves}</span>
      </div>

      <div className="mx-auto grid max-w-[20rem] grid-cols-4 gap-2" style={{ touchAction: "manipulation" }}>
        {cards.map((c, i) => {
          const isMatched = matched.includes(c.k);
          const up = isMatched || open.includes(i);
          return (
            <button
              key={i}
              type="button"
              disabled={busy || isMatched}
              aria-label={up ? c.e : "Hidden card"}
              onClick={() => flip(i)}
              className={
                "aspect-square rounded-xl border-2 text-3xl transition active:scale-90 " +
                (isMatched
                  ? "border-[#ffd700]/60 bg-[#ffd700]/15 opacity-70"
                  : up
                    ? "border-[#00f3ff] bg-[#00f3ff]/20 shadow-[0_0_14px_rgba(0,243,255,0.5)]"
                    : "border-[#00f3ff]/30 bg-[#00f3ff]/5 font-mono text-xl text-[#00f3ff]/60")
              }
            >
              {up ? c.e : "?"}
            </button>
          );
        })}
      </div>

      <p aria-live="polite" className="text-center font-mono text-xs uppercase text-white/70">{msg}</p>
    </div>
  );
}

function SlidingPuzzle({ onSolve }) {
  const createBoard = () => {
    const next = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    let previousEmpty = -1;
    for (let step = 0; step < 80; step++) {
      const empty = next.indexOf(0);
      const row = Math.floor(empty / 3), column = empty % 3;
      const neighbors = [
        row > 0 ? empty - 3 : -1,
        row < 2 ? empty + 3 : -1,
        column > 0 ? empty - 1 : -1,
        column < 2 ? empty + 1 : -1
      ].filter((index) => index >= 0 && index !== previousEmpty);
      const tile = neighbors[Math.floor(Math.random() * neighbors.length)];
      [next[empty], next[tile]] = [next[tile], next[empty]];
      previousEmpty = empty;
    }
    if (next.every((tile, index) => tile === (index + 1) % 9)) return createBoard();
    return next;
  };
  const [initialBoard, setInitialBoard] = useState(createBoard);
  const [board, setBoard] = useState(initialBoard);
  const [moves, setMoves] = useState(0);
  const [finished, setFinished] = useState(false);
  const empty = board.indexOf(0);
  const canMove = (index) =>
    Math.abs(Math.floor(index / 3) - Math.floor(empty / 3)) +
    Math.abs((index % 3) - (empty % 3)) === 1;

  const move = (index) => {
    if (finished || !canMove(index)) return;
    const next = [...board];
    [next[index], next[empty]] = [next[empty], next[index]];
    setBoard(next);
    setMoves((count) => count + 1);
    if (next.every((tile, position) => tile === (position + 1) % 9)) {
      setFinished(true);
      sfx.win();
      onSolve();
    }
  };

  const reset = (shuffle = false) => {
    if (shuffle) {
      const next = createBoard();
      setInitialBoard(next);
      setBoard(next);
    } else {
      setBoard([...initialBoard]);
    }
    setMoves(0);
    setFinished(false);
  };

  const onKeyDown = (event) => {
    const index = {
      ArrowUp: empty + 3,
      ArrowDown: empty - 3,
      ArrowLeft: empty + 1,
      ArrowRight: empty - 1
    }[event.key];
    if (index !== undefined && index >= 0 && index < 9 && canMove(index)) {
      event.preventDefault();
      move(index);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#00f3ff]/30 bg-[#020409] p-4 text-center">
      <div>
        <p className="font-display text-lg font-bold text-[#00f3ff]">Sliding Number Puzzle</p>
        <p className="font-mono text-[11px] text-white/60">LEVEL 1 · 3 × 3</p>
      </div>
      <div
        role="group"
        aria-label="Sliding number puzzle board"
        onKeyDown={onKeyDown}
        className="mx-auto grid max-w-[18rem] grid-cols-3 gap-2 rounded-xl border border-[#00f3ff]/20 bg-black/60 p-2"
      >
        {board.map((tile, index) => (
          <button
            key={index}
            type="button"
            aria-label={tile ? `Move tile ${tile}` : "Empty space"}
            disabled={!tile || finished || !canMove(index)}
            onClick={() => move(index)}
            className={
              "aspect-square rounded-lg border text-2xl font-black transition active:scale-95 disabled:cursor-default " +
              (tile
                ? "border-[#00f3ff]/50 bg-[#0c3140] text-bone hover:border-[#00f3ff] hover:bg-[#104454] disabled:opacity-100"
                : "border-white/5 bg-white/[0.03] text-transparent")
            }
          >
            {tile || ""}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-white/70" aria-live="polite">
        {finished ? `Puzzle solved in ${moves} ${moves === 1 ? "move" : "moves"}!` : `Moves: ${moves} · Tap a neighboring tile or use arrow keys.`}
      </p>
      <div className="flex justify-center gap-2">
        <button
          type="button"
          onClick={() => reset(true)}
          className="rounded-lg border border-[#00f3ff]/50 bg-[#00f3ff]/10 px-3 py-2 font-mono text-[11px] font-bold uppercase text-[#00f3ff] hover:bg-[#00f3ff]/20"
        >
          New puzzle
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 font-mono text-[11px] font-bold uppercase text-bone hover:bg-white/10"
        >
          Reset
        </button>
      </div>
    </div>
  );
}

export default function Game({ p, onSolve, jam, storeKey }) {
  if (!p.type) {
    return <RiddleInput p={p} onSolve={onSolve} />;
  }

  const C = { lights: Lights, hack: Hack, hangman: Hangman, mastermind: Mastermind, echo: Echo, wires: Wires, swipe: Swipe, align: Align, memory: Memory, sudoku: SudokuGame, slidingPuzzle: SlidingPuzzle }[p.type] || RiddleInput;
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className={jam ? "jam" : ""}>
        <C p={p} onSolve={onSolve} jam={jam} storeKey={storeKey} />
      </div>
      {jam && (
        <div className="absolute inset-0 z-20 grid place-items-center rounded-2xl border-2 border-[#ff0055] bg-black/90 backdrop-blur-sm">
          <p className="animate-pulse font-display text-lg font-black tracking-widest text-[#ff0055] drop-shadow-[0_0_25px_#ff0055]">
            ⚡ SIGNAL JAMMED BY TRAITOR
          </p>
        </div>
      )}
    </div>
  );
}