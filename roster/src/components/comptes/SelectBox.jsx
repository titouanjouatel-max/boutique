import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

export default function SelectBox({ checked, indeterminate = false, onChange, className }) {
  const on = checked || indeterminate;
  const Icon = indeterminate ? Minus : Check;

  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={indeterminate ? "mixed" : !!checked}
      aria-label="Sélectionner"
      title="Sélectionner"
      onClick={(event) => {
        event.stopPropagation();
        onChange(!checked);
      }}
      className={cn(
        "flex w-3.5 h-3.5 shrink-0 items-center justify-center rounded-[4px] border",
        on ? "bg-primary border-primary text-primary-foreground" : "border-muted-foreground/40",
        className
      )}
    >
      {on && <Icon className="h-2.5 w-2.5" />}
    </button>
  );
}
