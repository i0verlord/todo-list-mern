import { CompleteBadge, PendingBadge } from "./icons.jsx";
import { twoDigits } from "../lib/format.js";

function SummaryCard({ label, count, Badge, className }) {
  return (
    <div className={`relative h-24 pt-[21px] pl-[55px] ${className}`}>
      <Badge className="absolute top-4 left-[15px] size-7" />
      <p className="text-xs/[18px] text-ink">{label}</p>
      <p className="mt-2 flex items-baseline gap-1.5">
        <span className="text-[22px]/[33px] font-semibold text-ink">{twoDigits(count)}</span>
        <span className="text-[10px]/[15px] text-muted">This Week</span>
      </p>
    </div>
  );
}

export default function SummaryCards({ completed, open }) {
  return (
    <section aria-label="Weekly summary" className="mt-[30px] grid grid-cols-2 gap-[17px]">
      <SummaryCard label="Task Complete" count={completed} Badge={CompleteBadge} className="bg-complete-bg" />
      <SummaryCard label="Task Pending" count={open} Badge={PendingBadge} className="bg-pending-bg" />
    </section>
  );
}
