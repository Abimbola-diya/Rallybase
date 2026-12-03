import React from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { ALL_INTEREST_TAGS } from '../../types';
import { useWorkspaceStore } from '../../store/useWorkspaceStore';
import { AccessibleModal } from '../ui/AccessibleModal';
import { toast } from 'sonner';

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
 * Parameterized sparkle emblem beside "Edit your recommendations".
 */
export const RecommendationSparklesIcon: React.FC<{
  className?: string;
  color?: string;
}> = ({ className = 'w-4 h-4', color = '#09090B' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M11 3.25C11.35 3.25 11.66 3.48 11.75 3.82L13.15 8.93C13.31 9.52 13.78 9.99 14.37 10.15L19.48 11.55C19.82 11.64 20.05 11.95 20.05 12.3C20.05 12.65 19.82 12.96 19.48 13.05L14.37 14.45C13.78 14.61 13.31 15.08 13.15 15.67L11.75 20.78C11.66 21.12 11.35 21.35 11 21.35C10.65 21.35 10.34 21.12 10.25 20.78L8.85 15.67C8.69 15.08 8.22 14.61 7.63 14.45L2.52 13.05C2.18 12.96 1.95 12.65 1.95 12.3C1.95 11.95 2.18 11.64 2.52 11.55L7.63 10.15C8.22 9.99 8.69 9.52 8.85 8.93L10.25 3.82C10.34 3.48 10.65 3.25 11 3.25Z"
      stroke={color}
      strokeWidth={2.25}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M19.25 3.25V7.25M21.25 5.25H17.25"
      stroke={color}
      strokeWidth={2.25}
      strokeLinecap="round"
    />
    <path
      d="M4.25 16.5V19.7M5.85 18.1H2.65"
      stroke={color}
      strokeWidth={2.4}
      strokeLinecap="round"
    />
  </svg>
);

/**
 * Interactive preference dialog for prioritizing "for you" discovery tracks in Rally.
 */
export const RecommendationsModal: React.FC<RecommendationsModalProps> = ({
  isOpen,
  onClose,
  color = '#09090B',
  tileBg = '#EDEDED',
  selectedBg = '#F2F2F2',
  selectedBorder = '#09090B',
  selectedText = '#09090B',
  checkBg = '#09090B',
}) => {
  const selectedInterests = useWorkspaceStore((state) => state.selectedInterests);
  const toggleInterest = useWorkspaceStore((state) => state.toggleInterest);
  const clearInterests = useWorkspaceStore((state) => state.clearInterests);

  const handleDone = () => {
    toast.success(
      selectedInterests.length > 0
        ? `Prioritizing ${selectedInterests.length} track${selectedInterests.length > 1 ? 's' : ''} in your feed`
        : 'Showing all tracks sorted by upcoming deadline'
    );
    onClose();
  };

  return (
    <AccessibleModal
      isOpen={isOpen}
      onClose={onClose}
      titleId="edit-recommendations-title"
      descriptionId="edit-recommendations-desc"
      maxWidthClass="max-w-lg"
      icon={
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl"
          style={{ backgroundColor: tileBg }}
        >
          <RecommendationSparklesIcon className="w-4 h-4" color={color} />
        </span>
      }
      iconToneClass="bg-transparent"
      title="Edit your recommendations"
      description="Pick focus tracks to boost matching opportunities to the top of your discovery feed."
      footer={
        <div className="flex items-center justify-between gap-3 w-full">
          <button
            type="button"
            onClick={clearInterests}
            disabled={selectedInterests.length === 0}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#52525B] hover:text-[#09090B] disabled:opacity-40 disabled:pointer-events-none transition-colors"
          >
            <RotateCcw aria-hidden="true" className="w-3.5 h-3.5" />
            <span>Reset all</span>
          </button>

          <button
            type="button"
            onClick={handleDone}
            className="btn-tactile-primary px-4 py-2 rounded-xl text-xs font-semibold"
          >
            Save preferences
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#52525B]">
            {selectedInterests.length === 0
              ? 'All tracks included'
              : `${selectedInterests.length} track${selectedInterests.length > 1 ? 's' : ''} prioritized`}
          </span>
        </div>

        <div
          role="group"
          aria-label="Recommendation focus tracks"
          className="grid grid-cols-2 gap-2.5"
        >
          {ALL_INTEREST_TAGS.map((tag) => {
            const isSelected = selectedInterests.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleInterest(tag)}
                aria-pressed={isSelected}
                style={
                  isSelected
                    ? {
                        backgroundColor: selectedBg,
                        borderColor: selectedBorder,
                        color: selectedText,
                      }
                    : undefined
                }
                className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-left text-xs font-semibold border transition-colors ${
                  isSelected
                    ? ''
                    : 'bg-white border-[#E4E4E7] text-[#18181B] hover:border-[#D4D4D8] hover:bg-[#FAFAFA]'
                }`}
              >
                <span className="truncate">{tag}</span>
                <span
                  aria-hidden="true"
                  style={
                    isSelected
                      ? { backgroundColor: checkBg, borderColor: checkBg }
                      : undefined
                  }
                  className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 border transition-colors ${
                    isSelected
                      ? 'text-white'
                      : 'border-[#D4D4D8] bg-white'
                  }`}
                >
                  {isSelected && <Check className="w-2.5 h-2.5 stroke-[2.75]" />}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </AccessibleModal>
  );
};
