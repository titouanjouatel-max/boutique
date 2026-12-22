import { User, Users } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { displayName } from "@/lib/team";
import { cn } from "@/lib/utils";

const NONE = "__none__";

/** « Julien Martin » → « J. M. » */
function initials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => `${word[0].toUpperCase()}.`)
    .join(" ");
}

export default function ManagerSelect({
  members = [],
  value,
  onChange,
  disabled,
  compact = false,
}) {
  const manager = members.find((m) => m.id === value);
  const name = manager ? displayName(manager) : "";
  const title = manager ? `Manager : ${name}` : "Aucun manager";

  return (
    <Select
      value={value || NONE}
      onValueChange={(v) => onChange(v === NONE ? "" : v)}
      disabled={disabled}
    >
      <SelectTrigger
        title={title}
        aria-label={title}
        className={cn(
          "h-6 p-0 shrink-0 border-0 bg-transparent shadow-none rounded-md hover:bg-muted whitespace-nowrap [&>svg:last-child]:hidden",
          manager ? "px-1 gap-1 w-auto max-w-[110px]" : "w-6 justify-center"
        )}
      >
        {manager ? (
          <>
            <User className="w-3.5 h-3.5 shrink-0 text-primary" />
            <span className="truncate text-xs text-primary">{compact ? initials(name) : name}</span>
          </>
        ) : (
          <Users className="w-3.5 h-3.5 text-muted-foreground" />
        )}
      </SelectTrigger>
      <SelectContent className="app-theme">
        <SelectItem value={NONE}>Aucun manager</SelectItem>
        {members.map((m) => (
          <SelectItem key={m.id} value={m.id}>
            {displayName(m)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
