import { Palette } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { GROUP_COLOR_KEYS, groupColor } from "@/lib/groupColors";
import { cn } from "@/lib/utils";

export default function GroupColorButton({ color, onChange }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="h-6 w-6" title="Couleur de la catégorie">
          <Palette />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="app-theme w-auto p-2 flex gap-2">
        {GROUP_COLOR_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            title={key}
            aria-label={key}
            aria-pressed={(color || "none") === key}
            onClick={() => onChange(key)}
            className={cn(
              "w-4 h-4 rounded-full",
              groupColor(key).dot,
              (color || "none") === key && "ring-2 ring-offset-1 ring-foreground"
            )}
          />
        ))}
      </PopoverContent>
    </Popover>
  );
}
