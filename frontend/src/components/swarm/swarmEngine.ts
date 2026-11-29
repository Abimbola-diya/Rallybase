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
  { fill: '#EAB308', stroke: '#FFFFFF' }, // Warm Gold
  { fill: '#6366F1', stroke: '#FFFFFF' }, // Indigo
  { fill: '#14B8A6', stroke: '#FFFFFF' }, // Teal
  { fill: '#F43F5E', stroke: '#FFFFFF' }, // Crimson Rose
  { fill: '#2563EB', stroke: '#FFFFFF' }, // Cobalt
  { fill: '#A855F7', stroke: '#FFFFFF' }, // Purple
] as const;

type MarqueeTone = 'blue' | 'orange' | 'emerald' | 'purple';

const MARQUEE_TONES: Record<MarqueeTone, { border: string; bg: string }> = {
  blue: { border: 'rgba(59, 130, 246, 0.55)', bg: 'rgba(59, 130, 246, 0.09)' },
  orange: { border: 'rgba(249, 115, 22, 0.55)', bg: 'rgba(249, 115, 22, 0.09)' },
  emerald: { border: 'rgba(16, 185, 129, 0.55)', bg: 'rgba(16, 185, 129, 0.09)' },
  purple: { border: 'rgba(139, 92, 246, 0.55)', bg: 'rgba(139, 92, 246, 0.09)' },
};

const TONE_LIST: MarqueeTone[] = ['blue', 'emerald', 'purple', 'orange'];

export type SwarmPhase = 'idle' | 'animating' | 'done';

export interface SwarmRunOptions {
  rootEl: HTMLElement;
  overlayEl: HTMLElement;
  cursorEls: Array<HTMLDivElement | null>;
  /** Limits scanning to containers matching this selector (e.g. Sidebar + Mobile Header), or scans rootEl directly. */
  scopeRoots?: HTMLElement[];
  /** Base stagger step between DOM order wave beats (seconds). */
  wavePace?: number;
  /** Optional delay (seconds) after mount before cursors rush in so initial blank canvas settles. */
  startDelay?: number;
  /** Maximum simultaneous cursors to recruit for this root. */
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
  kind: 'box' | 'media' | 'text' | 'pop' | 'line';
  order: number;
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
}

