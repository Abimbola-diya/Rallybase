import React from 'react';
import { HugeiconsIcon, type SVGAttributes } from '@hugeicons/react';
import { Home11Icon } from '@hugeicons/core-free-icons';

/**
 * Navigation wrapper for Hugeicons' Home11Icon matching Lucide SVG props across Sidebar & AppShell.
 */
export const HomeNavIcon: React.FC<SVGAttributes> = ({ className, ...props }) => {
  const isActiveStroke =
    className?.includes('stroke-[2') || className?.includes('stroke-[1.9]');
  const size = className?.includes('w-[18px]') ? 18 : 15;

  return (
    <HugeiconsIcon
      icon={Home11Icon}
      size={size}
      color="currentColor"
      strokeWidth={isActiveStroke ? 2 : 1.7}
      className={className}
      {...props}
    />
  );
};
