import { useId, useState } from "react";
import { ApiError, createTask, updateTask } from "../api/tasks.js";
import { formatLongDate, parseDateKey } from "../lib/dates.js";
import {
  DESCRIPTION_MAX,
  PRIORITY_OPTIONS,
  TITLE_MAX,
  emptyForm,
  formFromTask,
  mapServerErrors,
  toCreateBody,
  toPatch,
  validateForm,
} from "../lib/taskForm.js";
import BottomSheet from "./BottomSheet.jsx";
import Checkbox from "./Checkbox.jsx";
import { Calendar, ChevronDown, Clock, Close } from "./icons.jsx";

const FIELD_ORDER = ["title", "time", "priority", "date", "description"];
const control =
  "block h-10 w-full appearance-none rounded-none border border-line bg-white text-sm/5 text-ink aria-invalid:border-danger [&::-webkit-calendar-picker-indicator]:hidden";
const inlineIcon = "pointer-events-none absolute top-1/2 size-[18px] -translate-y-1/2 text-ink";

const COPY = {
  create: { title: "Add New Task", submit: "Create task" },
  edit: { title: "Edit Task", submit: "Save changes" },
};

function openPicker(event) {
  try {
    event.currentTarget.showPicker?.();
  } catch {
    return;
  }
}

function describeFailure(error) {
  if (error instanceof ApiError) return error.message;
  return "Couldn't reach the server. Check your connection.";
}

function Field({ id, label, error, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="block text-xs/[18px] font-medium text-label">
        {label}
      </label>
      <div className="relative mt-2">{children}</div>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs/[18px] text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

function TaskSheetForm({ mode, task, defaultDate, onClose, onSaved }) {
  const baseId = useId();
  const [form, setForm] = useState(() => (mode === "edit" ? formFromTask(task) : emptyForm(defaultDate)));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [dateFocused, setDateFocused] = useState(false);
  const copy = COPY[mode];
  const idFor = (name) => `${baseId}-${name}`;

  function fieldProps(name) {
    return {
      id: idFor(name),
      name,
      value: form[name],
      onChange: (event) => setForm((current) => ({ ...current, [name]: event.target.value })),
      "aria-invalid": errors[name] ? true : undefined,
      "aria-describedby": errors[name] ? `${idFor(name)}-error` : undefined,
    };
  }

  function showErrors(fieldErrors) {
    setErrors(fieldErrors);
    const first = FIELD_ORDER.find((name) => fieldErrors[name]);
    if (first) document.getElementById(idFor(first))?.focus();
  }

  async function save() {
    if (mode === "create") return createTask(toCreateBody(form));
    const patch = toPatch(form, task);
    if (Object.keys(patch).length === 0) return null;
    return updateTask(task.id, patch);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError(null);
    const fieldErrors = validateForm(form);
    if (Object.keys(fieldErrors).length > 0) {
      showErrors(fieldErrors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      const saved = await save();
      if (saved) onSaved(saved);
      else onClose();
    } catch (error) {
      setSaving(false);
      const { fields, other } = mapServerErrors(error instanceof ApiError ? error.details : []);
      showErrors(fields);
      if (other.length > 0 || Object.keys(fields).length === 0) {
        setFormError(other.length > 0 ? other.join(" ") : describeFailure(error));
      }
    }
  }

  const showHumanDate = form.date && !dateFocused;

  return (
    <BottomSheet labelledBy={idFor("heading")} onClose={onClose}>
      <form noValidate onSubmit={handleSubmit} className="px-6 pt-6 pb-8">
        <div className="flex h-[27px] items-center justify-between">
          <h2 id={idFor("heading")} className="text-lg/[27px] font-medium text-ink">
            {copy.title}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="-mr-2 flex size-10 items-center justify-center text-ink"
          >
            <Close className="size-6" />
          </button>
        </div>

        <Field id={idFor("title")} label="Task title" error={errors.title} className="mt-8">
          <input type="text" maxLength={TITLE_MAX} autoComplete="off" className={`${control} pr-2.5 pl-[9px]`} {...fieldProps("title")} />
        </Field>

        <div className="mt-6 grid grid-cols-2 gap-x-[30px]">
          <Field id={idFor("time")} label="Set Time" error={errors.time}>
            <Clock className={`${inlineIcon} left-2.5`} />
            <input type="time" onClick={openPicker} className={`${control} pr-2.5 pl-[38px]`} {...fieldProps("time")} />
          </Field>
          <Field id={idFor("priority")} label="Priority" error={errors.priority}>
            <select className={`${control} pr-9 pl-[9px]`} {...fieldProps("priority")}>
              {PRIORITY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className={`${inlineIcon} right-2.5`} />
          </Field>
        </div>

        <Field id={idFor("date")} label="Set Date" error={errors.date} className="mt-6">
          <input
            type="date"
            onClick={openPicker}
            onFocus={() => setDateFocused(true)}
            onBlur={() => setDateFocused(false)}
            className={`${control} pr-10 pl-[9px] ${showHumanDate ? "text-transparent" : ""}`}
            {...fieldProps("date")}
          />
          {showHumanDate && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-sm/5 text-ink">
              {formatLongDate(parseDateKey(form.date))}
            </span>
          )}
          <Calendar className={`${inlineIcon} right-2.5`} />
        </Field>

        <Field id={idFor("description")} label="Description" error={errors.description} className="mt-6">
          <textarea
            maxLength={DESCRIPTION_MAX}
            placeholder="Add Description"
            className="block h-[100px] w-full resize-none rounded-none border border-line bg-white py-2.5 pr-2.5 pl-[9px] text-sm/5 text-ink placeholder:text-muted aria-invalid:border-danger"
            {...fieldProps("description")}
          />
        </Field>

        {mode === "edit" && (
          <div className="mt-4 flex items-center">
            <Checkbox
              id={idFor("completed")}
              className="-ml-2.5"
              checked={form.completed}
              onChange={(event) => setForm((current) => ({ ...current, completed: event.target.checked }))}
              label="Mark as completed"
            />
            <label htmlFor={idFor("completed")} className="cursor-pointer text-sm/[21px] font-medium text-ink">
              Mark as completed
            </label>
          </div>
        )}

        {formError && (
          <p role="alert" className="mt-4 text-xs/[18px] text-danger">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={saving}
          className={`${mode === "edit" ? "mt-4" : "mt-[26px]"} h-12 w-full bg-primary text-base/5 font-medium text-white disabled:opacity-70`}
        >
          {saving ? "Saving…" : copy.submit}
        </button>
      </form>
    </BottomSheet>
  );
}

export default function TaskSheet({ open, mode = "create", task, defaultDate = new Date(), onClose, onSaved }) {
  if (!open) return null;
  return <TaskSheetForm mode={mode} task={task} defaultDate={defaultDate} onClose={onClose} onSaved={onSaved} />;
}
