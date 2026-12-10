// Episode 2: "He held the door."  All times in seconds.
export const FPS = 30;
export const DURATION = 33.3;

export type Line = { id: string; who: "narr" | "brain" | "leo" | "her"; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.12, dur: 1.37, chunks: [["WE", "CAN", "*NEVER*"], ["LET", "GO", "OF", "THIS", "DOOR!"]] },
  { id: "l02_narr", who: "narr", start: 2.2, dur: 1.97, chunks: [["LEO", "HELD", "THE", "DOOR"], ["FOR", "A", "STRANGER..."]] },
  { id: "l03_narr", who: "narr", start: 4.45, dur: 1.29, chunks: [["WHO", "WAS", "*VERY*", "*FAR*", "*AWAY.*"]] },
  { id: "l04_brain", who: "brain", start: 6.85, dur: 2.9, chunks: [["*SHE*", "*SAW*", "*US!*"], ["IF", "WE", "LET", "GO", "NOW,"], ["WE'RE", "THE", "GUY"], ["WHO", "*LET*", "*GO!*"]] },
  { id: "l05_narr", who: "narr", start: 10.1, dur: 1.19, chunks: [["THEN", "SHE", "DID"], ["THE", "*LITTLE*", "*JOG.*"]] },
  { id: "l06_brain", who: "brain", start: 11.85, dur: 1.99, chunks: [["NOT", "THE", "*JOG!*"], ["NOW", "WE'RE", "*BOTH*", "*SUFFERING!*"]] },
  { id: "l07_narr", who: "narr", start: 14.25, dur: 1.77, chunks: [["SO", "LEO", "DID"], ["THE", "*“NO*", "*RUSH”*", "HAND."]] },
  { id: "l08_brain", who: "brain", start: 16.95, dur: 1.24, chunks: [["NOT", "*THAT*", "*MUCH*"], ["NO", "RUSH!"]] },
  { id: "l09_brain", who: "brain", start: 18.5, dur: 2.21, chunks: [["AT", "THIS", "SPEED,"], ["SHE", "ARRIVES..."], ["*THURSDAY.*"]] },
  { id: "l10_brain", who: "brain", start: 21.4, dur: 3.63, chunks: [["HOLD", "THE", "LINE,", "*SOLDIER!*"], ["YOUR", "ARM", "IS", "WEAK,"], ["BUT", "YOUR", "*MANNERS*"], ["ARE", "*STRONG!*"]] },
  { id: "l11_leo", who: "leo", start: 25.55, dur: 0.77, chunks: [["AFTER", "*YOU!*"]] },
  { id: "l12_her", who: "her", start: 26.6, dur: 1.44, chunks: [["OH,", "NO,"], ["AFTER", "*YOU!*"]] },
  { id: "l13_leo", who: "leo", start: 28.45, dur: 0.68, chunks: [["I", "*INSIST.*"]] },
  { id: "l14_her", who: "her", start: 29.3, dur: 0.88, chunks: [["I", "*INSIST!*"]] },
  { id: "l01_brain", who: "brain", start: 31.45, dur: 1.37, chunks: [["WE", "CAN", "*NEVER*"], ["LET", "GO", "OF", "THIS", "DOOR!"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 1.95],
  day: [1.95, 4.35],
  reveal: [4.35, 6.7],
  sawUs: [6.7, 9.95],
  jog: [9.95, 11.75],
  suffer: [11.75, 14.1],
  noRush: [14.1, 16.25],
  bench: [16.25, 18.35],
  lapse: [18.35, 22.9],
  salute: [22.9, 25.25],
  arrive: [25.25, 28.3],
  standoff: [28.3, DURATION],
} as const;

// Key moments.
export const T = {
  doorSwing: 2.15,
  pan: [4.4, 4.95] as const,
  tag: 5.25,
  wave: 6.0,
  jogStart: 10.05,
  handWave: 14.9,
  dayCycle: 19.4, // first sunrise of the time-lapse
  cycleLen: 0.9,
  pigeon: 20.9,
  snowStart: 22.4,
  salute: 23.05,
  herDoor: [26.15, 26.6] as const,
  horror: 27.95,
  pileUp: [30.3, 31.3] as const,
  pushIn: [30.3, 31.35] as const,
};

// Leo stands on the left of the doorway; the stranger comes along the sidewalk from far down +x.
export const LEO_POS: [number, number, number] = [-2.45, 1.8, 2.3];
export const HER_DOOR_POS: [number, number, number] = [2.45, 1.8, 2.3];
export const UNITS_PER_METRE = 2.4;
