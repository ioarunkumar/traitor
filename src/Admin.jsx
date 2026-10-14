import { memo, useEffect, useRef, useState } from "react";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut } from "firebase/auth";
import { collection, doc, getDocs, increment, onSnapshot, writeBatch } from "firebase/firestore";
import { QRCodeSVG } from "qrcode.react";
import { auth, db } from "./firebase";
import { PUZZLES, ok } from "./puzzles";
import { Modal } from "./ui";
import PrintRooms from "./print-rooms/PrintRooms";

const QR = memo(({ value }) => <QRCodeSVG value={value} size={76} />);

const DUR = { reveal: 60, task: 1200, discuss: 180, vote: 180 };

export default function Admin() {
  const [user, setUser] = useState(undefined);
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState({});
  const [game, setGame] = useState({ phase: "lobby", round: 0 });
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [n, setN] = useState(20);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState(null);

  useEffect(() => onAuthStateChanged(auth, (u) => setUser(u && u.email ? u : null)), []);
  useEffect(() => {
    if (!user) return;
    const u = [
      onSnapshot(collection(db, "teams"), (s) => setTeams(s.docs.map((d) => d.data()).sort((a, b) => a.createdAt - b.createdAt))),
      onSnapshot(collection(db, "players"), (s) => setPlayers(Object.fromEntries(s.docs.map((d) => [d.id, d.data()])))),
      onSnapshot(doc(db, "game", "state"), (s) => setGame(s.exists() ? s.data() : { phase: "lobby", round: 0 })),
    ];
    return () => u.forEach((f) => f());
  }, [user]);

  const r = game.round || 0, ph = game.phase;
  const ids = (t) => Object.keys(t.members || {}).filter((i) => players[i]);
  const state = (phase, round) => { const s = phase === "result" && round >= PUZZLES.length ? 45 : DUR[phase]; return { phase, round, endsAt: s ? Date.now() + s * 1000 : null, dur: s || null }; };
  // --- phase timer -------------------------------------------------------------------------
  // One phase change may run only once (timer + SKIP button + double clicks used to be able to
  // score a round twice). If a run fails (network, quota) it is retried a few seconds later.
  const running = useRef(false);
  const ranKey = useRef("");
  const retryAt = useRef(0);
  const tick = useRef(() => {});
  tick.current = () => {
    if (!game.endsAt || Date.now() < game.endsAt || Date.now() < retryAt.current) return;
    advance();
  };
  useEffect(() => {
    // A Web Worker timer keeps ticking even when this tab is in the background (normal timers get throttled).
    let worker;
    try {
      worker = new Worker(URL.createObjectURL(new Blob(["setInterval(()=>postMessage(0),700)"], { type: "text/javascript" })));
      worker.onmessage = () => tick.current();
    } catch {}
    const t = setInterval(() => tick.current(), 700);
    return () => { worker?.terminate(); clearInterval(t); };
  }, []);
  // keep the laptop screen awake while the admin desk is open
  useEffect(() => {
    let lock;
    const get = async () => { try { lock = await navigator.wakeLock?.request("screen"); } catch {} };
    get();
    const vis = () => { if (document.visibilityState === "visible") get(); };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); lock?.release?.().catch(() => {}); };
  }, []);

  async function createTeams() {
    const taken = new Set(teams.map((t) => t.code));
    const b = writeBatch(db);
    for (let i = 0; i < n; i++) {
      let c;
      do c = "TH-" + Math.floor(1000 + Math.random() * 9000); while (taken.has(c));
      taken.add(c);
      b.set(doc(db, "teams", c), { code: c, locked: false, members: {}, createdAt: Date.now() + i });
    }
    await b.commit();
    setMsg(n + " squad slots generated.");
  }

  async function startRound(round) {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    try { await doStartRound(round); }
    catch (e) { setMsg("Error: " + e.message); }
    running.current = false;
    setBusy(false);
  }

  async function doStartRound(round) {
    const b = writeBatch(db);
    for (const t of teams) {
      const m = ids(t);
      if (!m.length) continue;
      let pool = m.filter((i) => !players[i].wasTraitor);
      const reset = !pool.length;
      if (reset) pool = m;
      const tr = pool[Math.floor(Math.random() * pool.length)];
      m.forEach((i) => {
        const up = { role: i === tr ? "traitor" : "innocent" };
        if (i === tr) up.wasTraitor = true; else if (reset) up.wasTraitor = false;
        b.update(doc(db, "players", i), up);
      });
      b.update(doc(db, "teams", t.code), { locked: true });
    }
    b.set(doc(db, "game", "state"), state("reveal", round));
    await b.commit();
  }

  async function endTask() {
    const b = writeBatch(db), pz = PUZZLES[r - 1] || [];
    for (const t of teams) {
      const m = ids(t);
      if (!m.length) continue;
      const tr = m.find((i) => players[i].role === "traitor");
      const pw = tr && players[tr].power?.r === r ? players[tr].power : null;
      const bad = pw?.type === "corrupt" ? Math.floor(Math.random() * pz.length) : -1;
      const right = (i, k) => ok(players[i].answers?.["r" + r]?.[k], pz[k].acceptedAnswers || pz[k].answer);
      const counted = (i, k) => k !== bad && right(i, k);
      const solved = pz.filter((_, k) => m.filter((i) => counted(i, k)).length >= Math.ceil(m.length / 2)).length;
      m.forEach((i) => b.update(doc(db, "players", i), { got: { r, n: pz.filter((_, k) => counted(i, k)).length, lost: bad >= 0 && right(i, bad) ? 1 : 0 } }));
      const items = ["Task result: " + solved + " of " + pz.length + " puzzles counted."];
      if (bad >= 0) items.push("Puzzle " + (bad + 1) + " was corrupted. Nobody earns marks for it this round.");
      let steal = null;
      if (pw?.type === "steal" && players[pw.t]) {
        steal = { r, from: pw.t, to: tr };
        b.update(doc(db, "players", pw.t), { score: increment(-30) });
        b.update(doc(db, "players", tr), { score: increment(30) });
        items.push(players[pw.t].name + " had 30 points stolen by someone at the table.");
      }
      const dis = tr && players[tr].dis?.r === r ? players[tr].dis : null;
      if (dis) { const cnt = {}; (dis.targets || []).forEach((x) => (cnt[x] = (cnt[x] || 0) + 1)); items.push("Someone jammed signals: " + Object.entries(cnt).map(([x, c]) => (players[x]?.name || "?") + " x" + c).join(", ") + "."); }
      if (pw && !["corrupt", "steal"].includes(pw.type)) items.push("The moderator detected hidden activity this round.");
      if (!pw && !dis) items.push("No tampering was detected this round.");
      b.update(doc(db, "teams", t.code), { task: { r, solved, total: pz.length }, feed: { r, items }, steal });
    }
    b.set(doc(db, "game", "state"), state("discuss", r));
    await b.commit();
  }

  async function scoreRound() {
    const b = writeBatch(db);
    for (const t of teams) {
      const m = ids(t);
      if (!m.length) continue;
      const traitor = m.find((i) => players[i].role === "traitor");
      const pw = traitor && players[traitor].power?.r === r ? players[traitor].power : null;
      const real = {};
      m.forEach((i) => { const v = players[i].vote; if (v?.r === r) real[v.t] = (real[v.t] || 0) + 1; });
      const tally = { ...real };
      const forged = pw?.type === "frame" && players[pw.t] ? pw.t : null;
      if (forged) tally[forged] = (tally[forged] || 0) + 1;
      const top = Math.max(0, ...Object.values(tally));
      const lead = Object.keys(tally).filter((i) => tally[i] === top);
      let banished = top > 0 && lead.length === 1 ? lead[0] : null, saved = false;
      if (pw?.type === "shield" && banished === traitor) { banished = null; saved = true; }
      const caught = !!banished && banished === traitor;
      const st = t.steal?.r === r ? t.steal : null;
      const jams = traitor && players[traitor].dis?.r === r ? players[traitor].dis.n : 0;
      m.forEach((i) => {
        const p = players[i], v = p.vote?.r === r ? p.vote.t : null, n = p.got?.r === r ? p.got.n : 0;
        const L = [{ t: "Puzzles solved (" + n + " x 40)", p: 40 * n }];
        if (p.role === "traitor") {
          if (caught) L.push({ t: "You were banished: no survival bonus", p: 0 }, { t: "You were banished", p: -40 }); else L.push({ t: "You stayed hidden", p: 150 });
          if (pw) {
            const name = players[pw.t]?.name;
            L.push({ p: null, t: pw.type === "frame" ? "Forge a vote on " + name + ": " + (banished === forged ? "it worked, they were banished" : "they survived the vote")
              : pw.type === "shield" ? (saved ? "Shield: it saved you from banishment" : "Shield: it was not needed")
              : pw.type === "steal" ? "Steal on " + name + ": " + (caught ? "undone because you were caught" : "it worked")
              : "Corrupt: one puzzle was wiped for your team" });
          }
          if (jams) L.push({ t: "Interference: you jammed " + jams + " screen(s)", p: null });
          if (st && i === st.to) { L.push({ t: "Points stolen from " + players[st.from].name, p: 30, pre: 1 }); if (caught) L.push({ t: "Caught: stolen points returned", p: -30 }); }
        } else {
          L.push(v ? (v === traitor ? { t: "You voted for the traitor", p: 150 } : { t: "Wrong vote", p: -20 }) : { t: "No vote cast", p: 0 });
          if (banished === i) L.push({ t: "You were banished", p: -40 });
          if (st && i === st.from) { L.push({ t: "Someone stole points from you", p: -30, pre: 1 }); if (caught) L.push({ t: "Traitor caught: stolen points returned", p: 30 }); }
          if (caught && p.got?.r === r && p.got.lost) L.push({ t: "Traitor caught: corrupted marks returned", p: 40 * p.got.lost });
        }
        const sum = (f) => L.reduce((s, l) => s + (l.p && f(l) ? l.p : 0), 0);
        b.update(doc(db, "players", i), { cv: increment(p.role !== "traitor" && v && v === traitor ? 1 : 0), score: increment(sum((l) => !l.pre)), last: { r, delta: sum(() => true), lines: L.map(({ t, p }) => ({ t, p })) } });
      });
      const names = Object.entries(real).map(([i, c]) => players[i].name + " " + c).join(", ") || "no votes";
      const items = (t.feed?.r === r ? t.feed.items : []).concat(["Votes cast: " + names + "."]);
      if (forged) items.push("A forged vote was added against " + players[forged].name + ".");
      if (saved) items.push("A shield absorbed the banishment. Nobody left the table.");
      else if (!banished) items.push("The vote ended in a tie. Nobody was banished.");
      else items.push(players[banished].name + " was banished and was " + (players[banished].role === "traitor" ? "THE TRAITOR" : "innocent") + ".");
      items.push(caught ? "The traitor is caught. Everything taken from the team this round is returned." : "The traitor is still hiding among you.");
      b.update(doc(db, "teams", t.code), { result: { r, hung: !banished, caught }, feed: { r, items } });
    }
    b.set(doc(db, "game", "state"), state("result", r));
    await b.commit();
  }

  async function advance() {
    if (running.current) return;
    const key = ph + ":" + r + ":" + (game.endsAt || 0);
    if (ranKey.current === key) return;
    running.current = true;
    ranKey.current = key;
    setBusy(true);
    try {
      if (ph === "lobby") await doStartRound(1);
      else if (ph === "reveal") await writeBatchState("task");
      else if (ph === "task") await endTask();
      else if (ph === "discuss") await writeBatchState("vote");
      else if (ph === "vote") await scoreRound();
      else if (ph === "result" && r >= PUZZLES.length) await writeBatchState("end");
    } catch (e) {
      ranKey.current = "";
      retryAt.current = Date.now() + 4000;
      setMsg("Error: " + e.message + " (retrying automatically in 4s)");
    }
    running.current = false;
    setBusy(false);
  }
  async function writeBatchState(p) { const b = writeBatch(db); b.set(doc(db, "game", "state"), state(p, r)); await b.commit(); }

  function resetLobby() { setModal({ title: "Reset to lobby", text: "Roles are cleared and everyone returns to the lobby. Scores are kept.", ok: doReset }); }
  async function doReset() {
    const b = writeBatch(db);
    teams.forEach((t) => b.update(doc(db, "teams", t.code), { locked: false }));
    Object.keys(players).forEach((i) => b.update(doc(db, "players", i), { role: null, ready: false }));
    b.set(doc(db, "game", "state"), { phase: "lobby", round: 0 });
    await b.commit();
  }

  function wipeAll() { setModal({ title: "Wipe Firebase data", text: "This permanently deletes all teams, players and game data.", need: "DELETE", ok: doWipe }); }
  async function doWipe() {
    setMsg("Deleting...");
    try {
      for (const name of ["players", "teams", "game", "disrupt"]) {
        const snap = await getDocs(collection(db, name));
        for (let i = 0; i < snap.docs.length; i += 400) {
          const b = writeBatch(db);
          snap.docs.slice(i, i + 400).forEach((d) => b.delete(d.ref));
          await b.commit();
        }
      }
      setGame({ phase: "lobby", round: 0 });
      setMsg("Firebase is clean.");
    } catch (e) { setMsg("Delete failed: " + e.message); }
  }

  const boxStyle = "rounded-xl border-2 border-[#00f3ff]/40 bg-black/80 p-3 font-mono text-sm text-[#00f3ff] focus:border-[#00f3ff] focus:outline-none";
  const btnPrimary = "pulse-btn cyber-cut relative bg-gradient-to-r from-[#00f3ff] via-[#00b8d4] to-[#00f3ff] px-6 py-3 font-display text-sm font-black tracking-widest text-[#020409] shadow-[0_0_30px_rgba(0,243,255,0.5)] transition hover:brightness-125 active:scale-95 disabled:opacity-40";
  const btnSecondary = "cyber-cut border border-[#00f3ff]/50 bg-[#00f3ff]/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#00f3ff] hover:bg-[#00f3ff]/20 active:scale-95";
  const btnDanger = "cyber-cut border border-[#ff0055]/50 bg-[#ff0055]/10 px-4 py-2.5 font-mono text-xs uppercase tracking-wider text-[#ff0055] hover:bg-[#ff0055]/20 active:scale-95";

  if (user === undefined) return <p className="p-8 font-mono text-xs text-[#00f3ff] animate-pulse">AUTHENTICATING COMMAND SESSION...</p>;
  if (!user)
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6">
        <div className="cyber-panel-3d cyber-cut space-y-5 p-8 border border-[#00f3ff]/40 text-center">
          <div className="space-y-1">
            <h1 className="glitch-title font-display text-3xl font-black text-[#00f3ff] uppercase tracking-widest">COMMAND LOGIN</h1>
            <p className="font-mono text-xs text-white/50 uppercase">[ Event Master Terminal ]</p>
          </div>
          <div className="space-y-3">
            <input className={boxStyle + " w-full"} placeholder="Master Email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <input className={boxStyle + " w-full"} type="password" placeholder="Passkey" value={pw} onChange={(e) => setPw(e.target.value)} />
          </div>
          <button className={btnPrimary + " w-full"} onClick={() => signInWithEmailAndPassword(auth, email, pw).catch(() => setMsg("Access Denied. Check credentials."))}>
            AUTHENTICATE SESSION
          </button>
          {msg && <p className="font-mono text-xs text-[#ff0055]">&gt; {msg}</p>}
        </div>
      </main>
    );

  const list = Object.values(players).sort((a, b) => b.score - a.score || (b.cv || 0) - (a.cv || 0));
  const readyN = list.filter((p) => p.ready).length;
  const answered = list.filter((p) => p.answers?.["r" + r]).length;
  const voted = list.filter((p) => p.vote?.r === r).length;
  const sabN = list.filter((p) => p.power?.r === r).length;

  if (location.hash.startsWith("#/admin/print-rooms")) {
    return <PrintRooms teams={teams} />;
  }

  if (ph === "end")
    return (
      <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-6 p-6 text-center z-20">
        <h1 className="glitch-title font-display text-6xl font-black text-[#ffd700] uppercase tracking-widest drop-shadow-[0_0_35px_rgba(255,215,0,0.8)]">PODIUM VICTORS</h1>
        <div className="space-y-4">
          {list.slice(0, 3).map((p, i) => (
            <div key={i} className={"cyber-panel-3d cyber-cut p-6 transition-all " + (i === 0 ? "border-2 border-[#ffd700] bg-[#ffd700]/10 scale-105 shadow-[0_0_40px_rgba(255,215,0,0.3)]" : "border border-white/10")}>
              <p className="font-mono text-xs uppercase text-[#ffd700]">{["1st Place Champion", "2nd Place Runner-up", "3rd Place Podium"][i]}</p>
              <p className="font-display text-4xl font-black text-white pt-1">{p.name}</p>
              <p className="font-mono text-2xl font-bold text-[#00f3ff] pt-2">{p.score} Points</p>
            </div>
          ))}
        </div>
        <button className="font-mono text-xs uppercase underline text-white/50 hover:text-white pt-4" onClick={() => writeBatchState("result")}>RETURN TO SCOREBOARD</button>
      </main>
    );

  return (
    <main className="relative mx-auto max-w-6xl space-y-6 p-4 sm:p-6 z-20">
      {modal && <Modal title={modal.title} text={modal.text} need={modal.need} onOk={() => { modal.ok(); setModal(null); }} onCancel={() => setModal(null)} />}
      
      {/* Top Header Controls */}
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#00f3ff]/30 pb-4">
        <div>
          <h1 className="glitch-title font-display text-3xl font-black text-[#00f3ff] uppercase tracking-widest">COMMAND CONTROL DESK</h1>
          <p className="font-mono text-xs text-white/50 uppercase">Traitor Hunt Event Master Operations</p>
          <p className="font-mono text-[11px] text-[#ffd700]">Keep this tab open, plugged in and do not close the laptop lid. Phases advance from this screen.</p>
        </div>
        <div className="flex items-center gap-4 font-mono text-xs">
          <a className="underline text-[#00f3ff] hover:text-white" href="#/rules" target="_blank">Rules Window</a>
          <button className="underline text-[#ff0055] hover:text-white" onClick={() => signOut(auth)}>Sign Out</button>
        </div>
      </header>

      {/* Main Orchestration Deck */}
      <section className="cyber-panel-3d cyber-cut space-y-5 p-6 border border-[#00f3ff]/40">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-3 font-mono text-xs">
          <div>
            CURRENT PHASE: <b className="text-[#00f3ff] uppercase font-bold text-sm">{ph}</b> (ROUND {r})
          </div>
          <div className="flex flex-wrap gap-4 text-white/80">
            <span>OPERATIVES: <b className="text-[#00f3ff]">{list.length}</b></span>
            <span>SQUADS: <b className="text-[#00f3ff]">{teams.length}</b></span>
            {ph === "lobby" && <span>READY: <b className="text-[#ffd700]">{readyN}</b></span>}
            {ph === "task" && <span>SOLVED: <b className="text-[#00f3ff]">{answered}</b> | SABOTAGES: <b className="text-[#ff0055]">{sabN}</b></span>}
            {ph === "vote" && <span>VOTES LOCKED: <b className="text-[#ffd700]">{voted}</b></span>}
          </div>
        </div>

        {/* Phase Buttons Desk */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {ph === "lobby" || (ph === "result" && r < PUZZLES.length) ? (
            <button className={btnPrimary} disabled={busy || list.length === 0} onClick={() => startRound(r + 1)}>
              START ROUND {r + 1} ⚡
            </button>
          ) : game.endsAt && (
            <button className={btnSecondary} disabled={busy} onClick={() => advance()}>
              ⚡ SKIP TO NEXT PHASE
            </button>
          )}
          <button className={btnSecondary} onClick={resetLobby}>
            RESET TO LOBBY
          </button>
          <button className={btnDanger} onClick={wipeAll}>
            WIPE FIREBASE DATA
          </button>
          {ph === "result" && r >= PUZZLES.length && (
            <button className={btnPrimary} onClick={() => writeBatchState("end")}>REVEAL WINNERS</button>
          )}
        </div>
        {msg && <p className="font-mono text-xs text-[#00f3ff]">&gt; {msg}</p>}
      </section>

      {/* Grid: Live Leaderboard + Squad Cards */}
      <div className="grid gap-6 lg:grid-cols-3">
        
        {/* Top 10 Live Leaderboard */}
        <section className="cyber-panel-3d cyber-cut rounded-2xl p-5 lg:col-span-1 border border-white/10">
          <p className="mb-4 font-display text-base font-bold text-[#00f3ff] uppercase tracking-wider flex items-center justify-between">
            <span>TOP OPERATIVES</span>
            <span className="font-mono text-xs text-white/40">[ LIVE ]</span>
          </p>
          <ol className="space-y-2 font-mono text-xs">
            {list.slice(0, 10).map((p, i) => (
              <li key={i} className={"flex justify-between items-center p-2.5 rounded-lg border " + (i === 0 ? "border-[#ffd700]/50 bg-[#ffd700]/10" : "border-white/5 bg-black/40")}>
                <span className="flex items-center gap-2">
                  <b className={i === 0 ? "text-[#ffd700]" : "text-white/40"}>{i + 1}.</b>
                  <span className="text-bone font-bold">{p.name}</span>
                </span>
                <b className="text-[#00f3ff]">{p.score} PTS</b>
              </li>
            ))}
          </ol>
        </section>

        {/* Squad Deck & QR Codes */}
        <section className="space-y-4 lg:col-span-2">
          {ph === "lobby" && (
            <div className="cyber-panel-3d cyber-cut flex flex-wrap items-center gap-3 p-4 font-mono text-xs border border-white/10">
              <label className="text-white/80">GENERATE SQUADS:</label>
              <input className={boxStyle + " w-20 text-center"} type="number" min="1" max="60" value={n} onChange={(e) => setN(+e.target.value)} />
              <button className={btnPrimary} onClick={createTeams}>CREATE SQUAD ROOMS</button>
              <a className={btnSecondary} href="#/admin/print-rooms">PRINT SQUAD ROOMS</a>
            </div>
          )}

          {ph !== "lobby" && (
            <a className={btnSecondary + " inline-block"} href="#/admin/print-rooms">PRINT SQUAD ROOMS</a>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {teams.map((t) => {
              const m = Object.keys(t.members || {}), link = location.origin + "/#/join/" + t.code;
              return (
                <article key={t.code} className="cyber-panel-3d cyber-cut flex gap-4 p-4 border border-[#00f3ff]/30">
                  <div className="rounded-xl bg-white p-2 shadow-lg grid place-items-center"><QR value={link} /></div>
                  <div className="min-w-0 font-mono text-xs space-y-1">
                    <p className="font-display text-lg font-black text-[#00f3ff]">{t.code}{t.locked ? " 🔒" : ""}</p>
                    <p className="text-white/70">{m.length} Members ({m.filter((i) => players[i]?.ready).length} Ready)</p>
                    <p className="truncate text-white/50">{Object.values(t.members || {}).join(", ")}</p>
                    <button className="underline text-[#ffd700] hover:text-white pt-1" onClick={() => navigator.clipboard.writeText(link)}>Copy Join Link</button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}