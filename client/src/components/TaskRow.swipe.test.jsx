import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import TaskRow from "./TaskRow.jsx";

function makeTask(id, title) {
  return {
    id,
    title,
    description: null,
    dueAt: new Date(2026, 11, 18, 7, 5).toISOString(),
    priority: null,
    status: "in_progress",
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
  };
}

function renderRows(handlers) {
  render(
    <ul>
      <TaskRow task={makeTask("a", "Buy milk")} {...handlers} />
      <TaskRow task={makeTask("b", "Call mom")} {...handlers} />
    </ul>,
  );
}

function newHandlers() {
  return { onToggle: vi.fn(), onEdit: vi.fn(), onDelete: vi.fn() };
}

function rowContent(title) {
  return screen.getByRole("button", { name: title }).closest("li").children[1];
}

function swipe(element, distance, { vertical = 0 } = {}) {
  const pointer = { pointerId: 1, isPrimary: true, pointerType: "touch" };
  fireEvent.pointerDown(element, { ...pointer, clientX: 200, clientY: 100 });
  fireEvent.pointerMove(element, {
    ...pointer,
    clientX: 200 - distance,
    clientY: 100 + vertical,
  });
  fireEvent.pointerUp(element, {
    ...pointer,
    clientX: 200 - distance,
    clientY: 100 + vertical,
  });
}

function revealedDelete(title) {
  const row = rowContent(title).parentElement;
  return row.querySelector("button");
}

describe("TaskRow swipe to delete", () => {
  it("keeps the Delete action hidden and unfocusable until revealed", () => {
    renderRows(newHandlers());

    const action = revealedDelete("Buy milk");
    expect(action).toHaveAttribute("aria-hidden", "true");
    expect(action).toHaveAttribute("tabindex", "-1");
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("opens when dragged past 40px and exposes a focusable Delete button", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 60);

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(-80px)",
    });
    const action = screen.getByRole("button", { name: "Delete" });
    expect(action).toHaveAttribute("tabindex", "0");
    expect(action).toHaveClass("bg-danger");
  });

  it("clamps the drag to the 80px reveal width", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 200);

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(-80px)",
    });
  });

  it("snaps back when dragged less than 40px", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 30);

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("ignores vertical gestures", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 20, { vertical: 60 });

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });
  });

  it("does not fire a click on the title after a drag", () => {
    const handlers = newHandlers();
    renderRows(handlers);

    swipe(rowContent("Buy milk"), 60);
    fireEvent.click(screen.getByRole("button", { name: "Buy milk" }));
    fireEvent.click(screen.getByRole("button", { name: "Buy milk" }));

    expect(handlers.onEdit).toHaveBeenCalledTimes(1);
  });

  it("deletes the task when the revealed Delete is pressed", () => {
    const handlers = newHandlers();
    renderRows(handlers);

    swipe(rowContent("Buy milk"), 60);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(handlers.onDelete).toHaveBeenCalledWith(expect.objectContaining({ id: "a" }));
  });

  it("closes the open row when another row opens", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 60);
    swipe(rowContent("Call mom"), 60);

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });
    expect(rowContent("Call mom")).toHaveStyle({
      transform: "translateX(-80px)",
    });
    expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(1);
  });

  it("closes on Escape and on a press outside the row", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 60);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });

    swipe(rowContent("Buy milk"), 60);
    fireEvent.pointerDown(document.body, { pointerId: 2, isPrimary: true });
    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });
  });

  it("closes again when dragged right from the open position", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 60);
    swipe(rowContent("Buy milk"), -60);

    expect(rowContent("Buy milk")).toHaveStyle({
      transform: "translateX(0px)",
    });
  });

  it("moves focus to the title when the row closes with Delete focused", () => {
    renderRows(newHandlers());

    swipe(rowContent("Buy milk"), 60);
    screen.getByRole("button", { name: "Delete" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });

    expect(screen.getByRole("button", { name: "Buy milk" })).toHaveFocus();
  });
});
