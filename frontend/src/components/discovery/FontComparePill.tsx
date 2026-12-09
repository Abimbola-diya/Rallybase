import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GripHorizontal, Maximize2, Minimize2, RotateCcw } from 'lucide-react';
import {
  SearchBorderMode,
  SearchEdgeMode,
  SearchLengthMode,
  ShellVisualMode,
  useShellVisualStore,
} from '../../store/useShellVisualStore';

export type CompareFontId = 'plus_jakarta' | 'geist' | 'instrument_sans';
export type MainFontScaleId = 'small' | 'medium' | 'original';

interface FontOption {
  id: CompareFontId;
  label: string;
  cssFamily: string;
}

const FONT_OPTIONS: FontOption[] = [
  {
    id: 'plus_jakarta',
    label: 'Plus Jakarta Sans',
    cssFamily: '"Plus Jakarta Sans"',
  },
  {
    id: 'geist',
    label: 'Geist',
    cssFamily: '"Geist"',
  },
  {
    id: 'instrument_sans',
    label: 'Instrument Sans',
    cssFamily: '"Instrument Sans"',
  },
];

const SCALE_OPTIONS: Array<{ id: MainFontScaleId; label: string }> = [
  { id: 'small', label: 'Small (Sleek)' },
  { id: 'medium', label: 'Medium' },
  { id: 'original', label: 'Original Size' },
];

interface ShellOption {
  id: ShellVisualMode;
  label: string;
  sidebarSwatch: string;
  mainSwatch: string;
  backingSwatch: string;
  activeClass: string;
}

const SHELL_OPTIONS: ShellOption[] = [
  {
    id: 'dual_white',
    label: 'White Panels (New)',
    sidebarSwatch: '#FFFFFF',
    mainSwatch: '#FFFFFF',
    backingSwatch: '#F5F5F5',
    activeClass: 'bg-white text-[#09090B] font-semibold',
  },
  {
    id: 'classic_grey',
    label: 'Classic Grey (Before)',
    sidebarSwatch: '#EAEAEF',
    mainSwatch: '#F3F3F6',
    backingSwatch: '#D4D4DC',
    activeClass: 'bg-[#EAEAEF] text-[#18181B] font-semibold',
  },
];

const SEARCH_EDGE_OPTIONS: Array<{
  id: SearchEdgeMode;
  label: string;
  previewRadiusClass: string;
}> = [
  { id: 'square', label: 'Square Edge', previewRadiusClass: 'rounded-none' },
  { id: 'rounded', label: 'Round (12px)', previewRadiusClass: 'rounded-[3px]' },
  { id: 'pill', label: 'Full Pill', previewRadiusClass: 'rounded-full' },
];

const SEARCH_LENGTH_OPTIONS: Array<{
  id: SearchLengthMode;
  label: string;
}> = [
  { id: 'compact', label: 'Reduced Length' },
  { id: 'full', label: 'Full Length' },
];

const SEARCH_BORDER_OPTIONS: Array<{
  id: SearchBorderMode;
  label: string;
}> = [
  { id: 'light', label: 'Light (Faint)' },
  { id: 'medium', label: 'Thin Ink (1px)' },
  { id: 'black', label: 'Full Black' },
];

const VIEWPORT_PADDING = 8;

function clampPosition(x: number, y: number, width: number, height: number) {
  const maxX = Math.max(VIEWPORT_PADDING, window.innerWidth - width - VIEWPORT_PADDING);
  const maxY = Math.max(VIEWPORT_PADDING, window.innerHeight - height - VIEWPORT_PADDING);
  return {
    x: Math.min(Math.max(VIEWPORT_PADDING, x), maxX),
    y: Math.min(Math.max(VIEWPORT_PADDING, y), maxY),
  };
}

/**
 * Movable and collapsible floating bar for comparing main-page fonts
 * (Plus Jakarta Sans vs. Geist vs. Instrument Sans) and reduced/original sizing.
 */
