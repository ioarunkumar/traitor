# Is update me kya badla (event se pehle)

## 1. Sudoku
- **Asli bug:** puzzle me cells random hat rahe the, to ek se zyada valid solution ho sakte the. Game sirf ek stored solution se match karta tha, isliye sahi solved board bhi reject ho jata tha (player "stuck").
  Ab har puzzle me **sirf 1 solution** hota hai (`src/sudokuLogic.js`, 120 puzzles test kiye, har ek unique, <5 ms).
- Phone par har cell me `<input maxLength=1>` tha: filled cell me naya digit type hi nahi hota tha, aur iPhone par keyboard khulte hi page zoom ho jata tha.
  Ab cell tap karo, neeche number pad se digit daalo (laptop par keyboard + arrow keys bhi chalte hain).
- Conflict par message batata hai kaha clash hai ("8 is already in row 3 (R3C5)"); sirf aapki galat cell red hoti hai, given cells par halka ring.
- `Check` button batata hai kitni cells galat hain (position nahi). `Hint` ab selected/galat cell ko bhi theek kar deta hai.
- Progress localStorage me save hota hai: phone tab reload kare to same puzzle wapas milta hai.

## 2. Caesar Cipher hata ke naya mini-game: **Evidence Match** (Round 4, Mini-Game 1)
- 4x4 memory cards, 8 pairs. Har 5 galat guess par bachi hui hidden cards rearrange ho jati hain.
- Solve hone par baaki games jaisa hi `answers` me "done" save hota hai, to task end par +40 points milte hain (scoring code me koi change nahi chahiye).

## 3. 200 log ke liye
- **Firestore writes:** riddle answer type karte waqt **har keystroke** Firestore me write hota tha (200 log x 4 rounds = Spark ki 20,000 writes/day limit cross ho sakti thi). Ab typing rukne ke 1.2 s baad ya Submit par hi write hota hai.
- **Firestore long-polling auto-detect** (`src/firebase.js`): college Wi-Fi / proxy / kuch carriers realtime stream block karte hain, tab phone purani screen par atak jata hai. Ab automatic fallback hai.
- **Listener errors** ab dikhte hain (pehle silently mar jate the) aur "Try again" button milta hai.
- **Save failed** hone par player ko "Retry save" dikhta hai (pehle points chupchap lost ho sakte the).
- Admin: phase ek hi baar chalta hai (timer + SKIP + double click se round 2 baar score ho sakta tha). Error aaye to 4 s baad auto-retry (pehle hamesha ke liye ruk jata tha).
- Admin timer ab Web Worker se chalta hai (background tab me throttle nahi hota) + screen wake-lock. QR codes memoized (admin laptop lag nahi karega).

## 4. Phone stuck fixes
- Registration me galat/chhota naam ya "squad full" error aane par **poora page error text se replace ho jata tha** (wapas jane ka button nahi). Ab error form ke andar dikhta hai.
- iOS input zoom fix (16px), double-tap zoom band, cheap Android par blur/infinite animation band (<=640px).
- Undefined CSS classes (`noselect`, `jam`, `pop`, `flip`) define kiye (Hold-to-Reveal par text selection / long-press menu aata tha).
- Offline banner + har screen ke neeche "Screen stuck? Tap to reload". 10 s se zyada loading par message.

## 5. Puzzle text
- `/n` ki jagah asli new line (do puzzles me "/n" dikh raha tha). Keypad puzzle ka hint "click below" galat tha, theek kiya. Round 4 riddle me "Nine" bhi accept.

---

# Event se pehle ZAROOR (code se nahi hota)

1. **Firebase plan:** Spark = 20,000 writes + 50,000 reads / day. Ab estimate ~10k writes / ~25-30k reads, to chal jana chahiye, lekin tight hai.
   Safety ke liye **Blaze plan** lo aur budget alert (Rs 100-200) lagao; free quota wahi rehta hai, upar ka kharcha paise me hota hai.
2. **Anonymous sign-in limit: 100 naye accounts / ghanta / IP.** College Wi-Fi par sab ek IP se aate hain, to ~100 ke baad logon ko error aayega.
   -> Aadhe log **mobile data** par join karein, ya 2 batch me (100 + 100, 1 ghante gap) register karwao. Kal sabse pehle yahi register karwa lo; ek baar join ho gaye to refresh par naya account nahi banta.
3. `firestore.rules` me `ADMIN_EMAIL@example.com` apni email se badlo aur **Publish** karo. Authentication me Anonymous + Email/Password dono ON.
4. Sab players round 1 se **pehle** register + Ready ho jayein (round start par squad lock ho jata hai, late join nahi hota).
5. Admin laptop: charger lagao, sleep off, tab foreground me rakho. Ek hi admin tab kholo.
6. Ek baar poora dry run karo: 2-3 squads, 1 phone + 1 laptop, ek puzzle solve karke dekho points task end par aa rahe hain.
7. Test data hata do: Admin me "WIPE FIREBASE DATA".
