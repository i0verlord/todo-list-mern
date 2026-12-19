import { ChevronLeft, ChevronRight } from "./icons.jsx";
import { formatFullDay, formatMonthYear, formatWeekdayShort, toDateKey, weekDays } from "../lib/dates.js";
import { twoDigits } from "../lib/format.js";

const chevronButton = "flex size-10 items-center justify-center text-faint hover:text-muted";

export default function WeekStrip({ weekStart, selectedDate, today, taskDayKeys, onSelect, onPrevWeek, onNextWeek }) {
  const selectedKey = toDateKey(selectedDate);
  const todayKey = toDateKey(today);

  return (
    <section aria-label="Week" className="mt-2">
      <div className="flex h-10 items-center justify-between">
        <p aria-live="polite" className="text-sm/[21px] font-medium text-ink">
          {formatMonthYear(selectedDate)}
        </p>
        <div className="-mr-2 flex">
          <button type="button" aria-label="Previous week" onClick={onPrevWeek} className={chevronButton}>
            <ChevronLeft className="size-6" />
          </button>
          <button type="button" aria-label="Next week" onClick={onNextWeek} className={chevronButton}>
            <ChevronRight className="size-6" />
          </button>
        </div>
      </div>
      <ul className="mt-1 flex justify-between">
        {weekDays(weekStart).map((day) => {
          const key = toDateKey(day);
          const selected = key === selectedKey;
          return (
            <li key={key}>
              <button
                type="button"
                aria-label={formatFullDay(day)}
                aria-pressed={selected}
                aria-current={key === todayKey ? "date" : undefined}
                onClick={() => onSelect(day)}
                className={`flex h-[63px] w-10 flex-col items-center pt-2.5 ${
                  selected ? "bg-primary text-white" : "text-faint hover:text-muted"
                }`}
              >
                <span className="text-[10px]/[15px]">{formatWeekdayShort(day)}</span>
                <span className="mt-[3px] text-sm/[21px]">{twoDigits(day.getDate())}</span>
                {taskDayKeys.has(key) && (
                  <span aria-hidden="true" className={`mt-[3px] size-1 rounded-full ${selected ? "bg-white" : "bg-primary"}`} />
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
