export function laterTimingError(first, second) {
  if (second.days > first.days) return "days";
  if (second.days === first.days && second.time <= first.time) return "time";
  return null;
}
