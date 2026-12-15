// Episode 4: "The barista got his name wrong."  All times in seconds.
export const FPS = 30;
export const DURATION = 33.0;

export type Who = "brain" | "leo" | "barista" | "woman";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
export const LINES: Line[] = [
  { id: "l01_brain", who: "brain", start: 0.1, dur: 1.87, chunks: [["LEO", "IS", "*GONE.*"], ["WE'RE", "*CLEO*", "*NOW!*"]] },
  { id: "l02_barista", who: "barista", start: 2.4, dur: 1.76, chunks: [["LARGE", "LATTE", "FOR..."], ["*CLEO?*"]] },
  { id: "l03_brain", who: "brain", start: 4.7, dur: 3.08, chunks: [["*NO!*"], ["CORRECTING", "HER"], ["IS", "SO", "*AWKWARD.*"], ["JUST", "BE", "*CLEO!*"]] },
  { id: "l04_leo", who: "leo", start: 7.92, dur: 0.76, chunks: [["*THAT'S*", "*ME!*"]] },
  { id: "l05_barista", who: "barista", start: 9.6, dur: 2.21, chunks: [["MORNING,", "*CLEO!*"], ["SO", "WHAT", "DO", "YOU"], ["DO,", "*CLEO?*"]] },
  { id: "l06_leo", who: "leo", start: 12.0, dur: 1.9, chunks: [["I'M", "A..."], ["*DOLPHIN*", "*DENTIST.*"]] },
  { id: "l07_brain", who: "brain", start: 14.05, dur: 1.65, chunks: [["CLEO'S", "LIFE", "IS"], ["*COOLER*", "THAN", "*OURS!*"]] },
  { id: "l08_barista", who: "barista", start: 16.2, dur: 1.05, chunks: [["HAPPY", "*BIRTHDAY,*", "*CLEO!*"]] },
  { id: "l09_brain", who: "brain", start: 18.3, dur: 1.71, chunks: [["CLEO", "HAS", "*MORE*", "*FRIENDS*"], ["THAN", "WE", "DO."]] },
  { id: "l10_barista", who: "barista", start: 20.95, dur: 1.46, chunks: [["FLAT", "WHITE", "FOR..."], ["*LEO?*"]] },
  { id: "l11_woman", who: "woman", start: 23.3, dur: 1.22, chunks: [["THAT'S..."], ["*ME.*"]] },
  { id: "l12_brain", who: "brain", start: 25.1, dur: 1.58, chunks: [["THERE", "ARE..."], ["*OTHERS.*"]] },
  { id: "l13_barista", who: "barista", start: 27.2, dur: 1.66, chunks: [["HEY", "CLEO,", "IS", "THAT"], ["*SHORT*", "FOR", "*SOMETHING?*"]] },
  { id: "l14_leo", who: "leo", start: 29.05, dur: 1.39, chunks: [["UH..."], ["*CLEOPATRA.*"]] },
  { id: "l15_brain", who: "brain", start: 30.95, dur: 1.23, chunks: [["WE'RE", "*CLEOPATRA*", "*NOW!*"]] },
];

// Scene cuts.
export const SCENES = {
  cold: [0, 2.15],
  order: [2.15, 3.72],
  cup: [3.72, 4.6],
  dilemma: [4.6, 8.35],
  sticker: [8.35, 9.35],
  nextDay: [9.35, 15.75],
  bday: [15.75, 20.75],
  twist: [20.75, 24.55],
  lock: [24.55, 27.0],
  button: [27.0, 30.75],
  end: [30.75, DURATION],
} as const;

// Key moments.
export const T = {
  finger: [4.45, 4.7] as const, // Leo raises a finger to correct her
  noFinger: [4.85, 5.05] as const, // "No!" finger drops
  take: [7.95, 8.3] as const, // takes the cup
  slap: 8.5, // sticker slaps onto the brain
  dolphin: 13.05,
  blow: [17.6, 17.9] as const,
  candlesOut: 17.85,
  reflex: [22.0, 22.25] as const, // Leo's hand twitches toward "Leo?"
  retract: [22.4, 22.7] as const,
  walk: [21.95, 22.75] as const, // the woman steps up
  grab: [22.75, 23.05] as const,
  lockHit: 24.55,
  endSlap: 30.85,
};
