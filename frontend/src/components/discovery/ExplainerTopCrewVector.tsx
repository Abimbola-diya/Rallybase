import React, { useId, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

export type ToolAccentShape =
  | 'sparkle-4'
  | 'half-fan'
  | 'burst-8'
  | 'sun-splat'
  | 'asterisk'
  | 'semi-dome';

const TOOL_SHAPE_BY_ID: Record<string, ToolAccentShape> = {
  'idea-lab': 'sparkle-4',
  spaces: 'half-fan',
  'slide-deck': 'burst-8',
  'demo-studio': 'sun-splat',
  'pitch-coach': 'asterisk',
  'proposal-ai': 'semi-dome',
  'team-finder': 'sparkle-4',
  community: 'half-fan',
};

export function resolveToolAccentShape(toolId: string): ToolAccentShape {
  return TOOL_SHAPE_BY_ID[toolId] ?? 'burst-8';
}

/**
 * Renders one of the 6 distinct geometric/organic side vector marks for the
 * selected tool pill and detail card header, colored to match the active theme.
 */
export const ToolAccentVector: React.FC<{
  shape: ToolAccentShape;
  fill: string;
  className?: string;
}> = ({ shape, fill, className = 'w-5 h-5' }) => {
  switch (shape) {
    case 'asterisk':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <g transform="rotate(-7 12 12)" fill={fill}>
            <rect x="10.05" y="2.1" width="3.9" height="10.8" rx="0.35" />
            <rect x="10.05" y="2.1" width="3.9" height="10.8" rx="0.35" transform="rotate(72 12 12)" />
            <rect x="10.05" y="2.1" width="3.9" height="10.8" rx="0.35" transform="rotate(144 12 12)" />
            <rect x="10.05" y="2.1" width="3.9" height="10.8" rx="0.35" transform="rotate(216 12 12)" />
            <rect x="10.05" y="2.1" width="3.9" height="10.8" rx="0.35" transform="rotate(288 12 12)" />
          </g>
        </svg>
      );

    case 'half-fan':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <g fill={fill}>
            <rect x="2.2" y="5.5" width="19.6" height="4.2" rx="0.35" />
            <rect x="9.9" y="8.2" width="4.2" height="10.6" rx="0.35" />
            <rect
              x="9.9"
              y="8.4"
              width="4.2"
              height="9.8"
              rx="0.35"
              transform="rotate(44 12 9.4)"
            />
            <rect
              x="9.9"
              y="8.4"
              width="4.2"
              height="9.8"
              rx="0.35"
              transform="rotate(-44 12 9.4)"
            />
          </g>
        </svg>
      );

    case 'sun-splat':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <circle cx="12" cy="12" r="4.2" fill={fill} />
          <g stroke={fill} strokeWidth="2.15" strokeLinecap="round">
            <line x1="12" y1="12" x2="12.5" y2="3.2" />
            <line x1="12" y1="12" x2="17.8" y2="4.6" />
            <line x1="12" y1="12" x2="21.0" y2="9.4" />
            <line x1="12" y1="12" x2="20.6" y2="13.8" />
            <line x1="12" y1="12" x2="18.2" y2="17.4" />
            <line x1="12" y1="12" x2="15.0" y2="19.8" />
            <line x1="12" y1="12" x2="10.4" y2="20.8" />
            <line x1="12" y1="12" x2="6.0" y2="19.2" />
            <line x1="12" y1="12" x2="3.8" y2="15.4" />
            <line x1="12" y1="12" x2="2.8" y2="10.8" />
            <line x1="12" y1="12" x2="4.6" y2="6.2" />
            <line x1="12" y1="12" x2="7.8" y2="3.4" />
          </g>
        </svg>
      );

    case 'sparkle-4':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M12 1.8 C13.2 8.4 15.6 10.8 22.2 12 C15.6 13.2 13.2 15.6 12 22.2 C10.8 15.6 8.4 13.2 1.8 12 C8.4 10.8 10.8 8.4 12 1.8 Z"
            fill={fill}
          />
        </svg>
      );

    case 'semi-dome':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path d="M2.2 16.8 A9.8 9.8 0 0 1 21.8 16.8 Z" fill={fill} />
        </svg>
      );

    case 'burst-8':
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
          <path
            d="M 12.00 1.20 C 13.85 1.20, 13.41 5.06, 14.66 5.58 C 15.91 6.10, 18.33 3.06, 19.64 4.36 C 20.94 5.67, 17.90 8.09, 18.42 9.34 C 18.94 10.59, 22.80 10.15, 22.80 12.00 C 22.80 13.85, 18.94 13.41, 18.42 14.66 C 17.90 15.91, 20.94 18.33, 19.64 19.64 C 18.33 20.94, 15.91 17.90, 14.66 18.42 C 13.41 18.94, 13.85 22.80, 12.00 22.80 C 10.15 22.80, 10.59 18.94, 9.34 18.42 C 8.09 17.90, 5.67 20.94, 4.36 19.64 C 3.06 18.33, 6.10 15.91, 5.58 14.66 C 5.06 13.41, 1.20 13.85, 1.20 12.00 C 1.20 10.15, 5.06 10.59, 5.58 9.34 C 6.10 8.09, 3.06 5.67, 4.36 4.36 C 5.67 3.06, 8.09 6.10, 9.34 5.58 C 10.59 5.06, 10.15 1.20, 12.00 1.20 Z"
            fill={fill}
          />
        </svg>
      );
  }
};

export type ExplainerThemeVariant =
  | 'navy-cream'
  | 'panel-match'
  | 'sky-navy'
  | 'blush-plum'
  | 'ochre-navy'
  | 'mint-cream'
  | 'midnight-navy'
  | 'warm-paper';

export const EXPLAINER_THEME_OPTIONS: ReadonlyArray<{
  id: ExplainerThemeVariant;
  label: string;
  swatch: string;
  hint: string;
}> = [
  {
    id: 'navy-cream',
    label: 'Cream + Black',
    swatch: 'linear-gradient(135deg, #09090B 50%, #FAECC4 50%)',
    hint: 'Crisp black sidebar selection with Panel 5 Buttercream',
  },
  {
    id: 'panel-match',
    label: 'Frieze Sync',
    swatch: 'conic-gradient(#9EC6E7, #9A529C, #19294F, #FBA1B9, #FAECC4, #9EC6E7)',
    hint: 'Black selection with accent + detail card cycling the 5 panel palettes',
  },
  {
    id: 'sky-navy',
    label: 'Sky + Black',
    swatch: 'linear-gradient(135deg, #09090B 50%, #9EC6E7 50%)',
    hint: 'Crisp black selection with Panel 1 Sky Blue',
  },
  {
    id: 'blush-plum',
    label: 'Blush + Black',
    swatch: 'linear-gradient(135deg, #09090B 50%, #FBA1B9 50%)',
    hint: 'Crisp black selection with Panel 4 Blush Pink',
  },
  {
    id: 'ochre-navy',
    label: 'Ochre + Black',
    swatch: 'linear-gradient(135deg, #09090B 50%, #ECA741 50%)',
    hint: 'Crisp black selection with Owl Warm Ochre',
  },
  {
    id: 'mint-cream',
    label: 'Mint + Black',
    swatch: 'linear-gradient(135deg, #09090B 50%, #92D0A9 50%)',
    hint: 'Crisp black selection with Panel 5 Mint',
  },
  {
    id: 'midnight-navy',
    label: 'Midnight Navy',
    swatch: 'linear-gradient(135deg, #09090B 50%, #19294F 50%)',
    hint: 'Crisp black selection with Panel 3 Midnight Navy card',
  },
  {
    id: 'warm-paper',
    label: 'Soft Paper',
    swatch: 'linear-gradient(135deg, #09090B 50%, #FAF3DF 50%)',
    hint: 'Crisp black selection with quiet buttercream paper',
  },
];

export interface ExplainerThemeTokens {
  selectedRowClass: string;
  selectedRowStyle?: React.CSSProperties;
  selectedAccentColor: string;
  selectedBadgeClass: string;
  unselectedRowClass: string;
  headingClass: string;
  detailCardStyle: React.CSSProperties;
  detailCardClass: string;
  detailBurstFill: string;
  detailLabelClass: string;
  detailBodyClass: string;
  detailDividerClass: string;
  detailChipClass: string;
  ctaButtonClass: string;
  ctaButtonStyle?: React.CSSProperties;
}

const FRIEZE_SYNC_SLOTS: ReadonlyArray<{
  accent: string;
  cardBg: string;
}> = [
  { accent: '#9EC6E7', cardBg: '#9EC6E7' },
  { accent: '#D8B4E2', cardBg: '#EAD2EC' },
  { accent: '#ECA741', cardBg: '#FAECC4' },
  { accent: '#FBA1B9', cardBg: '#FBA1B9' },
  { accent: '#92D0A9', cardBg: '#CBEAD6' },
];

const THEME_VECTOR_ACCENTS: Record<
  Exclude<ExplainerThemeVariant, 'panel-match'>,
  readonly string[]
> = {
  // Cream + Black: warm cream, ochre, mint, sky, apricot, blush
  'navy-cream': ['#FAECC4', '#ECA741', '#92D0A9', '#9EC6E7', '#F58853', '#FBA1B9', '#92D0A9', '#ECA741'],
  // Sky + Black: sky, cornflower, mint, cream, butter-yellow, ice-blue
  'sky-navy': ['#9EC6E7', '#7CB2EB', '#92D0A9', '#FAECC4', '#FEC827', '#B8D8F8', '#7CB2EB', '#92D0A9'],
  // Blush + Black: distinct crew palette per tool (blush, coral, sky, mint, cream, ochre, plum, gold)
  'blush-plum': ['#FBA1B9', '#F58853', '#9EC6E7', '#92D0A9', '#FAECC4', '#ECA741', '#D896E0', '#FEC827'],
  // Ochre + Black: ochre, terracotta, gold, sage-mint, cream, burnt-apricot
  'ochre-navy': ['#ECA741', '#F58853', '#FEC827', '#92D0A9', '#FAECC4', '#F29D63', '#FEC827', '#92D0A9'],
  // Mint + Black: mint, sky, cream, bowtie-pink, seafoam, pistachio
  'mint-cream': ['#92D0A9', '#9EC6E7', '#FAECC4', '#FC9BB5', '#6FD4B8', '#B7E4C7', '#9EC6E7', '#FC9BB5'],
  // Midnight Navy: sky, buttercream, ochre, blush, mint, orchid
  'midnight-navy': ['#9EC6E7', '#FAECC4', '#ECA741', '#FBA1B9', '#92D0A9', '#D8B4E2', '#ECA741', '#9EC6E7'],
  // Soft Paper: muted 5-panel vector tints
  'warm-paper': ['#FAECC4', '#9EC6E7', '#FBA1B9', '#92D0A9', '#ECA741', '#D8B4E2', '#9EC6E7', '#FBA1B9'],
};

const BLACK_SELECTED_ROW = 'bg-[#09090B] text-white shadow-[0_6px_18px_rgba(9,9,11,0.14)]';
const NEUTRAL_UNSELECTED_ROW = 'bg-[#FAFAFB] text-[#18181B] hover:bg-[#F3F3F6] border border-[#EEEEF2]';

export function resolveExplainerTheme(
  theme: ExplainerThemeVariant,
  selectedToolIndex: number,
  isDarkSurface: boolean
): ExplainerThemeTokens {
  if (isDarkSurface) {
    return {
      selectedRowClass: 'bg-white text-[#18181B]',
      selectedAccentColor: '#18181B',
      selectedBadgeClass: 'bg-black/10 text-[#18181B]',
      unselectedRowClass: 'bg-white/[0.05] text-[#E4E4E7] hover:bg-white/[0.09] border border-white/10',
      headingClass: 'text-white',
      detailCardStyle: { backgroundColor: '#FAECC4', color: '#09090B' },
      detailCardClass: 'border border-black/15',
      detailBurstFill: '#09090B',
      detailLabelClass: 'text-[#09090B]/75',
      detailBodyClass: 'text-[#09090B]',
      detailDividerClass: 'border-black/10',
      detailChipClass: 'bg-black/[0.08] text-[#09090B]',
      ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
    };
  }

  if (theme === 'panel-match') {
    const slot = FRIEZE_SYNC_SLOTS[selectedToolIndex % FRIEZE_SYNC_SLOTS.length];
    return {
      selectedRowClass: BLACK_SELECTED_ROW,
      selectedAccentColor: slot.accent,
      selectedBadgeClass: 'bg-white/15 text-white',
      unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
      headingClass: 'text-[#09090B]',
      detailCardStyle: {
        backgroundColor: slot.cardBg,
        color: '#09090B',
      },
      detailCardClass: 'border border-black/10 transition-colors duration-200',
      detailBurstFill: '#09090B',
      detailLabelClass: 'text-[#09090B]/75',
      detailBodyClass: 'text-[#09090B]',
      detailDividerClass: 'border-black/10',
      detailChipClass: 'bg-black/[0.08] text-[#09090B]',
      ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
    };
  }

  const accents = THEME_VECTOR_ACCENTS[theme];
  const toolAccent = accents[selectedToolIndex % accents.length];

  switch (theme) {
    case 'sky-navy':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/10 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/75',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.08] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };

    case 'blush-plum':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/10 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/75',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.08] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };

    case 'ochre-navy':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/10 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/75',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.08] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };

    case 'mint-cream':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/10 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/75',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.08] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };

    case 'midnight-navy':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: '#19294F', color: '#FFFFFF' },
        detailCardClass: 'border border-[#19294F]',
        detailBurstFill: '#FAECC4',
        detailLabelClass: 'text-white/75',
        detailBodyClass: 'text-white',
        detailDividerClass: 'border-white/15',
        detailChipClass: 'bg-white/12 text-white',
        ctaButtonClass: 'bg-[#FAECC4] text-[#19294F] hover:bg-[#F5E2AC]',
      };

    case 'warm-paper':
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/12 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/70',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.07] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };

    case 'navy-cream':
    default:
      return {
        selectedRowClass: BLACK_SELECTED_ROW,
        selectedAccentColor: toolAccent,
        selectedBadgeClass: 'bg-white/15 text-white',
        unselectedRowClass: NEUTRAL_UNSELECTED_ROW,
        headingClass: 'text-[#09090B]',
        detailCardStyle: { backgroundColor: toolAccent, color: '#09090B' },
        detailCardClass: 'border border-black/12 transition-colors duration-200',
        detailBurstFill: '#09090B',
        detailLabelClass: 'text-[#09090B]/75',
        detailBodyClass: 'text-[#09090B]',
        detailDividerClass: 'border-black/10',
        detailChipClass: 'bg-black/[0.08] text-[#09090B]',
        ctaButtonClass: 'bg-[#09090B] text-white hover:bg-[#27272A]',
      };
  }
}

