import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FolderOpen,
  Lightbulb,
  Lock,
  NotebookPen,
  Presentation,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { Opportunity, WorkspaceRecord } from '../../types';
import { getRelativeDeadline } from '../../utils/dateUtils';
import { CATEGORY_THEMES } from '../../utils/categoryTheme';

export type SpacesFocusVariant =
  | 'editorial-ticket'
  | 'compact-radar'
  | 'node-pipeline'
  | 'split-checklist'
  | 'dark-cockpit'
  | 'kanban-triage'
  | 'timeline-strip'
  | 'poster-bold'
  | 'bento-mosaic'
  | 'newspaper-ledger'
  | 'hud-telemetry'
  | 'notebook-paper'
  | 'progress-bar-hero'
  | 'berry-accent'
  | 'folder-tabs'
  | 'prize-spotlight'
  | 'zen-minimal'
  | 'blueprint-spec'
  | 'gradient-bloom'
  | 'multi-space-stack'
  | 'pink-spine'
  | 'event-backdrop'
  | 'pink-spine-photo'
  | 'bento-photo';

export type BentoPaletteId =
  | 'braun-hardware'
  | 'rally-editorial'
  | 'cobalt-studio'
  | 'blush-studio'
  | 'emerald-mint'
  | 'indigo-plum';

export interface BentoPaletteSpec {
  id: BentoPaletteId;
  label: string;
  swatches: [string, string, string];
  hint: string;
  deadlineBg: string;
  nextBg: string;
  nextHoverBg: string;
  nextLabelColor: string;
  ctaClass: string;
  isLightCta?: boolean;
}

export const BENTO_PALETTE_OPTIONS: ReadonlyArray<BentoPaletteSpec> = [
  {
    id: 'braun-hardware',
    label: 'Braun Studio',
    swatches: ['#FFFFFF', '#FFFFFF', '#FF5C28'],
    hint: 'Pure white dial & Next Action + iconic Braun hardware orange CTA',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#52525B',
    ctaClass: 'bg-[#FF5C28] hover:bg-[#EA4C18] text-white',
  },
  {
    id: 'rally-editorial',
    label: 'Rally Berry',
    swatches: ['#FFFFFF', '#FFFFFF', '#7D0D42'],
    hint: 'Pure white dial & Next Action + signature Rally Berry CTA',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#7D0D42',
    ctaClass: 'bg-[#7D0D42] hover:bg-[#610933] text-white',
  },
  {
    id: 'cobalt-studio',
    label: 'Klein Studio',
    swatches: ['#FFFFFF', '#FFFFFF', '#2563EB'],
    hint: 'Pure white dial & Next Action + electric Klein Blue CTA',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#1D4ED8',
    ctaClass: 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white',
  },
  {
    id: 'blush-studio',
    label: 'Blush Studio',
    swatches: ['#FFFFFF', '#FFFFFF', '#FBA1B9'],
    hint: 'Pure white dial & Next Action + soft Rally blush pink CTA with black ink',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#9D174D',
    ctaClass: 'bg-[#FBA1B9] hover:bg-[#F78CA9] text-[#09090B]',
    isLightCta: true,
  },
  {
    id: 'emerald-mint',
    label: 'Deep Forest',
    swatches: ['#FFFFFF', '#FFFFFF', '#065F46'],
    hint: 'Pure white dial & Next Action + deep forest CTA',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#065F46',
    ctaClass: 'bg-[#065F46] hover:bg-[#064E3B] text-white',
  },
  {
    id: 'indigo-plum',
    label: 'Rally Violet',
    swatches: ['#FFFFFF', '#FFFFFF', '#6B35EC'],
    hint: 'Pure white dial & Next Action + signature Rally Violet CTA',
    deadlineBg: '#FFFFFF',
    nextBg: '#FFFFFF',
    nextHoverBg: '#F4F4F5',
    nextLabelColor: '#5B21B6',
    ctaClass: 'bg-[#6B35EC] hover:bg-[#5B21B6] text-white',
  },
];

export type BentoGeometryId =
  | 'classic-8-4'
  | 'dial-left-4-8'
  | 'wide-hero-9-3'
  | 'roomy-dial-7-5'
  | 'right-rail'
  | 'split-vertical'
  | 'triple-col'
  | 'bottom-flipped'
  | 'floating-tiles'
  | 'sharp-swiss'
  | 'capsule-soft'
  | 'compact-strip'
  | 'tall-showcase';

export interface BentoGeometrySpec {
  id: BentoGeometryId;
  label: string;
  hint: string;
}

export const BENTO_GEOMETRY_OPTIONS: ReadonlyArray<BentoGeometrySpec> = [
  { id: 'classic-8-4', label: '8/4 · Classic', hint: 'Balanced asymmetric grid: 8/4 photo & dial top, 5/7 action & CTA bottom' },
  { id: 'dial-left-4-8', label: '4/8 · Dial Left', hint: 'Mirrored top row placing the watch-dial timer on the left and the event photo on the right' },
  { id: 'wide-hero-9-3', label: '9/3 · Wide Hero', hint: 'Panoramic 9/3 event stage with compact timer column and long 8-col launch bar' },
  { id: 'roomy-dial-7-5', label: '7/5 · Dial Studio', hint: 'Enlarged 5-col watch-dial chamber paired with a 7-col photo and 8-col CTA' },
  { id: 'right-rail', label: '8/4 · Right Rail', hint: 'Full-height 4-col right column stacking the live dial above the launch CTA' },
  { id: 'split-vertical', label: '7/5 · Full Photo', hint: 'Full-height 7-col event canvas on the left beside a 3-tier telemetry & launch stack' },
  { id: 'triple-col', label: '5/4/3 · 3-Column', hint: 'Three-column architectural bento: full photo left, dial + action middle, vertical CTA tower right' },
  { id: 'bottom-flipped', label: '4/8 · Action Wide', hint: 'Expands Next Action across 8 columns with a compact punchy 4-col Resume block' },
  { id: 'floating-tiles', label: 'Gapped · Tiles', hint: 'Detached rounded bento cards separated inside a framed gutter' },
  { id: 'sharp-swiss', label: '0px · Sharp Swiss', hint: 'Razor-sharp 0px outer & inner corners with crisp Dieter Rams grid hairlines' },
  { id: 'capsule-soft', label: 'Soft · Capsule', hint: 'Pill-soft outer shell with rounded modular cards and a full-capsule CTA button' },
  { id: 'compact-strip', label: 'Short · Panoramic', hint: 'Lower-profile ~214px horizontal strip keeping photo, dial & actions super tight' },
  { id: 'tall-showcase', label: 'Tall · Poster', hint: 'Expanded ~375px showcase height with deeper photo stage and larger watch dial' },
];

export type BentoCtaPatternId =
  | 'fine-grid'
  | 'blueprint-cross'
  | 'diagonal-hatch'
  | 'vertical-flutes'
  | 'horizontal-scan'
  | 'dot-matrix'
  | 'crosshair-plus'
  | 'solid';

export interface BentoCtaPatternSpec {
  id: BentoCtaPatternId;
  label: string;
  hint: string;
}

export const BENTO_CTA_PATTERN_OPTIONS: ReadonlyArray<BentoCtaPatternSpec> = [
  { id: 'fine-grid', label: 'Square Grid', hint: 'Crisp 16px architectural graph-paper gridlines over the CTA fill' },
  { id: 'blueprint-cross', label: 'Dual Grid', hint: 'Major + minor engineering drafting grid for technical depth' },
  { id: 'diagonal-hatch', label: 'Diagonal', hint: 'Fine 45-degree technical parallel lines across the launch button' },
  { id: 'vertical-flutes', label: 'Vertical Ribs', hint: 'Architectural vertical pinstripes inspired by Braun hardware grilles' },
  { id: 'horizontal-scan', label: 'Scanlines', hint: 'Subtle horizontal instrument rules spaced every 7px' },
  { id: 'dot-matrix', label: 'Micro Dots', hint: 'Perforated tactile dot-matrix texture inside the CTA block' },
  { id: 'crosshair-plus', label: 'Plus Marks', hint: 'Spaced Swiss + registration crosshairs across the surface' },
  { id: 'solid', label: 'Clean Solid', hint: 'Pure flat color fill with zero overlay texture' },
];

export type BentoPagerStyleId =
  | 'bottom-right-dock'
  | 'bottom-right-pill'
  | 'corner-flush'
  | 'segmented-duo'
  | 'dot-step-bar'
  | 'glass-capsule'
  | 'top-right-sharp'
  | 'minimal-text-step'
  | 'right-edge-vertical'
  | 'bottom-bar-strip';

export interface BentoPagerStyleSpec {
  id: BentoPagerStyleId;
  label: string;
  hint: string;
  placement: 'top-right' | 'bottom-right' | 'corner-flush' | 'right-edge';
}

export const BENTO_PAGER_OPTIONS: ReadonlyArray<BentoPagerStyleSpec> = [
  {
    id: 'bottom-right-dock',
    label: 'Bottom-Right · Sharp',
    hint: 'Compact 28px sharp square arrows docked at bottom-right, leaving the portrait and top header completely clear',
    placement: 'bottom-right',
  },
  {
    id: 'bottom-right-pill',
    label: 'Bottom-Right · Pill',
    hint: 'Clean floating white capsule with slim chevrons tucked at the bottom-right corner',
    placement: 'bottom-right',
  },
  {
    id: 'corner-flush',
    label: 'Corner · Flush Tag',
    hint: 'Attached zero-gap architectural corner tab flush with the bottom-right photo frame',
    placement: 'corner-flush',
  },
  {
    id: 'segmented-duo',
    label: 'Bottom · Segmented',
    hint: 'Joined 3-cell hairline switcher [← | 1/10 | →] aligned along the bottom-right baseline',
    placement: 'bottom-right',
  },
  {
    id: 'dot-step-bar',
    label: 'Bottom · Dots + Step',
    hint: 'Frosted step bar with elongated progress dot and crisp chevrons at bottom-right',
    placement: 'bottom-right',
  },
  {
    id: 'glass-capsule',
    label: 'Top-Right · Glass Pill',
    hint: 'Slim frosted dark glass pill ‹ 1/10 › in the top-right slot with minimal footprint',
    placement: 'top-right',
  },
  {
    id: 'top-right-sharp',
    label: 'Top-Right · Sharp',
    hint: 'Crisp 28px geometric square buttons flanking the tabular counter in the top header',
    placement: 'top-right',
  },
  {
    id: 'minimal-text-step',
    label: 'Top-Right · Bare Type',
    hint: 'Borderless Swiss editorial numerals < 01/10 > with zero circle or box chrome',
    placement: 'top-right',
  },
  {
    id: 'right-edge-vertical',
    label: 'Right Edge · Stack',
    hint: 'Vertical architectural chevron column pinned along the right photo edge',
    placement: 'right-edge',
  },
  {
    id: 'bottom-bar-strip',
    label: 'Bottom · Inline Duo',
    hint: 'Slim inline frosted dark chevrons sharing the bottom prize row for full header width',
    placement: 'bottom-right',
  },
];

export const BentoCtaGridOverlay: React.FC<{
  patternId: BentoCtaPatternId;
  tone: 'light-bg' | 'vivid-bg' | 'black-bg' | 'photo-bg';
  compact?: boolean;
  cellSize?: number;
}> = ({ patternId, tone, compact = false, cellSize }) => {
  const hostRef = React.useRef<HTMLSpanElement | null>(null);
  const [size, setSize] = React.useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const diagUid = React.useId().replace(/:/g, '');

  React.useLayoutEffect(() => {
    const el = hostRef.current;
    if (!el || patternId === 'solid') return;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      const w = Math.round(rect.width);
      const h = Math.round(rect.height);
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };

    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [patternId, compact, cellSize]);

  if (patternId === 'solid') return null;

  const line =
    tone === 'black-bg'
      ? 'rgba(255, 255, 255, 0.08)'
      : tone === 'photo-bg'
        ? 'rgba(255, 255, 255, 0.085)'
        : tone === 'light-bg'
          ? 'rgba(9, 9, 11, 0.075)'
          : 'rgba(9, 9, 11, 0.095)';
  const lineSoft =
    tone === 'black-bg'
      ? 'rgba(255, 255, 255, 0.04)'
      : tone === 'photo-bg'
        ? 'rgba(255, 255, 255, 0.042)'
        : tone === 'light-bg'
          ? 'rgba(9, 9, 11, 0.038)'
          : 'rgba(9, 9, 11, 0.048)';

  const w = size.w;
  const h = size.h;
  const targetCell = cellSize ?? (compact ? 16 : 19);
  const rows = h > 0 ? Math.max(2, Math.round(h / targetCell)) : 3;
  const cellPitch = h > 0 ? h / rows : targetCell;
  const cols = w > 0 ? Math.max(3, Math.round(w / cellPitch)) : 24;

  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  const hairline = Number.isInteger(dpr) ? 1 : 1 / dpr;
  const snapPx = (val: number) => Math.round(val * dpr) / dpr;

  const xPositions = (divisions: number) =>
    w > 0
      ? Array.from({ length: Math.max(0, divisions - 1) }, (_, idx) =>
        snapPx(((idx + 1) * w) / divisions)
      )
      : [];

  const yPositions = (divisions: number) =>
    h > 0
      ? Array.from({ length: Math.max(0, divisions - 1) }, (_, idx) =>
        snapPx(((idx + 1) * h) / divisions)
      )
      : [];

  return (
    <span ref={hostRef} aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      {w > 0 && h > 0 && (
        <svg
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          fill="none"
          shapeRendering="crispEdges"
          className="block w-full h-full"
        >
          {patternId === 'fine-grid' && (
            <>
              {xPositions(cols).map((x, i) => (
                <rect key={`vx-${i}`} x={x} y={0} width={hairline} height={h} fill={line} />
              ))}
              {yPositions(rows).map((y, i) => (
                <rect key={`hy-${i}`} x={0} y={y} width={w} height={hairline} fill={line} />
              ))}
            </>
          )}

          {patternId === 'blueprint-cross' && (
            <>
              {xPositions(cols * 2).map((x, i) => (
                <rect key={`mx-${i}`} x={x} y={0} width={hairline} height={h} fill={lineSoft} />
              ))}
              {yPositions(rows * 2).map((y, i) => (
                <rect key={`my-${i}`} x={0} y={y} width={w} height={hairline} fill={lineSoft} />
              ))}
              {xPositions(cols).map((x, i) => (
                <rect key={`bx-${i}`} x={x} y={0} width={hairline} height={h} fill={line} />
              ))}
              {yPositions(rows).map((y, i) => (
                <rect key={`by-${i}`} x={0} y={y} width={w} height={hairline} fill={line} />
              ))}
            </>
          )}

          {patternId === 'vertical-flutes' &&
            xPositions(Math.max(6, Math.round(w / 10))).map((x, i) => (
              <rect key={`vf-${i}`} x={x} y={0} width={hairline} height={h} fill={line} />
            ))}

          {patternId === 'horizontal-scan' &&
            yPositions(Math.max(4, Math.round(h / 8))).map((y, i) => (
              <rect key={`hs-${i}`} x={0} y={y} width={w} height={hairline} fill={line} />
            ))}

          {patternId === 'diagonal-hatch' && (
            <>
              <defs>
                <pattern id={`diag-${diagUid}`} width="10" height="10" patternUnits="userSpaceOnUse">
                  <path d="M-2 10 L10 -2 M0 12 L12 0" stroke={line} strokeWidth={hairline} />
                </pattern>
              </defs>
              <rect width={w} height={h} fill={`url(#diag-${diagUid})`} />
            </>
          )}

          {patternId === 'dot-matrix' &&
            Array.from({ length: rows }, (_, r) =>
              Array.from({ length: cols }, (__, c) => (
                <rect
                  key={`d-${r}-${c}`}
                  x={snapPx(((c + 0.5) * w) / cols)}
                  y={snapPx(((r + 0.5) * h) / rows)}
                  width={2}
                  height={2}
                  rx={1}
                  fill={
                    tone === 'black-bg' || tone === 'photo-bg'
                      ? 'rgba(255, 255, 255, 0.14)'
                      : tone === 'light-bg'
                        ? 'rgba(9, 9, 11, 0.14)'
                        : 'rgba(9, 9, 11, 0.18)'
                  }
                />
              ))
            )}

          {patternId === 'crosshair-plus' &&
            yPositions(rows).map((y, r) =>
              xPositions(Math.max(3, Math.floor(cols / 2))).map((x, c) => (
                <g key={`p-${r}-${c}`} fill={line}>
                  <rect x={x - 3} y={y} width={7} height={hairline} />
                  <rect x={x} y={y - 3} width={hairline} height={7} />
                </g>
              ))
            )}
        </svg>
      )}
    </span>
  );
};

