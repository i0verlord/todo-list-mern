import { Check } from "./icons.jsx";

export default function Checkbox({ id, checked, onChange, label, className = "" }) {
  return (
    <label className={`relative flex size-10 shrink-0 cursor-pointer items-center justify-center ${className}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="peer absolute inset-0 m-0 cursor-pointer appearance-none opacity-0"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none relative size-5 border border-primary text-primary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary"
      >
        {checked && <Check className="absolute -inset-px size-5" />}
      </span>
    </label>
  );
}