export type ExplainerTopBorderVariant =
  | 'frieze-flush'
  | 'perched-crew'
  | 'marquee-ledge'
  | 'stamped-tabs'
  | 'arch-portals'
  | 'slim-ribbon'
  | 'yellow-mat'
  | 'off';

export const EXPLAINER_TOP_BORDER_OPTIONS: ReadonlyArray<{
  id: ExplainerTopBorderVariant;
  label: string;
  hint: string;
}> = [
  { id: 'frieze-flush', label: 'Comic Frieze', hint: 'Flush 5-panel header inside card' },
  { id: 'perched-crew', label: 'Border Peekers', hint: 'Cutout crew resting on top border' },
  { id: 'marquee-ledge', label: 'Inset Marquee', hint: 'Framed strip straddling top border' },
  { id: 'stamped-tabs', label: '5-Tab Crown', hint: 'Five rounded mascot tabs above border' },
  { id: 'arch-portals', label: 'Arch Cameos', hint: 'Arched cameo windows on top rail' },
  { id: 'slim-ribbon', label: 'Slim Peek', hint: 'Compact eye-level color strip' },
  { id: 'yellow-mat', label: 'Gold Mat', hint: 'Rally gold mat matching What it does' },
  { id: 'off', label: 'None', hint: 'Plain border without vector' },
];

export type MarqueeBoxSizeVariant = 'micro' | 'compact' | 'balanced' | 'wide' | 'full';

export interface MarqueeSizeSpec {
  id: MarqueeBoxSizeVariant;
  label: string;
  hint: string;
  maxWidthClass: string;
  marginTopClass: string;
  topPaddingClass: string;
  viewBox: string;
  aspectClass: string;
  characterScale: number;
  thumbWidth: number;
  thumbHeight: number;
}

export const MARQUEE_SIZE_OPTIONS: ReadonlyArray<MarqueeSizeSpec> = [
  {
    id: 'micro',
    label: 'XS',
    hint: 'Extra compact marquee box (380px)',
    maxWidthClass: 'max-w-[320px] sm:max-w-[380px]',
    marginTopClass: '-mt-[27px] sm:-mt-[34px]',
    topPaddingClass: 'mt-7 sm:mt-8 pt-7 sm:pt-9',
    viewBox: '2 82 1366 172.5',
    aspectClass: 'w-full aspect-[1366/172.5] block',
    characterScale: 0.7,
    thumbWidth: 9,
    thumbHeight: 4.8,
  },
  {
    id: 'compact',
    label: 'S',
    hint: 'Compact marquee box (480px)',
    maxWidthClass: 'max-w-[420px] sm:max-w-[480px]',
    marginTopClass: '-mt-[33px] sm:-mt-[42px]',
    topPaddingClass: 'mt-7 sm:mt-9 pt-8 sm:pt-11',
    viewBox: '2 80 1366 174.5',
    aspectClass: 'w-full aspect-[1366/174.5] block',
    characterScale: 0.73,
    thumbWidth: 12,
    thumbHeight: 5.5,
  },
  {
    id: 'balanced',
    label: 'M',
    hint: 'Balanced marquee box (580px)',
    maxWidthClass: 'max-w-[520px] sm:max-w-[580px]',
    marginTopClass: '-mt-[38px] sm:-mt-[50px]',
    topPaddingClass: 'mt-8 sm:mt-10 pt-10 sm:pt-14',
    viewBox: '2 78 1366 176.5',
    aspectClass: 'w-full aspect-[1366/176.5] block',
    characterScale: 0.76,
    thumbWidth: 15,
    thumbHeight: 6.2,
  },
  {
    id: 'wide',
    label: 'L',
    hint: 'Wide marquee box (740px)',
    maxWidthClass: 'max-w-[660px] sm:max-w-[740px]',
    marginTopClass: '-mt-[42px] sm:-mt-[62px]',
    topPaddingClass: 'mt-8 sm:mt-10 pt-12 sm:pt-16',
    viewBox: '2 72 1366 182.5',
    aspectClass: 'w-full aspect-[1366/182.5] block',
    characterScale: 0.82,
    thumbWidth: 18,
    thumbHeight: 7,
  },
  {
    id: 'full',
    label: 'XL',
    hint: 'Original full-width marquee box (920px)',
    maxWidthClass: 'max-w-[920px]',
    marginTopClass: '-mt-[46px] sm:-mt-[74px]',
    topPaddingClass: 'mt-8 sm:mt-10 pt-14 sm:pt-20',
    viewBox: '2 64 1366 190.5',
    aspectClass: 'w-full aspect-[1366/190.5] block',
    characterScale: 0.9,
    thumbWidth: 22,
    thumbHeight: 7.8,
  },
];

export function resolveMarqueeSizeSpec(size: MarqueeBoxSizeVariant): MarqueeSizeSpec {
  return MARQUEE_SIZE_OPTIONS.find((opt) => opt.id === size) ?? MARQUEE_SIZE_OPTIONS[2];
}

export type MarqueeHoverVariant =
  | 'head-peek'
  | 'card-pop'
  | 'combo-pop'
  | 'accordion'
  | 'tilt-card'
  | 'spotlight-lift';

export const MARQUEE_HOVER_OPTIONS: ReadonlyArray<{
  id: MarqueeHoverVariant;
  label: string;
  hint: string;
}> = [
  { id: 'head-peek', label: 'Mascot Pop', hint: 'Character protrudes out past the top frame' },
  { id: 'card-pop', label: 'Card Pop-Out', hint: 'Hovered sector pops forward as a lifted comic card' },
  { id: 'combo-pop', label: 'Panel + Head', hint: 'Sector card lifts and mascot head breaks above' },
  { id: 'accordion', label: 'Accordion', hint: 'Hovered sector widens smoothly inside the strip' },
  { id: 'tilt-card', label: 'Comic Tilt', hint: 'Hovered sector lifts with a playful tilt and offset shadow' },
  { id: 'spotlight-lift', label: 'Spotlight', hint: 'Mascot enlarges inside a crisp highlight ring without fading neighbors' },
];

const PANEL_COLORS = ['#9EC6E7', '#9A529C', '#19294F', '#FBA1B9', '#FAECC4'] as const;

interface CrewPanelMeta {
  index: 0 | 1 | 2 | 3 | 4;
  bg: string;
  /** Tight viewBox centered on this character for individual tab/arch frames. */
  tightViewBox: string;
  /** Y shift in full-strip coords so every character's baseline rests on y=256.5. */
  baselineOffsetY: number;
}

const CREW_PANELS: ReadonlyArray<CrewPanelMeta> = [
  { index: 0, bg: '#9EC6E7', tightViewBox: '50 86 202 170', baselineOffsetY: 0.4 },
  { index: 1, bg: '#9A529C', tightViewBox: '311 76 204 180.4', baselineOffsetY: 0.07 },
  { index: 2, bg: '#19294F', tightViewBox: '582 84 204 171.8', baselineOffsetY: 0.69 },
  { index: 3, bg: '#FBA1B9', tightViewBox: '865 82 204 173', baselineOffsetY: 1.47 },
  { index: 4, bg: '#FAECC4', tightViewBox: '1128 82 204 174.4', baselineOffsetY: 0.03 },
];

const CREW_CHARACTER_ANCHORS: ReadonlyArray<{ cx: number; cy: number }> = [
  { cx: 152, cy: 255 },
  { cx: 411, cy: 255 },
  { cx: 684, cy: 255 },
  { cx: 967, cy: 255 },
  { cx: 1230, cy: 255 },
];

/**
 * Renders the 5 vector characters (and optionally their 5 colored comic panels).
 */