export interface SpineColorSpec {
  id: SpineColorId;
  label: string;
  bg: string;
  swatch: string;
  hint: string;
  isDark: boolean;
}

export type SpineColorId =
  | 'pure-white'
  | 'newsprint'
  | 'industrial-zinc'
  | 'titanium-silver'
  | 'desert-khaki'
  | 'braun-orange'
  | 'signal-amber'
  | 'acid-volt'
  | 'olive-khaki'
  | 'copper-clay'
  | 'cyan-pulse'
  | 'signal-red'
  | 'klein-blue'
  | 'matte-obsidian';

export const SPINE_COLOR_OPTIONS: ReadonlyArray<SpineColorSpec> = [
  { id: 'pure-white', label: 'Pure White', bg: '#FFFFFF', swatch: '#FFFFFF', hint: 'Stark gallery white — sharp architectural contrast beside dark photo', isDark: false },
  { id: 'newsprint', label: 'Newsprint', bg: '#F4F1EA', swatch: '#F4F1EA', hint: 'Unbleached warm paper neutral — zero pastel tint', isDark: false },
  { id: 'industrial-zinc', label: 'Studio Grey', bg: '#E4E4E7', swatch: '#E4E4E7', hint: 'Neutral concrete zinc engineered to pair with #09090B black', isDark: false },
  { id: 'titanium-silver', label: 'Titanium', bg: '#CBD5E1', swatch: '#CBD5E1', hint: 'Brushed metallic cool silver + sharp black ink', isDark: false },
  { id: 'desert-khaki', label: 'Desert Khaki', bg: '#DFD3C3', swatch: '#DFD3C3', hint: 'Utilitarian warm stone-khaki pairing naturally with dark shadows', isDark: false },
  { id: 'braun-orange', label: 'Braun Orange', bg: '#FF6B35', swatch: '#FF6B35', hint: 'Iconic black & international-orange hardware aesthetic', isDark: false },
  { id: 'signal-amber', label: 'Signal Amber', bg: '#F5B700', swatch: '#F5B700', hint: 'Bold industrial mustard-amber with stark black dial', isDark: false },
  { id: 'acid-volt', label: 'Acid Volt', bg: '#D9F93E', swatch: '#D9F93E', hint: 'High-voltage chartreuse-volt built for stark black contrast', isDark: false },
  { id: 'olive-khaki', label: 'Olive Drab', bg: '#B7C49E', swatch: '#B7C49E', hint: 'Muted tactical olive-sage + crisp black telemetry', isDark: false },
  { id: 'copper-clay', label: 'Copper Clay', bg: '#E58C6A', swatch: '#E58C6A', hint: 'Warm terracotta copper complementing studio skin tones', isDark: false },
  { id: 'cyan-pulse', label: 'Cyan Ice', bg: '#67E8F9', swatch: '#67E8F9', hint: 'Cold electric cyan + black ink', isDark: false },
  { id: 'signal-red', label: 'Swiss Red', bg: '#DC2626', swatch: '#DC2626', hint: 'Classic Swiss-editorial crimson + pure white dial', isDark: true },
  { id: 'klein-blue', label: 'Klein Blue', bg: '#2563EB', swatch: '#2563EB', hint: 'Bold graphic cobalt blue + crisp white dial', isDark: true },
  { id: 'matte-obsidian', label: 'Matte Black', bg: '#16161A', swatch: '#16161A', hint: 'Stealth matte obsidian extension of the dark photo', isDark: true },
];

export type SpineRingStyle =
  | 'single-orb'
  | 'dashed-track'
  | 'tick-dial'
  | 'segmented-arcs'
  | 'open-gauge'
  | 'arrow-head'
  | 'double-bezel'
  | 'berry-tip'
  | 'halo-tip'
  | 'clean-minimal';

export const SPINE_RING_OPTIONS: ReadonlyArray<{
  id: SpineRingStyle;
  label: string;
  hint: string;
}> = [
    { id: 'single-orb', label: 'Single Bead', hint: 'Clean arc with one solid black bead at the moving tip only' },
    { id: 'dashed-track', label: 'Dashed Track', hint: 'Solid elapsed arc paired with a crisp dotted remaining track' },
    { id: 'tick-dial', label: 'Watch Dial', hint: '24 radial chronograph ticks — bold black elapsed, faint remaining' },
    { id: 'segmented-arcs', label: 'Segmented', hint: '12 crisp modular arc blocks around the circle' },
    { id: 'open-gauge', label: '270° Gauge', hint: 'Open-bottom speedometer arc with a single radial pointer tick' },
    { id: 'arrow-head', label: 'Arrow Tip', hint: 'Directional arrowhead tangent at the moving elapsed edge' },
    { id: 'double-bezel', label: 'Double Bezel', hint: 'Fine outer hairline guide ring framing a bold inner progress arc' },
    { id: 'berry-tip', label: 'Berry Tip', hint: 'Matte black arc capped with a solid deep-berry leading dot' },
    { id: 'halo-tip', label: 'Halo Pulse', hint: 'Single solid tip with a soft translucent outer aura ring' },
    { id: 'clean-minimal', label: 'Pure Arc', hint: 'Ultra-clean rounded stroke arc with zero extra dots or adornments' },
  ];

