export function controlledClock(start = Date.parse('2026-12-05T12:00:00Z')) {
  let current = start;
  return {
    now: () => current,
    advance: (milliseconds: number) => {
      current += milliseconds;
    },
  };
}
