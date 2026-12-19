import { afterEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import TaskSheet from "./TaskSheet.jsx";
import { ApiError, createTask, updateTask } from "../api/tasks.js";

vi.mock("../api/tasks.js", async (importOriginal) => {
  const actual = await importOriginal();
  return { ApiError: actual.ApiError, createTask: vi.fn(), updateTask: vi.fn() };
});

const task = {
  id: "t1",
  title: "Write report",
  description: "Quarterly numbers",
  dueAt: new Date(2026, 11, 16, 9, 30).toISOString(),
  priority: "high",
  status: "in_progress",
};

function renderSheet(props = {}) {
  const handlers = { onClose: vi.fn(), onSaved: vi.fn() };
  render(<TaskSheet open mode="create" defaultDate={new Date(2026, 11, 16)} {...handlers} {...props} />);
  return handlers;
}

function setValue(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

afterEach(() => {
  vi.clearAllMocks();
});

describe("TaskSheet", () => {
  it("renders nothing while closed", () => {
    render(<TaskSheet open={false} onClose={vi.fn()} onSaved={vi.fn()} />);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("is a bottom sheet on small screens and a centred dialog from the md breakpoint", () => {
    renderSheet();

    const dialog = screen.getByRole("dialog", { name: "Add New Task" });
    expect(dialog).toHaveClass("w-full", "max-w-[480px]", "animate-sheet-up", "md:max-w-[520px]", "md:animate-dialog-in");
    expect(dialog.parentElement).toHaveClass("items-end", "md:items-center");
  });

  it("creates a task with a UTC dueAt from the local date and time and no priority", async () => {
    const user = userEvent.setup();
    const created = { ...task, id: "new" };
    createTask.mockResolvedValue(created);
    const { onSaved } = renderSheet();

    const dialog = screen.getByRole("dialog", { name: "Add New Task" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByLabelText("Set Date")).toHaveValue("2026-12-16");
    expect(screen.getByText("Wednesday 16, December")).toBeInTheDocument();
    expect(screen.getByLabelText("Priority")).toHaveValue("");

    await user.type(screen.getByLabelText("Task title"), "  Buy milk ");
    setValue("Set Time", "08:15");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(createTask).toHaveBeenCalledWith({
      title: "Buy milk",
      description: null,
      priority: null,
      dueAt: new Date(2026, 11, 16, 8, 15).toISOString(),
    });
    expect(onSaved).toHaveBeenCalledWith(created);
  });

  it("sends the chosen priority, date and description", async () => {
    const user = userEvent.setup();
    createTask.mockResolvedValue(task);
    renderSheet();

    await user.type(screen.getByLabelText("Task title"), "Gym");
    setValue("Set Time", "18:00");
    setValue("Set Date", "2026-12-24");
    await user.selectOptions(screen.getByLabelText("Priority"), "Medium");
    await user.type(screen.getByLabelText("Description"), "Leg day");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(createTask).toHaveBeenCalledWith({
      title: "Gym",
      description: "Leg day",
      priority: "medium",
      dueAt: new Date(2026, 11, 24, 18, 0).toISOString(),
    });
  });

  it("shows required-field errors and focuses the first invalid field", async () => {
    const user = userEvent.setup();
    renderSheet();

    setValue("Set Date", "");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(createTask).not.toHaveBeenCalled();
    const title = screen.getByLabelText("Task title");
    expect(title).toHaveFocus();
    expect(title).toHaveAttribute("aria-invalid", "true");
    expect(title).toHaveAccessibleDescription("Title is required");
    expect(screen.getByLabelText("Set Time")).toHaveAccessibleDescription("Time is required");
    expect(screen.getByLabelText("Set Date")).toHaveAccessibleDescription("Date is required");
    expect(screen.getByText("Title is required")).toHaveClass("text-danger");
  });

  it("maps server validation details onto fields and shows the rest above the CTA", async () => {
    const user = userEvent.setup();
    createTask.mockRejectedValue(
      new ApiError(400, "Validation failed", [
        { path: "title", message: "Title must be at most 120 characters" },
        { path: "dueAt", message: "Must be an ISO 8601 date and time" },
        { path: "status", message: "Status must be in_progress or completed" },
      ]),
    );
    const { onSaved } = renderSheet();

    await user.type(screen.getByLabelText("Task title"), "Buy milk");
    setValue("Set Time", "08:15");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Status must be in_progress or completed");
    expect(screen.getByLabelText("Task title")).toHaveAccessibleDescription("Title must be at most 120 characters");
    expect(screen.getByLabelText("Set Date")).toHaveAccessibleDescription("Must be an ISO 8601 date and time");
    expect(screen.getByRole("button", { name: "Create task" })).toBeEnabled();
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("shows other failures above the CTA", async () => {
    const user = userEvent.setup();
    createTask.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    createTask.mockRejectedValueOnce(new ApiError(500, "Internal server error"));
    renderSheet();

    await user.type(screen.getByLabelText("Task title"), "Buy milk");
    setValue("Set Time", "08:15");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't reach the server");

    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Internal server error");
  });

  it("disables the CTA while saving", async () => {
    const user = userEvent.setup();
    createTask.mockReturnValue(new Promise(() => {}));
    renderSheet();

    await user.type(screen.getByLabelText("Task title"), "Buy milk");
    setValue("Set Time", "08:15");
    await user.click(screen.getByRole("button", { name: "Create task" }));

    expect(screen.getByRole("button", { name: "Saving…" })).toBeDisabled();
  });

  it("prefills the edit form in local date and time", () => {
    renderSheet({ mode: "edit", task });

    expect(screen.getByRole("dialog", { name: "Edit Task" })).toBeInTheDocument();
    expect(screen.getByLabelText("Task title")).toHaveValue("Write report");
    expect(screen.getByLabelText("Set Time")).toHaveValue("09:30");
    expect(screen.getByLabelText("Set Date")).toHaveValue("2026-12-16");
    expect(screen.getByLabelText("Priority")).toHaveValue("high");
    expect(screen.getByLabelText("Description")).toHaveValue("Quarterly numbers");
    expect(screen.getByRole("checkbox", { name: "Mark as completed" })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "Save changes" })).toBeInTheDocument();
  });

  it("patches only the changed fields when editing", async () => {
    const user = userEvent.setup();
    const saved = { ...task, title: "Send report", status: "completed" };
    updateTask.mockResolvedValue(saved);
    const { onSaved } = renderSheet({ mode: "edit", task });

    await user.clear(screen.getByLabelText("Task title"));
    await user.type(screen.getByLabelText("Task title"), "Send report");
    await user.click(screen.getByText("Mark as completed"));
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(updateTask).toHaveBeenCalledWith("t1", { title: "Send report", status: "completed" });
    expect(onSaved).toHaveBeenCalledWith(saved);
  });

  it("closes without a request when nothing changed", async () => {
    const user = userEvent.setup();
    const { onClose, onSaved } = renderSheet({ mode: "edit", task });

    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(updateTask).not.toHaveBeenCalled();
    expect(onSaved).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape, the close icon and the scrim", async () => {
    const user = userEvent.setup();
    const { onClose } = renderSheet();

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Close" }));
    await user.click(screen.getByTestId("sheet-scrim"));

    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("traps focus inside the sheet", async () => {
    const user = userEvent.setup();
    renderSheet();
    const dialog = screen.getByRole("dialog");
    const close = within(dialog).getByRole("button", { name: "Close" });
    const submit = within(dialog).getByRole("button", { name: "Create task" });

    expect(dialog).toHaveFocus();

    await user.tab();
    expect(close).toHaveFocus();

    await user.tab({ shift: true });
    expect(submit).toHaveFocus();

    await user.tab();
    expect(close).toHaveFocus();
  });

  it("locks body scroll and returns focus to the opener on close", async () => {
    const user = userEvent.setup();
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOpen(true)}>
            Open sheet
          </button>
          <TaskSheet open={open} onClose={() => setOpen(false)} onSaved={vi.fn()} />
        </>
      );
    }
    render(<Harness />);
    const opener = screen.getByRole("button", { name: "Open sheet" });

    await user.click(opener);

    expect(screen.getByRole("dialog")).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });
});
