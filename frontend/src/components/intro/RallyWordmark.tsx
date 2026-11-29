import React, { forwardRef, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { COLOR_COMBOS } from './intro.constants';

interface RallyWordmarkProps {
  svgRef?: React.RefObject<SVGSVGElement | null>;
  rallyRef: React.RefObject<SVGGElement | null>;
  baseRef: React.RefObject<SVGGElement | null>;
  comRef: React.RefObject<SVGGElement | null>;
  fontFamily?: string;
  fontWeight?: number;
  letterSpacing?: string;
  rallyColor?: string;
  baseColor?: string;
  comColor?: string;
}

interface CharPosition {
  startX: number;
  centerX: number;
}

interface SvgDyeWordProps {
  groupRef: React.RefObject<SVGGElement | null>;
  textMeasureRef: React.RefObject<SVGTextElement | null>;
  idPrefix: string;
  seed: number;
  text: string;
  xOffset: number;
  width: number;
  fontSize: number;
  baselineY: number;
  contactYRatio: number;
  fontFamily: string;
  fontWeight: number;
  letterSpacing: string;
  initialColor: string;
  charPositions: CharPosition[];
}

const SvgDyeWord: React.FC<SvgDyeWordProps> = ({
  groupRef,
  textMeasureRef,
  idPrefix,
  seed,
  text,
  xOffset,
  width,
  fontSize,
  baselineY,
  contactYRatio,
  fontFamily,
  fontWeight,
  letterSpacing,
  initialColor,
  charPositions,
}) => {
  const clipId = `${idPrefix}-clip`;
  const filterId = `${idPrefix}-ink`;

  const cx = width * 0.5;
  const cy = baselineY - fontSize * contactYRatio;
  const maxR = Math.hypot(width * 0.65, fontSize * 1.25) + 120;
  const dispScale = Math.max(36, fontSize * 0.48);
  const outlineStrokeWidth = Math.max(2.2, fontSize * 0.036);

  const sharedTextProps: React.SVGProps<SVGTextElement> = {
    x: 0,
    y: baselineY,
    fontFamily,
    fontWeight,
    fontSize,
    letterSpacing,
    style: {
      fontFamily,
      fontWeight,
      fontSize,
      letterSpacing,
    },
  };

  return (
    <g
      ref={groupRef}
      transform={`translate(${xOffset}, 0)`}
      data-max-r={maxR}
      data-cx={cx}
      style={{ willChange: 'transform', opacity: 0 }}
    >
      <defs>
        <clipPath id={clipId}>
          <text {...sharedTextProps}>{text}</text>
        </clipPath>

        <filter
          id={filterId}
          x="-28%"
          y="-28%"
          width="156%"
          height="156%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.026 0.034"
            numOctaves={2}
            seed={seed}
            result="noise"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="noise"
            scale={dispScale}
            xChannelSelector="R"
            yChannelSelector="G"
            result="displaced"
          />
          <feGaussianBlur in="displaced" stdDeviation={1.8} />
        </filter>
      </defs>

      {/* Hollow white core initially; locks to solid color after impact fills */}
      <text
        ref={textMeasureRef}
        data-dye-base
        {...sharedTextProps}
        fill="#FFFFFF"
      >
        {text}
      </text>

      {/* Clipped liquid ink layer that floods 100% of the word on hit */}
      <g data-dye-overlay clipPath={`url(#${clipId})`} opacity={0}>
        <g filter={`url(#${filterId})`}>
          <circle data-ink-main cx={cx} cy={cy} r={0} fill={initialColor} />
          <circle
            data-ink-l
            cx={cx - width * 0.16}
            cy={cy + fontSize * 0.16}
            r={0}
            fill={initialColor}
          />
          <circle
            data-ink-r
            cx={cx + width * 0.18}
            cy={cy + fontSize * 0.13}
            r={0}
            fill={initialColor}
          />
        </g>
      </g>

      {/* Hollow outline border while word is unhit */}
      <g clipPath={`url(#${clipId})`}>
        <text
          data-hollow-outline
          {...sharedTextProps}
          fill="none"
          stroke={initialColor}
          strokeWidth={outlineStrokeWidth}
          strokeLinejoin="round"
          opacity={1}
        >
          {text}
        </text>
      </g>

      {/* Per-character vector layer for cascading spring impact wave & slide */}
      <g data-impact-chars opacity={0}>
        {Array.from(text).map((ch, idx) => {
          const pos = charPositions[idx] ?? {
            startX: idx * fontSize * 0.45,
            centerX: (idx + 0.5) * fontSize * 0.45,
          };
          const charClipId = `${idPrefix}-cclip-${idx}`;
          const charStyle: React.CSSProperties = {
            fontFamily,
            fontWeight,
            fontSize,
            letterSpacing: 0,
          };
          return (
            <g
              key={idx}
              data-impact-char={idx}
              style={{ transformOrigin: `${pos.centerX}px ${baselineY}px` }}
            >
              <defs>
                <clipPath id={charClipId}>
                  <text x={pos.startX} y={baselineY} fontFamily={fontFamily} fontWeight={fontWeight} fontSize={fontSize} style={charStyle}>
                    {ch}
                  </text>
                </clipPath>
              </defs>
              <text
                data-impact-fill
                x={pos.startX}
                y={baselineY}
                fontFamily={fontFamily}
                fontWeight={fontWeight}
                fontSize={fontSize}
                style={charStyle}
                fill={initialColor}
              >
                {ch}
              </text>
              <g clipPath={`url(#${charClipId})`}>
                <text
                  data-impact-outline
                  x={pos.startX}
                  y={baselineY}
                  fontFamily={fontFamily}
                  fontWeight={fontWeight}
                  fontSize={fontSize}
                  style={charStyle}
                  fill="none"
                  stroke={initialColor}
                  strokeWidth={outlineStrokeWidth}
                  strokeLinejoin="round"
                  opacity={0}
                >
                  {ch}
                </text>
              </g>
            </g>
          );
        })}
      </g>
    </g>
  );
};

function measureCharPositions(textEl: SVGTextElement | null, fallbackCount: number, fontSize: number): CharPosition[] {
  if (!textEl) {
    return Array.from({ length: fallbackCount }, (_, i) => ({
      startX: i * fontSize * 0.45,
      centerX: (i + 0.5) * fontSize * 0.45,
    }));
  }
  const positions: CharPosition[] = [];
  const count = textEl.getNumberOfChars();
  for (let i = 0; i < count; i++) {
    try {
      const start = textEl.getStartPositionOfChar(i);
      const ext = textEl.getExtentOfChar(i);
      positions.push({
        startX: start.x,
        centerX: ext.x + ext.width * 0.5,
      });
    } catch {
      positions.push({
        startX: i * fontSize * 0.45,
        centerX: (i + 0.5) * fontSize * 0.45,
      });
    }
  }
  return positions;
}

export const RallyWordmark = forwardRef<HTMLDivElement, RallyWordmarkProps>(
  (
    {
      svgRef,
      rallyRef,
      baseRef,
      comRef,
      fontFamily = "'PP Neue Montreal', -apple-system, sans-serif",
      fontWeight = 500,
      letterSpacing = '-0.025em',
      rallyColor = COLOR_COMBOS[0].start.rally,
      baseColor = COLOR_COMBOS[0].start.base,
      comColor = COLOR_COMBOS[0].start.com,
    },
    ref
  ) => {
    const uid = useId().replace(/:/g, '');
    const rallyTextRef = useRef<SVGTextElement>(null);
    const baseTextRef = useRef<SVGTextElement>(null);
    const comTextRef = useRef<SVGTextElement>(null);

    const [mainSize, setMainSize] = useState(() =>
      typeof window !== 'undefined'
        ? Math.min(120, Math.max(54, window.innerWidth * 0.095))
        : 108
    );

    const [metrics, setMetrics] = useState<{
      rallyW: number;
      baseW: number;
      comW: number;
      rallyChars: CharPosition[];
      baseChars: CharPosition[];
      comChars: CharPosition[];
    }>({
      rallyW: 230,
      baseW: 230,
      comW: 180,
      rallyChars: [],
      baseChars: [],
      comChars: [],
    });

    useEffect(() => {
      const updateSize = () => {
        setMainSize(Math.min(120, Math.max(54, window.innerWidth * 0.095)));
      };
      window.addEventListener('resize', updateSize);
      return () => window.removeEventListener('resize', updateSize);
    }, []);

    useLayoutEffect(() => {
      const measure = () => {
        const wR = rallyTextRef.current?.getComputedTextLength() ?? 0;
        const wB = baseTextRef.current?.getComputedTextLength() ?? 0;
        const wC = comTextRef.current?.getComputedTextLength() ?? 0;
        if (wR > 0 && wB > 0 && wC > 0) {
          setMetrics({
            rallyW: wR,
            baseW: wB,
            comW: wC,
            rallyChars: measureCharPositions(rallyTextRef.current, 5, mainSize),
            baseChars: measureCharPositions(baseTextRef.current, 4, mainSize),
            comChars: measureCharPositions(comTextRef.current, 4, mainSize * 0.82),
          });
        }
      };

      measure();
      let active = true;
      document.fonts?.ready.then(() => {
        if (active) requestAnimationFrame(measure);
      });
      return () => {
        active = false;
      };
    }, [fontFamily, fontWeight, letterSpacing, mainSize]);

    const comSize = mainSize * 0.82;
    const comGap = mainSize * 0.04;
    const baselineY = mainSize * 1.05;
    const svgHeight = mainSize * 1.48;
    const totalWidth = metrics.rallyW + metrics.baseW + comGap + metrics.comW;

    return (
      <div
        ref={ref}
        className="rally-wordmark-container select-none"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          userSelect: 'none',
        }}
      >
        <svg
          ref={svgRef}
          width={totalWidth}
          height={svgHeight}
          viewBox={`0 0 ${totalWidth} ${svgHeight}`}
          style={{
            display: 'block',
            overflow: 'visible',
            position: 'relative',
            zIndex: 10,
            userSelect: 'none',
          }}
        >
          <SvgDyeWord
            groupRef={rallyRef}
            textMeasureRef={rallyTextRef}
            idPrefix={`${uid}-rally`}
            seed={11}
            text="Rally"
            xOffset={0}
            width={metrics.rallyW}
            fontSize={mainSize}
            baselineY={baselineY}
            contactYRatio={0.62}
            fontFamily={fontFamily}
            fontWeight={fontWeight}
            letterSpacing={letterSpacing}
            initialColor={rallyColor}
            charPositions={metrics.rallyChars}
          />

          <SvgDyeWord
            groupRef={baseRef}
            textMeasureRef={baseTextRef}
            idPrefix={`${uid}-base`}
            seed={29}
            text="base"
            xOffset={metrics.rallyW}
            width={metrics.baseW}
            fontSize={mainSize}
            baselineY={baselineY}
            contactYRatio={0.62}
            fontFamily={fontFamily}
            fontWeight={fontWeight}
            letterSpacing={letterSpacing}
            initialColor={baseColor}
            charPositions={metrics.baseChars}
          />

          <SvgDyeWord
            groupRef={comRef}
            textMeasureRef={comTextRef}
            idPrefix={`${uid}-com`}
            seed={47}
            text=".com"
            xOffset={metrics.rallyW + metrics.baseW + comGap}
            width={metrics.comW}
            fontSize={comSize}
            baselineY={baselineY}
            contactYRatio={0.48}
            fontFamily={fontFamily}
            fontWeight={fontWeight}
            letterSpacing={letterSpacing}
            initialColor={comColor}
            charPositions={metrics.comChars}
          />
        </svg>
      </div>
    );
  }
);

RallyWordmark.displayName = 'RallyWordmark';
