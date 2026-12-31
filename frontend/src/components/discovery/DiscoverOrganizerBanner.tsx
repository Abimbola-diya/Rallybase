import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Megaphone,
  Plus,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import organizerMegaphoneSvg from '../../assets/organizer-megaphone.svg';
import { CreateOpportunityModal } from '../organizer/CreateOpportunityModal';
import { BentoCtaGridOverlay, type BentoCtaPatternId } from '../workspace/SpacesFocusCard';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';

type HostLayoutMode =
  | 'standard'
  | 'split-stage'
  | 'left-stage-stacked'
  | 'action-rail'
  | 'ledger-columns'
  | 'corner-bleed'
  | 'centered-poster';

interface HostBannerDesignSpec {
  id: string;
  num: string;
  label: string;
  hint: string;
  swatchPrimary: string;
  swatchSecondary: string;
  layout: HostLayoutMode;
  patternId: BentoCtaPatternId;
  patternTone: 'light-bg' | 'vivid-bg' | 'black-bg';
  cellSize: number;
  cardBgStyle?: React.CSSProperties;
  cardClass: string;
  isDarkCard: boolean;
  eyebrowText: string;
  eyebrowClass: string;
  headlineClass: string;
  bodyClass: string;
  subLinkClass: string;
  headerPrimaryClass: string;
  headerSecondaryClass: string;
  buttonShapeClass: string;
  primaryCtaClass: string;
  secondaryCtaClass: string;
  stageClass: string;
  megaphoneSizeClass: string;
  dividerBorderClass: string;
  indexCode?: string;
}

const HOST_MARK_COLOR_BY_DESIGN: Record<string, string> = {
  'graph-paper': '#7C3AED',
  'electric-violet': '#7C3AED',
  'blush-poster': '#DB2777',
  'blueprint-split': '#1D4ED8',
  'obsidian-split': '#F26939',
  'solar-amber': '#D97706',
  'swiss-ledger': '#18181B',
  'mint-matrix': '#059669',
  'coral-broadcast': '#E65E5D',
  'cobalt-night': '#0284C7',
  'brutal-frame': '#09090B',
  'plum-velvet': '#9333EA',
  'sage-hardware': '#3F6212',
  'crimson-press': '#DC2626',
  'glacier-frost': '#0284C7',
  'peach-lemonade': '#E11D48',
  'command-rail': '#7C3AED',
  'centered-monument': '#7C3AED',
  'forest-botanical': '#059669',
  'corner-bleed': '#7C3AED',
  'obsidian-mega-left': '#F26939',
};

const HOST_MARK_COLOR_SWATCHES: ReadonlyArray<{
  id: string;
  label: string;
  color: string | null;
  swatch: string;
}> = [
  { id: 'auto', label: 'Auto', color: null, swatch: 'conic-gradient(#F26939, #09090B, #7C3AED, #1D4ED8, #F26939)' },
  { id: 'orange', label: 'Orange', color: '#F26939', swatch: '#F26939' },
  { id: 'black', label: 'Black', color: '#09090B', swatch: '#09090B' },
  { id: 'violet', label: 'Violet', color: '#7C3AED', swatch: '#7C3AED' },
  { id: 'cobalt', label: 'Cobalt', color: '#1D4ED8', swatch: '#1D4ED8' },
  { id: 'emerald', label: 'Emerald', color: '#059669', swatch: '#059669' },
  { id: 'berry', label: 'Berry', color: '#DB2777', swatch: '#DB2777' },
];

/**
 * Radiating sunburst mark paired beside the Host section heading.
 */
const HostSunburstMark: React.FC<{ color: string; className?: string }> = ({
  color,
  className = '',
}) => (
  <svg
    width="552"
    height="293"
    viewBox="0 0 552 293"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M358.523 0C378.726 7.63965 399.169 15.8711 419.305 23.7764C406.991 61.583 386.828 110.891 372.531 148.739C381.941 139.175 396.352 127.175 406.775 117.966L469.456 62.6894C482.968 75.751 500.645 93.0723 514.764 105.004C487.348 133.663 452.07 167.292 423.308 195.065C461.184 194.281 509.114 198.308 548.229 198.76C548.955 224.106 549.946 249.445 551.203 274.771C371.267 275.876 191.392 281.756 11.7676 292.402C9.59766 276.892 7.25195 261.405 4.73145 245.947C3.41016 235.946 1.59961 225.583 0 215.589C37.8359 213.721 80.2813 213.43 117.54 210.497C90.6533 182.86 56.1807 151.647 27.9551 124.506C38.0371 112.448 49.0928 99.6758 58.5029 87.2168C91.4512 113.777 124.614 144.982 157.814 170.628C143.498 133.101 124.858 90.7588 109.289 53.2851C129.157 44.7236 151.714 37.2724 172.203 28.7861C191.076 64.0898 211.965 99.8252 231.373 135.07C224.832 96.1465 226.108 45.3389 220.098 6.72264C241.186 4.99803 262.288 3.46386 283.403 2.12011C287.675 42.9873 295.006 89.5215 300.636 130.585C317.628 88.8554 339.998 41.6377 358.523 0Z"
      fill={color}
    />
  </svg>
);

