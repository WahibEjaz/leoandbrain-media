// Episode 6: "He said bye... then walked the same way."  All times in seconds.
export const FPS = 30;
export const DURATION = 37.9;

export type Who = "brain" | "leo" | "cw";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.15, dur: 1.6, chunks: [["WE", "SAID", "*BYE...*"], ["*SIX*", "*MINUTES*", "AGO!"]] },
  { id: "l02_cw", who: "cw", start: 2.75, dur: 0.87, chunks: [["OKAY,", "BYE", "LEO!"]] },
  { id: "l03_leo", who: "leo", start: 3.7, dur: 0.73, chunks: [["BYE!", "SEE", "YA!"]] },
  { id: "l04_brain", who: "brain", start: 6.1, dur: 0.47, chunks: [["OH", "*NO.*"]] },
  { id: "l05_brain", who: "brain", start: 7.1, dur: 0.75, chunks: [["SAY", "*SOMETHING!*"]] },
  { id: "l06_leo", who: "leo", start: 8.0, dur: 1.28, chunks: [["SO...", "WE", "*MEET*", "*AGAIN.*"]] },
  { id: "l08_brain", who: "brain", start: 9.4, dur: 0.69, chunks: [["LIKE", "A", "*VILLAIN?!*"]] },
  { id: "l07_cw", who: "cw", start: 10.3, dur: 0.88, chunks: [["HA...", "YEAH."]] },
  { id: "l09_brain", who: "brain", start: 12.55, dur: 1.03, chunks: [["FAKE", "A", "*PHONE*", "*CALL!*"]] },
  { id: "l10_leo", who: "leo", start: 13.95, dur: 1.21, chunks: [["HELLO?", "YES."], ["*BIG*", "*NEWS.*"]] },
  { id: "l11_brain", who: "brain", start: 15.8, dur: 0.63, chunks: [["IT'S", "*RINGING!*"]] },
  { id: "l12_brain", who: "brain", start: 17.3, dur: 1.67, chunks: [["*STOP!*"], ["LOOK", "AT", "A", "*SHOP!*"]] },
  { id: "l13_cw", who: "cw", start: 20.0, dur: 1.08, chunks: [["OOH.", "*WIGS?*"]] },
  { id: "l14_leo", who: "leo", start: 21.3, dur: 1.23, chunks: [["YEAH...", "THEY'RE"], ["FOR", "MY", "*DOG.*"]] },
  { id: "l15_brain", who: "brain", start: 24.55, dur: 0.54, chunks: [["LOST", "*HER.*"]] },
  { id: "l16_cw", who: "cw", start: 26.95, dur: 1.12, chunks: [["WAIT...", "YOU", "LIVE", "*HERE?*"]] },
  { id: "l17_brain", who: "brain", start: 28.15, dur: 0.78, chunks: [["WE'RE", "*NEIGHBOURS?!*"]] },
  { id: "l18_leo", who: "leo", start: 29.05, dur: 1.86, chunks: [["SINCE...", "*2019.*"]] },
  { id: "l19_cw", who: "cw", start: 31.0, dur: 0.44, chunks: [["...ME", "*TOO.*"]] },
  { id: "l20_cw", who: "cw", start: 31.75, dur: 0.36, chunks: [["...BYE."]] },
  { id: "l21_leo", who: "leo", start: 31.9, dur: 0.68, chunks: [["...BYE."]] },
  { id: "l22_leo", who: "leo", start: 34.15, dur: 0.47, chunks: [["...MORNING."]] },
  { id: "l23_cw", who: "cw", start: 34.7, dur: 0.4, chunks: [["MORNING."]] },
  { id: "l24_brain", who: "brain", start: 35.45, dur: 1.92, chunks: [["WE", "SAID", "*HI...*"], ["*SIX*", "*MINUTES*", "AGO!"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 2.4],
  flash: [2.4, 7.0],
  walk1: [7.0, 12.5],
  call: [12.5, 17.2],
  stop: [17.2, 18.95],
  wig: [18.95, 23.4],
  home: [23.4, 25.4],
  twist: [25.4, 31.55],
  bye: [31.55, 33.1],
  morning: [33.1, 35.3],
  loop: [35.3, DURATION],
} as const;

// Key moments.
export const T = {
  waveCw: [2.7, 3.6] as const,
  waveLeo: [3.65, 4.45] as const,
  turn: [4.5, 4.85] as const, // both turn the same way
  walkFrom: 4.85,
  glance: [5.35, 5.6] as const, // they look at each other
  tumble: [11.0, 12.45] as const, // tumbleweed rolls past
  phoneUp: [13.55, 13.85] as const,
  ring: 15.3,
  jolt: [15.3, 15.45] as const,
  halt: 17.35, // Leo stops dead
  cwIn: [19.2, 19.75] as const, // coworker steps into the window shot
  facepalm: 22.55,
  leoIn: [23.4, 24.3] as const,
  cwWalk: [25.45, 26.35] as const,
  look: [26.45, 26.75] as const,
  swivel: [27.0, 27.4] as const,
  slam: 32.75,
  doorsOpen: [33.35, 33.75] as const,
  stepOut: [33.7, 34.05] as const,
};
