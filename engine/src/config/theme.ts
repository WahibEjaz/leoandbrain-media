// All visual styling lives here. Change colors, sizes or fonts without touching animation code.
export const THEME = {
  colors: {
    // Leo palette
    leoHoodie: "#A8E6CF", // Mint green (signature)
    leoHoodieShade: "#86CFB3", // Pocket and cuffs
    leoPants: "#2D3748", // Dark denim
    leoSkin: "#F3BC8C", // Warm skin tone
    leoSkinShade: "#E8A877",
    leoHair: "#6B3F26", // Warm brown
    leoShoe: "#F7FAFC",
    leoSole: "#4A5568",
    phone: "#1A202C",
    phoneScreen: "#E6FFFA",

    // Brain palette
    brainBody: "#FF4081", // Electric neon pink (signature)
    brainGlow: "rgba(255, 64, 129, 0.4)",
    brainSirenRed: "#FF1744", // Alarm red
    brainCap: "#2C3E66", // Commander cap
    brainCapBadge: "#F6C343",

    // Environment: bright, saturated and clean, in the reference style
    roomBg: "#4F8DEA",
    wall: "#4F8DEA", // bright blue
    wallTrim: "#3F7BD6",
    floor: "#D9A46B",
    floorAlt: "#CE9960",
    couchColor: "#C7B49E", // warm beige
    couchCushion: "#D5C4AF",
    rug: "#F1E4CF",
    wood: "#A8743F",
    lampShade: "#FFF3D6",
    plantPot: "#E0704A",
    plantLeaf: "#4CB866",
    windowSky: "#CFEBFF",
    frame: "#FFFFFF",

    // Captions and UI
    captionText: "#FFFFFF",
    captionHighlight: "#E3262E", // Red box behind the key word
    captionOutline: "#000000",
    titleBubble: "#FFFFFF",
    titleText: "#111111",
    chatTheirs: "#E2E8F0",
    chatMine: "#38B2AC",
  },
  typography: {
    // Loaded from Google Fonts in src/config/fonts.ts
    titleFont: "Oswald",
    captionFont: "Barlow Semi Condensed", // heavy italic, like the reference captions
    fontSizeTitle: 96,
    fontSizeCaptions: 66,
  },
  layout: {
    width: 1080,
    height: 1920,
    fps: 30,
    safeSide: 80,
    titleTop: 150,
    captionTop: 1390,
  },
  animation: {
    brainHoverSpeed: 0.15,
    brainHoverAmplitude: 12,
  },
} as const;
