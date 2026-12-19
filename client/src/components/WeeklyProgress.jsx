import { useId } from "react";
import ProgressBar from "./ProgressBar.jsx";

export default function WeeklyProgress({ completed, total }) {
  const titleId = useId();

  return (
    <section aria-labelledby={titleId} className="mt-[30px]">
      <h2 id={titleId} className="text-lg/[27px] font-semibold text-ink">
        Weekly Progress
      </h2>
      <ProgressBar completed={completed} total={total} labelledBy={titleId} className="mt-[14px] h-6" />
    </section>
  );
}