const CrewVectorArtwork: React.FC<{
  viewBox: string;
  preserveAspectRatio?: string;
  showBackdrop?: boolean;
  alignBaselines?: boolean;
  characterScale?: number;
  panelIndex?: 0 | 1 | 2 | 3 | 4;
  style?: React.CSSProperties;
  className?: string;
}> = ({
  viewBox,
  preserveAspectRatio = 'xMidYMid meet',
  showBackdrop = true,
  alignBaselines = false,
  characterScale = 1,
  panelIndex,
  style,
  className = 'w-full h-auto block',
}) => {
  const uid = useId().replace(/:/g, '');
  const clip0Id = `crew-clip0-${uid}`;
  const clip1Id = `crew-clip1-${uid}`;
  const clip2Id = `crew-clip2-${uid}`;
  const baselineClipId = `crew-base-${uid}`;
  const showPanel = (idx: 0 | 1 | 2 | 3 | 4) => panelIndex === undefined || panelIndex === idx;

  const shift = (idx: 0 | 1 | 2 | 3 | 4) =>
    alignBaselines ? `translate(0 ${CREW_PANELS[idx].baselineOffsetY})` : undefined;

  const scaleChar = (idx: 0 | 1 | 2 | 3 | 4) => {
    if (characterScale === 1) return undefined;
    const { cx, cy } = CREW_CHARACTER_ANCHORS[idx];
    return `translate(${cx} ${cy}) scale(${characterScale}) translate(${-cx} ${-cy})`;
  };

  return (
    <svg
      viewBox={viewBox}
      preserveAspectRatio={preserveAspectRatio}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      style={style}
      className={className}
    >
      <defs>
        <clipPath id={clip0Id}>
          <rect width="278.836" height="254.142" fill="white" transform="translate(543.002 1.66345)" />
        </clipPath>
        <clipPath id={clip1Id}>
          <rect width="196" height="219" fill="white" transform="translate(866.16 39)" />
        </clipPath>
        <clipPath id={clip2Id}>
          <rect width="151.425" height="169" fill="white" transform="translate(74.624 87.1025)" />
        </clipPath>
        {alignBaselines && (
          <clipPath id={baselineClipId}>
            <rect x="0" y="0" width="1370" height="256.5" />
          </clipPath>
        )}
      </defs>

      {showBackdrop && (
        <>
          <rect x="273.852" y="0.5" width="273.808" height="256" fill="#9A529C" stroke="black" />
          <rect x="0.5" y="0.602905" width="272.941" height="255.897" fill="#9EC6E7" stroke="black" />
          <rect x="818.249" y="2.23962" width="277.404" height="252.744" fill="#FBA1B9" stroke="black" />
          <rect x="1094.85" y="0.578796" width="273.806" height="256.066" fill="#FAECC4" stroke="black" />
        </>
      )}

      <g clipPath={alignBaselines ? `url(#${baselineClipId})` : undefined}>
        {/* Panel 3 (index 2): Owl character */}
        {showPanel(2) && (
        <g transform={shift(2)}>
          <g clipPath={`url(#${clip0Id})`}>
            {showBackdrop && (
              <rect x="543.815" y="2.08557" width="277.836" height="253.138" fill="#19294F" stroke="black" />
            )}
            <g transform={scaleChar(2)}>
            <path d="M627.407 160.256C626.908 156.037 627.091 153.472 627.201 149.387C627.477 139.197 629.365 130.325 635.483 122.131C640.458 115.468 649.748 109.38 657.833 108.325C661.678 107.824 666.332 107.892 670.245 107.891L684.979 107.893L699.251 107.889C703.109 107.89 708.337 107.6 712.02 108.571C730.508 113.448 741.292 130.051 740.163 149.782C739.987 152.866 740.301 156.961 740.238 160.193C742.595 161.317 747.447 162.849 748.948 163.841C749.048 163.905 749.144 163.974 749.239 164.046C749.516 166.211 750.523 178.072 750.231 179.737C749.797 180.07 749.587 180.027 749.047 180.056L748.682 179.88C748.075 177.928 747.631 168.384 747.254 165.598C744.983 164.815 742.546 163.811 740.249 163.304L740.244 180.699C740.244 183.794 740.181 187.088 740.164 190.058C740.057 208.743 729.131 223.429 711.671 227.827C709.824 228.292 706.914 228.529 705.222 229.085C706.698 229.492 712.474 230.661 712.642 231.554C713.252 234.782 712.955 244.914 712.906 248.177C716.847 250.259 722.282 253.343 725.831 256.045C724.957 256.017 723.19 255.912 722.385 255.96L722.431 256.101C706.091 256.491 688.804 256.22 672.418 256.218L655.03 256.19C652.474 256.178 648.4 256.314 646.046 256.009L645.622 255.999L643.685 255.854C643.781 253.944 652.357 249.414 654.269 248.347C654.27 243.422 654.092 236.826 654.369 232.064C657.203 230.188 658.938 229.785 662.247 229.067C659.843 228.655 656.369 228.115 654.082 227.349C645.949 224.624 639.541 220.302 634.467 213.078C627.109 202.603 626.987 189.388 626.908 176.935C626.88 172.58 626.845 167.676 627.057 163.357C624.721 164.028 622.746 164.723 620.456 165.549C620.317 167.238 619.778 179.495 619.437 180.005C618.934 180.276 617.949 180.05 617.545 179.654C617.273 178.141 617.814 172.319 617.946 170.341C618.081 168.233 618.142 166.12 618.131 164.007C620.97 162.448 624.383 161.737 627.407 160.256ZM676.642 162.818C676.96 165.379 676.96 166.442 676.634 169.006L677.113 169.149C677.502 169.987 677.438 172.211 677.732 173.376C677.702 170.755 678.152 168.514 678.047 165.949C678.002 164.871 677.611 163.433 677.428 162.296C677.06 162.822 677.268 162.68 676.642 162.818Z" fill="black" />
            <path d="M656.861 235.448C671.741 237.745 686.894 237.702 701.848 236.517C704.714 236.29 708.002 235.918 710.817 235.323C710.816 239.839 710.702 245.036 710.847 249.496C712.705 250.727 714.229 251.683 716.169 252.771C717.518 253.527 720.56 254.977 721.599 255.894L722.385 255.96L722.431 256.101C706.091 256.491 688.804 256.22 672.418 256.218L655.03 256.19C652.474 256.178 648.4 256.314 646.046 256.009C648.436 254.518 655.159 250.866 656.853 249.534C656.81 244.931 656.764 240.053 656.861 235.448Z" fill="#2F6939" />
            <path d="M733.157 160.344C734.218 160.924 736.547 161.73 737.763 162.188C737.796 164.124 737.811 166.06 737.806 167.997L737.829 184.212C737.835 193.741 738.288 200.164 733.573 208.699C726.942 220.704 715.446 226.542 702.4 226C699.822 225.893 696.921 225.992 694.297 225.994L668.316 226.008C656.785 226.007 648.645 225.253 639.787 216.336C628.765 205.24 629.674 192.356 629.69 177.639L629.678 162.195C631.542 161.982 632.643 161.314 634.324 160.48C634.43 165.909 634.387 171.308 634.44 176.777C634.478 180.697 638.08 183.13 640.493 185.772C640.988 186.315 642.958 187.804 643.583 187.853C647.003 188.12 651.415 188.084 654.833 188.008C659.953 187.895 665.727 188.243 670.705 187.89C671.058 187.654 671.401 187.403 671.734 187.137C672.788 186.298 679.698 179.748 680.001 178.697C681.093 174.907 680.064 168.529 680.552 164.335C680.909 161.258 684.903 162.036 687.018 162.541C687.695 167.16 687.204 171.978 687.367 176.621C687.464 179.393 690.168 181.605 691.988 183.323C693.62 184.864 695.275 186.454 696.965 187.917C700.323 188.158 704.781 188.023 708.244 188.02C713.615 188.015 719.195 188.088 724.549 187.936C726.078 186.84 727.519 185.507 728.86 184.167C730.282 182.746 731.873 181.127 732.621 179.187C733.735 176.298 733.067 164.392 733.157 160.344Z" fill="#ECA741" />
            <path d="M683.133 194.661C684.353 194.61 685.436 194.762 686.508 195.398C687.789 196.149 688.713 197.422 689.061 198.914C690.007 202.859 687.831 205.264 684.322 206.061C683.12 206.126 682.141 205.863 681.059 205.296C679.862 204.664 678.956 203.558 678.542 202.225C678.128 200.878 678.248 199.414 678.875 198.161C679.753 196.4 681.363 195.265 683.133 194.661Z" fill="black" />
            <path d="M682.173 197.685C682.737 197.612 683.472 197.566 684.036 197.571C684.925 197.575 685.774 197.96 686.385 198.637C687.774 200.203 686.653 202.332 685.355 203.5C684.901 203.66 684.487 203.781 684.005 203.813C683.288 203.86 682.584 203.593 682.062 203.076C680.619 201.671 680.914 199.1 682.173 197.685Z" fill="#952211" />
            <path d="M660.213 110.33C661.122 110.14 662.072 110.097 662.912 109.965C663.179 109.924 663.282 109.101 663.908 109.036C665.995 108.819 668.201 108.87 670.298 108.872L680.354 108.888C687.953 108.89 698.425 108.546 705.833 109.027C706.184 109.446 706.607 109.928 706.933 110.356L707.069 110.351C713.914 110.136 723.073 115.032 727.938 119.979C739.788 132.028 737.544 144.257 737.83 159.768C736.384 159.267 734.631 158.792 733.147 158.347L733.153 146.339L687.563 146.34C687.289 150.803 687.357 155.625 687.381 160.119C684.76 159.841 683.006 159.92 680.415 160.093C680.47 155.525 680.471 150.957 680.42 146.389C675.973 146.124 669.576 146.279 664.98 146.274L634.464 146.335C634.48 150.355 634.452 154.375 634.379 158.394C632.881 158.86 631.295 159.266 629.776 159.678C629.68 156.368 629.809 152.969 629.753 149.752C629.57 139.312 630.93 131.128 637.454 122.835C643.16 115.582 651.282 111.334 660.213 110.33Z" fill="#ECA741" />
            <path d="M660.213 110.33C661.122 110.14 662.072 110.097 662.911 109.965C663.179 109.924 663.282 109.101 663.908 109.036C665.995 108.819 668.201 108.87 670.298 108.872L680.354 108.888C687.953 108.89 698.425 108.546 705.833 109.027C706.184 109.446 706.607 109.928 706.933 110.356C691.36 110.542 675.786 110.533 660.213 110.33Z" fill="#4A3827" />
            <path d="M651.35 133.639C652.621 133.695 653.941 133.771 655.118 134.305C661.231 137.077 667.304 139.78 673.604 142.069C675.573 142.784 675.293 143.489 674.951 145.394C674.378 145.397 673.367 145.199 672.854 144.953C667.234 142.265 661.423 140.165 655.706 137.735C654.565 137.25 652.345 136.384 651.37 135.685C651.068 135.062 651.254 134.356 651.35 133.639Z" fill="black" />
            <path d="M715.447 133.748C715.757 133.711 716.007 133.744 716.316 133.768L716.613 134.236C716.689 136.366 712.404 137.463 710.681 138.188L701.433 142.055C699.313 142.943 695.629 144.827 693.677 145.376C692.856 145.078 692.74 145.027 692.285 144.283C692.219 143.531 692.172 143.834 692.484 143.133C694.171 141.701 701.317 139.384 703.705 138.265C706.386 137.008 712.705 133.933 715.447 133.748Z" fill="black" />
            <path d="M659.683 150.911C667.471 150.365 674.202 156.538 674.701 164.683C675.2 172.829 669.277 179.849 661.486 180.347C653.727 180.843 647.048 174.68 646.551 166.569C646.054 158.457 651.927 151.454 659.683 150.911Z" fill="#F6F6F2" />
            <path d="M659.719 161.274C665.57 160.932 666.214 168.316 661.299 170.097C660.705 170.124 660.029 170.122 659.457 169.934C658.388 169.577 657.502 168.783 657.001 167.733C656.49 166.625 656.44 165.344 656.863 164.196C657.414 162.669 658.346 161.901 659.719 161.274Z" fill="black" />
            <path d="M707.16 150.965C714.905 151.001 721.158 157.589 721.134 165.687C721.11 173.786 714.817 180.333 707.073 180.318C699.314 180.304 693.038 173.709 693.063 165.596C693.087 157.483 699.401 150.929 707.16 150.965Z" fill="#F6F6F2" />
            <path d="M706.335 161.405C707.8 161.137 709.29 161.716 710.234 162.919C711.177 164.122 711.427 165.764 710.888 167.214C710.35 168.665 709.106 169.699 707.633 169.921C706.449 170.099 705.25 169.732 704.346 168.913C703.442 168.095 702.922 166.906 702.921 165.656C702.919 163.56 704.36 161.766 706.335 161.405Z" fill="black" />
            <path d="M713.711 148.648C718.844 148.414 725.517 149.143 730.623 148.594L730.645 167.943C730.648 170.546 730.816 175.662 730.377 178.109C730.061 179.874 724.961 184.568 723.332 185.507C719.019 185.605 714.417 185.474 710.028 185.449C708.49 185.441 698.847 185.745 697.89 185.262C696.062 184.34 691.621 179.308 689.96 177.499C689.144 168.089 689.909 158.294 689.874 148.73L693.365 148.743C696.578 148.721 699.954 148.643 703.149 148.796C700.302 149.59 696.85 151.862 694.907 154.146C683.076 167.997 698.221 189.575 714.396 180.964C726.574 174.482 726.452 156.298 714.095 150.089C713.476 149.779 712.546 149.374 712.048 148.91C712.468 148.573 713.135 148.658 713.711 148.648Z" fill="#ECA741" />
            <path d="M637 148.709C641.348 148.63 645.727 148.81 650.081 148.695C652.231 148.638 654.44 148.622 656.576 148.863C655.478 149.205 654.413 149.653 653.395 150.202C645.068 154.707 642.009 165.19 646.291 173.998C650.218 182.074 660.853 185.432 668.365 180.753C673.149 177.774 675.058 174.657 676.634 169.006L677.113 169.149C677.502 169.987 677.438 172.211 677.731 173.376C677.841 174.786 677.826 176.009 677.816 177.423C676.795 178.799 671.023 185.189 669.659 185.278C662.263 185.753 654.719 185.337 647.286 185.552C646.473 185.54 644.409 185.431 643.765 185.068C641.928 184.034 637.632 179.735 637.264 177.658C636.649 174.191 636.924 169.742 636.928 166.164C636.913 160.345 636.937 154.527 637 148.709Z" fill="#ECA741" />
            <path d="M701.975 228.909C702.625 228.833 703.763 228.819 704.454 228.786C704.38 230.343 704.424 232.277 704.419 233.863C692.266 234.941 680.059 235.185 667.875 234.594C666.739 234.467 665.453 234.394 664.302 234.301C666.909 233.426 674.114 232.407 676.91 231.981C685.26 230.709 693.565 229.626 701.975 228.909Z" fill="#ECA741" />
            <path d="M664.901 148.824C669.031 148.592 673.528 148.77 677.725 148.682C677.749 151.869 677.911 158.14 677.402 161.039L677.428 162.296C677.06 162.822 677.268 162.68 676.642 162.818L676.512 161.764C675.254 155.446 670.701 150.735 664.901 148.824Z" fill="#ECA741" />
            <path d="M676.513 161.764C676.696 161.434 676.807 161.284 677.032 160.983L677.404 161.039L677.43 162.296C677.062 162.822 677.27 162.68 676.643 162.818L676.513 161.764Z" fill="#DA9845" />
            <path d="M677.427 162.296C677.61 163.433 678.002 164.871 678.046 165.949C678.152 168.514 677.702 170.755 677.731 173.376C677.437 172.211 677.501 169.987 677.113 169.149L676.634 169.006C676.959 166.442 676.959 165.379 676.642 162.818C677.268 162.68 677.06 162.822 677.427 162.296Z" fill="#96744C" fillOpacity="0.984314" />
            </g>
          </g>
        </g>
        )}

        {/* Panel 5 (index 4): Mint & Pink Bowtie character */}
        {showPanel(4) && (
        <g transform={shift(4)}>
          <g transform={scaleChar(4)}>
          <path d="M1191.66 142.437C1191.47 140.063 1191.45 137.781 1191.42 135.405C1191.36 130.954 1191.34 126.504 1191.36 122.053C1191.37 118.365 1191.09 113.72 1192.32 110.245C1193.11 108.042 1194.92 106.008 1196.74 104.362C1201 100.526 1206.39 100.367 1212.27 100.4C1220.34 100.445 1228.46 100.38 1236.55 100.446C1242.79 100.497 1250.37 100.072 1256.42 101.058C1258.31 101.367 1261.1 102.854 1262.44 104.059C1264.47 105.883 1266.16 108.093 1266.92 110.566C1267.84 113.6 1267.7 117.009 1267.81 120.144C1268.03 126.864 1267.69 133.592 1267.75 140.311C1268.4 140.14 1269.05 139.993 1269.71 139.87C1270.91 139.66 1272.15 139.872 1273.17 140.459C1274.6 141.293 1276.86 144.025 1275.65 145.472L1275.17 145.525C1273.4 144.907 1272.65 142.794 1270.6 141.363C1269.67 141.767 1268.79 142.241 1267.9 142.702C1267.52 144.769 1267.37 149.806 1268.14 151.754C1268.59 152.792 1269.44 154.114 1270.22 155.006C1274.83 160.282 1275.01 168.078 1271.26 173.742C1270.02 175.616 1267.87 177.711 1267.78 180C1267.61 184.42 1267.76 188.895 1267.82 193.336C1267.89 200.106 1267.87 206.876 1267.76 213.645C1267.64 221.137 1268.64 230.321 1259.25 234.228C1254.85 236.058 1250.37 235.813 1245.61 235.977C1245.58 238.144 1245.68 240.224 1245.78 242.388C1247.16 242.524 1248.31 242.739 1249.66 242.985C1250 243.968 1250.12 244.277 1250.18 245.309C1250.64 249.078 1250.06 252.49 1250.86 256.474L1221.77 256.461C1218.84 256.465 1210.76 256.675 1208.38 256.38C1208.95 252.583 1208.25 247.689 1209.11 243.986C1209.27 243.303 1212.5 242.225 1213.51 241.828C1213.64 239.903 1213.58 237.782 1213.57 235.84C1207.35 235.891 1201.44 236.077 1196.58 232.162C1194.28 230.298 1192.67 227.891 1191.97 225.244C1191.19 222.367 1191.34 216.075 1191.3 212.763C1191.24 206.827 1191.24 200.891 1191.31 194.955C1191.38 189.972 1191.59 184.352 1191.38 179.416C1189.98 177.745 1187.97 175.436 1186.95 173.639C1184.49 169.283 1184.36 162.962 1187.2 158.689C1188.17 157.228 1190.96 154.422 1191.33 153.041C1191.77 151.386 1191.48 147.579 1191.4 145.712C1190.36 144.718 1189.58 144.089 1188.27 143.377C1187.05 144.39 1184.83 147.887 1183.27 147.785C1182.99 147.214 1183.75 145.276 1184.05 144.668C1185.75 141.258 1188.13 141.108 1191.66 142.437Z" fill="#010101" />
          <path d="M1250.18 245.309C1250.64 249.078 1250.06 252.49 1250.86 256.474L1221.77 256.461C1218.84 256.465 1210.76 256.675 1208.38 256.38C1209.36 256.289 1209.56 256.443 1210.64 256.159C1210.96 255.351 1211.09 248.295 1211.24 246.818C1224.29 249.515 1235.63 249.122 1248.42 246.797C1248.66 246.754 1249.62 247.267 1249.88 247.408L1250.28 247.086C1250.04 246.413 1250.12 246.008 1250.18 245.309Z" fill="#51223F" />
          <path d="M1207.23 102.386C1208.89 102.208 1212.58 102.256 1214.34 102.257L1226.05 102.277C1234.56 102.295 1242.93 102.266 1251.56 102.321C1257.18 102.356 1262.86 105.832 1264.44 110.65C1264.9 112.688 1265.02 114.988 1264.94 117.048C1264.62 125.241 1265.28 133.75 1264.78 141.905C1264.01 140.942 1263.37 139.835 1262.59 138.856C1259.47 134.931 1255.96 137.526 1252.58 139.53C1249.99 136.211 1248.32 131.831 1242.53 135.607C1241.39 136.347 1240.11 137.301 1241.26 138.459C1241.42 138.487 1241.61 138.521 1241.82 138.56C1243.71 137.724 1245 136.798 1247.01 136.051C1248.27 137.559 1249.73 140.796 1251.86 141.246C1253.87 141.671 1257.16 139.643 1258.9 138.71C1261.24 141.123 1261.82 142.75 1265.01 144.343C1265.01 145.948 1264.89 148.714 1265.2 150.197C1260.04 146.27 1249.12 146.03 1243.06 148.417C1238.81 150.089 1233.6 155.139 1232.14 158.996C1230.46 163.44 1230.66 169.162 1233.12 173.416C1235.63 177.693 1240 180.947 1245.28 182.472C1252.85 184.62 1257.85 183.506 1264.95 180.421L1264.88 209.119C1264.89 213.855 1265.09 218.607 1264.93 223.336C1264.76 228.255 1261.17 231.673 1256.05 233.366C1254.73 233.813 1251.59 233.956 1250.17 233.958C1241.1 233.972 1232.1 233.915 1223.02 233.879C1217.15 233.777 1211.12 234.409 1205.29 233.747C1199.82 233.125 1195.58 229.306 1194.42 224.761C1193.91 222.785 1194.15 219.876 1194.12 217.84C1194.09 215.349 1194.13 212.818 1194.14 210.324L1194.08 180.854C1201.51 183.858 1206.65 184.817 1214.5 181.426C1224.67 177.034 1227.17 166.174 1222.43 157.836C1219.1 151.963 1208.73 148.052 1201.36 149.594C1198.41 150.211 1196.94 150.656 1194.18 151.977C1194.12 150.256 1194.07 148.534 1194.04 146.813C1196.67 145.141 1197.76 142.89 1199.97 141.16C1200.83 140.496 1203.2 142.427 1204.21 142.948C1204.96 143.345 1205.88 143.457 1206.74 143.258C1209.26 142.684 1210.8 140.014 1212.01 138.211C1213.58 138.932 1215.28 139.853 1216.83 140.649L1218.76 139.533C1217.39 138.389 1214.29 135.957 1212.38 136.013C1209.9 136.087 1208.38 139.652 1206.42 141.353L1206.35 141.413C1205.06 140.755 1202.86 139.584 1201.52 139.158C1196.88 137.687 1196.13 143.051 1194.51 143.676C1193.9 142.982 1194.14 131.953 1194.14 129.94L1194.11 119.944C1194.08 115.182 1193.44 110.583 1197.38 106.768C1200.29 103.947 1202.82 102.716 1207.23 102.386Z" fill="#92D0A9" />
          <path d="M1228.52 196.953C1229.64 197.311 1236.43 201.257 1238.49 202.159C1241.1 200.416 1244.07 198.222 1247.04 197.125C1249.92 198.582 1255.52 205.666 1257.35 208.304C1258.48 209.916 1255.67 212.726 1253.31 211.681C1251.5 210.881 1248.38 209.232 1246.58 208.381C1243.94 209.421 1240.8 210.819 1238.36 212.183C1236.24 211.242 1233.71 210.274 1231.53 209.389C1230.3 208.832 1229.83 208.572 1228.73 207.854C1226.21 209.335 1221.5 211.034 1218.58 212.325C1216.87 211.306 1214.26 210.097 1212.41 209.208C1210.01 210.183 1201.07 215.195 1202.16 209.041C1202.57 206.685 1209.44 199.63 1211.81 198.4C1214.22 199.318 1216.43 200.83 1218.61 202.149C1221.42 200.909 1225.67 198.456 1228.52 196.953Z" fill="#010101" />
          <path d="M1228.56 199.157C1231.72 200.688 1234.46 203.156 1238.3 204.427C1240.48 203.632 1244.77 200.526 1246.9 199.114C1248.89 201.256 1250.57 203.762 1252.5 205.965C1253.23 206.787 1255.12 208.786 1254.89 209.742C1252.92 210.199 1249.35 207.005 1246.57 206.059C1243.12 207.062 1241.44 208.966 1238.09 209.944C1236.23 209.411 1233.57 208.078 1231.79 207.231C1230.82 206.718 1229.82 206.292 1228.81 205.844C1225.2 206.94 1222.8 208.923 1218.7 210.011C1216.73 209.335 1214.19 207.882 1212.33 206.893C1209.24 208.352 1207.23 209.587 1203.82 210.254C1205.66 206.419 1209.14 203.893 1212 200.515C1213.77 201.857 1216.4 203.479 1218.51 204.359C1221.74 203.361 1225.58 200.859 1228.56 199.157Z" fill="#FC9BB5" />
          <path d="M1237.09 180.887C1238.16 181.139 1241.18 183.425 1242.44 184.129C1246.35 186.377 1250.96 186.984 1255.57 186.483C1256.92 186.335 1261.3 185.367 1262.15 186.119C1262.07 186.847 1261.18 187.164 1260.51 187.432C1259.4 187.771 1258.02 188.039 1256.89 188.287C1251.66 189.44 1243.96 187.643 1239.49 185.165C1238.37 184.544 1236.68 183.529 1236.37 182.254C1236.24 181.699 1236.69 181.354 1237.09 180.887Z" fill="#010101" />
          <path d="M1250.25 148.81C1260.81 147.775 1270.32 154.342 1271.43 163.428C1272.53 172.514 1264.81 180.632 1254.23 181.499C1243.79 182.354 1234.5 175.817 1233.41 166.849C1232.32 157.881 1239.83 149.831 1250.25 148.81Z" fill="#FAECC4" />
          <path d="M1251.93 161.195C1254.48 160.885 1256.86 162.369 1257.31 164.551C1257.75 166.733 1256.11 168.828 1253.59 169.286C1251.88 169.597 1250.11 169.082 1248.97 167.942C1247.83 166.803 1247.51 165.221 1248.12 163.815C1248.74 162.41 1250.2 161.406 1251.93 161.195Z" fill="#010101" />
          <path d="M1202.99 151.409C1212.69 150.473 1221.42 156.487 1222.47 164.824C1223.52 173.161 1216.49 180.645 1206.79 181.518C1197.15 182.386 1188.5 176.382 1187.45 168.091C1186.41 159.799 1193.36 152.341 1202.99 151.409Z" fill="#FAECC4" />
          <path d="M1197.03 162.7C1199.62 162.686 1201.74 164.47 1201.78 166.697C1201.82 168.924 1199.76 170.762 1197.17 170.815C1194.55 170.869 1192.38 169.074 1192.34 166.819C1192.3 164.564 1194.41 162.714 1197.03 162.7Z" fill="#010101" />
          <path d="M1242.8 236.244L1242.85 236.278C1243.22 236.738 1243.17 244.56 1243.18 245.822C1234.37 246.976 1226.44 246.795 1217.65 246.019C1217.08 245.919 1216.79 245.91 1216.35 245.558C1215.65 244.379 1216.26 243.124 1216.62 241.784C1225.4 239.943 1234.1 238.366 1242.8 236.244Z" fill="#92D0A9" />
          </g>
        </g>
        )}

        {/* Panel 4 (index 3): Plum & Orange character */}
        {showPanel(3) && (
        <g transform={shift(3)}>
          <g clipPath={`url(#${clip1Id})`}>
            <g transform={scaleChar(3)}>
            <path d="M937.363 223.594C928.787 223.667 923.608 223.777 916.598 216.953C911.825 212.307 909.405 205.656 909.217 198.656C909.069 193.144 909.144 187.251 909.15 181.668L909.155 152.413L909.112 135.043C909.082 125.5 908.603 116.138 914.898 108.591C919.071 103.589 924.595 100.299 930.804 100.189C936.475 100.088 942.144 100.133 947.815 100.131L979.862 100.134L996.281 100.129C998.893 100.13 1003.5 99.9864 1005.92 100.438C1009.91 101.185 1014.11 103.693 1017.08 106.736C1022.46 112.243 1024 117.719 1024.18 125.773C1024.31 131.846 1024.31 137.948 1024.3 144.047L1024.3 172.567L1024.31 190.639C1024.29 194.18 1024.3 200.997 1023.69 204.4C1022.96 208.366 1021.25 212.023 1018.76 214.961C1011.64 223.491 1005.39 223.481 995.967 223.848C995.933 229.153 995.965 234.457 996.062 239.76C1001.93 242.223 1008.86 247.383 1014.11 251.401C1015.2 252.229 1017.45 253.853 1018.36 254.766C1016.88 254.85 1015.95 254.863 1014.47 254.766C1008.21 255.329 998.875 254.997 992.294 254.995L951.648 254.989L929.658 255.008C927.542 255.01 920.555 255.164 918.843 254.775C917.371 254.965 916.438 255.017 914.954 255.027C920.892 249.714 930.568 243.023 937.476 239.962C937.552 234.583 937.433 228.988 937.363 223.594Z" fill="#020102" />
            <path d="M918.843 254.775C924.996 250.689 931.34 244.757 938.233 242.331C939.814 241.775 946.7 243.32 948.942 243.683C951.455 244.068 953.975 244.397 956.5 244.669C961.557 245.129 966.632 245.28 971.703 245.122C975.328 244.997 979.265 244.425 982.648 244.077C985.155 243.82 994.621 241.663 995.949 242.257C1001.36 244.679 1009.6 250.995 1014.48 254.766C1008.21 255.329 998.875 254.997 992.294 254.995L951.648 254.989L929.658 255.008C927.542 255.01 920.555 255.164 918.843 254.775Z" fill="#E76025" />
            <path d="M929.987 103.485C935.209 103.328 941.121 103.479 946.401 103.482L978.82 103.498L995.373 103.484C1001.67 103.459 1008.78 102.461 1013.86 107.054C1017.64 110.469 1021.55 116.685 1021.95 122.23C1022.32 127.518 1022.08 133.234 1022.04 138.535L1022.03 164.575L1022.04 187.848C1022.1 197.469 1023.34 204.742 1017.37 212.675C1013.47 217.846 1010.02 219.761 1004.06 220.529C1002.9 220.621 1001.75 220.687 1000.59 220.729C995.459 220.92 989.486 220.767 984.278 220.763L954.427 220.762L938.501 220.775C930.739 220.781 924.049 221.593 918.035 214.956C913.783 210.263 911.578 205.504 911.54 198.721C911.508 193.022 911.512 187.296 911.513 181.593L911.524 148.923L911.514 132.343C911.513 128.888 911.237 123.74 911.942 120.488C914.113 110.478 920.879 103.741 929.987 103.485Z" fill="#73396C" />
            <path d="M928.069 133.254C928.503 133.333 931.874 135.024 932.443 135.293C938.797 138.229 944.558 141.769 950.826 144.961C953.253 146.197 958.951 149.98 961.637 149.768C964.164 149.568 963.025 143.519 962.551 141.839C962.309 140.982 962.013 139.547 962.563 138.565C963.213 138.142 962.983 138.168 963.691 138.163C965.773 139.744 966.628 147.666 965.076 149.958C964.312 151.086 962.827 152.237 961.767 153.008C960.683 154.641 959.589 157.335 958.768 159.175C958.408 159.981 959.823 160.5 959.419 162.045C959.322 162.14 959.208 162.252 959.077 162.381C956.232 161.849 952.164 158.523 949.339 157.606C944.677 155.941 939.875 155.911 935.042 156.346C933.684 156.468 929.69 157.543 928.831 156.612C928.969 155.092 930.488 154.478 931.566 154.064C930.619 149.288 930.462 142.902 933.322 138.851C931.033 137.662 928.672 135.936 926.486 134.922C926.948 134.361 927.556 133.774 928.069 133.254Z" fill="#020102" />
            <path d="M935.739 139.887C938.055 141.186 941.611 143.319 943.926 144.314C943.257 146.903 943.089 148.524 943.793 151.138C947.168 154.838 950.752 153.4 952.651 148.921C954.871 150.515 956.637 151.396 959.096 152.524L957.952 154.778C957.312 155.995 956.798 156.972 956.261 158.251C949.006 153.216 941.925 152.824 933.794 153.173L933.734 152.892C932.61 147.435 933.163 144.484 935.739 139.887Z" fill="#F8F2F4" />
            <path d="M1005.3 133.539C1006.06 133.898 1006.41 134.005 1006.27 134.986C1005.29 136.375 1002.21 137.475 1000.61 138.474C1000.36 138.945 1000.68 139.328 1000.93 139.853C1003.21 144.65 1002.74 149.093 1002.16 154.389C1002.91 154.606 1003.72 154.764 1004.31 155.302C1004.58 155.983 1004.54 155.681 1004.41 156.476C1003.42 157.78 999.531 156.267 997.854 156.069C987.943 154.898 982.461 158.182 974.334 163.034C974.389 161.378 975.075 159.554 974.564 158.287C973.906 156.658 973.169 154.943 972.4 153.379C970.835 152.066 969.392 151.748 968.169 149.525C966.667 146.796 968.04 141.518 968.719 138.526C969.548 138.493 970.639 138.242 971.478 138.08C971.075 140.813 970.083 144.047 970.189 146.708C970.258 148.441 971.116 149.226 972.215 150.239C975.727 149.146 977.83 147.38 981.049 145.764C989.294 141.626 996.803 137.194 1005.3 133.539Z" fill="#020102" />
            <path d="M998.083 139.971C998.186 140.05 998.336 140.154 998.391 140.282C1000.35 144.847 1000.38 148.445 999.674 153.068C992.652 152.953 983.298 152.888 977.653 158.53C976.931 157.216 976.22 155.894 975.522 154.564L974.583 152.577C976.22 151.72 979.391 149.956 980.829 148.843C982.389 152.507 985.869 154.888 988.938 151.819C991.319 149.437 989.708 147.109 989.871 144.701C990.682 143.447 996.545 140.714 998.083 139.971Z" fill="#F8F2F4" />
            <path d="M962.413 170.866C968.328 170.112 978.328 171.323 983.933 173.54C987.805 174.944 991.15 177.514 994.549 179.855C996.972 181.523 1006.41 191.999 1004.37 195.115L1003.98 195.151C1002.63 194.339 999.311 188.745 997.857 186.88C991.938 179.289 979.716 173.665 970.862 173.072C960.306 172.062 949.675 175.061 940.809 181.821C938.117 184.162 935.804 187.077 933.589 189.938C932.642 191.162 930.259 195.143 929.042 195.303L928.853 194.988C928.783 192.689 930.435 189.485 931.767 187.757C940.453 176.492 949.483 172.157 962.413 170.866Z" fill="#020102" />
            <path d="M965.127 178.952C968.571 178.517 974.67 179.414 976.939 182.724C977.215 183.126 977.09 183.487 976.98 183.894C975.505 185.068 972.646 182.663 970.892 182.143C969.772 181.812 969.387 181.681 968.189 181.463C963.628 181.069 961.087 182.197 957.364 185.167L956.198 182.928C958.575 180.172 961.845 179.353 965.127 178.952Z" fill="#020102" />
            <path d="M924.238 188.858L924.533 188.96C924.789 189.413 924.72 189.947 924.728 190.466C924.907 203.462 932.191 197.612 934.395 200.286C934.578 200.509 934.514 200.72 934.507 201.005C934.226 201.663 933.723 201.915 933.162 202.3C931.041 202.547 929.691 202.52 927.498 201.592C923.726 199.998 921.404 194.103 922.781 189.899C923.007 189.209 923.652 189.088 924.238 188.858Z" fill="#020102" />
            <path d="M1009.06 188.592C1009.68 188.723 1009.81 188.736 1010.35 189.152C1011.29 190.541 1011.14 193.015 1010.83 194.647C1009.72 200.565 1006.04 202.547 1001.12 202.389C1000.87 202.276 1000.62 202.156 1000.38 202.029C999.776 201.705 999.369 201.381 999.145 200.658C999.787 198.448 1004.38 200.66 1006.65 198.171C1009 195.589 1008.9 192.012 1009.06 188.592Z" fill="#020102" />
            <path d="M991.523 224.291C992.092 224.212 992.678 224.059 993.192 224.317C993.342 225.394 993.298 228.728 993.305 229.976C993.321 233.237 993.366 236.498 993.442 239.758C990.78 240.094 988.052 240.792 985.306 241.054C972.023 242.319 957.004 242.359 943.827 240.446C942.706 240.248 941.376 240.103 940.234 239.945C939.98 237.563 940.029 235.237 940.029 232.841L980.451 226.123C984.18 225.54 987.76 224.781 991.523 224.291Z" fill="#E76025" />
            </g>
          </g>
        </g>
        )}

        {/* Panel 2 (index 1): Blue & Yellow Glasses character */}
        {showPanel(1) && (
        <g transform={shift(1)}>
          <g transform={scaleChar(1)}>
          <path d="M378.385 224.265C373.771 224.208 366.997 224.773 362.693 223.608C348.185 219.678 350.254 205.533 350.271 194.208L350.279 169.772L350.269 129.431L350.251 117.398C350.248 113.728 349.979 109.136 350.9 105.626C351.971 101.654 354.832 97.486 358.654 95.6055C364.009 92.9712 372.285 93.7033 378.213 93.7037L400.836 93.7127L426.64 93.7056C430.848 93.7012 436.914 93.5246 441.016 93.7903C443.741 93.9713 446.437 94.4444 449.057 95.2011C458.067 97.7844 464.685 104.13 469.109 112.021C478.069 128.004 471.59 149.545 455.347 158.129C456.355 158.85 457.354 159.718 458.335 160.429C482.615 178.012 475.738 214.091 447.243 222.653C444.414 223.504 442.015 223.84 439.044 224.151C437.501 224.044 436.929 224.347 435.697 224.366C435.681 228.056 435.689 231.748 435.721 235.436C435.73 236.462 436.013 241.102 435.457 241.73C436.464 241.757 437.696 241.62 439.015 241.667C444.052 244.472 448.203 248.222 452.84 251.598C454.803 253.027 456.558 254.763 458.516 256.209L455.395 256.258L454.396 256.169C451.753 256.515 445.816 256.411 443.009 256.42L421.689 256.426L383.73 256.432C380.908 256.434 364.309 256.622 362.922 256.112L361.933 256.298L358.854 256.316C360.302 255.237 361.64 253.845 363.092 252.772C368.255 248.952 372.904 244.988 378.429 241.669C378.252 235.868 378.238 230.066 378.385 224.265Z" fill="#000001" />
          <path d="M381.241 231.952C383.782 231.621 386.634 231.034 389.237 230.656L422.409 225.799C424.377 225.527 434.293 224.166 435.696 224.366C435.68 228.056 435.688 231.748 435.72 235.436C435.729 236.462 436.012 241.102 435.456 241.73C434.423 241.873 432.007 242.546 430.899 242.815C428.305 243.464 425.683 244 423.041 244.427C412.511 246.109 402.464 246.039 392.01 244.046C387.912 243.264 385.153 242.982 381.229 241.165C381.347 238.268 381.231 234.911 381.241 231.952Z" fill="#FEC827" />
          <path d="M380.218 243.487C383.366 245.336 388.725 246.389 392.35 247.04C406.9 249.649 423.639 248.912 437.496 243.624C441.721 246.2 445.899 249.858 449.96 252.749C451.082 253.548 453.424 255.59 454.395 256.169C451.752 256.515 445.815 256.411 443.008 256.42L421.689 256.426L383.729 256.432C380.907 256.434 364.309 256.622 362.922 256.112C366.142 253.613 369.563 251.171 372.836 248.726C375.161 246.988 377.745 244.954 380.218 243.487Z" fill="#FEC827" />
          <path d="M363.787 96.6458C367.559 96.46 372.58 96.6385 376.48 96.6534L398.919 96.6646L423.887 96.6595L434.081 96.6399C439.519 96.6155 442.773 96.2657 448.127 97.8729C465.525 103.096 473.964 122.246 468.405 138.783C465.05 148.762 458.818 153.466 449.612 158.072C450.668 159.231 451.5 159.926 452.938 160.63C463.528 165.811 470.054 176.747 469.993 188.301C469.951 196.393 468.832 199.504 464.995 206.478C464.693 206.945 464.381 207.406 464.06 207.861C459.144 214.774 451.693 219.222 443.281 220.596C438.405 221.393 430.486 220.977 425.221 221.05C408.98 221.318 392.735 221.303 376.495 221.007C372.665 220.922 368.763 221.154 364.951 220.919C362.012 220.607 358.845 218.883 356.749 216.925C352.886 213.317 353.072 207.992 353.047 203.179C353.032 200.129 353.046 197.086 353.046 194.041L353.068 163.941L353.09 128.663C353.082 121.977 352.998 115.381 353.267 108.705C353.505 102.836 357.966 97.5736 363.787 96.6458Z" fill="#568DCD" />
          <path d="M382.455 124.606C395.527 122.734 406.332 134.25 403.196 146.9C401.3 154.545 399.338 161.04 392.074 165.389C386.103 168.963 380.779 168.372 374.287 166.821C374.424 165.784 374.506 164.829 374.589 163.79C376.399 164.526 377.862 165.013 379.808 165.255C386.529 166.341 391.474 162.94 395.92 158.445C387.963 161.59 380.917 162.762 373.569 157.307C360.263 147.428 365.826 126.543 382.455 124.606Z" fill="#000001" />
          <path d="M383.975 127.469C388.852 126.88 393.697 128.813 396.847 132.456C399.222 135.203 399.881 137.661 400.718 141.056C395.59 141.568 389.394 142.508 384.3 143.369C379.063 144.28 374.571 144.825 369.309 145.357C369.145 140.702 369.421 136.654 372.61 132.94C375.818 129.205 379.174 127.928 383.975 127.469Z" fill="#568DCD" />
          <path d="M399.106 144.407L400.748 144.258C399.337 154.28 390.708 159.988 380.761 157.847C377.814 157.212 375.263 155.198 373.237 153.115C371.657 151.263 371.048 150.419 370.028 148.232C371.415 147.919 376.615 147.011 378.186 146.973C379.028 147.888 379.708 149.023 380.771 149.692C384.308 151.92 388.465 151.398 390.932 147.92C391.332 147.356 391.585 146.088 391.758 145.371C394.095 144.825 396.705 144.62 399.106 144.407Z" fill="#F7F5F6" />
          <path d="M425.818 124.605C436.681 122.881 446.261 131.108 446.852 141.708C447.483 153.007 438.217 161.351 426.961 161.077C423.474 160.992 420.76 159.702 417.611 158.427C419.947 161.804 423.671 164.146 427.663 165.179C432.127 165.702 434.159 165.152 438.522 164.243C438.593 165.082 438.66 165.922 438.722 166.761C431.62 168.754 425.783 168.955 419.432 164.391C413.496 160.124 410.775 151.554 409.385 144.832C407.935 137.823 413.751 128.634 420.294 126.002C422.225 125.226 423.658 124.857 425.818 124.605Z" fill="#000001" />
          <path d="M426.688 127.467C430.698 126.572 436.562 128.809 439.337 131.737C443.292 135.911 444.094 140.048 444.034 145.549C439.86 145.059 436.258 144.662 432.125 143.886C425.633 142.899 418.71 141.963 412.28 140.919C412.884 135.549 416.734 130.609 421.821 128.518C423.396 127.87 425.004 127.656 426.688 127.467Z" fill="#568DCD" />
          <path d="M412.264 144.103C415.014 144.299 418.036 144.774 420.792 145.157C420.984 145.58 421.182 146.001 421.385 146.42C423.277 150.311 426.916 152.432 431.092 150.259C433.222 149.151 433.558 149.183 434.321 146.966C435.326 146.634 441.542 148.158 443.12 148.465C442.43 149.95 441.992 150.615 441.052 151.949C438.394 154.99 436.056 157.054 431.912 157.9C424.693 159.376 418.548 156.848 414.56 150.756C413.148 148.599 412.784 146.589 412.264 144.103Z" fill="#F7F5F6" />
          <path d="M403.19 179.982C404.972 179.753 408.963 179.92 410.737 180.132C417.331 180.897 423.34 184.215 427.429 189.348C434.758 198.55 430.415 210.423 417.299 205.245C415.152 204.398 412 203.528 409.712 203.197C404.379 202.607 400.826 203.56 395.85 205.267C392.265 206.496 389.094 207.481 385.593 205.388C379.504 201.65 382.391 193.557 385.845 189.084C389.971 183.741 396.46 180.811 403.19 179.982Z" fill="#000001" />
          <path d="M407.453 194.836C414.919 193.708 419.727 198.108 423.316 203.836C419.454 202.52 417.197 201.851 413.206 200.981C406.213 199.799 402.345 200.511 395.439 201.992C399.644 197.641 401.27 195.536 407.453 194.836Z" fill="#FC868C" />
          <path d="M419.387 110.337C419.576 110.448 421.002 111.716 421.25 111.948C430.418 120.553 437.301 121.367 449.529 120.743C449.528 121.669 449.913 122.769 449.631 123.462C448.955 123.945 448.864 123.8 447.895 123.885C446.863 124.058 444.868 124.107 443.772 124.159C433.073 124.671 425.017 119.688 417.507 112.591C418.501 111.723 418.691 111.41 419.387 110.337Z" fill="#000001" />
          <path d="M394.072 110.637C394.286 110.666 394.426 110.743 394.628 110.824C395.501 113.205 393.881 114.297 392.067 115.728C383.655 122.365 376.347 125.053 365.517 123.904C364.935 123.848 364.392 123.88 363.983 123.522C363.776 122.936 364.022 121.052 364.623 121.006C366.859 120.835 369.155 120.94 371.408 120.879C373.113 120.821 374.811 120.638 376.489 120.331C380.967 119.496 385.397 117.25 388.894 114.413C390.631 113.004 392.055 111.63 394.072 110.637Z" fill="#000001" />
          <path d="M435.697 224.366C436.928 224.347 437.501 224.044 439.044 224.151C439.104 230.046 438.988 235.811 439.015 241.667C437.696 241.619 436.464 241.757 435.457 241.73C436.013 241.102 435.73 236.462 435.721 235.436C435.689 231.748 435.681 228.056 435.697 224.366Z" fill="#181213" />
          </g>
        </g>
        )}

        {/* Panel 1 (index 0): Orange & Pink character */}
        {showPanel(0) && (
        <g transform={shift(0)}>
          <g clipPath={`url(#${clip2Id})`}>
            <g transform={scaleChar(0)}>
            <path d="M126.852 203.586C126.459 202.538 126.121 201.195 124.969 200.673C124.075 200.268 122.926 200.427 121.973 200.518C119.498 200.757 117.133 201.311 114.723 201.875C111.349 202.664 101.316 205.963 99.5613 201.459C98.892 199.742 99.7323 197.745 100.507 196.185C101.226 194.738 102.03 193.291 102.915 191.932C104.608 189.333 110.19 182.342 109.161 179.45C108.689 178.124 106.616 177.224 105.373 176.664C101.075 174.732 89.5936 171.463 88.0417 167.441C87.7229 166.615 87.7948 165.713 88.1905 164.922C91.0014 159.298 106.653 157.742 108.947 153.392C109.413 152.51 109.184 151.432 108.872 150.541C107.269 145.966 97.5446 135.274 99.6648 131.041C100.099 130.176 100.872 129.58 101.814 129.27C107.551 127.385 123.949 135.092 126.206 130.948C128.804 126.175 126.21 110.152 131.922 108.288C133 107.937 134.138 108.176 135.119 108.667C141.648 111.935 144.753 121.229 151.767 123.778C158.038 121.381 162.008 112.282 167.905 108.884C170.836 107.196 173.1 108.54 174.299 111.347C176.554 116.755 174.424 127.275 177.848 131.902C180.3 132.367 182.989 132.042 185.418 131.576C189.404 130.811 200.861 126.757 203.538 130.64C204.19 131.584 204.125 132.817 203.871 133.873C203.381 135.911 202.15 137.978 201.058 139.772C199.687 142.026 192.835 151.192 194.188 153.26C197.455 158.254 217.005 160.146 215.383 167.157C215.003 168.801 213.381 169.981 211.957 170.824C208.438 172.908 194.923 176.686 194.079 179.844C193.559 181.79 196.603 186.056 197.712 187.76C199.508 190.52 204.699 197.6 203.928 200.809C203.701 201.752 203.108 202.598 202.244 203.112C199.695 204.627 193.972 203.163 191.171 202.5C188.282 201.816 180.479 199.437 178.089 200.857C176.973 201.52 176.571 203.079 176.319 204.236C176.014 205.637 175.917 207.035 175.912 208.463C178.896 210.842 182.766 216.601 184.878 219.747C190.847 228.688 195.846 238.187 199.797 248.098C200.833 250.634 202.069 253.51 202.838 256.102H200.651H176.238H174.423H124.159H121.912H102.144H100.048C104.305 239.995 109.632 224.246 120.225 210.781C122.308 208.133 124.718 206.051 126.852 203.586Z" fill="#010000" />
            <path d="M102.146 256.103C106.278 238.787 113.877 219.081 127.209 206.268C128.54 217.385 127.983 235.312 142.724 216.805C142.799 216.709 142.872 216.612 142.942 216.512C146.655 220.319 155.951 220.446 160.022 216.732C160.103 216.659 160.181 216.583 160.257 216.505C162.068 218.588 167.197 224.449 170.059 224.571C175.801 224.816 175.129 214.628 175.64 211.059C184.501 220.986 190.773 232.816 196.189 244.708C197.887 248.435 199.392 252.221 200.652 256.103H176.24H174.424H124.16H121.913H102.146Z" fill="#F58853" />
            <path d="M121.912 256.103C121.723 248.36 121.826 240.614 122.221 232.878C122.331 230.833 122.372 228.777 122.531 226.74C122.598 225.891 123.12 224.962 124.16 225.141C124.41 225.444 124.509 225.65 124.49 226.056C124.041 236.067 124.125 246.081 124.159 256.103H121.912Z" fill="#010000" />
            <path d="M173.667 225.367L175.44 225.522C175.609 227.368 175.62 229.357 175.645 231.216C175.757 239.545 176.127 247.948 175.887 256.275H174.071C174.134 250.212 174.086 244.147 173.925 238.085C173.812 234.338 173.343 228.948 173.667 225.367Z" fill="#010000" />
            <path d="M132.58 109.958C138.372 111.241 143.081 121.151 148.41 124.484C149.707 125.296 151.334 125.763 152.872 125.377C157.033 124.331 163.075 115.931 166.313 112.709C167.244 111.782 168.498 110.482 169.873 110.238C170.353 110.154 170.863 110.209 171.268 110.483C173.473 111.975 173.618 123.41 174.017 126.328C174.306 128.447 174.775 132.036 176.709 133.414C179.834 135.641 188.391 132.858 192.014 132.005C193.705 131.607 195.415 131.292 197.14 131.061C198.459 130.894 200.542 130.645 201.626 131.541C203.842 133.373 194.486 145.873 193.423 148.002C192.688 149.475 192.066 151.203 192.141 152.854C192.387 158.274 207.947 160.8 212.369 164.667C212.835 165.075 213.577 165.845 213.612 166.46C211.605 170.921 198.521 173.137 194.03 176.697C192.886 177.603 192.085 178.855 192.079 180.306C192.063 184.302 198.608 192.476 200.767 196.553C201.335 197.625 202.114 199.039 201.971 200.273C201.918 200.732 201.701 201.127 201.313 201.41C198.942 203.134 186.476 199.171 182.889 198.662C180.947 198.387 178.348 198.178 176.699 199.389C173.349 201.848 173.556 213.804 173.015 217.805C172.732 219.898 172.255 221.443 170.444 222.774C164.573 221.315 156.918 205.117 150.466 207.268C144.11 209.387 139.471 220.177 132.848 222.832C127.754 218.549 131.519 205.176 127.463 200.112C123.753 195.48 108.994 202.523 103.247 201.796C102.728 201.731 101.975 201.531 101.669 201.088C100.054 198.75 106.911 189.748 108.29 187.532C109.392 185.759 110.532 183.882 111.093 181.879C111.378 180.86 111.527 179.707 111.09 178.708C108.658 173.137 93.3029 172.341 89.5869 166.239C92.8264 160.968 105.433 159.983 110.212 155.245C115.728 149.776 98.8703 136.132 101.848 131.526C103.169 129.482 114.118 132.773 117.643 133.527C119.379 133.906 121.149 134.127 122.928 134.186C124.194 134.227 125.812 134.113 126.748 133.251C131.368 128.991 128.192 113.868 132.58 109.958Z" fill="#F8B2CB" />
            <path d="M167.262 150.24C174.625 149.043 181.603 153.793 182.826 160.833C184.048 167.874 179.049 174.523 171.677 175.662C164.346 176.795 157.436 172.051 156.221 165.051C155.006 158.051 159.942 151.429 167.262 150.24Z" fill="#010000" />
            <path d="M167.666 152.279C171.703 151.96 174.569 152.391 177.494 155.219C179.888 157.535 180.285 158.977 181.002 162.039C177.933 162.414 174.742 162.977 171.584 163.37C168.342 163.625 161.753 163.955 158.644 162.672C157.045 162.012 159.288 157.876 160.06 156.825C161.967 154.23 164.395 152.862 167.666 152.279Z" fill="#F58853" />
            <path d="M180.388 163.872C180.554 163.952 180.603 164.009 180.743 164.124C180.842 164.581 180.723 165.473 180.571 165.934C177.502 175.25 164.732 176.779 159.553 168.261C158.928 167.263 158.508 165.923 158.149 164.82C161.867 165.368 167.106 165.957 170.855 165.309L170.872 165.362C172.209 169.38 176.339 171.141 179.299 167.231C179.926 166.403 179.88 164.897 180.388 163.872Z" fill="#FEFEFE" />
            <path d="M131.722 150.23C139.058 149.098 145.967 153.856 147.164 160.864C148.361 167.872 143.394 174.483 136.062 175.639C128.713 176.798 121.774 172.037 120.574 165.012C119.374 157.987 124.368 151.364 131.722 150.23Z" fill="#010000" />
            <path d="M132.973 152.156C138.117 151.693 142.245 154.257 144.303 158.703C144.76 159.693 145.112 160.83 145.467 161.863C142.56 162.557 138.301 163.171 135.288 163.381C133.706 163.565 122.214 164.291 122.526 161.873C123.249 156.255 127.125 152.768 132.973 152.156Z" fill="#F58853" />
            <path d="M144.22 164.102C144.513 164.111 144.724 164.144 145.014 164.185C145.216 164.505 145.284 164.825 145.165 165.213C142.288 174.567 130.572 177.274 124.189 168.812C123.421 167.492 123.028 166.176 122.573 164.746C126.36 165.458 131.352 165.855 135.226 165.341C135.845 167.34 136.98 169.166 139.365 169.412C140.443 169.522 141.522 169.213 142.359 168.554C143.911 167.343 144.031 165.829 144.22 164.102Z" fill="#FEFEFE" />
            <path d="M168.511 180.168C168.985 180.271 168.813 180.184 169.168 180.496C170.122 182.458 163.641 186.327 162.125 187.026C155.312 190.167 148.15 189.911 141.07 187.755C140.422 187.459 140.129 187.392 139.891 186.769C140.042 186.404 140.478 185.902 140.798 185.906C142.685 185.97 144.6 186.804 146.472 187.077C152.733 187.99 159.386 187.172 164.443 183.277C165.798 182.233 166.975 180.972 168.511 180.168Z" fill="#010000" />
            <path d="M168.694 143.247C169.861 143.081 174.649 143.444 173.045 145.459C170.707 146.07 168.468 144.664 166.315 145.924C165.155 146.603 164.427 147.544 163.615 148.549C163.135 149.195 162.995 149.786 162.386 150.421C161.865 150.627 162.083 150.612 161.56 150.506C160.38 149.539 160.924 148.519 161.674 147.553C163.621 145.044 165.365 143.708 168.694 143.247Z" fill="#010000" />
            <path d="M167.796 176.701C168.728 176.643 169.541 176.694 170.387 177.128C171.218 177.551 171.831 178.281 172.081 179.148C172.362 180.092 172.366 181.429 171.827 182.332C171.614 182.689 170.851 182.711 170.36 182.794C169.511 181.959 170.547 180.382 169.875 179.085C168.804 178.18 166.935 179.758 166.181 178.517C166.139 177.06 166.511 177.091 167.796 176.701Z" fill="#010000" />
            <path d="M151.157 209.054C151.368 209.041 151.58 209.045 151.791 209.066C154.24 209.295 157.655 213.338 159.184 215.094C157.101 216.549 154.722 217.463 152.139 217.586C148.694 217.53 146.955 216.752 144.099 215.04C146.608 212.894 147.608 210.684 151.157 209.054Z" fill="#F8B2CB" />
            <path d="M133.05 143.249C134.199 143.079 138.665 143.481 137.428 145.366C136.239 145.883 133.683 145.251 132.191 145.48C130.162 145.793 129.237 146.777 128.074 148.239C127.63 148.956 126.764 150.841 125.751 150.481C124.91 149.416 126.028 147.434 126.78 146.548C128.519 144.5 130.343 143.574 133.05 143.249Z" fill="#010000" />
            </g>
          </g>
        </g>
        )}
      </g>
    </svg>
  );
};

