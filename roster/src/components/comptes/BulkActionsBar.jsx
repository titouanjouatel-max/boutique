import { useState } from "react";
import { Trash2, X } from "lucide-react";
import AccountColumnField from "@/components/comptes/AccountColumnField";
import ManagerSelect from "@/components/team/ManagerSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { accountStatusOptions, DEFAULT_ACCOUNT_COLUMNS } from "@/lib/accountColumns";
import { formatTag } from "@/lib/tags";

/** Options présentes (même libellé et même couleur) dans toutes les catégories. */
function commonStatusOptions(groups, accounts, column) {
  const [first = [], ...others] = groups.map((g) => accountStatusOptions(g, accounts, column));
  const key = (o) => formatTag(o.label, o.color);
  return first.filter((o) => others.every((options) => options.some((x) => key(x) === key(o))));
}

export default function BulkActionsBar({
  accounts,
  selectedIds,
  members,
  columns,
  onUpdate,
  onDelete,
  onClear,
  groups = [],
}) {
  const [column, setColumn] = useState("");
  const [value, setValue] = useState("");

  if (!selectedIds.length) return null;

  const selected = accounts.filter((a) => selectedIds.includes(a.id));
  const count = selectedIds.length;
  // L'échec d'une mise à jour est signalé par la page.
  const updateAll = (build) =>
    selected.forEach((account) => onUpdate(account, build(account)).catch(() => {}));

  const selectedGroups = groups.filter((g) => selected.some((a) => a.group_id === g.id));

  return (
    <div className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-xl border bg-popover px-3 py-2 shadow-lg">
      <span className="whitespace-nowrap text-xs">
        {count} {count > 1 ? "sélectionnés" : "sélectionné"}
      </span>
      <ManagerSelect
        members={members}
        value=""
        onChange={(manager_id) => updateAll(() => ({ manager_id }))}
      />
      {columns?.length > 0 && (
        <>
          <Select
            value={column}
            onValueChange={(next) => {
              setColumn(next);
              setValue("");
            }}
          >
            <SelectTrigger className="h-7 w-32 text-xs" aria-label="Colonne">
              <SelectValue placeholder="Colonne" />
            </SelectTrigger>
            <SelectContent className="app-theme">
              {columns.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {DEFAULT_ACCOUNT_COLUMNS.includes(column) ? (
            <div className="w-32">
              <AccountColumnField
                key={column}
                column={column}
                value={value}
                onCommit={setValue}
                statusOptions={commonStatusOptions(selectedGroups, accounts, column)}
              />
            </div>
          ) : (
            <Input
              placeholder="Valeur"
              className="h-7 w-28 text-xs md:text-xs"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          )}
          <Button
            size="sm"
            className="h-7"
            disabled={!column}
            onClick={() =>
              updateAll((account) => ({
                custom_fields: { ...account.custom_fields, [column]: value.trim() },
              }))
            }
          >
            Appliquer
          </Button>
        </>
      )}
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7 text-destructive"
        title="Supprimer"
        aria-label="Supprimer"
        onClick={onDelete}
      >
        <Trash2 />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="h-7 w-7"
        aria-label="Vider la sélection"
        onClick={onClear}
      >
        <X />
      </Button>
    </div>
  );
}
