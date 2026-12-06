import { Minus, Plus } from "lucide-react";

type QuantityStepperProps = {
  value: number;
  max: number;
  onChange: (value: number) => void;
  size?: "sm" | "md";
  label: string;
};

export function QuantityStepper({ value, max, onChange, size = "md", label }: QuantityStepperProps) {
  const button = size === "sm" ? "size-8" : "size-11";
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex items-center rounded-full border border-line bg-surface"
    >
      <button
        type="button"
        onClick={() => onChange(value - 1)}
        disabled={value <= 1}
        aria-label="Quitar una unidad"
        className={`grid place-items-center rounded-full text-fg transition-colors hover:text-accent disabled:opacity-35 ${button}`}
      >
        <Minus className="size-4" />
      </button>
      <span className={`text-center font-bold tabular-nums ${size === "sm" ? "w-7 text-sm" : "w-10"}`}>
        {value}
      </span>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Agregar una unidad"
        className={`grid place-items-center rounded-full text-fg transition-colors hover:text-accent disabled:opacity-35 ${button}`}
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
