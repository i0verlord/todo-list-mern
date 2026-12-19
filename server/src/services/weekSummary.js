import { Task } from "../models/Task.js";
import { HttpError } from "../lib/httpError.js";

const DEFAULT_TIMEZONE = "UTC";

export function resolveTimezone(value) {
  const tz = typeof value === "string" && value.trim() ? value.trim() : DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat(undefined, { timeZone: tz });
  } catch {
    throw new HttpError(400, "Invalid timezone", [{ path: "tz", message: "Invalid timezone" }]);
  }
  return tz;
}

function countStatus(status) {
  return { $sum: { $cond: [{ $eq: ["$status", status] }, 1, 0] } };
}

export async function summarizeWeeks(timezone) {
  const formatDay = (date) => ({ $dateToString: { date, format: "%Y-%m-%d", timezone } });
  return Task.aggregate([
    {
      $group: {
        _id: {
          $dateTrunc: { date: "$dueAt", unit: "week", startOfWeek: "monday", timezone },
        },
        open: countStatus("in_progress"),
        completed: countStatus("completed"),
        total: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        weekStart: formatDay("$_id"),
        weekEnd: formatDay({ $dateAdd: { startDate: "$_id", unit: "day", amount: 6, timezone } }),
        open: 1,
        completed: 1,
        total: 1,
      },
    },
  ]);
}
