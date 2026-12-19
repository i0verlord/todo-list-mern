import Checkbox from "./Checkbox.jsx";
import { Edit, Trash } from "./icons.jsx";
import { formatDayLabel, formatTime } from "../lib/dates.js";

const PRIORITIES = {
  high: { label: "High", className: "text-danger" },
  medium: { label: "Medium", className: "text-primary" },
  low: { label: "Low", className: "text-muted" },
};

const iconButton = "flex size-10 shrink-0 items-center justify-center text-faint hover:text-muted";

export default function TaskRow({ task, showDay, onToggle, onEdit, onDelete }) {
  const completed = task.status === "completed";
  const priority = PRIORITIES[task.priority];

  return (
    <li className="flex h-16 items-center">
      <Checkbox
        className="-ml-2.5"
        checked={completed}
        onChange={() => onToggle(task)}
        label={`Mark ${task.title} as completed`}
      />
      <div className="ml-0.5 flex h-full min-w-0 flex-1 items-center border-b border-line">
        <div className="min-w-0 flex-1 pr-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            className={`block max-w-full truncate text-left text-sm/[21px] font-medium text-ink ${completed ? "line-through" : ""}`}
          >
            {task.title}
          </button>
          <p className="truncate text-xs/[18px] text-muted">
            {showDay && <span>{formatDayLabel(task.dueAt)} · </span>}
            <time dateTime={task.dueAt}>{formatTime(task.dueAt)}</time>
            {priority && (
              <>
                {" · "}
                <span className={priority.className}>{priority.label}</span>
              </>
            )}
          </p>
        </div>
        <button type="button" aria-label={`Delete ${task.title}`} onClick={() => onDelete(task)} className={iconButton}>
          <Trash className="size-6" />
        </button>
        <button
          type="button"
          aria-label={`Edit ${task.title}`}
          onClick={() => onEdit(task)}
          className={`-mr-2 -ml-[5px] ${iconButton}`}
        >
          <Edit className="size-6" />
        </button>
      </div>
    </li>
  );
}
