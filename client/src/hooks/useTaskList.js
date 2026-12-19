import { useEffect, useState } from "react";
import { deleteTask, listTasks, updateTask } from "../api/tasks.js";

function byDueThenCreated(a, b) {
  return a.dueAt.localeCompare(b.dueAt) || a.createdAt.localeCompare(b.createdAt);
}

function nextStatus(task) {
  return task.status === "completed" ? "in_progress" : "completed";
}

export function useTaskList({ from, to, q, enabled = true, version, onChanged, onError }) {
  const rangeKey = `${from}|${to}|${q}`;
  const [state, setState] = useState({ rangeKey: null, tasks: [], error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!enabled) return undefined;
    let active = true;
    listTasks({ from, to, q }).then(
      (tasks) => {
        if (active) setState({ rangeKey, tasks, error: null });
      },
      (error) => {
        if (active) {
          setState((current) => ({
            rangeKey,
            tasks: current.rangeKey === rangeKey ? current.tasks : [],
            error,
          }));
        }
      },
    );
    return () => {
      active = false;
    };
  }, [from, to, q, enabled, rangeKey, version, attempt]);

  function setTasks(update) {
    setState((current) => ({ ...current, tasks: update(current.tasks) }));
  }

  function setStatus(id, status) {
    setTasks((tasks) => tasks.map((task) => (task.id === id ? { ...task, status } : task)));
  }

  async function toggle(task) {
    const status = nextStatus(task);
    setStatus(task.id, status);
    try {
      await updateTask(task.id, { status });
      onChanged();
    } catch (error) {
      setStatus(task.id, task.status);
      onError(error);
    }
  }

  async function remove(task) {
    setTasks((tasks) => tasks.filter((item) => item.id !== task.id));
    try {
      await deleteTask(task.id);
      onChanged();
    } catch (error) {
      setTasks((tasks) => [...tasks, task].sort(byDueThenCreated));
      onError(error);
    }
  }

  return {
    tasks: state.tasks,
    loading: enabled && state.rangeKey !== rangeKey,
    error: state.error,
    reload: () => setAttempt((value) => value + 1),
    toggle,
    remove,
  };
}
