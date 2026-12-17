// Episode 5: "The self-checkout beeped."  All times in seconds.
export const FPS = 30;
export const DURATION = 36.8;

export type Who = "brain" | "leo" | "machine" | "staff";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
// The machine line l02 is played three times (the third time cut after "item").
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.15, dur: 1.96, chunks: [["WE'RE", "GOING", "TO", "*PRISON...*"], ["FOR", "A", "*BANANA!*"]] },
  { id: "l02_machine", who: "machine", start: 3.6, dur: 2.03, chunks: [["*UNEXPECTED*", "*ITEM*"], ["IN", "THE", "BAGGING", "AREA."]] },
  { id: "l03_brain", who: "brain", start: 5.75, dur: 3.55, chunks: [["*UNEXPECTED?!*"], ["IT'S", "A", "*BANANA.*"], ["IT'S", "THE", "MOST"], ["*EXPECTED*", "ITEM", "*EVER!*"]] },
  { id: "l02_machine_b", who: "machine", start: 10.75, dur: 2.03, chunks: [["*UNEXPECTED*", "*ITEM*"], ["IN", "THE", "BAGGING", "AREA."]] },
  { id: "l04_brain", who: "brain", start: 12.9, dur: 1.86, chunks: [["EVERYONE'S", "*LOOKING.*"], ["ACT", "*NATURAL!*"]] },
  { id: "l05_brain", who: "brain", start: 15.0, dur: 0.86, chunks: [["NOT", "LIKE", "*THAT!*"]] },
  { id: "l06_brain", who: "brain", start: 16.1, dur: 1.81, chunks: [["SHE", "WANTS", "A", "*CONFESSION.*"], ["GIVE", "HER", "ONE!"]] },
  { id: "l07_leo", who: "leo", start: 18.05, dur: 1.5, chunks: [["I", "ATE", "A", "*GRAPE*"], ["IN", "AISLE", "FOUR!"]] },
  { id: "l02_machine_c", who: "machine", start: 19.7, dur: 0.92, chunks: [["*UNEXPECTED*", "*ITEM...*"]] },
  { id: "l08_brain", who: "brain", start: 20.65, dur: 1.3, chunks: [["*MORE!*"], ["GIVE", "HER", "*MORE!*"]] },
  { id: "l09_leo", who: "leo", start: 22.05, dur: 2.86, chunks: [["I", "USE", "THE"], ["*EXPRESS*", "*LANE...*"], ["WITH", "*ELEVEN*", "*ITEMS!*"]] },
  { id: "l10_staff", who: "staff", start: 26.15, dur: 1.22, chunks: [["SIR...", "IS", "THIS"], ["*YOURS?*"]] },
  { id: "l11_brain", who: "brain", start: 27.85, dur: 1.37, chunks: [["OH."], ["IT", "WAS...", "*ME.*"]] },
  { id: "l12_machine", who: "machine", start: 29.45, dur: 0.47, chunks: [["*THANK*", "*YOU.*"]] },
  { id: "l13_brain", who: "brain", start: 30.75, dur: 1.7, chunks: [["LEO?"], ["*LEO?!*"]] },
  { id: "l14_brain", who: "brain", start: 35.15, dur: 0.84, chunks: [["TWELVE", "*CENTS?!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 2.3],
  scan: [2.3, 5.6],
  banana: [5.6, 9.55],
  lift: [9.55, 12.65],
  stare: [12.65, 16.0],
  confess: [16.0, 25.0],
  gasp: [25.0, 26.0],
  staff: [26.0, 27.75],
  reveal: [27.75, 30.2],
  leave: [30.2, 31.85],
  outside: [31.85, 34.1],
  price: [34.1, DURATION],
} as const;

// Key moments.
export const T = {
  scanSwipe: [2.55, 2.95] as const, // banana passes over the scanner
  beep: 2.8,
  place: [3.05, 3.5] as const, // banana into the bag
  settle: [3.25, 3.6] as const, // the brain plops down on the scale (nobody notices)
  error: 3.6, // screen goes red
  lift: [9.65, 10.0] as const, // Leo lifts the bag
  drop: [10.25, 10.55] as const, // and puts it back
  alarm: 11.05, // red light + alarm
  heads: 12.7, // shoppers snap round
  handsUp: [14.8, 15.0] as const,
  grape: 18.7,
  gasp: 25.0,
  staffWalk: [25.3, 26.3] as const,
  pick: [27.0, 27.45] as const, // staff lifts the brain off the scale
  ok: 29.4, // light goes green, ding
  turn: [30.35, 30.7] as const, // Leo turns to go
  walk: [30.7, 31.85] as const,
  bite: 33.1,
  scanBrain: 34.55,
};
