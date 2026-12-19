export function twoDigits(value) {
  return String(value).padStart(2, "0");
}

export function completionPercent(completed, total) {
  return total > 0 ? Math.round((completed / total) * 100) : 0;
}