/**
 * Interactive 5-sector comic strip used by `marquee-ledge` so hovering any sector
 * triggers its protrusion/spotlight animation without clipping head breakouts.
 */
const InteractiveMarqueeSectors: React.FC<{
  sizeSpec: MarqueeSizeSpec;
  hoverVariant: MarqueeHoverVariant;
  borderCol: string;
  borderWeight?: 'thick' | 'thin' | 'soft' | 'borderless';
  cornerStyle?: 'rounded' | 'square';
  isDarkSurface: boolean;
}> = ({
  sizeSpec,
  hoverVariant,
  borderCol,
  borderWeight = 'thick',
  cornerStyle = 'rounded',
  isDarkSurface,
}) => {
  const isThin = borderWeight === 'thin';
  const isSoft = borderWeight === 'soft';
  const isBorderless = borderWeight === 'borderless';
  const isSquare = cornerStyle === 'square';
  const activeRingWidth = isThin || isSoft || isBorderless ? 'ring-[1px]' : 'ring-[1.5px]';
  const activeBorderWidth = isThin || isSoft || isBorderless ? 'border' : 'border-[1.5px]';
  const ringCol = isDarkSurface
    ? 'ring-white/80'
    : isSoft
      ? 'ring-[#71717A]/60'
      : isBorderless
        ? 'ring-[#09090B]'
        : 'ring-[#09090B]';
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [vbX, vbY, vbW, vbH] = sizeSpec.viewBox.split(' ').map(Number);
  const sectorW = vbW / CREW_PANELS.length;
  const aspectUtility = sizeSpec.aspectClass.replace(/\bblock\b/g, '').trim();
  const clipsToStrip = hoverVariant === 'accordion' || hoverVariant === 'spotlight-lift';

  return (
    <div
      data-swarm-media
      data-swarm-beat={0.95}
      data-marquee-hover={hoverVariant}
      onMouseLeave={() => setHoveredIdx(null)}
      className={`relative flex ${aspectUtility} ${
        isSquare ? 'rounded-none' : 'rounded-xl'
      } border ${borderCol} ${
        clipsToStrip ? 'overflow-hidden' : 'overflow-visible'
      } select-none`}
    >
      {CREW_PANELS.map((panel, idx) => {
        const isHovered = hoveredIdx === panel.index;
        const hasOtherHovered = hoveredIdx !== null && !isHovered;
        const isFirst = idx === 0;
        const isLast = idx === CREW_PANELS.length - 1;
        const sectorViewBox = `${(vbX + idx * sectorW).toFixed(2)} ${vbY} ${sectorW.toFixed(2)} ${vbH}`;

        const cornerRadiusClass = isSquare
          ? ''
          : isFirst
            ? 'rounded-l-[11px]'
            : isLast
              ? 'rounded-r-[11px]'
              : '';

        const isCardPopStyle =
          hoverVariant === 'card-pop' ||
          hoverVariant === 'tilt-card' ||
          hoverVariant === 'combo-pop';

        let outerFlexStyle: React.CSSProperties | undefined;
        let cardFrameStyle: React.CSSProperties | undefined;
        let cardFrameClass = cornerRadiusClass;
        let cardBackdropClass = cornerRadiusClass;
        let charClass = '';
        let charStyle: React.CSSProperties = { transformOrigin: '50% 100%' };
        const tiltDeg = idx % 2 === 0 ? -2.4 : 2.4;

        if (!shouldReduceMotion) {
          if (hoverVariant === 'accordion') {
            outerFlexStyle = {
              flexGrow: isHovered ? 1.85 : hasOtherHovered ? 0.79 : 1,
              flexShrink: 1,
              flexBasis: '0%',
            };
            cardBackdropClass = isHovered
              ? `${activeRingWidth} ring-inset ${ringCol} ${cornerRadiusClass}`
              : cornerRadiusClass;
            if (isHovered) {
              charStyle = {
                transformOrigin: '50% 100%',
                transform: 'scale(1.32)',
              };
            }
          } else if (hoverVariant === 'head-peek') {
            cardBackdropClass = isHovered
              ? `brightness-[1.04] ${cornerRadiusClass}`
              : cornerRadiusClass;
            if (isHovered) {
              charStyle = {
                transformOrigin: '50% 100%',
                transform: `scale(1.68) rotate(${tiltDeg}deg)`,
              };
            }
          } else if (hoverVariant === 'card-pop') {
            cardFrameClass = isHovered
              ? `overflow-hidden -translate-y-3 scale-[1.09] rounded-xl ${activeBorderWidth} ${borderCol} ${
                  isDarkSurface
                    ? 'shadow-[0_6px_0_rgba(255,255,255,0.24)]'
                    : isThin
                      ? 'shadow-[0_3px_0_rgba(24,24,27,0.3)]'
                      : isSoft
                        ? 'shadow-[0_4px_12px_rgba(9,9,11,0.12)]'
                        : 'shadow-[0_6px_0_#09090B]'
                }`
              : cornerRadiusClass;
            cardBackdropClass = isHovered ? 'rounded-[10px]' : cornerRadiusClass;
            charClass = isHovered ? 'scale-[1.1]' : '';
          } else if (hoverVariant === 'tilt-card') {
            if (isHovered) {
              cardFrameStyle = {
                transform: `translateY(-10px) scale(1.09) rotate(${tiltDeg}deg)`,
              };
              cardFrameClass = `overflow-hidden rounded-xl ${activeBorderWidth} ${borderCol} ${
                isDarkSurface
                  ? 'shadow-[5px_5px_0_rgba(255,255,255,0.24)]'
                  : isThin
                    ? 'shadow-[3px_3px_0_rgba(24,24,27,0.28)]'
                    : isSoft
                      ? 'shadow-[0_6px_14px_rgba(9,9,11,0.12)]'
                      : 'shadow-[5px_5px_0_#09090B]'
              }`;
              cardBackdropClass = 'rounded-[10px]';
              charClass = 'scale-[1.08]';
            } else {
              cardBackdropClass = cornerRadiusClass;
            }
          } else if (hoverVariant === 'combo-pop') {
            if (isHovered) {
              cardFrameStyle = {
                transformOrigin: '50% 100%',
                transform: 'translateY(-8px) scale(1.06)',
              };
              cardFrameClass = 'overflow-visible';
              cardBackdropClass = `rounded-xl ${activeBorderWidth} ${borderCol} ${
                isDarkSurface
                  ? 'shadow-[0_5px_0_rgba(255,255,255,0.24)]'
                  : isThin
                    ? 'shadow-[0_3px_0_rgba(24,24,27,0.28)]'
                    : isSoft
                      ? 'shadow-[0_5px_12px_rgba(9,9,11,0.12)]'
                      : 'shadow-[0_5px_0_#09090B]'
              }`;
              charStyle = {
                transformOrigin: '50% 100%',
                transform: 'scale(1.54)',
              };
            } else {
              cardBackdropClass = cornerRadiusClass;
            }
          } else if (hoverVariant === 'spotlight-lift') {
            cardBackdropClass = isHovered
              ? `brightness-[1.05] ${activeRingWidth} ring-inset ${ringCol} ${cornerRadiusClass}`
              : cornerRadiusClass;
            if (isHovered) {
              charStyle = {
                transformOrigin: '50% 100%',
                transform: 'scale(1.36)',
              };
            }
          }
        }

        const showRightDivider = !isLast && !(isHovered && isCardPopStyle);

        return (
          <div
            key={panel.index}
            data-marquee-sector={panel.index}
            onMouseEnter={() => setHoveredIdx(panel.index)}
            style={outerFlexStyle}
            className={`relative flex-1 min-w-0 h-full cursor-pointer transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isHovered ? 'z-30' : 'z-10'
            }`}
          >
            <div
              style={cardFrameStyle}
              className={`relative w-full h-full transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${cardFrameClass}`}
            >
              {/* Colored panel backdrop */}
              <div
                style={{ backgroundColor: panel.bg }}
                className={`absolute inset-0 z-0 pointer-events-none transition-[opacity,filter,border-radius,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                  showRightDivider ? `border-r ${borderCol}` : ''
                } ${cardBackdropClass}`}
              />

              {/* Vector character layer — isolated above backdrop so pop-out characters never go behind card */}
              <div className="relative z-20 isolate w-full h-full flex items-end justify-center pointer-events-none">
                <CrewVectorArtwork
                  viewBox={sectorViewBox}
                  preserveAspectRatio="xMidYMax meet"
                  showBackdrop={false}
                  panelIndex={panel.index}
                  characterScale={sizeSpec.characterScale}
                  style={charStyle}
                  className={`w-full h-full block overflow-visible transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${charClass}`}
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/**
 * Renders the top border visual integration for the Tool Selection card ("Tools." / "What it does.")
 * in two layout slots:
 * - placement="outside-top": Elements that sit ON TOP of or bridge the top border (rendered before the bordered card).
 * - placement="inside-top": Elements that sit FLUSH INSIDE the top of the bordered card.
 */
export const ExplainerTopBorderArtwork: React.FC<{
  variant: ExplainerTopBorderVariant;
  placement: 'outside-top' | 'inside-top';
  marqueeSize?: MarqueeBoxSizeVariant;
  marqueeHover?: MarqueeHoverVariant;
  borderWeight?: 'thick' | 'thin' | 'soft' | 'borderless';
  cornerStyle?: 'rounded' | 'square';
  isDarkSurface?: boolean;
}> = ({
  variant,
  placement,
  marqueeSize = 'balanced',
  marqueeHover = 'head-peek',
  borderWeight = 'thick',
  cornerStyle = 'rounded',
  isDarkSurface = false,
}) => {
  const borderCol = isDarkSurface
    ? 'border-white/25'
    : borderWeight === 'thin' || borderWeight === 'borderless'
      ? 'border-[#18181B]/45'
      : borderWeight === 'soft'
        ? 'border-[#D4D4D8]'
        : 'border-[#09090B]';
  const trayBorderWidth = borderWeight === 'thick' ? 'border-[1.5px]' : 'border';

  if (variant === 'off') return null;

  if (placement === 'outside-top') {
    if (variant === 'perched-crew') {
      return (
        <div
          data-explainer-top-vector="perched-crew"
          aria-hidden="true"
          className="relative z-20 px-6 sm:px-10 -mb-[2px] pointer-events-none select-none"
        >
          <CrewVectorArtwork
            viewBox="16 86 1338 170"
            showBackdrop={false}
            alignBaselines
            className="w-full h-auto block"
          />
        </div>
      );
    }

    if (variant === 'stamped-tabs') {
      return (
        <div
          data-explainer-top-vector="stamped-tabs"
          aria-hidden="true"
          className="relative z-20 grid grid-cols-5 gap-1.5 sm:gap-2.5 px-7 sm:px-11 -mb-[1.5px] select-none"
        >
          {CREW_PANELS.map((panel) => (
            <div
              key={panel.index}
              style={{ backgroundColor: panel.bg }}
              className={`rounded-t-xl sm:rounded-t-2xl border-[1.5px] border-b-0 ${borderCol} overflow-hidden pt-1.5 sm:pt-2 transition-transform duration-200 hover:-translate-y-1.5 shadow-[0_-2px_0_rgba(9,9,11,0.04)]`}
            >
              <CrewVectorArtwork
                viewBox={panel.tightViewBox}
                showBackdrop={false}
                className="w-full h-auto block"
              />
            </div>
          ))}
        </div>
      );
    }

    if (variant === 'arch-portals') {
      return (
        <div
          data-explainer-top-vector="arch-portals"
          aria-hidden="true"
          className="relative z-20 grid grid-cols-5 gap-2 sm:gap-4 px-7 sm:px-12 -mb-[1.5px] select-none"
        >
          {CREW_PANELS.map((panel) => (
            <div
              key={panel.index}
              style={{ backgroundColor: panel.bg }}
              className={`rounded-t-full border-[1.5px] border-b-0 ${borderCol} overflow-hidden pt-3 sm:pt-5 px-1 sm:px-2 transition-transform duration-200 hover:-translate-y-1.5`}
            >
              <CrewVectorArtwork
                viewBox={panel.tightViewBox}
                showBackdrop={false}
                className="w-full h-auto block"
              />
            </div>
          ))}
        </div>
      );
    }

    return null;
  }

  // placement === 'inside-top'
  if (variant === 'frieze-flush') {
    return (
      <div
        data-explainer-top-vector="frieze-flush"
        aria-hidden="true"
        className={`w-full overflow-hidden rounded-t-[22.5px] sm:rounded-t-[26.5px] border-b-[1.5px] ${borderCol} select-none`}
      >
        <CrewVectorArtwork
          viewBox="2 58 1366 196.5"
          preserveAspectRatio="xMidYMax slice"
          className="w-full aspect-[1366/196.5] block"
        />
      </div>
    );
  }

  if (variant === 'marquee-ledge') {
    const sizeSpec = resolveMarqueeSizeSpec(marqueeSize);
    return (
      <div
        data-explainer-top-vector="marquee-ledge"
        data-marquee-size={sizeSpec.id}
        className={`relative z-20 px-4 sm:px-8 ${sizeSpec.marginTopClass} mb-1 sm:mb-2 select-none transition-[margin] duration-200`}
      >
        <div
          data-swarm-box="tray"
          data-swarm-shade="#E8EAEF"
          data-swarm-beat={0.72}
          className={`mx-auto ${sizeSpec.maxWidthClass} ${
            cornerStyle === 'square' ? 'rounded-none' : 'rounded-2xl'
          } ${trayBorderWidth} ${borderCol} transition-[max-width] duration-200 ${
            isDarkSurface
              ? 'bg-[#1C1C21] shadow-[0_4px_0_rgba(255,255,255,0.2)]'
              : borderWeight === 'borderless'
                ? 'bg-white'
                : borderWeight === 'thick'
                  ? 'bg-white shadow-[0_4px_0_#09090B]'
                  : borderWeight === 'thin'
                    ? 'bg-white'
                    : 'bg-white shadow-[0_2px_8px_rgba(9,9,11,0.06)]'
          } p-1.5 sm:p-2`}
        >
          <InteractiveMarqueeSectors
            sizeSpec={sizeSpec}
            hoverVariant={marqueeHover}
            borderCol={
              isDarkSurface
                ? 'border-white/25'
                : borderWeight === 'soft'
                  ? 'border-[#D4D4D8]'
                  : 'border-[#09090B]'
            }
            borderWeight={borderWeight}
            cornerStyle={cornerStyle}
            isDarkSurface={isDarkSurface}
          />
        </div>
      </div>
    );
  }

  if (variant === 'slim-ribbon') {
    return (
      <div
        data-explainer-top-vector="slim-ribbon"
        aria-hidden="true"
        className={`w-full overflow-hidden rounded-t-[22.5px] sm:rounded-t-[26.5px] border-b-[1.5px] ${borderCol} select-none`}
      >
        <CrewVectorArtwork
          viewBox="2 98 1366 96"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-[56px] sm:h-[78px] block"
        />
      </div>
    );
  }

  if (variant === 'yellow-mat') {
    return (
      <div
        data-explainer-top-vector="yellow-mat"
        aria-hidden="true"
        className={`w-full rounded-t-[22.5px] sm:rounded-t-[26.5px] bg-[#FFC501] p-2.5 sm:p-4 border-b-[1.5px] ${borderCol} select-none`}
      >
        <div
          className="overflow-hidden rounded-xl border-[1.5px] border-[#09090B] shadow-[0_3px_0_#09090B]"
        >
          <CrewVectorArtwork
            viewBox="2 62 1366 192.5"
            preserveAspectRatio="xMidYMax slice"
            className="w-full aspect-[1366/192.5] block"
          />
        </div>
      </div>
    );
  }

  return null;
};

/**
 * Miniature diagram icon rendered inside each visual test button so the user
 * sees the exact border placement at a glance.
 */
export const ExplainerTopBorderThumb: React.FC<{
  variant: ExplainerTopBorderVariant;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : 'rgba(255,255,255,0.75)';
  const cardFill = isActive ? 'rgba(24,24,27,0.08)' : 'rgba(255,255,255,0.08)';

  return (
    <svg
      viewBox="0 0 28 18"
      fill="none"
      aria-hidden="true"
      className="w-[24px] h-[15px] shrink-0"
    >
      {variant === 'frieze-flush' && (
        <>
          <rect x="1" y="2" width="26" height="14" rx="3" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={1.6 + i * 4.96} y="2.5" width="4.96" height="5.5" fill={c} />
          ))}
          <line x1="1" y1="8" x2="27" y2="8" stroke={stroke} strokeWidth="1" />
        </>
      )}

      {variant === 'perched-crew' && (
        <>
          <rect x="1" y="7" width="26" height="9.5" rx="2.5" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          {PANEL_COLORS.map((c, i) => (
            <circle key={c} cx={4.6 + i * 4.7} cy="4.8" r="2" fill={c} stroke={stroke} strokeWidth="0.65" />
          ))}
        </>
      )}

      {variant === 'marquee-ledge' && (
        <>
          <rect x="1" y="6" width="26" height="10.5" rx="2.5" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          <rect x="4" y="2" width="20" height="7" rx="1.6" fill="white" stroke={stroke} strokeWidth="1" />
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={5 + i * 3.6} y="3" width="3.6" height="5" fill={c} />
          ))}
        </>
      )}

      {variant === 'stamped-tabs' && (
        <>
          <rect x="1" y="7" width="26" height="9.5" rx="2.5" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          {PANEL_COLORS.map((c, i) => (
            <path
              key={c}
              d={`M ${3 + i * 4.6} 7 V 3.5 Q ${3 + i * 4.6} 2 ${4.5 + i * 4.6} 2 H ${5.3 + i * 4.6} Q ${6.8 + i * 4.6} 2 ${6.8 + i * 4.6} 3.5 V 7 Z`}
              fill={c}
              stroke={stroke}
              strokeWidth="0.7"
            />
          ))}
        </>
      )}

      {variant === 'arch-portals' && (
        <>
          <rect x="1" y="7.5" width="26" height="9" rx="2.5" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          {PANEL_COLORS.map((c, i) => (
            <path
              key={c}
              d={`M ${3.1 + i * 4.55} 7.5 V 4.8 A 1.85 1.85 0 0 1 ${6.8 + i * 4.55} 4.8 V 7.5 Z`}
              fill={c}
              stroke={stroke}
              strokeWidth="0.7"
            />
          ))}
        </>
      )}

      {variant === 'slim-ribbon' && (
        <>
          <rect x="1" y="2.5" width="26" height="13.5" rx="3" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={1.6 + i * 4.96} y="3" width="4.96" height="3" fill={c} />
          ))}
          <line x1="1" y1="6" x2="27" y2="6" stroke={stroke} strokeWidth="0.9" />
        </>
      )}

      {variant === 'yellow-mat' && (
        <>
          <rect x="1" y="2" width="26" height="14" rx="3" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
          <rect x="1.5" y="2.5" width="25" height="7" rx="2" fill="#FFC501" />
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={3.2 + i * 4.32} y="3.7" width="4.32" height="4.4" fill={c} />
          ))}
          <line x1="1" y1="9.5" x2="27" y2="9.5" stroke={stroke} strokeWidth="1" />
        </>
      )}

      {variant === 'off' && (
        <rect x="1" y="3" width="26" height="12.5" rx="3" stroke={stroke} strokeWidth="1.2" fill={cardFill} />
      )}
    </svg>
  );
};

