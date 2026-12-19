import { useCallback, useEffect, useState } from "react";
import { getWeeks } from "../api/tasks.js";
import { browserTimeZone, toDateKey, weekRangeIso } from "../lib/dates.js";
import { useTaskList } from "./useTaskList.js";

const EMPTY_SUMMARY = { open: 0, completed: 0, total: 0 };

function useWeeks(version) {
  const [state, setState] = useState({ weeks: [], error: null, loaded: false });

  useEffect(() => {
    let active = true;
    getWeeks(browserTimeZone()).then(
      (weeks) => {
        if (active) setState({ weeks, error: null, loaded: true });
      },
      (error) => {
        if (active) setState((current) => ({ ...current, error, loaded: true }));
      },
    );
    return () => {
      active = false;
    };
  }, [version]);

  return state;
}

export function useWeekData(weekStart, onError) {
  const [version, setVersion] = useState(0);
  const refresh = useCallback(() => setVersion((value) => value + 1), []);
  const { from, to } = weekRangeIso(weekStart);
  const list = useTaskList({ from, to, version, onChanged: refresh, onError });
  const weeksState = useWeeks(version);
  const weekKey = toDateKey(weekStart);
  const summary = weeksState.weeks.find((week) => week.weekStart === weekKey) ?? EMPTY_SUMMARY;

  return {
    tasks: list.tasks,
    loading: list.loading,
    weeks: weeksState.weeks,
    weeksLoading: !weeksState.loaded,
    summary,
    error: list.error ?? weeksState.error,
    version,
    refresh,
    toggle: list.toggle,
    remove: list.remove,
  };
}
