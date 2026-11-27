/**
 * Design tokens and animation constants for Rallybase intro motion.
 */

export const INTRO_COLORS = {
  // Initial states
  purple: '#6B35EC',
  black: '#090319',
  pink: '#FF2E93',
  white: '#FFFFFF',

  // Ball - pink & white striped tennis ball
  ballCore: '#FF2E93',
  ballHighlight: '#FF63AF',
  ballShade: '#D41573',
  ballSeam: '#FFFFFF',
  ballShadowColor: 'rgba(9, 3, 25, 0.18)',

  // Swapped states on return rally
  swappedRally: '#090319', // Turns black
  swappedBase: '#6B35EC',  // Turns purple
  swappedPink: '#FF2E93',  // Retains vibrant pink glow
} as const;

export const INTRO_TIMINGS = {
  // Each forward arc (half up + half down = one arc between words)
  arcDuration: 0.52,

  // Return rally slightly snappier
  returnArcDuration: 0.44,

  // Anticipation freeze before smash
  smashWindup: 0.10,

  // Climax smash
  smashDuration: 0.42,

  // Shake
  shakeDuration: 0.22,
} as const;

export const BALL_SPECS = {
  renderSize: 20,         // native 1:1 vector box (prevents GPU downscale blur)
  diameter: 20,           // visual resting size in px
  baseScale: 1,           // 1:1 resting scale
  squashX: 1.24,          // horizontal spread on impact
  squashY: 0.74,          // vertical compression on impact
  stretchY: 1.12,         // vertical elongation falling through air
  stretchX: 0.92,         // horizontal compression when stretched
  arcHeight: 112,         // px peak above the text baseline
  maxSmashScale: 92,      // 20px * 92 = 1840px full-viewport smash
  totalSwarmBalls: 20,    // total balls after chain-reaction mitosis (Ball 1 + Ball 2 + 18 children)
} as const;

export interface FontOption {
  id: string;
  label: string;
  fontFamily: string;
  weight: number;
  letterSpacing: string;
}

export const BRAND_FONTS: FontOption[] = [
  {
    id: 'pp-neue-montreal',
    label: 'PP Neue Montreal',
    fontFamily: "'PP Neue Montreal', sans-serif",
    weight: 500,
    letterSpacing: '-0.025em',
  },
  {
    id: 'satoshi',
    label: 'Satoshi',
    fontFamily: "'Satoshi', sans-serif",
    weight: 500,
    letterSpacing: '-0.025em',
  },
  {
    id: 'general-sans',
    label: 'General Sans',
    fontFamily: "'General Sans', sans-serif",
    weight: 500,
    letterSpacing: '-0.02em',
  },
  {
    id: 'clash-display',
    label: 'Clash Display',
    fontFamily: "'Clash Display', sans-serif",
    weight: 500,
    letterSpacing: '-0.015em',
  },
  {
    id: 'cabinet-grotesk',
    label: 'Cabinet Grotesk',
    fontFamily: "'Cabinet Grotesk', sans-serif",
    weight: 500,
    letterSpacing: '-0.02em',
  },
];

export interface WordColorTriplet {
  rally: string;
  base: string;
  com: string;
}

export interface ColorComboOption {
  id: string;
  label: string;
  start: WordColorTriplet;
  forward: WordColorTriplet;
  backward: WordColorTriplet;
}

export const COLOR_COMBOS: ColorComboOption[] = [
  {
    id: 'pink-to-purple',
    label: 'Pink → Purple',
    start: { rally: INTRO_COLORS.black, base: INTRO_COLORS.pink, com: INTRO_COLORS.black },
    forward: { rally: INTRO_COLORS.pink, base: INTRO_COLORS.black, com: INTRO_COLORS.pink },
    backward: { com: INTRO_COLORS.black, base: INTRO_COLORS.purple, rally: INTRO_COLORS.black },
  },
  {
    id: 'pink-black',
    label: 'Pink & Black',
    start: { rally: INTRO_COLORS.black, base: INTRO_COLORS.black, com: INTRO_COLORS.pink },
    forward: { rally: INTRO_COLORS.pink, base: INTRO_COLORS.pink, com: INTRO_COLORS.black },
    backward: { com: INTRO_COLORS.pink, base: INTRO_COLORS.black, rally: INTRO_COLORS.black },
  },
  {
    id: 'purple-to-pink',
    label: 'Purple → Pink',
    start: { rally: INTRO_COLORS.black, base: INTRO_COLORS.black, com: INTRO_COLORS.purple },
    forward: { rally: INTRO_COLORS.purple, base: INTRO_COLORS.purple, com: INTRO_COLORS.black },
    backward: { com: INTRO_COLORS.pink, base: INTRO_COLORS.black, rally: INTRO_COLORS.black },
  },
  {
    id: 'purple-pink',
    label: 'Purple & Pink',
    start: { rally: INTRO_COLORS.purple, base: INTRO_COLORS.purple, com: INTRO_COLORS.pink },
    forward: { rally: INTRO_COLORS.pink, base: INTRO_COLORS.pink, com: INTRO_COLORS.purple },
    backward: { com: INTRO_COLORS.pink, base: INTRO_COLORS.purple, rally: INTRO_COLORS.purple },
  },
];
