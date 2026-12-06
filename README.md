<div align="center">

# 🕵️ THE TRAITOR

**One traitor per team. Four rounds. Trust no one.**

A live, team-based social deduction event app. Teams solve puzzles and mini-games together while a hidden traitor sabotages them. Then everyone discusses, votes, and gets scored.

### 🔗 [**Live Demo → traitor-one.vercel.app**](https://traitor-one.vercel.app/)

![Firebase](https://img.shields.io/badge/Firebase-Spark%20Plan-FFCA28?logo=firebase&logoColor=black)
![Rounds](https://img.shields.io/badge/Rounds-4-red)
![Duration](https://img.shields.io/badge/Duration-~2%20hours-blue)
![Players](https://img.shields.io/badge/Players-up%20to%20200-green)

[Demo](#-live-demo) · [Getting Started](#-getting-started) · [Gameplay](#-gameplay) · [Scoring](#-scoring) · [Deploy](#-deploy) · [Event Day](#-event-day-checklist)

</div>

---

## 🌐 Live Demo

**https://traitor-one.vercel.app/**

| Screen | URL |
| :-- | :-- |
| 🎮 Player join | https://traitor-one.vercel.app/#/join/TH-1234 |
| 🛠️ Admin panel | https://traitor-one.vercel.app/#/admin |
| 📽️ Rules (projector) | https://traitor-one.vercel.app/#/rules |

> The demo runs on its own Firebase project. If you want to host your own event, follow the steps below to set up your own copy.

---

## 🚀 Getting Started

Follow these steps in order. The whole setup takes about 15 minutes.

### Step 0: Prerequisites

Install these first:

| Tool | Version | Check with |
| :-- | :-- | :-- |
| [Node.js](https://nodejs.org) | 18 or newer | `node -v` |
| npm | Comes with Node.js | `npm -v` |
| [Git](https://git-scm.com) | Any recent version | `git --version` |
| A Google account | For Firebase | n/a |

### Step 1: Clone the repository

```bash
git clone https://github.com/<your-username>/the-traitor.git
cd the-traitor
```

> Replace `<your-username>/the-traitor` with the actual repository URL.

### Step 2: Install dependencies

```bash
npm install
```

### Step 3: Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com) and sign in.
2. Click **Add project**, give it a name, and finish the wizard. The free **Spark plan** is enough.

### Step 4: Enable Authentication

1. Open **Build → Authentication** and click **Get started**.
2. In the **Sign-in method** tab, enable both:
   - **Anonymous** (used by players)
   - **Email/Password** (used by the admin)
3. Open the **Users** tab and click **Add user**. Enter your admin email and password. You will use these to log in at `/#/admin`.

### Step 5: Create the Firestore database

1. Open **Build → Firestore Database** and click **Create database**.
2. Choose **Production mode** and pick the region closest to your players.

### Step 6: Register a web app and set up `.env`

1. Open **Project settings** (gear icon) and scroll to **Your apps**.
2. Click the web icon (`</>`) to **Add web app**, name it, and register it.
3. Firebase shows a config object. Keep this page open.
4. In your project folder, copy the example file:

   ```bash
   # macOS / Linux
   cp .env.example .env

   # Windows (PowerShell)
   copy .env.example .env
   ```

5. Open `.env` and fill in each value from the Firebase config.

### Step 7: Set your admin email in the rules

1. Open `firestore.rules` and replace `ADMIN_EMAIL@example.com` with the admin email you created in Step 4.
2. Go to **Firestore Database → Rules**, paste the full contents of the file, and click **Publish**.

> [!IMPORTANT]
> Republish `firestore.rules` after every update that changes them. Newer versions added rules for answers, sabotage, votes, and the `disrupt` collection (`dis` field).

### Step 8: Run the app locally

```bash
npm run dev
```

Open the local URL printed in the terminal (usually `http://localhost:5173`).

| Screen | Local path |
| :-- | :-- |
| 🛠️ Admin panel | `/#/admin` |
| 🎮 Player join link | `/#/join/TH-1234` |
| 📽️ Rules (projector) | `/#/rules` |

### Step 9: Do a test run

1. Log in at `/#/admin` with your admin email and password.
2. Create teams. Each team gets a code (like `TH-1234`), a QR code, and a join link.
3. Open a join link in a second browser window or on your phone.
4. Join, press **Ready**, then start a round from the admin panel.

> [!TIP]
> Test with at least 3 players per team on different devices, so you can see the traitor role, powers, and voting working end to end.

### Troubleshooting

| Problem | Fix |
| :-- | :-- |
| Blank page or Firebase errors | Check that every value in `.env` is filled in, then restart `npm run dev` |
| Admin login fails | Confirm **Email/Password** sign-in is enabled and the user exists |
| Players cannot join or write data | Republish `firestore.rules` with your admin email |
| Phases do not advance | Keep the admin tab open |
| Join link opens the wrong page | Make sure the link has the `/#/` hash, for example `/#/join/TH-1234` |

---

## 🎭 Gameplay

### Round flow

```
Start Round → Role Reveal → Puzzle + 2 Mini-games → Discussion → Voting → Scoring
```

- **4 rounds**, about 2 hours in total
- A **new traitor every round**, with no repeats
- Phases advance **automatically on timers**. The admin only starts each round
- Players use **Hold to Reveal** to see their role privately

> [!WARNING]
> Keep the admin tab open for the whole event. Automatic phase changes depend on it.

### 😈 Traitor powers

One power per round, and each power can be used once per game.

| Power | Effect |
| :-- | :-- |
| 💥 **Corrupt** | Tamper with a teammate's result |
| 🎯 **Frame** | Shift suspicion onto another player |
| 🪙 **Steal** | Take 30 points |
| 🛡️ **Shield** | Protect yourself |

Extra abilities: **Jam** (blocks a teammate's mini-game input for 6 seconds), **forge 1 vote**, and a **Shadow Console** with optional puzzles. If the traitor is caught, stolen points and corrupted marks are returned.

### 🧩 Puzzles and mini-games

Edit `src/puzzles.js` (one array per round; add another array for more rounds). Teamwork puzzles split clues between teammates.

| Type | Games |
| :-- | :-- |
| Core | Reflex (tap 1-16), Swap (spell a word), URL (edit the address bar) |
| Circuit and hacking | Power Grid (lights out), Terminal Hack, Wire Fix |
| Skill | Echo Lock, Swipe Card, Align Output (with hints) |
| Logic | Evidence Match, Sudoku |

Sound effects live in `src/sfx.js`.

> Puzzle answers live in the app code, which is fine for a friendly event.

### 👀 Moderator feed

A live feed for every team showing task results, tampering, steals, forged votes, and who was banished.

---

## 🏆 Scoring

| Event | Points |
| :-- | --: |
| ✅ Correct puzzle | **+40** |
| 🔍 Finding the traitor | **+150** |
| ❌ Wrong vote | **-20** |
| 🚫 Wrongly banished (innocent) | **-40** |
| 🚫 Banished traitor | **-40** |
| 😈 Traitor survives | **+150** |

Banished players score 0 for that round. **Tie-break:** number of correct votes.

---

## 🌍 Deploy

Both options are free.

### Option A: Vercel (used by the live demo)

1. Push your code to GitHub.
2. Go to [vercel.com](https://vercel.com), click **Add New → Project**, and import your repository.
3. Under **Environment Variables**, add every value from your `.env` file.
4. Click **Deploy**.
5. In Firebase, open **Authentication → Settings → Authorized domains** and add your Vercel domain (for example `your-app.vercel.app`).

### Option B: Firebase Hosting

```bash
npm run build
npx firebase-tools login
npx firebase-tools deploy --only hosting,firestore
```

---

## ✅ Event-Day Checklist

- [ ] `firestore.rules` published with the latest version
- [ ] Admin email and password work at `/#/admin`
- [ ] Deployed domain added to Firebase **Authorized domains**
- [ ] Admin tab open and kept open
- [ ] Rules screen ready on the projector (`/#/rules`)
- [ ] Team QR codes and links shared with players

Hardened for about **200 players**. See `CHANGES.md` for the latest updates and the full event-day checklist.

---

## 📁 Key Files

| File | Purpose |
| :-- | :-- |
| `src/puzzles.js` | Puzzles and mini-game definitions, one array per round |
| `src/sfx.js` | Sound effects |
| `firestore.rules` | Security rules (set your admin email here) |
| `.env.example` | Template for your Firebase config |
| `CHANGES.md` | Latest changes and event-day checklist |
