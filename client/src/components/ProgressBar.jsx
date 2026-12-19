import { completionPercent } from "../lib/format.js";

export default function ProgressBar({ completed, total, className, labelledBy, label }) {
  const percent = completionPercent(completed, total);

  return (
    <span
      role="progressbar"
      aria-labelledby={labelledBy}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-valuetext={`${completed} of ${total} tasks completed`}
      className={`block bg-progress-track ${className}`}
    >
      <span className="block h-full bg-progress transition-[width] duration-300" style={{ width: `${percent}%` }} />
    </span>
  );
}
