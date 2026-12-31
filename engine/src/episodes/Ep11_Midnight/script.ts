// Episode 11: "New Year's Eve: the midnight hug" (New Year's Eve, 31 Dec 2026). Seconds.
export const FPS = 30;
export const DURATION = 21.15;

export type Who = "brain" | "leo" | "loner" | "host";
export type Line = { id: string; who: Who; start: number; dur: number; chunks: string[][] };
// chunks: each chunk is a list of words; a word wrapped in *stars* is highlighted (red box).
// The crowd's countdown is not captioned: the numbers pop on screen instead (COUNT below).
export const LINES: Line[] = [
  { id: "b01_nobody", who: "brain", start: 0.3, dur: 2.04, chunks: [["TEN", "SECONDS..."], ["AND", "WE", "HAVE"], ["*NOBODY*", "TO", "HUG!"]] },
  { id: "b02a_taken", who: "brain", start: 3.08, dur: 0.36, chunks: [["*TAKEN!*"]] },
  { id: "b02b_taken", who: "brain", start: 3.9, dur: 0.45, chunks: [["*TAKEN!*"]] },
  { id: "b03_dog", who: "brain", start: 5.05, dur: 1.65, chunks: [["THE", "DOG!"], ["HUG", "THE", "*DOG!*"]] },
  { id: "b04_date", who: "brain", start: 7.45, dur: 1.19, chunks: [["EVEN", "THE", "DOG"], ["HAS", "A", "*DATE!*"]] },
  { id: "b05_anything", who: "brain", start: 9.2, dur: 0.78, chunks: [["HUG", "*ANYTHING!*"]] },
  { id: "l01_ow", who: "leo", start: 10.55, dur: 0.52, chunks: [["*OWWWW!*"]] },
  { id: "b06_loner", who: "brain", start: 11.6, dur: 1.31, chunks: [["THERE!"], ["ANOTHER", "*LONER!*"]] },
  { id: "g01_hny", who: "loner", start: 16.65, dur: 0.82, chunks: [["HAPPY", "NEW", "YEAR."]] },
  { id: "b07_handshake", who: "brain", start: 17.6, dur: 0.95, chunks: [["A", "*HANDSHAKE?!*"]] },
  { id: "h01a_oops", who: "host", start: 18.75, dur: 0.85, chunks: [["OOPS!"], ["CLOCK'S", "*FAST!*"]] },
  { id: "h01b_top", who: "host", start: 19.75, dur: 0.5, chunks: [["FROM", "THE", "*TOP!*"]] },
  { id: "b08_again", who: "brain", start: 20.45, dur: 0.5, chunks: [["*AGAIN?!*"]] },
];

// The crowd's countdown (two voices, one clip each, split at the silences). [time, number]
export const COUNT: [number, string][] = [
  [0.0, "10"],
  [2.4, "9"],
  [3.45, "8"],
  [4.45, "7"],
  [6.75, "6"],
  [8.75, "5"],
  [10.05, "4"],
  [11.15, "3"],
  [13.0, "2"],
  [15.0, "1"],
];

// Scene cuts.
export const SCENES = {
  cold: [0, 2.4], // wide: Leo alone between two couples, the host's TV clock on 10, the brain glowing red
  taken1: [2.4, 3.45], // whip left: the young couple, nose to nose
  taken2: [3.45, 4.45], // whip right: the old couple slow dancing
  dog: [4.45, 6.75], // "Hug the DOG!": Leo reaches for the big fluffy dog
  dogrun: [6.75, 8.75], // the dog runs past him and leaps into its owner's arms
  anything: [8.75, 10.05], // "Hug ANYTHING!": Leo spins round
  cactus: [10.05, 11.15], // he hugs the cactus: "Owwww!"
  loner: [11.15, 13.0], // "There! Another loner!" and the eye lock across the room
  run: [13.0, 15.0], // slow-motion run towards each other (share card)
  meet: [15.0, 17.55], // ONE... "HAPPY NEW YEAR!" confetti, and a firm handshake
  shake: [17.55, 18.7], // "A HANDSHAKE?!"
  host: [18.7, 20.35], // the host by the TV: "Oops! Clock's fast! From the top!"
  final: [20.35, DURATION], // the cold-open frame again, TV back on 10: "AGAIN?!"
} as const;

// Key moments.
export const T = {
  hny: 15.5, // the crowd shouts HAPPY NEW YEAR, confetti
  shake0: 16.1, // the handshake starts
  hug: 10.2, // Leo hugs the cactus
  dogGo: 6.8, // the dog runs off
  dogLeap: 7.3, // the dog leaps into its owner's arms
  lock: 12.55, // eye lock
  meet: 15.1,
  tvBack: 19.8, // the TV clock jumps back to 10
  share0: 13.15, // share card
  share1: 14.65,
};
