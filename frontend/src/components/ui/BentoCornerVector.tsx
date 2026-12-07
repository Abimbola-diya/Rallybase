import React from 'react';
import { BentoVectorStyleId } from '../discovery/cardThemePresets';

interface BentoCornerVectorProps {
  variant?: BentoVectorStyleId;
  cardIndex?: number;
  className?: string;
}

const PenNibSvg: React.FC<{ className?: string }> = ({ className = 'w-[26px] h-[38px]' }) => (
  <svg
    viewBox="0 0 49 72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M40.1565 0.058599C43.0088 -0.146651 45.3037 0.0853407 47.2487 2.43134C48.3988 3.84234 48.9288 5.6566 48.7238 7.46435C48.5438 9.3091 47.6087 10.9973 46.1413 12.1281C44.1763 13.6301 42.3738 13.6223 40.0675 13.3123C40.2463 19.2256 39.838 26.1333 39.7445 32.1291C39.682 36.1531 39.8493 44.6676 38.9828 48.3183C38.2815 51.2453 36.8665 53.9533 34.8638 56.2003C31.1568 60.3053 26.471 61.8186 21.094 62.0633C19.269 65.7326 17.2675 68.3416 15.3517 71.7133C12.931 70.1406 9.81475 68.9521 7.12175 67.5023C4.79975 66.1601 2.3735 64.7063 0 63.4851C2.0355 60.1863 4.02026 56.8568 5.95401 53.4976L5.83376 53.2721C3.38126 48.6238 2.591 43.5958 4.22675 38.5181C5.16775 35.6438 6.82776 33.0578 9.04976 31.0058C12.439 27.8629 21.3397 23.2198 25.5807 20.6066C29.4775 18.2056 34.728 14.9623 38.7258 12.8898C33.6013 8.42059 33.808 3.08485 40.1565 0.058599Z"
      fill="black"
    />
    <path
      d="M35.4178 16.9854L35.7258 17.1101C35.6913 18.0366 24.462 36.6689 23.097 38.9484C22.7075 39.5986 14.7358 39.2744 17.0963 45.4696C17.612 46.8389 18.691 47.9211 20.0588 48.4411C23.6013 49.7656 25.4143 46.8444 26.3353 44.0089C25.803 42.3254 25.5893 41.7546 24.5008 40.3906C26.0858 38.2161 28.2413 34.2301 29.6385 31.7941C32.48 26.8829 35.2713 21.9429 38.0118 16.9744C38.0073 22.8769 37.8525 28.8279 37.7548 34.7334C37.665 40.1426 38.0993 45.5506 36.171 50.6771C32.6945 57.1191 27.4148 60.4454 19.9835 59.9854C18.9685 62.2801 15.9328 67.3029 14.55 69.4939C10.6153 67.2609 6.69529 65.0024 2.79004 62.7184C4.64479 59.6831 6.51029 56.3771 8.33954 53.2926C8.00079 52.8836 7.76728 52.5509 7.49078 52.0961C5.32128 48.5581 4.66003 44.2986 5.65453 40.2694C7.74228 32.0304 15.3755 28.9956 22.0165 25.0679L35.4178 16.9854Z"
      fill="#FEC600"
    />
    <path
      d="M40.3903 2.14632C42.924 1.27932 45.6815 2.62732 46.5515 5.15907C47.424 7.69082 46.079 10.4501 43.549 11.3258C41.013 12.2038 38.2455 10.8566 37.372 8.31857C36.4985 5.78057 37.8505 3.01532 40.3903 2.14632Z"
      fill="#FEFEFE"
    />
  </svg>
);

