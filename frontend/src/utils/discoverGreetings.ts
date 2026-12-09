export type GreetingWindow = 'morning' | 'afternoon' | 'evening' | 'late_night';

export const DISCOVER_GREETING_BANK: Record<GreetingWindow, readonly string[]> = {
  morning: [
    'Good morning, start rallying!',
    'Good morning, start winning!',
    'Good morning, win today.',
    'Good morning, make moves.',
    'Good morning, go win.',
    'Good morning, rally up!',
    'Good morning, chase wins.',
    'Morning! Time to rally.',
  ],
  afternoon: [
    'Good afternoon, start rallying!',
    'Good afternoon, start winning!',
    'Good afternoon, keep pushing.',
    'Good afternoon, make moves.',
    'Good afternoon, rally up!',
    'Good afternoon, win today.',
    'Good afternoon, keep winning.',
    'Good afternoon, lock in.',
  ],
  evening: [
    'Good evening, start rallying!',
    'Good evening, lock in.',
    'Good evening, start winning!',
    'Good evening, finish strong.',
    'Good evening, stay sharp.',
    'Good evening, win big.',
    'Good evening, keep pushing.',
    'Evening, lock right in.',
  ],
  late_night: [
    'Up late? Start rallying.',
    'Night owl, lock in.',
    'Deadlines never wait. Rally.',
    'Still up? Finish strong.',
    'Late night, lock in.',
    'Midnight prep, finish strong.',
  ],
};

export function getGreetingWindow(date = new Date()): GreetingWindow {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 17) return 'afternoon';
  if (hour >= 17 && hour < 22) return 'evening';
  return 'late_night';
}

export function pickDiscoverGreeting(date = new Date()): string {
  const windowKey = getGreetingWindow(date);
  const options = DISCOVER_GREETING_BANK[windowKey];
  return options[Math.floor(Math.random() * options.length)] ?? options[0];
}
