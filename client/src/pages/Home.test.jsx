import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import Home from "./Home.jsx";
import { ApiError, deleteTask, getWeeks, listTasks, updateTask } from "../api/tasks.js";
import { startOfWeek, toDateKey, weekRangeIso } from "../lib/dates.js";

vi.mock("../api/tasks.js", async (importOriginal) => {
  const actual = await importOriginal();
  return {
    ApiError: actual.ApiError,
    listTasks: vi.fn(),
    getWeeks: vi.fn(),
    updateTask: vi.fn(),
    deleteTask: vi.fn(),
    createTask: vi.fn(),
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

function summarize(tasks) {
  const weeks = new Map();
  for (const task of tasks) {
    const key = toDateKey(startOfWeek(new Date(task.dueAt)));
    const week = weeks.get(key) ?? { weekStart: key, open: 0, completed: 0, total: 0 };
    week.total += 1;
    if (task.status === "completed") week.completed += 1;
    else week.open += 1;
    weeks.set(key, week);
  }
  return [...weeks.values()].sort((a, b) => a.weekStart.localeCompare(b.weekStart));
}

function renderHome(props = {}) {
  return render(
    <MemoryRouter>
      <Home {...props} />
    </MemoryRouter>,
  );
}

function summaryCard(label) {
  return screen.getByText(label).parentElement;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 16, 10, 0));
  db = [
    makeTask("t4", "Last week task", new Date(2026, 11, 9, 10, 0)),
    makeTask("t1", "Write report", new Date(2026, 11, 16, 9, 30), { priority: "high" }),
    makeTask("t2", "Gym", new Date(2026, 11, 16, 18, 0), { status: "completed" }),
    makeTask("t3", "Call mom", new Date(2026, 11, 18, 12, 0), { priority: "low" }),
  ];
  listTasks.mockImplementation(async ({ from, to }) =>
    db.filter((task) => task.dueAt >= from && task.dueAt < to).map((task) => ({ ...task })),
  );
  getWeeks.mockImplementation(async () => summarize(db));
  updateTask.mockImplementation(async (id, patch) => {
    db = db.map((task) => (task.id === id ? { ...task, ...patch } : task));
    return db.find((task) => task.id === id);
  });
  deleteTask.mockImplementation(async (id) => {
    db = db.filter((task) => task.id !== id);
    return null;
  });
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("Home", () => {
  it("shows the focused week's counts zero-padded", async () => {
    renderHome();

    expect(await within(summaryCard("Task Complete")).findByText("01")).toBeInTheDocument();
    expect(within(summaryCard("Task Pending")).getByText("02")).toBeInTheDocument();
    expect(getWeeks).toHaveBeenCalledWith(expect.any(String));
  });

  it("sizes the weekly progress fill by completed over total", async () => {
    renderHome();

    const bar = screen.getByRole("progressbar", { name: "Weekly Progress" });
    await waitFor(() => expect(bar).toHaveAttribute("aria-valuenow", "33"));
    expect(bar.firstChild).toHaveStyle({ width: "33%" });
  });

  it("lists today's tasks and filters by the selected day", async () => {
    const user = userEvent.setup();
    renderHome();

    expect(await screen.findByRole("button", { name: "Write report" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tasks Today" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Gym" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Call mom" })).not.toBeInTheDocument();
    expect(screen.getByText("High")).toHaveClass("text-danger");

    await user.click(screen.getByRole("button", { name: "Friday, December 18" }));

    expect(screen.getByRole("heading", { name: "Tasks on Fri 18" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Call mom" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Write report" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Thursday, December 17" }));

    expect(screen.getByText("No tasks for this day")).toBeInTheDocument();
  });

  it("toggles between the selected day and the whole week with View All", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByRole("button", { name: "Write report" });

    await user.click(screen.getByRole("button", { name: "View All" }));

    expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Call mom" })).toBeInTheDocument();
    expect(screen.getByText("Fri 18 ·")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show Day" }));

    expect(screen.getByRole("heading", { name: "Tasks Today" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Call mom" })).not.toBeInTheDocument();
  });

  it("requests the previous and next week's range from the chevrons", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByRole("button", { name: "Write report" });

    expect(listTasks).toHaveBeenCalledWith(weekRangeIso(new Date(2026, 11, 14)));

    await user.click(screen.getByRole("button", { name: "Previous week" }));

    expect(listTasks).toHaveBeenLastCalledWith(weekRangeIso(new Date(2026, 11, 7)));
    expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
    expect(await within(summaryCard("Task Pending")).findByText("01")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next week" }));
    await user.click(screen.getByRole("button", { name: "Next week" }));

    expect(listTasks).toHaveBeenLastCalledWith(weekRangeIso(new Date(2026, 11, 21)));
    expect(screen.getByText("December 2026")).toBeInTheDocument();
  });

  it("lists the whole week when navigating to a week without today, then narrows to a picked day", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByRole("button", { name: "Write report" });

    await user.click(screen.getByRole("button", { name: "Previous week" }));

    expect(await screen.findByRole("button", { name: "Last week task" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show Day" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Wednesday, December 9" }));

    expect(screen.getByRole("heading", { name: "Tasks on Wed 9" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Last week task" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Monday, December 7" }));

    expect(screen.getByText("No tasks for this day")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next week" }));

    expect(await screen.findByRole("heading", { name: "Tasks Today" })).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: "Write report" })).toBeInTheDocument();
  });

  it("toggles a task's status and refreshes the counts", async () => {
    const user = userEvent.setup();
    renderHome();
    const checkbox = await screen.findByRole("checkbox", { name: "Mark Write report as completed" });
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);

    expect(updateTask).toHaveBeenCalledWith("t1", { status: "completed" });
    expect(checkbox).toBeChecked();
    expect(await within(summaryCard("Task Complete")).findByText("02")).toBeInTheDocument();
    expect(within(summaryCard("Task Pending")).getByText("01")).toBeInTheDocument();
  });

  it("rolls the checkbox back and shows an error when the update fails", async () => {
    const user = userEvent.setup();
    updateTask.mockRejectedValueOnce(new ApiError(500, "Server exploded"));
    renderHome();
    const checkbox = await screen.findByRole("checkbox", { name: "Mark Write report as completed" });

    await user.click(checkbox);

    expect(await screen.findByRole("alert")).toHaveTextContent("Server exploded");
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByRole("button", { name: "Dismiss" }));

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("deletes a task from the trash icon and refreshes the counts", async () => {
    const user = userEvent.setup();
    renderHome();
    await screen.findByRole("button", { name: "Gym" });

    await user.click(screen.getByRole("button", { name: "Delete Gym" }));

    expect(deleteTask).toHaveBeenCalledWith("t2");
    expect(screen.queryByRole("button", { name: "Gym" })).not.toBeInTheDocument();
    expect(await within(summaryCard("Task Complete")).findByText("00")).toBeInTheDocument();
  });

  it("expands an All Weeks card to list that week's tasks and focuses that week", async () => {
    const user = userEvent.setup();
    renderHome();
    const card = await screen.findByRole("button", { name: /^Dec 7 – Dec 13/ });
    expect(card).toHaveTextContent("Open 01");
    expect(card).toHaveAttribute("aria-expanded", "false");

    await user.click(card);

    expect(card).toHaveAttribute("aria-expanded", "true");
    const panel = document.getElementById(card.getAttribute("aria-controls"));
    expect(await within(panel).findByRole("button", { name: "Last week task" })).toBeInTheDocument();
    expect(within(panel).getByText("Wed 9 ·")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "This Week" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Last week task" })).toHaveLength(2);

    await user.click(card);

    expect(card).toHaveAttribute("aria-expanded", "false");
    expect(panel).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Last week task" })).toHaveLength(1);
  });

  it("shows a retryable error banner when loading fails", async () => {
    const user = userEvent.setup();
    listTasks.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    renderHome();

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't reach the server");

    await user.click(screen.getByRole("button", { name: "Retry" }));

    expect(await screen.findByRole("button", { name: "Write report" })).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("links the search box to the search screen and calls onAdd from the FAB", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn();
    renderHome({ onAdd });

    expect(screen.getByRole("link", { name: "Search for a task" })).toHaveAttribute("href", "/search");

    await user.click(screen.getByRole("button", { name: "Add task" }));

    expect(onAdd).toHaveBeenCalledWith(new Date(2026, 11, 16));
  });
});
