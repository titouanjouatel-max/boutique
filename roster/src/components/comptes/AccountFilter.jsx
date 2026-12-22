import { Filter, X } from "lucide-react";
import HideOptionSection from "@/components/comptes/HideOptionSection";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { valueLabel } from "@/lib/accountColumns";
import { emptyFilter, isFilterActive, toggleValue } from "@/lib/accountFilter";
import { buildSuggestions } from "@/lib/columnSuggestions";
import { ACCOUNT_SORT_ENABLED } from "@/lib/features";

export default function AccountFilter({ accounts, columns, value, onChange }) {
  if (!ACCOUNT_SORT_ENABLED) return null;

  const valuesByColumn = buildSuggestions(columns, accounts);
  const count = Object.values(value.columns).reduce((sum, values) => sum + values.length, 0);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline">
          <Filter />
          Trier{count > 0 && ` (${count})`}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="app-theme w-64 max-h-96 space-y-2 overflow-y-auto p-2">
        {columns.map((column) => (
          <HideOptionSection
            key={column}
            title={column}
            options={valuesByColumn[column].map((raw) => ({
              value: raw,
              label: valueLabel(raw),
            }))}
            selected={value.columns[column] || []}
            onToggle={(raw) =>
              onChange({
                ...value,
                columns: { ...value.columns, [column]: toggleValue(value.columns[column], raw) },
              })
            }
          />
        ))}
        {isFilterActive(value) && (
          <Button
            variant="ghost"
            size="sm"
            className="w-full"
            onClick={() => onChange(emptyFilter)}
          >
            <X />
            Réinitialiser
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
