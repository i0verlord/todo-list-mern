const BASE_URL = `${import.meta.env.VITE_API_URL ?? ""}/api`;

export class ApiError extends Error {
  constructor(status, message, details) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.details = details;
  }
}

async function request(path, { method = "GET", body, query } = {}) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  }
  const search = params.toString();
  const url = `${BASE_URL}${path}${search ? `?${search}` : ""}`;

  const response = await fetch(url, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (response.status === 204) return null;

  const payload = await response.json().catch(() => null);

  if (!response.ok) {
    const error = payload?.error;
    throw new ApiError(
      response.status,
      error?.message ?? `Request failed with status ${response.status}`,
      error?.details,
    );
  }

  return payload;
}

export async function listTasks({ q, from, to } = {}) {
  const data = await request("/tasks", { query: { q, from, to } });
  return data.tasks;
}

export async function getWeeks(tz) {
  const data = await request("/tasks/weeks", { query: { tz } });
  return data.weeks;
}

export async function createTask(body) {
  const data = await request("/tasks", { method: "POST", body });
  return data.task;
}

export async function updateTask(id, patch) {
  const data = await request(`/tasks/${encodeURIComponent(id)}`, { method: "PATCH", body: patch });
  return data.task;
}

export async function deleteTask(id) {
  return request(`/tasks/${encodeURIComponent(id)}`, { method: "DELETE" });
}
