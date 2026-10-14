import { useEffect, useState } from "react";
import { sfx } from "./sfx";

export const RULES = [
  "Har team me 3 se 5 players hote hain. Har round me 1 secret Traitor select hota hai.",
  "Innocents ko puzzles solve karne hain aur points earn karne hain. Traitor secret powers use karke sabotage karega.",
  "Task round ke baad, Moderator log feedback share karega. Baaki team members ke sath discuss karo.",
  "Voting round me us suspect ko vote karo jiske upar Traitor hone ka shak hai.",
  "Sahi Traitor ko catch karne par bonus points milenge. Agar Traitor bach gaya, toh wo points chura ke le jayega!"
];

export function NetBanner() {
  const [online, setOnline] = useState(typeof navigator === "undefined" ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    addEventListener("online", on); addEventListener("offline", off);
    return () => { removeEventListener("online", on); removeEventListener("offline", off); };
  }, []);
  if (online) return null;
  return (
    <div className="rounded-xl border border-[#ff0055]/60 bg-[#ff0055]/10 p-3 text-center font-mono text-xs text-[#ff0055]">
      ⚠ NO INTERNET. Check Wi-Fi / mobile data. Your work will sync when you are back online.
    </div>
  );
}

export function Shell({ children }) {
  const [stage, setStage] = useState("landing");
  const [progress, setProgress] = useState(0);
  const [loadText, setLoadText] = useState("INITIALIZING NEURAL LINK...");

  const launchTerminal = () => {
    sfx.drop();
    setStage("loading");
    let p = 0;
    const interval = setInterval(() => {
      p += Math.floor(Math.random() * 18) + 10;
      if (p >= 100) {
        p = 100;
        clearInterval(interval);
        setTimeout(() => setStage("terminal"), 400);
      }
      setProgress(p);
      if (p > 25 && p < 55) setLoadText("DECRYPTING SQUAD ENCRYPTION KEYS...");
      if (p >= 55 && p < 85) setLoadText("CONNECTING TO CLASSIFIED EVENT SERVER...");
      if (p >= 85) setLoadText("SYNCHRONIZING TACTICAL HUD MODULES...");
    }, 180);
  };

  // Stage 1: Console Main Entrance (Split HUD)
  if (stage === "landing") {
    return (
      <main className="relative mx-auto flex min-h-screen max-w-6xl flex-col justify-between p-4 sm:p-8 z-20">
        {/* Top Header Bar */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b border-[#00f3ff]/30 pb-4 font-mono text-xs text-[#00f3ff]">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#00f3ff] animate-ping" />
            <span>COMM LINK // <b className="text-emerald-400">ENCRYPTED SESSION</b></span>
          </div>
          <div className="hidden sm:block uppercase tracking-widest text-[#00f3ff]/70">
            EVENT MODE: <b className="text-[#ffd700]">TRAITOR HUNT LIVE</b>
          </div>
          <div className="font-mono text-white/50">BUILD // <b className="text-[#00f3ff]">v3.5-CONSOLE</b></div>
        </header>

        {/* Main Content Layout - Tactical Console Grid */}
        <section className="my-auto py-6 grid gap-8 lg:grid-cols-12 items-center">
          
          {/* Left Column: Character Badge & Tactical Briefing */}
          <div className="lg:col-span-5 space-y-6">
            <div className="cyber-panel-3d cyber-cut p-6 border-l-4 border-l-[#00f3ff] space-y-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl border-2 border-[#00f3ff] bg-black/80 grid place-items-center text-2xl shadow-[0_0_15px_#00f3ff]">
                  🕵️‍♂️
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-white uppercase tracking-wider">AGENT IDENTITY</h3>
                  <p className="font-mono text-xs text-[#00f3ff]">CLASSIFIED ROLE ASSIGNMENT</p>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/10 pt-3 font-mono text-xs text-white/80 leading-relaxed">
                <p>• Trust No One. Identify the sabotage agent within your squad.</p>
                <p>• Complete terminal hacks & puzzles to claim squad score points.</p>
                <p>• Vote out suspected traitors before round time expires.</p>
              </div>

              <div className="inline-flex items-center gap-2 font-mono text-[10px] text-[#ffd700] uppercase tracking-widest border border-[#ffd700]/40 bg-black/60 px-3 py-1 rounded-md">
                ⚡ EVENT READY // 24 SQUADS CONNECTED
              </div>
            </div>
          </div>

          {/* Right Column: Hero Title & Interactive Action Terminal */}
          <div className="lg:col-span-7">
            <div className="cyber-panel-3d cyber-cut relative p-8 sm:p-10 text-center space-y-6 border border-[#00f3ff]/50 shadow-[0_0_70px_rgba(0,0,0,0.95)]">
              
              {/* Corner Notch Lights */}
              <div className="absolute top-0 left-0 h-4 w-4 border-t-2 border-l-2 border-[#00f3ff] shadow-[0_0_10px_#00f3ff]" />
              <div className="absolute top-0 right-0 h-4 w-4 border-t-2 border-r-2 border-[#00f3ff] shadow-[0_0_10px_#00f3ff]" />
              <div className="absolute bottom-0 left-0 h-4 w-4 border-b-2 border-l-2 border-[#00f3ff] shadow-[0_0_10px_#00f3ff]" />
              <div className="absolute bottom-0 right-0 h-4 w-4 border-b-2 border-r-2 border-[#00f3ff] shadow-[0_0_10px_#00f3ff]" />

              <h1 className="glitch-title font-display text-5xl sm:text-6xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white via-[#00f3ff] to-[#0d78bd] drop-shadow-[0_0_35px_rgba(0,243,255,0.7)]">
                TRAITOR HUNT
              </h1>

              <p className="font-mono text-xs sm:text-sm text-bone/90 uppercase tracking-widest leading-relaxed">
                MULTIPLAYER SOCIAL DEDUCTION & TACTICAL PUZZLE TERMINAL
              </p>

              <div className="pt-2 max-w-md mx-auto">
                <button
                  onClick={launchTerminal}
                  className="pulse-btn cyber-cut relative w-full overflow-hidden bg-gradient-to-r from-[#00f3ff] via-[#00b8d4] to-[#00f3ff] p-5 font-display text-lg font-black tracking-widest text-[#020409] shadow-[0_0_50px_rgba(0,243,255,0.7)] transition-all duration-300 hover:scale-105 hover:brightness-125 active:scale-95"
                >
                  <span className="relative z-10 flex items-center justify-center gap-3 uppercase">
                    ⚔️ ENTER GAME TERMINAL
                  </span>
                </button>
              </div>
            </div>
          </div>

        </section>

        {/* Feature Cards Grid */}
        <div className="grid gap-4 sm:grid-cols-3 font-mono text-xs py-2">
          <div className="cyber-panel-3d cyber-cut p-4 border border-[#00f3ff]/20 space-y-1">
            <p className="text-[#00f3ff] font-bold uppercase">01 // SECRET ROLES</p>
            <p className="text-white/60 text-[11px]">Hold-to-reveal role cards with identity encryption.</p>
          </div>
          <div className="cyber-panel-3d cyber-cut p-4 border border-[#00f3ff]/20 space-y-1">
            <p className="text-[#ffd700] font-bold uppercase">02 // MINI-GAMES</p>
            <p className="text-white/60 text-[11px]">Terminal hacks, wire fixes, swipes & beam locks.</p>
          </div>
          <div className="cyber-panel-3d cyber-cut p-4 border border-[#00f3ff]/20 space-y-1">
            <p className="text-[#ff0055] font-bold uppercase">03 // SHADOW SABOTAGE</p>
            <p className="text-white/60 text-[11px]">Traitors deploy jams, forge votes & corrupt answers.</p>
          </div>
        </div>

        <footer className="text-center font-mono text-[10px] text-white/40 uppercase tracking-widest border-t border-white/10 pt-4">
          TACTICAL EVENT GATEWAY // SECURE SESSION ACTIVE
        </footer>
      </main>
    );
  }

  // Stage 2: Splash Loader
  if (stage === "loading") {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center p-6 text-center space-y-6 z-20">
        <div className="relative mx-auto h-28 w-28 rounded-full border border-[#00f3ff]/50 bg-black/90 grid place-items-center shadow-[0_0_40px_rgba(0,243,255,0.4)]">
          <div className="radar-sweep absolute inset-0 rounded-full border-t-2 border-[#00f3ff] opacity-100" />
          <span className="font-mono text-xl font-bold text-[#00f3ff]">{progress}%</span>
        </div>

        <div className="space-y-2">
          <h2 className="font-display text-2xl font-bold text-[#00f3ff] tracking-widest uppercase">SYSTEM BOOTING</h2>
          <p className="font-mono text-xs text-white/80 h-6">{loadText}</p>
        </div>

        <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/90 p-0.5 border border-[#00f3ff]/50 shadow-[0_0_25px_rgba(0,243,255,0.5)]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#00f3ff] via-[#ffd700] to-[#00f3ff] transition-all duration-200"
            style={{ width: `${progress}%` }}
          />
        </div>
      </main>
    );
  }

  // Stage 3: Game Terminal Screen Container
  return (
    <main className="relative mx-auto flex min-h-screen max-w-lg flex-col justify-between p-4 sm:p-6 z-20">
      <div className="pointer-events-none fixed top-4 left-4 font-mono text-[10px] text-[#00f3ff]/60 uppercase tracking-widest">
        SYS.VER // 3.5-CONSOLE <br />
        <span className="text-emerald-400">● ONLINE</span>
      </div>
      <div className="pointer-events-none fixed top-4 right-4 font-mono text-[10px] text-right text-[#00f3ff]/60 uppercase tracking-widest">
        REGION // IN-EAST <br />
        ENCRYPTED SESSION
      </div>

      <header className="mb-4 text-center">
        <div className="mx-auto mb-2 inline-flex items-center gap-2 rounded-full border border-[#00f3ff]/40 bg-black/80 px-3 py-0.5 font-mono text-[10px] uppercase tracking-widest text-[#00f3ff] shadow-[0_0_15px_rgba(0,243,255,0.3)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00f3ff] animate-ping" />
          TERMINAL CONNECTED
        </div>

        <h1 className="glitch-title font-display text-4xl sm:text-5xl font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-b from-white via-[#00f3ff] to-[#0d78bd] drop-shadow-[0_0_30px_rgba(0,243,255,0.6)]">
          TRAITOR HUNT
        </h1>
        <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.25em] text-white/50">
          [ TACTICAL DECISION TERMINAL ]
        </p>
      </header>

      <div className="flex-1 space-y-4"><NetBanner />{children}</div>

      <footer className="mt-6 text-center font-mono text-[10px] text-white/30 tracking-widest uppercase">
        SECURE GATEWAY // AUTHORIZED PERSONNEL ONLY
        <br />
        <button type="button" onClick={() => location.reload()} className="mt-2 rounded-md border border-white/20 px-3 py-1.5 text-white/60 active:scale-95">
          Screen stuck? Tap to reload
        </button>
      </footer>
    </main>
  );
}

export function Panel({ children, className = "" }) {
  return (
    <div
      className={
        "cyber-panel-3d cyber-cut relative overflow-hidden p-6 shadow-[0_0_70px_rgba(0,0,0,0.95)] transition-all duration-300 " +
        className
      }
    >
      <div className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#00f3ff]" />
      <div className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#00f3ff]" />
      <div className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#00f3ff]" />
      <div className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#00f3ff]" />

      <div className="absolute top-0 left-0 h-[2px] w-full bg-gradient-to-r from-transparent via-[#00f3ff] to-transparent opacity-90" />
      {children}
    </div>
  );
}

export function Btn({ children, onClick, disabled, className = "" }) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={
        "cyber-cut relative w-full overflow-hidden bg-gradient-to-r from-[#00f3ff] via-[#00b8d4] to-[#00f3ff] p-4 font-display text-base font-black tracking-widest text-[#020409] shadow-[0_0_40px_rgba(0,243,255,0.5)] transition-all duration-200 hover:brightness-125 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 " +
        className
      }
    >
      <span className="relative z-10 flex items-center justify-center gap-2 uppercase">
        ⚡ {children}
      </span>
    </button>
  );
}