const DuoShapesSvg: React.FC<{ className?: string }> = ({ className = 'w-[68px] h-[32px]' }) => (
  <svg
    viewBox="0 0 129 60"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M94.042 0.298669C110.418 -2.01883 125.562 9.40317 127.835 25.7852C130.107 42.1669 118.644 57.2802 102.256 59.5079C85.931 61.7272 70.8888 50.3177 68.625 33.9989C66.3613 17.6802 77.7295 2.60692 94.042 0.298669Z"
      fill="#0EAA58"
    />
    <path
      d="M34.051 24.7619C35.3142 24.6457 36.806 24.6522 38.0782 24.7454C57.418 26.1664 71.2077 40.6349 72.2362 59.8549C69.4835 59.6744 65.1895 59.8144 62.347 59.8172L43.4067 59.7867C43.2317 59.3109 43.0457 58.8392 42.8485 58.3722C41.7527 55.8104 40.6408 54.8904 38.1478 53.9009C33.4725 52.7032 30.1852 55.4812 29.0252 59.8859C19.5545 59.5064 9.5675 60.0111 0 59.7064C1.69725 40.4894 14.3842 26.2289 34.051 24.7619Z"
      fill="#F54E1F"
    />
    <path
      d="M72.1758 48.3257C72.6523 48.6339 74.4778 51.1002 75.0305 51.7469C78.406 55.6987 82.2563 57.1764 86.53 59.5774L86.3243 59.9037C83.1668 59.6189 77.5413 59.7887 74.1988 59.8042C74.1328 56.2559 73.1135 51.7249 72.1758 48.3257Z"
      fill="white"
    />
  </svg>
);

const VioletFoldSvg: React.FC<{ className?: string }> = ({ className = 'w-[32px] h-[31px]' }) => (
  <svg
    viewBox="0 0 43 41"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M14.0547 0C15.7217 0.10775 19.8815 1.00301 21.6407 1.35126L35.304 4.0855C37.6265 10.1603 40.0752 18.1588 42.225 24.414L28.133 40.6123C26.2835 40.4493 22.4662 39.6115 20.529 39.2263L6.92775 36.5238C6.5415 35.6143 6.233 34.6815 5.93375 33.7408C4.075 27.8975 1.935 22.152 0 16.3345C2.57325 12.595 10.5775 3.94225 14.0547 0Z"
      fill="#6953FE"
    />
  </svg>
);

const LavenderWedgeSvg: React.FC<{ className?: string }> = ({ className = 'w-[34px] h-[31px]' }) => (
  <svg
    viewBox="0 0 48 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M5.63756 0C7.11006 0.87525 14.6668 7.356 16.2441 8.67375L35.6498 24.9353C39.1316 27.8525 43.8631 31.9695 47.4181 34.5617C44.7078 37.1262 42.6331 38.8512 39.3286 40.617C37.5208 41.603 35.0578 42.4853 33.0948 42.9515C26.1496 44.6248 18.8238 43.463 12.7371 39.7228C6.64781 35.957 2.32131 29.9085 0.72431 22.929C-1.26619 14.1368 0.999806 7.25075 5.63756 0Z"
      fill="#C4B9FE"
    />
  </svg>
);

const ALTERNATING_SEQUENCE: Array<'pen' | 'duo_shapes' | 'polygon_violet' | 'wedge_lavender'> = [
  'pen',
  'duo_shapes',
  'polygon_violet',
  'wedge_lavender',
];

/**
 * Custom editorial vector mark displayed in the top-right corner of Bento Ticket cards.
 */
export const BentoCornerVector: React.FC<BentoCornerVectorProps> = ({
  variant = 'pen',
  cardIndex = 0,
  className = '',
}) => {
  const resolvedVariant =
    variant === 'mix_alternating'
      ? ALTERNATING_SEQUENCE[cardIndex % ALTERNATING_SEQUENCE.length]
      : variant;

  if (resolvedVariant === 'mix_collage') {
    return (
      <div
        aria-hidden="true"
        className={`relative inline-flex items-center justify-end w-[72px] h-[38px] shrink-0 ${className}`}
      >
        <LavenderWedgeSvg className="w-[26px] h-[24px] -rotate-12 -me-2 mt-2 drop-shadow-sm" />
        <VioletFoldSvg className="w-[24px] h-[23px] rotate-6 -me-2 -mt-1 drop-shadow-sm" />
        <PenNibSvg className="relative z-10 w-[24px] h-[35px] drop-shadow-sm" />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`inline-flex items-center justify-end h-[38px] shrink-0 ${className}`}
    >
      {resolvedVariant === 'pen' && <PenNibSvg />}
      {resolvedVariant === 'duo_shapes' && <DuoShapesSvg />}
      {resolvedVariant === 'polygon_violet' && <VioletFoldSvg />}
      {resolvedVariant === 'wedge_lavender' && <LavenderWedgeSvg />}
    </div>
  );
};