const HOST_BANNER_DESIGNS: ReadonlyArray<HostBannerDesignSpec> = [
  {
    id: 'graph-paper',
    num: '01',
    label: 'Graph Paper',
    hint: 'Signature #FAFAFB architectural drafting grid with black pills',
    swatchPrimary: '#FAFAFB',
    swatchSecondary: '#09090B',
    layout: 'standard',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#FAFAFB] ring-1 ring-black/[0.06] shadow-[0_12px_36px_rgba(9,9,11,0.06)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-white/95 border border-[#E4E4E7] text-[#52525B]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/15 bg-white hover:border-[#09090B] hover:bg-[#F4F4F5] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#09090B]/10',
  },
  {
    id: 'electric-violet',
    num: '02',
    label: 'Electric Violet',
    hint: 'Signature Rally purple wash with vibrant violet header CTAs',
    swatchPrimary: '#F3EEFF',
    swatchSecondary: '#7C3AED',
    layout: 'standard',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 22,
    cardClass: 'bg-[#F5F2FF] ring-1 ring-[#7C3AED]/15 shadow-[0_14px_38px_rgba(124,58,237,0.09)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-white border border-[#DDD6FE] text-[#6D28D9]',
    headlineClass: 'text-[#1E1038]',
    bodyClass: 'text-[#5B4B7A]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#5B21B6] focus-visible:text-[#5B21B6]',
    headerPrimaryClass: 'border-[#7C3AED] bg-[#7C3AED] text-white hover:bg-[#6D28D9]',
    headerSecondaryClass: 'border-[#7C3AED]/45 bg-white text-[#4C1D95] hover:bg-[#F5F3FF]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#7C3AED] hover:bg-[#6D28D9] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#7C3AED]/25 bg-white hover:border-[#7C3AED] hover:bg-[#EDE9FE]/50 text-[#3B0764]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#7C3AED]/15',
  },
  {
    id: 'blush-poster',
    num: '03',
    label: 'Blush & Ink',
    hint: 'Rally Idea Lab rose canvas with crosshair ticks & pure black ink',
    swatchPrimary: '#FCE7F3',
    swatchSecondary: '#DB2777',
    layout: 'split-stage',
    patternId: 'crosshair-plus',
    patternTone: 'vivid-bg',
    cellSize: 26,
    cardClass: 'bg-[#FDF2F8] ring-1 ring-[#EC4899]/20 shadow-[0_14px_38px_rgba(219,39,119,0.08)]',
    isDarkCard: false,
    eyebrowText: 'Host Studio',
    eyebrowClass: 'bg-[#FCE7F3] border border-[#F9A8D4] text-[#9D174D]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#4A2538]',
    subLinkClass: 'text-[#DB2777] hover:text-[#9D174D] focus-visible:text-[#9D174D]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#9D174D] hover:border-[#9D174D]',
    headerSecondaryClass: 'border-[#09090B] bg-[#FDF2F8] text-[#09090B] hover:bg-[#FCE7F3]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/20 bg-white hover:border-[#09090B] text-[#09090B]',
    stageClass: 'bg-white/75 border-[#F9A8D4]/55',
    megaphoneSizeClass: 'w-[160px] h-[150px] sm:w-[196px] sm:h-[186px] lg:w-[228px] lg:h-[214px]',
    dividerBorderClass: 'border-[#F472B6]/25',
    indexCode: 'STAGE // 03',
  },
  {
    id: 'blueprint-split',
    num: '04',
    label: 'Blueprint CAD',
    hint: 'Technical dual-grid drafting sheet with cobalt coordinate rail',
    swatchPrimary: '#EFF6FF',
    swatchSecondary: '#1D4ED8',
    layout: 'split-stage',
    patternId: 'blueprint-cross',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#F8FBFF] ring-1 ring-[#1D4ED8]/20 shadow-[0_12px_34px_rgba(29,78,216,0.07)]',
    isDarkCard: false,
    eyebrowText: 'Spec // Host Mode',
    eyebrowClass: 'bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] font-mono',
    headlineClass: 'text-[#0F172A]',
    bodyClass: 'text-[#475569]',
    subLinkClass: 'text-[#1D4ED8] hover:text-[#1E40AF] focus-visible:text-[#1E40AF]',
    headerPrimaryClass: 'border-[#1D4ED8] bg-[#1D4ED8] text-white hover:bg-[#1E40AF]',
    headerSecondaryClass: 'border-[#1D4ED8]/40 bg-[#F8FBFF] text-[#1E3A8A] hover:bg-[#EFF6FF]',
    buttonShapeClass: 'rounded-lg',
    primaryCtaClass: 'bg-[#1D4ED8] hover:bg-[#1E40AF] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#1D4ED8]/25 bg-white hover:border-[#1D4ED8] text-[#1E3A8A]',
    stageClass: 'bg-[#EFF6FF]/75 border-[#93C5FD]/55',
    megaphoneSizeClass: 'w-[160px] h-[150px] sm:w-[196px] sm:h-[186px] lg:w-[228px] lg:h-[214px]',
    dividerBorderClass: 'border-[#1D4ED8]/20',
    indexCode: 'GRID // 24PX',
  },
  {
    id: 'obsidian-split',
    num: '05',
    label: 'Obsidian Stage',
    hint: 'Matte #09090B dark command panel paired with crisp paper stage',
    swatchPrimary: '#09090B',
    swatchSecondary: '#FAFAFB',
    layout: 'split-stage',
    patternId: 'fine-grid',
    patternTone: 'black-bg',
    cellSize: 24,
    cardClass: 'bg-[#09090B] ring-1 ring-white/15 shadow-[0_18px_48px_rgba(9,9,11,0.28)]',
    isDarkCard: true,
    eyebrowText: 'Organizer Studio',
    eyebrowClass: 'bg-white/10 border border-white/20 text-white/90',
    headlineClass: 'text-white',
    bodyClass: 'text-white/70',
    subLinkClass: 'text-[#09090B] hover:text-[#52525B] focus-visible:text-[#52525B]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-white hover:bg-[#F4F4F5] text-[#09090B]',
    secondaryCtaClass: 'border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#FAFAFB] border-white/15',
    megaphoneSizeClass: 'w-[162px] h-[152px] sm:w-[198px] sm:h-[188px] lg:w-[230px] lg:h-[218px]',
    dividerBorderClass: 'border-white/15',
  },
  {
    id: 'solar-amber',
    num: '06',
    label: 'Solar Amber',
    hint: 'Warm marigold grid echoing the megaphone gold sparks',
    swatchPrimary: '#FEF3C7',
    swatchSecondary: '#B45309',
    layout: 'standard',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#FFFBEB] ring-1 ring-[#F59E0B]/30 shadow-[0_12px_36px_rgba(217,119,6,0.08)]',
    isDarkCard: false,
    eyebrowText: 'Creator Grant Host',
    eyebrowClass: 'bg-[#FEF3C7] border border-[#FCD34D] text-[#92400E]',
    headlineClass: 'text-[#1C1917]',
    bodyClass: 'text-[#57534E]',
    subLinkClass: 'text-[#B45309] hover:text-[#92400E] focus-visible:text-[#92400E]',
    headerPrimaryClass: 'border-[#09090B] bg-[#FFD700] text-[#09090B] hover:bg-[#FACC15]',
    headerSecondaryClass: 'border-[#09090B] bg-[#FFFBEB] text-[#09090B] hover:bg-[#FEF3C7]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/20 bg-white hover:border-[#09090B] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#F59E0B]/25',
  },
  {
    id: 'swiss-ledger',
    num: '07',
    label: 'Swiss Ledger',
    hint: 'Warm ivory stock with vertical flutes and 3-column Swiss rules',
    swatchPrimary: '#F7F5EF',
    swatchSecondary: '#18181B',
    layout: 'ledger-columns',
    patternId: 'vertical-flutes',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#F8F6F0] ring-1 ring-[#18181B]/20 shadow-[0_10px_28px_rgba(9,9,11,0.05)]',
    isDarkCard: false,
    eyebrowText: '01 // Editorial Host',
    eyebrowClass: 'bg-white border border-[#18181B]/25 text-[#18181B] font-mono',
    headlineClass: 'text-[#18181B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#18181B] hover:text-[#52525B] focus-visible:text-[#52525B]',
    headerPrimaryClass: 'border-[#18181B] bg-[#18181B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#18181B]/60 bg-[#F8F6F0] text-[#18181B] hover:bg-white',
    buttonShapeClass: 'rounded-none',
    primaryCtaClass: 'bg-[#18181B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border border-[#18181B] bg-white hover:bg-[#F4F4F5] text-[#18181B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[158px] h-[148px] sm:w-[192px] sm:h-[182px] lg:w-[216px] lg:h-[204px]',
    dividerBorderClass: 'border-[#18181B]/15',
    indexCode: 'HOST // LEDGER',
  },
  {
    id: 'mint-matrix',
    num: '08',
    label: 'Mint Matrix',
    hint: 'Botanical emerald micro-dots with deep pine forest display type',
    swatchPrimary: '#ECFDF5',
    swatchSecondary: '#059669',
    layout: 'standard',
    patternId: 'dot-matrix',
    patternTone: 'light-bg',
    cellSize: 22,
    cardClass: 'bg-[#ECFDF5] ring-1 ring-[#10B981]/25 shadow-[0_12px_36px_rgba(5,150,105,0.08)]',
    isDarkCard: false,
    eyebrowText: 'Ecosystem Cohorts',
    eyebrowClass: 'bg-white border border-[#A7F3D0] text-[#047857]',
    headlineClass: 'text-[#022C22]',
    bodyClass: 'text-[#065F46]/80',
    subLinkClass: 'text-[#059669] hover:text-[#047857] focus-visible:text-[#047857]',
    headerPrimaryClass: 'border-[#064E3B] bg-[#064E3B] text-white hover:bg-[#047857]',
    headerSecondaryClass: 'border-[#059669]/45 bg-[#ECFDF5] text-[#064E3B] hover:bg-white',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#064E3B] hover:bg-[#047857] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#059669]/30 bg-white hover:border-[#059669] text-[#064E3B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#10B981]/25',
  },
  {
    id: 'coral-broadcast',
    num: '09',
    label: 'Coral Signal',
    hint: 'Warm terracotta wash with diagonal lines and Rally coral CTA',
    swatchPrimary: '#FFF5F2',
    swatchSecondary: '#E65E5D',
    layout: 'standard',
    patternId: 'diagonal-hatch',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#FFF5F2] ring-1 ring-[#E65E5D]/25 shadow-[0_14px_38px_rgba(230,94,93,0.09)]',
    isDarkCard: false,
    eyebrowText: 'Broadcast Mode',
    eyebrowClass: 'bg-white border border-[#FECACA] text-[#C83E3D]',
    headlineClass: 'text-[#18181B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#E65E5D] hover:text-[#C83E3D] focus-visible:text-[#C83E3D]',
    headerPrimaryClass: 'border-[#E65E5D] bg-[#E65E5D] text-white hover:bg-[#D44847]',
    headerSecondaryClass: 'border-[#18181B]/25 bg-white text-[#18181B] hover:border-[#E65E5D]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#E65E5D] hover:bg-[#D44847] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#18181B]/15 bg-white hover:border-[#18181B] text-[#18181B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#E65E5D]/20',
  },
  {
    id: 'cobalt-night',
    num: '10',
    label: 'Cobalt Slate',
    hint: 'Midnight slate blueprint paired with clean frost megaphone bay',
    swatchPrimary: '#0F172A',
    swatchSecondary: '#38BDF8',
    layout: 'split-stage',
    patternId: 'blueprint-cross',
    patternTone: 'black-bg',
    cellSize: 24,
    cardClass: 'bg-[#0F172A] ring-1 ring-[#38BDF8]/25 shadow-[0_18px_46px_rgba(15,23,42,0.28)]',
    isDarkCard: true,
    eyebrowText: 'Organizer Console',
    eyebrowClass: 'bg-[#38BDF8]/15 border border-[#38BDF8]/35 text-[#7DD3FC]',
    headlineClass: 'text-white',
    bodyClass: 'text-slate-300',
    subLinkClass: 'text-[#0284C7] hover:text-[#0369A1] focus-visible:text-[#0369A1]',
    headerPrimaryClass: 'border-[#0F172A] bg-[#0F172A] text-white hover:bg-[#1E293B]',
    headerSecondaryClass: 'border-[#0284C7] bg-white text-[#0F172A] hover:bg-[#F0F9FF]',
    buttonShapeClass: 'rounded-xl',
    primaryCtaClass: 'bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#0F172A]',
    secondaryCtaClass: 'border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#F8FAFC] border-white/15',
    megaphoneSizeClass: 'w-[162px] h-[152px] sm:w-[198px] sm:h-[188px] lg:w-[230px] lg:h-[218px]',
    dividerBorderClass: 'border-white/15',
    indexCode: 'SYS // CONSOLE',
  },
  {
    id: 'brutal-frame',
    num: '11',
    label: 'Neo Frame',
    hint: 'Hard 2px black perimeter with crisp offset shadow & square buttons',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#09090B',
    layout: 'standard',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-white border-2 border-[#09090B] shadow-[6px_6px_0_#09090B]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-[#FFD700] border border-[#09090B] text-[#09090B] rounded-none',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#3F3F46]',
    subLinkClass: 'text-[#09090B] hover:text-[#52525B] focus-visible:text-[#52525B]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A] rounded-none',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5] rounded-none',
    buttonShapeClass: 'rounded-none',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B] bg-white hover:bg-[#F4F4F5] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#09090B]',
  },
  {
    id: 'plum-velvet',
    num: '12',
    label: 'Plum Nocturne',
    hint: 'Velvet aubergine night surface paired with soft lavender stage',
    swatchPrimary: '#1E0B2B',
    swatchSecondary: '#E879F9',
    layout: 'split-stage',
    patternId: 'crosshair-plus',
    patternTone: 'black-bg',
    cellSize: 26,
    cardClass: 'bg-[#1E0B2B] ring-1 ring-[#E879F9]/25 shadow-[0_18px_46px_rgba(30,11,43,0.32)]',
    isDarkCard: true,
    eyebrowText: 'Organizer Studio',
    eyebrowClass: 'bg-[#E879F9]/15 border border-[#E879F9]/35 text-[#F5D0FE]',
    headlineClass: 'text-white',
    bodyClass: 'text-[#E9D5FF]/80',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#581C87] bg-[#581C87] text-white hover:bg-[#6B21A8]',
    headerSecondaryClass: 'border-[#581C87]/40 bg-white text-[#3B0764] hover:bg-[#FAF5FF]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#F0ABFC] hover:bg-[#E879F9] text-[#1E0B2B]',
    secondaryCtaClass: 'border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#FAF5FF] border-white/15',
    megaphoneSizeClass: 'w-[162px] h-[152px] sm:w-[198px] sm:h-[188px] lg:w-[230px] lg:h-[218px]',
    dividerBorderClass: 'border-white/15',
    indexCode: 'NOCTURNE',
  },
  {
    id: 'sage-hardware',
    num: '13',
    label: 'Sage Hardware',
    hint: 'Warm Braun putty-sage utility card with olive & obsidian controls',
    swatchPrimary: '#EFEFE9',
    swatchSecondary: '#3F6212',
    layout: 'ledger-columns',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 22,
    cardClass: 'bg-[#EFEFE9] ring-1 ring-[#3F6212]/25 shadow-[0_10px_30px_rgba(26,46,5,0.06)]',
    isDarkCard: false,
    eyebrowText: 'HW // ORGANIZER',
    eyebrowClass: 'bg-[#ECFCCB] border border-[#BEF264] text-[#365314] font-mono',
    headlineClass: 'text-[#1A2E05]',
    bodyClass: 'text-[#4D5E3C]',
    subLinkClass: 'text-[#3F6212] hover:text-[#1A2E05] focus-visible:text-[#1A2E05]',
    headerPrimaryClass: 'border-[#365314] bg-[#365314] text-white hover:bg-[#1A2E05]',
    headerSecondaryClass: 'border-[#3F6212]/40 bg-[#F7F8F3] text-[#1A2E05] hover:bg-[#ECFCCB]',
    buttonShapeClass: 'rounded-lg',
    primaryCtaClass: 'bg-[#365314] hover:bg-[#1A2E05] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#3F6212]/25 bg-white hover:border-[#365314] text-[#1A2E05]',
    stageClass: '',
    megaphoneSizeClass: 'w-[158px] h-[148px] sm:w-[192px] sm:h-[182px] lg:w-[216px] lg:h-[204px]',
    dividerBorderClass: 'border-[#3F6212]/20',
    indexCode: 'UNIT // 13',
  },
  {
    id: 'crimson-press',
    num: '14',
    label: 'Crimson Press',
    hint: 'Broadsheet white sheet with horizontal scanlines & vivid red mark',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#DC2626',
    layout: 'standard',
    patternId: 'horizontal-scan',
    patternTone: 'light-bg',
    cellSize: 22,
    cardClass: 'bg-[#FFFDFC] ring-1 ring-[#DC2626]/20 shadow-[0_12px_34px_rgba(220,38,38,0.06)]',
    isDarkCard: false,
    eyebrowText: 'Press Dispatch',
    eyebrowClass: 'bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#DC2626] hover:text-[#B91C1C] focus-visible:text-[#B91C1C]',
    headerPrimaryClass: 'border-[#DC2626] bg-[#DC2626] text-white hover:bg-[#B91C1C]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#FEF2F2]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#DC2626] hover:bg-[#B91C1C] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/20 bg-white hover:border-[#DC2626] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#DC2626]/20',
  },
  {
    id: 'glacier-frost',
    num: '15',
    label: 'Glacier Sky',
    hint: 'Cool arctic ice-cyan canvas with dot matrix and ocean ink',
    swatchPrimary: '#F0F9FF',
    swatchSecondary: '#0284C7',
    layout: 'standard',
    patternId: 'dot-matrix',
    patternTone: 'light-bg',
    cellSize: 22,
    cardClass: 'bg-[#F0F9FF] ring-1 ring-[#0284C7]/20 shadow-[0_12px_36px_rgba(2,132,199,0.08)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-white border border-[#BAE6FD] text-[#0369A1]',
    headlineClass: 'text-[#0C4A6E]',
    bodyClass: 'text-[#075985]/80',
    subLinkClass: 'text-[#0284C7] hover:text-[#0369A1] focus-visible:text-[#0369A1]',
    headerPrimaryClass: 'border-[#0369A1] bg-[#0369A1] text-white hover:bg-[#075985]',
    headerSecondaryClass: 'border-[#0284C7]/40 bg-white text-[#0C4A6E] hover:bg-[#E0F2FE]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#0369A1] hover:bg-[#075985] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#0284C7]/25 bg-white hover:border-[#0369A1] text-[#0C4A6E]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#0284C7]/20',
  },
  {
    id: 'peach-lemonade',
    num: '16',
    label: 'Rose & Gold',
    hint: 'Blush-to-lemon gradient backdrop making the gold lightning pop',
    swatchPrimary: '#FFE4E6',
    swatchSecondary: '#FEF08A',
    layout: 'standard',
    patternId: 'fine-grid',
    patternTone: 'vivid-bg',
    cellSize: 24,
    cardBgStyle: {
      background:
        'linear-gradient(110deg, #FFF1F2 0%, #FFE4E6 46%, #FEF9C3 100%)',
    },
    cardClass: 'ring-1 ring-[#F43F5E]/15 shadow-[0_14px_38px_rgba(244,63,94,0.08)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Spotlight',
    eyebrowClass: 'bg-white/90 border border-[#FECDD3] text-[#BE123C]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#4C0519]/80',
    subLinkClass: 'text-[#BE123C] hover:text-[#9F1239] focus-visible:text-[#9F1239]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#FFF1F2]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/20 bg-white/90 hover:border-[#09090B] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[166px] h-[156px] sm:w-[205px] sm:h-[194px] lg:w-[238px] lg:h-[225px]',
    dividerBorderClass: 'border-[#09090B]/10',
  },
  {
    id: 'command-rail',
    num: '17',
    label: 'Command Rail',
    hint: 'Copy + megaphone left with dedicated dark action tower on right',
    swatchPrimary: '#FAFAFB',
    swatchSecondary: '#18181B',
    layout: 'action-rail',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-white ring-1 ring-black/[0.08] shadow-[0_14px_38px_rgba(9,9,11,0.07)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Studio',
    eyebrowClass: 'bg-[#F4F4F5] border border-[#E4E4E7] text-[#18181B]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-xl',
    primaryCtaClass: 'bg-white hover:bg-[#F4F4F5] text-[#09090B]',
    secondaryCtaClass: 'border border-white/20 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#09090B] text-white',
    megaphoneSizeClass: 'w-[144px] h-[136px] sm:w-[172px] sm:h-[162px] lg:w-[196px] lg:h-[184px]',
    dividerBorderClass: 'border-white/15',
  },
  {
    id: 'centered-monument',
    num: '18',
    label: 'Paper Monument',
    hint: 'Pure crisp white drafting sheet with centered monumental composition',
    swatchPrimary: '#FFFFFF',
    swatchSecondary: '#7C3AED',
    layout: 'centered-poster',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 28,
    cardClass: 'bg-white ring-1 ring-black/[0.08] shadow-[0_14px_40px_rgba(9,9,11,0.06)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-[#F5F3FF] border border-[#DDD6FE] text-[#6D28D9]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/15 bg-[#FAFAFB] hover:border-[#09090B] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[154px] h-[144px] sm:w-[184px] sm:h-[174px] lg:w-[210px] lg:h-[198px]',
    dividerBorderClass: 'border-[#E4E4E7]',
  },
  {
    id: 'forest-botanical',
    num: '19',
    label: 'Deep Moss',
    hint: 'Dark emerald pine panel with glowing mint CTAs & light herbarium stage',
    swatchPrimary: '#0A1914',
    swatchSecondary: '#34D399',
    layout: 'split-stage',
    patternId: 'fine-grid',
    patternTone: 'black-bg',
    cellSize: 24,
    cardClass: 'bg-[#0A1914] ring-1 ring-[#34D399]/25 shadow-[0_18px_46px_rgba(10,25,20,0.3)]',
    isDarkCard: true,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-[#34D399]/15 border border-[#34D399]/35 text-[#6EE7B7]',
    headlineClass: 'text-white',
    bodyClass: 'text-[#A7F3D0]/75',
    subLinkClass: 'text-[#059669] hover:text-[#047857] focus-visible:text-[#047857]',
    headerPrimaryClass: 'border-[#064E3B] bg-[#064E3B] text-white hover:bg-[#047857]',
    headerSecondaryClass: 'border-[#059669]/45 bg-white text-[#064E3B] hover:bg-[#ECFDF5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#34D399] hover:bg-[#10B981] text-[#022C22]',
    secondaryCtaClass: 'border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#ECFDF5] border-white/15',
    megaphoneSizeClass: 'w-[162px] h-[152px] sm:w-[198px] sm:h-[188px] lg:w-[230px] lg:h-[218px]',
    dividerBorderClass: 'border-white/15',
    indexCode: 'BOTANICAL',
  },
  {
    id: 'corner-bleed',
    num: '20',
    label: 'Corner Bleed',
    hint: 'Coarse 32px grid with oversized megaphone anchoring bottom-right corner',
    swatchPrimary: '#FAFAFB',
    swatchSecondary: '#71717A',
    layout: 'corner-bleed',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 32,
    cardClass: 'bg-[#FAFAFB] ring-1 ring-black/[0.08] shadow-[0_12px_36px_rgba(9,9,11,0.06)]',
    isDarkCard: false,
    eyebrowText: 'Organizer Mode',
    eyebrowClass: 'bg-white border border-[#E4E4E7] text-[#52525B]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#09090B] hover:bg-[#27272A] text-white',
    secondaryCtaClass: 'border-[1.5px] border-[#09090B]/20 bg-white hover:border-[#09090B] text-[#09090B]',
    stageClass: '',
    megaphoneSizeClass: 'w-[196px] h-[184px] sm:w-[244px] sm:h-[230px] lg:w-[276px] lg:h-[260px]',
    dividerBorderClass: 'border-[#09090B]/10',
  },
  {
    id: 'obsidian-mega-left',
    num: '21',
    label: 'White + Obsidian Split',
    hint: 'Words & megaphone on left white grid; stacked buttons on black right rail',
    swatchPrimary: '#FAFAFB',
    swatchSecondary: '#09090B',
    layout: 'left-stage-stacked',
    patternId: 'fine-grid',
    patternTone: 'light-bg',
    cellSize: 24,
    cardClass: 'bg-[#FAFAFB] ring-1 ring-black/[0.08] shadow-[0_14px_40px_rgba(9,9,11,0.07)]',
    isDarkCard: false,
    eyebrowText: 'For Organisers',
    eyebrowClass: 'bg-white border border-[#E4E4E7] text-[#52525B]',
    headlineClass: 'text-[#09090B]',
    bodyClass: 'text-[#52525B]',
    subLinkClass: 'text-[#7C3AED] hover:text-[#6D28D9] focus-visible:text-[#6D28D9]',
    headerPrimaryClass: 'border-[#09090B] bg-[#09090B] text-white hover:bg-[#27272A]',
    headerSecondaryClass: 'border-[#09090B] bg-white text-[#09090B] hover:bg-[#F4F4F5]',
    buttonShapeClass: 'rounded-full',
    primaryCtaClass: 'bg-[#FFD700] hover:bg-[#FACC15] text-[#09090B]',
    secondaryCtaClass: 'border-[1.5px] border-white/25 bg-white/10 hover:bg-white/20 text-white',
    stageClass: 'bg-[#09090B] border-black/15',
    megaphoneSizeClass: 'w-[144px] h-[136px] sm:w-[172px] sm:h-[162px] lg:w-[196px] lg:h-[184px]',
    dividerBorderClass: 'border-black/10',
  },
];

/**
 * Editorial organizer section header + spotlight banner with edge-synced
 * graph-paper gridlines, engraved megaphone vector, and 20 interactive style directions.
 */
export const DiscoverOrganizerBanner: React.FC = () => {
  const navigate = useNavigate();
  const setRole = useWorkspaceStore((state) => state.setRole);
  const organizerSubmissions = useWorkspaceStore((state) => state.organizerSubmissions);
  const allOpportunities = useAllOpportunities();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [designId, setDesignId] = useState<string>('obsidian-mega-left');
  const [markColorOverride, setMarkColorOverride] = useState<string | null>(null);
  const [dockExpanded, setDockExpanded] = useState(true);
  const [dockClosed, setDockClosed] = useState(false);
  const [dockPos, setDockPos] = useState<{ x: number; y: number } | null>(null);
  const [isDraggingDock, setIsDraggingDock] = useState(false);

  const dockRef = useRef<HTMLDivElement>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    width: number;
    height: number;
  } | null>(null);

  useEffect(() => {
    if (!isDraggingDock) return;

    const handleMove = (e: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      const maxX = Math.max(8, window.innerWidth - st.width - 8);
      const maxY = Math.max(8, window.innerHeight - st.height - 8);
      const nextX = Math.min(maxX, Math.max(8, st.origX + (e.clientX - st.startX)));
      const nextY = Math.min(maxY, Math.max(8, st.origY + (e.clientY - st.startY)));
      setDockPos({ x: nextX, y: nextY });
    };

    const handleEnd = () => {
      dragStateRef.current = null;
      setIsDraggingDock(false);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
    };
  }, [isDraggingDock]);

  const handleDockDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const el = dockRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: rect.left,
      origY: rect.top,
      width: rect.width,
      height: rect.height,
    };
    setDockPos({ x: rect.left, y: rect.top });
    setIsDraggingDock(true);
  };

  const activeIdx = HOST_BANNER_DESIGNS.findIndex((d) => d.id === designId);
  const design = HOST_BANNER_DESIGNS[Math.max(0, activeIdx)];

  const stepDesign = (delta: number) => {
    const nextIdx =
      (activeIdx + delta + HOST_BANNER_DESIGNS.length) % HOST_BANNER_DESIGNS.length;
    setDesignId(HOST_BANNER_DESIGNS[nextIdx].id);
  };

  const pendingReviewsCount = useMemo(
    () => organizerSubmissions.filter((s) => s.status === 'pending').length,
    [organizerSubmissions]
  );

  const handlePostOpportunity = () => {
    setRole('organizer');
    setIsCreateOpen(true);
  };

  const handleExploreHappening = () => {
    if (window.location.pathname === '/discover') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    navigate('/discover');
  };

  const handleOpenInbox = () => {
    setRole('organizer');
    navigate('/organizer/submissions');
  };

  const renderEyebrow = (pillClass = 'rounded-full') => (
    <div data-swarm-box="chip" data-swarm-beat={0.18} className="inline-flex">
      <span
        className={`inline-flex items-center px-3 py-1 ${pillClass} text-[10.5px] font-bold uppercase tracking-[0.09em] shadow-2xs ${design.eyebrowClass}`}
      >
        <span data-swarm-text data-swarm-beat={0.22}>
          For Organisers
        </span>
      </span>
    </div>
  );

  const renderCardActions = (opts: { vertical?: boolean; centered?: boolean } = {}) => {
    const { vertical = false, centered = false } = opts;
    return (
      <div
        className={
          vertical
            ? 'flex flex-col gap-2.5 w-full'
            : `mt-5 sm:mt-6 flex flex-wrap items-center gap-3 ${centered ? 'justify-center' : ''}`
        }
      >
        <button
          type="button"
          data-swarm-box="btn"
          data-swarm-shade="#27272A"
          data-swarm-beat={0.44}
          onClick={handlePostOpportunity}
          className={`px-6 py-3 ${design.buttonShapeClass} ${design.primaryCtaClass} ${
            vertical ? 'w-full justify-center' : ''
          } text-[13px] sm:text-[13.5px] font-bold inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer shadow-sm`}
        >
          <span data-swarm-text data-swarm-beat={0.5}>
            Post an opportunity
          </span>
          <ArrowRight
            data-swarm-quiet
            data-swarm-beat={0.56}
            className="w-4 h-4"
            aria-hidden="true"
          />
        </button>

        <button
          type="button"
          data-swarm-box="btn"
          data-swarm-beat={0.52}
          onClick={handleExploreHappening}
          className={`px-5 py-3 ${design.buttonShapeClass} ${design.secondaryCtaClass} ${
            vertical ? 'w-full justify-center' : ''
          } text-[13px] sm:text-[13.5px] font-bold inline-flex items-center gap-2 transition-colors active:scale-[0.985] cursor-pointer shadow-2xs`}
        >
          <span data-swarm-text data-swarm-beat={0.58}>
            Explore what&apos;s happening
          </span>
        </button>
      </div>
    );
  };

  return (
    <section
      data-discover-organizer-banner
      data-host-design={design.id}
      aria-labelledby="discover-organizer-heading"
      className="space-y-5 sm:space-y-6 min-w-0"
    >
      {/* Unified Section Header matching Spaces, Squads, and Tools */}
      <div className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center gap-x-4 gap-y-3.5">
        <div className="min-w-0 sm:col-start-1 sm:row-start-1">
          <div className="inline-flex items-end gap-3 sm:gap-4">
            <h2
              id="discover-organizer-heading"
              className="text-[40px] sm:text-[60px] lg:text-[62px] xl:text-[80px] font-extrabold tracking-[-0.035em] leading-[0.95] text-[#09090B]"
            >
              <span data-swarm-text data-swarm-beat={0.08} className="block whitespace-nowrap">
                Host
              </span>
            </h2>
            <span
              data-swarm-media
              data-swarm-beat={0.22}
              aria-hidden="true"
              className="inline-flex items-end shrink-0 pb-[2px] sm:pb-[3px] lg:pb-[4px]"
            >
              <HostSunburstMark
                color={markColorOverride ?? HOST_MARK_COLOR_BY_DESIGN[design.id] ?? '#7C3AED'}
                className="h-[26px] sm:h-[37px] lg:h-[40px] xl:h-[50px] w-auto"
              />
            </span>
          </div>
        </div>

        <div className="sm:col-start-1 sm:row-start-2 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handlePostOpportunity}
            className={`group inline-flex items-center gap-1.5 py-0.5 pe-1.5 text-left text-xs sm:text-[13px] font-semibold ${design.subLinkClass} hover:underline focus-visible:underline underline-offset-4 decoration-2 transition-colors duration-150 focus-visible:outline-none cursor-pointer`}
          >
            <span
              data-swarm-pop
              data-swarm-beat={0.25}
              aria-hidden="true"
              className="inline-flex items-center justify-center shrink-0 transition-transform duration-150 group-hover:scale-110"
            >
              <Megaphone className="w-3.5 h-3.5 stroke-[2.15]" />
            </span>
            <span data-swarm-text data-swarm-beat={0.29} className="whitespace-nowrap">
              List an event, grant, or programme
            </span>
            <ArrowRight
              data-swarm-quiet
              data-swarm-beat={0.4}
              aria-hidden="true"
              className="w-3.5 h-3.5 stroke-[2.25] transition-transform duration-150 group-hover:translate-x-0.5 rtl:-scale-x-100 shrink-0"
            />
          </button>

          {dockClosed && (
            <button
              type="button"
              onClick={() => setDockClosed(false)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#09090B]/90 text-white hover:bg-[#09090B] text-[11px] font-semibold cursor-pointer shadow-xs transition-colors"
            >
              <SlidersHorizontal className="w-3 h-3" aria-hidden="true" />
              <span>Styles ({design.num}/21)</span>
            </button>
          )}
        </div>

        <div className="sm:col-start-2 sm:row-start-1 sm:self-center shrink-0 grid grid-cols-2 gap-2.5 sm:gap-3 w-full max-w-[304px] sm:max-w-none sm:w-[304px] lg:w-[324px] xl:w-[356px]">
          <button
            type="button"
            data-swarm-box="btn"
            data-swarm-beat={0.16}
            onClick={handleOpenInbox}
            className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full border-[2px] sm:border-[2.5px] ${design.headerSecondaryClass} text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer`}
          >
            <span data-swarm-text data-swarm-beat={0.3}>
              Inbox ({pendingReviewsCount})
            </span>
          </button>

          <button
            type="button"
            data-swarm-box="btn"
            data-swarm-shade="#27272A"
            data-swarm-beat={0.24}
            onClick={handlePostOpportunity}
            className={`inline-flex items-center justify-center gap-2 px-4 sm:px-5 rounded-full border-[2px] sm:border-[2.5px] ${design.headerPrimaryClass} text-[13.5px] sm:text-[15px] xl:text-base font-bold min-h-[52px] sm:min-h-[60px] lg:min-h-[64px] xl:min-h-[68px] whitespace-nowrap transition-colors cursor-pointer`}
          >
            <Plus
              data-swarm-quiet
              data-swarm-beat={0.45}
              className="w-4 h-4 sm:w-[18px] sm:h-[18px] stroke-[2.5] shrink-0"
              aria-hidden="true"
            />
            <span data-swarm-text data-swarm-beat={0.36}>
              Publish
            </span>
          </button>
        </div>
      </div>

      {/* Square Gridline Banner */}
      <div
        data-swarm-box="card"
        data-swarm-beat={0.14}
        style={design.cardBgStyle}
        className={`relative overflow-hidden rounded-none ${design.cardClass} min-h-[234px] sm:min-h-[274px] flex items-stretch transition-colors duration-200`}
      >
        {/* Edge-synced architectural gridlines */}
        <BentoCtaGridOverlay
          patternId={design.patternId}
          tone={design.patternTone}
          cellSize={design.cellSize}
        />

        {design.layout === 'left-stage-stacked' && (
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_316px] items-stretch">
            <div className="px-6 py-7 sm:px-9 sm:py-9 lg:px-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6 lg:gap-8 min-w-0">
              <div className="min-w-0 flex-1">
                {renderEyebrow()}

                <h3
                  data-swarm-text
                  data-swarm-beat={0.26}
                  className={`mt-3.5 text-[23px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[22ch] ${design.headlineClass}`}
                >
                  Got something for the tech community?
                </h3>

                <p
                  data-swarm-text
                  data-swarm-beat={0.36}
                  className={`mt-2.5 text-[13.5px] sm:text-[14.5px] max-w-[46ch] leading-relaxed ${design.bodyClass}`}
                >
                  List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
                </p>
              </div>

              <div
                data-swarm-pop
                data-swarm-beat={0.22}
                aria-hidden="true"
                className="flex items-center justify-center shrink-0"
              >
                <img
                  src={organizerMegaphoneSvg}
                  alt=""
                  className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]`}
                />
              </div>
            </div>

            <div
              className={`relative border-t lg:border-t-0 lg:border-l px-6 py-7 sm:px-8 flex flex-col justify-center ${design.stageClass}`}
            >
              <BentoCtaGridOverlay patternId="fine-grid" tone="black-bg" cellSize={24} />
              <div className="relative z-10 w-full">{renderCardActions({ vertical: true })}</div>
            </div>
          </div>
        )}

        {design.layout === 'split-stage' && (
          <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_minmax(240px,36%)] items-stretch">
            <div className="px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10 flex flex-col justify-center min-w-0">
              {renderEyebrow()}

              <h3
                data-swarm-text
                data-swarm-beat={0.26}
                className={`mt-3.5 text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[24ch] ${design.headlineClass}`}
              >
                Got something for the tech community?
              </h3>

              <p
                data-swarm-text
                data-swarm-beat={0.36}
                className={`mt-2.5 text-[13.5px] sm:text-[15px] max-w-[50ch] leading-relaxed ${design.bodyClass}`}
              >
                List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
              </p>

              {renderCardActions()}
            </div>

            <div
              className={`relative border-t md:border-t-0 md:border-l px-6 py-6 sm:px-8 flex flex-col items-center justify-center ${design.stageClass}`}
            >
              <BentoCtaGridOverlay patternId="fine-grid" tone="light-bg" cellSize={24} />
              {design.indexCode && (
                <span className="relative z-10 self-end font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#71717A] mb-1">
                  {design.indexCode}
                </span>
              )}
              <div
                data-swarm-pop
                data-swarm-beat={0.28}
                aria-hidden="true"
                className="relative z-10 flex items-center justify-center"
              >
                <img
                  src={organizerMegaphoneSvg}
                  alt=""
                  className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]`}
                />
              </div>
            </div>
          </div>
        )}

        {design.layout === 'action-rail' && (
          <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_310px] items-stretch">
            <div className="px-6 py-7 sm:px-10 sm:py-9 flex flex-col sm:flex-row sm:items-center justify-between gap-6 min-w-0">
              <div className="min-w-0">
                {renderEyebrow()}

                <h3
                  data-swarm-text
                  data-swarm-beat={0.26}
                  className={`mt-3.5 text-[23px] sm:text-[28px] lg:text-[31px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[22ch] ${design.headlineClass}`}
                >
                  Got something for the tech community?
                </h3>

                <p
                  data-swarm-text
                  data-swarm-beat={0.36}
                  className={`mt-2.5 text-[13.5px] sm:text-[14.5px] max-w-[46ch] leading-relaxed ${design.bodyClass}`}
                >
                  List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
                </p>
              </div>

              <div
                data-swarm-pop
                data-swarm-beat={0.28}
                aria-hidden="true"
                className="flex items-center justify-center shrink-0"
              >
                <img
                  src={organizerMegaphoneSvg}
                  alt=""
                  className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_12px_20px_rgba(9,9,11,0.12)]`}
                />
              </div>
            </div>

            <div
              className={`relative border-t lg:border-t-0 lg:border-l border-black/10 px-6 py-7 sm:px-8 flex flex-col justify-between gap-5 ${design.stageClass}`}
            >
              <BentoCtaGridOverlay patternId="fine-grid" tone="black-bg" cellSize={24} />
              <div className="relative z-10 grid grid-cols-2 gap-3 pb-4 border-b border-white/15">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-white/55">
                    Listed Live
                  </div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                    {allOpportunities.length}
                  </div>
                </div>
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.09em] text-white/55">
                    In Review
                  </div>
                  <div className="mt-1 text-2xl font-extrabold tabular-nums text-[#FFD700]">
                    {pendingReviewsCount}
                  </div>
                </div>
              </div>
              <div className="relative z-10">{renderCardActions({ vertical: true })}</div>
            </div>
          </div>
        )}

        {design.layout === 'ledger-columns' && (
          <div className="relative z-10 w-full grid grid-cols-1 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)_auto] items-stretch">
            <div className="px-6 py-7 sm:px-9 sm:py-9 flex flex-col justify-center min-w-0">
              {renderEyebrow('rounded-none')}

              <h3
                data-swarm-text
                data-swarm-beat={0.26}
                className={`mt-3.5 text-[24px] sm:text-[29px] lg:text-[32px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[22ch] ${design.headlineClass}`}
              >
                Got something for the tech community?
              </h3>
            </div>

            <div
              className={`border-t md:border-t-0 md:border-l px-6 py-7 sm:px-8 sm:py-9 flex flex-col justify-between ${design.dividerBorderClass}`}
            >
              <div className="space-y-2">
                {design.indexCode && (
                  <div className="font-mono text-[10px] font-bold uppercase tracking-[0.11em] text-[#71717A]">
                    {design.indexCode}
                  </div>
                )}
                <p
                  data-swarm-text
                  data-swarm-beat={0.36}
                  className={`text-[13.5px] sm:text-[14.5px] leading-relaxed ${design.bodyClass}`}
                >
                  List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
                </p>
              </div>
              {renderCardActions()}
            </div>

            <div
              data-swarm-pop
              data-swarm-beat={0.28}
              aria-hidden="true"
              className={`border-t md:border-t-0 md:border-l px-6 py-6 sm:px-8 flex items-center justify-center shrink-0 ${design.dividerBorderClass}`}
            >
              <img
                src={organizerMegaphoneSvg}
                alt=""
                className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]`}
              />
            </div>
          </div>
        )}

        {design.layout === 'centered-poster' && (
          <div className="relative z-10 w-full px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10 grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-8">
            <div className="flex flex-col items-center text-center md:items-center mx-auto max-w-[58ch]">
              {renderEyebrow()}

              <h3
                data-swarm-text
                data-swarm-beat={0.26}
                className={`mt-3.5 text-[24px] sm:text-[31px] lg:text-[35px] font-extrabold tracking-[-0.03em] leading-[1.12] ${design.headlineClass}`}
              >
                Got something for the tech community?
              </h3>

              <p
                data-swarm-text
                data-swarm-beat={0.36}
                className={`mt-2.5 text-[13.5px] sm:text-[15px] max-w-[48ch] leading-relaxed ${design.bodyClass}`}
              >
                List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
              </p>

              {renderCardActions({ centered: true })}
            </div>

            <div
              data-swarm-pop
              data-swarm-beat={0.28}
              aria-hidden="true"
              className="flex items-center justify-center shrink-0"
            >
              <div className="p-4 border border-[#E4E4E7] bg-[#FAFAFB]">
                <img
                  src={organizerMegaphoneSvg}
                  alt=""
                  className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]`}
                />
              </div>
            </div>
          </div>
        )}

        {(design.layout === 'standard' || design.layout === 'corner-bleed') && (
          <div className="relative z-10 w-full px-6 py-7 sm:px-10 sm:py-9 lg:px-12 lg:py-10 grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_auto] items-center gap-7 lg:gap-12">
            <div className="min-w-0">
              {renderEyebrow(
                design.buttonShapeClass === 'rounded-none' ? 'rounded-none' : 'rounded-full'
              )}

              <h3
                data-swarm-text
                data-swarm-beat={0.26}
                className={`mt-3.5 text-[24px] sm:text-[30px] lg:text-[34px] font-extrabold tracking-[-0.03em] leading-[1.12] max-w-[24ch] ${design.headlineClass}`}
              >
                Got something for the tech community?
              </h3>

              <p
                data-swarm-text
                data-swarm-beat={0.36}
                className={`mt-2.5 text-[13.5px] sm:text-[15px] max-w-[52ch] leading-relaxed ${design.bodyClass}`}
              >
                List your hackathon, tech meetup, grant, conference, or programme on Rally. Give people one place to find out about it and get involved.
              </p>

              {renderCardActions()}
            </div>

            <div
              data-swarm-pop
              data-swarm-beat={0.28}
              aria-hidden="true"
              className={`flex items-center justify-center md:justify-end shrink-0 ${
                design.layout === 'corner-bleed' ? '-mb-8 sm:-mb-12 -me-2 sm:-me-4' : ''
              }`}
            >
              <img
                src={organizerMegaphoneSvg}
                alt=""
                className={`${design.megaphoneSizeClass} object-contain select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(9,9,11,0.12)]`}
              />
            </div>
          </div>
        )}
      </div>

      <CreateOpportunityModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
      />

      {!dockClosed &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={dockRef}
            style={
              dockPos
                ? {
                    position: 'fixed',
                    left: dockPos.x,
                    top: dockPos.y,
                    zIndex: 9999,
                  }
                : {
                    position: 'fixed',
                    bottom: 14,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    zIndex: 9999,
                  }
            }
            role="region"
            aria-label="Host section visual directions"
            className="flex flex-col gap-2 rounded-2xl bg-[#09090B]/95 backdrop-blur-md border border-white/15 px-3.5 py-2.5 shadow-[0_18px_48px_rgba(9,9,11,0.42)] text-white select-none w-fit max-w-[95vw]"
          >
            <div
              onPointerDown={handleDockDragStart}
              title="Drag to move"
              className={`flex flex-wrap items-center justify-between gap-3 touch-none ${
                isDraggingDock ? 'cursor-grabbing' : 'cursor-grab'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <GripVertical
                  className="w-3.5 h-3.5 text-white/45 shrink-0"
                  aria-hidden="true"
                />
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/60 whitespace-nowrap">
                  Host ({design.num}/21)
                </span>

                <div className="inline-flex items-center gap-1 rounded-xl bg-white/10 p-0.5 shrink-0">
                  <button
                    type="button"
                    aria-label="Previous host design"
                    onClick={() => stepDesign(-1)}
                    className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="inline-flex items-center gap-1.5 px-2 text-[11.5px] font-bold whitespace-nowrap">
                    <span
                      className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${design.swatchPrimary} 50%, ${design.swatchSecondary} 50%)`,
                      }}
                    />
                    {design.label}
                  </span>
                  <button
                    type="button"
                    aria-label="Next host design"
                    onClick={() => stepDesign(1)}
                    className="p-1 rounded-lg hover:bg-white/15 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="hidden lg:inline text-[11px] text-white/60 truncate max-w-[320px]">
                  {design.hint}
                </span>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setDockExpanded((v) => !v)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10.5px] font-semibold cursor-pointer"
                >
                  {dockExpanded ? 'Hide' : 'Compare 21'}
                </button>
                <button
                  type="button"
                  aria-label="Close visual button"
                  onClick={() => setDockClosed(true)}
                  className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {dockExpanded && (
              <>
                <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/10 max-w-[880px]">
                  <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-white/50 pe-1 whitespace-nowrap">
                    Mark:
                  </span>
                  {HOST_MARK_COLOR_SWATCHES.map((opt) => {
                    const active = markColorOverride === opt.color;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMarkColorOverride(opt.color)}
                        className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                          active
                            ? 'bg-white text-[#09090B] shadow-xs'
                            : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/30 shrink-0"
                          style={{ background: opt.swatch }}
                        />
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
                <div className="flex flex-wrap items-center gap-1 pt-1.5 border-t border-white/10 max-w-[880px]">
                {HOST_BANNER_DESIGNS.map((opt) => {
                  const active = designId === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      title={`${opt.num} · ${opt.label}: ${opt.hint}`}
                      onClick={() => setDesignId(opt.id)}
                      className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-[10.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-white text-[#09090B] shadow-xs'
                          : 'bg-white/5 text-white/75 hover:bg-white/15 hover:text-white'
                      }`}
                    >
                      <span
                        className={`w-2.5 h-2.5 rounded-full border shrink-0 ${
                          active ? 'border-black/25' : 'border-white/30'
                        }`}
                        style={{
                          background: `linear-gradient(135deg, ${opt.swatchPrimary} 50%, ${opt.swatchSecondary} 50%)`,
                        }}
                      />
                      <span className="opacity-55 font-mono">{opt.num}</span>
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
                </div>
              </>
            )}
          </div>,
          document.body
        )}
    </section>
  );
};
