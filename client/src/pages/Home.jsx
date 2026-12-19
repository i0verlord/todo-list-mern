import { useId, useState } from "react";
import ErrorBanner from "../components/ErrorBanner.jsx";
import SearchLauncher from "../components/SearchLauncher.jsx";
import SummaryCards from "../components/SummaryCards.jsx";
import TaskList from "../components/TaskList.jsx";
import TaskSheet from "../components/TaskSheet.jsx";
import WeekCards from "../components/WeekCards.jsx";
import WeekStrip from "../components/WeekStrip.jsx";
import WeeklyProgress from "../components/WeeklyProgress.jsx";
import { Plus } from "../components/icons.jsx";
import { useWeekData } from "../hooks/useWeekData.js";
import { addDays, formatDayLabel, isSameDay, startOfWeek, toDateKey } from "../lib/dates.js";

function listTitle(scope, selectedDate, today) {
  if (scope === "week") return "This Week";
  return isSameDay(selectedDate, today) ? "Tasks Today" : `Tasks on ${formatDayLabel(selectedDate)}`;
}

export default function Home() {
  const tasksTitleId = useId();
  const [today] = useState(() => new Date());
  const [selectedDate, setSelectedDate] = useState(() => addDays(today, 0));
  const [scope, setScope] = useState("day");
  const [actionError, setActionError] = useState(null);
  const [dismissedError, setDismissedError] = useState(null);
  const [sheet, setSheet] = useState(null);

  const weekStart = startOfWeek(selectedDate);
  const data = useWeekData(weekStart, setActionError);

  const taskDayKeys = new Set(data.tasks.map((task) => toDateKey(new Date(task.dueAt))));
  const visibleTasks =
    scope === "week" ? data.tasks : data.tasks.filter((task) => isSameDay(task.dueAt, selectedDate));
  const loadError = data.error && data.error !== dismissedError ? data.error : null;
  const bannerError = actionError ?? loadError;

  function focusWeek(start) {
    const containsToday = isSameDay(startOfWeek(today), start);
    setSelectedDate(containsToday ? addDays(today, 0) : start);
    setScope(containsToday ? "day" : "week");
  }

  function selectDay(day) {
    setSelectedDate(day);
    setScope("day");
  }

  function openEdit(task) {
    setSheet({ mode: "edit", task });
  }

  function handleSaved(task) {
    setSheet(null);
    data.refresh();
    const due = new Date(task.dueAt);
    const visible = scope === "week" ? isSameDay(startOfWeek(due), weekStart) : isSameDay(due, selectedDate);
    if (!visible) selectDay(addDays(due, 0));
  }

  function retry() {
    setActionError(null);
    data.refresh();
  }

  function dismissError() {
    setActionError(null);
    setDismissedError(data.error);
  }

  return (
    <main className="px-6 pt-[37px] pb-[132px] md:mx-auto md:max-w-[688px] md:px-10 md:pt-12 md:pb-16 lg:grid lg:max-w-[1120px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-16">
      <h1 className="sr-only">Home</h1>
      <div className="lg:col-span-2">
        <div className="md:flex md:items-center md:gap-4">
          <div className="md:flex-1">
            <SearchLauncher />
          </div>
          <button
            type="button"
            aria-label="Add task"
            onClick={() => setSheet({ mode: "create", date: selectedDate })}
            className="fixed bottom-7 left-1/2 flex size-[76px] -translate-x-1/2 items-center justify-center rounded-full bg-primary text-white md:static md:h-[47px] md:w-auto md:translate-x-0 md:gap-2 md:rounded-none md:px-6"
          >
            <Plus className="size-8 md:size-6" />
            <span className="hidden text-base/5 font-medium md:inline">Add Task</span>
          </button>
        </div>
        {bannerError && <ErrorBanner error={bannerError} onRetry={retry} onDismiss={dismissError} />}
      </div>
      <div className="lg:sticky lg:top-0 lg:self-start lg:pt-8">
        <WeekStrip
          weekStart={weekStart}
          selectedDate={selectedDate}
          today={today}
          taskDayKeys={taskDayKeys}
          onSelect={selectDay}
          onPrevWeek={() => focusWeek(addDays(weekStart, -7))}
          onNextWeek={() => focusWeek(addDays(weekStart, 7))}
        />
        <SummaryCards completed={data.summary.completed} open={data.summary.open} />
        <WeeklyProgress completed={data.summary.completed} total={data.summary.total} />
      </div>
      <div className="lg:pt-8">
        <section aria-labelledby={tasksTitleId} className="mt-6 lg:mt-2">
          <div className="flex items-center justify-between">
            <h2 id={tasksTitleId} className="text-lg/[27px] font-semibold text-ink">
              {listTitle(scope, selectedDate, today)}
            </h2>
            <button
              type="button"
              onClick={() => setScope(scope === "day" ? "week" : "day")}
              className="-mr-2 h-10 px-2 text-sm/[21px] font-medium text-primary"
            >
              {scope === "day" ? "View All" : "Show Day"}
            </button>
          </div>
          <TaskList
            tasks={visibleTasks}
            loading={data.loading}
            showDay={scope === "week"}
            emptyText={scope === "week" ? "No tasks this week" : "No tasks for this day"}
            onToggle={data.toggle}
            onEdit={openEdit}
            onDelete={data.remove}
          />
        </section>
        <WeekCards
          weeks={data.weeks}
          loading={data.weeksLoading}
          version={data.version}
          onExpandWeek={focusWeek}
          onChanged={data.refresh}
          onError={setActionError}
          onEdit={openEdit}
        />
      </div>
      <TaskSheet
        open={sheet !== null}
        mode={sheet?.mode}
        task={sheet?.task}
        defaultDate={sheet?.date}
        onClose={() => setSheet(null)}
        onSaved={handleSaved}
      />
    </main>
  );
}
