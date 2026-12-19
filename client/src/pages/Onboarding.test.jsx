import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import App from "../App.jsx";

vi.mock("../api/tasks.js", () => ({
  listTasks: vi.fn(async () => []),
  getWeeks: vi.fn(async () => []),
}));

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

describe("onboarding flow", () => {
  it("redirects first-time visitors from / to the welcome screen", () => {
    renderAt("/");

    expect(screen.getByRole("heading", { name: "Manage What To Do" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Get Started" })).toBeInTheDocument();
  });

  it("shows home directly once onboarded", () => {
    window.localStorage.setItem("todo.onboarded", "1");

    renderAt("/");

    expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
  });

  it("sets the flag and navigates home on Get Started", async () => {
    renderAt("/welcome");

    await userEvent.click(screen.getByRole("button", { name: "Get Started" }));

    expect(window.localStorage.getItem("todo.onboarded")).toBe("1");
    expect(screen.getByRole("heading", { name: "Home" })).toBeInTheDocument();
  });

  it("sends unknown routes to the welcome screen when not onboarded", () => {
    renderAt("/nope");

    expect(screen.getByRole("heading", { name: "Manage What To Do" })).toBeInTheDocument();
  });

  it("still renders onboarding when localStorage throws", async () => {
    const original = Storage.prototype.getItem;
    Storage.prototype.getItem = () => {
      throw new Error("blocked");
    };
    try {
      renderAt("/");
      expect(screen.getByRole("heading", { name: "Manage What To Do" })).toBeInTheDocument();
    } finally {
      Storage.prototype.getItem = original;
    }
  });
});