function deterministicHash(str: string, fallbackIdx: number): number {
  let h = fallbackIdx * 31 + 17;
  for (let i = 0; i < str.length; i++) {
    h = (h * 33 + str.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function addCurvedGlide(
  tl: gsap.core.Timeline,
  cursor: CursorState,
  toX: number,
  toY: number,
  startT: number,
  dur: number,
  bulgeSign: number
) {
  const fromX = cursor.x;
  const fromY = cursor.y;
  const dx = toX - fromX;
  const dy = toY - fromY;
  const dist = Math.hypot(dx, dy);

  if (dist < 4 || dur <= 0.03) {
    tl.set(cursor.el, { x: toX, y: toY }, startT);
    cursor.x = toX;
    cursor.y = toY;
    return;
  }

  const nx = -dy / dist;
  const ny = dx / dist;
  const bulge = Math.min(34, Math.max(6, dist * 0.16)) * bulgeSign;
  const cx = (fromX + toX) * 0.5 + nx * bulge;
  const cy = (fromY + toY) * 0.5 + ny * bulge;

  const proxy = { u: 0 };
  tl.to(
    proxy,
    {
      u: 1,
      duration: dur,
      ease: 'power2.inOut',
      onUpdate: () => {
        const u = proxy.u;
        const inv = 1 - u;
        const px = inv * inv * fromX + 2 * inv * u * cx + u * u * toX;
        const py = inv * inv * fromY + 2 * inv * u * cy + u * u * toY;
        gsap.set(cursor.el, { x: px, y: py });
      },
    },
    startT
  );

  cursor.x = toX;
  cursor.y = toY;
}

function moveCursorTo(
  tl: gsap.core.Timeline,
  cursor: CursorState,
  targetX: number,
  targetY: number,
  arriveAt: number,
  seed: number
) {
  const bulgeSign = seed % 2 === 0 ? 1 : -1;
  if (!cursor.hasEntered) {
    const offX = ((seed % 5) - 2) * 7 - 12;
    const offY = ((seed % 3) - 1) * 7 - 10;
    const enterX = targetX + offX;
    const enterY = targetY + offY;
    const enterT = Math.max(0, arriveAt - 0.14);
    tl.set(cursor.el, { x: enterX, y: enterY, opacity: 0, scale: 0.72 }, enterT);
    tl.to(cursor.el, { opacity: 1, scale: 1, duration: 0.1, ease: 'power2.out' }, enterT);
    cursor.x = enterX;
    cursor.y = enterY;
    addCurvedGlide(tl, cursor, targetX, targetY, enterT, Math.max(0.08, arriveAt - enterT), bulgeSign);
    cursor.hasEntered = true;
    return;
  }

  const availGap = Math.max(0.035, arriveAt - cursor.freeAt);
  const glideDur = Math.min(0.18, availGap);
  const glideStart = Math.max(cursor.freeAt, arriveAt - glideDur);
  addCurvedGlide(tl, cursor, targetX, targetY, glideStart, glideDur, bulgeSign);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function copyMirrorTypography(src: HTMLElement, mirror: HTMLElement, width: number, height: number) {
  const cs = window.getComputedStyle(src);
  mirror.style.position = 'absolute';
  mirror.style.pointerEvents = 'none';
  mirror.style.margin = '0';
  mirror.style.padding = '0';
  mirror.style.width = `${Math.ceil(width) + 2}px`;
  mirror.style.maxHeight = `${Math.ceil(height) + 4}px`;
  mirror.style.overflow = 'hidden';
  mirror.style.fontFamily = cs.fontFamily;
  mirror.style.fontSize = cs.fontSize;
  mirror.style.fontWeight = cs.fontWeight;
  mirror.style.fontStyle = cs.fontStyle;
  mirror.style.lineHeight = cs.lineHeight;
  mirror.style.letterSpacing = cs.letterSpacing;
  mirror.style.color = cs.color;
  mirror.style.textTransform = cs.textTransform;
  mirror.style.textAlign = cs.textAlign;
  mirror.style.whiteSpace = cs.whiteSpace === 'nowrap' ? 'nowrap' : 'normal';
  mirror.style.wordBreak = cs.wordBreak;
  mirror.style.overflowWrap = cs.overflowWrap;
}

/**
 * Discovers all `[data-swarm-*]` primitives inside `rootEl` (or `scopeRoots`),
 * coordinates a compact multiplayer cursor swarm using curved bezier trajectories,
 * translucent marquee draws, blurred-to-sharp media materialization, and live edge-tracked typing.
 */
export function runSwarmChoreography(options: SwarmRunOptions): () => void {
  const {
    rootEl,
    overlayEl,
    cursorEls,
    scopeRoots,
    wavePace = 0.065,
    startDelay = 0.04,
    maxCursors = SWARM_CURSOR_PALETTE.length,
    onComplete,
  } = options;

  const containers = scopeRoots && scopeRoots.length > 0 ? scopeRoots : [rootEl];
  const rootRect = rootEl.getBoundingClientRect();

  // Collect all unique targets while excluding nested child swarm sections inside containers
  const seen = new Set<HTMLElement>();
  const rawTargets: Array<{ el: HTMLElement; kind: TaskSpec['kind'] }> = [];

  const kindMap: Array<[string, TaskSpec['kind']]> = [
    ['[data-swarm-box]', 'box'],
    ['[data-swarm-media]', 'media'],
    ['[data-swarm-line]', 'line'],
    ['[data-swarm-pop]', 'pop'],
    ['[data-swarm-text]', 'text'],
  ];

  containers.forEach((container) => {
    kindMap.forEach(([selector, kind]) => {
      container.querySelectorAll<HTMLElement>(selector).forEach((el) => {
        if (seen.has(el)) return;
        const ownerSection = el.closest<HTMLElement>('[data-swarm-phase]');
        if (ownerSection && ownerSection !== rootEl && !scopeRoots?.includes(ownerSection)) {
          return;
        }
        seen.add(el);
        rawTargets.push({ el, kind });
      });
    });
  });

  // Measure visible targets only (skip collapsed/mobile-hidden items cleanly)
  const validTargets: TaskSpec[] = [];
  rawTargets.forEach(({ el, kind }, idx) => {
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) {
      el.style.opacity = '1';
      return;
    }

    const x = r.left - rootRect.left;
    const y = r.top - rootRect.top;
    const textSample = (el.textContent ?? '').slice(0, 18);
    const seed = deterministicHash(`${kind}:${textSample}:${Math.round(x)}:${Math.round(y)}`, idx);

    // Explicitly check for custom staggered group attribute if present
    const waveAttr = el.getAttribute('data-swarm-order');
    const customOrder = waveAttr !== null ? parseFloat(waveAttr) : NaN;
    // Spatial-organic wave order: vertical progression + horizontal offset + role bias
    const roleBias = kind === 'box' ? -0.18 : kind === 'media' ? -0.05 : kind === 'line' ? -0.08 : kind === 'pop' ? 0.04 : 0.08;
    const spatialOrder = (y / 140) * 1.15 + (x / 520) * 0.55 + roleBias;
    const order = Number.isFinite(customOrder) ? customOrder : spatialOrder;

    // Readable organic pacing matching reference video (~28-40ms per char so text visibly streams)
    let dur = 0.34;
    if (kind === 'box') {
      dur = clamp(0.32 + (r.width + r.height) / 1450, 0.34, 0.56);
    } else if (kind === 'media') {
      dur = 0.54;
    } else if (kind === 'text') {
      const charCount = (el.textContent ?? '').replace(/\s+/g, ' ').trim().length;
      dur = clamp(0.24 + charCount * 0.022, 0.28, 1.35);
    } else if (kind === 'line') {
      dur = 0.34;
    } else if (kind === 'pop') {
      dur = 0.18;
    }

    const hintAttr = el.getAttribute('data-swarm-cursor');
    const preferredCursor = hintAttr !== null ? parseInt(hintAttr, 10) : undefined;
    const toneAttr = el.getAttribute('data-swarm-tone') as MarqueeTone | null;
    const tone = toneAttr && MARQUEE_TONES[toneAttr] ? toneAttr : TONE_LIST[seed % TONE_LIST.length];

    validTargets.push({
      el,
      kind,
      order,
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
    });
  });

  if (validTargets.length === 0) {
    onComplete?.();
    return () => {};
  }

  // Sort by wave order and compute staggered start times with subtle organic jitter
  validTargets.sort((a, b) => a.order - b.order);
  const minOrder = validTargets[0].order;

  validTargets.forEach((task) => {
    const jitter = ((task.seed % 11) - 5) * 0.016;
    task.startT = Math.max(startDelay, startDelay + (task.order - minOrder) * (wavePace * 4.4) + jitter);
  });

  // Dynamically size cursor pool based on workload
  const poolSize = Math.min(
    maxCursors,
    cursorEls.filter(Boolean).length,
    Math.max(3, Math.ceil(validTargets.length / 4))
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

  const pickCursor = (task: TaskSpec): CursorState | null => {
    if (cursors.length === 0) return null;
    if (task.preferredCursor !== undefined && cursors[task.preferredCursor]) {
      const pref = cursors[task.preferredCursor];
      if (pref.freeAt <= task.startT + 0.06) return pref;
    }

    let best: CursorState | null = null;
    let bestScore = Infinity;

    for (const c of cursors) {
      const wait = Math.max(0, c.freeAt - task.startT);
      const dist = c.hasEntered ? Math.hypot(task.x - c.x, task.y - c.y) : 120;
      const freshBonus = c.hasEntered ? 0 : -55;
      const score = wait * 900 + dist * 0.45 + freshBonus + ((task.seed + c.index * 7) % 19);
      if (score < bestScore) {
        bestScore = score;
        best = c;
      }
    }
    return best;
  };

  // Temp overlay children tracked for deterministic teardown
  const createdNodes: HTMLElement[] = [];
  const typingRange = document.createRange();

  const ctx = gsap.context(() => {
    // Initialize every valid target cleanly at blank canvas state
    validTargets.forEach((t) => {
      if (t.kind === 'line') {
        gsap.set(t.el, { opacity: 1, scaleX: 0, transformOrigin: 'left center' });
      } else if (t.kind === 'media') {
        gsap.set(t.el, { opacity: 0, scale: 1.025, filter: 'blur(7px)' });
      } else if (t.kind === 'pop') {
        gsap.set(t.el, { opacity: 0, scale: 0.88 });
      } else {
        gsap.set(t.el, { opacity: 0 });
      }
    });

    const tl = gsap.timeline({
      onComplete: () => {
        validTargets.forEach((t) => {
          gsap.set(t.el, { clearProps: 'opacity,filter,transform' });
        });
        createdNodes.forEach((n) => n.remove());
        onComplete?.();
      },
    });

    let maxEndTime = 0.2;

    validTargets.forEach((task) => {
      const cursor = pickCursor(task);
      let actualStart = task.startT;
      if (cursor) {
        actualStart = Math.max(task.startT, cursor.freeAt + 0.045);
      }

      if (task.kind === 'box') {
        const toneStyle = MARQUEE_TONES[task.tone];
        const marquee = document.createElement('div');
        marquee.setAttribute('aria-hidden', 'true');
        const radius = window.getComputedStyle(task.el).borderRadius || '12px';
        marquee.style.position = 'absolute';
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

        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y, actualStart, task.seed);
          const dragEndX = task.x + task.w;
          const dragEndY = task.y + task.h;
          const dragProxy = { u: 0 };
          tl.set(marquee, { opacity: 1, scaleX: 0.04, scaleY: 0.04 }, actualStart);
          tl.to(marquee, { scaleX: 1, scaleY: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: task.dur,
              ease: 'power2.out',
              onUpdate: () => {
                const px = task.x + task.w * dragProxy.u;
                const py = task.y + task.h * dragProxy.u;
                gsap.set(cursor.el, { x: px, y: py });
              },
            },
            actualStart
          );
          cursor.x = dragEndX;
          cursor.y = dragEndY;
          cursor.freeAt = actualStart + task.dur;
          cursor.lastUseEnd = cursor.freeAt;
        } else {
          tl.set(marquee, { opacity: 1, scaleX: 0.04, scaleY: 0.04 }, actualStart);
          tl.to(marquee, { scaleX: 1, scaleY: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
        }

        const popT = actualStart + task.dur * 0.72;
        tl.to(task.el, { opacity: 1, duration: 0.16, ease: 'power1.out' }, popT);
        tl.to(marquee, { opacity: 0, duration: 0.18, ease: 'power1.out' }, popT + 0.04);
        maxEndTime = Math.max(maxEndTime, actualStart + task.dur + 0.22);
      } else if (task.kind === 'media') {
        const ghost = document.createElement('div');
        ghost.setAttribute('aria-hidden', 'true');
        const radius = window.getComputedStyle(task.el).borderRadius || '12px';
        ghost.style.position = 'absolute';
        ghost.style.left = `${task.x}px`;
        ghost.style.top = `${task.y}px`;
        ghost.style.width = `${task.w}px`;
        ghost.style.height = `${task.h}px`;
        ghost.style.borderRadius = radius;
        ghost.style.backgroundColor = 'rgba(229, 231, 235, 0.75)';
        ghost.style.border = '1px solid rgba(59, 130, 246, 0.42)';
        ghost.style.transformOrigin = 'top left';
        ghost.style.pointerEvents = 'none';
        ghost.style.opacity = '0';
        overlayEl.appendChild(ghost);
        createdNodes.push(ghost);

        const drawDur = task.dur * 0.58;
        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y, actualStart, task.seed);
          const dragProxy = { u: 0 };
          tl.set(ghost, { opacity: 1, scaleX: 0.05, scaleY: 0.05 }, actualStart);
          tl.to(ghost, { scaleX: 1, scaleY: 1, duration: drawDur, ease: 'power2.out' }, actualStart);
          tl.to(
            dragProxy,
            {
              u: 1,
              duration: drawDur,
              ease: 'power2.out',
              onUpdate: () => {
                gsap.set(cursor.el, {
                  x: task.x + task.w * dragProxy.u,
                  y: task.y + task.h * dragProxy.u,
                });
              },
            },
            actualStart
          );
          cursor.x = task.x + task.w;
          cursor.y = task.y + task.h;
          cursor.freeAt = actualStart + drawDur + 0.06;
          cursor.lastUseEnd = cursor.freeAt;
        }

        const revealT = actualStart + drawDur * 0.85;
        tl.to(
          task.el,
          { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.28, ease: 'power2.out' },
          revealT
        );
        tl.to(ghost, { opacity: 0, duration: 0.22, ease: 'power1.out' }, revealT + 0.08);
        maxEndTime = Math.max(maxEndTime, revealT + 0.3);
      } else if (task.kind === 'text') {
        const rawFull = (task.el.textContent ?? '').replace(/\s+/g, ' ').trim();
        const textLen = rawFull.length;

        if (textLen === 0) {
          tl.set(task.el, { opacity: 1 }, actualStart);
          return;
        }

        // Preserve first-glyph horizontal indent for wrapped inline spans (e.g. "gives techies..." after Rally*)
        let inlineIndent = 0;
        const origNode = task.el.firstChild;
        if (origNode && origNode.nodeType === Node.TEXT_NODE && task.h > 26) {
          try {
            const firstNonSpace = Math.max(0, (origNode.textContent ?? '').search(/\S/));
            if (firstNonSpace >= 0 && firstNonSpace < (origNode.textContent ?? '').length) {
              typingRange.setStart(origNode, firstNonSpace);
              typingRange.setEnd(origNode, firstNonSpace + 1);
              const firstRect = typingRange.getBoundingClientRect();
              if (firstRect.left - task.rect.left > 4) {
                inlineIndent = firstRect.left - task.rect.left;
              }
            }
          } catch {
            // Fallback without indent
          }
        }

        const mirror = document.createElement('div');
        mirror.setAttribute('aria-hidden', 'true');
        mirror.style.left = `${task.x}px`;
        mirror.style.top = `${task.y}px`;
        mirror.style.opacity = '0';
        copyMirrorTypography(task.el, mirror, task.w, task.h);
        if (inlineIndent > 0) {
          mirror.style.textIndent = `${inlineIndent}px`;
        }
        mirror.textContent = '';
        overlayEl.appendChild(mirror);
        createdNodes.push(mirror);

        const startX = task.x + inlineIndent;
        const startY = task.y + Math.min(14, task.h * 0.42);

        if (cursor) {
          moveCursorTo(tl, cursor, startX, startY, actualStart, task.seed);
        }

        let lastTrackedX = startX;
        let lastTrackedY = startY;
        const typeProxy = { progress: 0 };

        tl.set(mirror, { opacity: 1 }, actualStart);
        tl.to(
          typeProxy,
          {
            progress: 1,
            duration: task.dur,
            ease: 'none',
            onUpdate: () => {
              const count = Math.max(1, Math.round(typeProxy.progress * textLen));
              const slice = rawFull.slice(0, count);
              if (mirror.textContent !== slice) {
                mirror.textContent = slice;
              }

              if (cursor && mirror.firstChild && mirror.firstChild.nodeType === Node.TEXT_NODE) {
                const idx = Math.max(0, count - 1);
                try {
                  typingRange.setStart(mirror.firstChild, idx);
                  typingRange.setEnd(mirror.firstChild, idx + 1);
                  const gr = typingRange.getBoundingClientRect();
                  if (gr.width > 0 || gr.height > 0) {
                    // Align pointer tip directly at the trailing edge & cap height of the live typed character
                    const cx = clamp(gr.right - rootRect.left - 1.5, task.x, task.x + task.w + 4);
                    const cy = clamp(
                      gr.top - rootRect.top + gr.height * 0.42 - 1.5,
                      task.y,
                      task.y + task.h + 2
                    );
                    lastTrackedX = cx;
                    lastTrackedY = cy;
                    gsap.set(cursor.el, { x: cx, y: cy });
                  }
                } catch {
                  // Ignore edge-index measurements if range collapses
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

        if (cursor) {
          cursor.x = task.x + Math.min(task.w * 0.65, textLen * 6);
          cursor.y = startY;
          cursor.freeAt = actualStart + task.dur;
          cursor.lastUseEnd = cursor.freeAt;
        }
        maxEndTime = Math.max(maxEndTime, actualStart + task.dur);
      } else if (task.kind === 'line') {
        if (cursor) {
          moveCursorTo(tl, cursor, task.x, task.y + task.h * 0.5, actualStart, task.seed);
          addCurvedGlide(
            tl,
            cursor,
            task.x + task.w,
            task.y + task.h * 0.5,
            actualStart,
            task.dur,
            task.seed % 2 === 0 ? 1 : -1
          );
          cursor.freeAt = actualStart + task.dur;
          cursor.lastUseEnd = cursor.freeAt;
        }
        tl.to(task.el, { scaleX: 1, duration: task.dur, ease: 'power2.out' }, actualStart);
        maxEndTime = Math.max(maxEndTime, actualStart + task.dur);
      } else {
        // 'pop' — quick micro-click/pop for badges, icons, tags, count chips
        const clickX = task.x + task.w * 0.58;
        const clickY = task.y + task.h * 0.55;
        if (cursor) {
          moveCursorTo(tl, cursor, clickX, clickY, actualStart, task.seed);
          tl.to(cursor.el, { scale: 0.82, duration: 0.04, ease: 'power2.out' }, actualStart);
          tl.to(cursor.el, { scale: 1, duration: 0.06, ease: 'power2.out' }, actualStart + 0.04);
          cursor.freeAt = actualStart + task.dur;
          cursor.lastUseEnd = cursor.freeAt;
        }
        tl.to(task.el, { opacity: 1, scale: 1, duration: task.dur, ease: 'back.out(1.6)' }, actualStart);
        maxEndTime = Math.max(maxEndTime, actualStart + task.dur);
      }
    });

    // Organic exit: each active cursor drifts gently outward along a slight arc and fades out
    cursors.forEach((c) => {
      if (!c.hasEntered) return;
      const exitT = c.lastUseEnd + 0.06;
      const driftX = c.x + ((c.index % 2 === 0 ? 1 : -1) * 18 + 6);
      const driftY = c.y + ((c.index % 3 === 0 ? -1 : 1) * 14);
      addCurvedGlide(tl, c, driftX, driftY, exitT, 0.24, c.index % 2 === 0 ? 1 : -1);
      tl.to(c.el, { opacity: 0, scale: 0.72, duration: 0.2, ease: 'power2.in' }, exitT + 0.04);
      maxEndTime = Math.max(maxEndTime, exitT + 0.26);
    });
  }, rootEl);

  return () => {
    ctx.revert();
    createdNodes.forEach((n) => n.remove());
    validTargets.forEach((t) => {
      t.el.style.opacity = '';
      t.el.style.filter = '';
      t.el.style.transform = '';
    });
  };
}
