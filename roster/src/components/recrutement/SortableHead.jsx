import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import { TableHead } from "@/components/ui/table";
import { cn } from "@/lib/utils";

const ARIA = { asc: "ascending", desc: "descending" };

export default function SortableHead({ field, sort, onSort, className, children }) {
  const active = sort.field === field;
  const Icon = !active ? ChevronsUpDown : sort.dir === "asc" ? ArrowUp : ArrowDown;

  return (
    <TableHead className={className} aria-sort={active ? ARIA[sort.dir] : "none"}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 hover:text-foreground"
      >
        {children}
        <Icon className={cn("w-3 h-3", !active && "opacity-40")} />
      </button>
    </TableHead>
  );
}