export const FontComparePill: React.FC = () => {
  const [fontId, setFontId] = useState<CompareFontId>('plus_jakarta');
  const [scaleId, setScaleId] = useState<MainFontScaleId>('small');
  const shellMode = useShellVisualStore((state) => state.mode);
  const setShellMode = useShellVisualStore((state) => state.setMode);
  const searchEdge = useShellVisualStore((state) => state.searchEdge);
  const setSearchEdge = useShellVisualStore((state) => state.setSearchEdge);
  const searchLength = useShellVisualStore((state) => state.searchLength);
  const setSearchLength = useShellVisualStore((state) => state.setSearchLength);
  const searchBorder = useShellVisualStore((state) => state.searchBorder);
  const setSearchBorder = useShellVisualStore((state) => state.setSearchBorder);
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    startClientX: number;
    startClientY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const applyFont = (nextFontId: CompareFontId) => {
    setFontId(nextFontId);
    const selected = FONT_OPTIONS.find((opt) => opt.id === nextFontId) ?? FONT_OPTIONS[0];
    document.documentElement.style.setProperty('--font-app', selected.cssFamily);
  };

  const applyScale = (nextScaleId: MainFontScaleId) => {
    setScaleId(nextScaleId);
    if (nextScaleId === 'small') {
      document.documentElement.removeAttribute('data-main-scale');
    } else {
      document.documentElement.setAttribute('data-main-scale', nextScaleId);
    }
  };

  useEffect(() => {
    const selected = FONT_OPTIONS.find((opt) => opt.id === fontId) ?? FONT_OPTIONS[0];
    document.documentElement.style.setProperty('--font-app', selected.cssFamily);
    if (scaleId === 'small') {
      document.documentElement.removeAttribute('data-main-scale');
    } else {
      document.documentElement.setAttribute('data-main-scale', scaleId);
    }
    const isClassic = shellMode === 'classic_grey';
    document.documentElement.setAttribute('data-shell-mode', shellMode);
    document.documentElement.style.setProperty('--bg-canvas', isClassic ? '#F3F3F6' : '#F5F5F5');
  }, [fontId, scaleId, shellMode]);

  useEffect(() => {
    return () => {
      document.documentElement.style.removeProperty('--font-app');
      document.documentElement.removeAttribute('data-main-scale');
      document.documentElement.removeAttribute('data-shell-mode');
      document.documentElement.style.removeProperty('--bg-canvas');
    };
  }, []);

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

    const handleMove = (moveEvent: PointerEvent) => {
      const state = dragStateRef.current;
      const panelEl = panelRef.current;
      if (!state || !panelEl) return;
      const dx = moveEvent.clientX - state.startClientX;
      const dy = moveEvent.clientY - state.startClientY;
      if (!state.moved && Math.hypot(dx, dy) < 4) return;
      state.moved = true;
      setIsDragging(true);
      const panelRect = panelEl.getBoundingClientRect();
      setPosition(clampPosition(state.originX + dx, state.originY + dy, panelRect.width, panelRect.height));
    };

    const handleUp = () => {
      dragStateRef.current = null;
      setIsDragging(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
  };

  return (
    <div
      ref={panelRef}
      data-font-switcher
      role="region"
      aria-label="Main page font and size comparison"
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
          : 'max-w-[calc(100vw-24px)] sm:max-w-[460px]'
      } ${isDragging ? 'select-none cursor-grabbing ring-2 ring-[#FFC501]/70' : ''}`}
    >
      <div
        data-font-switcher-handle
        className="flex items-center justify-between gap-3 border-b border-white/15 pb-2 cursor-grab active:cursor-grabbing select-none touch-none"
      >
        <div className="flex items-center gap-1.5 min-w-0 text-white/80">
          <GripHorizontal aria-hidden="true" className="w-3.5 h-3.5 shrink-0 text-[#FFC501]" />
          <span className="text-[10px] font-bold uppercase tracking-wider truncate">
            Font &amp; Size Compare
          </span>
          <span className="text-[10px] text-white/45 hidden sm:inline">· Drag</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {position && (
            <button
              type="button"
              onClick={() => setPosition(null)}
              title="Reset position"
              aria-label="Reset position"
              className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-1.5 py-1 text-[10px] font-medium text-white/80 transition-colors"
            >
              <RotateCcw aria-hidden="true" className="w-3 h-3" />
            </button>
          )}
          <button
            type="button"
            data-font-switcher-toggle
            onClick={() => setIsMinimized((prev) => !prev)}
            aria-expanded={!isMinimized}
            aria-label={isMinimized ? 'Show font controls' : 'Hide font controls'}
            className="inline-flex items-center gap-1 rounded-md bg-white/10 hover:bg-white/20 px-2 py-1 text-[10px] font-semibold text-white transition-colors"
          >
            {isMinimized ? (
              <>
                <Maximize2 aria-hidden="true" className="w-3 h-3" />
                <span>Show</span>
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

      {!isMinimized && (
        <div className="space-y-2.5">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                App &amp; Sidebar Font
              </span>
              <button
                type="button"
                onClick={() => {
                  const idx = FONT_OPTIONS.findIndex((opt) => opt.id === fontId);
                  applyFont(FONT_OPTIONS[(idx + 1) % FONT_OPTIONS.length].id);
                }}
                className="shrink-0 rounded-lg bg-[#FFC501] text-[#09090B] px-2 py-0.5 text-[10.5px] font-bold hover:brightness-95 active:scale-[0.97] transition"
              >
                Next font →
              </button>
            </div>
            <div data-font-picker className="flex items-center gap-1.5 flex-wrap">
              {FONT_OPTIONS.map((opt) => {
                const active = fontId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyFont(opt.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? 'bg-white text-[#09090B] font-semibold'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Main Font Size
            </span>
            <div data-scale-picker className="flex items-center gap-1.5 flex-wrap">
              {SCALE_OPTIONS.map((opt) => {
                const active = scaleId === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => applyScale(opt.id)}
                    aria-pressed={active}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? 'bg-white text-[#09090B] font-semibold'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Sidebar &amp; Canvas
            </span>
            <div data-shell-picker className="flex items-center gap-1.5 flex-wrap">
              {SHELL_OPTIONS.map((opt) => {
                const active = shellMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setShellMode(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? opt.activeClass
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className="inline-flex items-center gap-0.5 rounded-[3px] p-[1.5px] border border-black/15"
                      style={{ backgroundColor: opt.backingSwatch }}
                    >
                      <span
                        className="w-1.5 h-2.5 rounded-[1.5px]"
                        style={{ backgroundColor: opt.sidebarSwatch }}
                      />
                      <span
                        className="w-2.5 h-2.5 rounded-[1.5px]"
                        style={{ backgroundColor: opt.mainSwatch }}
                      />
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Search Edge
            </span>
            <div data-search-edge-picker className="flex items-center gap-1.5 flex-wrap">
              {SEARCH_EDGE_OPTIONS.map((opt) => {
                const active = searchEdge === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSearchEdge(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? 'bg-white text-[#09090B] font-semibold'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-4 h-2.5 border-[1.5px] ${opt.previewRadiusClass} ${
                        active ? 'border-[#09090B] bg-black/5' : 'border-white/80 bg-white/10'
                      }`}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Search Length
            </span>
            <div data-search-length-picker className="flex items-center gap-1.5 flex-wrap">
              {SEARCH_LENGTH_OPTIONS.map((opt) => {
                const active = searchLength === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSearchLength(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? 'bg-white text-[#09090B] font-semibold'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-5 h-2.5 rounded-[2px] flex items-center justify-center px-[2px] ${
                        active ? 'bg-black/10' : 'bg-white/10'
                      }`}
                    >
                      <span
                        className={`h-1 rounded-full ${
                          opt.id === 'compact' ? 'w-2.5' : 'w-full'
                        } ${active ? 'bg-[#09090B]' : 'bg-white/80'}`}
                      />
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="border-t border-white/15 pt-2 flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[10px] font-bold uppercase tracking-wider text-white/60">
              Search Border
            </span>
            <div data-search-border-picker className="flex items-center gap-1.5 flex-wrap">
              {SEARCH_BORDER_OPTIONS.map((opt) => {
                const active = searchBorder === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setSearchBorder(opt.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-colors ${active
                      ? 'bg-white text-[#09090B] font-semibold'
                      : 'bg-white/10 text-white/85 hover:bg-white/20'
                      }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`w-4 h-2.5 rounded-[3px] bg-white ${
                        opt.id === 'light'
                          ? 'border border-[#D4D4D8]'
                          : opt.id === 'medium'
                            ? 'border border-[#3F3F46]'
                            : 'border-[2px] border-[#09090B]'
                      }`}
                    />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
