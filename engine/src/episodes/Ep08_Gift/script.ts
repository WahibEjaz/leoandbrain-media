// Episode 8: "Christmas Eve: she brought a gift."  All times in seconds.
export const FPS = 30;
export const DURATION = 22.3;

export type Who = "brain" | "leo" | "nora";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.1, dur: 2.26, chunks: [["SHE", "GOT", "US", "A", "*GIFT...*"], ["AND", "WE", "GOT", "HER"], ["*NOTHING!*"]] },
  { id: "l02_leo", who: "leo", start: 2.42, dur: 2.27, chunks: [["AWW!", "YOURS", "IS..."], ["UH..."], ["WAIT", "*RIGHT*", "*THERE!*"]] },
  { id: "l03_brain", who: "brain", start: 4.98, dur: 1.41, chunks: [["FIND", "A", "*GIFT!*"], ["*ANYTHING!*"]] },
  { id: "l04_brain", who: "brain", start: 6.55, dur: 0.76, chunks: [["A", "*POTATO?!*"]] },
  { id: "l05_brain", who: "brain", start: 7.42, dur: 0.76, chunks: [["THAT'S", "THE", "*REMOTE!*"]] },
  { id: "l06_brain", who: "brain", start: 8.28, dur: 1.07, chunks: [["JUST", "WRAP"], ["*SOMETHING!*"]] },
  { id: "l07_nora", who: "nora", start: 11.35, dur: 1.2, chunks: [["LEO?", "YOU", "OKAY"], ["IN", "*THERE?*"]] },
  { id: "l08_leo", who: "leo", start: 12.62, dur: 0.76, chunks: [["TOTALLY", "*NORMAL!*"]] },
  { id: "l09_leo", who: "leo", start: 13.65, dur: 0.91, chunks: [["MERRY", "*CHRISTMAS!*"]] },
  { id: "l10_nora", who: "nora", start: 16.0, dur: 1.4, chunks: [["TO", "*LEO...*"], ["LOVE,", "*NORA.*"]] },
  { id: "l11_leo", who: "leo", start: 17.65, dur: 0.76, chunks: [["GREAT", "*MINDS?*"]] },
  { id: "l12_nora", who: "nora", start: 19.65, dur: 1.61, chunks: [["OH!", "AND", "THIS", "ONE'S"], ["FROM", "THE", "*CAT.*"]] },
  { id: "l13_brain", who: "brain", start: 21.55, dur: 0.57, chunks: [["THE", "*CAT?!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 4.95], // doorstep two-shot: the gift, the stall, the slam
  search: [4.95, 6.45],
  potato: [6.45, 7.35],
  remote: [7.35, 8.25],
  wrap: [8.25, 11.1],
  letterbox: [11.1, 12.55],
  reply: [12.55, 13.45],
  hand: [13.45, 15.95],
  tag: [15.95, 17.5],
  minds: [17.5, 18.75],
  deadpan: [18.75, 19.55],
  cat: [19.55, 20.55],
  catClose: [20.55, 21.45],
  loop: [21.45, DURATION],
} as const;

// Key moments.
export const T = {
  stepBack: 4.28, // Leo backs into the house
  slam: 4.6, // the door slams in her face
  frenzy0: 9.0,
  frenzy1: 10.4,
  flap: 11.12, // the letterbox flap lifts
  doorOpen: 13.45,
  pass: 14.6, // the parcel goes to Nora
  tear: 15.0, // she tears it open
  share0: 17.6, // share card
  share1: 19.1,
  catGift: 20.75, // the cat lifts its chin: a tiny present
};
