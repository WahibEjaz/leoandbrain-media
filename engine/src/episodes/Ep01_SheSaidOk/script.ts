// Episode 1: "She replied 'ok.'"  All times in seconds.
export const FPS = 30;
export const DURATION = 31.1;

export type Line = { id: string; who: "narr" | "brain" | "leo" | "her"; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.15, dur: 1.78, chunks: [["PACK", "EVERYTHING."], ["WE'RE", "LEAVING", "THE", "*COUNTRY!*"]] },
  { id: "l02_narr", who: "narr", start: 2.45, dur: 3.85, chunks: [["TEN", "MINUTES", "AGO,"], ["LEO", "SENT", "HER"], ["*FORTY-TWO*", "*LINES*"], ["ABOUT", "DINNER."]] },
  { id: "l03_narr", who: "narr", start: 6.45, dur: 3.24, chunks: [["SHE", "REPLIED", "WITH"], ["TWO", "LETTERS..."], ["AND", "A", "*FULL*", "*STOP.*"]] },
  { id: "l04_brain", who: "brain", start: 10.0, dur: 4.76, chunks: [["A", "*FULL*", "*STOP?!*"], ["NOT", "AN", "EXCLAMATION", "MARK."], ["NOT", "A", "SMILEY", "FACE."], ["A", "*FULL*", "*STOP!*"]] },
  { id: "l05_narr", who: "narr", start: 15.2, dur: 2.02, chunks: [["THE", "BRAIN", "OPENED"], ["AN", "*INVESTIGATION.*"]] },
  { id: "l06_brain", who: "brain", start: 17.4, dur: 5.52, chunks: [["*FOUR*", "*THOUSAND*", "SIMULATIONS."], ["IN", "EVERY", "SINGLE", "ONE..."], ["YOU", "DIE", "ALONE."], ["IN", "A", "*SWAMP.*"]] },
  { id: "l07_narr", who: "narr", start: 23.25, dur: 0.49, chunks: [["THEN..."]] },
  { id: "l08_narr", who: "narr", start: 24.45, dur: 0.79, chunks: [["*THREE*", "*DOTS.*"]] },
  { id: "l09_brain", who: "brain", start: 26.35, dur: 1.3, chunks: [["NEVER", "DOUBTED", "HER"], ["FOR", "A", "SECOND."]] },
  { id: "l10_narr", who: "narr", start: 28.0, dur: 0.88, chunks: [["LEO", "REPLIED..."]] },
  { id: "l11_leo", who: "leo", start: 29.02, dur: 0.46, chunks: [["*“OK.”*"]] },
  { id: "l12_her", who: "her", start: 29.85, dur: 0.88, chunks: [["*PACK*", "*EVERYTHING.*"]] },
];

// Scene cuts.
export const SCENES = {
  packing: [0, 2.3],
  couchText: [2.3, 9.85],
  magnify: [9.85, 15.05],
  board: [15.05, 23.1],
  dots: [23.1, 25.4],
  relief: [25.4, 26.2],
  smug: [26.2, 27.85],
  reply: [27.85, 29.65],
  her: [29.65, DURATION],
} as const;

// Key moments.
export const T = {
  longMsgStart: 2.6,
  longMsgSent: 4.7,
  okArrives: 7.9,
  fullStopHit: 9.25,
  dotFillStart: 14.35,
  boardCards: [15.35, 15.7, 16.05, 16.4, 16.75],
  strings: [17.7, 18.5, 19.3, 20.1, 20.9],
  swampSlam: 22.3,
  dotsAppear: 24.0,
  twistMsg: 25.45,
  kick: 26.25,
  sip: 26.6,
  replySent: 29.0,
  herLid: 29.75,
};
