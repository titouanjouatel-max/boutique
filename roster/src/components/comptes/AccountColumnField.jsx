import AccountLinkField from "@/components/comptes/AccountLinkField";
import AccountNotesField from "@/components/comptes/AccountNotesField";
import AccountStatusField from "@/components/comptes/AccountStatusField";
import ColumnValueInput from "@/components/comptes/ColumnValueInput";
import { DEFAULT_COLUMN_TYPES } from "@/lib/accountColumns";

export default function AccountColumnField({
  column,
  type = DEFAULT_COLUMN_TYPES[column] || "text",
  value,
  onCommit,
  disabled = false,
  suggestions = [],
  statusOptions,
  onSaveStatusOptions,
}) {
  if (type === "status") {
    return (
      <AccountStatusField
        value={value}
        onCommit={onCommit}
        options={statusOptions}
        onSaveOptions={onSaveStatusOptions}
        disabled={disabled}
      />
    );
  }
  if (type === "link") {
    return <AccountLinkField value={value} onCommit={onCommit} disabled={disabled} />;
  }
  if (column === "Notes") {
    return <AccountNotesField value={value} onCommit={onCommit} disabled={disabled} />;
  }
  return (
    // Le fieldset natif bloque la saisie en lecture seule.
    <fieldset disabled={disabled} className="w-full min-w-0">
      <ColumnValueInput
        value={value}
        placeholder={column}
        suggestions={suggestions}
        onCommit={onCommit}
      />
    </fieldset>
  );
}
