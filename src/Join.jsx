import { useEffect, useRef, useState } from "react";
import { signInAnonymously, onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import { PUZZLES } from "./puzzles";
import { Shell, Panel, Btn, Timer, RULES, Modal } from "./ui";
import Game from "./games";
import { sfx } from "./sfx";

const friendly = (e) => {
  const c = String(e?.code || e?.message || e);
  if (c.includes("too-many-requests") || c.includes("quota"))
    return "Too many people are connecting from this Wi-Fi right now. Switch to MOBILE DATA (turn Wi-Fi off) and tap Try again.";
  if (c.includes("network")) return "Network problem. Check your internet and tap Try again.";
  if (c.includes("resource-exhausted")) return "The server is busy. Wait 10 seconds and tap Try again. If it keeps happening, tell the organizers.";
  if (c.includes("permission-denied")) return "Access denied. Reload the page. If it keeps happening, tell the organizers.";
  return "Connection problem (" + c + "). Tap Try again.";
};

function Loading() {
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setSlow(true), 10000); return () => clearTimeout(t); }, []);
  return (
    <Shell>
      <p className="text-center font-mono text-xs text-white/50">INITIALIZING ENCRYPTED SESSION...</p>
      {slow && (
        <Panel className="space-y-3 text-center">
          <p className="font-mono text-xs text-[#ffd700]">Taking too long? Your Wi-Fi may be blocking the game. Try mobile data or reload.</p>
          <Btn onClick={() => location.reload()}>Reload</Btn>
        </Panel>
      )}
    </Shell>
  );
}

const pick = "w-full rounded-xl border p-3.5 text-left font-mono text-sm transition duration-200 active:scale-[0.98] ";

