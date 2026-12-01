import React from 'react';
import { Search, X } from 'lucide-react';

interface DiscoverSearchBarProps {
  id: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * Full-width sharp-cornered search bar with a subtle graph-grid surface matching the bento cards.
 */
export const DiscoverSearchBar: React.FC<DiscoverSearchBarProps> = ({
  id,
  value,
  onChange,
  placeholder = 'Search hackathons, grants, events...',
}) => {
  return (
    <div
      data-swarm-box="tray"
      data-swarm-beat="1.85"
      className="relative flex-1 min-w-0 bg-white border-[2.5px] border-black rounded-none overflow-hidden transition-colors duration-150 focus-within:bg-[#FAFAFC]"
    >
      {/* Horizontal & vertical grid layer behind search input */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(0, 0, 0, 0.11) 1px, transparent 1px), linear-gradient(to bottom, rgba(0, 0, 0, 0.11) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          backgroundPosition: '-1px -1px',
        }}
      />

      <label htmlFor={id} className="sr-only">
        Search opportunities
      </label>
      <Search
        aria-hidden="true"
        className="w-4 h-4 text-[#52525B] absolute start-4 top-1/2 -translate-y-1/2 stroke-[1.9] pointer-events-none z-10"
      />
      <input
        id={id}
        type="search"
        enterKeyHint="search"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="relative z-10 w-full rounded-none bg-transparent text-[#18181B] placeholder:text-[#63636B] ps-11 pe-10 py-2.5 sm:py-3 text-base sm:text-[13.5px] min-h-[44px] [&::-webkit-search-cancel-button]:appearance-none focus-visible:outline-none"
      />

      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear search"
          className="absolute end-2.5 top-1/2 -translate-y-1/2 w-7 h-7 rounded-none inline-flex items-center justify-center text-[#52525B] hover:text-[#18181B] hover:bg-black/5 transition-colors z-20"
        >
          <X aria-hidden="true" className="w-3.5 h-3.5 stroke-[2]" />
        </button>
      )}
    </div>
  );
};
