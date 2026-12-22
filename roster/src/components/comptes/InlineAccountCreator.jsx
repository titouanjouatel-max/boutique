import { useState } from "react";
import { Check, Plus, X } from "lucide-react";
import AccountColumnCell from "@/components/comptes/AccountColumnCell";
import AccountColumnField from "@/components/comptes/AccountColumnField";
import TagColumnsViewport from "@/components/comptes/TagColumnsViewport";
import ManagerSelect from "@/components/team/ManagerSelect";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cleanHandle } from "@/lib/handle";
import { cn } from "@/lib/utils";

export default function InlineAccountCreator({
  onCreate,
  members = [],
  compact = false,
  scrollKey,
  columns = [],
  columnTypes = {},
  columnWidths = {},
  suggestions = {},
  accountNameVisible = true,
  statusOptionsByColumn = {},
  onSaveStatusOptions,
  onColumnDrop,
  selection = false,
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [customFields, setCustomFields] = useState({});
  const [managerId, setManagerId] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const close = () => {
    setName("");
    setCustomFields({});
    setManagerId("");
    setError("");
    setOpen(false);
  };

  const handle = accountNameVisible ? cleanHandle(name) : "Compte";

  const create = async () => {
    if (!handle || saving) return;
    setSaving(true);
    setError("");
    try {
      await onCreate({
        handle: accountNameVisible ? handle : "Compte " + Date.now(),
        custom_fields: customFields,
        manager_id: managerId,
      });
      close();
    } catch {
      setError("Enregistrement impossible.");
    } finally {
      setSaving(false);
    }
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex h-5 items-center gap-1 px-2 text-[11px] text-muted-foreground/60 hover:text-foreground"
      >
        <Plus className="w-3 h-3" />
        Ajouter un compte
      </button>
    );
  }

  return (
    <>
      <div className="flex h-8 items-center gap-2 border-b px-2">
        {selection && <span className="w-3.5 shrink-0" />}
        {accountNameVisible && (
          <div className={cn("shrink-0", compact ? "w-32" : "w-40")}>
            <Input
              autoFocus
              placeholder="Nom du compte"
              className="h-7 border-0 px-0 text-xs shadow-none focus-visible:ring-0 md:text-xs"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") create();
                if (event.key === "Escape") close();
              }}
            />
          </div>
        )}
        <TagColumnsViewport count={columns.length} scrollKey={scrollKey}>
          {columns.map((column, index) => (
            <AccountColumnCell
              key={column}
              column={column}
              width={columnWidths[column] ?? (compact ? 112 : 128)}
              last={index === columns.length - 1}
              onColumnDrop={onColumnDrop}
            >
              <AccountColumnField
                column={column}
                type={columnTypes[column]}
                disabled={saving}
                value={customFields[column] || ""}
                suggestions={suggestions[column] || []}
                statusOptions={statusOptionsByColumn[column]}
                onSaveStatusOptions={(o) => onSaveStatusOptions(column, o)}
                onCommit={(value) =>
                  setCustomFields((fields) => ({ ...fields, [column]: value }))
                }
              />
            </AccountColumnCell>
          ))}
        </TagColumnsViewport>
        <div className="flex w-44 shrink-0 items-center justify-end gap-1">
          <ManagerSelect members={members} value={managerId} onChange={setManagerId} compact />
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            aria-label="Créer le compte"
            disabled={!handle || saving}
            onClick={create}
          >
            <Check />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            aria-label="Annuler"
            onClick={close}
          >
            <X />
          </Button>
        </div>
      </div>
      {error && (
        <p role="alert" className="px-2 py-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </>
  );
}
