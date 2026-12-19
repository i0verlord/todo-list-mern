import TaskRow from "./TaskRow.jsx";

const note = "py-4 text-xs/[18px] text-muted";

export default function TaskList({ tasks, loading, showDay, showDate, emptyText, onToggle, onEdit, onDelete }) {
  if (loading) {
    return (
      <p role="status" className={note}>
        Loading…
      </p>
    );
  }

  if (tasks.length === 0) {
    return <p className={note}>{emptyText}</p>;
  }

  return (
    <ul>
      {tasks.map((task) => (
        <TaskRow
          key={task.id}
          task={task}
          showDay={showDay}
          showDate={showDate}
          onToggle={onToggle}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
