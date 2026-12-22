import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/** Section de cases à cocher ; `options` = `[{ value, label }]`. */
export default function HideOptionSection({ title, options, selected, onToggle }) {
  if (!options.length) return null;

  return (
    <div>
      <p className="px-2 py-1 text-xs text-muted-foreground">{title}</p>
      {options.map(({ value, label }) => {
        const checked = selected.includes(value);
        return (
          <button
            key={value}
            type="button"
            aria-pressed={checked}
            onClick={() => onToggle(value)}
            className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
          >
            <Check className={cn("h-4 w-4 shrink-0", !checked && "invisible")} />
            <span className="truncate">{label}</span>
          </button>
        );
      })}
    </div>
  );
}
