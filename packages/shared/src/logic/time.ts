/** Milliseconds from `now` until the next local midnight (used by the "Mega Savings" countdown). */
export function msUntilMidnight(now: Date = new Date()): number {
  const end = new Date(now);
  end.setHours(24, 0, 0, 0);
  return Math.max(0, end.getTime() - now.getTime());
}
