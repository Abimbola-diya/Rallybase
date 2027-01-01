import gsap from 'gsap';

export interface SwarmCursorToken {
  fill: string;
  stroke: string;
}

export const SWARM_CURSOR_PALETTE: readonly SwarmCursorToken[] = [
  { fill: '#3B82F6', stroke: '#FFFFFF' }, // Sky Blue
  { fill: '#F97316', stroke: '#FFFFFF' }, // Coral Orange
  { fill: '#8B5CF6', stroke: '#FFFFFF' }, // Violet
  { fill: '#10B981', stroke: '#FFFFFF' }, // Emerald
  { fill: '#EC4899', stroke: '#FFFFFF' }, // Rose Pink
  { fill: '#0EA5E9', stroke: '#FFFFFF' }, // Cyan
  { fill: '#F59E0B', stroke: '#FFFFFF' }, // Amber Gold
  { fill: '#6366F1', stroke: '#FFFFFF' }, // Indigo
  { fill: '#14B8A6', stroke: '#FFFFFF' }, // Teal
  { fill: '#E11D48', stroke: '#FFFFFF' }, // Crimson Rose
] as const;

type MarqueeTone =
  | 'blue'
  | 'orange'
  | 'emerald'
  | 'purple'
  | 'pink'
  | 'cyan'
  | 'amber'
  | 'indigo'
  | 'teal'
  | 'rose';

const MARQUEE_TONES: Record<MarqueeTone, { border: string; bg: string; glow: string }> = {
  blue: {
    border: 'rgba(59, 130, 246, 0.72)',
    bg: 'rgba(59, 130, 246, 0.10)',
    glow: '0 0 0 1px rgba(59, 130, 246, 0.14)',
  },
  orange: {
    border: 'rgba(249, 115, 22, 0.72)',
    bg: 'rgba(249, 115, 22, 0.10)',
    glow: '0 0 0 1px rgba(249, 115, 22, 0.14)',
  },
  emerald: {
    border: 'rgba(16, 185, 129, 0.72)',
    bg: 'rgba(16, 185, 129, 0.10)',
    glow: '0 0 0 1px rgba(16, 185, 129, 0.14)',
  },
  purple: {
    border: 'rgba(139, 92, 246, 0.72)',
    bg: 'rgba(139, 92, 246, 0.10)',
    glow: '0 0 0 1px rgba(139, 92, 246, 0.14)',
  },
  pink: {
    border: 'rgba(236, 72, 153, 0.72)',
    bg: 'rgba(236, 72, 153, 0.10)',
    glow: '0 0 0 1px rgba(236, 72, 153, 0.14)',
  },
  cyan: {
    border: 'rgba(14, 165, 233, 0.72)',
    bg: 'rgba(14, 165, 233, 0.10)',
    glow: '0 0 0 1px rgba(14, 165, 233, 0.14)',
  },
  amber: {
    border: 'rgba(245, 158, 11, 0.72)',
    bg: 'rgba(245, 158, 11, 0.10)',
    glow: '0 0 0 1px rgba(245, 158, 11, 0.14)',
  },
  indigo: {
    border: 'rgba(99, 102, 241, 0.72)',
    bg: 'rgba(99, 102, 241, 0.10)',
    glow: '0 0 0 1px rgba(99, 102, 241, 0.14)',
  },
  teal: {
    border: 'rgba(20, 184, 166, 0.72)',
    bg: 'rgba(20, 184, 166, 0.10)',
    glow: '0 0 0 1px rgba(20, 184, 166, 0.14)',
  },
  rose: {
    border: 'rgba(225, 29, 72, 0.72)',
    bg: 'rgba(225, 29, 72, 0.10)',
    glow: '0 0 0 1px rgba(225, 29, 72, 0.14)',
  },
};

const TONE_LIST: MarqueeTone[] = [
  'blue',
  'emerald',
  'purple',
  'orange',
  'pink',
  'cyan',
  'amber',
  'indigo',
  'teal',
  'rose',
];

export type SwarmPhase = 'idle' | 'animating' | 'done';

export interface SwarmRunOptions {
  rootEl: HTMLElement;
  overlayEl: HTMLElement;
  cursorEls: Array<HTMLDivElement | null>;
  /** Limits scanning to containers matching these roots; defaults to rootEl directly. */
  scopeRoots?: HTMLElement[];
  /** Base stagger scale per beat unit (seconds). */
  beatStep?: number;
  /** Optional settle delay (seconds) on initial mount before first cursor enters. */
  startDelay?: number;
  /** Maximum simultaneous cursors (defaults to 8). */
  maxCursors?: number;
  onComplete?: () => void;
}

interface CursorState {
  index: number;
  el: HTMLDivElement;
  x: number;
  y: number;
  freeAt: number;
  hasEntered: boolean;
  lastUseEnd: number;
  hasExitedInWave?: boolean;
  exitedEarly?: boolean;
}

interface TaskSpec {
  el: HTMLElement;
  kind: 'box' | 'media' | 'text' | 'pop' | 'line' | 'quiet';
  boxStyle: 'card' | 'btn' | 'tray' | 'chip';
  finalBg: string;
  shadeBg: string;
  shadeHold: number;
  initialInlineBg: string;
  beat: number;
  seed: number;
  rect: DOMRect;
  x: number;
  y: number;
  w: number;
  h: number;
  startT: number;
  dur: number;
  tone: MarqueeTone;
  preferredCursor?: number;
  /** Optional parent card or button element whose surface must exist before this child begins. */
  parentGateEl?: HTMLElement | null;
  /** Optional paired leading icon revealed cleanly when the cursor arrives on this row. */
  rowIconEl?: HTMLElement | null;
}

/**
 * Per-task runtime state for one scheduled wave. It lets the engine follow a task's live element while the
 * user scrolls and, once that element has been scrolled away, snap it to its final state instead of drawing
 * marquees and pointer paths over positions the page has already moved past.
 */
interface TaskRuntime {
  task: TaskSpec;
  /** Wave-timeline time at which this task begins (the pointer arrives / the marquee starts drawing). */
  startT: number;
  /** Wave-timeline time after which the task no longer needs following or culling. */
  endT: number;
  /** Overlay nodes (marquees, ghosts, text mirrors) created for the task. */
  nodes: HTMLElement[];
  /** Proxy objects the wave timeline tweens on behalf of the task. */
  proxies: object[];
  cursor?: CursorState | null;
  culled: boolean;
  completed: boolean;
}

/** Where a pointer should pop in (relative to its target) if it was never put on stage. */
interface GlideHeal {
  offX: number;
  offY: number;
}

function isDarkCssColor(cssBg: string): boolean {
  const m = cssBg.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/i);
  if (!m) return false;
  const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
  if (alpha < 0.05) return false;
  const lum = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
  return lum < 205;
}

interface LiveBox {
  oRect: DOMRect;
  rect: DOMRect;
  x: number;
  y: number;
  w: number;
  h: number;
}

