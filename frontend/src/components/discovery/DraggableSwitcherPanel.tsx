import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GripHorizontal, Maximize2, Minimize2, RotateCcw } from 'lucide-react';

interface DraggableSwitcherPanelProps {
  title: string;
  children: React.ReactNode;
}

interface PanelPosition {
  x: number;
  y: number;
}

const VIEWPORT_PADDING = 8;

function clampPosition(
  x: number,
  y: number,
  width: number,
  height: number
): PanelPosition {
  const maxX = Math.max(VIEWPORT_PADDING, window.innerWidth - width - VIEWPORT_PADDING);
  const maxY = Math.max(VIEWPORT_PADDING, window.innerHeight - height - VIEWPORT_PADDING);
  return {
    x: Math.min(Math.max(VIEWPORT_PADDING, x), maxX),
    y: Math.min(Math.max(VIEWPORT_PADDING, y), maxY),
  };
}

export const DraggableSwitcherPanel: React.FC<DraggableSwitcherPanelProps> = ({
  title,
  children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const [position, setPosition] = useState<PanelPosition | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const clampCurrentPosition = useCallback(() => {
    const el = panelRef.current;
    if (!el) return;
    setPosition((prev) => {
      if (!prev) return prev;
      const rect = el.getBoundingClientRect();
      return clampPosition(prev.x, prev.y, rect.width, rect.height);
    });
  }, []);

  useEffect(() => {
    window.addEventListener('resize', clampCurrentPosition);
    return () => window.removeEventListener('resize', clampCurrentPosition);
  }, [clampCurrentPosition]);

  useEffect(() => {
    if (!position) return;
    const raf = requestAnimationFrame(clampCurrentPosition);
    return () => cancelAnimationFrame(raf);
  }, [isMinimized, position, clampCurrentPosition]);

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest('button, a, input, select, textarea')) return;

    const el = panelRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      startClientX: e.clientX,
      startClientY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };

    const handlePointerMove = (moveEvent: PointerEvent) => {
      const state = dragStateRef.current;
      const panelEl = panelRef.current;
      if (!state || !panelEl) return;

      const dx = moveEvent.clientX - state.startClientX;
      const dy = moveEvent.clientY - state.startClientY;
      if (!state.moved && Math.hypot(dx, dy) < 4) return;

      state.moved = true;
      setIsDragging(true);
      const panelRect = panelEl.getBoundingClientRect();
      setPosition(
        clampPosition(
          state.originX + dx,
          state.originY + dy,
          panelRect.width,
          panelRect.height
        )
      );
    };

    const handlePointerUp = () => {
      dragStateRef.current = null;
      setIsDragging(false);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
  };

  return (
    <div
      ref={panelRef}
      data-card-hero-switcher
      role="region"
      aria-label="Card top photo layout and border picker"
      onPointerDown={startDrag}
      style={
        position
          ? {
              left: `${position.x}px`,
              top: `${position.y}px`,
              right: 'auto',
              bottom: 'auto',
            }
          : undefined
      }
      className={`fixed z-40 rounded-2xl bg-[#09090B]/95 text-white p-3 shadow-xl border border-white/15 backdrop-blur-md space-y-2.5 ${
        position ? '' : 'bottom-16 lg:bottom-5 right-3 sm:right-5'
      } ${
        isMinimized
          ? 'w-auto max-w-[calc(100vw-24px)]'
          : 'max-w-[calc(100vw-24px)] sm:max-w-[580px]'
      } ${isDragging ? 'select-none cursor-grabbing ring-2 ring-[#FFC501]/70' : ''}`}
    >
      <div
        data-switcher-drag-handle
        className="flex items-center justify-between gap-3 border-b border-white/15 pb-2 cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <div className="flex items-center gap-1.5 min-w-0 text-white/75">
          <GripHorizontal aria-hidden="true" className="w-3.5 h-3.5 shrink-0 text-[#FFC501]" />
          <span className="text-[10px] font-bold uppercase tracking-wider truncate">
            {title}
          </span>
          <span className="text-[10px] text-white/45 hidden sm:inline">
            · Drag to move
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {position && (
            <button
              type="button"
              data-switcher-reset-btn
              onClick={() => setPosition(null)}
              title="Reset panel position"
              aria-label="Reset panel position"
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-1.5 py-1 text-[10px] font-medium text-white/80 transition-colors"
            >
              <RotateCcw aria-hidden="true" className="w-3 h-3" />
              <span className="hidden sm:inline">Reset</span>
            </button>
          )}
          <button
            type="button"
            data-switcher-toggle-btn
            onClick={() => setIsMinimized((prev) => !prev)}
            aria-expanded={!isMinimized}
            aria-label={isMinimized ? 'Expand visual controls' : 'Minimize visual controls'}
            className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-[10px] font-semibold text-white transition-colors"
          >
            {isMinimized ? (
              <>
                <Maximize2 aria-hidden="true" className="w-3 h-3" />
                <span>Show controls</span>
              </>
            ) : (
              <>
                <Minimize2 aria-hidden="true" className="w-3 h-3" />
                <span>Hide</span>
              </>
            )}
          </button>
        </div>
      </div>

      {!isMinimized && <div className="space-y-2.5">{children}</div>}
    </div>
  );
};
