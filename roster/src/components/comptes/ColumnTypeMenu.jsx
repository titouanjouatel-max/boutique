import { useState } from "react";
import { Link, ListChecks, Settings, Type } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

const TYPES = [
  { id: "link", label: "Lien", icon: Link },
  { id: "text", label: "Texte", icon: Type },
  { id: "status", label: "Statut", icon: ListChecks },
];

export default function ColumnTypeMenu({ value = "text", onChange }) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          draggable={false}
          title="Régler le type de colonne"
          aria-label="Régler le type de colonne"
          className={cn(
            "shrink-0 text-muted-foreground hover:text-foreground focus-visible:opacity-100 group-hover/col:opacity-100 group-hover/category-head:opacity-100",
            !open && "opacity-0"
          )}
        >
          <Settings className="w-3 h-3" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="app-theme w-40 p-1">
        {TYPES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              onChange(id);
              setOpen(false);
            }}
            className={cn(
              "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent",
              value === id && "bg-accent"
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}
