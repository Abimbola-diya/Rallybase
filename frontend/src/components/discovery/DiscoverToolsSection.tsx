import React, { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { HugeiconsIcon, type IconSvgElement } from '@hugeicons/react';
import {
  AudioWave01Icon,
  BlockGameIcon,
  Calendar03Icon,
  CubeIcon,
  DialpadSquare01Icon,
  NotebookPenIcon,
  PresentationLineChart02Icon,
  ShapesIcon,
  UserGroupIcon,
  Video01Icon,
} from '@hugeicons/core-free-icons';
import { ArrowUpRight, GripVertical } from 'lucide-react';
import { useAllOpportunities, useWorkspaceStore } from '../../store/useWorkspaceStore';
import { ReusableVaultModal } from '../vault/ReusableVaultModal';
import { CalendarSyncModal } from '../calendar/CalendarSyncModal';

interface ToolItem {
  id: string;
  label: string;
  description: string;
  tileClass: string;
  badge?: string;
  workspaceTab?: string;
  modalAction?: 'vault' | 'calendar';
  icon: React.ReactNode;
}

/**
 * Hugeicons BlockGameIcon tweaked so the detached top-left away block (key "3")
 * renders in a darker shade than the three clustered L-blocks.
 */
const IDEA_LAB_BLOCK_GAME_ICON: IconSvgElement = BlockGameIcon.map(([tag, attrs]) => {
  const isAwayBlock = attrs.key === '3';
  if (isAwayBlock) {
    return [
      tag,
      {
        ...attrs,
        fill: '#5B21B6',
        fillOpacity: 0.3,
        'data-away-block': 'true',
      },
    ];
  }

  return [
    tag,
    {
      ...attrs,
      opacity: 1,
      fill: '#C4B5FD',
      fillOpacity: 0.25,
    },
  ];
});

const ALL_TOOLS_GRID_ICON: IconSvgElement = DialpadSquare01Icon.map(([tag, attrs]) => [
  tag,
  {
    ...attrs,
    fill: '#18181B',
  },
]);

const DISCOVER_TOOLS: ToolItem[] = [
  {
    id: 'idea-lab',
    label: 'Idea Lab',
    description: 'Generate winning project angles tailored to hackathon tracks and judging criteria.',
    tileClass: 'bg-[#F3EEFE] group-hover:bg-[#EAE1FD]',
    workspaceTab: 'ideas',
    icon: (
      <HugeiconsIcon
        icon={IDEA_LAB_BLOCK_GAME_ICON}
        size={22}
        strokeWidth={1.6}
        primaryColor="#3B0764"
        secondaryColor="#7C3AED"
        disableSecondaryOpacity
      />
    ),
  },
  {
    id: 'slide-deck',
    label: 'Slide Deck',
    description: 'Build structured pitch deck outlines from competition templates.',
    tileClass: 'bg-[#EBF0FF] group-hover:bg-[#E0E8FF]',
    workspaceTab: 'pitch_documents',
    icon: (
      <HugeiconsIcon
        icon={PresentationLineChart02Icon}
        size={21}
        color="#3B5BDB"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'demo-studio',
    label: 'Demo Studio',
    description: 'Plan walkthrough scenes, timecaps, and demo video recordings.',
    tileClass: 'bg-[#E6F7F0] group-hover:bg-[#D5F2E6]',
    workspaceTab: 'showcase',
    icon: (
      <HugeiconsIcon
        icon={Video01Icon}
        size={21}
        color="#158059"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'pitch-coach',
    label: 'Pitch Coach',
    description: 'Rehearse live delivery with pacing telemetry and speaker cues.',
    tileClass: 'bg-[#E6F6F9] group-hover:bg-[#D4EFF4]',
    workspaceTab: 'pitch_documents',
    icon: (
      <HugeiconsIcon
        icon={AudioWave01Icon}
        size={21}
        color="#0E7490"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'proposal-ai',
    label: 'Proposal AI',
    description: 'Draft tailored grant responses and submission answers quickly.',
    tileClass: 'bg-[#F6EBE9] group-hover:bg-[#EFE0DD]',
    workspaceTab: 'application',
    icon: (
      <HugeiconsIcon
        icon={NotebookPenIcon}
        size={21}
        color="#B85353"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'team-finder',
    label: 'Team Finder',
    description: 'Find teammates with complementary engineering, design, and pitch skills.',
    tileClass: 'bg-[#E8F6EE] group-hover:bg-[#D8EFE2]',
    badge: 'New',
    workspaceTab: 'team',
    icon: (
      <HugeiconsIcon
        icon={UserGroupIcon}
        size={21}
        color="#047857"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'build-log',
    label: 'Build Log',
    description: 'Track architecture decisions, milestones, and shipped deliverables.',
    tileClass: 'bg-[#F5EFEA] group-hover:bg-[#EDE3DB]',
    workspaceTab: 'build',
    icon: (
      <HugeiconsIcon
        icon={CubeIcon}
        size={21}
        color="#8C6239"
        strokeWidth={1.65}
      />
    ),
  },
  {
    id: 'reusable-vault',
    label: 'Reusable Vault',
    description: 'Store founder bios, problem statements, and copy snippets to reuse anywhere.',
    tileClass: 'bg-[#EDEDEF] group-hover:bg-[#E3E3E7]',
    modalAction: 'vault',
    icon: (
      <HugeiconsIcon
        icon={ShapesIcon}
        size={20}
        color="#18181B"
        strokeWidth={1.7}
      />
    ),
  },
];

type PuzzleVectorVariant = 'colorful' | 'outlined' | 'flat';
type ToolsCopyVariant = 'medium' | 'expanded' | 'former';
type CopyWeightVariant = 'medium' | 'regular' | 'semibold';
type HeaderSplitVariant = 'wide-left' | 'flush' | 'inset' | 'centered';

const HEADER_SPLIT_OPTIONS: ReadonlyArray<{
  id: HeaderSplitVariant;
  label: string;
  rowClass: string;
  leftClass: string;
}> = [
    {
      id: 'wide-left',
      label: 'Wide Left',
      rowClass: 'lg:gap-14 xl:gap-24',
      leftClass: 'shrink-0 lg:-ms-4 xl:-ms-7',
    },
    {
      id: 'flush',
      label: 'Flush',
      rowClass: 'lg:gap-12 xl:gap-20',
      leftClass: 'shrink-0',
    },
    {
      id: 'inset',
      label: 'Inset',
      rowClass: 'lg:gap-12 xl:gap-20 lg:pe-8 xl:pe-12',
      leftClass: 'shrink-0',
    },
    {
      id: 'centered',
      label: 'Centered',
      rowClass: '',
      leftClass: '',
    },
  ];

const COPY_WEIGHT_OPTIONS: ReadonlyArray<{
  id: CopyWeightVariant;
  label: string;
  weightClass: string;
}> = [
    { id: 'medium', label: 'Medium', weightClass: 'font-medium text-[#18181B]' },
    { id: 'regular', label: 'Regular', weightClass: 'font-normal text-[#27272A]' },
    { id: 'semibold', label: 'Semibold', weightClass: 'font-semibold text-[#18181B]' },
  ];

const TOOLS_COPY_VARIANTS: Record<
  ToolsCopyVariant,
  { text: string; className: string }
> = {
  medium: {
    text: "There's quite a bit between having an idea and making it happen. Because having a good idea is only half the work. We've put together a few tools to make that part a whole lot easier.",
    className:
      'text-[16px] sm:text-[18px] lg:text-[19px] xl:text-[21px] leading-[1.5] tracking-[-0.015em] lg:max-w-[445px] xl:max-w-[520px] text-start',
  },
  expanded: {
    text: "So you've got an idea. Now what? Maybe it needs a little research, some fine-tuning, a team, a convincing pitch or just someone to help you get your thoughts together. There's always something between having an idea and making it happen. We've put together a few tools to make that part a whole lot easier.",
    className:
      'text-[16px] sm:text-[17px] lg:text-[17.5px] xl:text-[19px] leading-[1.56] tracking-[-0.015em] lg:max-w-[480px] xl:max-w-[590px] text-start',
  },
  former: {
    text: "There's quite a bit between having an idea and making it happen. Because having a good idea is only half the work.",
    className:
      'text-[16px] sm:text-[18px] xl:text-[20px] leading-[1.48] tracking-[-0.015em] lg:max-w-[410px] xl:max-w-[470px] text-start',
  },
};

/**
 * Magnific-style centered quick-launch tool bar placed right after the
 * Hackathons showcase, giving instant access to Rally workspace tools.
 */
export const DiscoverToolsSection: React.FC = () => {
  const navigate = useNavigate();
  const allOpportunities = useAllOpportunities();
  const savedWorkspaces = useWorkspaceStore((state) => state.savedWorkspaces);
  const [showAllTools, setShowAllTools] = useState(false);
  const [vaultModalOpen, setVaultModalOpen] = useState(false);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [puzzleVariant, setPuzzleVariant] = useState<PuzzleVectorVariant>('colorful');
  const [copyVariant, setCopyVariant] = useState<ToolsCopyVariant>('medium');
  const [copyWeight, setCopyWeight] = useState<CopyWeightVariant>('medium');
  const [headerSplit, setHeaderSplit] = useState<HeaderSplitVariant>('wide-left');
  const activeWeightClass =
    COPY_WEIGHT_OPTIONS.find((opt) => opt.id === copyWeight)?.weightClass ??
    'font-medium text-[#18181B]';
  const centeredWeightClass =
    copyWeight === 'semibold'
      ? 'font-semibold text-[#18181B]'
      : copyWeight === 'medium'
        ? 'font-medium text-[#3F3F46]'
        : 'font-normal text-[#52525B]';
  const activeSplit =
    HEADER_SPLIT_OPTIONS.find((opt) => opt.id === headerSplit) ?? HEADER_SPLIT_OPTIONS[0];
  const [pillPos, setPillPos] = useState<{ x: number; y: number } | null>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);

  const handlePillPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: rect.left,
      originY: rect.top,
      moved: false,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePillPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.hypot(dx, dy) < 4) return;
    d.moved = true;
    const rect = e.currentTarget.getBoundingClientRect();
    const maxX = Math.max(8, window.innerWidth - rect.width - 8);
    const maxY = Math.max(8, window.innerHeight - rect.height - 8);
    setPillPos({
      x: Math.min(maxX, Math.max(8, d.originX + dx)),
      y: Math.min(maxY, Math.max(8, d.originY + dy)),
    });
  };

  const handlePillPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current?.pointerId === e.pointerId) {
      dragRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  const launchTool = (tool: ToolItem) => {
    if (tool.modalAction === 'vault') {
      setVaultModalOpen(true);
      return;
    }
    if (tool.modalAction === 'calendar') {
      setCalendarModalOpen(true);
      return;
    }
    const savedIds = Object.keys(savedWorkspaces);
    const targetWorkspaceId = savedIds[0] || allOpportunities[0]?.id;
    if (!targetWorkspaceId) {
      navigate('/saved');
      return;
    }
    const tabSuffix = tool.workspaceTab ? `?tab=${tool.workspaceTab}` : '';
    navigate(`/workspaces/${targetWorkspaceId}${tabSuffix}`);
  };

  return (
    <section
      data-discover-tools
      data-initial-swarm
      aria-labelledby="discover-tools-heading"
      className="pt-4 sm:pt-6 space-y-6 sm:space-y-7"
    >
      {headerSplit === 'centered' ? (
        <div
          data-tools-header-row
          data-split-variant="centered"
          className="text-center max-w-4xl mx-auto space-y-2 pt-2 pb-1"
        >
          <h2
            id="discover-tools-heading"
            data-swarm-text
            data-swarm-beat="6.1"
            className="text-2xl sm:text-[32px] sm:leading-[1.18] font-bold tracking-tight text-[#18181B]"
          >
            Tools for the work behind the big ideas.
          </h2>
          <p
            data-swarm-text
            data-swarm-beat="6.45"
            data-copy-variant={copyVariant}
            data-copy-weight={copyWeight}
            className={`text-sm sm:text-[15px] leading-relaxed max-w-3xl mx-auto ${centeredWeightClass}`}
          >
            {TOOLS_COPY_VARIANTS[copyVariant].text}
          </p>
        </div>
      ) : (
        <div
          data-tools-header-row
          data-split-variant={headerSplit}
          className={`flex flex-col lg:flex-row lg:items-center justify-between gap-7 pt-2 pb-2 sm:pt-3 sm:pb-3 ${activeSplit.rowClass}`}
        >
          <div className={activeSplit.leftClass}>
            <h2
              id="discover-tools-heading"
              className="text-[34px] sm:text-[46px] lg:text-[48px] xl:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.0] text-[#09090B]"
            >
              <span
                data-swarm-text
                data-swarm-beat="6.1"
                className="block"
              >
                Tools behind
              </span>
              <span className="mt-2 sm:mt-2.5 flex items-center">
                <span
                  data-swarm-text
                  data-swarm-beat="6.22"
                  className="inline-block"
                >
                  big ideas
                </span>
                <span
                  data-swarm-media
                  data-swarm-beat="6.3"
                  data-puzzle-variant={puzzleVariant}
                  className={`inline-block shrink-0 select-none align-middle ${puzzleVariant === 'colorful'
                    ? 'ms-5 sm:ms-6 xl:ms-7 w-[58px] h-[58px] sm:w-[76px] sm:h-[76px] xl:w-[88px] xl:h-[88px] -my-3 sm:-my-3.5 xl:-my-4 translate-y-2 sm:translate-y-2.5'
                    : 'ms-4 sm:ms-5 w-[48px] h-[48px] sm:w-[62px] sm:h-[62px] xl:w-[72px] xl:h-[72px] -my-1.5 sm:-my-2 translate-y-0.5'
                    }`}
                  aria-hidden="true"
                >
                  {puzzleVariant === 'colorful' ? (
                    <svg
                      viewBox="112 92 1278 1318"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full"
                    >
                      <path
                        d="M739.882 243.638C756.017 240.762 780.776 242.366 797.74 242.98C828.528 244.233 859.308 245.689 890.074 247.347C904.566 248.123 922.139 249.792 936.161 248.172C948.959 246.693 954.056 232.305 951.086 221.194C947.683 208.475 942.116 199.615 935.949 188.174C927.852 170.59 930.448 147.308 940.672 131.009C949.289 117.27 963.04 107.55 978.867 104.014C995.258 100.226 1012.49 103.241 1026.61 112.371C1040.57 121.408 1050.3 135.681 1053.61 151.973C1056 163.954 1054.89 181.625 1048.28 192.054C1040.02 205.104 1036.64 211.539 1033.09 226.754C1034.96 233.853 1037.19 240.698 1044.01 244.558C1046.8 246.14 1049.5 246.804 1052.68 247.095C1065.71 248.291 1080.63 245.984 1093.7 245.154C1123.08 243.288 1229.1 235.357 1251.2 241.935C1253.96 242.756 1256.24 243.751 1257.32 246.624C1261.3 257.162 1244.65 361.854 1242.55 380.393C1240.32 399.904 1239.76 419.87 1236.96 439.257C1236.5 442.451 1235.88 445.335 1234.21 448.136C1231.1 453.346 1226.55 456.533 1220.65 457.854C1190.64 464.568 1170.5 423.142 1124.84 441.126C1113.31 445.702 1103.4 453.638 1096.42 463.905C1087.19 477.628 1083.82 494.464 1087.05 510.682C1093.62 543.335 1128.79 565.686 1161.12 559.242C1172.77 557.601 1179.86 550.173 1189.91 544.996C1199.37 540.123 1217.28 534.707 1227.01 540.758C1238.96 548.196 1237.63 566.353 1238.4 579.334L1240.65 616.666L1243.97 678.53C1245.18 701.6 1246.48 724.1 1245.37 747.223C1245.72 793.068 1239.33 839.969 1236.83 885.799C1235.92 902.476 1233.6 921.178 1234.45 937.775C1234.9 946.832 1246.48 955.53 1255.14 954.503C1269.68 953.704 1279.99 945.043 1292.17 938.354C1313.13 928.615 1340.28 933.587 1357.68 948.805C1370.2 959.747 1377.8 975.266 1378.77 991.87C1379.73 1008.17 1374.2 1024.18 1363.4 1036.42C1352.6 1048.79 1337.23 1056.21 1320.84 1056.98C1312.26 1057.43 1302.71 1056.42 1294.6 1052.93C1278.5 1045.99 1253.39 1025.73 1237.38 1043.44C1234.38 1046.75 1232.67 1051.08 1232.36 1055.51C1232.26 1069.24 1233.34 1084.23 1234.18 1097.89C1236.1 1128.65 1238.34 1159.39 1240.89 1190.11C1242.48 1210.58 1244.41 1232.38 1243.9 1252.9C1243.79 1257.02 1242.93 1260.23 1238.31 1259.95C1217.35 1258.7 1192.1 1253.76 1171.36 1250.61C1139.35 1245.6 1107.17 1241.73 1074.88 1239.02C1060.35 1237.87 1031.35 1239.57 1032.09 1217.62C1033.34 1180.33 1064.73 1173.24 1051.82 1131.22C1048.53 1120.44 1042.53 1110.7 1034.39 1102.91C1022.73 1091.68 1007.01 1085.64 990.829 1086.19C974.173 1086.79 958.449 1094.04 947.17 1106.32C931.438 1123.44 926.854 1148.85 934.76 1170.61C937.599 1177.57 942.916 1183.43 946.319 1190.03C955.222 1207.31 961.258 1234.07 934.885 1238.62C926.04 1240.15 916.536 1240.55 907.573 1241.36C892.465 1242.66 877.379 1244.27 862.345 1246.2C839.499 1249.17 816.683 1252.27 793.882 1255.51C781.231 1257.27 762.06 1260.27 749.519 1260.47C747.025 1260.49 744.532 1260.27 742.067 1259.83C684.429 1259.23 626.338 1252.7 568.693 1252.64C565.51 1252.64 561.384 1254.21 558.779 1256.08C546.519 1263.64 549.195 1284.36 555.866 1295.37C567.018 1313.77 574.149 1326.88 569.612 1349.97C566.448 1366.1 556.939 1380.3 543.216 1389.36C529.326 1398.56 512.313 1401.76 496.03 1398.25C459.621 1390.3 436.645 1348.4 452.013 1313.38C455.25 1306.01 461.224 1299.44 464.179 1291.57C467.947 1282.08 471.82 1270.56 465.462 1261.21C457.021 1248.8 443.653 1251.65 430.781 1252C378.478 1253.42 326.298 1257.87 274.004 1259.21C264.567 1259.45 254.974 1259.55 245.634 1258.09C245.186 1244.02 248.504 1219.96 250.285 1205.14C253.425 1179.32 256.377 1153.48 259.14 1127.62C260.754 1111.25 262.162 1094.85 263.363 1078.44C264.034 1069.42 264.544 1059.34 265.852 1050.39C266.554 1045.58 271.837 1040.47 275.932 1037.81C285.534 1031.56 303.187 1037.59 312.624 1042.42C321.131 1047.1 329.127 1054.02 338.818 1056.16C371.508 1063.38 407.776 1041.96 414.906 1008.55C418.304 992.589 415.249 975.926 406.408 962.204C391.851 939.865 363.863 928.813 337.979 936.103C319.38 942.439 301.936 958.5 280.806 955.054C271.768 953.579 265.713 944.119 264.98 935.222C264.208 914.526 260.376 889.796 260.258 869.451C260.089 840.013 249.096 773.288 257.896 747.025C254.878 736.611 263.045 668.448 264.447 653.166C266.098 634.465 267.523 615.744 268.722 597.008C269.111 590.901 270.874 569.053 269.011 564.492C255.521 531.469 222.237 561.997 202.854 567.825C187.104 572.444 170.174 570.744 155.657 563.085C141.034 555.335 130.222 541.935 125.736 526.005C121.05 510.01 123.034 492.799 131.239 478.291C139.4 463.954 152.868 453.398 168.74 448.899C190.013 443.072 207.562 448.737 224.763 460.399C232.386 464.789 245.206 469.872 253.834 466.919C276.12 459.294 266.001 429.095 266.141 412.705C266.385 384.119 248.989 263.273 258.959 244.794C265.462 239.227 303.084 246.147 312.411 247.559C332.016 250.617 351.647 253.507 371.302 256.231C387.733 258.52 404.213 260.443 420.73 261.999C429.726 262.874 453.311 263.312 460.882 268.355C469.071 275.284 470.265 282.988 468.524 292.403C463.695 318.522 445.241 330.132 447.662 358.626C449.062 375.472 457.189 391.044 470.208 401.827C493.607 421.331 527.919 420.412 549.939 399.637C570.99 380.162 579.35 345.675 561.457 321.135C550.045 304.71 537.988 271.681 566.33 264.902C570.177 264.131 574.173 264.102 578.063 263.843C597.856 262.528 617.896 260.74 637.581 258.249C656.067 255.946 674.503 253.259 692.878 250.189C708.473 247.622 724.13 244.483 739.882 243.638Z"
                        fill="#E6007D"
                      />
                      <path
                        d="M257.896 747.025C264.536 749.284 271.381 750.091 278.337 750.743C304.426 753.186 443.9 756.083 459.6 747.839C464.101 745.478 467.271 741.525 468.753 736.677C471.806 726.693 467.43 710.899 462.359 702.095C459.639 697.375 455.899 693.232 453.351 688.424C446.98 676.403 446.006 661.319 449.183 648.264C453.235 631.615 463.722 616.671 478.527 607.888C492.476 599.614 509.613 597.689 525.242 601.725C540.855 605.772 554.206 615.885 562.331 629.817C570.463 643.732 573.002 661.798 568.963 677.479C565.916 689.307 557.263 698.663 552.563 710.689C546.417 726.411 544.184 746.46 565.232 751.558C575.731 754.102 588.891 753.12 599.735 754.374C623.841 755.855 718.432 760.63 737.418 753.076L738.32 752.504C751.792 761.502 880.489 755.965 903.466 756.112C912.414 756.171 929.326 753.156 938.164 756.413C943.671 758.4 948.13 762.551 950.492 767.912C958.163 785.507 940.004 805.609 934.438 819.683C929.047 833.302 930.888 853.581 937.159 866.95C944.089 881.772 956.631 893.235 972.025 898.809C987.389 904.398 1004.37 903.554 1019.11 896.484C1034.3 889.026 1045.89 875.832 1051.31 859.807C1055.23 848.476 1057.02 826.768 1049.6 815.195C1038.46 797.813 1020.06 766.651 1048.7 753.01C1056.62 749.233 1079.51 750.406 1089.87 750.355C1119.88 750.23 1149.88 750.267 1179.88 750.457C1192.94 750.487 1235 751.888 1245.37 747.223C1245.72 793.068 1239.33 839.969 1236.83 885.799C1235.92 902.476 1233.6 921.178 1234.45 937.775C1234.9 946.832 1246.48 955.53 1255.14 954.504C1269.68 953.704 1279.99 945.043 1292.17 938.354C1313.13 928.615 1340.28 933.587 1357.68 948.805C1370.2 959.747 1377.8 975.266 1378.77 991.87C1379.73 1008.17 1374.2 1024.18 1363.4 1036.42C1352.6 1048.79 1337.23 1056.21 1320.84 1056.98C1312.26 1057.43 1302.71 1056.42 1294.6 1052.93C1278.5 1045.99 1253.39 1025.73 1237.38 1043.44C1234.38 1046.75 1232.67 1051.08 1232.36 1055.51C1232.26 1069.24 1233.34 1084.23 1234.18 1097.89C1236.1 1128.65 1238.34 1159.39 1240.89 1190.11C1242.48 1210.58 1244.41 1232.38 1243.9 1252.9C1243.79 1257.02 1242.93 1260.23 1238.31 1259.95C1217.35 1258.7 1192.1 1253.76 1171.36 1250.61C1139.35 1245.6 1107.17 1241.73 1074.88 1239.02C1060.35 1237.87 1031.35 1239.57 1032.09 1217.62C1033.34 1180.33 1064.73 1173.24 1051.82 1131.22C1048.53 1120.44 1042.53 1110.7 1034.39 1102.91C1022.73 1091.68 1007.02 1085.64 990.829 1086.19C974.173 1086.79 958.449 1094.04 947.17 1106.32C931.438 1123.44 926.855 1148.85 934.761 1170.61C937.599 1177.57 942.916 1183.43 946.319 1190.03C955.222 1207.31 961.258 1234.07 934.885 1238.62C926.04 1240.15 916.536 1240.55 907.574 1241.36C892.466 1242.66 877.38 1244.27 862.345 1246.2C839.499 1249.17 816.683 1252.27 793.882 1255.51C781.231 1257.27 762.06 1260.27 749.519 1260.47C747.025 1260.49 744.532 1260.27 742.068 1259.83C684.429 1259.23 626.338 1252.7 568.694 1252.64C565.511 1252.64 561.384 1254.21 558.779 1256.08C546.519 1263.64 549.195 1284.36 555.866 1295.37C567.018 1313.77 574.149 1326.88 569.613 1349.97C566.448 1366.1 556.939 1380.3 543.216 1389.36C529.326 1398.56 512.313 1401.76 496.03 1398.25C459.621 1390.3 436.645 1348.4 452.014 1313.38C455.25 1306.01 461.224 1299.44 464.179 1291.57C467.947 1282.08 471.82 1270.56 465.463 1261.21C457.021 1248.8 443.653 1251.65 430.782 1252C378.479 1253.42 326.298 1257.87 274.005 1259.21C264.567 1259.45 254.974 1259.55 245.634 1258.09C245.186 1244.02 248.504 1219.96 250.285 1205.14C253.425 1179.32 256.377 1153.48 259.14 1127.62C260.754 1111.25 262.162 1094.85 263.363 1078.44C264.034 1069.42 264.545 1059.34 265.852 1050.39C266.554 1045.58 271.837 1040.47 275.933 1037.81C285.534 1031.56 303.187 1037.59 312.624 1042.42C321.131 1047.1 329.127 1054.02 338.818 1056.16C371.508 1063.38 407.776 1041.96 414.907 1008.56C418.304 992.589 415.249 975.926 406.408 962.204C391.851 939.865 363.864 928.813 337.98 936.103C319.38 942.439 301.936 958.501 280.806 955.054C271.768 953.579 265.714 944.119 264.98 935.222C264.208 914.526 260.376 889.796 260.259 869.451C260.089 840.013 249.096 773.288 257.896 747.025Z"
                        fill="#95C321"
                      />
                      <path
                        d="M257.896 747.025C264.536 749.284 271.381 750.091 278.337 750.743C304.426 753.186 443.9 756.083 459.6 747.839C464.102 745.478 467.271 741.525 468.753 736.677C471.806 726.693 467.43 710.899 462.359 702.095C459.639 697.375 455.899 693.232 453.351 688.424C446.98 676.403 446.006 661.319 449.183 648.264C453.235 631.615 463.722 616.671 478.527 607.888C492.476 599.614 509.613 597.689 525.242 601.725C540.855 605.772 554.206 615.885 562.331 629.817C570.463 643.732 573.002 661.798 568.963 677.479C565.916 689.307 557.263 698.663 552.563 710.689C546.417 726.411 544.184 746.46 565.232 751.558C575.731 754.102 588.891 753.12 599.735 754.374C623.841 755.855 718.432 760.63 737.418 753.076C734.829 765.47 738.115 800.82 739.215 815.253C741.679 844.53 743.974 873.822 746.094 903.129C746.695 912.069 749.086 932.003 746.857 939.44C738.056 968.768 705.049 949.472 691.206 941.104C657.785 920.914 612.337 942.197 602.056 978.684C597.615 994.694 599.726 1011.81 607.923 1026.27C616.135 1040.66 629.772 1051.14 645.781 1055.4C657.445 1058.52 678.566 1058.62 689.129 1051.52C703.709 1041.7 731.872 1024.74 744.202 1047.13C745.845 1050.11 747.128 1054.08 747.443 1057.49C747.869 1064.01 745.889 1076.55 746.006 1082.24C746.571 1110.39 734.286 1244.43 742.068 1259.83C684.429 1259.23 626.338 1252.7 568.694 1252.64C565.511 1252.64 561.384 1254.21 558.779 1256.08C546.519 1263.64 549.195 1284.36 555.867 1295.37C567.018 1313.77 574.149 1326.88 569.613 1349.97C566.448 1366.1 556.939 1380.3 543.216 1389.36C529.326 1398.56 512.313 1401.76 496.03 1398.25C459.621 1390.3 436.645 1348.4 452.014 1313.38C455.25 1306.01 461.224 1299.44 464.179 1291.57C467.947 1282.08 471.82 1270.56 465.463 1261.21C457.021 1248.8 443.653 1251.65 430.782 1252C378.479 1253.42 326.298 1257.87 274.005 1259.21C264.567 1259.45 254.974 1259.55 245.634 1258.09C245.186 1244.02 248.504 1219.96 250.285 1205.14C253.425 1179.32 256.377 1153.48 259.14 1127.62C260.754 1111.25 262.162 1094.85 263.363 1078.44C264.034 1069.42 264.545 1059.34 265.852 1050.39C266.554 1045.58 271.837 1040.47 275.933 1037.81C285.534 1031.56 303.187 1037.59 312.624 1042.42C321.131 1047.1 329.127 1054.02 338.818 1056.16C371.508 1063.38 407.776 1041.96 414.907 1008.56C418.304 992.589 415.249 975.926 406.408 962.204C391.851 939.865 363.864 928.813 337.98 936.103C319.38 942.439 301.936 958.501 280.806 955.054C271.768 953.579 265.714 944.119 264.98 935.222C264.208 914.526 260.376 889.796 260.259 869.451C260.089 840.013 249.096 773.288 257.896 747.025Z"
                        fill="#00A5C4"
                      />
                      <path
                        d="M257.896 747.025C254.878 736.611 263.045 668.448 264.447 653.166C266.098 634.464 267.523 615.744 268.722 597.008C269.111 590.901 270.874 569.053 269.011 564.492C255.521 531.469 222.237 561.997 202.854 567.825C187.104 572.444 170.174 570.744 155.657 563.085C141.034 555.334 130.222 541.935 125.736 526.005C121.05 510.01 123.034 492.799 131.239 478.291C139.4 463.954 152.868 453.398 168.74 448.898C190.013 443.072 207.562 448.737 224.763 460.399C232.386 464.789 245.206 469.871 253.834 466.919C276.12 459.294 266.001 429.094 266.141 412.705C266.385 384.119 248.989 263.272 258.959 244.794C265.462 239.226 303.084 246.147 312.411 247.559C332.016 250.617 351.647 253.507 371.302 256.231C387.733 258.52 404.213 260.443 420.73 261.999C429.726 262.874 453.311 263.312 460.882 268.355C469.071 275.284 470.265 282.988 468.524 292.403C463.695 318.521 445.241 330.132 447.662 358.626C449.062 375.472 457.189 391.044 470.208 401.827C493.607 421.331 527.919 420.412 549.939 399.637C570.99 380.162 579.35 345.675 561.457 321.135C550.045 304.71 537.988 271.681 566.33 264.902C570.177 264.13 574.173 264.102 578.063 263.843C597.856 262.528 617.896 260.74 637.581 258.249C656.067 255.946 674.503 253.259 692.878 250.189C708.473 247.622 724.13 244.483 739.882 243.638C745.06 256.812 746.284 293.425 747.253 309.103C749.394 344.925 750.67 380.892 752.526 416.718C752.988 425.543 753.134 445.63 755.401 453.236C760.586 470.613 780.006 470.829 793.669 463.991C800.343 460.65 807.707 456.672 814.204 452.656C845.469 436.998 885.087 454.18 897.981 486.053C910.668 517.396 894.328 554.118 863.137 566.557C851.835 571.063 828.418 571.774 817.395 566.135C800.373 557.425 769.826 534.972 757.513 562.646C753.758 571.811 752.702 593.228 751.829 604.229C749.768 631.043 747.913 657.873 746.277 684.717C745.492 697.892 744.106 743.197 738.32 752.503L737.418 753.075C718.431 760.629 623.841 755.855 599.735 754.374C588.891 753.119 575.73 754.102 565.232 751.557C544.184 746.46 546.416 726.411 552.562 710.689C557.263 698.663 565.916 689.307 568.963 677.479C573.002 661.798 570.463 643.732 562.331 629.817C554.206 615.884 540.854 605.772 525.242 601.725C509.613 597.689 492.476 599.614 478.526 607.888C463.722 616.671 453.235 631.614 449.183 648.264C446.006 661.319 446.979 676.403 453.35 688.424C455.899 693.232 459.639 697.375 462.359 702.095C467.43 710.899 471.806 726.693 468.753 736.677C467.271 741.524 464.101 745.477 459.6 747.839C443.9 756.082 304.426 753.185 278.337 750.743C271.38 750.091 264.535 749.284 257.896 747.025Z"
                        fill="#FCBA16"
                      />
                    </svg>
                  ) : puzzleVariant === 'outlined' ? (
                    <svg
                      viewBox="226 226 1168 1168"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full"
                    >
                      <path
                        d="M677.591 238.417C700.304 236.824 725.89 243.461 746.432 252.74C827.189 289.218 860.941 390.298 830.954 471.217C827.932 479.373 824.816 486.584 821.209 494.487L1023.64 492.867L1082.58 491.857C1093.83 491.603 1105.24 491.143 1116.46 491.489C1124.81 491.746 1131.79 503.108 1131.89 510.65C1132.02 521.223 1131.16 532.063 1130.53 542.626C1129.4 561.67 1128.41 580.722 1127.55 599.78C1124.62 667.967 1123 736.202 1122.68 804.447C1137.15 795.683 1152.66 788.771 1168.84 783.869C1209.74 771.768 1251.43 775.863 1288.68 796.592C1328.76 818.899 1362.05 856.662 1374.86 901.03C1385.66 939.742 1380.49 981.176 1360.49 1016.04C1339.74 1053.05 1305.23 1078.47 1264.62 1089.87C1215.36 1103.7 1168.84 1094.13 1124.9 1069.71C1124.56 1094.24 1126.22 1122.3 1126.76 1147.03L1131.96 1359.68C1132.05 1366.44 1132.9 1373.53 1128.08 1378.16C1126.11 1380.05 1123.57 1381.24 1120.86 1381.56C1115.83 1382.2 1097.35 1381.83 1091.51 1381.8L1031.56 1381.42L804.819 1378.53C796.553 1378.49 785.656 1379.72 780.18 1373.01C766.535 1356.27 776.514 1348.57 784.997 1335.46C800.278 1311.83 811.542 1284.52 813.022 1256.22C816.439 1190.7 756.513 1125.66 691.053 1123.01C589.352 1123.19 530.608 1228.87 571.862 1318.15C574.221 1323.26 576.585 1328.55 579.411 1333.34C584.735 1342.39 593.081 1349.88 592.021 1361.3C591.605 1366.89 590.449 1369.64 586.286 1373.28C576.914 1375.84 506.955 1373.73 493.308 1373.57C438.98 1373.01 384.649 1372.87 330.318 1373.16C318.68 1373.24 256.777 1376.12 250.047 1372.44C245.1 1369.75 241.442 1363.95 240.134 1358.55C237.972 1349.61 241.344 1316.04 241.907 1304.67L244.598 1238.56C246.212 1192.97 246.42 1147.39 247.305 1101.81C247.553 1089.01 245.574 1034.77 250.628 1027.62C252.548 1024.91 255.501 1023.27 258.766 1022.89C265.118 1022.16 270.664 1027.11 275.432 1030.68C304.528 1052.48 346.312 1064.38 382.328 1059.05C420.076 1053.46 455.391 1029.34 477.662 998.831C495.718 974.088 504.623 945.928 499.548 915.34C494.378 884.514 477.126 857.026 451.615 838.959C399.093 801.409 330.265 806.393 278.608 840.968C275.053 843.349 268.328 847.795 264.346 848.206C254.892 849.203 246.959 836.467 247.146 828.051C246.904 812.397 246.872 797.098 246.696 781.614L245.6 677.847C245.265 641.173 245.129 604.5 245.195 567.825C245.177 548.716 245.046 529.116 245.387 510.001C245.448 506.562 246.841 498.794 249.466 496.381C252.058 493.999 253.56 493.093 257.097 493.102C266.258 493.123 275.568 493.582 284.72 493.868C302.806 494.404 320.896 494.799 338.988 495.053L556.059 495.173C542.346 471.558 532.716 443.393 530.354 416.228C522.775 329.072 590.204 246.019 677.591 238.417Z"
                        fill="black"
                      />
                      <path
                        d="M685.694 274.032C686.303 273.996 686.912 273.961 687.521 273.926C736.02 274.477 780.534 301.559 800.603 345.675C821.011 390.544 815.236 435.594 792.74 477.93C783.884 494.602 765.166 507.81 783.369 526.473C786.99 530.136 789.55 529.993 794.551 530.435C807.888 530.911 821.367 530.443 834.735 530.28L901.623 529.721L1102.07 527.534C1097.57 606.985 1094.96 686.531 1094.21 766.106C1093.83 790.22 1092.57 815.664 1094.86 839.497C1094.5 845.469 1107.27 857.287 1112.64 853.878C1146.4 832.465 1173.23 814.28 1215.79 813.022C1253.93 811.891 1284.15 826.01 1312.79 852.074C1364.63 899.258 1363.32 968.077 1316.46 1018.39C1274.33 1062.96 1203.76 1070.85 1148.56 1045.67C1141.49 1042.49 1134.66 1038.79 1128.14 1034.59C1120.12 1029.37 1107.79 1017.7 1099.26 1027.16C1096.3 1030.43 1096.05 1033.34 1096.02 1037.7C1095.78 1075.08 1097.57 1112.41 1098.4 1149.76L1102.26 1301.8C1102.69 1316.53 1102.41 1331.17 1103.09 1345.85C1056.26 1345.83 1009.43 1345.45 962.611 1344.73C914.857 1344.62 867.111 1343.86 819.381 1342.46C845.516 1291.59 850.389 1240.04 825.567 1187.36C805.38 1143.81 768.682 1110.1 723.586 1093.64C690.122 1083.35 654.031 1085.82 622.278 1100.56C584.381 1118.27 555.064 1150.3 540.772 1189.61C521.777 1240.58 528.756 1290.08 550.767 1338.49C474.684 1337.02 398.585 1336.65 322.491 1337.36C304.692 1337.66 287.343 1337.45 269.488 1338.13C269.552 1326.79 270.875 1315.25 271.114 1303.86C271.488 1286.05 272.77 1268.23 273.319 1250.42C275.092 1189.84 276.173 1129.24 276.563 1068.63C327.328 1097.6 381.92 1107.68 435.975 1080.15C516.681 1039.05 554.643 950.785 512.228 867.278C492.329 828.138 457.599 798.578 415.779 785.202C367.241 769.609 320.104 777.451 275.437 800.192C275.681 709.948 273.221 619.941 274.018 529.33C298.638 530.876 326.151 530.793 350.814 530.85L449.692 531.02L542.417 531.2C557.539 531.162 572.525 531.164 587.7 530.767C598.836 532.438 601.725 513.131 597.014 506.588C573.721 474.576 553.498 435.676 559.331 394.653C568.282 331.697 622.273 278.794 685.694 274.032Z"
                        fill="#E65E5D"
                      />
                      <path
                        d="M326.364 573.481C344.723 574.679 364.505 574.593 383.003 574.937C419.929 575.743 456.863 576.084 493.797 575.959L535.363 576.011C543.923 576.014 552.326 575.851 560.946 576.375C568.293 576.821 571.004 582.895 570.744 589.596C570.594 593.461 569.83 594.654 567.014 597.24C556.221 597.858 541.196 597.365 530.144 597.331L460.086 597.118C432.887 597.268 405.687 597.074 378.494 596.537C363.738 596.272 349.135 596.132 334.331 595.133C326.545 594.607 321.909 590.844 321.941 582.608C321.958 578.148 323.166 576.453 326.364 573.481Z"
                        fill="black"
                      />
                      <path
                        d="M677.162 315.062C683.802 314.773 694.914 314.128 697.84 321.983C696.546 333.338 680.058 331.091 673.089 332.468C657.395 335.57 641.807 347.735 633.211 360.994C619.394 382.304 617.76 409.869 623.271 434.124C624.717 440.495 628.037 446.784 629.388 453.165C630.069 456.389 628.385 458.16 626.507 460.717C614.74 466.891 608.199 463.234 605.386 450.668C603.841 443.771 601.336 437.03 600.178 429.903C591.185 374.588 619.798 324.259 677.162 315.062Z"
                        fill="black"
                      />
                    </svg>
                  ) : (
                    <svg
                      viewBox="0 0 1083 1072"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="w-full h-full"
                    >
                      <path
                        d="M416.206 0.105998C416.815 0.0704025 417.424 0.0355957 418.033 0C466.532 0.551338 511.047 27.6334 531.115 71.7491C551.523 116.619 545.749 161.669 523.252 204.004C514.396 220.676 495.678 233.884 513.881 252.548C517.502 256.21 520.062 256.067 525.063 256.509C538.4 256.985 551.879 256.517 565.247 256.354L632.135 255.795L832.579 253.608C828.086 333.06 825.468 412.606 824.724 492.18C824.344 516.294 823.087 541.738 825.373 565.571C825.009 571.544 837.784 583.361 843.155 579.952C876.915 558.539 903.746 540.354 946.303 539.096C984.438 537.965 1014.66 552.085 1043.3 578.148C1095.14 625.333 1093.84 694.151 1046.97 744.467C1004.85 789.033 934.272 796.92 879.075 771.742C872.003 768.562 865.177 764.86 858.651 760.668C850.63 755.447 838.298 743.771 829.771 753.232C826.812 756.507 826.559 759.418 826.527 763.776C826.29 801.152 828.086 838.488 828.908 875.831L832.769 1027.87C833.204 1042.6 832.927 1057.24 833.599 1071.92C786.771 1071.9 739.943 1071.53 693.123 1070.8C645.369 1070.69 597.623 1069.93 549.893 1068.53C576.029 1017.66 580.901 966.11 556.079 913.436C535.893 869.883 499.194 836.17 454.098 819.717C420.634 809.426 384.543 811.894 352.79 826.638C314.893 844.341 285.576 876.369 271.284 915.683C252.29 966.656 259.268 1016.16 281.279 1064.56C205.196 1063.1 129.097 1062.72 53.0036 1063.44C35.2041 1063.73 17.8556 1063.52 0 1064.2C0.0640723 1052.86 1.38744 1041.32 1.62633 1029.94C2.00048 1012.12 3.28191 994.302 3.83088 976.496C5.60434 915.912 6.68566 855.312 7.07484 794.705C57.8399 823.672 112.433 833.749 166.487 806.222C247.193 765.129 285.155 676.859 242.741 593.352C222.841 554.212 188.111 524.652 146.291 511.276C97.7529 495.683 50.6163 503.525 5.94923 526.266C6.19365 436.022 3.73279 346.016 4.53014 255.404C29.1497 256.95 56.6636 256.867 81.3259 256.924L180.204 257.094L272.93 257.274C288.052 257.236 303.037 257.238 318.212 256.841C329.348 258.512 332.237 239.205 327.526 232.662C304.233 200.651 284.01 161.75 289.843 120.727C298.794 57.771 352.785 4.86791 416.206 0.105998Z"
                        fill="#E65E5D"
                      />
                    </svg>
                  )}
                </span>
              </span>
            </h2>
          </div>

          <p
            data-swarm-text
            data-swarm-beat="6.45"
            data-copy-variant={copyVariant}
            data-copy-weight={copyWeight}
            className={`${TOOLS_COPY_VARIANTS[copyVariant].className} ${activeWeightClass}`}
          >
            {TOOLS_COPY_VARIANTS[copyVariant].text}
          </p>
        </div>
      )}

      {/* Centered horizontal Magnific-inspired tool row */}
      <div className="flex flex-wrap items-start justify-center gap-4 sm:gap-7">
        {DISCOVER_TOOLS.map((tool, idx) => (
          <button
            key={tool.id}
            type="button"
            data-tool-id={tool.id}
            onClick={() => launchTool(tool)}
            title={tool.description}
            className="group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded-xl p-1"
          >
            <span
              data-swarm-pop
              data-swarm-beat={6.8 + idx * 0.12}
              className={`w-12 h-12 rounded-xl ${tool.tileClass} flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95`}
            >
              {tool.icon}
            </span>
            <span
              data-swarm-quiet
              data-swarm-beat={6.92 + idx * 0.12}
              className="inline-flex items-center gap-1 text-[12px] leading-4 font-medium text-[#18181B]"
            >
              <span>{tool.label}</span>
              {tool.badge && (
                <span className="px-1.5 py-0.5 rounded bg-[#FCE7F3] text-[#DB2777] text-[9.5px] font-semibold leading-none">
                  {tool.badge}
                </span>
              )}
            </span>
          </button>
        ))}

        {/* All tools expander tile */}
        <button
          type="button"
          data-tool-id="all-tools"
          aria-expanded={showAllTools}
          onClick={() => setShowAllTools((prev) => !prev)}
          className="group flex flex-col items-center gap-2 min-w-[68px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#18181B] rounded-xl p-1"
        >
          <span
            data-swarm-pop
            data-swarm-beat={6.8 + DISCOVER_TOOLS.length * 0.12}
            className={`w-12 h-12 rounded-xl flex items-center justify-center transition-[background-color,transform] duration-150 group-hover:-translate-y-0.5 group-active:scale-95 ${showAllTools ? 'bg-[#EDEDEF]' : 'bg-transparent group-hover:bg-[#F4F4F6]'
              }`}
          >
            <HugeiconsIcon
              icon={ALL_TOOLS_GRID_ICON}
              size={20}
              color="#18181B"
              strokeWidth={1.5}
            />
          </span>
          <span
            data-swarm-quiet
            data-swarm-beat={6.92 + DISCOVER_TOOLS.length * 0.12}
            className="text-[12px] leading-4 font-medium text-[#18181B]"
          >
            All tools
          </span>
        </button>
      </div>

      {/* Expanded tools index when "All tools" is toggled */}
      {showAllTools && (
        <div
          data-all-tools-drawer
          className="max-w-5xl mx-auto rounded-2xl bg-[#FAFAFC] border border-[#E4E4E7] p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
        >
          {[
            ...DISCOVER_TOOLS,
            {
              id: 'calendar-sync',
              label: 'Calendar Sync',
              description: 'Subscribe to deadline feeds and reminder checkpoints across tools.',
              tileClass: 'bg-[#FEF3C7] group-hover:bg-[#FDE68A]',
              modalAction: 'calendar' as const,
              icon: (
                <HugeiconsIcon
                  icon={Calendar03Icon}
                  size={20}
                  color="#B45309"
                  strokeWidth={1.65}
                />
              ),
            },
          ].map((tool) => (
            <button
              key={tool.id}
              type="button"
              onClick={() => launchTool(tool)}
              className="group flex items-start gap-3 rounded-xl bg-white border border-black/[0.06] p-3 text-start hover:border-black/20 transition-colors"
            >
              <span
                className={`w-10 h-10 rounded-lg ${tool.tileClass} flex items-center justify-center flex-shrink-0`}
              >
                {tool.icon}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2 text-[12.5px] font-semibold text-[#18181B]">
                  <span className="truncate">{tool.label}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="w-3.5 h-3.5 text-[#71717A] group-hover:text-[#18181B] flex-shrink-0 transition-colors"
                  />
                </span>
                <span className="block text-[11px] leading-snug text-[#63636B] mt-0.5 line-clamp-2">
                  {tool.description}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      <ReusableVaultModal
        isOpen={vaultModalOpen}
        onClose={() => setVaultModalOpen(false)}
      />
      <CalendarSyncModal
        isOpen={calendarModalOpen}
        onClose={() => setCalendarModalOpen(false)}
      />

      {typeof document !== 'undefined' &&
        createPortal(
          <div
            data-puzzle-vector-toggle
            onPointerDown={handlePillPointerDown}
            onPointerMove={handlePillPointerMove}
            onPointerUp={handlePillPointerUp}
            onPointerCancel={handlePillPointerUp}
            style={
              pillPos
                ? { left: pillPos.x, top: pillPos.y }
                : { right: 20, bottom: 20 }
            }
            className="fixed z-[9999] flex flex-col gap-1.5 rounded-2xl bg-[#18181B] text-white px-2.5 py-2 shadow-[0_12px_30px_rgba(0,0,0,0.22)] border border-white/10 select-none cursor-grab active:cursor-grabbing touch-none"
          >
            <div className="flex items-center gap-1">
              <span
                className="inline-flex items-center gap-1 px-1.5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[62px]"
                title="Drag to move"
              >
                <GripVertical className="w-3 h-3 shrink-0" aria-hidden="true" />
                Puzzle
              </span>
              <button
                type="button"
                data-puzzle-choice="colorful"
                onClick={() => setPuzzleVariant('colorful')}
                aria-pressed={puzzleVariant === 'colorful'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${puzzleVariant === 'colorful'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                4-Color
              </button>
              <button
                type="button"
                data-puzzle-choice="outlined"
                onClick={() => setPuzzleVariant('outlined')}
                aria-pressed={puzzleVariant === 'outlined'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${puzzleVariant === 'outlined'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                Outlined
              </button>
              <button
                type="button"
                data-puzzle-choice="flat"
                onClick={() => setPuzzleVariant('flat')}
                aria-pressed={puzzleVariant === 'flat'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${puzzleVariant === 'flat'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                Flat Coral
              </button>
            </div>

            <div className="flex items-center gap-1 pt-1 border-t border-white/10">
              <span className="inline-flex items-center px-1.5 ps-5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[62px]">
                Copy
              </span>
              <button
                type="button"
                data-copy-choice="medium"
                onClick={() => setCopyVariant('medium')}
                aria-pressed={copyVariant === 'medium'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${copyVariant === 'medium'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                Balanced
              </button>
              <button
                type="button"
                data-copy-choice="expanded"
                onClick={() => setCopyVariant('expanded')}
                aria-pressed={copyVariant === 'expanded'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${copyVariant === 'expanded'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                Full Copy
              </button>
              <button
                type="button"
                data-copy-choice="former"
                onClick={() => setCopyVariant('former')}
                aria-pressed={copyVariant === 'former'}
                className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${copyVariant === 'former'
                  ? 'bg-white text-[#18181B]'
                  : 'text-white/75 hover:text-white hover:bg-white/10'
                  }`}
              >
                Former Copy
              </button>
            </div>

            <div className="flex items-center gap-1 pt-1 border-t border-white/10">
              <span className="inline-flex items-center px-1.5 ps-5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[62px]">
                Weight
              </span>
              {COPY_WEIGHT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-weight-choice={opt.id}
                  onClick={() => setCopyWeight(opt.id)}
                  aria-pressed={copyWeight === opt.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${copyWeight === opt.id
                    ? 'bg-white text-[#18181B]'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 pt-1 border-t border-white/10">
              <span className="inline-flex items-center px-1.5 ps-5 text-[10px] font-semibold uppercase tracking-wider text-white/60 min-w-[62px]">
                Split
              </span>
              {HEADER_SPLIT_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  data-split-choice={opt.id}
                  onClick={() => setHeaderSplit(opt.id)}
                  aria-pressed={headerSplit === opt.id}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${headerSplit === opt.id
                    ? 'bg-white text-[#18181B]'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                    }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};
