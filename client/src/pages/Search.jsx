import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ErrorBanner from "../components/ErrorBanner.jsx";
import TaskList from "../components/TaskList.jsx";
import TaskSheet from "../components/TaskSheet.jsx";
import { ArrowLeft, Search as SearchIcon } from "../components/icons.jsx";
import { useDebouncedValue } from "../hooks/useDebouncedValue.js";
import { useTaskList } from "../hooks/useTaskList.js";

const DEBOUNCE_MS = 300;
const MAX_QUERY_LENGTH = 100;

export default function Search() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [version, setVersion] = useState(0);
  const [actionError, setActionError] = useState(null);
  const [dismissedError, setDismissedError] = useState(null);
  const [task, setTask] = useState(null);

  const [text, setText] = useState(() => params.get("q") ?? "");
  const debounced = useDebouncedValue(text.trim(), DEBOUNCE_MS);
  const query = text.trim() === "" ? "" : debounced;

  const list = useTaskList({
    q: query,
    enabled: query !== "",
    version,
    onChanged: () => setVersion((value) => value + 1),
    onError: setActionError,
  });

  const loadError = list.error && list.error !== dismissedError ? list.error : null;
  const bannerError = actionError ?? loadError;

  function handleChange(event) {
    const { value } = event.target;
    setText(value);
    setParams(value ? { q: value } : {}, { replace: true });
  }

  function goBack() {
    if (window.history.state?.idx > 0) navigate(-1);
    else navigate("/");
  }

  function retry() {
    setActionError(null);
    list.reload();
  }

  function dismissError() {
    setActionError(null);
    setDismissedError(list.error);
  }

  function handleSaved() {
    setTask(null);
    setVersion((value) => value + 1);
  }

  return (
    <main className="px-6 pt-[19px] pb-10 md:mx-auto md:max-w-[688px] md:px-10 md:pt-10">
      <h1 className="sr-only">Search</h1>
      <button
        type="button"
        aria-label="Back"
        onClick={goBack}
        className="-ml-2 flex size-10 items-center justify-center text-ink"
      >
        <ArrowLeft className="size-6" />
      </button>
      <div className="mt-[23px] flex h-[47px] items-center rounded border border-field bg-white pr-4 pl-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-primary">
        <input
          type="text"
          role="searchbox"
          autoFocus
          aria-label="Search for a task"
          placeholder="Search for a task"
          maxLength={MAX_QUERY_LENGTH}
          value={text}
          onChange={handleChange}
          className="h-full min-w-0 flex-1 bg-transparent text-xs/[18px] font-light text-ink outline-none placeholder:text-black/60"
        />
        <SearchIcon className="size-6 text-ink" />
      </div>
      {bannerError && <ErrorBanner error={bannerError} onRetry={retry} onDismiss={dismissError} />}
      {query !== "" && (
        <section aria-label="Results" className="mt-6">
          <TaskList
            tasks={list.tasks}
            loading={list.loading}
            showDate
            emptyText={`No tasks match "${query}"`}
            onToggle={list.toggle}
            onEdit={(item) => setTask(item)}
            onDelete={list.remove}
          />
        </section>
      )}
      <TaskSheet open={task !== null} mode="edit" task={task ?? undefined} onClose={() => setTask(null)} onSaved={handleSaved} />
    </main>
  );
}
