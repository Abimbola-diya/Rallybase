import React from 'react';
import { AccessibleModal } from '../ui/AccessibleModal';
import { RecommendationsStudio } from './RecommendationsStudio';
export { RecommendationSparklesIcon } from './RecommendationSparklesIcon';

interface RecommendationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  color?: string;
  tileBg?: string;
  selectedBg?: string;
  selectedBorder?: string;
  selectedText?: string;
  checkBg?: string;
}

/**
 * Interactive preference dialog for calibrating discovery recommendations in Rally.
 */
export const RecommendationsModal: React.FC<RecommendationsModalProps> = ({
  isOpen,
  onClose,
}) => {
  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId="edit-recommendations-title"
      descriptionId="edit-recommendations-desc"
      maxWidthClass="max-w-4xl"
      panelClassName="w-full bg-white rounded-none relative max-h-[92dvh] flex flex-col overflow-hidden focus-visible:outline-none shadow-2xl"
      bodyClassName="flex-1 min-h-0 overflow-hidden p-0"
    >
      <RecommendationsStudio mode="overlay" onClose={onClose} />
    </AccessibleModal>
  );
};
