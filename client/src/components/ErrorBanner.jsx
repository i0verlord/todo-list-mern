import { ApiError } from "../api/tasks.js";
import { Close } from "./icons.jsx";

function describe(error) {
  return error instanceof ApiError ? error.message : "Couldn't reach the server. Check your connection.";
}

export default function ErrorBanner({ error, onRetry, onDismiss }) {
  return (
    <div role="alert" className="mt-3 flex items-center gap-1 bg-pending-bg pl-3 text-xs/[18px] text-pending-stroke">
      <p className="flex-1 py-2">{describe(error)}</p>
      <button type="button" onClick={onRetry} className="h-10 px-2 font-medium underline underline-offset-2">
        Retry
      </button>
      <button type="button" aria-label="Dismiss" onClick={onDismiss} className="flex size-10 items-center justify-center">
        <Close className="size-5" />
      </button>
    </div>
  );
}
