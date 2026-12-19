import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import Search from "./Search.jsx";
import { deleteTask, listTasks, updateTask } from "../api/tasks.js";

vi.mock("../api/tasks.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ApiError: actual.ApiError,
    listTasks: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
  };
});

function makeTask(id, title, dueAt, overrides = {}) {
  return {
    id,
    title,
    description: null,
    dueAt: dueAt.toISOString(),
    priority: null,
    status: "in_progress",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

let db;

function Location() {
  const location = useLocation();
  return <p data-testid="location">{location.pathname + location.search}</p>;
}

function renderSearch(entry = "/search") {
  return render(
    <MemoryRouter initialEntries={[entry]}>
      <Routes>
        <Route path="/search" element={<Search />} />
        <Route path="/" element={<p>Home page</p>} />
      </Routes>
      <Location />
    </MemoryRouter>,
  );
}

function box() {
  return screen.getByRole("searchbox", { name: "Search for a task" });
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  db = [
    makeTask("t1", "Finishing Wireframe", new Date(2027, 0, 14, 9, 30)),
    makeTask("t2", "Meeting with team", new Date(2027, 0, 15, 11, 0), { description: "finish slides" }),
  ];
  listTasks.mockImplementation(async ({ q }) =>
    db.filter((task) => `${task.title} ${task.description ?? ""}`.toLowerCase().includes(q.toLowerCase())),
  );
  updateTask.mockImplementation(async (id, patch) => {
    db = db.map((task) => (task.id === id ? { ...task, ...patch } : task));
    return db.find((task) => task.id === id);
  });
  deleteTask.mockImplementation(async (id) => {
    db = db.filter((task) => task.id !== id);
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

async function type(text) {
  await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).type(box(), text);
}

describe("Search", () => {
  it("focuses the box and shows nothing for an empty query", () => {
    renderSearch();
    expect(box()).toHaveFocus();
    expect(listTasks).not.toHaveBeenCalled();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
  });

  it("requests the trimmed query once after the debounce and shows weekday, date and time", async () => {
    renderSearch();
    await type("  fin ");
    expect(listTasks).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await screen.findByText("Finishing Wireframe");
    expect(listTasks).toHaveBeenCalledTimes(1);
    expect(listTasks).toHaveBeenCalledWith(expect.objectContaining({ q: "fin" }));
    expect(screen.getByText(/Thu 14 Jan/)).toBeInTheDocument();
    expect(screen.getByText("09:30")).toBeInTheDocument();
    expect(screen.getByTestId("location")).toHaveTextContent("/search?q=");
  });

  it("restores the query from the URL", async () => {
    renderSearch("/search?q=meeting");
    expect(box()).toHaveValue("meeting");
    await screen.findByText("Meeting with team");
  });

  it("shows a message when nothing matches", async () => {
    renderSearch("/search?q=zzz");
    expect(await screen.findByText('No tasks match "zzz"')).toBeInTheDocument();
  });

  it("clears results immediately when the box is emptied", async () => {
    renderSearch("/search?q=fin");
    await screen.findByText("Finishing Wireframe");
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).clear(box());
    expect(screen.queryByText("Finishing Wireframe")).not.toBeInTheDocument();
    expect(screen.queryByText(/No tasks match/)).not.toBeInTheDocument();
  });

  it("ignores a stale response that resolves after a newer query", async () => {
    let releaseSlow;
    listTasks.mockImplementation(({ q }) =>
      q === "f"
        ? new Promise((resolve) => {
            releaseSlow = () => resolve([db[0]]);
          })
        : Promise.resolve([db[1]]),
    );
    renderSearch();
    await type("f");
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await type("i");
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    await screen.findByText("Meeting with team");
    await act(async () => releaseSlow());
    expect(screen.getByText("Meeting with team")).toBeInTheDocument();
    expect(screen.queryByText("Finishing Wireframe")).not.toBeInTheDocument();
  });

  it("opens the sheet prefilled when a title is tapped", async () => {
    renderSearch("/search?q=fin");
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(await screen.findByRole("button", { name: "Finishing Wireframe" }));
    const dialog = await screen.findByRole("dialog", { name: "Edit Task" });
    expect(within(dialog).getByLabelText("Task title")).toHaveValue("Finishing Wireframe");
  });

  it("removes a row when its trash icon is used", async () => {
    renderSearch("/search?q=fin");
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(await screen.findByRole("button", { name: "Delete Finishing Wireframe" }));
    await waitFor(() => expect(screen.queryByText("Finishing Wireframe")).not.toBeInTheDocument());
    expect(deleteTask).toHaveBeenCalledWith("t1");
    expect(screen.getByText("Meeting with team")).toBeInTheDocument();
  });

  it("toggles a task's status", async () => {
    renderSearch("/search?q=fin");
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(await screen.findByRole("checkbox", { name: /Finishing Wireframe/ }));
    expect(updateTask).toHaveBeenCalledWith("t1", { status: "completed" });
  });

  it("goes home from the back arrow when there is no history", async () => {
    renderSearch();
    await userEvent.setup({ advanceTimers: vi.advanceTimersByTime }).click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByText("Home page")).toBeInTheDocument();
  });
});
