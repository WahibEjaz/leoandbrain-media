// Episode 3: "He ended the call."  All times in seconds.
export const FPS = 30;
export const DURATION = 36.8;

export type Who = "brain" | "leo" | "boss" | "pizza" | "scam" | "mom";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.12, dur: 1.55, chunks: [["WE", "SAID", "*“LOVE*", "*YOU”*"], ["TO", "THE", "*BOSS!*"]] },
  { id: "l02_boss", who: "boss", start: 2.3, dur: 2.03, chunks: [["GREAT."], ["SO,", "THE", "REPORT"], ["BY", "*FRIDAY?*"]] },
  { id: "l03_leo", who: "leo", start: 4.5, dur: 1.27, chunks: [["YEP!", "*LOVE*", "*YOU,*", "*BYE!*"]] },
  { id: "l04_brain", who: "brain", start: 6.3, dur: 2.77, chunks: [["CALL", "HIM", "BACK!"], ["*NO!*"], ["CALLING", "BACK", "MEANS"], ["WE", "*MEANT*", "*IT!*"]] },
  { id: "l05_brain", who: "brain", start: 9.25, dur: 2.33, chunks: [["NEW", "PLAN."], ["WE", "SAY", "IT", "TO"], ["*EVERYONE.*"], ["THEN", "IT'S", "*NORMAL!*"]] },
  { id: "l06_pizza", who: "pizza", start: 11.95, dur: 0.68, chunks: [["PIZZA", "PALACE!"]] },
  { id: "l07_leo", who: "leo", start: 12.8, dur: 2.02, chunks: [["ONE", "LARGE", "PEPPERONI."], ["*LOVE*", "*YOU,*", "*BYE!*"]] },
  { id: "l08_scam", who: "scam", start: 15.45, dur: 2.5, chunks: [["WE'RE", "CALLING", "ABOUT"], ["YOUR", "CAR'S", "EXTENDED..."]] },
  { id: "l09_leo", who: "leo", start: 17.95, dur: 0.98, chunks: [["*LOVE*", "*YOU,*", "*BYE!*"]] },
  { id: "l10_scam", who: "scam", start: 19.1, dur: 1.66, chunks: [["...NOBODY'S", "EVER"], ["*SAID*", "*THAT*", "TO", "ME."]] },
  { id: "l11_leo", who: "leo", start: 21.1, dur: 0.93, chunks: [["THANKS!", "*LOVE*", "*YOU!*"]] },
  { id: "l12_pizza", who: "pizza", start: 22.4, dur: 0.88, chunks: [["...LOVE", "YOU", "*TOO,*", "*MAN.*"]] },
  { id: "l13_brain", who: "brain", start: 23.45, dur: 0.83, chunks: [["IT'S", "*WORKING!*"]] },
  { id: "l14_brain", who: "brain", start: 25.0, dur: 1.06, chunks: [["OH", "NO."], ["HE", "*KNOWS.*"]] },
  { id: "l15_boss", who: "boss", start: 26.45, dur: 2.7, chunks: [["HEY,", "LEO."], ["ABOUT", "EARLIER..."], ["*LOVE*", "*YOU*", "*TOO,*", "BUDDY."]] },
  { id: "l16_brain", who: "brain", start: 29.4, dur: 1.0, chunks: [["WE", "HAVE", "A", "*DAD*", "*NOW.*"]] },
  { id: "l17_mom", who: "mom", start: 31.0, dur: 1.59, chunks: [["OKAY", "SWEETIE,"], ["LOVE", "YOU,", "BYE!"]] },
  { id: "l18_leo", who: "leo", start: 32.85, dur: 1.34, chunks: [["*NOTED.*"], ["*KIND*", "*REGARDS.*"]] },
  { id: "l19_brain", who: "brain", start: 34.4, dur: 1.92, chunks: [["WE", "SAID", "*“KIND*", "*REGARDS”*"], ["TO", "*MOM!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 1.95],
  call: [1.95, 6.15],
  backpedal: [6.15, 9.15],
  plan: [9.15, 11.8],
  pizza: [11.8, 15.35],
  scam: [15.35, 20.95],
  door: [20.95, 24.4],
  ring: [24.4, 26.3],
  bossBack: [26.3, 29.25],
  dad: [29.25, 30.5],
  momRing: [30.5, 30.95],
  mom: [30.95, 34.25],
  end: [34.25, DURATION],
} as const;

// Key moments.
export const T = {
  hangUp: 5.85,
  callBack: [6.35, 6.75] as const, // phone goes up toward the ear
  yank: [7.25, 7.45] as const, // "No!" phone yanked away
  scroll: [10.15, 10.9] as const, // the EVERYONE list unrolls
  doughFall: [14.0, 14.35] as const,
  scamFreeze: 18.05,
  tears: 19.0,
  handoff: [21.05, 21.5] as const,
  ring: 24.45,
  answer: 26.15,
  momRing: 30.5,
  momHangUp: 34.15,
};
