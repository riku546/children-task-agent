"use client";

type Option<T> = { value: T; label: string };

type Props<T> = {
  legend: string;
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  hideLegend?: boolean;
};

export function ChoiceGroup<T extends string | number | boolean>({
  legend,
  options,
  value,
  onChange,
  hideLegend = false
}: Props<T>) {
  return (
    <fieldset className="min-w-0">
      <legend className={hideLegend ? "sr-only" : "mb-2 text-sm font-semibold text-zinc-800"}>
        {legend}
      </legend>
      <div className="flex gap-2">
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <button
              key={String(option.value)}
              type="button"
              aria-pressed={selected}
              onClick={() => onChange(option.value)}
              className={`focus-ring min-h-11 min-w-0 flex-1 whitespace-nowrap rounded-md border px-1 text-sm transition ${
                selected
                  ? "border-emerald-700 bg-emerald-700 font-bold text-white"
                  : "border-zinc-300 bg-white font-medium text-zinc-700 hover:bg-zinc-50"
              }`}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