export function Timer({ endsAt, dur }) {
  const [rem, setRem] = useState(0);

  useEffect(() => {
    if (!endsAt) return;
    const update = () => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      setRem(left);
    };
    update();
    const interval = setInterval(update, 200);
    return () => clearInterval(interval);
  }, [endsAt]);

  if (!endsAt || !dur) return null;

  const pct = Math.max(0, Math.min(100, (rem / dur) * 100));
  const isCritical = rem <= 10;
  const minutes = Math.floor(rem / 60);
  const seconds = String(rem % 60).padStart(2, "0");

  return (
    <div className="cyber-panel-3d cyber-cut space-y-2 p-3.5 border border-white/10">
      <div className="flex justify-between font-mono text-xs uppercase tracking-wider">
        <span className={isCritical ? "animate-pulse text-[#ff0055] font-bold" : "text-[#00f3ff]"}>
          {isCritical ? "⚠ CRITICAL TIME WARNING" : "PHASE TIMER"}
        </span>
        <span className={"font-bold " + (isCritical ? "text-[#ff0055]" : "text-bone")}>
          {minutes}:{seconds}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/90 p-0.5 border border-white/10">
        <div
          className={
            "h-full rounded-full transition-all duration-300 " +
            (isCritical
              ? "bg-[#ff0055] shadow-[0_0_15px_#ff0055]"
              : "bg-gradient-to-r from-[#00f3ff] to-[#ffd700] shadow-[0_0_12px_rgba(0,243,255,0.7)]")
          }
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export function Modal({ title, text, need, onOk, onCancel }) {
  const [inp, setInp] = useState("");
  const can = !need || inp === need;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-md">
      <div className="cyber-panel-3d cyber-cut pop w-full max-w-md space-y-4 p-6 shadow-[0_0_70px_rgba(0,0,0,0.98)]">
        <h2 className="font-display text-2xl font-black text-[#00f3ff] uppercase tracking-wider">{title}</h2>
        <p className="font-mono text-xs opacity-90 leading-relaxed text-bone/80">{text}</p>
        {need && (
          <div className="space-y-2">
            <p className="font-mono text-xs text-[#ff0055] uppercase">Type "{need}" to confirm:</p>
            <input
              value={inp}
              onChange={(e) => setInp(e.target.value)}
              className="w-full rounded-xl border border-[#00f3ff]/40 bg-black/80 p-3 font-mono text-sm tracking-wider uppercase text-[#00f3ff] focus:outline-none focus:ring-2 focus:ring-[#00f3ff]"
              placeholder={need}
            />
          </div>
        )}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onCancel}
            className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 font-mono text-xs uppercase text-white/70 transition hover:bg-white/10 active:scale-95"
          >
            Cancel
          </button>
          <button
            disabled={!can}
            onClick={onOk}
            className="rounded-xl bg-[#ff0055] px-5 py-2 font-display text-xs font-bold uppercase text-white shadow-[0_0_20px_rgba(255,0,85,0.6)] transition hover:brightness-110 active:scale-95 disabled:opacity-40"
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}