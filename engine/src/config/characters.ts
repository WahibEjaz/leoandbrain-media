// Character proportions (3D units). Chibi build: the head is about a third of Leo's height.
export const LEO = {
  // Realistic cartoon build (about 3.3 heads tall standing). Origin = hips.
  headRadius: 0.62,
  headY: 1.93,
  shoulderX: 0.5,
  shoulderY: 0.99,
  hipX: 0.22,
  upperArm: 0.6,
  forearm: 0.55,
  thigh: 0.8,
  shin: 0.78,
}

export const BRAIN = {
  size: 0.55, // overall scale of the floating brain
  hoverAmplitude: 0.06,
  hoverSpeed: 0.15,
} as const;

export type LeoExpression = "calm" | "awkward_smile" | "frozen" | "panic" | "sad" | "blink" | "shout" | "silly" | "deadpan";
export type BrainExpression = "calm" | "alarm" | "smug" | "sad";
