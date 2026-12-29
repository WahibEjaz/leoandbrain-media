// Episode 10: "Dec 29: Merry Christmas or Happy New Year?" (the week between Christmas and New Year). Seconds.
export const FPS = 30;
export const DURATION = 23.35;

export type Who = "brain" | "leo" | "lady" | "tree" | "door";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.1, dur: 2.1, chunks: [["MERRY", "CHRISTMAS..."], ["OR", "*HAPPY*", "*NEW*", "*YEAR?!*"]] },
  { id: "l02_leo", who: "leo", start: 2.35, dur: 0.97, chunks: [["MERRY", "*CHRISTMAS!*"]] },
  { id: "l03_lady", who: "lady", start: 3.45, dur: 1.29, chunks: [["CHRISTMAS", "WAS"], ["*FRIDAY.*"]] },
  { id: "l04_brain", who: "brain", start: 4.85, dur: 0.61, chunks: [["TOO", "*LATE!*"]] },
  { id: "l05_leo", who: "leo", start: 5.6, dur: 1.33, chunks: [["I", "MEAN..."], ["HAPPY", "*NEW*", "*YEAR!*"]] },
  { id: "l06_lady", who: "lady", start: 7.05, dur: 0.82, chunks: [["IT'S", "*TUESDAY.*"]] },
  { id: "l07_brain", who: "brain", start: 8.0, dur: 1.32, chunks: [["TOO", "*EARLY!*"], ["SAY", "*BOTH!*"]] },
  { id: "l08_leo", who: "leo", start: 9.45, dur: 1.98, chunks: [["MERRY", "CHRISTMAS", "AND"], ["A", "HAPPY", "NEW", "YEAR"], ["AND", "A—"]] },
  { id: "l09_brain", who: "brain", start: 11.75, dur: 1.11, chunks: [["MIX", "THEM!"], ["*FAST!*"]] },
  { id: "l10_leo", who: "leo", start: 12.95, dur: 1.17, chunks: [["MERRY..."], ["*CHRISMYEAR?*"]] },
  { id: "l11_tree", who: "tree", start: 14.3, dur: 0.62, chunks: [["...BLESS", "*YOU.*"]] },
  { id: "l12_brain", who: "brain", start: 15.05, dur: 1.06, chunks: [["WE", "BROKE"], ["*ENGLISH.*"]] },
  { id: "l13_tree", who: "tree", start: 16.5, dur: 1.69, chunks: [["MERRY", "*CHRISMYEAR,*"], ["MATE!"]] },
  { id: "l14_door", who: "door", start: 18.3, dur: 1.45, chunks: [["OH!"], ["MERRY", "*CHRISMYEAR!*"]] },
  { id: "l15_brain", who: "brain", start: 19.85, dur: 1.06, chunks: [["IT'S", "*CATCHING*", "*ON!*"]] },
  { id: "l16_lady", who: "lady", start: 21.0, dur: 1.42, chunks: [["MERRY", "*CHRISMYEAR,*"], ["LEO!"]] },
  { id: "l17_leo", who: "leo", start: 22.6, dur: 0.58, chunks: [["...BLESS", "*YOU.*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 2.3], // in the lift: the neighbour smiles, Leo frozen, the brain glowing red
  try1: [2.3, 5.5], // "Merry Christmas!" / "Christmas was Friday." / "Too LATE!"
  try2: [5.5, 7.95], // "Happy New Year!" / "It's Tuesday."
  both: [7.95, 11.42], // "Say BOTH!" and the long greeting, DING, the dead tree shoved in his face
  tree: [11.42, 16.25], // "Mix them!" / "Merry... Chrismyear?" / "...Bless you." / "We broke ENGLISH."
  lobby: [16.25, 20.95], // the lobby: the tree man and the doorman, "It's CATCHING ON!"
  final: [20.95, DURATION], // back inside, cold-open framing: "Merry Chrismyear, Leo!" / "...Bless you."
} as const;

// Key moments.
export const T = {
  stamp1: 4.78, // EXPIRED stamp
  stamp2: 7.9, // TOO SOON stamp
  ding1: 10.85, // the lift stops at floor 4
  treeIn: 11.28, // the tree starts to swing in
  treeHit: 11.42, // it hits Leo mid-sentence
  bless: 14.3,
  share0: 15.2, // share card
  share1: 16.7,
  ding2: 16.12, // lobby
  doorsOpen: 16.25,
  trend: 19.95, // #CHRISMYEAR trending pop
  wave: 20.95,
  // floor numbers on the lift display, counting down
  floors: [
    [0, "9"],
    [3.2, "8"],
    [5.9, "7"],
    [8.4, "6"],
    [9.9, "5"],
    [10.6, "4"],
    [12.6, "3"],
    [14.4, "2"],
    [15.4, "1"],
    [16.0, "G"],
  ] as [number, string][],
};
