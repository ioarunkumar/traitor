export const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
export const ok = (given, answer) =>
  (Array.isArray(answer) ? answer : [answer]).some((expected) => norm(given) === norm(expected));

export const PUZZLES = [
  // ================= ROUND 1 =================
  [
    // Mini-Game 1 (Medium Sudoku)
    {
      type: "sudoku",
      answer: "done",
      difficulty: "medium",
      q: "MEDIUM SUDOKU: Fill each row, column, and 3x3 box with digits 1-9."
    },
    // Puzzle 2 (Physics Deduction)
    {
      q: "An old-school SMS text message was intercepted. Decode this sequence using a standard phone dialer pad mapping sequence (where 2=ABC, 3=DEF, 4=GHI...):\n66 - 33 - 99 - 666 - 777 - 2",
      answer: "nexora",
      hint: "Think of an old phone keypad: 2=ABC, 3=DEF... Pressing a key once gives the first letter on it, twice the second, and so on."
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
      hint: "Andhere lawn me Driver Gardener ko kaise dekh sakta tha?",
      options: ["Driver", "Cook", "Gardener", "Electrician"]
    },
    // Puzzle 2
    {
      type: "hangman",
      answer: "done",
      q: "MEDIUM HANGMAN: Guess the hidden word before 6 incorrect guesses. Win one word to complete this task.",
      words: ["CASTLE", "BANANA", "TURTLE", "WINDOW", "ROCKET", "GUITAR", "PLANET", "DESERT", "PENCIL", "JUNGLE"],
      maxMistakes: 6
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
      q: "I am the most frequently executed command, yet I write absolutely nothing.\nI possess the greatest surface area of my domain, but I am entirely empty.\nWithout me, your sentences collapse into a single unreadable mass,\nAnd your code becomes a syntax nightmare.\nI am the longest key that unlocks nothing but distance.",
      acceptedAnswers: ["spacebar", "space bar", "space", "space key"],
      hint: "Look down at your hands. It's the absolute largest, longest physical target your thumbs rest on while typing this exact answer."
    },
    // Puzzle 2
    {
      type: "mastermind",
      answer: "done",
      q: "EASY MASTERMIND: Crack the four-color code in ten guesses. Colors may repeat."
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
      q: "A spy left this coded message on a wall. Its final letter is the password to a safe:\nO, T, T, F, F, S, S, E, ?\nWhat is the missing letter?",
      answer: ["N", "Nine"],
      hint: "1,2,3,4,5,...."
    },
    // Puzzle 2 (Level 1 Sliding Number Puzzle)
    {
      type: "slidingPuzzle",
      answer: "done",
      q: "8. SLIDING PUZZLE — LEVEL 1: Arrange the numbered tiles in order from 1 to 8, with the empty space in the bottom-right corner.",
      hint: "Move a tile next to the empty space. You can also use the arrow keys."
    },
    // Mini-Game 1
    {
      type: "memory",
      answer: "done",
      pairs: 8,
      shuffleEvery: 5,
      hint: "Remember where each card is. Every 5 wrong guesses the hidden cards get rearranged!",
      q: "EVIDENCE MATCH: Flip cards and match all 8 pairs of evidence. Every 5 wrong guesses the hidden cards are rearranged!"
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