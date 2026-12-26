// Episode 9: "Christmas leftovers: Mom's box can't go back empty."  All times in seconds.
export const FPS = 30;
export const DURATION = 21.15;

export type Who = "brain" | "leo" | "mom";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.1, dur: 1.96, chunks: [["WE", "CAN'T", "GIVE", "MOM'S"], ["BOX", "BACK..."], ["*EMPTY!*"]] },
  { id: "l02_leo", who: "leo", start: 2.2, dur: 1.16, chunks: [["IT'S", "JUST", "A", "*BOX.*"]] },
  { id: "l03_brain", who: "brain", start: 3.4, dur: 0.89, chunks: [["IT'S", "A", "*TEST!*"]] },
  { id: "l04_brain", who: "brain", start: 4.85, dur: 1.64, chunks: [["ONE", "*NUGGET?!*"], ["SHE'LL", "THINK", "WE'RE"], ["*BROKE!*"]] },
  { id: "l05_brain", who: "brain", start: 6.65, dur: 0.67, chunks: [["COOK", "*SOMETHING!*"]] },
  { id: "l06_leo", who: "leo", start: 9.4, dur: 1.2, chunks: [["IS", "THIS..."], ["*LASAGNA?*"]] },
  { id: "l07_brain", who: "brain", start: 10.68, dur: 0.85, chunks: [["IT", "IS", "*NOW!*"]] },
  { id: "l08_leo", who: "leo", start: 11.75, dur: 1.13, chunks: [["MADE", "IT", "*MYSELF!*"]] },
  { id: "l12_mom", who: "mom", start: 13.3, dur: 1.18, chunks: [["HMM."], ["WHAT", "IS", "*IT?*"]] },
  { id: "l13_leo", who: "leo", start: 14.55, dur: 0.69, chunks: [["*LASAGNA!*"]] },
  { id: "l09_mom", who: "mom", start: 16.05, dur: 1.34, chunks: [["OHH!"], ["MY", "BABY", "*COOKED!*"]] },
  { id: "l10_mom", who: "mom", start: 17.6, dur: 2.11, chunks: [["TAKE", "SOME", "FOOD", "HOME."], ["AND", "BRING", "MY"], ["*BOXES*", "*BACK!*"]] },
  { id: "l11_brain", who: "brain", start: 19.9, dur: 1.08, chunks: [["WE'LL", "NEVER", "BE"], ["*FREE!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 4.35], // Leo's kitchen: the empty box, the brain glowing red
  nugget: [4.35, 6.6], // one lonely nugget goes in
  cook: [6.6, 11.62], // the pan goes up in flames, the smoke alarm, the black brick
  door: [11.62, 15.25], // Mom's door: "Made it myself!", the lid pops in a puff of smoke
  knock: [15.25, 16.0], // she knocks on the lasagna
  proud: [16.0, 17.45], // "My baby COOKED!"
  stack: [17.45, 19.82], // five full boxes land in his arms
  loop: [19.82, DURATION], // back in his kitchen, cold-open framing, five empty boxes
} as const;

// Key moments.
export const T = {
  drop: 4.45, // the nugget falls
  plink: 4.72, // it lands
  fire: 7.35, // FWOOSH
  alarm0: 7.7,
  alarm1: 11.62,
  fireOut: 9.05,
  turn: 9.2, // Leo turns round with the pan
  pour: 10.95, // he tips the brick into the box
  lidPop: 13.0, // the lid pops open in a puff of smoke
  knock1: 15.42,
  knock2: 15.7,
  take: 16.05, // Mom takes the box and hugs it
  share0: 16.1, // share card
  share1: 17.6,
  boxes: [17.55, 17.88, 18.21, 18.54, 18.87], // the five boxes land
};