function deterministicHash(str: string, fallbackIdx: number): number {
  let h = fallbackIdx * 31 + 17;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getLiveBox(el: HTMLElement, overlayEl: HTMLElement): LiveBox {
  const oRect = overlayEl.getBoundingClientRect();
  const rect = el.getBoundingClientRect();
  return {
    oRect,
    rect,
    x: rect.left - oRect.left,
    y: rect.top - oRect.top,
    w: rect.width,
    h: rect.height,
  };
}

/**
 * Checks whether an individual target element is actually inside the user's current viewport.
 * Ensures off-screen parts of even a partially-visible card wait until scrolled into view.
 */
function isTaskInViewport(task: TaskSpec): boolean {
  const r = task.el.getBoundingClientRect();
  const effectiveW =
    task.kind === 'line' ? Math.max(r.width, task.el.offsetWidth || task.w) : r.width;
  if (effectiveW < 1 || r.height < 1) return false;

  const vh = window.innerHeight || 800;
  const vw = window.innerWidth || 1200;

  if (r.left + effectiveW <= 4 || r.left >= vw - 4) return false;

  const bottomMargin = task.kind === 'box' && task.boxStyle === 'card' ? 36 : task.kind === 'media' ? 20 : 10;
  const visibleTop = Math.max(r.top, 0);
  const visibleBottom = Math.min(r.bottom, vh - bottomMargin);
  const visibleH = visibleBottom - visibleTop;

  if (visibleH <= 0) return false;

  if (task.kind === 'box' && task.boxStyle === 'card') {
    return visibleH >= Math.min(r.height * 0.28, 90);
  }
  if (task.kind === 'media') {
    return visibleH >= Math.min(r.height * 0.42, 48);
  }
  if (task.kind === 'box' && task.boxStyle === 'btn') {
    return visibleH >= Math.min(r.height * 0.65, 22);
  }
  return visibleH >= Math.min(r.height * 0.65, 16);
}

function isCursorShown(c: CursorState): boolean {
  return Number(gsap.getProperty(c.el, 'opacity')) > 0.2;
}

type OffscreenSide = 'above' | 'below' | 'side';

interface ClipAncestor {
  el: HTMLElement;
  clipX: boolean;
  clipY: boolean;
}

const clipAncestorCache = new WeakMap<HTMLElement, ClipAncestor[]>();

function isClippingOverflow(value: string): boolean {
  return value === 'hidden' || value === 'auto' || value === 'scroll' || value === 'clip';
}

/** Ancestors (below <body>) that clip their descendants, e.g. the scrolling main surface or a carousel track. */
function getClipAncestors(el: HTMLElement): ClipAncestor[] {
  const cached = clipAncestorCache.get(el);
  if (cached) return cached;
  const out: ClipAncestor[] = [];
  let p = el.parentElement;
  while (p && p !== document.body && p !== document.documentElement) {
    const cs = window.getComputedStyle(p);
    if (cs.display !== 'contents') {
      const clipX = isClippingOverflow(cs.overflowX);
      const clipY = isClippingOverflow(cs.overflowY);
      if (clipX || clipY) out.push({ el: p, clipX, clipY });
    }
    p = p.parentElement;
  }
  clipAncestorCache.set(el, out);
  return out;
}

/**
 * Reports whether `el` currently lies entirely outside the visible area (the window plus every clipping
 * ancestor) and on which side. `null` means at least part of it is visible, or it cannot be measured.
 */
function classifyOffscreen(el: HTMLElement, rectCache: Map<Element, DOMRect>): OffscreenSide | null {
  const r = el.getBoundingClientRect();
  if (r.width < 1 && r.height < 1) return null;

  const vh = window.innerHeight || 800;
  const vw = window.innerWidth || 1200;
  if (r.bottom <= 0) return 'above';
  if (r.top >= vh) return 'below';
  if (r.right <= 0 || r.left >= vw) return 'side';

  for (const a of getClipAncestors(el)) {
    let ar = rectCache.get(a.el);
    if (!ar) {
      ar = a.el.getBoundingClientRect();
      rectCache.set(a.el, ar);
    }
    if (ar.width < 1 && ar.height < 1) continue;
    if (a.clipY) {
      if (r.bottom <= ar.top + 0.5) return 'above';
      if (r.top >= ar.bottom - 0.5) return 'below';
    }
    if (a.clipX && (r.right <= ar.left + 0.5 || r.left >= ar.right - 0.5)) return 'side';
  }
  return null;
}

/**
 * Syncs overlay marquees, ghosts, and text mirrors to their target element's live position and clips
 * them against scrolling container bounds so fast scrolling never leaves floating marquee outlines.
 */
function syncNodesToLiveBox(
  rt: TaskRuntime,
  oRect: DOMRect,
  rectCache: Map<Element, DOMRect>
) {
  const r = rt.task.el.getBoundingClientRect();
  const x = r.left - oRect.left;
  const y = r.top - oRect.top;

  let visTop = 0;
  let visBottom = window.innerHeight || 800;
  let visLeft = 0;
  let visRight = window.innerWidth || 1200;

  for (const a of getClipAncestors(rt.task.el)) {
    let ar = rectCache.get(a.el);
    if (!ar) {
      ar = a.el.getBoundingClientRect();
      rectCache.set(a.el, ar);
    }
    if (ar.width < 1 && ar.height < 1) continue;
    if (a.clipY) {
      visTop = Math.max(visTop, ar.top);
      visBottom = Math.min(visBottom, ar.bottom);
    }
    if (a.clipX) {
      visLeft = Math.max(visLeft, ar.left);
      visRight = Math.min(visRight, ar.right);
    }
  }

  const cTop = Math.max(0, visTop - r.top);
  const cBottom = Math.max(0, r.bottom - visBottom);
  const cLeft = Math.max(0, visLeft - r.left);
  const cRight = Math.max(0, r.right - visRight);
  const hasClip = cTop > 0.5 || cBottom > 0.5 || cLeft > 0.5 || cRight > 0.5;
  const clipStr = hasClip
    ? `inset(${Math.max(0, cTop - 1)}px ${Math.max(0, cRight - 1)}px ${Math.max(0, cBottom - 1)}px ${Math.max(0, cLeft - 1)}px)`
    : '';

  for (const node of rt.nodes) {
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.clipPath = clipStr;
  }
}

/**
 * Curved quadratic bezier glide that captures true live `(x, y)` and optional live target
 * inside `onStart`, ensuring zero teleportation after webfonts swap or layout changes.
 */
function addCurvedGlide(
  tl: gsap.core.Timeline,
  cursor: CursorState,
  toX: number,
  toY: number,
  startT: number,
  dur: number,
  bulgeSign: number,
  isRelativeDrift = false,
  getLiveTarget?: () => { x: number; y: number },
  isSkipped?: () => boolean,
  heal?: GlideHeal,
  getLiveOrigin?: () => { x: number; y: number }
) {
  let fromX = cursor.x;
  let fromY = cursor.y;
  let endX = toX;
  let endY = toY;
  let cx = fromX;
  let cy = fromY;

  if (!isRelativeDrift && !getLiveTarget) {
    const dist = Math.hypot(toX - fromX, toY - fromY);
    if (dist < 4 || dur <= 0.04) {
      tl.set(cursor.el, { x: toX, y: toY }, startT);
      cursor.x = toX;
      cursor.y = toY;
      return;
    }
  }

  const proxy = { u: 0 };
  let tiltPeak = 0;
  /** Set when the task this glide serves was scrolled away: the pointer simply stays where it is. */
  let inert = false;
  tl.to(
    proxy,
    {
      u: 1,
      duration: heal ? Math.max(0.06, dur) : Math.max(0.14, dur),
      ease: 'power3.inOut',
      onStart: () => {
        inert = Boolean(isSkipped?.());
        if (inert) return;
        cursor.exitedEarly = false;
        const liveX = Number(gsap.getProperty(cursor.el, 'x'));
        const liveY = Number(gsap.getProperty(cursor.el, 'y'));
        fromX = Number.isFinite(liveX) ? liveX : cursor.x;
        fromY = Number.isFinite(liveY) ? liveY : cursor.y;
        if (getLiveOrigin) {
          const orig = getLiveOrigin();
          fromX = orig.x;
          fromY = orig.y;
        }
        if (getLiveTarget) {
          const t = getLiveTarget();
          endX = t.x;
          endY = t.y;
        } else if (isRelativeDrift) {
          endX = fromX + toX;
          endY = fromY + toY;
        }
        if (heal) {
          const shownOpacity = Number(gsap.getProperty(cursor.el, 'opacity'));
          if (!(shownOpacity > 0.3)) {
            // This pointer is not on stage yet (first use, or its earlier entry was skipped after a fast
            // scroll): pop it in right beside the target rather than gliding an invisible cursor.
            fromX = endX + heal.offX;
            fromY = endY + heal.offY;
            gsap.set(cursor.el, { x: fromX, y: fromY, opacity: 0, scale: 0.86, rotation: 0 });
            gsap.to(cursor.el, { opacity: 1, scale: 1, duration: 0.14, ease: 'sine.out' });
          }
        }
        const dx = endX - fromX;
        const dy = endY - fromY;
        const dist = Math.hypot(dx, dy);
        tiltPeak = clamp(dx / 45, -6.5, 6.5);
        if (dist < 4) {
          cx = (fromX + endX) * 0.5;
          cy = (fromY + endY) * 0.5;
        } else {
          const nx = -dy / dist;
          const ny = dx / dist;
          const bulge = clamp(dist * 0.23, 12, 62) * bulgeSign;
          cx = (fromX + endX) * 0.5 + nx * bulge;
          cy = (fromY + endY) * 0.5 + ny * bulge;
        }
      },
      onUpdate: () => {
        if (inert) return;
        if (isSkipped?.()) {
          inert = true;
          return;
        }
        if (getLiveTarget) {
          // Keep chasing the element's live position so scrolling mid-glide shifts the curve cleanly with it
          const t = getLiveTarget();
          const shiftX = t.x - endX;
          const shiftY = t.y - endY;
          if (getLiveOrigin) {
            fromX += shiftX;
            fromY += shiftY;
            cx += shiftX;
            cy += shiftY;
          } else {
            cx += shiftX * 0.5;
            cy += shiftY * 0.5;
          }
          endX = t.x;
          endY = t.y;
        }
        const u = proxy.u;
        const inv = 1 - u;
        const px = inv * inv * fromX + 2 * inv * u * cx + u * u * endX;
        const py = inv * inv * fromY + 2 * inv * u * cy + u * u * endY;
        const tilt = Math.sin(u * Math.PI) * tiltPeak;
        gsap.set(cursor.el, { x: px, y: py, rotation: tilt });
      },
      onComplete: () => {
        if (inert) return;
        gsap.set(cursor.el, { x: endX, y: endY, rotation: 0 });
        cursor.x = endX;
        cursor.y = endY;
      },
    },
    startT
  );

  if (!isRelativeDrift) {
    cursor.x = toX;
    cursor.y = toY;
  }
}

function moveCursorTo(
  tl: gsap.core.Timeline,
  cursor: CursorState,
  targetX: number,
  targetY: number,
  arriveAt: number,
  seed: number,
  getLiveTarget?: () => { x: number; y: number },
  isSkipped?: () => boolean
) {
  const bulgeSign = seed % 2 === 0 ? 1 : -1;
  // Where a pointer pops in beside its target the first time it is needed (entry is resolved lazily inside
  // the glide so a skipped task can never leave a stray pointer parked at a stale position).
  const heal: GlideHeal = {
    offX: ((seed % 5) - 2) * 14 - 24,
    offY: ((seed % 3) - 1) * 14 - 20,
  };
  if (!cursor.hasEntered) {
    const enterT = Math.max(0, arriveAt - 0.22);
    const entryDur = clamp(arriveAt - enterT, 0.06, 0.22);
    addCurvedGlide(
      tl,
      cursor,
      targetX,
      targetY,
      enterT,
      entryDur,
      bulgeSign,
      false,
      getLiveTarget,
      isSkipped,
      heal
    );
    cursor.hasEntered = true;
    return;
  }

  const availGap = Math.max(0.16, arriveAt - cursor.freeAt);
  const dist = Math.hypot(targetX - cursor.x, targetY - cursor.y);
  const preferredDur = clamp(0.16 + dist / 2200, 0.16, 0.34);
  const glideDur = Math.min(preferredDur, availGap);
  const glideStart = Math.max(cursor.freeAt, arriveAt - glideDur);
  addCurvedGlide(
    tl,
    cursor,
    targetX,
    targetY,
    glideStart,
    glideDur,
    bulgeSign,
    false,
    getLiveTarget,
    isSkipped,
    heal
  );
}

function copyMirrorTypography(src: HTMLElement, mirror: HTMLElement, width: number, height: number) {
  const cs = window.getComputedStyle(src);
  const parsedLineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35 || 18;
  const isSingleLine = height <= parsedLineHeight * 1.45;
  const isClippedSingleLine =
    isSingleLine && (cs.overflowX === 'hidden' || cs.textOverflow === 'ellipsis');

  mirror.style.position = 'absolute';
  mirror.style.pointerEvents = 'none';
  mirror.style.boxSizing = 'border-box';
  mirror.style.margin = '0';
  mirror.style.padding = '0';
  mirror.style.width = `${isSingleLine ? width + (isClippedSingleLine ? 2 : 6) : cs.textAlign === 'center' ? width : width + 0.5}px`;
  mirror.style.height = `${isSingleLine && !isClippedSingleLine ? height + 6 : height}px`;
  mirror.style.overflow = isSingleLine && !isClippedSingleLine ? 'visible' : 'hidden';
  mirror.style.fontFamily = cs.fontFamily;
  mirror.style.fontSize = cs.fontSize;
  mirror.style.fontWeight = cs.fontWeight;
  mirror.style.fontStyle = cs.fontStyle;
  mirror.style.fontVariantNumeric = cs.fontVariantNumeric;
  mirror.style.fontKerning = cs.fontKerning;
  mirror.style.fontFeatureSettings = cs.fontFeatureSettings;
  mirror.style.lineHeight = cs.lineHeight;
  mirror.style.letterSpacing = cs.letterSpacing;
  mirror.style.wordSpacing = cs.wordSpacing;
  mirror.style.color = cs.color;
  mirror.style.textTransform = cs.textTransform;
  mirror.style.textAlign = isSingleLine ? 'left' : cs.textAlign;
  mirror.style.whiteSpace = isSingleLine && cs.whiteSpace === 'normal' ? 'nowrap' : cs.whiteSpace;
  mirror.style.wordBreak = cs.wordBreak;
  mirror.style.overflowWrap = cs.overflowWrap;
  mirror.style.textOverflow = cs.textOverflow;
  (mirror.style as CSSStyleDeclaration & { textWrap?: string }).textWrap =
    (cs as CSSStyleDeclaration & { textWrap?: string }).textWrap ?? '';

  if (!isSingleLine && cs.display === '-webkit-box') {
    mirror.style.display = '-webkit-box';
    mirror.style.webkitBoxOrient = cs.webkitBoxOrient;
    mirror.style.webkitLineClamp = cs.webkitLineClamp;
  } else {
    mirror.style.display = 'block';
    mirror.style.webkitBoxOrient = '';
    mirror.style.webkitLineClamp = '';
  }
}

/**
 * Finds the last character index in `rawFull` that renders inside the visible
 * bounds of `mirror` (handles `line-clamp-2` and horizontal `truncate` clips).
 */
function measureVisibleCharLimit(
  visibleSpan: HTMLSpanElement,
  restSpan: HTMLSpanElement,
  rawFull: string,
  maxBottomY: number,
  maxRightX: number | null,
  range: Range
): number {
  const len = rawFull.length;
  if (len <= 1) return len;

  visibleSpan.textContent = rawFull;
  restSpan.textContent = '';
  const textNode = visibleSpan.firstChild;
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
    visibleSpan.textContent = '';
    restSpan.textContent = rawFull;
    return len;
  }

  const fits = (r: DOMRect) =>
    r.top < maxBottomY && (maxRightX === null || r.left < maxRightX - 2);

  try {
    range.setStart(textNode, len - 1);
    range.setEnd(textNode, len);
    const lastRect = range.getBoundingClientRect();
    if (fits(lastRect)) {
      visibleSpan.textContent = '';
      restSpan.textContent = rawFull;
      return len;
    }

    let lo = 1;
    let hi = len;
    let best = 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      range.setStart(textNode, mid - 1);
      range.setEnd(textNode, mid);
      const r = range.getBoundingClientRect();
      if (fits(r)) {
        best = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    visibleSpan.textContent = '';
    restSpan.textContent = rawFull;
    return best;
  } catch {
    visibleSpan.textContent = '';
    restSpan.textContent = rawFull;
    return len;
  }
}

/**
 * Computes the off-viewport exit/staging point aligned toward an unstarted off-screen target
 * so cursors travel smoothly past the edge rather than accumulating over visible UI.
 */
function getOffViewportStagingPoint(el: HTMLElement, overlayEl: HTMLElement): { x: number; y: number } {
  const b = getLiveBox(el, overlayEl);
  const oW = b.oRect.width || window.innerWidth || 1200;
  const oH = b.oRect.height || window.innerHeight || 800;
  const vH = Math.min(oH, window.innerHeight || oH);
  const vW = Math.min(oW, window.innerWidth || oW);
  const tx = b.x + Math.min(28, b.w * 0.2);
  const ty = b.y + Math.min(18, b.h * 0.3);

  if (b.rect.bottom >= vH - 38 || b.y >= vH - 52) {
    return { x: clamp(tx, 24, Math.max(28, vW - 28)), y: vH + 34 };
  }
  if (b.rect.top <= 16) {
    return { x: clamp(tx, 24, Math.max(28, vW - 28)), y: -34 };
  }
  if (b.rect.right >= vW - 12 || b.x >= vW - 28) {
    return { x: vW + 34, y: clamp(ty, 24, Math.max(28, vH - 24)) };
  }
  if (b.rect.left <= 12) {
    return { x: -34, y: clamp(ty, 24, Math.max(28, vH - 24)) };
  }
  return { x: clamp(tx, 24, Math.max(28, vW - 28)), y: vH + 34 };
}

/**
 * Coordinates a 6-cursor organic Figma swarm gated strictly per-element by viewport visibility:
 * - Parallel overlapping marquees & soft-grey skeleton staging across cards, wells, chips, and buttons
 * - Continuous cursor handoff across scroll waves (cancelling exit fade if new items enter view)
 * - Live glyph-range cursor tracking synchronized to visible streamed characters
 * - Linger-then-fade exit matching the reference choreography.
 */
export function runSwarmChoreography(options: SwarmRunOptions): () => void {
  const {
    rootEl,
    overlayEl,
    cursorEls,
    scopeRoots,
    beatStep = 0.28,
    startDelay = 0.14,
    maxCursors = 10,
    onComplete,
  } = options;

  const containers = scopeRoots && scopeRoots.length > 0 ? scopeRoots : [rootEl];
  const initialOverlayRect = overlayEl.getBoundingClientRect();

  const seen = new Set<HTMLElement>();
  const rawTargets: Array<{ el: HTMLElement; kind: TaskSpec['kind'] }> = [];

  const kindMap: Array<[string, TaskSpec['kind']]> = [
    ['[data-swarm-box]', 'box'],
    ['[data-swarm-media]', 'media'],
    ['[data-swarm-line]', 'line'],
    ['[data-swarm-pop]', 'pop'],
    ['[data-swarm-text]', 'text'],
    ['[data-swarm-quiet]', 'quiet'],
  ];

  containers.forEach((container) => {
    kindMap.forEach(([selector, kind]) => {
      container.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (seen.has(el)) return;
        const ownerSection = el.closest<HTMLElement>('[data-swarm-phase]');
        if (ownerSection && ownerSection !== rootEl && !containers.includes(ownerSection)) {
          return;
        }
        seen.add(el);
        rawTargets.push({ el, kind });
      });
    });
  });

  const validTargets: TaskSpec[] = [];
  const rowIconEls: HTMLElement[] = [];

  rawTargets.forEach(({ el, kind }, idx) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) {
      el.style.opacity = '1';
      return;
    }

    const x = r.left - initialOverlayRect.left;
    const y = r.top - initialOverlayRect.top;
    const textSample = (el.textContent ?? '').slice(0, 18);
    const seed = deterministicHash(`${kind}:${textSample}:${Math.round(x)}:${Math.round(y)}`, idx);

    const beatAttr =
      el.getAttribute('data-swarm-beat') ??
      el.closest<HTMLElement>('[data-swarm-beat]')?.getAttribute('data-swarm-beat') ??
      null;
    const customBeat = beatAttr !== null ? parseFloat(beatAttr) : NaN;
    const roleBias =
      kind === 'box'
        ? -0.22
        : kind === 'media'
          ? -0.04
          : kind === 'pop'
            ? 0.04
            : kind === 'quiet'
              ? 0.28
              : 0.12;

    const spatialBeat = (y / 210) * 1.1 + (x / 720) * 0.4 + roleBias;
    const beat = Number.isFinite(customBeat)
      ? customBeat + (x / 2000) * 0.2 + roleBias
      : spatialBeat;

    const boxModeAttr = el.getAttribute('data-swarm-box');
    const boxStyle: TaskSpec['boxStyle'] =
      boxModeAttr === 'card' || el.hasAttribute('data-cursor-card')
        ? 'card'
        : boxModeAttr === 'btn'
          ? 'btn'
          : boxModeAttr === 'chip'
            ? 'chip'
            : 'tray';

    const initialInlineBg = el.style.backgroundColor || '';
    const finalBg = kind === 'box' ? window.getComputedStyle(el).backgroundColor : '';
    const shadeBg = el.getAttribute('data-swarm-shade') || '#E6E7EC';
    const holdAttr = el.getAttribute('data-swarm-hold');
    const parsedHold = holdAttr !== null ? parseFloat(holdAttr) : NaN;
    const shadeHold = Number.isFinite(parsedHold) ? parsedHold : 0.38;

    let dur = 0.36;
    if (kind === 'box') {
      dur =
        boxStyle === 'btn' || boxStyle === 'chip'
          ? clamp(0.22 + r.width / 850, 0.22, 0.34)
          : clamp(0.38 + (r.width + r.height) / 1450, 0.38, 0.56);
    } else if (kind === 'media') {
      dur = 0.54;
    } else if (kind === 'text') {
      const charCount = (el.textContent ?? '').replace(/\s+/g, ' ').trim().length;
      dur = clamp(0.24 + charCount * 0.019, 0.26, 1.05);
    } else if (kind === 'line') {
      dur = 0.34;
    } else if (kind === 'pop') {
      dur = 0.2;
    } else if (kind === 'quiet') {
      dur = 0.26;
    }

    const hintAttr = el.getAttribute('data-swarm-cursor');
    const preferredCursor = hintAttr !== null ? parseInt(hintAttr, 10) : undefined;
    const toneAttr = el.getAttribute('data-swarm-tone') as MarqueeTone | null;
    const tone = toneAttr && MARQUEE_TONES[toneAttr] ? toneAttr : TONE_LIST[seed % TONE_LIST.length];

    let parentGateEl: HTMLElement | null = null;
    const parentBox = el.parentElement?.closest<HTMLElement>('[data-swarm-box]');
    if (parentBox && seen.has(parentBox)) {
      parentGateEl = parentBox;
    }

    let rowIconEl: HTMLElement | null = null;
    if (kind === 'text') {
      const rowGroup = el.closest<HTMLElement>('[data-swarm-row]') ?? el.parentElement;
      const foundIcon = rowGroup?.querySelector<HTMLElement>('[data-swarm-row-icon]') ?? null;
      if (foundIcon && !rowIconEls.includes(foundIcon)) {
        rowIconEl = foundIcon;
        rowIconEls.push(foundIcon);
      }
    }

    validTargets.push({
      el,
      kind,
      boxStyle,
      finalBg,
      shadeBg,
      shadeHold,
      initialInlineBg,
      beat,
      seed,
      rect: r,
      x,
      y,
      w: r.width,
      h: r.height,
      startT: 0,
      dur,
      tone,
      preferredCursor: Number.isFinite(preferredCursor) ? preferredCursor : undefined,
      parentGateEl,
      rowIconEl,
    });
  });

  if (validTargets.length === 0) {
    onComplete?.();
    return () => { };
  }

  validTargets.sort((a, b) => a.beat - b.beat);

  const resetTaskToBlank = (t: TaskSpec) => {
    if (t.kind === 'line') {
      gsap.set(t.el, { opacity: 1, scaleX: 0, transformOrigin: 'left center' });
    } else if (t.kind === 'media') {
      gsap.set(t.el, { opacity: 0, scale: 1.025, filter: 'blur(7px)' });
    } else if (t.kind === 'pop') {
      gsap.set(t.el, { opacity: 0, scale: 0.88 });
    } else if (t.kind === 'quiet') {
      gsap.set(t.el, { opacity: 0, y: 4 });
    } else if (t.kind === 'box') {
      gsap.set(t.el, { opacity: 0, backgroundColor: t.shadeBg });
    } else {
      gsap.set(t.el, { opacity: 0 });
    }
    if (t.rowIconEl && t.rowIconEl.isConnected) {
      gsap.set(t.rowIconEl, { opacity: 0, scale: 0.82 });
    }
  };

  // Initialize every target in its blank-canvas state right away
  validTargets.forEach((t) => {
    resetTaskToBlank(t);
  });
  rowIconEls.forEach((iconEl) => {
    gsap.set(iconEl, { opacity: 0, scale: 0.82 });
  });

  const startedTargets = new Set<TaskSpec>();
  const readyGateEls = new Set<HTMLElement>();
  const resolvedCardEls = new Set<HTMLElement>();
  const activeTimelines: gsap.core.Timeline[] = [];
  const createdNodes: HTMLElement[] = [];
  const typingRange = document.createRange();

  let cancelled = false;
  let isActionBusy = false;
  let activeExitTl: gsap.core.Timeline | null = null;
  let waveCount = 0;
  let settleTimer: ReturnType<typeof setTimeout> | null = null;
  let observer: IntersectionObserver | null = null;
  let domObserver: MutationObserver | null = null;
  let allDoneFired = false;
  let lastScrollEventAt = 0;
  let hasScrollOccurred = false;
  let smoothedScrollSpeed = 0;
  let activeGuardFn: (() => void) | null = null;
  let interruptActiveWave: (() => void) | null = null;
  const scrollPosByTarget = new WeakMap<EventTarget, { pos: number; t: number }>();

  const restoreElementProps = (t: TaskSpec) => {
    gsap.set(t.el, { clearProps: 'opacity,filter,transform,backgroundColor' });
    if (t.initialInlineBg) {
      t.el.style.backgroundColor = t.initialInlineBg;
    }
  };

  const pruneDisconnectedTargets = () => {
    for (const t of validTargets) {
      if (!startedTargets.has(t) && !t.el.isConnected) {
        startedTargets.add(t);
        observer?.unobserve(t.el);
      }
    }
  };

  const finishIfAllDone = () => {
    if (cancelled || isActionBusy || activeExitTl?.isActive()) return;
    pruneDisconnectedTargets();
    if (startedTargets.size >= validTargets.length) {
      if (allDoneFired) return;
      allDoneFired = true;
      cleanupListeners();
      validTargets.forEach((t) => {
        if (t.el.isConnected) restoreElementProps(t);
      });
      rowIconEls.forEach((iconEl) => {
        if (iconEl.isConnected) gsap.set(iconEl, { clearProps: 'opacity,transform' });
      });
      createdNodes.forEach((n) => n.remove());
      onComplete?.();
    }
  };

  /** True while the user is actively scrolling: waits briefly for fast motion to settle without lagging revisits. */
  const isViewportInMotion = () => {
    const now = performance.now();
    if (now - lastScrollEventAt < 55) return true;
    return now - lastScrollEventAt < 120 && smoothedScrollSpeed > 0.45;
  };

  const trackScrollMotion = (ev?: Event) => {
    const now = performance.now();
    const target = ev?.target;
    if (!ev || ev.type !== 'scroll' || !target) {
      smoothedScrollSpeed *= 0.5;
      return;
    }
    hasScrollOccurred = true;
    lastScrollEventAt = now;
    const pos = target instanceof HTMLElement ? target.scrollTop : window.scrollY;
    const prev = scrollPosByTarget.get(target);
    scrollPosByTarget.set(target, { pos, t: now });
    if (!prev) {
      smoothedScrollSpeed = 0;
      return;
    }
    const dt = now - prev.t;
    const speed = Math.abs(pos - prev.pos) / Math.max(1, dt);
    smoothedScrollSpeed = dt > 120 ? speed : smoothedScrollSpeed * 0.45 + speed * 0.55;
  };

  const isTaskEligible = (t: TaskSpec) => {
    if (startedTargets.has(t)) return false;
    if (!isTaskInViewport(t)) return false;
    if (t.parentGateEl && !readyGateEls.has(t.parentGateEl)) {
      const parentTask = validTargets.find((p) => p.el === t.parentGateEl);
      if (parentTask && !isTaskInViewport(parentTask)) return false;
    }
    return true;
  };

  const exitStrayCursors = () => {
    if (cancelled || activeExitTl?.isActive()) return;
    const visibleCursors: Array<{ el: HTMLDivElement; x: number; y: number; index: number }> = [];
    cursorEls.forEach((el, index) => {
      if (!el) return;
      const op = Number(gsap.getProperty(el, 'opacity'));
      if (Number.isFinite(op) && op > 0.04) {
        const curX = Number(gsap.getProperty(el, 'x'));
        const curY = Number(gsap.getProperty(el, 'y'));
        visibleCursors.push({
          el,
          x: Number.isFinite(curX) ? curX : 0,
          y: Number.isFinite(curY) ? curY : 0,
          index,
        });
      }
    });
    if (visibleCursors.length === 0) {
      finishIfAllDone();
      return;
    }
    const sweepTl = gsap.timeline({
      onComplete: () => {
        if (activeExitTl === sweepTl) activeExitTl = null;
        finishIfAllDone();
      },
    });
    activeExitTl = sweepTl;
    activeTimelines.push(sweepTl);
    const vh = window.innerHeight || 800;
    visibleCursors.forEach(({ el, x, y, index }) => {
      const driftY = y > vh * 0.5 ? 28 : -28;
      sweepTl.to(
        el,
        {
          x: x + (index % 2 === 0 ? -1 : 1) * 18,
          y: y + driftY,
          opacity: 0,
          scale: 0.84,
          duration: 0.2,
          ease: 'power2.in',
        },
        0
      );
    });
  };

  const runVisibleWave = () => {
    if (cancelled || isActionBusy) return;
    pruneDisconnectedTargets();

    const waveTargets = validTargets.filter(isTaskEligible);

    if (waveTargets.length === 0) {
      exitStrayCursors();
      return;
    }

    // If previous wave's cursors are only lingering/fading out, interrupt the fade and hand them straight over
    if (activeExitTl) {
      activeExitTl.kill();
      activeExitTl = null;
    }

    isActionBusy = true;
    const isFirstWave = waveCount === 0;
    waveCount += 1;

    waveTargets.forEach((t) => startedTargets.add(t));
    waveTargets.sort((a, b) => a.beat - b.beat);

    const minBeat = waveTargets[0].beat;
    const waveDelay = isFirstWave && !hasScrollOccurred ? startDelay : 0.04;

    waveTargets.forEach((task) => {
      const b = getLiveBox(task.el, overlayEl);
      task.rect = b.rect;
      task.x = b.x;
      task.y = b.y;
      task.w = b.w;
      task.h = b.h;
      const jitter = ((task.seed % 9) - 4) * 0.015;
      task.startT = Math.max(waveDelay, waveDelay + (task.beat - minBeat) * beatStep + jitter);
    });

    const activeTasks = waveTargets.filter((t) => t.kind !== 'quiet');
    const quietTasks = waveTargets.filter((t) => t.kind === 'quiet');

    const availableCursors = cursorEls.filter(Boolean).length;
    const poolSize = clamp(
      Math.min(maxCursors, availableCursors, Math.max(8, Math.ceil(activeTasks.length / 1.1))),
      1,
      Math.min(10, availableCursors)
    );

    const cursors: CursorState[] = [];
    const activeCursorSet = new Set<HTMLDivElement>();
    for (let i = 0; i < poolSize; i++) {
      const el = cursorEls[i];
      if (el) {
        activeCursorSet.add(el);
        const curOpacity = Number(gsap.getProperty(el, 'opacity'));
        const stillVisible = Number.isFinite(curOpacity) && curOpacity > 0.35;
        const curX = Number(gsap.getProperty(el, 'x'));
        const curY = Number(gsap.getProperty(el, 'y'));
        if (stillVisible) {
          gsap.set(el, { opacity: 1, scale: 1 });
        } else {
          gsap.set(el, { opacity: 0, scale: 0.78 });
        }
        cursors.push({
          index: i,
          el,
          x: stillVisible && Number.isFinite(curX) ? curX : 0,
          y: stillVisible && Number.isFinite(curY) ? curY : 0,
          freeAt: 0,
          hasEntered: stillVisible,
          lastUseEnd: 0,
        });
      }
    }

    // Preserve entered cursors across waves; surplus cursors glide off-edge rather than fading in place
    cursorEls.forEach((el, idx) => {
      if (!el || activeCursorSet.has(el)) return;
      const curOpacity = Number(gsap.getProperty(el, 'opacity'));
      if (Number.isFinite(curOpacity) && curOpacity > 0.01) {
        const curX = Number(gsap.getProperty(el, 'x')) || 0;
        const curY = Number(gsap.getProperty(el, 'y')) || 0;
        const oRect = overlayEl.getBoundingClientRect();
        const edgeX = curX < oRect.width * 0.5 ? -36 : oRect.width + 36;
        const surplusCursor: CursorState = {
          index: idx,
          el,
          x: curX,
          y: curY,
          freeAt: 0,
          hasEntered: true,
          lastUseEnd: 0,
        };
        const outTl = gsap.timeline();
        addCurvedGlide(outTl, surplusCursor, edgeX, curY, 0, 0.28, idx % 2 === 0 ? 1 : -1);
        outTl.set(el, { opacity: 0 }, 0.28);
        activeTimelines.push(outTl);
      }
    });

    const pickCursor = (task: TaskSpec, targetTime: number): CursorState | null => {
      if (cursors.length === 0) return null;
      if (task.preferredCursor !== undefined && cursors[task.preferredCursor]) {
        const pref = cursors[task.preferredCursor];
        if (pref.freeAt <= targetTime + 0.14) return pref;
      }

      let best: CursorState | null = null;
      let bestScore = Infinity;

      for (const c of cursors) {
        const dist = c.hasEntered ? Math.hypot(task.x - c.x, task.y - c.y) : 95;
        const travelNeed = c.hasEntered ? clamp(0.16 + dist / 2200, 0.16, 0.34) + 0.04 : 0.06;
        const wait = Math.max(0, c.freeAt + travelNeed - targetTime);
        // Encourage dispersing all 10 cursors across parallel cards/elements instead of reusing 1 cursor
        const freshBonus = c.hasEntered ? 0 : -65;
        const dispersion = ((task.seed + c.index * 19) % 29);
        const score = wait * 1000 + dist * 0.45 + freshBonus + dispersion;
        if (score < bestScore) {
          bestScore = score;
          best = c;
        }
      }
      return best;
    };

    const waveNodes: HTMLElement[] = [];
    const parentSurfaceReadyT = new Map<HTMLElement, number>();
    const cardMaxChildEndT = new Map<HTMLElement, number>();
    const cardFadeEndByEl = new Map<HTMLElement, number>();
    const scheduledActiveTimes: Array<{ beat: number; endT: number }> = [];

    const recordChildEnd = (gateEl: HTMLElement | null | undefined, endT: number) => {
      if (!gateEl) return;
      const cur = cardMaxChildEndT.get(gateEl) ?? 0;
      if (endT > cur) cardMaxChildEndT.set(gateEl, endT);
    };

    const getEdgeExitPt = (c: CursorState) => {
      const oRect = overlayEl.getBoundingClientRect();
      const oW = Math.min(oRect.width || 1200, window.innerWidth || 1200);
      const oH = Math.min(oRect.height || 800, window.innerHeight || 800);
      const cx = Number.isFinite(Number(gsap.getProperty(c.el, 'x')))
        ? Number(gsap.getProperty(c.el, 'x'))
        : c.x;
      const cy = Number.isFinite(Number(gsap.getProperty(c.el, 'y')))
        ? Number(gsap.getProperty(c.el, 'y'))
        : c.y;
      const dLeft = cx;
      const dRight = oW - cx;
      const dTop = cy;
      const dBottom = oH - cy;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);
      const offset = ((c.index % 3) - 1) * 20;
      if (minD === dLeft) return { x: -34, y: clamp(cy + offset, 12, oH - 12) };
      if (minD === dRight) return { x: oW + 34, y: clamp(cy + offset, 12, oH - 12) };
      if (minD === dTop) return { x: clamp(cx + offset, 12, oW - 12), y: -34 };
      return { x: clamp(cx + offset, 12, oW - 12), y: oH + 34 };
    };

    const runtimes = new Map<TaskSpec, TaskRuntime>();
    const activeRuntimesByCursor = new Map<CursorState, Set<TaskRuntime>>();
    const registerRuntimeCursor = (rt: TaskRuntime, cursor: CursorState | null) => {
      rt.cursor = cursor;
      if (!cursor) return;
      let set = activeRuntimesByCursor.get(cursor);
      if (!set) {
        set = new Set<TaskRuntime>();
        activeRuntimesByCursor.set(cursor, set);
      }
      set.add(rt);
    };
    let waveEnded = false;

    const tl = gsap.timeline({
      onComplete: () => {
        if (waveEnded) return;
        waveEnded = true;
        interruptActiveWave = null;
        if (activeGuardFn) {
          gsap.ticker.remove(activeGuardFn);
          activeGuardFn = null;
        }
        waveNodes.forEach((n) => n.remove());
        waveTargets.forEach((t) => {
          if (t.kind === 'box') readyGateEls.add(t.el);
          if (t.kind === 'box' && t.boxStyle === 'card') resolvedCardEls.add(t.el);
          restoreElementProps(t);
          if (t.rowIconEl) gsap.set(t.rowIconEl, { clearProps: 'opacity,transform' });
        });

        isActionBusy = false;
        if (cancelled) return;

        // Check immediately if more eligible items are ready in the viewport while this wave ran
        const hasMoreVisible = validTargets.some(isTaskEligible);
        if (hasMoreVisible) {
          scheduleViewportCheck(30);
          return;
        }

        const remainingUnstarted = validTargets.filter(
          (t) => !startedTargets.has(t) && t.kind !== 'quiet'
        );

        const getWaitingTargetPt = (cursorIdx: number) => {
          const target = remainingUnstarted[cursorIdx % remainingUnstarted.length];
          return getOffViewportStagingPoint(target.el, overlayEl);
        };

        // Sweep any cursors still visible at timeline end (most already exited immediately via step 4)
        const pendingExit = cursors.filter((c) => c.hasEntered && !c.hasExitedInWave && isCursorShown(c));
        if (pendingExit.length === 0) {
          cursorEls.forEach((el) => {
            if (el && Number(gsap.getProperty(el, 'opacity')) > 0.02) {
              gsap.to(el, { opacity: 0, duration: 0.14 });
            }
          });
          finishIfAllDone();
          return;
        }

        const exitTl = gsap.timeline({
          onComplete: () => {
            if (activeExitTl === exitTl) activeExitTl = null;
            cursorEls.forEach((el) => {
              if (el && Number(gsap.getProperty(el, 'opacity')) > 0.02) {
                gsap.set(el, { opacity: 0 });
              }
            });
            finishIfAllDone();
          },
        });
        activeExitTl = exitTl;
        activeTimelines.push(exitTl);

        pendingExit.forEach((c) => {
          const exitT = 0.04 + (c.index % 3) * 0.03;
          const outPt =
            remainingUnstarted.length > 0 && c.index < remainingUnstarted.length
              ? getWaitingTargetPt(c.index)
              : getEdgeExitPt(c);
          addCurvedGlide(exitTl, c, outPt.x, outPt.y, exitT, 0.28, c.index % 2 === 0 ? 1 : -1);
          exitTl.to(c.el, { opacity: 0, duration: 0.14, ease: 'power1.in' }, exitT + 0.14);
        });
      },
    });
    activeTimelines.push(tl);

    // 1. Schedule active cursor-driven tasks for this visible wave
    activeTasks.forEach((task) => {
      const gateT =
        task.parentGateEl && !readyGateEls.has(task.parentGateEl)
          ? parentSurfaceReadyT.get(task.parentGateEl) ?? task.startT
          : 0;
      const earliestForTask = Math.max(task.startT, gateT);

      const cursor = pickCursor(task, earliestForTask);
      let actualStart = earliestForTask;
      if (cursor) {
        if (cursor.hasEntered) {
          const dist = Math.hypot(task.x - cursor.x, task.y - cursor.y);
          const travelDur = clamp(0.16 + dist / 2200, 0.16, 0.34);
          const settlePause = 0.04 + (task.seed % 4) * 0.01;
          actualStart = Math.max(earliestForTask, cursor.freeAt + settlePause + travelDur);
        } else {
          actualStart = Math.max(earliestForTask, cursor.freeAt + (hasScrollOccurred ? 0.04 : 0.08));
        }
      }

      if (task.kind === 'box') {
        const toneStyle = MARQUEE_TONES[task.tone];
        const marquee = document.createElement('div');
        marquee.setAttribute('aria-hidden', 'true');
        const radius = window.getComputedStyle(task.el).borderRadius || '12px';
        marquee.style.position = 'absolute';
        marquee.style.boxSizing = 'border-box';
        marquee.style.left = `${task.x}px`;
        marquee.style.top = `${task.y}px`;
        marquee.style.width = `${task.w}px`;
        marquee.style.height = `${task.h}px`;
        marquee.style.borderRadius = radius;
        marquee.style.border = `1.5px solid ${toneStyle.border}`;
        marquee.style.boxShadow = toneStyle.glow;
        marquee.style.backgroundColor = toneStyle.bg;
        marquee.style.transformOrigin = 'top left';
        marquee.style.pointerEvents = 'none';
        marquee.style.opacity = '0';
        overlayEl.appendChild(marquee);
        waveNodes.push(marquee);
        createdNodes.push(marquee);

        const rt: TaskRuntime = {
          task,
          startT: actualStart,
          endT: actualStart + task.dur + 0.25,
          nodes: [marquee],
          proxies: [],
          culled: false,
          completed: false,
        };
        runtimes.set(task, rt);
        registerRuntimeCursor(rt, cursor);

        let liveX = task.x;
        let liveY = task.y;
        let liveW = task.w;
        let liveH = task.h;

        if (cursor) {
          moveCursorTo(
            tl,
            cursor,
            task.x,
            task.y,
            actualStart,
            task.seed,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x, y: b.y };
            },
            () => rt.culled
          );
          const dragProxy = { u: 0 };
          rt.proxies.push(dragProxy);
          const wristSign = task.seed % 2 === 0 ? 1 : -1;
          tl.set(marquee, { opacity: 1, scaleX: 0.04, scaleY: 0.04 }, actualStart);
          tl.to(marquee, { scaleX: 1, scaleY: 1, duration: task.dur, ease: 'power2.inOut' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: task.dur,
              ease: 'power2.inOut',
              onStart: () => {
                if (rt.culled || !task.el.isConnected) return;
                const b = getLiveBox(task.el, overlayEl);
                liveX = b.x;
                liveY = b.y;
                liveW = b.w;
                liveH = b.h;
                marquee.style.left = `${liveX}px`;
                marquee.style.top = `${liveY}px`;
                marquee.style.width = `${liveW}px`;
                marquee.style.height = `${liveH}px`;
              },
              onUpdate: () => {
                if (rt.culled || !task.el.isConnected) return;
                const b = getLiveBox(task.el, overlayEl);
                liveX = b.x;
                liveY = b.y;
                marquee.style.left = `${liveX}px`;
                marquee.style.top = `${liveY}px`;
                const u = dragProxy.u;
                const arc = Math.sin(u * Math.PI) * Math.min(7, liveH * 0.06) * wristSign;
                gsap.set(cursor.el, {
                  x: liveX + liveW * u + arc * 0.5,
                  y: liveY + liveH * u - arc,
                  rotation: Math.sin(u * Math.PI) * 2.8 * wristSign,
                });
              },
              onComplete: () => {
                if (rt.culled) return;
                gsap.set(cursor.el, { x: liveX + liveW, y: liveY + liveH, rotation: 0 });
                cursor.x = liveX + liveW;
                cursor.y = liveY + liveH;
              },
            },
            actualStart
          );
          const holdCorner = task.boxStyle === 'btn' || task.boxStyle === 'chip' ? 0.05 : 0.08;
          cursor.x = task.x + task.w;
          cursor.y = task.y + task.h;
          cursor.freeAt = actualStart + task.dur + holdCorner;
          cursor.lastUseEnd = actualStart + task.dur;
        } else {
          tl.set(marquee, { opacity: 1, scaleX: 0.04, scaleY: 0.04 }, actualStart);
          tl.to(
            marquee,
            {
              scaleX: 1,
              scaleY: 1,
              duration: task.dur,
              ease: 'power2.out',
              onStart: () => {
                if (rt.culled || !task.el.isConnected) return;
                const b = getLiveBox(task.el, overlayEl);
                marquee.style.left = `${b.x}px`;
                marquee.style.top = `${b.y}px`;
                marquee.style.width = `${b.w}px`;
                marquee.style.height = `${b.h}px`;
              },
            },
            actualStart
          );
        }

        const surfaceT = actualStart + task.dur * 0.72;
        tl.to(task.el, { opacity: 1, duration: 0.2, ease: 'power1.out' }, surfaceT);
        tl.to(marquee, { opacity: 0, duration: 0.2, ease: 'power1.out' }, surfaceT + 0.04);
        tl.call(() => readyGateEls.add(task.el), [], surfaceT + 0.04);

        const isDarkCard =
          task.boxStyle === 'card' &&
          task.finalBg &&
          isDarkCssColor(task.finalBg);

        // Dark saturated cards, buttons, trays, and chips resolve into their real CSS surface right before text streams;
        // white and light pastel cards remain in their staging shade until children finish drawing.
        if ((task.boxStyle !== 'card' || isDarkCard) && task.finalBg) {
          tl.to(
            task.el,
            {
              backgroundColor: task.finalBg,
              duration: 0.2,
              ease: 'power1.out',
              onComplete: () => {
                gsap.set(task.el, { clearProps: 'backgroundColor' });
                if (task.initialInlineBg) task.el.style.backgroundColor = task.initialInlineBg;
              },
            },
            surfaceT + 0.06
          );
          if (isDarkCard) {
            tl.call(() => resolvedCardEls.add(task.el), [], surfaceT + 0.06);
          }
        }

        parentSurfaceReadyT.set(task.el, surfaceT + (task.boxStyle === 'card' ? 0.08 : 0.14));
        recordChildEnd(task.parentGateEl, actualStart + task.dur + 0.2);
        scheduledActiveTimes.push({ beat: task.beat, endT: surfaceT + 0.16 });
      } else if (task.kind === 'media') {
        const toneStyle = MARQUEE_TONES[task.tone];
        const ghost = document.createElement('div');
        ghost.setAttribute('aria-hidden', 'true');
        const elRadius = window.getComputedStyle(task.el).borderRadius;
        const parentRadius = task.parentGateEl
          ? window.getComputedStyle(task.parentGateEl).borderRadius
          : '12px';
        const hasOwnRadius = elRadius && elRadius !== '0px';
        ghost.style.position = 'absolute';
        ghost.style.boxSizing = 'border-box';
        ghost.style.left = `${task.x}px`;
        ghost.style.top = `${task.y}px`;
        ghost.style.width = `${task.w}px`;
        ghost.style.height = `${task.h}px`;
        if (hasOwnRadius) {
          ghost.style.borderRadius = elRadius;
        } else {
          ghost.style.borderTopLeftRadius = parentRadius || '16px';
          ghost.style.borderTopRightRadius = parentRadius || '16px';
          ghost.style.borderBottomLeftRadius = '0px';
          ghost.style.borderBottomRightRadius = '0px';
        }
        ghost.style.backgroundColor = 'rgba(214, 216, 224, 0.85)';
        ghost.style.border = `1.5px solid ${toneStyle.border}`;
        ghost.style.boxShadow = toneStyle.glow;
        ghost.style.transformOrigin = 'top left';
        ghost.style.pointerEvents = 'none';
        ghost.style.opacity = '0';
        overlayEl.appendChild(ghost);
        waveNodes.push(ghost);
        createdNodes.push(ghost);

        const drawDur = task.dur * 0.65;
        const rt: TaskRuntime = {
          task,
          startT: actualStart,
          endT: actualStart + drawDur + 0.3,
          nodes: [ghost],
          proxies: [],
          culled: false,
          completed: false,
        };
        runtimes.set(task, rt);
        registerRuntimeCursor(rt, cursor);

        let liveX = task.x;
        let liveY = task.y;
        let liveW = task.w;
        let liveH = task.h;

        if (cursor) {
          moveCursorTo(
            tl,
            cursor,
            task.x,
            task.y,
            actualStart,
            task.seed,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x, y: b.y };
            },
            () => rt.culled
          );
          const dragProxy = { u: 0 };
          rt.proxies.push(dragProxy);
          const wristSign = task.seed % 2 === 0 ? 1 : -1;
          tl.set(ghost, { opacity: 1, scaleX: 0.05, scaleY: 0.05 }, actualStart);
          tl.to(ghost, { scaleX: 1, scaleY: 1, duration: drawDur, ease: 'power2.inOut' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: drawDur,
              ease: 'power2.inOut',
              onStart: () => {
                if (rt.culled || !task.el.isConnected) return;
                const b = getLiveBox(task.el, overlayEl);
                const scaledFactor = Number(gsap.getProperty(task.el, 'scaleX')) || 1;
                liveW = b.w / scaledFactor;
                liveH = b.h / scaledFactor;
                liveX = b.x + (b.w - liveW) * 0.5;
                liveY = b.y + (b.h - liveH) * 0.5;
                ghost.style.left = `${liveX}px`;
                ghost.style.top = `${liveY}px`;
                ghost.style.width = `${liveW}px`;
                ghost.style.height = `${liveH}px`;
              },
              onUpdate: () => {
                if (rt.culled || !task.el.isConnected) return;
                const b = getLiveBox(task.el, overlayEl);
                liveX = b.x + (b.w - liveW) * 0.5;
                liveY = b.y + (b.h - liveH) * 0.5;
                ghost.style.left = `${liveX}px`;
                ghost.style.top = `${liveY}px`;
                const u = dragProxy.u;
                const arc = Math.sin(u * Math.PI) * Math.min(7, liveH * 0.06) * wristSign;
                gsap.set(cursor.el, {
                  x: liveX + liveW * u + arc * 0.5,
                  y: liveY + liveH * u - arc,
                  rotation: Math.sin(u * Math.PI) * 2.8 * wristSign,
                });
              },
              onComplete: () => {
                if (rt.culled) return;
                gsap.set(cursor.el, { x: liveX + liveW, y: liveY + liveH, rotation: 0 });
                cursor.x = liveX + liveW;
                cursor.y = liveY + liveH;
              },
            },
            actualStart
          );
          cursor.x = task.x + task.w;
          cursor.y = task.y + task.h;
          cursor.freeAt = actualStart + drawDur + 0.07;
          cursor.lastUseEnd = actualStart + drawDur;
        } else {
          tl.set(ghost, { opacity: 1, scaleX: 0.05, scaleY: 0.05 }, actualStart);
          tl.to(ghost, { scaleX: 1, scaleY: 1, duration: drawDur, ease: 'power2.out' }, actualStart);
        }

        const revealT = actualStart + drawDur * 0.85;
        tl.to(
          task.el,
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.36, ease: 'power2.out' },
          revealT
        );
        tl.to(ghost, { opacity: 0, duration: 0.24, ease: 'power1.out' }, revealT + 0.08);
        recordChildEnd(task.parentGateEl, revealT + 0.36);
        scheduledActiveTimes.push({ beat: task.beat, endT: revealT + 0.28 });
      } else if (task.kind === 'text') {
        const rawFull = (task.el.textContent ?? '').replace(/\s+/g, ' ').trim();
        const textLen = rawFull.length;

        if (task.rowIconEl) {
          tl.to(
            task.rowIconEl,
            { opacity: 1, scale: 1, duration: 0.16, ease: 'back.out(1.6)' },
            actualStart
          );
        }

        if (textLen === 0) {
          tl.set(task.el, { opacity: 1 }, actualStart);
          return;
        }

        const mirror = document.createElement('div');
        mirror.setAttribute('aria-hidden', 'true');
        mirror.style.left = `${task.x}px`;
        mirror.style.top = `${task.y}px`;
        mirror.style.opacity = '0';
        copyMirrorTypography(task.el, mirror, task.w, task.h);

        const flowWrap = document.createElement('span');
        flowWrap.style.display = 'inline';
        const visibleSpan = document.createElement('span');
        const restSpan = document.createElement('span');
        restSpan.style.color = 'transparent';
        restSpan.style.userSelect = 'none';
        restSpan.setAttribute('aria-hidden', 'true');
        visibleSpan.textContent = '';
        restSpan.textContent = rawFull;
        flowWrap.appendChild(visibleSpan);
        flowWrap.appendChild(restSpan);
        mirror.appendChild(flowWrap);

        overlayEl.appendChild(mirror);
        waveNodes.push(mirror);
        createdNodes.push(mirror);

        const csEl = window.getComputedStyle(task.el);
        const parsedLh = parseFloat(csEl.lineHeight) || parseFloat(csEl.fontSize) * 1.35 || 18;
        const isClippedSingle =
          task.h <= parsedLh * 1.45 && (csEl.overflowX === 'hidden' || csEl.textOverflow === 'ellipsis');
        const isNowrap = csEl.whiteSpace === 'nowrap';

        const computeLiveTextSetup = () => {
          const live = getLiveBox(task.el, overlayEl);
          copyMirrorTypography(task.el, mirror, live.w, live.h);
          mirror.style.left = `${live.x}px`;
          mirror.style.top = `${live.y}px`;

          let inlineIndent = 0;
          const origNode = task.el.firstChild;
          if (origNode && origNode.nodeType === Node.TEXT_NODE && live.h > 26) {
            try {
              const firstNonSpace = Math.max(0, (origNode.textContent ?? '').search(/\S/));
              if (firstNonSpace >= 0 && firstNonSpace < (origNode.textContent ?? '').length) {
                typingRange.setStart(origNode, firstNonSpace);
                typingRange.setEnd(origNode, firstNonSpace + 1);
                const firstRect = typingRange.getBoundingClientRect();
                if (firstRect.left - live.rect.left > 4) {
                  inlineIndent = firstRect.left - live.rect.left;
                }
              }
            } catch {
              // Fallback without indent
            }
          }
          mirror.style.textIndent = inlineIndent > 0 ? `${inlineIndent}px` : '';

          const limit = measureVisibleCharLimit(
            visibleSpan,
            restSpan,
            rawFull,
            live.rect.top + live.h + (live.h <= parsedLh * 1.45 && !isClippedSingle ? 6 : -2),
            isNowrap && isClippedSingle ? live.rect.right : null,
            typingRange
          );
          return { live, inlineIndent, limit };
        };

        const initialLimit = measureVisibleCharLimit(
          visibleSpan,
          restSpan,
          rawFull,
          task.rect.top + task.h + (task.h <= parsedLh * 1.45 && !isClippedSingle ? 6 : -2),
          isNowrap && isClippedSingle ? task.rect.right : null,
          typingRange
        );
        const streamDur =
          initialLimit < textLen
            ? clamp(0.26 + initialLimit * 0.025, 0.28, 1.35)
            : task.dur;

        const startX = task.x;
        const startY = task.y + Math.min(14, task.h * 0.42);
        const rt: TaskRuntime = {
          task,
          startT: actualStart,
          endT: actualStart + streamDur + 0.08,
          nodes: [mirror],
          proxies: [],
          culled: false,
          completed: false,
        };
        runtimes.set(task, rt);
        registerRuntimeCursor(rt, cursor);

        if (cursor) {
          moveCursorTo(
            tl,
            cursor,
            startX,
            startY,
            actualStart,
            task.seed,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const live = getLiveBox(task.el, overlayEl);
              let indent = 0;
              const origNode = task.el.firstChild;
              if (origNode && origNode.nodeType === Node.TEXT_NODE && live.h > 26) {
                try {
                  const firstNonSpace = Math.max(0, (origNode.textContent ?? '').search(/\S/));
                  if (firstNonSpace >= 0 && firstNonSpace < (origNode.textContent ?? '').length) {
                    typingRange.setStart(origNode, firstNonSpace);
                    typingRange.setEnd(origNode, firstNonSpace + 1);
                    const firstRect = typingRange.getBoundingClientRect();
                    if (firstRect.left - live.rect.left > 4) {
                      indent = firstRect.left - live.rect.left;
                    }
                  }
                } catch {
                  // Ignore
                }
              }
              const entryX = task.rowIconEl
                ? Math.max(live.x + indent - 18, task.rowIconEl.getBoundingClientRect().left - live.oRect.left)
                : live.x + indent;
              return { x: entryX, y: live.y + Math.min(14, live.h * 0.42) };
            },
            () => rt.culled
          );
        }

        let liveVisibleLimit = initialLimit;
        let lastTrackedX = startX;
        let lastTrackedY = startY;
        let prevLiveX = startX;
        let prevLiveY = startY;
        const typeProxy = { progress: 0 };
        rt.proxies.push(typeProxy);

        tl.set(mirror, { opacity: 1 }, actualStart);
        tl.to(
          typeProxy,
          {
            progress: 1,
            duration: streamDur,
            ease: 'none',
            onStart: () => {
              if (rt.culled || !task.el.isConnected) return;
              const setup = computeLiveTextSetup();
              liveVisibleLimit = setup.limit;
              prevLiveX = setup.live.x;
              prevLiveY = setup.live.y;
              lastTrackedX = setup.live.x + setup.inlineIndent;
              lastTrackedY = setup.live.y + Math.min(14, setup.live.h * 0.42);
            },
            onUpdate: () => {
              if (rt.culled || !task.el.isConnected) return;
              const live = getLiveBox(task.el, overlayEl);
              const scrollDx = live.x - prevLiveX;
              const scrollDy = live.y - prevLiveY;
              prevLiveX = live.x;
              prevLiveY = live.y;
              lastTrackedX += scrollDx;
              lastTrackedY += scrollDy;
              mirror.style.left = `${live.x}px`;
              mirror.style.top = `${live.y}px`;

              const count = clamp(
                Math.round(typeProxy.progress * liveVisibleLimit),
                1,
                liveVisibleLimit
              );
              const slice = rawFull.slice(0, count);
              if (visibleSpan.textContent !== slice) {
                visibleSpan.textContent = slice;
                restSpan.textContent = rawFull.slice(count);
              }

              if (cursor && visibleSpan.firstChild && visibleSpan.firstChild.nodeType === Node.TEXT_NODE) {
                let idx = count - 1;
                while (idx > 0 && /\s/.test(slice[idx])) {
                  idx--;
                }
                try {
                  typingRange.setStart(visibleSpan.firstChild, idx);
                  typingRange.setEnd(visibleSpan.firstChild, idx + 1);
                  const gr = typingRange.getBoundingClientRect();
                  const inVisibleBox =
                    gr.top < live.rect.top + live.h + (live.h <= parsedLh * 1.45 && !isClippedSingle ? 6 : -2) &&
                    (!(isNowrap && isClippedSingle) || gr.left < live.rect.right - 2);
                  if (gr.width > 0.5 && gr.height > 0.5 && inVisibleBox) {
                    const cx = clamp(gr.right - live.oRect.left - 1.5, live.x, live.x + live.w + 4);
                    const cy = clamp(
                      gr.top - live.oRect.top + gr.height * 0.42 - 1.5,
                      live.y,
                      live.y + live.h + 2
                    );
                    lastTrackedX += (cx - lastTrackedX) * 0.36;
                    lastTrackedY += (cy - lastTrackedY) * 0.36;
                    gsap.set(cursor.el, { x: lastTrackedX, y: lastTrackedY, rotation: 0 });
                  }
                } catch {
                  // Ignore edge collapse
                }
              }
            },
            onComplete: () => {
              if (rt.culled) return;
              task.el.style.opacity = '1';
              mirror.style.opacity = '0';
              if (cursor) {
                cursor.x = lastTrackedX;
                cursor.y = lastTrackedY;
              }
            },
          },
          actualStart
        );

        const settleHold = 0.06 + (task.seed % 4) * 0.01;
        if (cursor) {
          cursor.freeAt = actualStart + streamDur + settleHold;
          cursor.lastUseEnd = actualStart + streamDur;
        }
        recordChildEnd(task.parentGateEl, actualStart + streamDur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + streamDur });
      } else if (task.kind === 'line') {
        const rt: TaskRuntime = {
          task,
          startT: actualStart,
          endT: actualStart + task.dur + 0.05,
          nodes: [],
          proxies: [],
          culled: false,
          completed: false,
        };
        runtimes.set(task, rt);
        registerRuntimeCursor(rt, cursor);
        if (cursor) {
          moveCursorTo(
            tl,
            cursor,
            task.x,
            task.y + task.h * 0.5,
            actualStart,
            task.seed,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x, y: b.y + b.h * 0.5 };
            },
            () => rt.culled
          );
          addCurvedGlide(
            tl,
            cursor,
            task.x + task.w,
            task.y + task.h * 0.5,
            actualStart,
            task.dur,
            task.seed % 2 === 0 ? 1 : -1,
            false,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              const lineW = Math.max(b.w, task.el.offsetWidth || task.w);
              return { x: b.x + lineW, y: b.y + b.h * 0.5 };
            },
            () => rt.culled,
            undefined,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x, y: b.y + b.h * 0.5 };
            }
          );
          cursor.freeAt = actualStart + task.dur + 0.06;
          cursor.lastUseEnd = actualStart + task.dur;
        }
        tl.to(task.el, { scaleX: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
        recordChildEnd(task.parentGateEl, actualStart + task.dur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + task.dur });
      } else {
        const clickX = task.x + task.w * 0.52;
        const clickY = task.y + task.h * 0.52;
        const rt: TaskRuntime = {
          task,
          startT: actualStart,
          endT: actualStart + task.dur + 0.05,
          nodes: [],
          proxies: [],
          culled: false,
          completed: false,
        };
        runtimes.set(task, rt);
        registerRuntimeCursor(rt, cursor);
        if (cursor) {
          moveCursorTo(
            tl,
            cursor,
            clickX,
            clickY,
            actualStart,
            task.seed,
            () => {
              if (!task.el.isConnected) return { x: cursor.x, y: cursor.y };
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x + b.w * 0.52, y: b.y + b.h * 0.52 };
            },
            () => rt.culled
          );
          tl.call(
            () => {
              if (rt.culled || !isCursorShown(cursor)) return;
              gsap.to(cursor.el, {
                scale: 0.82,
                duration: 0.06,
                ease: 'power2.out',
                yoyo: true,
                repeat: 1,
              });
            },
            [],
            actualStart
          );
          cursor.freeAt = actualStart + task.dur + 0.06;
          cursor.lastUseEnd = actualStart + task.dur;
        }
        tl.to(task.el, { opacity: 1, scale: 1, duration: task.dur, ease: 'back.out(1.6)' }, actualStart);
        recordChildEnd(task.parentGateEl, actualStart + task.dur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + task.dur });
      }
    });

    // 2. Schedule quiet secondary items in this visible wave
    const quietEndByTask = new Map<TaskSpec, number>();
    quietTasks.forEach((task) => {
      const gateT =
        task.parentGateEl && !readyGateEls.has(task.parentGateEl)
          ? parentSurfaceReadyT.get(task.parentGateEl) ?? task.startT
          : 0;
      let beatCursorFloor = task.startT;
      for (const item of scheduledActiveTimes) {
        if (item.beat <= task.beat - 0.12 && item.endT > beatCursorFloor) {
          beatCursorFloor = item.endT;
        }
      }
      const qStart = Math.max(task.startT, gateT, beatCursorFloor);
      quietEndByTask.set(task, qStart + task.dur * 0.85);
      tl.to(
        task.el,
        { opacity: 1, y: 0, duration: task.dur, ease: 'power2.out' },
        qStart
      );
      recordChildEnd(task.parentGateEl, qStart + task.dur * 0.7);
    });

    // Mark active runtimes completed once their reveal finishes cleanly on screen
    runtimes.forEach((rt) => {
      tl.call(
        () => {
          rt.completed = true;
        },
        [],
        Math.max(0.01, rt.endT - 0.05)
      );
    });

    // 3. Resolve white/light cards cleanly after their staging shade holds & children finish
    waveTargets.forEach((task) => {
      if (task.kind === 'box' && task.boxStyle === 'card' && !resolvedCardEls.has(task.el)) {
        const extraChildHold = task.shadeHold > 0.38 ? 0.14 : 0;
        const finishT = Math.max(
          (parentSurfaceReadyT.get(task.el) ?? task.startT) + task.shadeHold,
          (cardMaxChildEndT.get(task.el) ?? task.startT + 0.65) + extraChildHold
        );
        cardFadeEndByEl.set(task.el, finishT + 0.3);
        tl.to(
          task.el,
          {
            backgroundColor: task.finalBg || '#FFFFFF',
            duration: 0.3,
            ease: 'power1.out',
            clearProps: 'backgroundColor',
          },
          finishT
        );
        tl.call(() => resolvedCardEls.add(task.el), [], finishT);
      }
    });

    // 4. Exit each cursor smoothly as soon as its own last assigned task ends (never leave finished cursors sitting idle)
    const upcomingNonQuiet = validTargets.filter((t) => !startedTargets.has(t) && t.kind !== 'quiet');
    cursors.forEach((c) => {
      if (!c.hasEntered) return;
      if (c.lastUseEnd === 0) {
        tl.set(c.el, { opacity: 0, scale: 1, rotation: 0 }, 0);
        c.hasExitedInWave = true;
        return;
      }
      const exitStart = c.lastUseEnd + 0.08;
      const getOutPt = () => {
        if (
          upcomingNonQuiet.length > 0 &&
          c.index < upcomingNonQuiet.length &&
          upcomingNonQuiet[c.index].el.isConnected
        ) {
          return getOffViewportStagingPoint(upcomingNonQuiet[c.index].el, overlayEl);
        }
        return getEdgeExitPt(c);
      };
      const initPt = getOutPt();
      addCurvedGlide(
        tl,
        c,
        initPt.x,
        initPt.y,
        exitStart,
        0.32,
        c.index % 2 === 0 ? 1 : -1,
        false,
        getOutPt,
        () => Boolean(c.exitedEarly) || Number(gsap.getProperty(c.el, 'opacity')) < 0.08
      );
      tl.to(c.el, { opacity: 0, scale: 0.88, duration: 0.16, ease: 'power1.in' }, exitStart + 0.16);
      c.hasExitedInWave = true;
    });

    // 5. Continuously guard active tasks against scroll: keep in-view waves locked, cull offscreen items,
    //    tuck idle/culled cursors away right away, and stop background timelines once live work finishes
    const isTaskFinished = (rt: TaskRuntime) => rt.completed || tl.time() >= rt.endT - 0.05;

    const retireCursorIfIdle = (cur: CursorState, nowT: number) => {
      if (cur.exitedEarly || !isCursorShown(cur)) return;
      const set = activeRuntimesByCursor.get(cur);
      let liveActiveOrImminent = false;
      let latestLiveEnd = 0;
      set?.forEach((r) => {
        if (r.culled) return;
        if (!isTaskFinished(r)) {
          if (r.startT <= nowT + 0.32) liveActiveOrImminent = true;
        } else if (r.endT > latestLiveEnd) {
          latestLiveEnd = r.endT;
        }
      });
      if (!liveActiveOrImminent && nowT >= latestLiveEnd + 0.1) {
        cur.exitedEarly = true;
        gsap.killTweensOf(cur.el, 'opacity,scale,x,y,rotation');
        const outPt = getEdgeExitPt(cur);
        const cxNow = Number(gsap.getProperty(cur.el, 'x'));
        const cyNow = Number(gsap.getProperty(cur.el, 'y'));
        const baseX = Number.isFinite(cxNow) ? cxNow : cur.x;
        const baseY = Number.isFinite(cyNow) ? cyNow : cur.y;
        const dx = clamp(outPt.x - baseX, -32, 32);
        const dy = clamp(outPt.y - baseY, -32, 32);
        gsap.to(cur.el, {
          x: baseX + dx,
          y: baseY + dy,
          opacity: 0,
          scale: 0.86,
          duration: 0.18,
          ease: 'power1.in',
        });
      }
    };

    const cullRuntime = (rt: TaskRuntime) => {
      if (rt.culled) return;
      rt.culled = true;
      rt.proxies.forEach((p) => gsap.killTweensOf(p));
      rt.nodes.forEach((n) => {
        gsap.killTweensOf(n);
        n.remove();
      });
      if (rt.cursor) {
        const cur = rt.cursor;
        activeRuntimesByCursor.get(cur)?.delete(rt);
        retireCursorIfIdle(cur, tl.time());
      }
      const finished = isTaskFinished(rt);
      if (!finished && rt.task.el.isConnected) {
        // User scrolled away before this element finished swarming: defer it so returning plays its swarm
        startedTargets.delete(rt.task);
        if (rt.task.kind === 'box') {
          readyGateEls.delete(rt.task.el);
          resolvedCardEls.delete(rt.task.el);
        }
        resetTaskToBlank(rt.task);
        observer?.observe(rt.task.el);
        return;
      }
      if (rt.task.el.isConnected) {
        restoreElementProps(rt.task);
        if (rt.task.rowIconEl) gsap.set(rt.task.rowIconEl, { clearProps: 'opacity,transform' });
      }
      if (rt.task.kind === 'box') {
        readyGateEls.add(rt.task.el);
        if (rt.task.boxStyle === 'card') resolvedCardEls.add(rt.task.el);
      }
      observer?.unobserve(rt.task.el);
    };

    if (activeGuardFn) {
      gsap.ticker.remove(activeGuardFn);
      activeGuardFn = null;
    }

    activeGuardFn = () => {
      if (cancelled || waveEnded) return;
      const rectCache = new Map<Element, DOMRect>();
      const oRect = overlayEl.getBoundingClientRect();
      const nowT = tl.time();

      let anyActiveRemaining = false;
      let maxLiveDeadline = 0;
      runtimes.forEach((rt) => {
        if (rt.culled) return;
        if (!rt.task.el.isConnected || classifyOffscreen(rt.task.el, rectCache) !== null) {
          cullRuntime(rt);
          return;
        }
        anyActiveRemaining = true;
        const cardEnd = cardFadeEndByEl.get(rt.task.el) ?? 0;
        maxLiveDeadline = Math.max(maxLiveDeadline, rt.endT + 0.36, cardEnd);
        if (rt.nodes.length > 0 && nowT >= rt.startT - 0.02) {
          syncNodesToLiveBox(rt, oRect, rectCache);
        }
      });

      cursors.forEach((c) => retireCursorIfIdle(c, nowT));

      for (const qt of quietTasks) {
        if (qt.el.isConnected && classifyOffscreen(qt.el, rectCache) !== null) {
          const qDone = nowT >= (quietEndByTask.get(qt) ?? 0);
          if (!qDone) {
            startedTargets.delete(qt);
            resetTaskToBlank(qt);
            observer?.observe(qt.el);
          } else {
            restoreElementProps(qt);
          }
        } else if (qt.el.isConnected) {
          maxLiveDeadline = Math.max(maxLiveDeadline, quietEndByTask.get(qt) ?? 0);
        }
      }

      if (
        (!anyActiveRemaining && runtimes.size > 0) ||
        (anyActiveRemaining && maxLiveDeadline > 0 && nowT > maxLiveDeadline + 0.06)
      ) {
        if (interruptActiveWave) {
          interruptActiveWave();
        }
      }
    };
    gsap.ticker.add(activeGuardFn);

    interruptActiveWave = () => {
      if (waveEnded || cancelled) return;
      const curTime = tl.time();
      waveEnded = true;
      interruptActiveWave = null;
      if (activeGuardFn) {
        gsap.ticker.remove(activeGuardFn);
        activeGuardFn = null;
      }
      runtimes.forEach((rt) => {
        rt.culled = true;
        rt.proxies.forEach((p) => gsap.killTweensOf(p));
      });
      tl.kill();
      waveNodes.forEach((n) => {
        gsap.killTweensOf(n);
        n.remove();
      });
      if (activeExitTl) {
        activeExitTl.kill();
        activeExitTl = null;
      }
      const exitCursors: Array<{ el: HTMLDivElement; x: number; y: number; index: number }> = [];
      cursorEls.forEach((el, index) => {
        if (el) {
          gsap.killTweensOf(el);
          const op = Number(gsap.getProperty(el, 'opacity'));
          const curX = Number(gsap.getProperty(el, 'x'));
          const curY = Number(gsap.getProperty(el, 'y'));
          if (op > 0.05) {
            gsap.set(el, { opacity: 1, scale: 1, rotation: 0 });
            exitCursors.push({
              el,
              x: Number.isFinite(curX) ? curX : 0,
              y: Number.isFinite(curY) ? curY : 0,
              index,
            });
          } else {
            gsap.set(el, { opacity: 0, scale: 0.78, rotation: 0 });
          }
        }
      });
      waveTargets.forEach((t) => {
        if (!t.el.isConnected) return;
        const rt = runtimes.get(t);
        const done = rt
          ? rt.completed || curTime >= rt.endT - 0.05
          : curTime >= (quietEndByTask.get(t) ?? 0);
        if (!done) {
          startedTargets.delete(t);
          if (t.kind === 'box') {
            readyGateEls.delete(t.el);
            resolvedCardEls.delete(t.el);
          }
          resetTaskToBlank(t);
          observer?.observe(t.el);
          return;
        }
        if (t.kind === 'box') readyGateEls.add(t.el);
        if (t.kind === 'box' && t.boxStyle === 'card') resolvedCardEls.add(t.el);
        restoreElementProps(t);
        if (t.rowIconEl && t.rowIconEl.isConnected) {
          gsap.set(t.rowIconEl, { clearProps: 'opacity,transform' });
        }
      });
      isActionBusy = false;

      if (validTargets.some(isTaskEligible)) {
        if (exitCursors.length > 0) {
          const abortExitTl = gsap.timeline({
            onComplete: () => {
              if (activeExitTl === abortExitTl) activeExitTl = null;
            },
          });
          activeExitTl = abortExitTl;
          activeTimelines.push(abortExitTl);
          const vh = window.innerHeight || 800;
          exitCursors.forEach(({ el, x, y, index }) => {
            const driftY = y > vh * 0.5 ? 24 : -24;
            abortExitTl.to(
              el,
              {
                x: x + (index % 2 === 0 ? -1 : 1) * 14,
                y: y + driftY,
                opacity: 0,
                scale: 0.84,
                duration: 0.18,
                ease: 'power2.in',
              },
              0
            );
          });
        }
        scheduleViewportCheck(25);
        return;
      }

      if (exitCursors.length > 0) {
        const abortExitTl = gsap.timeline({
          onComplete: () => {
            if (activeExitTl === abortExitTl) activeExitTl = null;
            finishIfAllDone();
          },
        });
        activeExitTl = abortExitTl;
        activeTimelines.push(abortExitTl);
        const vh = window.innerHeight || 800;
        exitCursors.forEach(({ el, x, y, index }) => {
          const driftY = y > vh * 0.5 ? 24 : -24;
          abortExitTl.to(
            el,
            {
              x: x + (index % 2 === 0 ? -1 : 1) * 14,
              y: y + driftY,
              opacity: 0,
              scale: 0.84,
              duration: 0.18,
              ease: 'power2.in',
            },
            0
          );
        });
      } else {
        finishIfAllDone();
      }
    };
  };

  const scheduleViewportCheck = (delayMs = 65) => {
    if (cancelled) return;
    if (settleTimer) clearTimeout(settleTimer);
    settleTimer = setTimeout(() => {
      if (cancelled) return;
      if (isViewportInMotion()) {
        scheduleViewportCheck(48);
        return;
      }
      if (isActionBusy) {
        return;
      }
      runVisibleWave();
    }, delayMs);
  };

  const handleViewportChange = (ev?: Event) => {
    trackScrollMotion(ev);
    if (isActionBusy) {
      activeGuardFn?.();
    }
    scheduleViewportCheck(65);
  };

  const cleanupListeners = () => {
    if (settleTimer) {
      clearTimeout(settleTimer);
      settleTimer = null;
    }
    if (activeGuardFn) {
      gsap.ticker.remove(activeGuardFn);
      activeGuardFn = null;
    }
    observer?.disconnect();
    observer = null;
    domObserver?.disconnect();
    domObserver = null;
    document.removeEventListener('scroll', handleViewportChange, { capture: true });
    window.removeEventListener('resize', handleViewportChange);
  };

  observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        scheduleViewportCheck(65);
      }
    },
    { threshold: [0.01, 0.2, 0.5, 0.85] }
  );
  validTargets.forEach((t) => observer?.observe(t.el));

  if (typeof MutationObserver !== 'undefined') {
    domObserver = new MutationObserver(() => {
      if (validTargets.some((t) => !startedTargets.has(t) && !t.el.isConnected)) {
        scheduleViewportCheck(80);
      }
    });
    domObserver.observe(rootEl, { childList: true, subtree: true });
  }

  document.addEventListener('scroll', handleViewportChange, { passive: true, capture: true });
  window.addEventListener('resize', handleViewportChange, { passive: true });

  // Kick off the initial visible wave immediately on mount
  runVisibleWave();

  return () => {
    cancelled = true;
    cleanupListeners();
    activeTimelines.forEach((t) => t.kill());
    cursorEls.forEach((el) => {
      if (el) {
        gsap.killTweensOf(el);
        gsap.set(el, { opacity: 0 });
      }
    });
    createdNodes.forEach((n) => n.remove());
    validTargets.forEach((t) => {
      t.el.style.opacity = '';
      t.el.style.filter = '';
      t.el.style.transform = '';
      t.el.style.backgroundColor = t.initialInlineBg;
    });
    rowIconEls.forEach((iconEl) => {
      iconEl.style.opacity = '';
      iconEl.style.transform = '';
    });
  };
}