/**
 * Miniature proportional marquee diagram icon rendered inside each Box Size
 * visual button so the relative width/height of the framed plaque is obvious.
 */
export const MarqueeSizeThumb: React.FC<{
  size: MarqueeBoxSizeVariant;
  isActive: boolean;
}> = ({ size, isActive }) => {
  const spec = resolveMarqueeSizeSpec(size);
  const stroke = isActive ? '#18181B' : 'rgba(255,255,255,0.78)';
  const cardFill = isActive ? 'rgba(24,24,27,0.08)' : 'rgba(255,255,255,0.08)';
  const w = spec.thumbWidth;
  const h = spec.thumbHeight;
  const x = (28 - w) / 2;
  const y = 7.5 - h / 2;
  const panelW = (w - 2) / PANEL_COLORS.length;

  return (
    <svg
      viewBox="0 0 28 16"
      fill="none"
      aria-hidden="true"
      className="w-[24px] h-[14px] shrink-0"
    >
      <rect x="1" y="7" width="26" height="8" rx="2.2" stroke={stroke} strokeWidth="1.1" fill={cardFill} />
      <rect x={x} y={y} width={w} height={h} rx="1.4" fill="white" stroke={stroke} strokeWidth="1" />
      {PANEL_COLORS.map((c, i) => (
        <rect
          key={c}
          x={x + 1 + i * panelW}
          y={y + 0.9}
          width={panelW}
          height={Math.max(1.5, h - 1.8)}
          fill={c}
        />
      ))}
    </svg>
  );
};

