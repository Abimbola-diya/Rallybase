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
] as const;

type MarqueeTone = 'blue' | 'orange' | 'emerald' | 'purple';

const MARQUEE_TONES: Record<MarqueeTone, { border: string; bg: string }> = {
  blue: { border: 'rgba(59, 130, 246, 0.58)', bg: 'rgba(59, 130, 246, 0.11)' },
  orange: { border: 'rgba(249, 115, 22, 0.58)', bg: 'rgba(249, 115, 22, 0.11)' },
  emerald: { border: 'rgba(16, 185, 129, 0.58)', bg: 'rgba(16, 185, 129, 0.11)' },
  purple: { border: 'rgba(139, 92, 246, 0.58)', bg: 'rgba(139, 92, 246, 0.11)' },
};

const TONE_LIST: MarqueeTone[] = ['blue', 'emerald', 'purple', 'orange'];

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
  /** Maximum simultaneous cursors (defaults cleanly to 6). */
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
}

interface TaskSpec {
  el: HTMLElement;
  kind: 'box' | 'media' | 'text' | 'pop' | 'line' | 'quiet';
  boxStyle: 'card' | 'btn' | 'tray';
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
  getLiveTarget?: () => { x: number; y: number }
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
  tl.to(
    proxy,
    {
      u: 1,
      duration: Math.max(0.06, dur),
      ease: 'power2.inOut',
      onStart: () => {
        const liveX = Number(gsap.getProperty(cursor.el, 'x'));
        const liveY = Number(gsap.getProperty(cursor.el, 'y'));
        fromX = Number.isFinite(liveX) ? liveX : cursor.x;
        fromY = Number.isFinite(liveY) ? liveY : cursor.y;
        if (getLiveTarget) {
          const t = getLiveTarget();
          endX = t.x;
          endY = t.y;
        } else if (isRelativeDrift) {
          endX = fromX + toX;
          endY = fromY + toY;
        }
        const dx = endX - fromX;
        const dy = endY - fromY;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) {
          cx = (fromX + endX) * 0.5;
          cy = (fromY + endY) * 0.5;
        } else {
          const nx = -dy / dist;
          const ny = dx / dist;
          const bulge = Math.min(38, Math.max(7, dist * 0.17)) * bulgeSign;
          cx = (fromX + endX) * 0.5 + nx * bulge;
          cy = (fromY + endY) * 0.5 + ny * bulge;
        }
      },
      onUpdate: () => {
        const u = proxy.u;
        const inv = 1 - u;
        const px = inv * inv * fromX + 2 * inv * u * cx + u * u * endX;
        const py = inv * inv * fromY + 2 * inv * u * cy + u * u * endY;
        gsap.set(cursor.el, { x: px, y: py });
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
  getLiveTarget?: () => { x: number; y: number }
) {
  const bulgeSign = seed % 2 === 0 ? 1 : -1;
  if (!cursor.hasEntered) {
    const offX = ((seed % 5) - 2) * 8 - 14;
    const offY = ((seed % 3) - 1) * 8 - 12;
    const enterT = Math.max(0, arriveAt - 0.16);
    const enterX = targetX + offX;
    const enterY = targetY + offY;
    tl.set(
      cursor.el,
      {
        x: enterX,
        y: enterY,
        opacity: 0,
        scale: 0.76,
      },
      enterT
    );
    if (getLiveTarget) {
      tl.call(
        () => {
          const t = getLiveTarget();
          gsap.set(cursor.el, { x: t.x + offX, y: t.y + offY });
        },
        [],
        enterT
      );
    }
    tl.to(cursor.el, { opacity: 1, scale: 1, duration: 0.12, ease: 'power2.out' }, enterT);
    cursor.x = enterX;
    cursor.y = enterY;
    addCurvedGlide(
      tl,
      cursor,
      targetX,
      targetY,
      enterT,
      Math.max(0.09, arriveAt - enterT),
      bulgeSign,
      false,
      getLiveTarget
    );
    cursor.hasEntered = true;
    return;
  }

  const availGap = Math.max(0.08, arriveAt - cursor.freeAt);
  const glideDur = Math.min(0.24, availGap);
  const glideStart = Math.max(cursor.freeAt, arriveAt - glideDur);
  addCurvedGlide(tl, cursor, targetX, targetY, glideStart, glideDur, bulgeSign, false, getLiveTarget);
}

function copyMirrorTypography(src: HTMLElement, mirror: HTMLElement, width: number, height: number) {
  const cs = window.getComputedStyle(src);
  const parsedLineHeight = parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.35 || 18;
  const isSingleLine = height <= parsedLineHeight * 1.45;

  mirror.style.position = 'absolute';
  mirror.style.pointerEvents = 'none';
  mirror.style.boxSizing = 'border-box';
  mirror.style.margin = '0';
  mirror.style.padding = '0';
  mirror.style.width = `${isSingleLine ? width + 2 : cs.textAlign === 'center' ? width : width + 0.5}px`;
  mirror.style.height = `${height}px`;
  mirror.style.overflow = 'hidden';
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
 * height of `mirror` (so `line-clamp-2` / overflow-clipped tails don't stall the cursor).
 */
function measureVisibleCharLimit(
  visibleSpan: HTMLSpanElement,
  restSpan: HTMLSpanElement,
  rawFull: string,
  maxBottomY: number,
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

  try {
    range.setStart(textNode, len - 1);
    range.setEnd(textNode, len);
    const lastRect = range.getBoundingClientRect();
    if (lastRect.top < maxBottomY) {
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
      if (r.top < maxBottomY) {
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
 * Coordinates a 6-cursor organic Figma swarm using:
 * - Highlight marquee -> clean soft-grey stage -> internal content -> final surface
 * - Real button box construction (highlight -> fill -> label)
 * - Live DOM coordinate sync (immune to webfont swap, container margins, or layout settle)
 * - Live glyph-range cursor tracking synchronized to visible streamed characters
 * - Natural post-action linger before a smooth drift + fade exit.
 */
export function runSwarmChoreography(options: SwarmRunOptions): () => void {
  const {
    rootEl,
    overlayEl,
    cursorEls,
    scopeRoots,
    beatStep = 0.28,
    startDelay = 0.08,
    maxCursors = 6,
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
          : 'tray';

    let dur = 0.28;
    if (kind === 'box') {
      dur =
        boxStyle === 'btn'
          ? clamp(0.18 + r.width / 800, 0.18, 0.26)
          : clamp(0.28 + (r.width + r.height) / 1700, 0.3, 0.5);
    } else if (kind === 'media') {
      dur = 0.44;
    } else if (kind === 'text') {
      const charCount = (el.textContent ?? '').replace(/\s+/g, ' ').trim().length;
      dur = clamp(0.22 + charCount * 0.021, 0.24, 1.18);
    } else if (kind === 'line') {
      dur = 0.3;
    } else if (kind === 'pop') {
      dur = 0.16;
    } else if (kind === 'quiet') {
      dur = 0.24;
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
    return () => {};
  }

  validTargets.sort((a, b) => a.beat - b.beat);
  const minBeat = validTargets[0].beat;

  validTargets.forEach((task) => {
    const jitter = ((task.seed % 9) - 4) * 0.016;
    task.startT = Math.max(startDelay, startDelay + (task.beat - minBeat) * beatStep + jitter);
  });

  const activeTasks = validTargets.filter((t) => t.kind !== 'quiet');
  const quietTasks = validTargets.filter((t) => t.kind === 'quiet');

  const availableCursors = cursorEls.filter(Boolean).length;
  const poolSize = clamp(
    Math.min(maxCursors, availableCursors, Math.max(3, Math.ceil(activeTasks.length / 3))),
    1,
    Math.min(6, availableCursors)
  );

  const cursors: CursorState[] = [];
  for (let i = 0; i < poolSize; i++) {
    const el = cursorEls[i];
    if (el) {
      cursors.push({
        index: i,
        el,
        x: 0,
        y: 0,
        freeAt: 0,
        hasEntered: false,
        lastUseEnd: 0,
      });
    }
  }

  const pickCursor = (task: TaskSpec, targetTime: number): CursorState | null => {
    if (cursors.length === 0) return null;
    if (task.preferredCursor !== undefined && cursors[task.preferredCursor]) {
      const pref = cursors[task.preferredCursor];
      if (pref.freeAt <= targetTime + 0.14) return pref;
    }

    let best: CursorState | null = null;
    let bestScore = Infinity;

    for (const c of cursors) {
      const wait = Math.max(0, c.freeAt - targetTime);
      const dist = c.hasEntered ? Math.hypot(task.x - c.x, task.y - c.y) : 110;
      const freshBonus = c.hasEntered ? 0 : -45;
      const score = wait * 1000 + dist * 0.55 + freshBonus + ((task.seed + c.index * 7) % 17);
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  };

  const createdNodes: HTMLElement[] = [];
  const typingRange = document.createRange();

  const ctx = gsap.context(() => {
    validTargets.forEach((t) => {
      if (t.kind === 'line') {
        gsap.set(t.el, { opacity: 1, scaleX: 0, transformOrigin: 'left center' });
      } else if (t.kind === 'media') {
        gsap.set(t.el, { opacity: 0, scale: 1.025, filter: 'blur(7px)' });
      } else if (t.kind === 'pop') {
        gsap.set(t.el, { opacity: 0, scale: 0.88 });
      } else if (t.kind === 'quiet') {
        gsap.set(t.el, { opacity: 0, y: 4 });
      } else if (t.kind === 'box' && t.boxStyle === 'card') {
        gsap.set(t.el, { opacity: 0, backgroundColor: '#E6E7EC' });
      } else {
        gsap.set(t.el, { opacity: 0 });
      }
    });

    rowIconEls.forEach((iconEl) => {
      gsap.set(iconEl, { opacity: 0, scale: 0.82 });
    });

    const tl = gsap.timeline({
      onComplete: () => {
        validTargets.forEach((t) => {
          gsap.set(t.el, { clearProps: 'opacity,filter,transform,backgroundColor' });
        });
        rowIconEls.forEach((iconEl) => {
          gsap.set(iconEl, { clearProps: 'opacity,transform' });
        });
        createdNodes.forEach((n) => n.remove());
        onComplete?.();
      },
    });

    const parentSurfaceReadyT = new Map<HTMLElement, number>();
    const cardMaxChildEndT = new Map<HTMLElement, number>();
    const scheduledActiveTimes: Array<{ beat: number; endT: number }> = [];

    const recordChildEnd = (gateEl: HTMLElement | null | undefined, endT: number) => {
      if (!gateEl) return;
      const cur = cardMaxChildEndT.get(gateEl) ?? 0;
      if (endT > cur) cardMaxChildEndT.set(gateEl, endT);
    };

    // 1. Schedule all active cursor-driven tasks
    activeTasks.forEach((task) => {
      const gateT = task.parentGateEl ? parentSurfaceReadyT.get(task.parentGateEl) ?? task.startT : 0;
      const earliestForTask = Math.max(task.startT, gateT);

      const cursor = pickCursor(task, earliestForTask);
      const breathPause = 0.05 + (task.seed % 5) * 0.015;
      const actualStart = cursor ? Math.max(earliestForTask, cursor.freeAt + breathPause) : earliestForTask;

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
        marquee.style.border = `1px solid ${toneStyle.border}`;
        marquee.style.backgroundColor = toneStyle.bg;
        marquee.style.transformOrigin = 'top left';
        marquee.style.pointerEvents = 'none';
        marquee.style.opacity = '0';
        overlayEl.appendChild(marquee);
        createdNodes.push(marquee);

        let liveX = task.x;
        let liveY = task.y;
        let liveW = task.w;
        let liveH = task.h;

        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y, actualStart, task.seed, () => {
            const b = getLiveBox(task.el, overlayEl);
            return { x: b.x, y: b.y };
          });
          const dragProxy = { u: 0 };
          tl.set(marquee, { opacity: 1, scaleX: 0.04, scaleY: 0.04 }, actualStart);
          tl.to(marquee, { scaleX: 1, scaleY: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: task.dur,
              ease: 'power2.out',
              onStart: () => {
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
                gsap.set(cursor.el, {
                  x: liveX + liveW * dragProxy.u,
                  y: liveY + liveH * dragProxy.u,
                });
              },
              onComplete: () => {
                cursor.x = liveX + liveW;
                cursor.y = liveY + liveH;
              },
            },
            actualStart
          );
          const holdCorner = task.boxStyle === 'btn' ? 0.05 : 0.08;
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

        const surfaceT = actualStart + task.dur * 0.78;
        tl.to(task.el, { opacity: 1, duration: 0.18, ease: 'power1.out' }, surfaceT);
        tl.to(marquee, { opacity: 0, duration: 0.18, ease: 'power1.out' }, surfaceT + 0.04);

        parentSurfaceReadyT.set(task.el, surfaceT + 0.1);
        recordChildEnd(task.parentGateEl, actualStart + task.dur + 0.18);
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
        ghost.style.border = `1px solid ${toneStyle.border}`;
        ghost.style.transformOrigin = 'top left';
        ghost.style.pointerEvents = 'none';
        ghost.style.opacity = '0';
        overlayEl.appendChild(ghost);
        createdNodes.push(ghost);

        const drawDur = task.dur * 0.56;
        let liveX = task.x;
        let liveY = task.y;
        let liveW = task.w;
        let liveH = task.h;

        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y, actualStart, task.seed, () => {
            const b = getLiveBox(task.el, overlayEl);
            return { x: b.x, y: b.y };
          });
          const dragProxy = { u: 0 };
          tl.set(ghost, { opacity: 1, scaleX: 0.05, scaleY: 0.05 }, actualStart);
          tl.to(ghost, { scaleX: 1, scaleY: 1, duration: drawDur, ease: 'power2.out' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: drawDur,
              ease: 'power2.out',
              onStart: () => {
                // Measure ignoring gsap's temporary scale(1.025) on task.el by dividing by 1.025 or reading parent width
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
                gsap.set(cursor.el, {
                  x: liveX + liveW * dragProxy.u,
                  y: liveY + liveH * dragProxy.u,
                });
              },
              onComplete: () => {
                cursor.x = liveX + liveW;
                cursor.y = liveY + liveH;
              },
            },
            actualStart
          );
          cursor.x = task.x + task.w;
          cursor.y = task.y + task.h;
          cursor.freeAt = actualStart + drawDur + 0.08;
          cursor.lastUseEnd = actualStart + drawDur;
        } else {
          tl.set(ghost, { opacity: 1, scaleX: 0.05, scaleY: 0.05 }, actualStart);
          tl.to(ghost, { scaleX: 1, scaleY: 1, duration: drawDur, ease: 'power2.out' }, actualStart);
        }

        const revealT = actualStart + drawDur * 0.85;
        tl.to(
          task.el,
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.34, ease: 'power2.out' },
          revealT
        );
        tl.to(ghost, { opacity: 0, duration: 0.22, ease: 'power1.out' }, revealT + 0.08);
        recordChildEnd(task.parentGateEl, revealT + 0.34);
        scheduledActiveTimes.push({ beat: task.beat, endT: revealT + 0.28 });
      } else if (task.kind === 'text') {
        const rawFull = (task.el.textContent ?? '').replace(/\s+/g, ' ').trim();
        const textLen = rawFull.length;

        if (task.rowIconEl) {
          tl.to(
            task.rowIconEl,
            { opacity: 1, scale: 1, duration: 0.14, ease: 'back.out(1.6)' },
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

        // Single inline wrapper prevents `display: -webkit-box` (`line-clamp-2`) from stacking spans vertically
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
        createdNodes.push(mirror);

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
            live.rect.top + live.h - 2,
            typingRange
          );
          return { live, inlineIndent, limit };
        };

        // Pre-compute initial estimate for scheduling & duration
        const initialLimit = measureVisibleCharLimit(
          visibleSpan,
          restSpan,
          rawFull,
          task.rect.top + task.h - 2,
          typingRange
        );
        const streamDur =
          initialLimit < textLen
            ? clamp(0.22 + initialLimit * 0.021, 0.24, 1.18)
            : task.dur;

        const startX = task.x;
        const startY = task.y + Math.min(14, task.h * 0.42);

        if (cursor) {
          moveCursorTo(tl, cursor, startX, startY, actualStart, task.seed, () => {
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
          });
        }

        let liveVisibleLimit = initialLimit;
        let lastTrackedX = startX;
        let lastTrackedY = startY;
        const typeProxy = { progress: 0 };

        tl.set(mirror, { opacity: 1 }, actualStart);
        tl.to(
          typeProxy,
          {
            progress: 1,
            duration: streamDur,
            ease: 'none',
            onStart: () => {
              const setup = computeLiveTextSetup();
              liveVisibleLimit = setup.limit;
              lastTrackedX = setup.live.x + setup.inlineIndent;
              lastTrackedY = setup.live.y + Math.min(14, setup.live.h * 0.42);
            },
            onUpdate: () => {
              const live = getLiveBox(task.el, overlayEl);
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
                  const inVisibleBox = gr.top < live.rect.top + live.h - 2;
                  if (gr.width > 0.5 && gr.height > 0.5 && inVisibleBox) {
                    const cx = clamp(gr.right - live.oRect.left - 1.5, live.x, live.x + live.w + 4);
                    const cy = clamp(
                      gr.top - live.oRect.top + gr.height * 0.42 - 1.5,
                      live.y,
                      live.y + live.h + 2
                    );
                    lastTrackedX = cx;
                    lastTrackedY = cy;
                    gsap.set(cursor.el, { x: cx, y: cy });
                  }
                } catch {
                  // Ignore edge collapse
                }
              }
            },
            onComplete: () => {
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

        const settleHold = 0.08 + (task.seed % 4) * 0.015;
        if (cursor) {
          cursor.freeAt = actualStart + streamDur + settleHold;
          cursor.lastUseEnd = actualStart + streamDur;
        }
        recordChildEnd(task.parentGateEl, actualStart + streamDur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + streamDur });
      } else if (task.kind === 'line') {
        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y + task.h * 0.5, actualStart, task.seed, () => {
            const b = getLiveBox(task.el, overlayEl);
            return { x: b.x, y: b.y + b.h * 0.5 };
          });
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
              const b = getLiveBox(task.el, overlayEl);
              return { x: b.x + b.w, y: b.y + b.h * 0.5 };
            }
          );
          cursor.freeAt = actualStart + task.dur + 0.08;
          cursor.lastUseEnd = actualStart + task.dur;
        }
        tl.to(task.el, { scaleX: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
        recordChildEnd(task.parentGateEl, actualStart + task.dur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + task.dur });
      } else {
        // 'pop' — quick micro-click directly under cursor arrival
        const clickX = task.x + task.w * 0.52;
        const clickY = task.y + task.h * 0.52;
        if (cursor) {
          moveCursorTo(tl, cursor, clickX, clickY, actualStart, task.seed, () => {
            const b = getLiveBox(task.el, overlayEl);
            return { x: b.x + b.w * 0.52, y: b.y + b.h * 0.52 };
          });
          tl.to(cursor.el, { scale: 0.82, duration: 0.05, ease: 'power2.out' }, actualStart);
          tl.to(cursor.el, { scale: 1, duration: 0.07, ease: 'power2.out' }, actualStart + 0.05);
          cursor.freeAt = actualStart + task.dur + 0.08;
          cursor.lastUseEnd = actualStart + task.dur;
        }
        tl.to(task.el, { opacity: 1, scale: 1, duration: task.dur, ease: 'back.out(1.6)' }, actualStart);
        recordChildEnd(task.parentGateEl, actualStart + task.dur);
        scheduledActiveTimes.push({ beat: task.beat, endT: actualStart + task.dur });
      }
    });

    // 2. Schedule quiet secondary items AFTER their parent gate and corresponding beat's cursors finish
    quietTasks.forEach((task) => {
      const gateT = task.parentGateEl ? parentSurfaceReadyT.get(task.parentGateEl) ?? task.startT : 0;
      let beatCursorFloor = task.startT;
      for (const item of scheduledActiveTimes) {
        if (item.beat <= task.beat - 0.12 && item.endT > beatCursorFloor) {
          beatCursorFloor = item.endT;
        }
      }
      const qStart = Math.max(task.startT, gateT, beatCursorFloor);
      tl.to(
        task.el,
        { opacity: 1, y: 0, duration: task.dur, ease: 'power2.out' },
        qStart
      );
      recordChildEnd(task.parentGateEl, qStart + task.dur * 0.7);
    });

    // 3. Resolve cards cleanly from Soft Grey (#E6E7EC) -> Crisp White (#FFFFFF) once their contents finish
    validTargets.forEach((task) => {
      if (task.kind === 'box' && task.boxStyle === 'card') {
        const finishT = Math.max(
          (parentSurfaceReadyT.get(task.el) ?? task.startT) + 0.35,
          cardMaxChildEndT.get(task.el) ?? task.startT + 0.6
        );
        tl.to(
          task.el,
          { backgroundColor: '#FFFFFF', duration: 0.3, ease: 'power1.out', clearProps: 'backgroundColor' },
          finishT
        );
      }
    });

    // 4. Stay/linger briefly after finishing work, then drift slightly and fade out smoothly
    cursors.forEach((c) => {
      if (!c.hasEntered) return;
      const lingerDur = 0.45 + (c.index % 3) * 0.06;
      const exitT = c.lastUseEnd + lingerDur;
      const driftDx = (c.index % 2 === 0 ? 1 : -1) * 18 + 5;
      const driftDy = (c.index % 3 === 0 ? -1 : 1) * 14;
      addCurvedGlide(tl, c, driftDx, driftDy, exitT, 0.34, c.index % 2 === 0 ? 1 : -1, true);
      tl.to(c.el, { opacity: 0, scale: 0.84, duration: 0.34, ease: 'power2.out' }, exitT);
    });
  }, rootEl);

  return () => {
    ctx.revert();
    createdNodes.forEach((n) => n.remove());
    validTargets.forEach((t) => {
      t.el.style.opacity = '';
      t.el.style.filter = '';
      t.el.style.transform = '';
      t.el.style.backgroundColor = '';
    });
    rowIconEls.forEach((iconEl) => {
      iconEl.style.opacity = '';
      iconEl.style.transform = '';
    });
  };
}
