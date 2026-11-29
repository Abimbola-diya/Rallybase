import type { RefObject } from 'react';

export type AnimationStage =
  | 'idle'
  | 'cursor-draw'
  | 'forward-rally'
  | 'reverse-rally'
  | 'mitosis'
  | 'flank-bounce'
  | 'word-impact'
  | 'logo-handoff'
  | 'smash-impact'
  | 'completed';

export interface WordmarkRefs {
  containerRef: RefObject<HTMLDivElement | null>;
  overlayBgRef: RefObject<HTMLDivElement | null>;
  wordmarkSvgRef: RefObject<SVGSVGElement | null>;
  rallyRef: RefObject<SVGGElement | null>;
  baseRef: RefObject<SVGGElement | null>;
  comRef: RefObject<SVGGElement | null>;
  ballRef: RefObject<HTMLDivElement | null>;
  ballShadowRef: RefObject<HTMLDivElement | null>;
  ball2Ref: RefObject<HTMLDivElement | null>;
  ball2ShadowRef: RefObject<HTMLDivElement | null>;
  splitBridgeRef: RefObject<SVGSVGElement | null>;
}

export type BallColorMode = 'dynamic' | 'static';

export type HollowMode = 'all' | 'base-only' | 'com-only';

export interface RallyIntroProps {
  /**
   * Callback fired once the ball has smashed through the screen and the transition resolves.
   */
  onComplete?: () => void;

  /**
   * Whether the animation triggers automatically on mount. Default: true.
   */
  autoStart?: boolean;

  /**
   * Enable synthesized procedural sound effects (ping pong hits & smash).
   */
  defaultSoundEnabled?: boolean;

  /**
   * Whether to display user replay / skip controls.
   */
  showControls?: boolean;

  /**
   * Loop the animation continuously for analysis instead of exiting after completion.
   */
  loop?: boolean;

  /**
   * Whether the tennis ball dynamically adopts each upcoming word's color ('dynamic')
   * or stays fixed pink with white stripes ('static').
   */
  defaultBallColorMode?: BallColorMode;

  /**
   * Hollow outline experiment mode:
   * 'all' starts all words hollow and fills each struck word 100% solid;
   * 'com-only' keeps only '.com' hollow when black.
   */
  defaultHollowMode?: HollowMode;
}