/**
 * Miniature hover-animation diagram rendered inside each Sector Hover direction
 * visual button so each animation style is recognizable at a glance.
 */
export const MarqueeHoverThumb: React.FC<{
  variant: MarqueeHoverVariant;
  isActive: boolean;
}> = ({ variant, isActive }) => {
  const stroke = isActive ? '#18181B' : 'rgba(255,255,255,0.78)';
  const cardFill = isActive ? 'rgba(24,24,27,0.08)' : 'rgba(255,255,255,0.12)';

  return (
    <svg
      viewBox="0 0 28 16"
      fill="none"
      aria-hidden="true"
      className="w-[24px] h-[14px] shrink-0"
    >
      <rect x="2" y="5" width="24" height="9" rx="2" fill={cardFill} stroke={stroke} strokeWidth="1" />
      {variant === 'head-peek' && (
        <>
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={3.2 + i * 4.3} y="6.2" width="4.3" height="6.6" fill={c} opacity={i === 2 ? 1 : 0.65} />
          ))}
          <circle cx="14" cy="4.2" r="3" fill="#ECA741" stroke={stroke} strokeWidth="1" />
        </>
      )}
      {variant === 'card-pop' && (
        <>
          {PANEL_COLORS.map((c, i) =>
            i === 2 ? null : <rect key={c} x={3.2 + i * 4.3} y="6.4" width="4.3" height="6.2" fill={c} opacity="0.65" />
          )}
          <rect x="11" y="2.2" width="6.2" height="10.8" rx="1.2" fill="#19294F" stroke={stroke} strokeWidth="1.1" />
          <circle cx="14.1" cy="7.5" r="1.7" fill="#ECA741" />
        </>
      )}
      {variant === 'combo-pop' && (
        <>
          {PANEL_COLORS.map((c, i) =>
            i === 2 ? null : <rect key={c} x={3.2 + i * 4.3} y="6.4" width="4.3" height="6.2" fill={c} opacity="0.65" />
          )}
          <rect x="11.2" y="3.8" width="5.8" height="9" rx="1.1" fill="#19294F" stroke={stroke} strokeWidth="1" />
          <circle cx="14.1" cy="3.6" r="2.5" fill="#ECA741" stroke={stroke} strokeWidth="0.95" />
        </>
      )}
      {variant === 'accordion' && (
        <>
          <rect x="3.2" y="6.2" width="3" height="6.6" fill="#9EC6E7" opacity="0.7" />
          <rect x="6.2" y="6.2" width="3" height="6.6" fill="#9A529C" opacity="0.7" />
          <rect x="9.2" y="5.6" width="9.6" height="7.8" fill="#19294F" stroke={stroke} strokeWidth="1" />
          <circle cx="14" cy="9.5" r="2.1" fill="#ECA741" />
          <rect x="18.8" y="6.2" width="3" height="6.6" fill="#FBA1B9" opacity="0.7" />
          <rect x="21.8" y="6.2" width="3" height="6.6" fill="#FAECC4" opacity="0.7" />
        </>
      )}
      {variant === 'tilt-card' && (
        <>
          {PANEL_COLORS.map((c, i) =>
            i === 2 ? null : <rect key={c} x={3.2 + i * 4.3} y="6.4" width="4.3" height="6.2" fill={c} opacity="0.65" />
          )}
          <g transform="rotate(-7 14 8)">
            <rect x="11" y="2.8" width="6" height="10" rx="1.1" fill="#19294F" stroke={stroke} strokeWidth="1.05" />
            <circle cx="14" cy="7.5" r="1.6" fill="#ECA741" />
          </g>
        </>
      )}
      {variant === 'spotlight-lift' && (
        <>
          {PANEL_COLORS.map((c, i) => (
            <rect key={c} x={3.2 + i * 4.3} y="6.2" width="4.3" height="6.6" fill={c} opacity={i === 2 ? 1 : 0.35} />
          ))}
          <circle cx="14" cy="9.5" r="2.3" fill="#ECA741" stroke={stroke} strokeWidth="0.9" />
        </>
      )}
    </svg>
  );
};

/**
 * Renders an individual Rally crew mascot vector on its panel color wash (or transparent),
 * used for People / Community avatars, cards, and header clusters.
 */
export const CrewMemberVector: React.FC<{
  index: number;
  withBackdrop?: boolean;
  className?: string;
}> = ({ index, withBackdrop = true, className = 'w-full h-full' }) => {
  const safeIdx = ((index % CREW_PANELS.length) + CREW_PANELS.length) % CREW_PANELS.length;
  const panel = CREW_PANELS[safeIdx];

  return (
    <div
      style={withBackdrop ? { backgroundColor: panel.bg } : undefined}
      className={`relative overflow-hidden flex items-end justify-center select-none ${className}`}
      aria-hidden="true"
    >
      <CrewVectorArtwork
        viewBox={panel.tightViewBox}
        preserveAspectRatio="xMidYMax meet"
        showBackdrop={false}
        panelIndex={panel.index}
        characterScale={1.08}
        className="w-full h-full block"
      />
    </div>
  );
};
