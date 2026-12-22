import { Trash2 } from "lucide-react";
import AccountColumnField from "@/components/comptes/AccountColumnField";
import AccountNameEditor from "@/components/comptes/AccountNameEditor";
import SelectBox from "@/components/comptes/SelectBox";
import ManagerSelect from "@/components/team/ManagerSelect";
import { useElemWidth } from "@/hooks/use-elem-width";
import { ACCOUNT_NAME_COLUMN } from "@/lib/accountColumns";
import { cn } from "@/lib/utils";

export default function KanbanCard({
  account,
  onDelete,
  onUpdate,
  members = [],
  accountNameVisible = true,
  accountNameType = "text",
  accountNameStatusOptions = [],
  columns = [],
  columnTypes = {},
  columnWidths = {},
  statusOptionsByColumn = {},
  suggestions = {},
  selection,
  onSaveStatusOptions,
}) {
  const [ref, width] = useElemWidth();
  const fields = account.custom_fields || {};
  const setField = (column, value) =>
    onUpdate(account, { custom_fields: { ...fields, [column]: value } });
  const commitField = (column, value, meta) =>
    meta?.colorOnly && selection?.has(account.id)
      ? selection.applyTagColor(column, meta.color)
      : setField(column, value);

  return (
    <div
      ref={ref}
      className="relative focus-within:z-50 px-2 py-1 border-b last:border-b-0 hover:bg-muted/40"
    >
      <div className="flex items-center gap-1 flex-nowrap">
        {selection && (
          <SelectBox
            checked={selection.has(account.id)}
            onChange={() => selection.toggle(account.id)}
          />
        )}
        {accountNameVisible && (
          <div className="w-32 shrink-0 pl-1">
            {accountNameType === "text" ? (
              <AccountNameEditor
                account={account}
                onSave={onUpdate}
                editable={!!selection}
                className="w-full"
              />
            ) : (
              <AccountColumnField
                column={ACCOUNT_NAME_COLUMN}
                type={accountNameType}
                disabled={!selection}
                value={fields[ACCOUNT_NAME_COLUMN] || account.handle || ""}
                statusOptions={accountNameStatusOptions}
                onSaveStatusOptions={(o) => onSaveStatusOptions(ACCOUNT_NAME_COLUMN, o)}
                onCommit={(value) => setField(ACCOUNT_NAME_COLUMN, value)}
              />
            )}
          </div>
        )}
        {columns.map((column, index) => (
          <div
            key={column}
            style={{ width: columnWidths[column] ?? 112 }}
            className={cn(
              "flex shrink-0 items-center border-l px-2",
              index === columns.length - 1 && "border-r"
            )}
          >
            <AccountColumnField
              column={column}
              type={columnTypes[column]}
              disabled={!selection}
              value={fields[column] || ""}
              suggestions={suggestions[column] || []}
              statusOptions={statusOptionsByColumn[column]}
              onSaveStatusOptions={(o) => onSaveStatusOptions(column, o)}
              onCommit={(value, meta) => commitField(column, value, meta)}
            />
          </div>
        ))}
        <ManagerSelect
          members={members}
          value={account.manager_id}
          compact={width > 0 && width < 320}
          onChange={(manager_id) => onUpdate(account, { manager_id }).catch(() => {})}
        />
        <button
          type="button"
          aria-label="Supprimer le compte"
          onClick={() => onDelete(account)}
          className="shrink-0 text-muted-foreground hover:text-destructive"
        >
          <Trash2 className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
}
