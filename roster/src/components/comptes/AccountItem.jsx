import { Trash2 } from "lucide-react";
import AccountColumnCell from "@/components/comptes/AccountColumnCell";
import AccountColumnField from "@/components/comptes/AccountColumnField";
import AccountNameEditor from "@/components/comptes/AccountNameEditor";
import SelectBox from "@/components/comptes/SelectBox";
import TagColumnsViewport from "@/components/comptes/TagColumnsViewport";
import ManagerSelect from "@/components/team/ManagerSelect";
import { Button } from "@/components/ui/button";
import { ACCOUNT_NAME_COLUMN } from "@/lib/accountColumns";
import { useLocale } from "@/lib/locale";
import { cn } from "@/lib/utils";

export default function AccountItem({
  account,
  onUpdate,
  onDelete,
  members = [],
  editable = true,
  branchClass = "border-border",
  scrollKey,
  columns = [],
  columnTypes = {},
  columnWidths = {},
  suggestions = {},
  accountNameVisible = true,
  accountNameType = "text",
  accountNameStatusOptions = [],
  statusOptionsByColumn = {},
  onSaveStatusOptions,
  onColumnDrop,
  selection,
}) {
  const locale = useLocale();
  const fields = account.custom_fields || {};
  const setField = (column, value) =>
    onUpdate(account, { custom_fields: { ...fields, [column]: value } });
  const commitField = (column, value, meta) =>
    meta?.colorOnly && selection?.has(account.id)
      ? selection.applyTagColor(column, meta.color)
      : setField(column, value);

  return (
    <div className="relative flex h-8 items-center gap-2 border-b px-2 last:border-b-0 hover:bg-muted/40">
      <span
        aria-hidden="true"
        className={cn(
          "absolute right-[calc(100%+4px)] top-0 h-1/2 w-6 rounded-bl-lg border-l border-b",
          branchClass
        )}
      />
      {selection && (
        <SelectBox
          checked={selection.has(account.id)}
          onChange={() => selection.toggle(account.id)}
        />
      )}
      {accountNameVisible && (
        <div
          className="w-40 shrink-0"
          title={`Ajouté le ${new Date(account.created_date).toLocaleDateString(locale)}`}
        >
          {accountNameType === "text" ? (
            <AccountNameEditor
              account={account}
              onSave={onUpdate}
              editable={editable}
              className="w-full font-normal"
            />
          ) : (
            <AccountColumnField
              column={ACCOUNT_NAME_COLUMN}
              type={accountNameType}
              disabled={!editable}
              value={fields[ACCOUNT_NAME_COLUMN] || account.handle || ""}
              statusOptions={accountNameStatusOptions}
              onSaveStatusOptions={(o) => onSaveStatusOptions(ACCOUNT_NAME_COLUMN, o)}
              onCommit={(value) => setField(ACCOUNT_NAME_COLUMN, value)}
            />
          )}
        </div>
      )}
      <TagColumnsViewport count={columns.length} scrollKey={scrollKey}>
        {columns.map((column, index) => (
          <AccountColumnCell
            key={column}
            column={column}
            width={columnWidths[column] ?? 128}
            last={index === columns.length - 1}
            onColumnDrop={onColumnDrop}
          >
            <AccountColumnField
              column={column}
              type={columnTypes[column]}
              disabled={!editable}
              value={fields[column] || ""}
              suggestions={suggestions[column] || []}
              statusOptions={statusOptionsByColumn[column]}
              onSaveStatusOptions={(o) => onSaveStatusOptions(column, o)}
              onCommit={(value, meta) => commitField(column, value, meta)}
            />
          </AccountColumnCell>
        ))}
      </TagColumnsViewport>
      <div className="flex w-44 shrink-0 items-center justify-end gap-1">
        <ManagerSelect
          members={members}
          value={account.manager_id}
          disabled={!editable}
          onChange={(manager_id) => onUpdate(account, { manager_id }).catch(() => {})}
        />
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6"
          aria-label="Supprimer le compte"
          onClick={() => onDelete(account)}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}
