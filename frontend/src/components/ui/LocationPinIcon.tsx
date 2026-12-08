import React, { createContext, useContext } from 'react';
import { OpportunityType } from '../../types';

export type LocationPinTone = OpportunityType | 'amber' | 'yellow' | 'black' | 'yellow_black';
export type LocationPinOverrideMode =
  | 'yellow'
  | 'black'
  | 'yellow_black'
  | 'theme'
  | 'vector_match';

interface PinPalette {
  body: string;
  highlight: string;
  shadow: string;
}

const PIN_PALETTES: Record<LocationPinTone, PinPalette> = {
  yellow: {
    body: '#FFC501',
    highlight: '#FFE066',
    shadow: '#A16207',
  },
  black: {
    body: '#09090B',
    highlight: '#3F3F46',
    shadow: '#000000',
  },
  yellow_black: {
    body: '#FFC501',
    highlight: '#FFE066',
    shadow: '#09090B',
  },
  hackathon: {
    body: '#A31558',
    highlight: '#C2276E',
    shadow: '#6E0C3A',
  },
  event: {
    body: '#CE4A12',
    highlight: '#EA580C',
    shadow: '#8A2E08',
  },
  grant: {
    body: '#097456',
    highlight: '#12946F',
    shadow: '#054B37',
  },
  venture_hub: {
    body: '#463EB8',
    highlight: '#5E56D6',
    shadow: '#2C267D',
  },
  amber: {
    body: '#D97706',
    highlight: '#F59E0B',
    shadow: '#92400E',
  },
};

const LocationPinOverrideContext = createContext<LocationPinOverrideMode | null>(null);

export const LocationPinPreviewProvider: React.FC<{
  mode: LocationPinOverrideMode;
  children: React.ReactNode;
}> = ({ mode, children }) => (
  <LocationPinOverrideContext.Provider value={mode}>
    {children}
  </LocationPinOverrideContext.Provider>
);

interface LocationPinIconProps extends React.SVGProps<SVGSVGElement> {
  tone?: LocationPinTone;
  vectorColor?: string;
}

/**
 * Hand-drawn organic map pin SVG themed to match each opportunity category palette.
 */
export const LocationPinIcon: React.FC<LocationPinIconProps> = ({
  tone = 'grant',
  vectorColor,
  className = 'w-3.5 h-3.5 shrink-0',
  ...props
}) => {
  const overrideMode = useContext(LocationPinOverrideContext);

  let palette: PinPalette;
  if (overrideMode === 'vector_match') {
    const normalized = vectorColor?.trim().toUpperCase();
    if (!normalized || normalized === '#FFFFFF' || normalized === '#FFF') {
      palette = PIN_PALETTES.black;
    } else {
      palette = {
        body: vectorColor!,
        highlight: 'rgba(255, 255, 255, 0.42)',
        shadow: 'rgba(9, 9, 11, 0.28)',
      };
    }
  } else {
    const resolvedTone: LocationPinTone =
      overrideMode && overrideMode !== 'theme' ? overrideMode : tone;
    palette = PIN_PALETTES[resolvedTone] || PIN_PALETTES.grant;
  }

  return (
    <svg
      viewBox="24 15 82 112"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M62.6709 17.1943C67.1875 17.1356 69.8631 17.1493 74.2873 18.1643C78.2018 19.0624 81.7266 19.7791 85.3125 21.8416C87.4458 23.0725 92.1792 26.8838 93.9966 28.6556C100.842 35.329 103.897 46.1293 103.989 55.4648C104.06 60.2308 103.47 64.9835 102.235 69.587C99.5878 79.3184 95.1185 87.2021 89.9656 95.7124C83.6121 106.205 76.0059 115.338 67.7295 124.343C65.7368 126.51 64.0357 125.517 62.2992 123.67C60.7513 121.962 58.9818 120.284 57.537 118.497C44.4501 102.312 29.5666 83.2972 26.4869 62.1502C24.9599 51.6651 28.3797 36.3838 36.0708 28.8042C40.1516 24.7827 47.992 19.662 53.7172 18.6461C57.7062 17.9692 58.1179 17.2943 62.6709 17.1943ZM86.3541 67.455C88.6182 65.105 89.3124 63.6276 89.9676 60.3798C94.493 37.9474 69.8473 22.4226 50.863 34.1601C47.2291 36.4068 45.1958 39.1024 42.9647 42.6378C39.1797 48.6355 38.2609 55.9248 40.511 62.6417C40.7452 63.341 40.9894 64.1254 41.4414 64.7294C41.8217 65.3584 42.4899 66.0374 43.0366 66.532C45.6601 68.6243 48.7416 71.0892 51.8636 72.3919C54.8147 74.2389 61.8695 75.1133 65.3416 75.1033C74.0315 75.0783 79.5904 72.5752 86.3541 67.455Z"
        fill={palette.body}
      />
      <path
        d="M53.7178 18.6462C57.7067 17.9692 58.1185 17.2944 62.6715 17.1943C62.0844 18.0867 61.3579 18.3635 60.3195 18.5823C58.1449 19.0408 55.9008 19.0626 53.7178 18.6462Z"
        fill={palette.highlight}
      />
      <path
        d="M43.0371 66.532C45.6606 68.6242 48.7421 71.0891 51.8641 72.3919C54.8152 74.2389 61.87 75.1133 65.3421 75.1033C74.032 75.0782 79.5909 72.5751 86.3546 67.4549L86.3183 67.6963C85.8252 68.113 85.9948 68.0286 86.2131 68.4205C86.1802 68.7519 86.1525 69.0305 86.1301 69.2563C83.1297 73.6607 78.1855 76.9792 73.1959 78.741C66.0546 81.2626 60.4172 80.7323 53.6519 77.4875C49.2895 75.3951 44.6691 71.1932 43.0371 66.532Z"
        fill={palette.shadow}
      />
    </svg>
  );
};
