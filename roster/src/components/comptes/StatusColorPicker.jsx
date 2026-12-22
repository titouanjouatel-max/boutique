import { useState } from "react";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { TAG_COLOR_KEYS, TAG_DOTS } from "@/lib/tags";
import { cn } from "@/lib/utils";

export default function StatusColorPicker({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const current = TAG_DOTS[value] ? value : "slate";

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="h-8 w-8 shrink-0"
          aria-label="Modifier la couleur"
          title="Modifier la couleur"
        >
          <span className={cn("h-3 w-3 rounded-full", TAG_DOTS[current])} />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="center" className="app-theme w-auto p-2">
        <div role="group" aria-label="Couleurs disponibles" className="grid grid-cols-4 gap-1">
          {TAG_COLOR_KEYS.map((key) => (
            <button
              key={key}
              type="button"
              aria-label={key}
              title={key}
              aria-pressed={key === current}
              onClick={() => {
                onChange(key);
                setOpen(false);
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md hover:bg-accent"
            >
              <span
                className={cn(
                  "flex h-4 w-4 items-center justify-center rounded-full text-white",
                  TAG_DOTS[key]
                )}
              >
                {key === current && <Check className="h-3 w-3" />}
              </span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
