export const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const ok = (given, answer) => norm(given) === norm(answer);

export const PUZZLES = [
  // ================= ROUND 1 =================
  [
    // Puzzle 1 (Logic Riddle)
    {
      q: "1. KHAMOSH LIFT: Ek aadmi roz subah 10th floor office lift se jaata hai. Jab lift me koi aur ho toh seedha 10th floor, lekin jab akela ho toh sirf 7th floor tak jaati hai aur 3 floors stairs se chadhta hai. Aisa kyun?",
      answer: "Height of the Man",
      hint: "Woh 10th floor ke lift button tak nahi pahunch pata (short height)."
    },
    // Puzzle 2 (Physics Deduction)
    {
      q: "2. THE SHADOW ON THE WALL: Room me lamp ke samne transparent glass bottle rakhi hai. Bottle hatane ke baad bhi wall par dark shape dikh rahi hai. Lamp ON hai, window band hai. Dark shape kis wajah se bani?",
      answer: "Reflection",
      hint: "Glass completely invisible nahi hota, light reflect kar sakta hai."
    },
    // Mini-Game 1
    {
      type: "wires",
      answer: "done",
      hint: "Connect matching letters/colors before the right side shuffles!",
      q: "CHAOTIC WIRING: Connect all left terminals to matching right terminals before it shuffles!",
      n: 5,
      shuffle: 5
    },
    // Mini-Game 2
    {
      type: "swipe",
      answer: "done",
      hint: "Check the exact target speed required and swipe accordingly.",
      q: "ANGRY CARD READER: Swipe keycard at the exact target speed required. 3 clean swipes needed.",
      need: 3
    }
  ],

  // ================= ROUND 2 =================
  [
    // Puzzle 1
    {
      q: "3. THE VANISHING WITNESS: Kapoor murder case (9:00 PM). Cook: 'Main kitchen me tha, Driver garage me dikha'. Driver: 'Main garage me tha, Gardener lawn me dikha'. Gardener: 'Main lawn me tha, andhera tha maine kisi ko nahi dekha'. Electrician record confirm karta hai ki lawn ki light 9:00-9:10 PM off thi. Kaun jhooth bol raha hai?",
      answer: "Driver",
      hint: "Andhere lawn me Driver Gardener ko kaise dekh sakta tha?"
    },
    // Puzzle 2
    {
      q: "4. THE BROKEN CLOCK: Ek analog clock 6 hours 40 minutes aage hai. Clock me minute hand 12 par hai aur hour hand 8 par hai (8:00 dikha raha hai). Scientist ka note hai: 'Jo dikh raha hai woh galat hai, wahi sahi tak le jayega'. Actual time kya hai?",
      answer: "EIGHT",
      hint: "Clock hand positions vs mechanical constraint logic."
    },
    // Mini-Game 1
    {
      type: "hack",
      answer: "done",
      pass: "HOLLOW",
      words: ["SHADOW", "WINDOW", "HOLLOW", "MIRROR", "SILVER", "FOLLOW", "BORROW", "SORROW"],
      hint: "Pick words that share letter positions with other options.",
      q: "SASSY TERMINAL HACK: Guess the admin passkey. 3 failures trigger a 15s lockdown!",
      attempts: 3
    },
    // Mini-Game 2
    {
      type: "lights",
      answer: "done",
      hint: "Pressing a button flips it and its neighbors. Turn off all lights in this 4x4 grid.",
      q: "CURSED LIGHTS: Turn off all floor lights on this malfunctioning 4x4 grid.",
      size: 4,
      presses: 8
    }
  ],

  // ================= ROUND 3 =================
  [
    // Puzzle 1
    {
      q: "5. THE SILENT SENSOR: 4 Sensors hain (L=Light, T=Temperature, P=Pressure, V=Vibration). Exactly ONE sensor faulty hai. Observations: L=NORMAL, T=ABNORMAL, P=NORMAL, V=ABNORMAL. System states: 'Faulty sensor ka naam uski domain se nahi, physical effect se identify karo'. Physical effect kya hai?",
      answer: "Heat",
      hint: "Temperature corresponds to Heat."
    },
    // Puzzle 2
    {
      q: "6. THE PHOTOGRAPH: Photo me object aadmi ke LEFT me hai, Photographer RIGHT me khada hai. Photographer photo ko 180° rotate karta hai. Photo me object ab aadmi ke kis side dikhai dega?",
      answer: "RIGHT",
      hint: "Image frame/coordinates rotate hone par visual orientation reverse hoti hai."
    },
    // Mini-Game 1
    {
      type: "echo",
      answer: "done",
      hint: "Observe the glowing pattern and repeat it accurately.",
      q: "SIMON'S REVENGE: Memorize and repeat this 7-note pattern.",
      len: 7,
      step: 480
    },
    // Mini-Game 2
    {
      type: "align",
      answer: "done",
      hint: "Keep the slider steady on the gold beacon and lock.",
      q: "LEAKY FREQUENCY SLIDER: Align slider with the gold beacon. Lock 4 successful alignments.",
      need: 4
    }
  ],

  // ================= ROUND 4 =================
  [
    // Puzzle 1
    {
      q: "7. THE IMPOSSIBLE TEST: Ek machine faulty components ko 90% accuracy se identify karti hai, aur healthy ko 95% accuracy se. Factory me sirf 1% components faulty hain. Test result FAULTY aaya. Component ke actually faulty hone ki probability 50% se kam hai ya zyada? (Answer in ONE word: LESS or MORE)",
      answer: "LESS",
      hint: "Bayes Theorem: Rare items make false positives higher (P ≈ 15.3%)."
    },
    // Puzzle 2
    {
      q: "8. THE ENDLESS SKY: 'Main na kahin dikhta hoon, na mujhe tu chhoo sakta hai. Phir bhi tera sara saaman mere andar rakha reh sakta hai. Tu jaha bhi jaaye — Dilli ho ya Japan, Mujhse tu apni cheezein nikaal sakta hai wahin, ussi pal. Mera koi ek ghar nahi, main hoon hazaaron jagah baanta hua. Bata mera naam?'",
      answer: "Cloud Storage",
      hint: "Access your files anywhere online."
    },
    // Mini-Game 1
    {
      type: "cipher",
      answer: "done",
      target: "TRAITOR",
      hint: "Shift each letter back by 3 positions (Caesar Cipher).",
      q: "CIPHER DECRYPTION: Decrypt the intercepted encrypted msg 'WUDLWRU'!",
      shift: 3
    },
    // Mini-Game 2
    {
      type: "lights",
      answer: "done",
      hint: "Solve row by row starting from top to bottom.",
      q: "5x5 MEGA GRID: Turn off all lights on this massive 5x5 power grid.",
      size: 5,
      presses: 11
    }
  ]
];