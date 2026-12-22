import { Check, Search, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toggleValue, UNASSIGNED } from "@/lib/accountFilter";
import { displayName } from "@/lib/team";
import { cn } from "@/lib/utils";

export default function AccountQuickFilters({ members, value, onChange }) {
  const count = value.managers.length;
  const managers = [
    { id: UNASSIGNED, label: "Sans manager" },
    ...members.map((m) => ({ id: m.id, label: displayName(m) })),
  ];

  return (
    <>
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="outline">
            <UserRound />
            Manager{count > 0 && ` (${count})`}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="app-theme w-56 p-2">
          {managers.map(({ id, label }) => {
            const checked = value.managers.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={checked}
                onClick={() => onChange({ ...value, managers: toggleValue(value.managers, id) })}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent"
              >
                <Check className={cn("h-4 w-4 shrink-0", !checked && "invisible")} />
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            title="Rechercher"
            aria-label="Rechercher"
            className={cn(value.search.trim() && "text-primary border-primary")}
          >
            <Search />
          </Button>
        </PopoverTrigger>
        <PopoverContent align="end" className="app-theme w-72 p-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              placeholder="Rechercher une ligne ou catégorie"
              className="px-8"
              value={value.search}
              onChange={(event) => onChange({ ...value, search: event.target.value })}
            />
            {value.search && (
              <button
                type="button"
                aria-label="Effacer la recherche"
                onClick={() => onChange({ ...value, search: "" })}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </>
  );
}
