export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface SegmentedControlProps<T extends string> {
  options: readonly (T | SegmentedOption<T>)[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}

function normalize<T extends string>(
  option: T | SegmentedOption<T>
): SegmentedOption<T> {
  return typeof option === "string"
    ? { value: option, label: option }
    : option;
}

export default function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  disabled = false,
  className = "",
}: SegmentedControlProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={`inline-flex w-full overflow-hidden rounded-lg border border-slate-300 bg-white ${className}`}
    >
      {options.map((raw, index) => {
        const opt = normalize(raw);
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={`flex-1 px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              index > 0 ? "border-l border-slate-300" : ""
            } ${
              selected
                ? "bg-[#1e3a8a] text-white"
                : "bg-white text-[#111827] hover:bg-slate-50"
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}