import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskRow from "./TaskRow.jsx";

const task = {
  id: "a1",
  title: "Buy milk",
  description: null,
  dueAt: new Date(2026, 11, 18, 7, 5).toISOString(),
  priority: "medium",
  status: "completed",
  createdAt: "2026-12-01T00:00:00.000Z",
  updatedAt: "2026-12-01T00:00:00.000Z",
};

function renderRow(props = {}) {
  const handlers = { onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
  render(
    <ul>
      <TaskRow task={task} {...handlers} {...props} />
    </ul>,
  );
  return handlers;
}

describe("TaskRow", () => {
  it("shows time and priority, striking through completed titles", () => {
    renderRow();

    expect(screen.getByRole("button", { name: "Buy milk" })).toHaveClass("line-through");
    expect(screen.getByRole("checkbox", { name: "Mark Buy milk as completed" })).toBeChecked();
    expect(screen.getByText("07:05")).toBeInTheDocument();
    expect(screen.getByText("Medium")).toHaveClass("text-primary");
    expect(screen.queryByText("Fri 18 ·")).not.toBeInTheDocument();
  });

  it("shows the weekday when asked and omits a missing priority", () => {
    renderRow({ showDay: true, task: { ...task, priority: null, status: "in_progress" } });

    expect(screen.getByText("Fri 18 ·")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Buy milk" })).not.toHaveClass("line-through");
    expect(screen.queryByText(/Medium|High|Low/)).not.toBeInTheDocument();
  });

  it("calls its handlers with the task", async () => {
    const user = userEvent.setup();
    const handlers = renderRow();

    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Buy milk" }));
    await user.click(screen.getByRole("button", { name: "Edit Buy milk" }));
    await user.click(screen.getByRole("button", { name: "Delete Buy milk" }));

    expect(handlers.onToggle).toHaveBeenCalledWith(task);
    expect(handlers.onEdit).toHaveBeenCalledTimes(2);
    expect(handlers.onEdit).toHaveBeenCalledWith(task);
    expect(handlers.onDelete).toHaveBeenCalledWith(task);
  });
});
