import { useEffect, useRef, useState } from "react";
import { ok } from "./puzzles";
import { sfx } from "./sfx";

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

  const down = (e) => { e.currentTarget.setPointerCapture(e.pointerId); st.current = { t: Date.now(), x: e.clientX }; };
  const move = (e) => { if (st.current) setX(Math.max(0, Math.min(e.clientX - st.current.x, ref.current.clientWidth - 100))); };
  
  const up = (e) => {
    if (!st.current) return;
    const w = ref.current.clientWidth, dx = e.clientX - st.current.x, dt = Date.now() - st.current.t;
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
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
          className="noselect absolute top-2 left-2 grid h-20 w-24 cursor-grab place-items-center rounded-xl bg-gradient-to-br from-[#00f3ff] to-[#00b8d4] font-display font-black text-xs tracking-widest text-[#020409] shadow-xl active:cursor-grabbing" 
          style={{ transform: `translateX(${x}px)` }}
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

function Cipher({ p, onSolve }) {
  const [val, setVal] = useState("");
  const [err, setErr] = useState("");

  const submit = (e) => {
    e.preventDefault();
    if (ok(val, p.target)) {
      sfx.win();
      onSolve();
    } else {
      sfx.bad();
      setErr("DECRYPTION FAILED! SHIFT LETTERS CORRECTLY.");
      setTimeout(() => setErr(""), 2500);
    }
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#00f3ff]/40 bg-black/80 p-5 shadow-2xl">
      <div className="border-b border-[#00f3ff]/20 pb-2 text-center font-mono text-xs font-bold uppercase tracking-widest text-[#00f3ff]">
        🔐 CIPHER DECRYPTION
      </div>

      <p className="font-mono text-xs text-white/80">{p.q}</p>
      
      {p.hint && (
        <p className="text-xs italic text-[#ffd700]">💡 HINT: {p.hint}</p>
      )}

      <form onSubmit={submit} className="space-y-3">
        <input
          type="text"
          value={val}
          onChange={(e) => setVal(e.target.value)}
          placeholder="ENTER DECRYPTED CODE..."
          className="w-full rounded-xl border border-white/20 bg-black/60 px-4 py-3 font-mono text-sm text-white placeholder-white/30 focus:border-[#00f3ff] focus:outline-none"
        />

        <button
          type="submit"
          className="w-full rounded-xl border border-[#00f3ff]/50 bg-[#00f3ff]/20 py-3 font-display text-xs font-bold uppercase tracking-wider text-[#00f3ff] shadow-lg transition hover:bg-[#00f3ff]/30 active:scale-95"
        >
          DECRYPT
        </button>
      </form>

      {err && (
        <p className="animate-bounce text-center font-mono text-xs font-bold text-[#ff0055]">
          ⚠️ {err}
        </p>
      )}
    </div>
  );
}

export default function Game({ p, onSolve, jam }) {
  if (!p.type) {
    return <RiddleInput p={p} onSolve={onSolve} />;
  }

  const C = { lights: Lights, hack: Hack, echo: Echo, wires: Wires, swipe: Swipe, align: Align, cipher: Cipher }[p.type] || RiddleInput;
  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className={jam ? "jam" : ""}>
        <C p={p} onSolve={onSolve} jam={jam} />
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