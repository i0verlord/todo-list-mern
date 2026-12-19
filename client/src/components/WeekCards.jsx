import { useId, useState } from "react";
import ProgressBar from "./ProgressBar.jsx";
import TaskList from "./TaskList.jsx";
import { ChevronDown } from "./icons.jsx";
import { useTaskList } from "../hooks/useTaskList.js";
import { formatWeekRange, parseDateKey, weekRangeIso } from "../lib/dates.js";
import { twoDigits } from "../lib/format.js";

const note = "py-4 text-xs/[18px] text-muted";

function WeekTasks({ week, version, onChanged, onError, onEdit }) {
  const { from, to } = weekRangeIso(parseDateKey(week.weekStart));
  const list = useTaskList({ from, to, version, onChanged, onError });

  if (list.error && list.tasks.length === 0) {
    return (
      <p className={note}>
        Couldn't load this week's tasks.{" "}
        <button type="button" onClick={list.reload} className="font-medium text-primary underline">
          Retry
        </button>
      </p>
    );
  }

  return (
    <TaskList
      tasks={list.tasks}
      loading={list.loading}
      showDay
      emptyText="No tasks this week"
      onToggle={list.toggle}
      onEdit={onEdit}
      onDelete={list.remove}
    />
  );
}

function Legend({ colorClass, label, count }) {
  return (
    <span className="flex items-center gap-1.5">
      <span aria-hidden="true" className={`size-2 ${colorClass}`} />
      {label} {twoDigits(count)}
    </span>
  );
}

function WeekCard({ week, expanded, onToggle, ...listProps }) {
  const panelId = useId();

  return (
    <li className="border border-line">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={expanded ? panelId : undefined}
        onClick={onToggle}
        className="block w-full p-4 text-left"
      >
        <span className="flex items-center justify-between">
          <span className="text-sm/[21px] font-medium text-ink">{formatWeekRange(parseDateKey(week.weekStart))}</span>
          <ChevronDown className={`size-6 text-faint transition-transform ${expanded ? "rotate-180" : ""}`} />
        </span>
        <span className="mt-1 flex gap-4 text-xs/[18px] text-muted">
          <Legend colorClass="bg-pending-badge" label="Open" count={week.open} />
          <Legend colorClass="bg-complete-badge" label="Completed" count={week.completed} />
        </span>
        <ProgressBar
          completed={week.completed}
          total={week.total}
          label={`Progress for ${formatWeekRange(parseDateKey(week.weekStart))}`}
          className="mt-3 h-1.5"
        />
      </button>
      {expanded && (
        <div id={panelId} className="px-4 pb-2">
          <WeekTasks week={week} {...listProps} />
        </div>
      )}
    </li>
  );
}

export default function WeekCards({ weeks, loading, version, onExpandWeek, onChanged, onError, onEdit }) {
  const titleId = useId();
  const [expanded, setExpanded] = useState(() => new Set());

  function toggle(week) {
    const opening = !expanded.has(week.weekStart);
    setExpanded((current) => {
      const next = new Set(current);
      if (opening) next.add(week.weekStart);
      else next.delete(week.weekStart);
      return next;
    });
    if (opening) onExpandWeek(parseDateKey(week.weekStart));
  }

  return (
    <section aria-labelledby={titleId} className="mt-[30px]">
      <h2 id={titleId} className="text-lg/[27px] font-semibold text-ink">
        All Weeks
      </h2>
      {loading && (
        <p role="status" className={note}>
          Loading…
        </p>
      )}
      {!loading && weeks.length === 0 && <p className={note}>No tasks yet</p>}
      {!loading && weeks.length > 0 && (
        <ul className="mt-3.5 space-y-3">
          {weeks.map((week) => (
            <WeekCard
              key={week.weekStart}
              week={week}
              expanded={expanded.has(week.weekStart)}
              onToggle={() => toggle(week)}
              version={version}
              onChanged={onChanged}
              onError={onError}
              onEdit={onEdit}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
