// Episode 7: "Mom said “on three.”"  All times in seconds.
export const FPS = 30;
export const DURATION = 34.2;

export type Who = "brain" | "leo" | "mom" | "dad" | "sis" | "gran";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l02_mom", who: "mom", start: 0.0, dur: 0.32, chunks: [["ONE..."]] },
  { id: "l01_brain", who: "brain", start: 0.3, dur: 3.22, chunks: [["ON", "THREE..."], ["OR", "*AFTER*", "*THREE?!*"], ["WE", "HAVE", "*ONE*", "*SECOND!*"]] },
  { id: "l03_mom", who: "mom", start: 3.55, dur: 0.43, chunks: [["TWO..."]] },
  { id: "l04_mom", who: "mom", start: 4.1, dur: 0.41, chunks: [["THREE!"]] },
  { id: "l05_mom", who: "mom", start: 4.75, dur: 1.13, chunks: [["LEO!", "YOU", "*BLINKED.*"]] },
  { id: "l06_mom", who: "mom", start: 6.05, dur: 1.39, chunks: [["AGAIN.", "SAY", "*CHEESE!*"]] },
  { id: "l07_brain", who: "brain", start: 7.5, dur: 0.75, chunks: [["DO", "WE", "*SAY*", "IT?!"]] },
  { id: "l08_leo", who: "leo", start: 8.32, dur: 1.29, chunks: [["*CHEEEEESE!*"]] },
  { id: "l09_brain", who: "brain", start: 9.95, dur: 1.12, chunks: [["NOBODY", "ELSE"], ["*SAID*", "*IT!*"]] },
  { id: "l10_mom", who: "mom", start: 11.4, dur: 1.18, chunks: [["OKAY,", "NOW", "A"], ["*SILLY*", "ONE!"]] },
  { id: "l11_brain", who: "brain", start: 12.7, dur: 1.46, chunks: [["WE", "DON'T", "HAVE"], ["A", "*SILLY*", "*FACE!*"]] },
  { id: "l12_dad", who: "dad", start: 16.2, dur: 0.97, chunks: [["WE", "DON'T", "DO", "*SILLY.*"]] },
  { id: "l13_leo", who: "leo", start: 17.3, dur: 2.42, chunks: [["WAIT.", "IS", "IT"], ["*ON*", "THREE..."], ["OR", "*AFTER*", "THREE?"]] },
  { id: "l14_dad", who: "dad", start: 19.85, dur: 0.59, chunks: [["*ON*", "THREE!"]] },
  { id: "l15_sis", who: "sis", start: 20.4, dur: 1.09, chunks: [["*AFTER*", "THREE!"]] },
  { id: "l16_gran", who: "gran", start: 21.4, dur: 1.06, chunks: [["YOU", "GO", "ON"], ["*CHEESE!*"]] },
  { id: "l17_brain", who: "brain", start: 22.6, dur: 0.94, chunks: [["*NOBODY*", "*KNOWS!*"]] },
  { id: "l18_mom", who: "mom", start: 23.65, dur: 1.56, chunks: [["RELAX.", "I", "TAKE", "IT"], ["ON", "*TWO.*"]] },
  { id: "l19_leo", who: "leo", start: 25.28, dur: 0.53, chunks: [["*TWO?!*"]] },
  { id: "l22_mom", who: "mom", start: 27.9, dur: 1.82, chunks: [["PERFECT!", "THAT'S", "THE"], ["*CHRISTMAS*", "*CARD.*"]] },
  { id: "l23_mom", who: "mom", start: 30.85, dur: 1.09, chunks: [["OKAY,", "ONE", "MORE!"]] },
  { id: "l24_brain", who: "brain", start: 32.05, dur: 1.6, chunks: [["ON", "TWO..."], ["OR", "*AFTER*", "*TWO?!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 3.8],
  photo1: [3.8, 6.0],
  mom1: [6.0, 7.45],
  close2: [7.45, 8.3],
  take2: [8.3, 9.2],
  photo2: [9.2, 11.35],
  mom2: [11.35, 12.65],
  close3: [12.65, 14.2],
  take3: [14.2, 14.85],
  photo3: [14.85, 16.15],
  dad: [16.15, 17.25],
  ask: [17.25, 19.8],
  argue: [19.8, 22.55],
  nobody: [22.55, 23.6],
  mom3: [23.6, 25.25],
  two: [25.25, 25.62],
  photo4: [25.62, 27.8],
  card: [27.8, 30.8],
  loop: [30.8, DURATION],
} as const;

// Key moments.
export const T = {
  count1: 0.0,
  count2: 3.55,
  flash1: 3.8, // the flash goes off on "two"
  cheese: 8.32,
  flash2: 9.2,
  silly: 14.3,
  flash3: 14.85,
  hand: 17.3, // Leo puts his hand up
  whip: 18.75, // the family whips round to look at him
  flash4: 25.62,
  countLoop: 32.0,
};
