import React, { useEffect, useState } from 'react';

const SEARCH_PROMPTS = [
  'When does the next Wema Hackaholics open?',
  'Requirements to take on Squad Hackathon registration',
  'Cavista Hackathon for Lagos students',
  'Hackathons with ₦500k+ in prizes',
  'GDG DevFest Lagos schedule',
  "What's happening at Moonshot by TechCabal?",
  'NITDA grants for tech startups',
  'Future Africa accelerator applications',
] as const;

interface AnimatedSearchPlaceholderProps {
  active: boolean;
  initialDelayMs?: number;
}

/** Deterministic micro-variation in [0, 1) so keystroke cadence feels human. */
function cadenceNoise(promptIdx: number, charIdx: number): number {
  const n = Math.sin((promptIdx + 1) * 127.1 + (charIdx + 1) * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** Compute human-paced delay (ms) before typing the character at `nextIdx`. */
function getTypeDelayMs(prompt: string, nextIdx: number, promptIdx: number): number {
  const prev = nextIdx > 0 ? prompt[nextIdx - 1] : '';
  const ch = prompt[nextIdx] ?? '';
  const noise = cadenceNoise(promptIdx, nextIdx);

  // Subtle natural rhythm: fast letter clusters with slight finger variance
  let delay = 34 + noise * 36;

  // Brief cognitive beat after spaces when starting the next word
  if (prev === ' ') {
    delay += 70 + noise * 90;
    const isUppercaseStart = ch >= 'A' && ch <= 'Z';
    if (isUppercaseStart || ch === '₦') {
      delay += 65;
    }
    // Natural mid-query thinking breath before key phrases on longer prompts
    if (prompt.length > 32 && nextIdx >= 15 && nextIdx <= 24) {
      delay += 180;
    }
  } else if (ch === '?' || ch === '₦' || ch === '+') {
    delay += 75;
  }

  return Math.round(delay);
}

/**
 * Ambient Chowdeck-style animated search prompt overlay shown when the search bar
 * is at rest (unfocused and empty).
 */
export const AnimatedSearchPlaceholder: React.FC<AnimatedSearchPlaceholderProps> = ({
  active,
  initialDelayMs = 450,
}) => {
  const [display, setDisplay] = useState<{ text: string; isIdle: boolean }>({
    text: '',
    isIdle: true,
  });
  const [blinkOn, setBlinkOn] = useState(true);

  useEffect(() => {
    if (!active) return;

    let timerId = 0;
    let cancelled = false;
    let promptIdx = 0;
    let charIdx = 0;
    let mode: 'typing' | 'holding' | 'erasing' | 'pause' = 'typing';
    let firstRun = true;

    const schedule = (ms: number, fn: () => void) => {
      timerId = window.setTimeout(() => {
        if (!cancelled) fn();
      }, ms);
    };

    const step = () => {
      const prompt = SEARCH_PROMPTS[promptIdx];

      if (mode === 'typing') {
        if (firstRun) {
          firstRun = false;
          setDisplay({ text: '', isIdle: true });
          schedule(initialDelayMs, () => {
            charIdx = 1;
            setDisplay({ text: prompt.slice(0, 1), isIdle: false });
            schedule(getTypeDelayMs(prompt, 1, promptIdx), step);
          });
          return;
        }

        if (charIdx < prompt.length) {
          charIdx += 1;
          setDisplay({ text: prompt.slice(0, charIdx), isIdle: false });
          if (charIdx < prompt.length) {
            schedule(getTypeDelayMs(prompt, charIdx, promptIdx), step);
          } else {
            mode = 'holding';
            setDisplay({ text: prompt, isIdle: true });
            schedule(1850, step);
          }
          return;
        }
      }

      if (mode === 'holding') {
        mode = 'erasing';
        step();
        return;
      }

      if (mode === 'erasing') {
        if (charIdx > 0) {
          const erased = prompt.length - charIdx;
          const stepChars = prompt.length > 36 && erased > 6 && charIdx > 4 ? 2 : 1;
          charIdx = Math.max(0, charIdx - stepChars);
          setDisplay({ text: prompt.slice(0, charIdx), isIdle: false });
          const eraseDelay = Math.max(10, Math.round(25 - erased * 0.9));
          schedule(eraseDelay, step);
          return;
        }

        mode = 'pause';
        setDisplay({ text: '', isIdle: true });
        schedule(340, step);
        return;
      }

      // Pause ended -> advance to next prompt
      promptIdx = (promptIdx + 1) % SEARCH_PROMPTS.length;
      charIdx = 0;
      mode = 'typing';
      schedule(60, step);
    };

    step();

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [active, initialDelayMs]);

  useEffect(() => {
    if (!active || !display.isIdle) return;

    const intervalId = window.setInterval(() => {
      setBlinkOn((prev) => !prev);
    }, 520);

    return () => window.clearInterval(intervalId);
  }, [active, display.isIdle]);

  if (!active) return null;

  const showCaret = !display.isIdle || blinkOn;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-y-0 start-0 end-0 flex items-center ps-[56px] sm:ps-[62px] pe-10 sm:pe-28 z-10 overflow-hidden"
    >
      <span className="inline-flex items-center max-w-full text-base sm:text-[13.5px] leading-normal text-[#52525B]">
        <span className="truncate">{display.text}</span>
        <span
          className={`inline-block shrink-0 w-[1.5px] h-[16px] ms-0.5 rounded-full bg-[#18181B]/75 transition-opacity duration-150 ${
            showCaret ? 'opacity-100' : 'opacity-0'
          }`}
        />
      </span>
    </div>
  );
};