export const SpineRingThumb: React.FC<{
  variant: SpineRingStyle;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : '#F4F4F5';
  const muted = isActive ? 'rgba(24,24,27,0.24)' : 'rgba(244,244,245,0.28)';

  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="w-3.5 h-3.5 shrink-0">
      <circle cx="8" cy="8" r="5.5" stroke={muted} strokeWidth="1.6" strokeDasharray={variant === 'dashed-track' ? '1.5 1.5' : undefined} />
      <path
        d={variant === 'open-gauge' ? 'M 4.1 11.9 A 5.5 5.5 0 1 1 11.9 11.9' : 'M 8 2.5 A 5.5 5.5 0 1 1 3.6 11.3'}
        stroke={stroke}
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray={variant === 'segmented-arcs' || variant === 'tick-dial' ? '1.6 1.4' : undefined}
      />
      {(variant === 'single-orb' || variant === 'halo-tip') && <circle cx="3.6" cy="11.3" r="1.5" fill={stroke} />}
      {variant === 'berry-tip' && <circle cx="3.6" cy="11.3" r="1.6" fill="#7D0D42" />}
      {variant === 'arrow-head' && <path d="M2.6 9.8 L3.6 11.7 L5.3 10.7" stroke={stroke} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
};

export const SPACES_FOCUS_VARIANTS: ReadonlyArray<{
  id: SpacesFocusVariant;
  label: string;
  hint: string;
}> = [
    { id: 'editorial-ticket', label: 'Rally Ticket', hint: 'Two-zone stub with dashed tear line and bold countdown block' },
    { id: 'compact-radar', label: 'Urgency Radar', hint: 'Swiss-grid layout with circular readiness ring & hairline jump strip' },
    { id: 'node-pipeline', label: 'Connected Nodes', hint: 'Live colored workflow nodes linking Brief -> Idea Lab -> Pitch' },
    { id: 'split-checklist', label: 'Action Queue', hint: 'Split view showing the next 3 incomplete requirements inline' },
    { id: 'dark-cockpit', label: 'Dark Command', hint: 'High-contrast obsidian cockpit card with blush readiness bar' },
    { id: 'kanban-triage', label: 'Mini Kanban', hint: '3 micro-columns (To Do, In Build, Ready) inside the focus panel' },
    { id: 'timeline-strip', label: 'Milestone Track', hint: 'Horizontal 4-stage milestone track with live active step' },
    { id: 'poster-bold', label: 'Swiss Poster', hint: 'Oversized countdown typography anchored beside clean title & CTA' },
    { id: 'bento-mosaic', label: 'Bento Mosaic', hint: '4-tile pastel bento grid for cutoff, stakes, next step & jumps' },
    { id: 'newspaper-ledger', label: 'Editorial Ledger', hint: 'High-contrast index card with masthead rule and specs table' },
    { id: 'hud-telemetry', label: 'Mission HUD', hint: 'Technical monospace telemetry blocks with crisp gridlines' },
    { id: 'notebook-paper', label: 'Scratchpad', hint: 'Warm cream note-card with sticky urgency corner & quick checklist' },
    { id: 'progress-bar-hero', label: 'Segmented Meter', hint: 'Individual requirement segment blocks + clean inline jump bar' },
    { id: 'berry-accent', label: 'Berry Ribbon', hint: 'Deep Rally berry vertical ribbon paired with blush inset card' },
    { id: 'folder-tabs', label: 'Tabbed File', hint: 'Top folder tab bar right inside the card for instant room jumps' },
    { id: 'prize-spotlight', label: 'Stakes First', hint: 'Leads with prize pool & stakes alongside the live submission cutoff' },
    { id: 'zen-minimal', label: 'Zen Focus', hint: 'Ultra-quiet whitespace layout with zero visual noise' },
    { id: 'blueprint-spec', label: 'Blueprint Spec', hint: 'Architectural slate/cobalt drafting card with corner crosshair ticks' },
    { id: 'gradient-bloom', label: 'Soft Aura', hint: 'Warm blush-to-lavender radial aura behind crisp frosted pills' },
    { id: 'multi-space-stack', label: 'Urgent Stack', hint: 'Top urgent space + next 2 upcoming cutoffs stacked right below' },
    { id: 'pink-spine', label: 'Pink Spine', hint: 'Full-height blush spine anchored flush left with elapsed-time dial' },
    { id: 'event-backdrop', label: 'Event Photo', hint: 'Full-bleed opportunity photo with dark scrim overlay and crisp white type' },
    { id: 'pink-spine-photo', label: 'Pink + Photo', hint: 'Pink countdown spine paired with full-bleed event photo & headerless white type' },
    { id: 'bento-photo', label: 'Bento + Photo', hint: 'Asymmetric bento mosaic with the hero cell replaced by the live event photo' },
  ];

export type AuraPaletteId =
  | 'blush-lavender'
  | 'peach-amber'
  | 'mint-sky'
  | 'berry-rose'
  | 'cobalt-cyan'
  | 'matcha-cream'
  | 'sunset-coral'
  | 'champagne-sand'
  | 'lilac-periwinkle'
  | 'citrus-lime'
  | 'terracotta-clay'
  | 'arctic-slate'
  | 'obsidian-ember'
  | 'midnight-aurora'
  | 'plum-nocturne'
  | 'forest-moss';

export interface AuraPaletteSpec {
  id: AuraPaletteId;
  label: string;
  swatch: string;
  hint: string;
  background: string;
  isDark?: boolean;
  accentColor: string;
  ctaBgClass: string;
}

export const AURA_PALETTE_OPTIONS: ReadonlyArray<AuraPaletteSpec> = [
  {
    id: 'blush-lavender',
    label: 'Blush & Lavender',
    swatch: 'linear-gradient(135deg, #FBA1B9, #C4B5FD)',
    hint: 'Signature soft rose & lavender mist over dot canvas',
    background:
      'radial-gradient(circle at 12% 18%, rgba(251,161,185,0.38), transparent 55%), radial-gradient(circle at 88% 82%, rgba(196,181,253,0.40), transparent 55%)',
    accentColor: '#7D0D42',
    ctaBgClass: 'bg-[#18181B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'peach-amber',
    label: 'Solar Peach',
    swatch: 'linear-gradient(135deg, #FDBA74, #FDE68A)',
    hint: 'Warm apricot & buttercream daylight glow',
    background:
      'radial-gradient(circle at 14% 20%, rgba(251,146,60,0.32), transparent 56%), radial-gradient(circle at 88% 80%, rgba(253,224,71,0.34), transparent 56%)',
    accentColor: '#C2410C',
    ctaBgClass: 'bg-[#18181B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'mint-sky',
    label: 'Mint & Glacier',
    swatch: 'linear-gradient(135deg, #6EE7B7, #93C5FD)',
    hint: 'Fresh seafoam mint paired with cool glacier blue',
    background:
      'radial-gradient(circle at 15% 22%, rgba(52,211,153,0.28), transparent 55%), radial-gradient(circle at 86% 80%, rgba(96,165,250,0.32), transparent 55%)',
    accentColor: '#047857',
    ctaBgClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'berry-rose',
    label: 'Berry Velvet',
    swatch: 'linear-gradient(135deg, #7D0D42, #FB7185)',
    hint: 'Rich Rally berry & rosewash with matching berry CTA',
    background:
      'radial-gradient(circle at 12% 18%, rgba(125,13,66,0.22), transparent 56%), radial-gradient(circle at 88% 82%, rgba(251,113,133,0.30), transparent 56%)',
    accentColor: '#7D0D42',
    ctaBgClass: 'bg-[#7D0D42] hover:bg-[#610933] text-white',
  },
  {
    id: 'cobalt-cyan',
    label: 'Electric Ice',
    swatch: 'linear-gradient(135deg, #2563EB, #22D3EE)',
    hint: 'Crisp cobalt & cyan aura with electric blue primary CTA',
    background:
      'radial-gradient(circle at 14% 20%, rgba(59,130,246,0.26), transparent 55%), radial-gradient(circle at 86% 82%, rgba(34,211,238,0.26), transparent 55%)',
    accentColor: '#1D4ED8',
    ctaBgClass: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
  },
  {
    id: 'matcha-cream',
    label: 'Matcha Cream',
    swatch: 'linear-gradient(135deg, #86EFAC, #FEF3C7)',
    hint: 'Botanical sage green & warm oat cream wash',
    background:
      'radial-gradient(circle at 14% 20%, rgba(74,222,128,0.28), transparent 56%), radial-gradient(circle at 86% 82%, rgba(253,230,138,0.44), transparent 58%)',
    accentColor: '#065F46',
    ctaBgClass: 'bg-[#065F46] hover:bg-[#064E3B] text-white',
  },
  {
    id: 'sunset-coral',
    label: 'Sunset Coral',
    swatch: 'linear-gradient(135deg, #FB923C, #F472B6)',
    hint: 'Vibrant coral-to-flamingo gradient mist',
    background:
      'radial-gradient(circle at 12% 20%, rgba(249,115,22,0.28), transparent 55%), radial-gradient(circle at 88% 78%, rgba(244,114,182,0.32), transparent 55%)',
    accentColor: '#BE185D',
    ctaBgClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'champagne-sand',
    label: 'Warm Champagne',
    swatch: 'linear-gradient(135deg, #E7D3B5, #FAF5EE)',
    hint: 'Quiet editorial sand & champagne warmth',
    background:
      'radial-gradient(circle at 16% 22%, rgba(214,184,142,0.42), transparent 58%), radial-gradient(circle at 86% 82%, rgba(245,222,179,0.38), transparent 58%)',
    accentColor: '#78350F',
    ctaBgClass: 'bg-[#18181B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'lilac-periwinkle',
    label: 'Periwinkle Haze',
    swatch: 'linear-gradient(135deg, #818CF8, #E879F9)',
    hint: 'Rally violet-indigo & orchid haze',
    background:
      'radial-gradient(circle at 14% 18%, rgba(129,140,248,0.32), transparent 56%), radial-gradient(circle at 88% 82%, rgba(232,121,249,0.24), transparent 56%)',
    accentColor: '#5B21B6',
    ctaBgClass: 'bg-[#4C1D95] hover:bg-[#3B0764] text-white',
  },
  {
    id: 'citrus-lime',
    label: 'Acid Citrus',
    swatch: 'linear-gradient(135deg, #BEF264, #FDE047)',
    hint: 'High-energy lime & lemon zest wash with stark black ink',
    background:
      'radial-gradient(circle at 14% 20%, rgba(163,230,53,0.36), transparent 55%), radial-gradient(circle at 88% 82%, rgba(250,204,21,0.30), transparent 55%)',
    accentColor: '#3F6212',
    ctaBgClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
  },
  {
    id: 'terracotta-clay',
    label: 'Terracotta Clay',
    swatch: 'linear-gradient(135deg, #EA580C, #FDBA74)',
    hint: 'Earthy baked clay & warm ochre',
    background:
      'radial-gradient(circle at 15% 20%, rgba(234,88,12,0.22), transparent 56%), radial-gradient(circle at 86% 80%, rgba(251,146,60,0.26), transparent 56%)',
    accentColor: '#9A3412',
    ctaBgClass: 'bg-[#9A3412] hover:bg-[#7C2D12] text-white',
  },
  {
    id: 'arctic-slate',
    label: 'Arctic Frost',
    swatch: 'linear-gradient(135deg, #CBD5E1, #BAE6FD)',
    hint: 'Minimalist cool slate & silver-blue mist',
    background:
      'radial-gradient(circle at 16% 20%, rgba(148,163,184,0.28), transparent 56%), radial-gradient(circle at 86% 80%, rgba(125,211,252,0.32), transparent 56%)',
    accentColor: '#0F172A',
    ctaBgClass: 'bg-[#0F172A] hover:bg-[#1E293B] text-white',
  },
  {
    id: 'obsidian-ember',
    label: 'Obsidian Ember',
    swatch: 'linear-gradient(135deg, #111113, #F58853)',
    hint: 'Deep matte obsidian lit by coral ember & berry glow',
    background:
      'radial-gradient(circle at 14% 20%, rgba(245,136,83,0.30), transparent 52%), radial-gradient(circle at 88% 82%, rgba(125,13,66,0.42), transparent 55%), #111113',
    isDark: true,
    accentColor: '#FBA1B9',
    ctaBgClass: 'bg-white hover:bg-[#F4F4F5] text-[#09090B]',
  },
  {
    id: 'midnight-aurora',
    label: 'Midnight Aurora',
    swatch: 'linear-gradient(135deg, #0B1020, #2DD4BF)',
    hint: 'Nocturnal indigo-black with northern teal & indigo aura',
    background:
      'radial-gradient(circle at 14% 20%, rgba(45,212,191,0.26), transparent 52%), radial-gradient(circle at 88% 82%, rgba(129,140,248,0.32), transparent 55%), #0B1020',
    isDark: true,
    accentColor: '#5EEAD4',
    ctaBgClass: 'bg-white hover:bg-[#F4F4F5] text-[#09090B]',
  },
  {
    id: 'plum-nocturne',
    label: 'Plum Nocturne',
    swatch: 'linear-gradient(135deg, #1A0B16, #C084FC)',
    hint: 'Velvet plum night surface with blush & violet glow',
    background:
      'radial-gradient(circle at 14% 20%, rgba(251,161,185,0.28), transparent 52%), radial-gradient(circle at 88% 82%, rgba(192,132,252,0.28), transparent 55%), #1A0B16',
    isDark: true,
    accentColor: '#FBA1B9',
    ctaBgClass: 'bg-[#FBA1B9] hover:bg-[#F98CA9] text-[#09090B]',
  },
  {
    id: 'forest-moss',
    label: 'Deep Moss',
    swatch: 'linear-gradient(135deg, #0A1914, #34D399)',
    hint: 'Dark emerald pine with glowing mint & lime highlights',
    background:
      'radial-gradient(circle at 14% 20%, rgba(52,211,153,0.24), transparent 52%), radial-gradient(circle at 88% 82%, rgba(163,230,53,0.20), transparent 55%), #0A1914',
    isDark: true,
    accentColor: '#6EE7B7',
    ctaBgClass: 'bg-white hover:bg-[#F4F4F5] text-[#09090B]',
  },
];

export const FocusVariantThumb: React.FC<{
  variant: SpacesFocusVariant;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const s = isActive ? '#18181B' : '#F4F4F5';
  const m = isActive ? 'rgba(24,24,27,0.28)' : 'rgba(244,244,245,0.34)';

  return (
    <svg viewBox="0 0 24 14" fill="none" aria-hidden="true" className="w-4 h-3 shrink-0">
      {variant === 'editorial-ticket' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <line x1="15.5" y1="1.8" x2="15.5" y2="12.2" stroke={m} strokeWidth="0.9" strokeDasharray="1.4 1.4" />
          <rect x="17" y="3.5" width="4" height="3.2" rx="0.6" fill="#FBA1B9" />
          <rect x="17" y="8" width="4" height="2.4" rx="0.6" fill={s} />
          <line x1="3" y1="5" x2="13" y2="5" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {variant === 'compact-radar' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <circle cx="19" cy="5" r="2" stroke={s} strokeWidth="1" />
          <line x1="3" y1="4.8" x2="12" y2="4.8" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="2.5" y1="9.5" x2="21.5" y2="9.5" stroke={m} strokeWidth="0.85" />
        </>
      )}
      {variant === 'node-pipeline' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="2.8" y="5" width="4.4" height="4.4" rx="0.9" fill="#9EC6E7" stroke={s} strokeWidth="0.7" />
          <rect x="9.8" y="5" width="4.4" height="4.4" rx="0.9" fill="#FAECC4" stroke={s} strokeWidth="0.7" />
          <rect x="16.8" y="5" width="4.4" height="4.4" rx="0.9" fill="#92D0A9" stroke={s} strokeWidth="0.7" />
          <line x1="7.2" y1="7.2" x2="9.8" y2="7.2" stroke={s} strokeWidth="0.9" />
          <line x1="14.2" y1="7.2" x2="16.8" y2="7.2" stroke={s} strokeWidth="0.9" />
        </>
      )}
      {variant === 'split-checklist' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <line x1="11.5" y1="1.5" x2="11.5" y2="12.5" stroke={m} strokeWidth="0.9" />
          <line x1="3" y1="4.5" x2="9" y2="4.5" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="13.5" y1="4.2" x2="20.5" y2="4.2" stroke={s} strokeWidth="1" strokeLinecap="round" />
          <line x1="13.5" y1="7" x2="20.5" y2="7" stroke={m} strokeWidth="1" strokeLinecap="round" />
          <line x1="13.5" y1="9.8" x2="18.5" y2="9.8" stroke={m} strokeWidth="1" strokeLinecap="round" />
        </>
      )}
      {variant === 'dark-cockpit' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" fill="#09090B" stroke={s} strokeWidth="1" />
          <rect x="3" y="3.2" width="5.5" height="1.6" rx="0.8" fill="#FBA1B9" />
          <line x1="3" y1="7.2" x2="13.5" y2="7.2" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="16" y="5.6" width="5" height="3" rx="0.8" fill="#FFFFFF" />
        </>
      )}
      {variant === 'kanban-triage' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="3" y="3.2" width="5" height="7.6" rx="0.8" fill={m} />
          <rect x="9.5" y="3.2" width="5" height="7.6" rx="0.8" fill={m} />
          <rect x="16" y="3.2" width="5" height="7.6" rx="0.8" fill={m} />
        </>
      )}
      {variant === 'timeline-strip' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <line x1="4" y1="8.5" x2="20" y2="8.5" stroke={m} strokeWidth="1.1" />
          <circle cx="5" cy="8.5" r="1.4" fill={s} />
          <circle cx="10" cy="8.5" r="1.4" fill={s} />
          <circle cx="15" cy="8.5" r="1.4" fill={m} />
          <circle cx="20" cy="8.5" r="1.4" fill={m} />
        </>
      )}
      {variant === 'poster-bold' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="3" y="3" width="6.5" height="8" rx="1" fill="#FBA1B9" fillOpacity="0.85" />
          <line x1="11.5" y1="4.5" x2="20.5" y2="4.5" stroke={s} strokeWidth="1.3" strokeLinecap="round" />
          <rect x="11.5" y="8" width="6" height="2.6" rx="0.7" fill={s} />
        </>
      )}
      {variant === 'bento-mosaic' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="2.8" y="2.6" width="8.5" height="4" rx="0.8" fill="#FAECC4" />
          <rect x="12.5" y="2.6" width="8.7" height="4" rx="0.8" fill="#9EC6E7" />
          <rect x="2.8" y="7.6" width="12" height="3.8" rx="0.8" fill="#92D0A9" />
          <rect x="16" y="7.6" width="5.2" height="3.8" rx="0.8" fill={s} />
        </>
      )}
      {variant === 'newspaper-ledger' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <line x1="3" y1="3.6" x2="21" y2="3.6" stroke={s} strokeWidth="1.2" />
          <line x1="3" y1="6.4" x2="14" y2="6.4" stroke={s} strokeWidth="1" />
          <line x1="3" y1="9" x2="21" y2="9" stroke={m} strokeWidth="0.9" />
          <line x1="3" y1="11" x2="16" y2="11" stroke={m} strokeWidth="0.9" />
        </>
      )}
      {variant === 'hud-telemetry' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="2.8" y="3" width="5.5" height="3.5" rx="0.5" stroke={s} strokeWidth="0.8" />
          <rect x="9.3" y="3" width="5.5" height="3.5" rx="0.5" stroke={s} strokeWidth="0.8" />
          <rect x="15.8" y="3" width="5.4" height="3.5" rx="0.5" stroke={s} strokeWidth="0.8" />
          <line x1="2.8" y1="9.5" x2="16" y2="9.5" stroke={s} strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
      {variant === 'notebook-paper' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" fill="#FFFDF5" stroke={s} strokeWidth="1" />
          <line x1="4.5" y1="1.5" x2="4.5" y2="12.5" stroke="#FBA1B9" strokeWidth="0.8" />
          <line x1="6.5" y1="4.5" x2="18" y2="4.5" stroke="#18181B" strokeWidth="0.9" strokeLinecap="round" />
          <line x1="6.5" y1="7.5" x2="20" y2="7.5" stroke="#A1A1AA" strokeWidth="0.8" strokeLinecap="round" />
          <line x1="6.5" y1="10.2" x2="15" y2="10.2" stroke="#A1A1AA" strokeWidth="0.8" strokeLinecap="round" />
        </>
      )}
      {variant === 'progress-bar-hero' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <line x1="3" y1="4.2" x2="16" y2="4.2" stroke={s} strokeWidth="1.3" strokeLinecap="round" />
          <rect x="3" y="7.5" width="3.8" height="2" rx="0.4" fill={s} />
          <rect x="7.6" y="7.5" width="3.8" height="2" rx="0.4" fill={s} />
          <rect x="12.2" y="7.5" width="3.8" height="2" rx="0.4" fill={m} />
          <rect x="16.8" y="7.5" width="3.8" height="2" rx="0.4" fill={m} />
        </>
      )}
      {variant === 'berry-accent' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="1" y="1" width="3.5" height="12" rx="1" fill="#7D0D42" />
          <line x1="6.5" y1="5" x2="17" y2="5" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="6.5" y="8" width="9" height="2.6" rx="0.8" fill="#FCE7F3" />
        </>
      )}
      {variant === 'folder-tabs' && (
        <>
          <rect x="2.5" y="1.4" width="4.5" height="2.2" rx="0.6" fill={s} />
          <rect x="8" y="1.4" width="4.5" height="2.2" rx="0.6" fill={m} />
          <rect x="13.5" y="1.4" width="4.5" height="2.2" rx="0.6" fill={m} />
          <rect x="1" y="3.5" width="22" height="9.5" rx="1.5" stroke={s} strokeWidth="1" />
          <line x1="3.5" y1="7.2" x2="15" y2="7.2" stroke={s} strokeWidth="1.1" strokeLinecap="round" />
        </>
      )}
      {variant === 'prize-spotlight' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="3" y="3" width="8" height="3.2" rx="0.8" fill="#92D0A9" />
          <line x1="3" y1="9" x2="15" y2="9" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="16.5" y="7.5" width="4.5" height="3" rx="0.7" fill={s} />
        </>
      )}
      {variant === 'zen-minimal' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={m} strokeWidth="1" />
          <line x1="4" y1="5.2" x2="16" y2="5.2" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <line x1="4" y1="8.2" x2="11" y2="8.2" stroke={m} strokeWidth="1" strokeLinecap="round" />
          <rect x="16" y="7.5" width="4.5" height="2.4" rx="1" fill={s} />
        </>
      )}
      {variant === 'blueprint-spec' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" fill="#EFF6FF" stroke="#1D4ED8" strokeWidth="1" />
          <line x1="3" y1="4.5" x2="14" y2="4.5" stroke="#1E3A8A" strokeWidth="1.1" strokeLinecap="round" />
          <line x1="3" y1="8" x2="19" y2="8" stroke="#60A5FA" strokeWidth="0.9" strokeDasharray="2 1.2" />
          <rect x="15.5" y="9" width="5" height="2.2" rx="0.5" fill="#1E3A8A" />
        </>
      )}
      {variant === 'gradient-bloom' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <circle cx="7" cy="6.5" r="4" fill="#FBA1B9" fillOpacity="0.45" />
          <circle cx="15" cy="7.5" r="4" fill="#C4B5FD" fillOpacity="0.45" />
          <line x1="3.5" y1="5.5" x2="14" y2="5.5" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
        </>
      )}
      {variant === 'multi-space-stack' && (
        <>
          <rect x="1" y="1" width="22" height="6.2" rx="1.4" stroke={s} strokeWidth="1" />
          <rect x="2" y="8.2" width="20" height="2.2" rx="0.7" fill={m} />
          <rect x="2" y="11" width="20" height="2" rx="0.7" fill={m} />
        </>
      )}
      {variant === 'pink-spine' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <path d="M2.6 1.2 H6 V12.8 H2.6 C1.7 12.8 1.2 12.3 1.2 11.4 V2.6 C1.2 1.7 1.7 1.2 2.6 1.2 Z" fill="#FBA1B9" />
          <line x1="8.5" y1="5" x2="19.5" y2="5" stroke={s} strokeWidth="1.2" strokeLinecap="round" />
          <rect x="8.5" y="8.2" width="6.5" height="2.4" fill={s} />
        </>
      )}
      {variant === 'event-backdrop' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" fill="#27272A" stroke={s} strokeWidth="1" />
          <path d="M2 11.5 L7.5 6.5 L11.5 9.8 L15.5 5.5 L21.5 11.5 Z" fill="#52525B" />
          <circle cx="17.5" cy="4.2" r="1.3" fill="#FBA1B9" />
          <line x1="3.2" y1="6.8" x2="13.5" y2="6.8" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="3.2" y="9" width="5.5" height="2.2" fill="#FFFFFF" />
        </>
      )}
      {variant === 'pink-spine-photo' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" fill="#27272A" stroke={s} strokeWidth="1" />
          <path d="M2.6 1.2 H6.4 V12.8 H2.6 C1.7 12.8 1.2 12.3 1.2 11.4 V2.6 C1.2 1.7 1.7 1.2 2.6 1.2 Z" fill="#FBA1B9" />
          <path d="M7.5 11.5 L12 7 L15.5 9.8 L18.5 6 L21.5 11.5 Z" fill="#52525B" />
          <line x1="8.2" y1="4.8" x2="17" y2="4.8" stroke="#FFFFFF" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="8.2" y="8.8" width="5" height="2.2" fill="#FFFFFF" />
        </>
      )}
      {variant === 'bento-photo' && (
        <>
          <rect x="1" y="1" width="22" height="12" rx="1.8" stroke={s} strokeWidth="1" />
          <rect x="1.5" y="1.4" width="13.5" height="6.8" fill="#27272A" />
          <path d="M2.5 7.8 L6.2 4.6 L9 6.8 L11.5 4 L14.5 7.8 Z" fill="#52525B" />
          <rect x="15.5" y="1.4" width="7" height="6.8" fill="#9EC6E7" />
          <rect x="1.5" y="8.6" width="8.8" height="4" fill="#92D0A9" />
          <rect x="10.8" y="8.6" width="11.7" height="4" fill="#FDE68A" />
        </>
      )}
    </svg>
  );
};

export interface SpaceFocusEntry {
  workspace: WorkspaceRecord;
  opportunity: Opportunity;
  scope: 'solo' | 'team';
}

interface SpacesFocusCardProps {
  variant: SpacesFocusVariant;
  auraPalette?: AuraPaletteId;
  ringStyle?: SpineRingStyle;
  spineColor?: SpineColorId;
  bentoPalette?: BentoPaletteId;
  bentoGeometry?: BentoGeometryId;
  bentoCtaPattern?: BentoCtaPatternId;
  showBentoPhotoGrid?: boolean;
  bentoPagerStyle?: BentoPagerStyleId;
  entry: SpaceFocusEntry;
  allEntries: SpaceFocusEntry[];
  selectedIdx: number;
  totalCount: number;
  onCycleSpace: (delta: number) => void;
  onSelectSpace: (workspaceId: string) => void;
}