const Moderator = ({ team, r }) => {
  const items = team.feed?.r === r ? team.feed.items : [];
  return items.length ? (
    <Panel className="space-y-2 border-[#00f3ff]/50 bg-black/60">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-[#00f3ff] animate-ping" />
        <p className="font-display text-sm font-bold tracking-wider text-[#00f3ff] uppercase">Moderator Log</p>
      </div>
      <div className="space-y-1.5 pt-1">
        {items.map((m, i) => (
          <p key={i} className="rounded-lg border border-white/5 bg-ink/90 p-2.5 font-mono text-xs text-bone/90 leading-relaxed">
            &gt; {m}
          </p>
        ))}
      </div>
    </Panel>
  ) : null;
};

function Outcome({ win, text }) {
  const [show, setShow] = useState(true);
  useEffect(() => { 
    win ? sfx.win() : sfx.bad(); 
    const t = setTimeout(() => setShow(false), 3800); 
    return () => clearTimeout(t); 
  }, [win]);

  if (!show) return null;
  return (
    <div onClick={() => setShow(false)} className="fixed inset-0 z-50 grid place-items-center bg-black/90 backdrop-blur-md cursor-pointer">
      <div className="pop text-center p-6 space-y-3">
        <p className={"font-display text-6xl font-black tracking-wider uppercase " + (win ? "text-[#ffd700] drop-shadow-[0_0_35px_rgba(255,215,0,0.9)]" : "text-[#ff0055] drop-shadow-[0_0_35px_rgba(255,0,85,0.9)]")}>
          {win ? "VICTORY" : "DEFEAT"}
        </p>
        <p className="font-mono text-base uppercase text-bone/90 tracking-widest">{text}</p>
        <p className="font-mono text-xs text-white/40 pt-4">[ TAP ANYWHERE TO CONTINUE ]</p>
      </div>
    </div>
  );
}

const Rules = ({ open }) => (
  <details open={open} className="cyber-panel-3d cyber-cut rounded-2xl p-4 text-xs font-mono text-bone/80">
    <summary className="cursor-pointer font-bold uppercase tracking-wider text-[#00f3ff]">HOW TO PLAY & SCORING PROTOCOL</summary>
    <ol className="mt-3 list-decimal space-y-2 pl-5 opacity-90 leading-relaxed">
      {RULES.map((r, i) => <li key={i}>{r}</li>)}
    </ol>
  </details>
);

// Next-Level Dramatic Role Reveal HUD Card
function Reveal({ me, game }) {
  const [show, setShow] = useState(false);
  const t = me.role === "traitor";

  return (
    <div className="space-y-5 text-center">
      <div className="cyber-panel-3d cyber-cut p-4 border border-white/10 space-y-1">
        <div className="flex justify-between font-mono text-[11px] text-[#00f3ff]">
          <span>ROUND {game.round} PROTOCOL</span>
          <span>IDENTITY ENCRYPTION ACTIVE</span>
        </div>
        <p className="font-mono text-xs text-white/70">
          PRESS AND HOLD THE DOSSIER CARD TO DECRYPT YOUR SECRET ROLE
        </p>
      </div>

      <button
        className={"noselect cyber-cut relative flex h-72 w-full flex-col items-center justify-center border-2 font-display uppercase tracking-widest transition-all duration-300 shadow-[0_0_60px_rgba(0,0,0,0.9)] " +
          (show 
            ? (t 
                ? "border-[#ff0055] bg-gradient-to-b from-[#ff0055]/30 via-black to-[#ff0055]/40 text-[#ff0055] shadow-[0_0_80px_rgba(255,0,85,0.8)] animate-pulse" 
                : "border-[#00f3ff] bg-gradient-to-b from-[#00f3ff]/20 via-black to-[#00f3ff]/30 text-[#00f3ff] shadow-[0_0_60px_rgba(0,243,255,0.6)]") 
            : "border-white/20 bg-black/80 text-white/40 hover:border-[#00f3ff]/50")}
        onPointerDown={() => { setShow(true); sfx.drop(); }} 
        onPointerUp={() => setShow(false)}
        onPointerLeave={() => setShow(false)} 
        onPointerCancel={() => setShow(false)}
        onContextMenu={(e) => e.preventDefault()}
      >
        {/* Hologram Corner Accents */}
        <div className="absolute top-2 left-2 font-mono text-[10px] text-white/30">[ CONFIDENTIAL ]</div>
        <div className="absolute top-2 right-2 font-mono text-[10px] text-white/30">[ KEEP SCREEN HIDDEN ]</div>

        <div key={show} className="flip space-y-2 p-4">
          {show ? (
            t ? (
              <div className="space-y-3">
                <div className="text-5xl animate-bounce">🗡️</div>
                <h2 className="font-display text-5xl font-black text-[#ff0055] drop-shadow-[0_0_30px_#ff0055]">
                  TRAITOR
                </h2>
                <p className="font-mono text-xs text-[#ff0055] tracking-widest border-t border-[#ff0055]/40 pt-2 uppercase">
                  ⚠ MISSION: SABOTAGE & DECEIVE
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="text-5xl">🛡️</div>
                <h2 className="font-display text-4xl font-black text-[#00f3ff] drop-shadow-[0_0_30px_#00f3ff]">
                  INNOCENT
                </h2>
                <p className="font-mono text-xs text-[#00f3ff] tracking-widest border-t border-[#00f3ff]/40 pt-2 uppercase">
                  ✓ MISSION: SOLVE & EXPOSE
                </p>
              </div>
            )
          ) : (
            <div className="space-y-3">
              <div className="text-4xl opacity-50">🔐</div>
              <p className="font-display text-2xl font-black tracking-widest text-bone/60">
                HOLD TO REVEAL
              </p>
              <p className="font-mono text-[10px] text-white/40 uppercase">RELEASE TOUCH TO HIDE INSTANTLY</p>
            </div>
          )}
        </div>

        <div className="absolute bottom-2 left-0 right-0 font-mono text-[9px] text-white/30 uppercase">
          SECURE ENCRYPTION KEY // AUTHORIZED TOUCH ONLY
        </div>
      </button>

      <p className="font-mono text-xs text-white/60 italic leading-relaxed">
        {t ? "😈 Smile, blend in with your squad, and sabotage their answers without raising suspicion." : "🔍 Solve mini-games accurately and observe who behaves strangely."}
      </p>
    </div>
  );
}

const POWERS = {
  corrupt: ["Corrupt a puzzle", "Wipe the marks of one random puzzle for your whole team this round."],
  frame: ["Forge a vote", "Add 1 forged vote against a teammate.", true],
  steal: ["Steal points", "Take 30 points from a teammate right now.", true],
  shield: ["Shield", "Block one banishment this round."],
};

function Task({ me, team, game, uid }) {
  const r = game.round, pz = PUZZLES[r - 1] || [];
  const saved = me.answers?.["r" + r];
  const [ans, setAns] = useState(saved || pz.map(() => ""));
  const [submitted, setSubmitted] = useState(() => (saved || pz.map(() => "")).map((value) => !!value));
  const [done, setDone] = useState(!!saved);
  const [pickType, setPickType] = useState(null);
  const [ask, setAsk] = useState(null);
  const trait = me.role === "traitor";
  const idx = Object.keys(team.members || {}).sort().indexOf(uid);
  const used = me.used || [], armed = me.power?.r === r ? me.power : null;

  // Typing used to write to Firestore on every keystroke (200 players = tens of thousands of writes).
  // Now we write once the player pauses typing, on submit, or when the task screen closes.
  const pending = useRef(null);
  const saveTimer = useRef(null);
  const [saveState, setSaveState] = useState("idle");
  const flush = () => {
    clearTimeout(saveTimer.current);
    if (!pending.current) return;
    const value = pending.current;
    pending.current = null;
    updateDoc(doc(db, "players", uid), { ["answers.r" + r]: value }).catch(() => {});
  };
  useEffect(() => () => flush(), []);

  const set = (k, v, now) => {
    const next = ans.map((x, i) => (i === k ? v : x));
    setDone(false);
    setAns(next);
    pending.current = next;
    clearTimeout(saveTimer.current);
    if (now) flush(); else saveTimer.current = setTimeout(flush, 1200);
  };
  const submitAnswer = async (k) => {
    const value = String(ans[k] || "").trim();
    if (!value) return;
    const next = ans.map((x, i) => (i === k ? value : x));
    setAns(next);
    setSubmitted((state) => ({ ...state, [k]: true }));
    setDone(true);
    pending.current = null;
    clearTimeout(saveTimer.current);
    setSaveState("saving");
    try {
      await updateDoc(doc(db, "players", uid), { ["answers.r" + r]: next });
      setSaveState("ok");
    } catch { setSaveState("err"); }
  };
  const usePower = async (type, t) => { 
    await updateDoc(doc(db, "players", uid), { power: { r, type, t: t || "" }, used: [...used, type] }); 
    setPickType(null); 
  };

  const solve = async (k) => {
    const nx = ans.map((x, i) => (i === k ? pz[k].answer : x));
    setAns(nx);
    // drop any older typed-answer write so it cannot overwrite the solved mark
    pending.current = null;
    clearTimeout(saveTimer.current);
    setSaveState("saving");
    try {
      await updateDoc(doc(db, "players", uid), { ["answers.r" + r]: nx });
      setDone(true);
      setSaveState("ok");
    } catch { setSaveState("err"); }
  };
  const resave = async () => {
    setSaveState("saving");
    try {
      await updateDoc(doc(db, "players", uid), { ["answers.r" + r]: ans });
      setDone(true);
      setSaveState("ok");
    } catch { setSaveState("err"); }
  };

  const [jam, setJam] = useState(false);
  const lastAt = useRef(null);

  useEffect(() => {
    let to;
    const un = onSnapshot(doc(db, "disrupt", uid), (s) => {
      const d = s.data();
      if (lastAt.current === null) { lastAt.current = d ? d.at : 0; return; }
      if (d && d.at !== lastAt.current && d.r === r) { 
        lastAt.current = d.at; 
        setJam(true); 
        sfx.bad(); 
        clearTimeout(to); 
        to = setTimeout(() => setJam(false), 6000); 
      }
    });
    return () => { un(); clearTimeout(to); };
  }, [uid, r]);

  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const dis = me.dis?.r === r ? me.dis : { n: 0, at: 0, targets: [] };
  const left = 2 - dis.n, cd = Math.max(0, Math.ceil((dis.at + 60000 - now) / 1000));

  const jamTarget = async (t) => {
    const at = Date.now();
    await setDoc(doc(db, "disrupt", t), { r, at, from: uid });
    await updateDoc(doc(db, "players", uid), { dis: { r, n: dis.n + 1, at, targets: [...(dis.targets || []), t] } });
  };

  const puzzles = (
    <div className="space-y-4">
      {pz.map((p, k) => (
        <Panel key={k} className="space-y-3">
          <div className="flex justify-between font-mono text-xs text-[#00f3ff] uppercase">
            <span>Puzzle {k + 1} of {pz.length}</span>
            <span>{p.parts ? "Teamwork Required" : "Solo Task"}</span>
          </div>
          <p className="whitespace-pre-line font-body text-sm text-bone">{p.q}</p>
          {p.parts && (
            <div className="rounded-xl border border-[#00f3ff]/40 bg-black/60 p-3 font-mono text-xs text-[#00f3ff]">
              <b>[ YOUR SECRET CLUE ]:</b> {p.parts[idx % 3]}
            </div>
          )}
          {p.type ? (
            ans[k] === p.answer ? (
              <div className="rounded-xl border border-[#00f3ff]/60 bg-[#00f3ff]/10 p-3 text-center font-mono font-bold text-[#00f3ff] uppercase">
                ✓ TASK SOLVED · +40 PTS (credited when the task timer ends)
              </div>
            ) : (
              <Game p={p} jam={jam} storeKey={uid + "-r" + r + "-p" + k} onSolve={() => solve(k)} />
            )
          ) : p.options ? (
            <div className="space-y-2">
              {p.options.map((o) => (
                <button 
                  key={o} 
                  onClick={() => set(k, o, true)}
                  className={pick + (ans[k] === o ? "border-[#00f3ff] bg-[#00f3ff]/20 font-bold text-[#00f3ff]" : "border-white/10 bg-black/40 text-bone hover:border-white/20")}
                >
                  {o}
                </button>
              ))}
            </div>
          ) : submitted[k] ? (
            <div className="rounded-xl border border-[#00f3ff]/40 bg-[#00f3ff]/10 p-3 font-mono text-sm text-[#00f3ff]">
              Submitted: {ans[k]}
            </div>
          ) : (
            <div className="space-y-2">
              <input 
                value={ans[k]} 
                onChange={(e) => set(k, e.target.value)} 
                placeholder="Type your answer"
                className="w-full rounded-xl border border-white/20 bg-black/50 p-3 font-mono text-sm text-bone focus:border-[#00f3ff] focus:outline-none" 
              />
              <Btn onClick={() => submitAnswer(k)}>SUBMIT ANSWER</Btn>
            </div>
          )}
          {p.hint && <p className="font-mono text-[11px] text-white/50 italic">Hint: {p.hint}</p>}
        </Panel>
      ))}
      {saveState === "saving" && <p className="text-center font-mono text-xs text-[#ffd700]">SAVING…</p>}
      {saveState === "err" && (
        <div className="space-y-2 rounded-xl border border-[#ff0055]/60 bg-[#ff0055]/10 p-3 text-center font-mono text-xs text-[#ff0055]">
          SAVE FAILED. Check your internet, then tap retry so your points are not lost.
          <button type="button" onClick={resave} className="mt-2 block w-full rounded-lg border border-[#ff0055]/60 py-2 font-bold uppercase">Retry save</button>
        </div>
      )}
      <Btn onClick={resave}>
        {done ? "SOLUTIONS LOCKED IN (TAP TO RESEND)" : "LOCK IN SOLUTIONS"}
      </Btn>
    </div>
  );

  return (
    <div className="space-y-4">
      {ask && (
        <Modal 
          title={POWERS[ask.type][0]} 
          text={POWERS[ask.type][1] + (ask.t ? " Target: " + team.members[ask.t] + "." : "") + " Queue this power for round " + r + "?"} 
          onOk={() => { usePower(ask.type, ask.t); setAsk(null); }} 
          onCancel={() => setAsk(null)} 
        />
      )}
      <Timer endsAt={game.endsAt} dur={game.dur} />
      
      {trait && (
        <Panel className="space-y-3 border-[#ff0055]/70 bg-black/80 glow-red">
          <div className="flex items-center justify-between border-b border-[#ff0055]/30 pb-2">
            <span className="font-display text-base font-black text-[#ff0055] tracking-wider uppercase">Shadow Console 😈</span>
            <span className="font-mono text-[10px] text-[#ff0055]/70 uppercase">[ CONFIDENTIAL ]</span>
          </div>
          <p className="font-mono text-xs text-bone/90">
            Round {r} of {PUZZLES.length}. Trigger 1 sabotage operation per round. Your operations execute quietly when the task ends.
          </p>
          
          {armed ? (
            <div className="rounded-xl border border-[#ff0055]/60 bg-[#ff0055]/10 p-3 font-mono text-xs text-[#ff0055]">
              QUEUED ACTION: <b>{POWERS[armed.type][0]}</b>{armed.t ? " on " + team.members[armed.t] : ""}
            </div>
          ) : pickType ? (
            <div className="space-y-2">
              <p className="font-mono text-xs text-[#ff0055]">Choose target teammate:</p>
              {Object.entries(team.members || {}).filter(([i]) => i !== uid).map(([i, n]) => (
                <button key={i} onClick={() => setAsk({ type: pickType, t: i })} className={pick + "border-[#ff0055]/60 bg-[#ff0055]/10 text-[#ff0055]"}>
                  {n}
                </button>
              ))}
              <button className="font-mono text-xs text-white/50 underline" onClick={() => setPickType(null)}>Cancel</button>
            </div>
          ) : (
            <div className="space-y-2">
              {Object.entries(POWERS).map(([k, [n, d, tg]]) => used.includes(k) ? (
                <div key={k} className="rounded-xl border border-white/10 p-3 font-mono text-xs line-through opacity-30">
                  {n} (USED)
                </div>
              ) : (
                <button key={k} className={pick + "border-[#ff0055]/60 bg-[#ff0055]/10 hover:bg-[#ff0055]/20"} onClick={() => (tg ? setPickType(k) : setAsk({ type: k }))}>
                  <b className="text-[#ff0055] uppercase">{n}</b><br />
                  <span className="font-sans text-xs text-bone/80">{d}</span>
                </button>
              ))}
            </div>
          )}

          <div className="space-y-2 border-t border-[#ff0055]/30 pt-3">
            <p className="font-display text-xs font-bold text-[#ff0055] uppercase tracking-wider">Interference Frequency</p>
            <p className="font-mono text-[11px] text-white/60">
              Jam a teammate's terminal for 6s. Uses left: {left}
            </p>
            <div className="space-y-1.5">
              {Object.entries(team.members || {}).filter(([i]) => i !== uid).map(([i, n]) => (
                <button 
                  key={i} 
                  disabled={left <= 0 || cd > 0} 
                  onClick={() => jamTarget(i)} 
                  className={pick + "border-[#ff0055]/50 bg-black/60 text-[#ff0055] disabled:opacity-30"}
                >
                  ⚡ JAM {n} {cd > 0 && left > 0 ? `(${cd}s COOLDOWN)` : ""}
                </button>
              ))}
            </div>
          </div>
        </Panel>
      )}

      {trait ? (
        <details className="cyber-panel-3d cyber-cut rounded-2xl p-4">
          <summary className="cursor-pointer font-mono text-xs font-bold uppercase text-white/70">
            View Mini-Games (Optional for Traitor)
          </summary>
          <div className="mt-4">{puzzles}</div>
        </details>
      ) : puzzles}
    </div>
  );
}

function Vote({ me, team, game, uid }) {
  const cur = me.vote?.r === game.round ? me.vote.t : null;
  return (
    <div className="space-y-4">
      <Timer endsAt={game.endsAt} dur={game.dur} />
      <div className="text-center">
        <h2 className="font-display text-2xl font-black text-[#00f3ff] uppercase tracking-widest">CAST YOUR VOTE</h2>
        <p className="font-mono text-xs text-white/60 pt-1">Select the player you suspect of being the Traitor.</p>
      </div>

      <div className="space-y-2">
        {Object.entries(team.members || {}).filter(([i]) => i !== uid).map(([i, n]) => (
          <button 
            key={i} 
            onClick={() => updateDoc(doc(db, "players", uid), { vote: { r: game.round, t: i } })}
            className={pick + (cur === i ? "border-[#ff0055] bg-[#ff0055]/20 font-bold text-[#ff0055] glow-red" : "border-white/10 bg-panel text-bone hover:border-white/20")}
          >
            <div className="flex items-center justify-between">
              <span>{n}</span>
              {cur === i && <span className="font-mono text-xs font-bold uppercase">✓ VOTED TARGET</span>}
            </div>
          </button>
        ))}
      </div>
      <p className="font-mono text-[11px] text-center text-white/50">
        Incorrect votes carry point penalties. Votes are locked when the timer expires.
      </p>
    </div>
  );
}

export default function Join({ code }) {
  const [uid, setUid] = useState(null);
  const [team, setTeam] = useState(undefined);
  const [me, setMe] = useState(undefined);
  const [game, setGame] = useState(null);
  const [name, setName] = useState("");
  const [typed, setTyped] = useState("");
  const [err, setErr] = useState("");        // connection / sign-in problems (full screen, with retry)
  const [formErr, setFormErr] = useState(""); // registration form problems (shown inside the form)

  useEffect(() => {
    if (!code) return;
    return onAuthStateChanged(auth, (u) => {
      if (u) setUid(u.uid);
      else signInAnonymously(auth).catch((e) => setErr(friendly(e)));
    });
  }, [code]);

  useEffect(() => {
    if (!uid) return;
    const bad = (e) => setErr(friendly(e));
    const u = [
      onSnapshot(doc(db, "teams", code), (s) => setTeam(s.exists() ? s.data() : null), bad),
      onSnapshot(doc(db, "players", uid), (s) => setMe(s.exists() ? s.data() : null), bad),
      onSnapshot(doc(db, "game", "state"), (s) => { setErr(""); setGame(s.data() || { phase: "lobby" }); }, bad),
    ];
    return () => u.forEach((f) => f());
  }, [uid, code]);

  useEffect(() => {
    const on = me?.role === "traitor" && game && game.phase !== "lobby" && game.phase !== "end";
    document.body.classList.toggle("evil", !!on);
    return () => document.body.classList.remove("evil");
  }, [me?.role, game?.phase]);

  const inputStyle = "w-full rounded-xl border-2 border-[#00f3ff]/50 bg-black/90 p-4 font-mono text-center text-lg uppercase tracking-[0.2em] text-[#00f3ff] shadow-[0_0_20px_rgba(0,243,255,0.2)] focus:border-[#00f3ff] focus:ring-2 focus:ring-[#00f3ff] focus:outline-none transition-all";

  if (!code)
    return (
      <Shell>
        <Panel className="space-y-6 text-center">
          <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-3 font-mono text-[11px] text-[#00f3ff]">
            <span>[ ACCESS PROTOCOL ]</span>
            <span>LEVEL // OPERATIVE</span>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-xl font-bold uppercase text-white tracking-wider">ENTER SQUAD ACCESS CODE</h2>
            <p className="font-mono text-xs text-white/60">Input 6-digit squad passkey from main host hall (e.g. TH-4821):</p>
          </div>

          <div className="space-y-3">
            <input 
              value={typed} 
              onChange={(e) => setTyped(e.target.value)} 
              placeholder="TH-0000" 
              maxLength={10} 
              className={inputStyle} 
            />
            <p className="font-mono text-[10px] text-white/40 uppercase">PRESS CONNECT WHEN SQUAD PASSKEY IS VERIFIED</p>
          </div>

          <Btn onClick={() => typed && (location.hash = "#/join/" + typed.trim().toUpperCase())}>
            CONNECT TO SQUAD
          </Btn>
        </Panel>
      </Shell>
    );

  if (err)
    return (
      <Shell>
        <Panel className="space-y-4">
          <p className="font-mono text-xs leading-relaxed text-[#ff0055]">{err}</p>
          <Btn onClick={() => location.reload()}>Try again</Btn>
        </Panel>
      </Shell>
    );
  if (!uid || team === undefined || me === undefined || !game) return <Loading />;
  if (team === null) return <Shell><Panel><p className="font-mono text-xs text-[#ff0055]">INVALID SQUAD CODE. PLEASE VERIFY CODE.</p></Panel></Shell>;

  async function join() {
    const n = name.trim();
    if (n.length < 2) return setFormErr("Name must be at least 2 characters.");
    try {
      await updateDoc(doc(db, "teams", code), { ["members." + uid]: n });
      await setDoc(doc(db, "players", uid), { name: n, teamId: code, role: null, score: 0, wasTraitor: false, ready: false });
      setFormErr("");
    } catch (e) {
      setFormErr(String(e?.code).includes("permission-denied")
        ? "Could not join: this squad is full (max 5) or already locked. Ask the organizers for another squad code."
        : "Could not join. Check your internet and try again.");
    }
  }

  if (me === null)
    return (
      <Shell>
        <Panel className="space-y-5">
          <div className="flex items-center justify-between border-b border-[#00f3ff]/20 pb-3 font-mono text-[11px] text-[#00f3ff]">
            <span>SQUAD ASSIGNED: <b className="text-[#ffd700]">{code}</b></span>
            <span>REGISTRATION</span>
          </div>
          <p className="font-mono text-xs text-white/70">Enter operative alias for squad identification:</p>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="OPERATIVE ALIAS" maxLength={20} className={inputStyle} />
          {formErr && <p className="font-mono text-xs text-[#ff0055]">{formErr}</p>}
          <Btn onClick={join}>REGISTER OPERATIVE</Btn>
        </Panel>
      </Shell>
    );

  if (me.teamId !== code)
    return (
      <Shell>
        <Panel className="space-y-4">
          <p className="font-mono text-xs text-white/70">Assigned to Squad <b className="text-[#00f3ff]">{me.teamId}</b>.</p>
          <Btn onClick={() => (location.hash = "#/join/" + me.teamId)}>OPEN SQUAD CONSOLE</Btn>
        </Panel>
      </Shell>
    );

  const ph = game.phase, r = game.round;
  const score = (
    <div className="cyber-panel-3d flex justify-between rounded-xl p-3 font-mono text-xs border border-white/10">
      <span className="text-white/60">YOUR CUMULATIVE SCORE</span>
      <b className="text-[#00f3ff] text-sm">{me.score} PTS</b>
    </div>
  );

  if (ph === "end")
    return (
      <Shell>
        <Panel className="space-y-3 text-center glow-gold">
          <p className="font-display text-3xl font-black text-[#00f3ff] uppercase">GAME OVER</p>
          <p className="font-mono text-xs text-white/60">FINAL OPERATIVE SCORE</p>
          <p className="font-display text-6xl font-black text-bone">{me.score}</p>
          <p className="font-mono text-xs text-white/40">Check main hall display for podium rankings.</p>
        </Panel>
      </Shell>
    );

  if (ph !== "lobby" && !me.role)
    return <Shell><Panel><p className="font-mono text-xs text-white/60">OPERATION IN PROGRESS. STANDBY FOR NEXT ROUND.</p></Panel></Shell>;

  if (ph === "reveal") return <Shell><Reveal me={me} game={game} />{score}<Rules /></Shell>;
  if (ph === "task") return <Shell><Task me={me} team={team} game={game} uid={uid} />{score}</Shell>;

  if (ph === "discuss") {
    const t = team.task?.r === r ? team.task : null;
    const n = me.got?.r === r ? me.got.n : 0;
    return (
      <Shell>
        <Timer endsAt={game.endsAt} dur={game.dur} />
        <Moderator team={team} r={r} />
        <Panel className="text-center space-y-2">
          <p className="font-mono text-xs text-white/60 uppercase">SOLVED MINI-GAMES</p>
          <p className="font-display text-5xl font-black text-[#00f3ff]">{n} / {t ? t.total : 3}</p>
          <p className="font-mono text-xs text-white/50">+40 Points per confirmed solution</p>
        </Panel>
        <p className="font-mono text-xs text-center text-white/70 leading-relaxed">
          Debrief with your teammates. Cross-verify answers before voting starts.
        </p>
        {score}
      </Shell>
    );
  }

  if (ph === "vote") return <Shell><Vote me={me} team={team} game={game} uid={uid} />{score}</Shell>;

  if (ph === "result") {
    const res = team.result?.r === r ? team.result : null, last = me.last?.r === r ? me.last : null;
    const tr = me.role === "traitor";
    return (
      <Shell>
        {res && <Outcome key={r} win={tr ? !res.caught : res.caught} text={tr ? (res.caught ? "YOU WERE EXPOSED AND BANISHED." : "YOU STAYED HIDDEN IN THE SHADOWS.") : (res.caught ? "THE TRAITOR WAS IDENTIFIED!" : "THE TRAITOR ESCAPED UNTOUCHED.")} />}
        <Moderator team={team} r={r} />
        {last && (
          <Panel className="space-y-2 border-[#00f3ff]/30">
            <p className="font-display text-base font-bold text-[#00f3ff] uppercase">ROUND {r} BREAKDOWN</p>
            <div className="space-y-1.5 border-t border-white/10 pt-2 font-mono text-xs">
              {last.lines.map((l, i) => (
                <div key={i} className="flex justify-between gap-3 text-white/80">
                  <span>{l.t}</span>
                  {l.p !== null && <b className={l.p < 0 ? "text-[#ff0055]" : "text-[#00f3ff]"}>{l.p > 0 ? "+" : ""}{l.p}</b>}
                </div>
              ))}
            </div>
            <div className="flex justify-between border-t border-white/10 pt-2 font-mono font-bold text-sm">
              <span>ROUND DELTA</span>
              <span className={last.delta < 0 ? "text-[#ff0055]" : "text-[#00f3ff]"}>{last.delta >= 0 ? "+" : ""}{last.delta}</span>
            </div>
          </Panel>
        )}
        {score}
        <p className="font-mono text-xs text-center text-white/50">Host will trigger next phase momentarily.</p>
      </Shell>
    );
  }

  const members = Object.values(team.members || {});
  return (
    <Shell>
      <Panel className="space-y-3">
        <div className="flex justify-between font-mono text-xs">
          <span>SQUAD: <b className="text-[#00f3ff]">{code}</b></span>
          <span>ALIAS: <b>{me.name}</b></span>
        </div>
        <div className="rounded-xl border border-white/10 bg-black/50 p-2">
          <ul className="divide-y divide-white/5 font-mono text-xs">
            {members.map((m, i) => (
              <li key={i} className="p-2.5 flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#00f3ff]" />
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="font-mono text-[11px] text-white/50">{members.length} Operatives Ready (3-5 required per squad)</p>
        <Btn 
          onClick={() => updateDoc(doc(db, "players", uid), { ready: !me.ready })}
          className={me.ready ? "!bg-black/80 !text-[#00f3ff] border border-[#00f3ff]" : ""}
        >
          {me.ready ? "✓ READY FOR DEPLOYMENT (CANCEL)" : "MARK AS READY"}
        </Btn>
      </Panel>
      <Rules open />
    </Shell>
  );
}