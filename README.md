# The Traitor - Day 2

## Setup (ek baar)
1. console.firebase.google.com me naya project banao (free Spark plan).
2. Build > Authentication > Sign-in method: **Anonymous** aur **Email/Password** dono enable karo. Users tab me apna admin email+password add karo.
3. Build > Firestore Database > Create database (production mode).
4. Project settings > Add web app. Jo config mile usse `.env.example` copy karke `.env` banao aur values bharo.
5. `firestore.rules` me `ADMIN_EMAIL@example.com` ki jagah apna admin email likho, phir Firestore > Rules me paste karke Publish karo.

## Chalana
```
npm install
npm run dev
```
Admin: `/#/admin`. Player link: `/#/join/TH-1234` (admin panel me har team ka QR aur link hai).

## Deploy (free)
```
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore
```

## Abhi bana hua
Team codes + QR, join, lobby, ready, admin login, round start par role assign (har round me naya traitor, repeat nahi), Hold to Reveal.


## Day 2 added
Puzzles (edit `src/puzzles.js`, one array per round), sabotage, discussion, voting, scoring, winners screen. Admin runs everything with one Next button.
Republish `firestore.rules` after updating (players can now write answers, sabotage and vote).
Note: puzzle answers live in the app code, fine for a friendly event.

## Update (traitor powers + scoring)
Traitor powers: Corrupt, Frame, Steal, Shield (one per round, each once per game). Teamwork puzzles split clues between teammates.
Scoring: 40 per correct puzzle, +150 for finding the traitor, -20 wrong vote, traitor +150 for surviving. Banished players score 0 that round.
Republish firestore.rules. More rounds: add another array in src/puzzles.js.

## Mini-games
Puzzle types in src/puzzles.js: reflex (tap 1-16), swap (spell a word), url (edit the address bar). Sounds in src/sfx.js. Each round now has 4 puzzles.

## Moderator update
Moderator feed for every team (what the task result was, whether anyone tampered, steals, forged votes, who was banished). Traitor gets a Shadow Console and optional puzzles.
Scoring: 40 per correct puzzle, +150 finding the traitor, -20 wrong vote, -40 if you are wrongly banished, traitor +150 for surviving. If the traitor is caught, stolen points and corrupted marks go back.
New mini-games: Power Grid (lights out), Terminal Hack, Echo Lock. No rules change needed.

## Auto flow update
Phases advance automatically by timer (admin tab must stay open). Admin only starts each round. Each round: 1 puzzle + 2 mini-games. Traitor can jam teammates' mini-games.
IMPORTANT: republish firestore.rules (new disrupt collection and dis field).

## Fairness update
New mini-games: Wire Fix, Swipe Card, Align Output (with hints). Echo pads glow on tap. Banished traitor now also gets -40 (same as innocents). Tie-break: correct votes. Rules screen for the projector at /#/rules.

## v6
4 rounds (about 2 hours), harder and funnier mini-games, jam blocks input for 6s, steal 30, forge 1 vote, in-app popups, traitor theme.


## Latest update
See `CHANGES.md` (Sudoku fix, new Evidence Match game, 200-player hardening, event-day checklist).