export const SpacesFocusCard: React.FC<SpacesFocusCardProps> = ({
  variant,
  auraPalette = 'blush-lavender',
  ringStyle = 'single-orb',
  spineColor = 'pure-white',
  bentoPalette = 'braun-hardware',
  bentoGeometry = 'classic-8-4',
  bentoCtaPattern = 'fine-grid',
  showBentoPhotoGrid = true,
  bentoPagerStyle = 'bottom-right-dock',
  entry,
  allEntries,
  selectedIdx,
  totalCount,
  onCycleSpace,
  onSelectSpace,
}) => {
  const navigate = useNavigate();
  const [folderTab, setFolderTab] = React.useState<'overview' | 'brief' | 'ideas' | 'pitch'>('overview');
  const [lastPagerDir, setLastPagerDir] = React.useState<'prev' | 'next'>('next');
  const [nowMs] = React.useState<number>(() => Date.now());
  const [failedBannerUrl, setFailedBannerUrl] = React.useState<string | null>(null);

  const { workspace, opportunity, scope } = entry;
  const deadline = getRelativeDeadline(opportunity.applicationDeadline);
  const totalReqs = opportunity.requirements.length;
  const completedReqs = opportunity.requirements.filter(
    (r) => workspace.items[r.id]?.completed
  ).length;
  const incompleteReqs = opportunity.requirements.filter(
    (r) => !workspace.items[r.id]?.completed
  );
  const nextIncompleteReq = incompleteReqs[0];
  const progressPct = totalReqs > 0 ? Math.round((completedReqs / totalReqs) * 100) : 0;
  const categoryMeta = CATEGORY_THEMES[opportunity.type] ?? CATEGORY_THEMES.hackathon;
  const openTasks = (workspace.tasks ?? []).filter((t) => !t.completed);
  const openTasksCount = openTasks.length;

  const cutoffShortDate = Number.isFinite(new Date(opportunity.applicationDeadline).getTime())
    ? new Date(opportunity.applicationDeadline).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    })
    : '';
  const nextActionEyebrow = nextIncompleteReq
    ? `Next · Step ${completedReqs + 1} of ${totalReqs}`
    : openTasksCount > 0
      ? `Open Task · ${openTasksCount} left`
      : 'Submission Ready';
  const nextActionLabel = nextIncompleteReq
    ? nextIncompleteReq.title
    : openTasks[0]?.title ?? 'Review deliverables & submit';

  const urgencyBadgeClass =
    deadline.urgency === 'critical'
      ? 'bg-[#FFF1EC] text-[#B91C1C] border border-[#F58853]/50'
      : deadline.urgency === 'warning'
        ? 'bg-[#FEF9E7] text-[#92400E] border border-[#FEC827]/60'
        : deadline.urgency === 'past'
          ? 'bg-[#F4F4F6] text-[#52525B] border border-[#E4E4E7]'
          : 'bg-[#ECFDF5] text-[#065F46] border border-[#92D0A9]/60';

  const shortCountdown = deadline.label
    .replace('Closes in ', '')
    .replace('Submissions Closed', 'Closed');

  const handlePagerClick = (dir: 'prev' | 'next') => {
    setLastPagerDir(dir);
    onCycleSpace(dir === 'prev' ? -1 : 1);
  };

  const renderPager = (dark = false) =>
    totalCount > 1 ? (
      <div className="inline-flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => handlePagerClick('prev')}
          aria-label="Previous urgent space"
          className={`group/prev relative w-9 h-9 rounded-full inline-flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${lastPagerDir === 'prev'
            ? dark
              ? 'ring-1 ring-white/25'
              : 'shadow-[0_3px_10px_rgba(9,9,11,0.2)]'
            : dark
              ? 'bg-white border border-white/25 shadow-[0_3px_10px_rgba(0,0,0,0.3)] hover:bg-[#F4F4F5]'
              : 'bg-white border border-[#18181B]/20 hover:border-[#09090B] shadow-[0_2px_8px_rgba(9,9,11,0.08)]'
            }`}
        >
          {lastPagerDir === 'prev' && (
            <motion.span
              layoutId="spaces-pager-active-orb"
              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
              className="absolute inset-0 rounded-full bg-[#09090B]"
              aria-hidden="true"
            />
          )}
          <ArrowLeft
            className={`relative z-10 w-4 h-4 stroke-[2.25] transition-all duration-150 group-hover/prev:-translate-x-0.5 ${lastPagerDir === 'prev' ? 'text-white' : 'text-[#09090B]'
              }`}
            aria-hidden="true"
          />
        </button>

        <span
          className={`px-0.5 text-[12px] font-mono font-bold tabular-nums select-none ${dark ? 'text-white/85' : 'text-[#18181B]'
            }`}
        >
          {selectedIdx + 1}/{totalCount}
        </span>

        <button
          type="button"
          onClick={() => handlePagerClick('next')}
          aria-label="Next urgent space"
          className={`group/next relative w-9 h-9 rounded-full inline-flex items-center justify-center transition-transform active:scale-95 cursor-pointer ${lastPagerDir === 'next'
            ? dark
              ? 'ring-1 ring-white/25'
              : 'shadow-[0_3px_10px_rgba(9,9,11,0.2)]'
            : dark
              ? 'bg-white border border-white/25 shadow-[0_3px_10px_rgba(0,0,0,0.3)] hover:bg-[#F4F4F5]'
              : 'bg-white border border-[#18181B]/20 hover:border-[#09090B] shadow-[0_2px_8px_rgba(9,9,11,0.08)]'
            }`}
        >
          {lastPagerDir === 'next' && (
            <motion.span
              layoutId="spaces-pager-active-orb"
              transition={{ type: 'spring', stiffness: 480, damping: 32 }}
              className="absolute inset-0 rounded-full bg-[#09090B]"
              aria-hidden="true"
            />
          )}
          <ArrowRight
            className={`relative z-10 w-4 h-4 stroke-[2.25] transition-all duration-150 group-hover/next:translate-x-0.5 ${lastPagerDir === 'next' ? 'text-white' : 'text-[#09090B]'
              }`}
            aria-hidden="true"
          />
        </button>
      </div>
    ) : null;

  const endMs = new Date(opportunity.applicationDeadline).getTime();
  const fallbackWindowMs = 30 * 24 * 60 * 60 * 1000;
  const rawStartMs = opportunity.registrationOpens
    ? new Date(opportunity.registrationOpens).getTime()
    : endMs - fallbackWindowMs;
  const startMs =
    Number.isFinite(rawStartMs) && rawStartMs < endMs ? rawStartMs : endMs - fallbackWindowMs;
  const totalWindowMs = Math.max(1, endMs - startMs);
  const rawElapsedPct =
    nowMs >= endMs
      ? 100
      : nowMs <= startMs
        ? 4
        : Math.round(((nowMs - startMs) / totalWindowMs) * 100);
  const elapsedPct = Math.min(100, Math.max(4, rawElapsedPct));
  const visualArcPct = nowMs >= endMs ? 100 : Math.min(93, elapsedPct);

  const ringRadius = 42;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference - (visualArcPct / 100) * ringCircumference;
  const endAngleRad = (visualArcPct / 100) * 2 * Math.PI;
  const endTipX = 54 + ringRadius * Math.cos(endAngleRad);
  const endTipY = 54 + ringRadius * Math.sin(endAngleRad);
  const endDeg = (visualArcPct / 100) * 360;

  const gaugeSpanRatio = 0.75;
  const gaugeTotalLen = ringCircumference * gaugeSpanRatio;
  const gaugeFilledLen = gaugeTotalLen * (elapsedPct / 100);
  const gaugePointerAngleRad = (elapsedPct / 100) * (1.5 * Math.PI);

  const renderElapsedDialSvg = (
    inkColor: string,
    trackColor: string,
    isDarkBg: boolean,
    bgHex: string
  ) => {
    if (ringStyle === 'tick-dial') {
      const ticks = Array.from({ length: 24 }, (_, idx) => {
        const angle = (idx / 24) * 2 * Math.PI;
        const isFilled = idx / 24 <= elapsedPct / 100;
        const r1 = 38;
        const r2 = idx % 6 === 0 ? 46.5 : 44;
        return (
          <line
            key={idx}
            x1={54 + r1 * Math.cos(angle)}
            y1={54 + r1 * Math.sin(angle)}
            x2={54 + r2 * Math.cos(angle)}
            y2={54 + r2 * Math.sin(angle)}
            stroke={isFilled ? inkColor : trackColor}
            strokeWidth={idx % 6 === 0 ? '3' : '2.1'}
            strokeLinecap="round"
          />
        );
      });
      return (
        <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90 overflow-visible" aria-hidden="true">
          {ticks}
        </svg>
      );
    }

    if (ringStyle === 'segmented-arcs') {
      const segCount = 12;
      const gapPx = 5.5;
      const segLen = ringCircumference / segCount - gapPx;
      const filledCount = Math.max(1, Math.round((elapsedPct / 100) * segCount));
      return (
        <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90 overflow-visible" aria-hidden="true">
          {Array.from({ length: segCount }, (_, idx) => {
            const rot = (idx / segCount) * 360 + 4;
            const isFilled = idx < filledCount;
            return (
              <circle
                key={idx}
                cx="54"
                cy="54"
                r={ringRadius}
                fill="none"
                stroke={isFilled ? inkColor : trackColor}
                strokeWidth="6.5"
                strokeLinecap="round"
                strokeDasharray={`${segLen} ${ringCircumference - segLen}`}
                transform={`rotate(${rot} 54 54)`}
              />
            );
          })}
        </svg>
      );
    }

    if (ringStyle === 'open-gauge') {
      const px1 = 54 + 35 * Math.cos(gaugePointerAngleRad);
      const py1 = 54 + 35 * Math.sin(gaugePointerAngleRad);
      const px2 = 54 + 48 * Math.cos(gaugePointerAngleRad);
      const py2 = 54 + 48 * Math.sin(gaugePointerAngleRad);
      return (
        <svg viewBox="0 0 108 108" className="w-full h-full rotate-[135deg] overflow-visible" aria-hidden="true">
          <circle
            cx="54"
            cy="54"
            r={ringRadius}
            fill="none"
            stroke={trackColor}
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={`${gaugeTotalLen} ${ringCircumference}`}
          />
          <circle
            cx="54"
            cy="54"
            r={ringRadius}
            fill="none"
            stroke={inkColor}
            strokeWidth="6.5"
            strokeLinecap="round"
            strokeDasharray={`${gaugeFilledLen} ${ringCircumference}`}
          />
          <line
            x1={px1}
            y1={py1}
            x2={px2}
            y2={py2}
            stroke={inkColor}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>
      );
    }

    return (
      <svg viewBox="0 0 108 108" className="w-full h-full -rotate-90 overflow-visible" aria-hidden="true">
        {ringStyle === 'double-bezel' && (
          <circle
            cx="54"
            cy="54"
            r={48}
            fill="none"
            stroke={trackColor}
            strokeWidth="1.25"
          />
        )}
        <circle
          cx="54"
          cy="54"
          r={ringRadius}
          fill="none"
          stroke={trackColor}
          strokeWidth={ringStyle === 'dashed-track' ? '3.5' : '6.5'}
          strokeDasharray={ringStyle === 'dashed-track' ? '3 5.5' : undefined}
          strokeLinecap="round"
        />
        <circle
          cx="54"
          cy="54"
          r={ringRadius}
          fill="none"
          stroke={inkColor}
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeDasharray={ringCircumference}
          strokeDashoffset={ringDashOffset}
        />
        {ringStyle === 'single-orb' && (
          <circle cx={endTipX} cy={endTipY} r="5.6" fill={inkColor} />
        )}
        {ringStyle === 'berry-tip' && (
          <circle
            cx={endTipX}
            cy={endTipY}
            r="5.8"
            fill={isDarkBg ? '#FBA1B9' : '#7D0D42'}
            stroke={bgHex}
            strokeWidth="1.6"
          />
        )}
        {ringStyle === 'halo-tip' && (
          <g>
            <circle cx={endTipX} cy={endTipY} r="9" fill={trackColor} />
            <circle cx={endTipX} cy={endTipY} r="4.8" fill={inkColor} />
          </g>
        )}
        {ringStyle === 'arrow-head' && (
          <g transform={`translate(${endTipX}, ${endTipY}) rotate(${endDeg + 90})`}>
            <path d="M -5 -4.5 L 5 0 L -5 4.5 Z" fill={inkColor} />
          </g>
        )}
      </svg>
    );
  };

  /* 1. RALLY TICKET */
  if (variant === 'editorial-ticket') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_188px] gap-5 md:gap-6 items-stretch">
        <div className="flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-[#FAECC4] text-[#18181B] border border-[#18181B]/25 px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-wide">
                  {categoryMeta.label}
                </span>
                <span className="rounded-md bg-[#F4F4F6] px-2 py-0.5 text-[10.5px] font-semibold text-[#52525B]">
                  {scope === 'team' ? 'Team Space' : 'Solo Space'}
                </span>
              </div>
              {renderPager()}
            </div>
            <h2 className="text-[18px] sm:text-[20px] font-bold text-[#18181B] tracking-tight leading-snug">
              {opportunity.title}
            </h2>
            <p className="text-[12.5px] text-[#52525B]">
              {opportunity.organizerName} · <span className="font-semibold text-[#18181B]">{opportunity.prizePool}</span>
            </p>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-[12px] text-[#18181B] bg-[#FAFAFB] border border-[#E4E4E7] rounded-xl px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-[#7D0D42] shrink-0" aria-hidden="true" />
              <span className="truncate">
                <strong className="font-semibold">Next:</strong>{' '}
                {nextIncompleteReq ? nextIncompleteReq.title : 'Ready to submit'}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="rounded-lg border border-[#18181B]/25 bg-white hover:bg-[#FAECC4]/45 px-2.5 py-1 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer">
                Brief &amp; Dates
              </button>
              <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="rounded-lg border border-[#18181B]/25 bg-white hover:bg-[#9EC6E7]/35 px-2.5 py-1 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer">
                Idea Lab
              </button>
              <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)} className="rounded-lg border border-[#18181B]/25 bg-white hover:bg-[#92D0A9]/35 px-2.5 py-1 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer">
                Pitch &amp; Repo
              </button>
            </div>
          </div>
        </div>

        <div className="md:border-s md:border-dashed md:border-[#18181B]/30 md:ps-5 flex flex-col justify-between gap-3 rounded-xl md:rounded-none bg-[#FAFAFB] md:bg-transparent p-3.5 md:p-0">
          <div className="space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#71717A] block">
              Submission Cutoff
            </span>
            <div className="inline-flex items-baseline gap-1.5">
              <span className="text-2xl font-extrabold font-mono text-[#7D0D42] tracking-tight tabular-nums">
                {shortCountdown}
              </span>
              {deadline.urgency !== 'past' && (
                <span className="text-[11px] font-semibold text-[#52525B]">left</span>
              )}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#52525B]">
              <span>Readiness</span>
              <span className="font-semibold text-[#18181B]">{completedReqs}/{totalReqs}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#E4E4E7] overflow-hidden">
              <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-[#7D0D42]" />
            </div>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workspaces/${opportunity.id}`)}
            className="w-full rounded-none bg-[#09090B] hover:bg-[#27272A] text-white px-3.5 py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Resume Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 2. URGENCY RADAR */
  if (variant === 'compact-radar') {
    const r = 17;
    const circ = 2 * Math.PI * r;
    const dashOffset = circ - (progressPct / 100) * circ;

    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold font-mono ${urgencyBadgeClass}`}>
              <Clock className="w-3 h-3" aria-hidden="true" />
              {deadline.label}
            </span>
            <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badgeClasses}`}>
              {categoryMeta.label}
            </span>
            <span className="inline-flex items-center gap-1 rounded-md bg-[#F4F4F6] px-2 py-0.5 text-[10.5px] font-medium text-[#52525B]">
              {scope === 'team' ? <Users className="w-3 h-3" aria-hidden="true" /> : <Lock className="w-3 h-3" aria-hidden="true" />}
              {scope === 'team' ? 'Team' : 'Solo'}
            </span>
          </div>
          {renderPager()}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">
              {opportunity.title}
            </h2>
            <p className="text-[12.5px] font-medium text-[#52525B] truncate">
              {opportunity.organizerName} · <span className="text-[#18181B] font-semibold">{opportunity.prizePool}</span>
            </p>
            <p className="text-[12px] text-[#71717A] truncate">
              {nextIncompleteReq ? `Next up: ${nextIncompleteReq.title}` : 'Ready for submission'}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <svg viewBox="0 0 42 42" className="w-10 h-10 -rotate-90" aria-hidden="true">
                <circle cx="21" cy="21" r={r} fill="none" stroke="#E4E4E7" strokeWidth="3.5" />
                <circle cx="21" cy="21" r={r} fill="none" stroke={deadline.urgency === 'critical' ? '#7D0D42' : '#18181B'} strokeWidth="3.5" strokeLinecap="round" strokeDasharray={circ} strokeDashoffset={dashOffset} />
              </svg>
              <div className="text-[11px] leading-tight">
                <span className="font-mono font-bold text-[#18181B] block tabular-nums">{completedReqs}/{totalReqs}</span>
                <span className="text-[#71717A]">ready</span>
              </div>
            </div>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <span>Resume</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 border-t border-[#E4E4E7] pt-3 gap-2 sm:gap-0 sm:divide-x sm:divide-[#E4E4E7]">
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="sm:pe-3 flex items-center justify-between text-start group cursor-pointer py-1">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#18181B]">
              <Calendar className="w-3.5 h-3.5 text-[#52525B]" aria-hidden="true" />
              Brief &amp; Dates
            </span>
            <span className="text-[11px] font-mono text-[#71717A] group-hover:text-[#18181B]">{openTasksCount > 0 ? `${openTasksCount} left` : 'Open →'}</span>
          </button>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="sm:px-3 flex items-center justify-between text-start group cursor-pointer py-1">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#18181B]">
              <Lightbulb className="w-3.5 h-3.5 text-[#D97706]" aria-hidden="true" />
              Idea Lab
            </span>
            <span className="text-[11px] font-mono text-[#71717A] group-hover:text-[#18181B]">{workspace.selectedIdeaId ? 'Picked ✓' : 'Pick →'}</span>
          </button>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)} className="sm:ps-3 flex items-center justify-between text-start group cursor-pointer py-1">
            <span className="inline-flex items-center gap-2 text-[12px] font-semibold text-[#18181B]">
              <Presentation className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
              Pitch &amp; Repo
            </span>
            <span className="text-[11px] font-mono text-[#71717A] group-hover:text-[#18181B]">{workspace.slideDeck?.slides?.length ? `${workspace.slideDeck.slides.length} slides` : 'Open →'}</span>
          </button>
        </div>
      </div>
    );
  }

  /* 3. CONNECTED NODES */
  if (variant === 'node-pipeline') {
    const ideaDone = Boolean(workspace.selectedIdeaId);
    const pitchDone = Boolean(workspace.slideDeck?.slides?.length || workspace.githubRepoUrl);

    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold font-mono ${urgencyBadgeClass}`}>
                <Clock className="w-3 h-3" aria-hidden="true" />
                {deadline.label}
              </span>
              <span className="text-[11px] font-mono text-[#71717A]">{completedReqs}/{totalReqs} ready</span>
            </div>
            <h2 className="text-[17px] sm:text-[19px] font-bold text-[#18181B] tracking-tight truncate">{opportunity.title}</h2>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {renderPager()}
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-3.5 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <span>Open Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="text-start rounded-xl border border-[#18181B]/40 bg-[#9EC6E7]/25 hover:bg-[#9EC6E7]/40 p-3.5 space-y-2 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="w-6 h-6 rounded-lg bg-[#9EC6E7] border border-[#18181B]/35 flex items-center justify-center text-[#09090B]"><Calendar className="w-3.5 h-3.5" aria-hidden="true" /></span>
              <span className="text-[10px] font-mono font-semibold text-[#52525B]">{completedReqs > 0 ? 'Active' : 'Step 1'}</span>
            </div>
            <div>
              <p className="text-[12.5px] font-bold text-[#18181B]">Brief &amp; Dates</p>
              <p className="text-[11px] text-[#52525B] truncate">{completedReqs}/{totalReqs} requirements</p>
            </div>
          </button>

          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="text-start rounded-xl border border-[#18181B]/40 bg-[#FAECC4]/45 hover:bg-[#FAECC4]/70 p-3.5 space-y-2 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="w-6 h-6 rounded-lg bg-[#FAECC4] border border-[#18181B]/35 flex items-center justify-center text-[#09090B]"><Lightbulb className="w-3.5 h-3.5" aria-hidden="true" /></span>
              <span className="text-[10px] font-mono font-semibold text-[#52525B]">{ideaDone ? 'Picked ✓' : 'Step 2'}</span>
            </div>
            <div>
              <p className="text-[12.5px] font-bold text-[#18181B]">Idea Lab &amp; Repo</p>
              <p className="text-[11px] text-[#52525B] truncate">{workspace.githubRepoUrl ? 'GitHub linked' : ideaDone ? 'Concept chosen' : 'Explore angles'}</p>
            </div>
          </button>

          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)} className="text-start rounded-xl border border-[#18181B]/40 bg-[#92D0A9]/28 hover:bg-[#92D0A9]/45 p-3.5 space-y-2 transition-colors cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="w-6 h-6 rounded-lg bg-[#92D0A9] border border-[#18181B]/35 flex items-center justify-center text-[#09090B]"><Presentation className="w-3.5 h-3.5" aria-hidden="true" /></span>
              <span className="text-[10px] font-mono font-semibold text-[#52525B]">{pitchDone ? 'In progress' : 'Step 3'}</span>
            </div>
            <div>
              <p className="text-[12.5px] font-bold text-[#18181B]">Pitch &amp; Submit</p>
              <p className="text-[11px] text-[#52525B] truncate">{workspace.slideDeck?.slides?.length ? `${workspace.slideDeck.slides.length} slides drafted` : 'Slides & coach'}</p>
            </div>
          </button>
        </div>
      </div>
    );
  }

  /* 4. ACTION QUEUE */
  if (variant === 'split-checklist') {
    const queueItems = opportunity.requirements.slice(0, 3);
    return (
      <div className="h-full flex-1 p-6 sm:p-7 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] gap-5 items-stretch">
        <div className="flex flex-col justify-between gap-4 min-w-0">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold font-mono ${urgencyBadgeClass}`}>
                <Clock className="w-3 h-3" aria-hidden="true" />
                {deadline.label}
              </span>
              <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badgeClasses}`}>{categoryMeta.label}</span>
            </div>
            <h2 className="text-[17px] sm:text-[19px] font-bold text-[#18181B] tracking-tight leading-snug">{opportunity.title}</h2>
            <p className="text-[12px] text-[#52525B] truncate">{opportunity.organizerName} · {opportunity.prizePool}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <span>Resume Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            {renderPager()}
          </div>
        </div>

        <div className="rounded-xl bg-[#FAFAFB] border border-[#E4E4E7] p-3.5 flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="font-bold uppercase tracking-wider text-[#52525B]">Deliverables Queue</span>
            <span className="font-mono font-semibold text-[#18181B]">{completedReqs}/{totalReqs} done</span>
          </div>
          <div className="space-y-1.5">
            {queueItems.map((req) => {
              const done = Boolean(workspace.items[req.id]?.completed);
              return (
                <button key={req.id} type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="w-full flex items-center justify-between gap-2 rounded-lg bg-white border border-[#E4E4E7] hover:border-[#09090B] px-2.5 py-2 text-start transition-colors cursor-pointer">
                  <span className="flex items-center gap-2 min-w-0">
                    <span aria-hidden="true" className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 ${done ? 'bg-[#09090B] text-white' : 'border border-[#D4D4D8] bg-[#FAFAFB]'}`}>
                      {done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                    </span>
                    <span className={`text-[12px] font-medium truncate ${done ? 'text-[#71717A] line-through' : 'text-[#18181B]'}`}>{req.title}</span>
                  </span>
                  <ArrowRight className="w-3 h-3 text-[#71717A] shrink-0" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* 5. DARK COMMAND */
  if (variant === 'dark-cockpit') {
    return (
      <div className="h-full flex-1 bg-[#18181B] text-white p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBA1B9] text-[#09090B] px-2.5 py-0.5 text-[11px] font-bold font-mono">
              <Clock className="w-3 h-3" aria-hidden="true" />
              {deadline.label}
            </span>
            <span className="rounded-md bg-white/10 text-white/90 px-2 py-0.5 text-[10.5px] font-semibold">{categoryMeta.label}</span>
          </div>
          {renderPager(true)}
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="text-[18px] sm:text-[20px] font-bold text-white tracking-tight truncate">{opportunity.title}</h2>
            <p className="text-[12.5px] text-white/65 truncate">{opportunity.organizerName} · {opportunity.prizePool}</p>
          </div>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="rounded-none bg-white hover:bg-[#F4F4F5] text-[#09090B] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 self-start shrink-0 transition-colors cursor-pointer">
            <span>Resume Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-[11.5px] text-white/80">
            <span className="truncate">{nextIncompleteReq ? `Next: ${nextIncompleteReq.title}` : 'All requirements ready'}</span>
            <span className="font-mono text-white/65 shrink-0 tabular-nums">{completedReqs}/{totalReqs} ready</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/15 overflow-hidden">
            <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-[#FBA1B9]" />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"><Calendar className="w-3.5 h-3.5 text-white/75" aria-hidden="true" />Brief &amp; Dates</button>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"><Lightbulb className="w-3.5 h-3.5 text-[#FEC827]" aria-hidden="true" />Idea Lab</button>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=build`)} className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/15 px-3 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"><Code2 className="w-3.5 h-3.5 text-[#92D0A9]" aria-hidden="true" />Build &amp; Repo</button>
        </div>
      </div>
    );
  }

  /* 6. MINI KANBAN */
  if (variant === 'kanban-triage') {
    const todoReqs = incompleteReqs.slice(0, 2);
    const doneReqs = opportunity.requirements.filter((r) => workspace.items[r.id]?.completed).slice(0, 2);
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] sm:text-[18px] font-bold text-[#18181B] truncate">{opportunity.title}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-mono font-semibold shrink-0 ${urgencyBadgeClass}`}>{shortCountdown}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {renderPager()}
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-3 py-1.5 rounded-none text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
              <span>Open</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="rounded-xl bg-[#FAFAFB] border border-[#E4E4E7] p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#52525B]">
              <span>To Do</span>
              <span className="font-mono">{incompleteReqs.length}</span>
            </div>
            {todoReqs.map((req) => (
              <button key={req.id} type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="w-full text-start rounded-lg bg-white border border-[#E4E4E7] hover:border-[#09090B] p-2 text-[11px] font-medium text-[#18181B] truncate cursor-pointer">
                {req.title}
              </button>
            ))}
          </div>
          <div className="rounded-xl bg-[#FEF9E7]/65 border border-[#FEC827]/45 p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#92400E]">
              <span>Active Room</span>
              <span className="font-mono">Live</span>
            </div>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="w-full text-start rounded-lg bg-white border border-[#E4E4E7] hover:border-[#09090B] p-2 text-[11px] font-medium text-[#18181B] truncate cursor-pointer">
              {workspace.selectedIdeaId ? 'Idea angle locked' : 'Pick Idea Lab angle'}
            </button>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)} className="w-full text-start rounded-lg bg-white border border-[#E4E4E7] hover:border-[#09090B] p-2 text-[11px] font-medium text-[#18181B] truncate cursor-pointer">
              {workspace.slideDeck?.slides?.length ? `${workspace.slideDeck.slides.length} pitch slides` : 'Draft slide deck'}
            </button>
          </div>
          <div className="rounded-xl bg-[#ECFDF5]/60 border border-[#92D0A9]/50 p-2.5 space-y-2">
            <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-wider text-[#065F46]">
              <span>Ready</span>
              <span className="font-mono">{completedReqs}/{totalReqs}</span>
            </div>
            {doneReqs.length > 0 ? (
              doneReqs.map((req) => (
                <div key={req.id} className="rounded-lg bg-white border border-[#92D0A9]/60 p-2 text-[11px] font-medium text-[#065F46] truncate">
                  ✓ {req.title}
                </div>
              ))
            ) : (
              <div className="rounded-lg border border-dashed border-[#92D0A9] p-2 text-[11px] text-[#065F46]/80">
                Check off items in Brief
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* 7. MILESTONE TRACK */
  if (variant === 'timeline-strip') {
    const steps = [
      { label: 'Brief', done: completedReqs > 0, tab: 'tasks_deadlines' },
      { label: 'Idea Lab', done: Boolean(workspace.selectedIdeaId), tab: 'ideas' },
      { label: 'Build', done: Boolean(workspace.githubRepoUrl), tab: 'build' },
      { label: 'Pitch', done: Boolean(workspace.slideDeck?.slides?.length), tab: 'pitch_documents' },
    ];
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold font-mono ${urgencyBadgeClass}`}>
                <Clock className="w-3 h-3" aria-hidden="true" />
                {deadline.label} · {completedReqs}/{totalReqs} ready
              </span>
              <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badgeClasses}`}>{categoryMeta.label}</span>
            </div>
            <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
            <p className="text-[12.5px] text-[#52525B] truncate">{opportunity.organizerName} · {opportunity.prizePool}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {renderPager()}
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
              <span>Resume</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="relative pt-2">
          <div className="hidden sm:block absolute top-[22px] left-6 right-6 h-0.5 bg-[#E4E4E7]" aria-hidden="true" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
            {steps.map((step, idx) => (
              <button
                key={step.label}
                type="button"
                onClick={() => navigate(`/workspaces/${opportunity.id}?tab=${step.tab}`)}
                className="flex flex-col items-start sm:items-center gap-2 text-start sm:text-center group cursor-pointer"
              >
                <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[11px] font-mono font-bold transition-colors ${step.done ? 'bg-[#09090B] border-[#09090B] text-white' : 'bg-white border-[#18181B]/40 text-[#18181B] group-hover:border-[#09090B]'}`}>
                  {step.done ? <Check className="w-3.5 h-3.5 stroke-[2.5]" /> : idx + 1}
                </span>
                <span className="text-[12px] font-semibold text-[#18181B] group-hover:underline">{step.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  /* 8. SWISS POSTER */
  if (variant === 'poster-bold') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 grid grid-cols-1 sm:grid-cols-[248px_minmax(0,1fr)] gap-6 items-center">
        <div className="rounded-2xl bg-[#FBA1B9] border border-[#09090B] p-5 flex flex-col justify-between min-h-[188px] sm:h-[204px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10.5px] font-bold uppercase tracking-widest text-[#09090B]/75">
              Cutoff
            </span>
            <span className="rounded-full bg-[#09090B] text-white px-2 py-0.5 text-[10px] font-mono font-bold">
              {scope === 'team' ? 'TEAM' : 'SOLO'}
            </span>
          </div>
          <div className="my-auto py-1">
            <p className="text-4xl sm:text-[44px] font-black font-mono text-[#09090B] tracking-tighter leading-none tabular-nums">
              {shortCountdown.toUpperCase()}
            </p>
            <p className="text-[11px] font-semibold text-[#09090B]/80 mt-1.5 truncate">
              {opportunity.prizePool}
            </p>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[#09090B]">
              <span>Readiness</span>
              <span className="font-mono">{completedReqs}/{totalReqs}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#09090B]/15 overflow-hidden">
              <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-[#09090B]" />
            </div>
          </div>
        </div>

        <div className="h-full flex flex-col justify-between gap-3 min-w-0 py-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A]">
              {categoryMeta.label} · {opportunity.organizerName}
            </span>
            {renderPager()}
          </div>
          <div className="my-auto space-y-1.5">
            <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">
              {opportunity.title}
            </h2>
            <p className="text-[12.5px] text-[#52525B] truncate">
              {nextIncompleteReq ? `Next: ${nextIncompleteReq.title}` : 'Ready to submit'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}`)}
              className="btn-tactile-primary px-4 py-2.5 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Resume Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)}
              className="btn-tactile-secondary px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Idea Lab
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)}
              className="btn-tactile-secondary px-3 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
            >
              Pitch
            </button>
          </div>
        </div>
      </div>
    );
  }

  const renderEventPhotoLayer = () => {
    const showPhoto = Boolean(opportunity.bannerUrl && failedBannerUrl !== opportunity.bannerUrl);
    return (
      <>
        {showPhoto ? (
          <img
            src={opportunity.bannerUrl}
            alt=""
            aria-hidden="true"
            onError={() => setFailedBannerUrl(opportunity.bannerUrl ?? null)}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 25%, rgba(125,13,66,0.55), transparent 55%), radial-gradient(circle at 85% 75%, rgba(59,130,246,0.45), transparent 55%), #141418',
            }}
          />
        )}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(105deg, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.70) 55%, rgba(9,9,11,0.50) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30"
        />
      </>
    );
  };

  /* 9 & 24. BENTO MOSAIC & BENTO + PHOTO: Configurable asymmetric grid / shape studio */
  if (variant === 'bento-mosaic' || variant === 'bento-photo') {
    const isPhotoHero = variant === 'bento-photo';
    const bPalette =
      BENTO_PALETTE_OPTIONS.find((p) => p.id === bentoPalette) ?? BENTO_PALETTE_OPTIONS[0];

    const isGapped = bentoGeometry === 'floating-tiles' || bentoGeometry === 'capsule-soft';
    const isSharp = bentoGeometry === 'sharp-swiss';
    const isCapsule = bentoGeometry === 'capsule-soft';
    const isCompact = bentoGeometry === 'compact-strip';
    const isTall = bentoGeometry === 'tall-showcase';
    const isVerticalStackCta = bentoGeometry === 'triple-col';

    const cellShapeClass = isGapped
      ? `${isCapsule ? 'rounded-[22px]' : 'rounded-xl'} border border-[#18181B]/18`
      : isSharp
        ? 'rounded-none'
        : '';
    const tileRadiusNext = isGapped
      ? `${isCapsule ? 'rounded-full px-6' : 'rounded-xl'} border border-[#18181B]/18`
      : 'rounded-none';
    const tileRadiusCta = isGapped
      ? `${isCapsule ? 'rounded-full' : 'rounded-xl'} border border-[#18181B]/15`
      : 'rounded-none';

    const dialBoxSize = isCompact
      ? 'w-[74px] h-[74px]'
      : bentoGeometry === 'wide-hero-9-3'
        ? 'w-[84px] h-[84px]'
        : isTall || bentoGeometry === 'roomy-dial-7-5'
          ? 'w-[108px] h-[108px]'
          : 'cq-focus-dial-box';
    const dialCountText = isCompact
      ? 'text-[17px]'
      : bentoGeometry === 'wide-hero-9-3'
        ? 'text-[19px]'
        : isTall || bentoGeometry === 'roomy-dial-7-5'
          ? 'text-[24px]'
          : 'cq-focus-dial-count';

    const pagerMeta =
      BENTO_PAGER_OPTIONS.find((p) => p.id === bentoPagerStyle) ?? BENTO_PAGER_OPTIONS[0];
    const pagerPlacement = pagerMeta.placement;

    const renderBentoPager = (dark: boolean) => {
      if (totalCount <= 1) return null;
      const countText = `${selectedIdx + 1}/${totalCount}`;
      const paddedCount = `${String(selectedIdx + 1).padStart(2, '0')}/${String(totalCount).padStart(2, '0')}`;

      if (bentoPagerStyle === 'glass-capsule') {
        return (
          <div className="inline-flex items-center gap-0.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 px-1 py-0.5 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white/85 hover:text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-1.5 text-[11px] font-mono font-semibold text-white/95 tabular-nums select-none">
              {countText}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white/85 hover:text-white hover:bg-white/15 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'bottom-right-pill') {
        return (
          <div className="inline-flex items-center gap-0.5 rounded-full bg-white text-[#09090B] shadow-[0_3px_12px_rgba(0,0,0,0.28)] border border-black/10 px-1 py-0.5 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center hover:bg-[#F4F4F5] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
            </button>
            <span className="px-1.5 text-[10.5px] font-mono font-bold tabular-nums select-none">
              {countText}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center hover:bg-[#F4F4F5] active:scale-95 transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 stroke-[2.25]" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'corner-flush') {
        return (
          <div className="inline-flex items-center bg-[#09090B]/92 backdrop-blur-sm text-white border-t border-s border-white/25 divide-x divide-white/15 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-8 h-7 inline-flex items-center justify-center hover:bg-white hover:text-[#09090B] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-2 text-[10.5px] font-mono font-bold tabular-nums select-none">
              {countText}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-8 h-7 inline-flex items-center justify-center hover:bg-white hover:text-[#09090B] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'segmented-duo') {
        return (
          <div className="inline-flex items-center rounded-md overflow-hidden bg-white text-[#09090B] border border-black/15 shadow-[0_3px_12px_rgba(0,0,0,0.24)] divide-x divide-[#E4E4E7] shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-7 h-7 inline-flex items-center justify-center hover:bg-[#F4F4F5] active:bg-[#E4E4E7] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-2 text-[10.5px] font-mono font-bold tabular-nums select-none">
              {countText}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-7 h-7 inline-flex items-center justify-center bg-[#09090B] text-white hover:bg-[#27272A] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'dot-step-bar') {
        const dotCount = Math.min(totalCount, 5);
        const activeDot = selectedIdx % dotCount;
        return (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/20 px-1.5 py-1 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-5 h-5 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <div className="flex items-center gap-1 px-0.5" aria-hidden="true">
              {Array.from({ length: dotCount }).map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-200 ${idx === activeDot ? 'w-3.5 bg-white' : 'w-1 bg-white/40'
                    }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-5 h-5 rounded-full inline-flex items-center justify-center text-white/80 hover:text-white hover:bg-white/15 cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'minimal-text-step') {
        return (
          <div
            className={`inline-flex items-center gap-1 shrink-0 ${dark ? 'text-white/90' : 'text-[#18181B]'
              }`}
          >
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="p-1 opacity-75 hover:opacity-100 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="text-[11px] font-mono font-bold tracking-wider tabular-nums select-none">
              {paddedCount}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="p-1 opacity-75 hover:opacity-100 active:scale-95 transition-all cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'right-edge-vertical') {
        return (
          <div className="flex flex-col items-center gap-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 p-1 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white/85 hover:bg-white hover:text-[#09090B] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5 rotate-90" aria-hidden="true" />
            </button>
            <span className="text-[9.5px] font-mono font-bold text-white/90 tabular-nums select-none py-0.5">
              {selectedIdx + 1}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-6 h-6 rounded-full inline-flex items-center justify-center text-white/85 hover:bg-white hover:text-[#09090B] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5 rotate-90" aria-hidden="true" />
            </button>
          </div>
        );
      }

      if (bentoPagerStyle === 'bottom-bar-strip') {
        return (
          <div className="inline-flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handlePagerClick('prev')}
              aria-label="Previous urgent space"
              className="w-7 h-7 rounded-lg bg-white/15 hover:bg-white text-white hover:text-[#09090B] border border-white/20 inline-flex items-center justify-center backdrop-blur-sm transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="px-1 text-[11px] font-mono font-semibold text-white/90 tabular-nums select-none">
              {countText}
            </span>
            <button
              type="button"
              onClick={() => handlePagerClick('next')}
              aria-label="Next urgent space"
              className="w-7 h-7 rounded-lg bg-white text-[#09090B] hover:bg-white/90 inline-flex items-center justify-center shadow-sm transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      }

      /* 'bottom-right-dock' & 'top-right-sharp': Crisp 28px sharp square duo */
      return (
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handlePagerClick('prev')}
            aria-label="Previous urgent space"
            className={`w-7 h-7 rounded-none inline-flex items-center justify-center transition-colors cursor-pointer ${lastPagerDir === 'prev'
              ? 'bg-[#09090B] text-white border border-white/30'
              : dark
                ? 'bg-white text-[#09090B] hover:bg-[#F4F4F5]'
                : 'bg-white text-[#09090B] border border-[#18181B]/25 hover:border-[#09090B]'
              }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <span
            className={`px-1 text-[11px] font-mono font-bold tabular-nums select-none ${dark ? 'text-white/90 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]' : 'text-[#18181B]'
              }`}
          >
            {countText}
          </span>
          <button
            type="button"
            onClick={() => handlePagerClick('next')}
            aria-label="Next urgent space"
            className={`w-7 h-7 rounded-none inline-flex items-center justify-center transition-colors cursor-pointer ${lastPagerDir === 'next'
              ? 'bg-[#09090B] text-white border border-white/30'
              : dark
                ? 'bg-white text-[#09090B] hover:bg-[#F4F4F5]'
                : 'bg-white text-[#09090B] border border-[#18181B]/25 hover:border-[#09090B]'
              }`}
          >
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      );
    };

    const renderHeroCell = (colClass: string, flushBorderClass: string) => (
      <div
        data-swarm-box="card"
        data-swarm-shade={isPhotoHero ? '#27272A' : '#E6E7EC'}
        data-swarm-beat={0.68}
        className={`${colClass} relative overflow-hidden ${isCompact ? 'p-4 sm:p-5 gap-2' : isTall ? 'p-6 sm:p-7 gap-4' : 'cq-focus-cell-pad gap-3'
          } flex flex-col justify-between min-w-0 ${cellShapeClass} ${isGapped ? '' : flushBorderClass
          } ${isPhotoHero ? 'bg-[#18181B] text-white' : 'bg-[#FAECC4]/70'}`}
      >
        {isPhotoHero && renderEventPhotoLayer()}
        {isPhotoHero && showBentoPhotoGrid && (
          <BentoCtaGridOverlay
            patternId={bentoCtaPattern}
            tone="photo-bg"
            compact={isCompact}
            cellSize={isCompact ? 20 : 24}
          />
        )}

        <div className="relative z-10 flex items-center justify-between gap-3 min-w-0">
          <span
            data-swarm-text
            data-swarm-beat={0.84}
            className={`text-[10.5px] font-bold uppercase tracking-wider truncate ${isPhotoHero
              ? 'text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]'
              : 'text-[#18181B]/75'
              }`}
          >
            {categoryMeta.label} · {opportunity.organizerName}
          </span>
          {pagerPlacement === 'top-right' ? (
            <span data-swarm-quiet data-swarm-beat={0.9} className="shrink-0">
              {renderBentoPager(isPhotoHero)}
            </span>
          ) : (
            <span
              data-swarm-quiet
              data-swarm-beat={0.9}
              className={`text-[10px] font-bold uppercase tracking-wider shrink-0 ${isPhotoHero
                ? 'text-white/75 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]'
                : 'text-[#18181B]/70'
                }`}
            >
              {scope === 'team' ? 'Team' : 'Solo'} · {opportunity.format}
            </span>
          )}
        </div>
        <div
          className={`relative z-10 my-auto py-1 space-y-1.5 min-w-0 ${pagerPlacement === 'right-edge' ? 'pe-11' : ''
            }`}
        >
          <h2
            data-swarm-text
            data-swarm-beat={0.92}
            className={`${isCompact
              ? 'text-[18px] sm:text-[20px]'
              : isTall
                ? 'text-[22px] sm:text-[25px]'
                : 'cq-focus-hero-title'
              } font-extrabold tracking-[-0.02em] leading-[1.15] ${isPhotoHero
                ? 'text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]'
                : 'text-[#18181B]'
              }`}
          >
            {opportunity.title}
          </h2>
          {pagerPlacement === 'bottom-right' ? (
            <div className="flex items-end justify-between gap-3 pt-0.5 min-w-0">
              <p
                data-swarm-text
                data-swarm-beat={1.06}
                className={`text-[12.5px] font-semibold truncate min-w-0 ${isPhotoHero
                  ? 'text-white/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]'
                  : 'text-[#18181B]/75'
                  }`}
              >
                {opportunity.prizePool}
              </p>
              <span data-swarm-quiet data-swarm-beat={1.12} className="shrink-0">
                {renderBentoPager(isPhotoHero)}
              </span>
            </div>
          ) : (
            <p
              data-swarm-text
              data-swarm-beat={1.06}
              className={`text-[12.5px] font-semibold truncate ${pagerPlacement === 'corner-flush' ? 'pe-28 sm:pe-32' : ''
                } ${isPhotoHero
                  ? 'text-white/85 drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]'
                  : 'text-[#18181B]/75'
                }`}
            >
              {opportunity.prizePool}
            </p>
          )}
        </div>

        {pagerPlacement === 'corner-flush' && (
          <div data-swarm-quiet data-swarm-beat={1.12} className="absolute bottom-0 right-0 z-10">{renderBentoPager(isPhotoHero)}</div>
        )}
        {pagerPlacement === 'right-edge' && (
          <div data-swarm-quiet data-swarm-beat={1.12} className="absolute right-3 top-1/2 -translate-y-1/2 z-10">
            {renderBentoPager(isPhotoHero)}
          </div>
        )}
      </div>
    );

    const renderDialCell = (colClass: string, flushBorderClass: string) => (
      <div
        data-swarm-box="card"
        data-swarm-beat={0.78}
        style={isPhotoHero ? { backgroundColor: bPalette.deadlineBg } : undefined}
        className={`${colClass} ${isCompact ? 'p-3 sm:p-3.5 gap-1.5' : isTall ? 'p-5 sm:p-6 gap-3' : 'cq-focus-cell-pad gap-2'
          } flex flex-col justify-between items-center transition-colors duration-200 ${cellShapeClass} ${isGapped ? '' : flushBorderClass
          } ${isPhotoHero ? '' : 'bg-[#9EC6E7]/50'}`}
      >
        <div className="my-auto flex flex-col items-center justify-center gap-1">
          <div className={`relative ${dialBoxSize} flex items-center justify-center`}>
            <span data-swarm-pop data-swarm-beat={0.92} className="absolute inset-0">
              {renderElapsedDialSvg(
                '#09090B',
                'rgba(9, 9, 11, 0.16)',
                false,
                isPhotoHero ? bPalette.deadlineBg : '#CBE0F2'
              )}
            </span>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span
                data-swarm-text
                data-swarm-beat={0.98}
                className={`${dialCountText} font-black font-mono text-[#09090B] tracking-tight leading-none tabular-nums`}
              >
                {shortCountdown.toUpperCase()}
              </span>
              <span data-swarm-quiet data-swarm-beat={1.04} className="text-[8.5px] font-extrabold uppercase tracking-widest text-[#09090B]/65 mt-1">
                {deadline.urgency === 'past' ? 'closed' : 'left'}
              </span>
            </div>
          </div>
          {!isCompact && (
            <span data-swarm-quiet data-swarm-beat={1.06} className="text-[10px] font-mono font-semibold text-[#09090B]/65 text-center">
              {deadline.urgency === 'past'
                ? cutoffShortDate
                  ? `Closed ${cutoffShortDate}`
                  : 'Window closed'
                : cutoffShortDate
                  ? `Due ${cutoffShortDate} · ${elapsedPct}% elapsed`
                  : `${elapsedPct}% elapsed`}
            </span>
          )}
        </div>

        <div className="w-full space-y-1">
          <div data-swarm-quiet data-swarm-beat={1.08} className="flex items-center justify-between text-[11px] font-mono font-bold text-[#18181B]">
            <span>Submission</span>
            <span>
              {totalReqs > 0 && completedReqs === totalReqs
                ? `All ${totalReqs} done`
                : `${completedReqs}/${totalReqs}`}
            </span>
          </div>
          <div data-swarm-line data-swarm-beat={1.12} className="h-1.5 w-full rounded-full bg-[#18181B]/15 overflow-hidden">
            <div
              style={{ width: `${progressPct}%` }}
              className="h-full rounded-full bg-[#18181B] transition-all duration-300"
            />
          </div>
        </div>
      </div>
    );

    const renderNextActionCell = (colClass: string, flushBorderClass: string) => (
      <button
        type="button"
        data-swarm-box="btn"
        data-swarm-shade="#F1F2F6"
        data-swarm-beat={0.86}
        onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
        style={isPhotoHero ? { backgroundColor: bPalette.nextBg } : undefined}
        className={`${colClass} text-start ${isCompact ? 'px-4 py-2.5' : isTall ? 'px-6 py-5' : 'cq-focus-bar-pad'
          } transition-colors cursor-pointer flex items-center justify-between gap-3 min-w-0 ${tileRadiusNext} ${isGapped ? '' : flushBorderClass
          } ${isPhotoHero ? 'hover:brightness-[0.97]' : 'bg-[#92D0A9]/40 hover:bg-[#92D0A9]/60'}`}
      >
        <div className="min-w-0">
          <span
            data-swarm-text
            data-swarm-beat={1.0}
            style={isPhotoHero ? { color: bPalette.nextLabelColor } : undefined}
            className={`text-[10.5px] font-bold uppercase tracking-wider block ${isPhotoHero ? '' : 'text-[#065F46]'
              }`}
          >
            {nextActionEyebrow}
          </span>
          <span data-swarm-text data-swarm-beat={1.08} className="text-[12.5px] font-semibold text-[#18181B] truncate block mt-0.5">
            {nextActionLabel}
          </span>
        </div>
        <ArrowRight data-swarm-quiet data-swarm-beat={1.16} className="w-4 h-4 text-[#18181B] shrink-0" aria-hidden="true" />
      </button>
    );

    const ctaPatternTone = !isPhotoHero
      ? 'black-bg'
      : bPalette.isLightCta
        ? 'light-bg'
        : 'vivid-bg';

    const renderCtaCell = (colClass: string, flushBorderClass: string) => (
      <button
        type="button"
        data-swarm-box="btn"
        data-swarm-shade="#27272A"
        data-swarm-beat={0.96}
        onClick={() => navigate(`/workspaces/${opportunity.id}`)}
        className={`group/cta relative overflow-hidden ${colClass} ${isCompact ? 'px-5 py-2.5' : isTall ? 'px-6 py-5' : 'cq-focus-bar-pad'
          } flex items-center justify-center transition-colors cursor-pointer ${tileRadiusCta} ${isGapped ? '' : flushBorderClass
          } ${isPhotoHero ? bPalette.ctaClass : 'bg-[#09090B] hover:bg-[#27272A] text-white'
          }`}
      >
        <BentoCtaGridOverlay
          patternId={bentoCtaPattern}
          tone={ctaPatternTone}
          compact={isCompact}
        />
        <span
          className={`relative z-10 inline-flex text-[13px] font-bold ${isVerticalStackCta
            ? 'flex-row sm:flex-col items-center justify-center gap-2 text-center'
            : 'items-center justify-center gap-2 whitespace-nowrap'
            }`}
        >
          <span data-swarm-text data-swarm-beat={1.1}>Resume Space</span>
          <ArrowRight
            data-swarm-quiet
            data-swarm-beat={1.18}
            className="w-4 h-4 shrink-0 transition-transform duration-150 group-hover/cta:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </button>
    );

    const gridShellClass = isGapped
      ? 'h-full flex-1 p-2.5 gap-2.5 bg-[#F4F4F5]'
      : 'h-full flex-1';

    if (bentoGeometry === 'right-rail') {
      return (
        <div className={`${gridShellClass} grid grid-cols-1 sm:grid-cols-12`}>
          <div className="sm:col-span-8 flex flex-col min-w-0">
            {renderHeroCell('flex-1', 'border-b sm:border-e border-[#18181B]/25')}
            {renderNextActionCell('', 'border-b sm:border-b-0 sm:border-e border-[#18181B]/25')}
          </div>
          <div className="sm:col-span-4 flex flex-col min-w-0">
            {renderDialCell('flex-1', 'border-b border-[#18181B]/25')}
            {renderCtaCell('', '')}
          </div>
        </div>
      );
    }

    if (bentoGeometry === 'split-vertical') {
      return (
        <div className={`${gridShellClass} grid grid-cols-1 sm:grid-cols-12`}>
          {renderHeroCell('sm:col-span-7', 'border-b sm:border-b-0 sm:border-e border-[#18181B]/25')}
          <div className="sm:col-span-5 flex flex-col min-w-0">
            {renderDialCell('flex-1', 'border-b border-[#18181B]/25')}
            {renderNextActionCell('', 'border-b border-[#18181B]/25')}
            {renderCtaCell('', '')}
          </div>
        </div>
      );
    }

    if (bentoGeometry === 'triple-col') {
      return (
        <div className={`${gridShellClass} grid grid-cols-1 sm:grid-cols-12`}>
          {renderHeroCell('sm:col-span-5', 'border-b sm:border-b-0 sm:border-e border-[#18181B]/25')}
          <div className="sm:col-span-4 flex flex-col min-w-0">
            {renderDialCell('flex-1', 'border-b sm:border-e border-[#18181B]/25')}
            {renderNextActionCell('', 'border-b sm:border-b-0 sm:border-e border-[#18181B]/25')}
          </div>
          {renderCtaCell('sm:col-span-3', '')}
        </div>
      );
    }

    const topHeroCol =
      bentoGeometry === 'wide-hero-9-3'
        ? 'sm:col-span-9'
        : bentoGeometry === 'roomy-dial-7-5' ||
          bentoGeometry === 'bottom-flipped' ||
          bentoGeometry === 'sharp-swiss' ||
          bentoGeometry === 'capsule-soft'
          ? 'sm:col-span-7'
          : 'sm:col-span-8';
    const topDialCol =
      bentoGeometry === 'wide-hero-9-3'
        ? 'sm:col-span-3'
        : bentoGeometry === 'roomy-dial-7-5' ||
          bentoGeometry === 'bottom-flipped' ||
          bentoGeometry === 'sharp-swiss' ||
          bentoGeometry === 'capsule-soft'
          ? 'sm:col-span-5'
          : 'sm:col-span-4';
    const bottomNextCol =
      bentoGeometry === 'bottom-flipped'
        ? 'sm:col-span-8'
        : bentoGeometry === 'wide-hero-9-3' ||
          bentoGeometry === 'roomy-dial-7-5' ||
          bentoGeometry === 'sharp-swiss'
          ? 'sm:col-span-4'
          : 'sm:col-span-5';
    const bottomCtaCol =
      bentoGeometry === 'bottom-flipped'
        ? 'sm:col-span-4'
        : bentoGeometry === 'wide-hero-9-3' ||
          bentoGeometry === 'roomy-dial-7-5' ||
          bentoGeometry === 'sharp-swiss'
          ? 'sm:col-span-8'
          : 'sm:col-span-7';

    return (
      <div className={`${gridShellClass} grid grid-cols-1 sm:grid-cols-12 sm:grid-rows-[minmax(0,1fr)_auto]`}>
        {bentoGeometry === 'dial-left-4-8' ? (
          <>
            {renderDialCell(topDialCol, 'border-b sm:border-e border-[#18181B]/25')}
            {renderHeroCell(topHeroCol, 'border-b border-[#18181B]/25')}
          </>
        ) : (
          <>
            {renderHeroCell(topHeroCol, 'border-b sm:border-e border-[#18181B]/25')}
            {renderDialCell(topDialCol, 'border-b border-[#18181B]/25')}
          </>
        )}
        {renderNextActionCell(bottomNextCol, 'border-b sm:border-b-0 sm:border-e border-[#18181B]/25')}
        {renderCtaCell(bottomCtaCol, '')}
      </div>
    );
  }

  /* 10. EDITORIAL LEDGER */
  if (variant === 'newspaper-ledger') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-3.5">
        <div className="flex items-center justify-between pb-2 border-b-2 border-[#18181B]">
          <span className="text-[10.5px] font-mono font-bold uppercase tracking-widest text-[#18181B]">
            DISPATCH · {categoryMeta.label.toUpperCase()} · {scope.toUpperCase()}
          </span>
          {renderPager()}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
          <h2 className="text-[19px] sm:text-[21px] font-extrabold text-[#18181B] tracking-tight">{opportunity.title}</h2>
          <span className="font-mono text-xs font-bold text-[#7D0D42] shrink-0">{deadline.label}</span>
        </div>

        <div className="grid grid-cols-3 border-y border-[#E4E4E7] py-2.5 gap-3 text-[11.5px]">
          <div>
            <span className="text-[#71717A] block text-[10px] uppercase">Host</span>
            <span className="font-semibold text-[#18181B] truncate block">{opportunity.organizerName}</span>
          </div>
          <div>
            <span className="text-[#71717A] block text-[10px] uppercase">Readiness</span>
            <span className="font-mono font-semibold text-[#18181B]">{completedReqs} of {totalReqs}</span>
          </div>
          <div>
            <span className="text-[#71717A] block text-[10px] uppercase">Stakes</span>
            <span className="font-semibold text-[#18181B] truncate block">{opportunity.prizePool}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[12px] text-[#52525B] truncate">
            Next: <strong className="text-[#18181B]">{nextIncompleteReq ? nextIncompleteReq.title : 'Final review'}</strong>
          </span>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-1.5 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>Open Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 11. MISSION HUD */
  if (variant === 'hud-telemetry') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4 font-mono">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px]">
            <span className="inline-block w-2 h-2 rounded-full bg-[#F58853]" aria-hidden="true" />
            <span className="font-bold text-[#18181B]">ACTIVE_SPACE // {opportunity.type.toUpperCase()}</span>
          </div>
          {renderPager()}
        </div>

        <h2 className="font-sans text-[18px] font-bold text-[#18181B] tracking-tight truncate">{opportunity.title}</h2>

        <div className="grid grid-cols-3 gap-2 text-[11px]">
          <div className="rounded-lg border border-[#18181B]/30 bg-[#FAFAFB] p-2.5">
            <span className="text-[9.5px] text-[#71717A] block">T_MINUS</span>
            <span className="font-bold text-[#B91C1C] text-sm">{shortCountdown.toUpperCase()}</span>
          </div>
          <div className="rounded-lg border border-[#18181B]/30 bg-[#FAFAFB] p-2.5">
            <span className="text-[9.5px] text-[#71717A] block">REQ_DONE</span>
            <span className="font-bold text-[#18181B] text-sm">{completedReqs}/{totalReqs}</span>
          </div>
          <div className="rounded-lg border border-[#18181B]/30 bg-[#FAFAFB] p-2.5">
            <span className="text-[9.5px] text-[#71717A] block">OPEN_TASKS</span>
            <span className="font-bold text-[#18181B] text-sm">{String(openTasksCount).padStart(2, '0')}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1 font-sans">
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="text-[11.5px] font-mono font-semibold text-[#52525B] hover:text-[#18181B] underline cursor-pointer truncate max-w-[260px]">
            {nextIncompleteReq ? `> ${nextIncompleteReq.title}` : '> All specs checked'}
          </button>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-3.5 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>Launch Room</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 12. BUILDER SCRATCHPAD */
  if (variant === 'notebook-paper') {
    return (
      <div className="h-full flex-1 bg-[#FFFDF5] p-6 sm:p-7 flex flex-col justify-between gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#92400E] bg-[#FEF3C7] px-2.5 py-0.5 rounded-md border border-[#F59E0B]/30">
            <NotebookPen className="w-3 h-3" aria-hidden="true" />
            {deadline.label}
          </span>
          {renderPager()}
        </div>

        <h2 className="text-[18px] font-bold text-[#18181B] tracking-tight">{opportunity.title}</h2>

        <div className="border-t border-dashed border-[#E7DEC8] pt-3 space-y-2">
          {opportunity.requirements.slice(0, 2).map((req) => {
            const done = Boolean(workspace.items[req.id]?.completed);
            return (
              <div key={req.id} className="flex items-center gap-2 text-[12.5px] text-[#3F3F46]">
                <span className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] ${done ? 'bg-[#18181B] border-[#18181B] text-white' : 'border-[#A1A1AA] bg-white'}`}>
                  {done ? '✓' : ''}
                </span>
                <span className={done ? 'line-through text-[#71717A]' : ''}>{req.title}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-[11px] font-mono text-[#71717A]">{completedReqs}/{totalReqs} checked</span>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="rounded-none bg-[#18181B] hover:bg-[#27272A] text-white px-3.5 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>Open Notes &amp; Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 13. SEGMENTED METER */
  if (variant === 'progress-bar-hero') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${urgencyBadgeClass}`}>{deadline.label}</span>
            <span className={`rounded-md px-2 py-0.5 text-[10.5px] font-semibold ${categoryMeta.badgeClasses}`}>{categoryMeta.label}</span>
            <span className="text-[11px] font-medium text-[#71717A]">{scope === 'team' ? 'Team' : 'Solo'}</span>
          </div>
          {renderPager()}
        </div>

        <div className="my-auto py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <h2 className="text-[21px] sm:text-[25px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
            <p className="text-[12.5px] text-[#52525B] truncate">{opportunity.organizerName} · <span className="font-semibold text-[#18181B]">{opportunity.prizePool}</span></p>
          </div>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-2.5 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer">
            <span>Resume Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-[11.5px]">
            <span className="font-semibold text-[#18181B] truncate">{nextIncompleteReq ? `Step ${completedReqs + 1}: ${nextIncompleteReq.title}` : 'All steps done'}</span>
            <span className="font-mono text-[#52525B]">{completedReqs}/{totalReqs} ready</span>
          </div>
          <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${Math.max(1, totalReqs)}, minmax(0, 1fr))` }}>
            {opportunity.requirements.map((req) => {
              const done = Boolean(workspace.items[req.id]?.completed);
              return (
                <button
                  key={req.id}
                  type="button"
                  title={req.title}
                  onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
                  className={`h-2.5 rounded-sm transition-colors cursor-pointer ${done ? 'bg-[#7D0D42]' : 'bg-[#E4E4E7] hover:bg-[#D4D4D8]'}`}
                />
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  /* 14. BERRY RIBBON */
  if (variant === 'berry-accent') {
    return (
      <div className="h-full flex-1 flex bg-[#FDF2F7]/65">
        <div className="w-3 bg-[#7D0D42] shrink-0" aria-hidden="true" />
        <div className="flex-1 p-6 sm:p-7 flex flex-col justify-between gap-3.5 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#7D0D42]">
              {deadline.label} · {categoryMeta.label} · {scope === 'team' ? 'Team' : 'Solo'}
            </span>
            {renderPager()}
          </div>
          <div className="my-auto py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
              <p className="text-[12.5px] text-[#52525B] truncate">{opportunity.organizerName} · {opportunity.prizePool}</p>
            </div>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="rounded-none bg-[#7D0D42] hover:bg-[#610933] text-white px-4 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer">
              <span>Resume Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white border border-[#FBA1B9]/50 px-3.5 py-2.5 text-[12px] text-[#18181B]">
            <span className="truncate"><strong className="text-[#7D0D42]">Next up:</strong> {nextIncompleteReq ? nextIncompleteReq.title : 'Ready to submit'}</span>
            <span className="font-mono text-[11px] font-semibold text-[#7D0D42] shrink-0">{completedReqs}/{totalReqs} ready</span>
          </div>
        </div>
      </div>
    );
  }

  /* 15. TABBED FILE */
  if (variant === 'folder-tabs') {
    const tabs: Array<{ id: typeof folderTab; label: string; target: string }> = [
      { id: 'overview', label: 'Overview', target: '' },
      { id: 'brief', label: 'Brief', target: '?tab=tasks_deadlines' },
      { id: 'ideas', label: 'Ideas', target: '?tab=ideas' },
      { id: 'pitch', label: 'Pitch', target: '?tab=pitch_documents' },
    ];
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E4E4E7] pb-2.5">
          <div className="flex items-center gap-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFolderTab(t.id)}
                className={`px-3 py-1 rounded-lg text-[11.5px] font-semibold transition-colors cursor-pointer ${folderTab === t.id ? 'bg-[#09090B] text-white' : 'text-[#52525B] hover:bg-[#F4F4F6]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {renderPager()}
        </div>

        <div className="my-auto py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#7D0D42] shrink-0" aria-hidden="true" />
              <h2 className="text-[20px] sm:text-[23px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
            </div>
            <p className="text-[13px] text-[#52525B] truncate">
              {folderTab === 'overview' && `${opportunity.organizerName} · ${opportunity.prizePool}`}
              {folderTab === 'brief' && (nextIncompleteReq ? `Next requirement: ${nextIncompleteReq.title}` : 'All requirements marked ready')}
              {folderTab === 'ideas' && (workspace.selectedIdeaId ? 'Project angle selected in Idea Lab' : 'Open Idea Lab to generate & evaluate angles')}
              {folderTab === 'pitch' && (workspace.slideDeck?.slides?.length ? `${workspace.slideDeck.slides.length} slides ready for rehearsal` : 'Draft your deck or attach your GitHub repo')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workspaces/${opportunity.id}${tabs.find((t) => t.id === folderTab)?.target ?? ''}`)}
            className="btn-tactile-primary px-4 py-2.5 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 self-start cursor-pointer"
          >
            <span>Open {tabs.find((t) => t.id === folderTab)?.label}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#F4F4F6] text-[11.5px]">
          <span className="font-mono font-semibold text-[#7D0D42]">{deadline.label}</span>
          <span className="font-mono text-[#52525B]">{completedReqs}/{totalReqs} ready · {openTasksCount} open tasks</span>
        </div>
      </div>
    );
  }

  /* 16. STAKES FIRST */
  if (variant === 'prize-spotlight') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#ECFDF5] border border-[#92D0A9] text-[#065F46] px-3 py-1 text-[12px] font-bold">
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            {opportunity.prizePool}
          </span>
          <div className="flex items-center gap-2">
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold ${urgencyBadgeClass}`}>{deadline.label}</span>
            {renderPager()}
          </div>
        </div>
        <div className="my-auto py-1 space-y-1.5">
          <h2 className="text-[22px] sm:text-[25px] font-extrabold text-[#18181B] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
          <p className="text-[13px] text-[#52525B] truncate">
            {opportunity.organizerName} · Next: <strong className="text-[#18181B] font-semibold">{nextIncompleteReq ? nextIncompleteReq.title : 'Ready to submit'}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F4F4F6]">
          <div className="flex items-center gap-2">
            <span className="text-[11.5px] font-mono font-semibold text-[#18181B]">{completedReqs}/{totalReqs} ready</span>
            <div className="w-24 h-1.5 rounded-full bg-[#E4E4E7] overflow-hidden">
              <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-[#065F46]" />
            </div>
          </div>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-4 py-2 rounded-none text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>Go for it</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 17. ZEN FOCUS */
  if (variant === 'zen-minimal') {
    return (
      <div className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[12px] font-mono text-[#71717A]">{deadline.label} · {opportunity.organizerName}</span>
          {renderPager()}
        </div>
        <div className="my-auto py-1 space-y-2">
          <h2 className="text-[22px] sm:text-[26px] font-bold text-[#18181B] tracking-[-0.025em] leading-[1.15]">{opportunity.title}</h2>
          <p className="text-[13.5px] text-[#52525B] truncate">
            {nextIncompleteReq ? `Continue with ${nextIncompleteReq.title}` : 'Everything is marked ready for submission.'}
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F4F4F6]">
          <div className="flex items-center gap-3 text-[12px] font-medium text-[#52525B]">
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)} className="hover:text-[#18181B] cursor-pointer">Brief ({completedReqs}/{totalReqs})</button>
            <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)} className="hover:text-[#18181B] cursor-pointer">Idea Lab</button>
            <span aria-hidden="true" className="text-[#D4D4D8]">·</span>
            <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)} className="hover:text-[#18181B] cursor-pointer">Pitch</button>
          </div>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="inline-flex items-center gap-2 rounded-none bg-[#18181B] hover:bg-[#27272A] text-white px-5 py-2 text-xs font-semibold transition-colors cursor-pointer">
            <span>Continue building</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 18. BLUEPRINT SPEC */
  if (variant === 'blueprint-spec') {
    return (
      <div className="h-full flex-1 bg-[#F0F7FF] p-6 sm:p-7 flex flex-col justify-between gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-[#1D4ED8]">
            SPEC // {categoryMeta.label.toUpperCase()} · {shortCountdown.toUpperCase()}
          </span>
          {renderPager()}
        </div>
        <div className="my-auto py-1 space-y-2">
          <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#0F172A] tracking-[-0.02em] leading-[1.15]">{opportunity.title}</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1 text-[11px] font-mono text-[#1E3A8A]">
            <div className="border-s-2 border-[#2563EB]/45 ps-2 truncate">HOST: {opportunity.organizerName}</div>
            <div className="border-s-2 border-[#2563EB]/45 ps-2 truncate">PRIZE: {opportunity.prizePool}</div>
            <div className="border-s-2 border-[#2563EB]/45 ps-2 truncate col-span-2 sm:col-span-1">
              NEXT: {nextIncompleteReq ? nextIncompleteReq.title : 'SUBMIT'}
            </div>
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-dashed border-[#2563EB]/30 pt-3">
          <span className="text-[12px] font-mono text-[#1E3A8A]">
            {completedReqs}/{totalReqs} REQS · {openTasksCount} TASKS
          </span>
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="rounded-none bg-[#1D4ED8] hover:bg-[#1E40AF] text-white px-4 py-2 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer">
            <span>Open Blueprint</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    );
  }

  /* 19. SOFT AURA (16-palette explorer) */
  if (variant === 'gradient-bloom') {
    const palette =
      AURA_PALETTE_OPTIONS.find((p) => p.id === auraPalette) ?? AURA_PALETTE_OPTIONS[0];
    const isDarkAura = Boolean(palette.isDark);

    return (
      <div
        className="h-full flex-1 p-6 sm:p-7 flex flex-col justify-between gap-4 transition-[background] duration-300"
        style={{ background: palette.background }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full backdrop-blur px-3 py-1 text-[11.5px] font-bold border ${isDarkAura
                ? 'bg-white/10 text-white border-white/15'
                : 'bg-white/90 text-[#18181B] border-black/10'
                }`}
            >
              <Sparkles
                className="w-3.5 h-3.5"
                style={{ color: palette.accentColor }}
                aria-hidden="true"
              />
              {deadline.label}
            </span>
            <span
              className={`rounded-full backdrop-blur px-2.5 py-1 text-[11px] font-semibold border ${isDarkAura
                ? 'bg-white/10 text-white/80 border-white/10'
                : 'bg-white/75 text-[#52525B] border-black/5'
                }`}
            >
              {categoryMeta.label} · {scope === 'team' ? 'Team' : 'Solo'}
            </span>
          </div>
          {renderPager(isDarkAura)}
        </div>

        <div className="my-auto py-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 space-y-1.5">
            <h2
              className={`text-[22px] sm:text-[26px] font-extrabold tracking-[-0.025em] leading-[1.15] ${isDarkAura ? 'text-white' : 'text-[#18181B]'
                }`}
            >
              {opportunity.title}
            </h2>
            <p
              className={`text-[13px] font-medium truncate ${isDarkAura ? 'text-white/70' : 'text-[#52525B]'
                }`}
            >
              {opportunity.organizerName} ·{' '}
              <span className={`font-semibold ${isDarkAura ? 'text-white' : 'text-[#18181B]'}`}>
                {opportunity.prizePool}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(`/workspaces/${opportunity.id}`)}
            className={`px-5 py-2.5 rounded-none text-xs font-bold inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center transition-all active:scale-[0.97] cursor-pointer ${palette.ctaBgClass}`}
          >
            <span>Resume Space</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div
          className={`flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t ${isDarkAura ? 'border-white/15' : 'border-black/10'
            }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`text-[11.5px] font-mono font-bold shrink-0 ${isDarkAura ? 'text-white' : 'text-[#18181B]'
                }`}
            >
              {completedReqs}/{totalReqs} ready
            </span>
            <span
              className={`text-[12px] truncate ${isDarkAura ? 'text-white/70' : 'text-[#52525B]'
                }`}
            >
              {nextIncompleteReq ? `Next: ${nextIncompleteReq.title}` : 'Ready to submit'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${isDarkAura
                ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                : 'bg-white/85 hover:bg-white border-black/10 text-[#18181B]'
                }`}
            >
              Brief
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${isDarkAura
                ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                : 'bg-white/85 hover:bg-white border-black/10 text-[#18181B]'
                }`}
            >
              Idea Lab
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)}
              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${isDarkAura
                ? 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
                : 'bg-white/85 hover:bg-white border-black/10 text-[#18181B]'
                }`}
            >
              Pitch &amp; Repo
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 22. EVENT PHOTO: Full-bleed opportunity photo with dark scrim & white typography */
  if (variant === 'event-backdrop') {
    const showPhoto = Boolean(opportunity.bannerUrl && failedBannerUrl !== opportunity.bannerUrl);

    return (
      <div className="relative h-full flex-1 overflow-hidden bg-[#18181B] text-white p-6 sm:p-7 flex flex-col justify-between gap-4">
        {/* Background Event Photo or Dark Mesh Fallback */}
        {showPhoto ? (
          <img
            src={opportunity.bannerUrl}
            alt=""
            aria-hidden="true"
            onError={() => setFailedBannerUrl(opportunity.bannerUrl ?? null)}
            className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
          />
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 20% 25%, rgba(125,13,66,0.55), transparent 55%), radial-gradient(circle at 85% 75%, rgba(59,130,246,0.45), transparent 55%), #141418',
            }}
          />
        )}

        {/* Legibility Scrim Overlay */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(100deg, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.72) 52%, rgba(9,9,11,0.52) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35"
        />

        {/* Foreground Content in White */}
        <div className="relative z-10 flex items-center justify-between gap-4 min-w-0">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/45 backdrop-blur-md border border-white/20 px-3 py-1 text-[11px] font-mono font-bold text-white">
              <span className="w-2 h-2 rounded-full bg-[#FBA1B9]" aria-hidden="true" />
              {deadline.label}
            </span>
            <span className="rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold text-white/95 truncate">
              {categoryMeta.label} · {opportunity.organizerName}
            </span>
          </div>
          {renderPager(true)}
        </div>

        <div className="relative z-10 my-auto py-1 space-y-2 min-w-0">
          <h2 className="text-[22px] sm:text-[26px] font-extrabold text-white tracking-[-0.025em] leading-[1.15] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]">
            {opportunity.title}
          </h2>
          <p className="text-[13px] font-medium text-white/90 truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
            <strong className="font-bold text-white">{opportunity.prizePool}</strong> ·{' '}
            {nextIncompleteReq ? `Next: ${nextIncompleteReq.title}` : 'Ready to submit'}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}`)}
              className="rounded-none bg-white hover:bg-[#F4F4F5] text-[#09090B] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
            >
              <span>Resume Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <div className="hidden sm:flex items-center gap-2 text-[11.5px] font-mono text-white/85">
              <span>{completedReqs}/{totalReqs} ready</span>
              <div className="w-16 h-1.5 rounded-full bg-white/25 overflow-hidden">
                <div style={{ width: `${progressPct}%` }} className="h-full rounded-full bg-white" />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
              className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
            >
              Brief
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)}
              className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
            >
              Idea Lab
            </button>
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)}
              className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
            >
              Pitch &amp; Repo
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 21 & 23. PINK SPINE & PINK + PHOTO (shared left spine helper) */
  if (variant === 'pink-spine' || variant === 'pink-spine-photo') {
    const spineSpec =
      SPINE_COLOR_OPTIONS.find((c) => c.id === spineColor) ?? SPINE_COLOR_OPTIONS[0];
    const spineInk = spineSpec.isDark ? '#FFFFFF' : '#09090B';
    const spineTrack = spineSpec.isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(9, 9, 11, 0.16)';

    const pinkSpineColumn = (
      <div
        style={{ backgroundColor: spineSpec.bg }}
        className={`sm:w-[23.5%] sm:min-w-[168px] sm:max-w-[206px] border-b sm:border-b-0 sm:border-e p-5 sm:px-5 sm:py-6 flex sm:flex-col justify-between gap-3 shrink-0 transition-colors duration-200 ${spineSpec.isDark ? 'border-white/15 text-white' : 'border-[#09090B]/20 text-[#09090B]'
          }`}
      >
        <div className="sm:my-auto flex flex-col items-center justify-center gap-2">
          <div className="relative w-[108px] h-[108px] flex items-center justify-center">
            {renderElapsedDialSvg(spineInk, spineTrack, spineSpec.isDark, spineSpec.bg)}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
              <span
                className={`text-[24px] font-black font-mono tracking-tight leading-none tabular-nums ${spineSpec.isDark ? 'text-white' : 'text-[#09090B]'
                  }`}
              >
                {shortCountdown.toUpperCase()}
              </span>
              <span
                className={`text-[9px] font-extrabold uppercase tracking-widest mt-1 ${spineSpec.isDark ? 'text-white/75' : 'text-[#09090B]/70'
                  }`}
              >
                {deadline.urgency === 'past' ? 'closed' : 'left'}
              </span>
            </div>
          </div>
          <span
            className={`text-[10.5px] font-mono font-semibold ${spineSpec.isDark ? 'text-white/75' : 'text-[#09090B]/75'
              }`}
          >
            {elapsedPct}% elapsed
          </span>
        </div>

        <div
          className={`hidden sm:block pt-3 border-t space-y-2 ${spineSpec.isDark ? 'border-white/15' : 'border-[#09090B]/15'
            }`}
        >
          <div
            className={`flex items-center justify-between text-[11px] font-bold ${spineSpec.isDark ? 'text-white' : 'text-[#09090B]'
              }`}
          >
            <span>Ready</span>
            <span className="font-mono">
              {completedReqs}/{totalReqs}
            </span>
          </div>
          <div
            className={`h-2 w-full rounded-full overflow-hidden ${spineSpec.isDark ? 'bg-white/20' : 'bg-[#09090B]/15'
              }`}
          >
            <div
              style={{ width: `${progressPct}%` }}
              className={`h-full rounded-full transition-all duration-300 ${spineSpec.isDark ? 'bg-white' : 'bg-[#09090B]'
                }`}
            />
          </div>
        </div>
      </div>
    );

    if (variant === 'pink-spine-photo') {
      const showPhoto = Boolean(opportunity.bannerUrl && failedBannerUrl !== opportunity.bannerUrl);

      return (
        <div className="h-full flex-1 flex flex-col sm:flex-row items-stretch">
          {pinkSpineColumn}

          <div className="relative flex-1 overflow-hidden bg-[#18181B] text-white p-6 sm:ps-8 sm:pe-7 sm:py-7 flex flex-col justify-between gap-4 min-w-0">
            {showPhoto ? (
              <img
                src={opportunity.bannerUrl}
                alt=""
                aria-hidden="true"
                onError={() => setFailedBannerUrl(opportunity.bannerUrl ?? null)}
                className="absolute inset-0 w-full h-full object-cover object-center scale-[1.03]"
              />
            ) : (
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 20% 25%, rgba(125,13,66,0.55), transparent 55%), radial-gradient(circle at 85% 75%, rgba(59,130,246,0.45), transparent 55%), #141418',
                }}
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(105deg, rgba(9,9,11,0.88) 0%, rgba(9,9,11,0.70) 55%, rgba(9,9,11,0.50) 100%)',
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30"
            />

            {/* Headerless top-to-middle: Title paired directly with top-right pager */}
            <div className="relative z-10 flex items-start justify-between gap-4 min-w-0">
              <h2 className="text-[23px] sm:text-[27px] font-extrabold text-white tracking-[-0.025em] leading-[1.12] drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)] min-w-0 flex-1">
                {opportunity.title}
              </h2>
              {renderPager(true)}
            </div>

            <div className="relative z-10 my-auto py-1 space-y-1.5 min-w-0">
              <p className="text-[13.5px] font-semibold text-white truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
                {opportunity.organizerName} · {opportunity.prizePool}
              </p>
              <p className="text-[12.5px] text-white/80 truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.45)]">
                {nextIncompleteReq
                  ? `Next up: ${nextIncompleteReq.title}`
                  : 'All requirements ready to submit'}
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/20">
              <button
                type="button"
                onClick={() => navigate(`/workspaces/${opportunity.id}`)}
                className="rounded-none bg-white hover:bg-[#F4F4F5] text-[#09090B] px-5 py-2.5 text-xs font-bold inline-flex items-center gap-1.5 transition-all active:scale-[0.97] cursor-pointer"
              >
                <span>Resume Space</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
                  className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
                >
                  Brief
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)}
                  className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
                >
                  Idea Lab
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)}
                  className="rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/20 px-2.5 py-1.5 text-[11.5px] font-semibold text-white transition-colors cursor-pointer"
                >
                  Pitch &amp; Repo
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="h-full flex-1 flex flex-col sm:flex-row items-stretch">
        {pinkSpineColumn}

        <div className="flex-1 p-6 sm:ps-8 sm:pe-7 sm:py-7 flex flex-col justify-between gap-4 min-w-0">
          <div className="flex items-center justify-between gap-4 min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#71717A] truncate min-w-0 flex-1">
              {categoryMeta.label} · {opportunity.organizerName}
            </span>
            {renderPager()}
          </div>

          <div className="my-auto py-1 space-y-2 min-w-0">
            <h2 className="text-[21px] sm:text-[24px] font-extrabold text-[#18181B] tracking-[-0.025em] leading-[1.15]">
              {opportunity.title}
            </h2>
            <p className="text-[13px] font-semibold text-[#18181B] truncate">
              {opportunity.prizePool}
            </p>
            <p className="text-[12.5px] text-[#52525B] truncate">
              {nextIncompleteReq ? `Next up: ${nextIncompleteReq.title}` : 'All requirements ready to submit'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-[#F4F4F6]">
            <button
              type="button"
              onClick={() => navigate(`/workspaces/${opportunity.id}`)}
              className="btn-tactile-primary px-5 py-2.5 rounded-none text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Resume Space</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => navigate(`/workspaces/${opportunity.id}?tab=tasks_deadlines`)}
                className="rounded-lg border border-[#E4E4E7] bg-white hover:border-[#09090B] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer"
              >
                Brief
              </button>
              <button
                type="button"
                onClick={() => navigate(`/workspaces/${opportunity.id}?tab=ideas`)}
                className="rounded-lg border border-[#E4E4E7] bg-white hover:border-[#09090B] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer"
              >
                Idea Lab
              </button>
              <button
                type="button"
                onClick={() => navigate(`/workspaces/${opportunity.id}?tab=pitch_documents`)}
                className="rounded-lg border border-[#E4E4E7] bg-white hover:border-[#09090B] px-2.5 py-1.5 text-[11.5px] font-semibold text-[#18181B] transition-colors cursor-pointer"
              >
                Pitch &amp; Repo
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* 20. URGENT STACK */
  const upcomingOthers = allEntries.filter((e) => e.workspace.id !== workspace.id).slice(0, 2);
  return (
    <div className="h-full flex-1 p-5 sm:p-6 flex flex-col justify-between gap-3">
      <div className="rounded-xl border border-[#18181B]/35 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-mono font-semibold ${urgencyBadgeClass}`}>{deadline.label}</span>
            <span className="text-[11px] font-mono text-[#71717A]">{completedReqs}/{totalReqs} ready</span>
          </div>
          <h2 className="text-[16px] font-bold text-[#18181B] truncate">{opportunity.title}</h2>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {renderPager()}
          <button type="button" onClick={() => navigate(`/workspaces/${opportunity.id}`)} className="btn-tactile-primary px-3.5 py-1.5 rounded-none text-xs font-semibold inline-flex items-center gap-1 cursor-pointer">
            <span>Resume</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {upcomingOthers.length > 0 && (
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#71717A] block px-1">Up next by deadline</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {upcomingOthers.map((other) => {
              const rel = getRelativeDeadline(other.opportunity.applicationDeadline);
              return (
                <button
                  key={other.workspace.id}
                  type="button"
                  onClick={() => onSelectSpace(other.workspace.id)}
                  className="text-start rounded-xl bg-[#FAFAFB] hover:bg-white border border-[#E4E4E7] hover:border-[#09090B] px-3 py-2 flex items-center justify-between gap-2 transition-colors cursor-pointer"
                >
                  <span className="text-[12px] font-semibold text-[#18181B] truncate">{other.opportunity.title}</span>
                  <span className="text-[10.5px] font-mono text-[#71717A] shrink-0">{rel.label.replace('Closes in ', '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
