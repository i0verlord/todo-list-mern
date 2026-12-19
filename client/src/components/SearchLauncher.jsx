import { Link } from "react-router-dom";
import { Search } from "./icons.jsx";

export default function SearchLauncher() {
  return (
    <Link
      to="/search"
      className="flex h-[47px] items-center justify-between rounded border border-field bg-white pr-4 pl-5"
    >
      <span className="text-xs/[18px] font-light text-black/60">Search for a task</span>
      <Search className="size-6 text-ink" />
    </Link>
  );
}
