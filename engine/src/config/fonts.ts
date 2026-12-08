import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadArchivoBlack } from "@remotion/google-fonts/ArchivoBlack";
import { loadFont as loadBarlowSemi } from "@remotion/google-fonts/BarlowSemiCondensed";
import { loadFont as loadOswald } from "@remotion/google-fonts/Oswald";

export const montserrat = loadMontserrat("normal", { weights: ["800", "900"], subsets: ["latin"] });
export const archivoBlack = loadArchivoBlack("normal", { weights: ["400"], subsets: ["latin"] });
// Captions: heavy italic semi-condensed, like the reference reels.
export const barlowSemi = loadBarlowSemi("italic", { weights: ["800"], subsets: ["latin"] });
// Title cards: condensed, mixed case.
export const oswald = loadOswald("normal", { weights: ["600"], subsets: ["latin"] });
